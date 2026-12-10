# Correcciones NFR02 e IA01

## NFR02 — Escrituras transaccionales de 4,6–7,0 s (meta < 2 s)

### Causa (técnica)
La transacción en sí (`CrearComandaConFlujo`, `EditarComandaConDetalles`) no era el problema:
en el emulador, con 500 comandas cargadas, crear una comanda tarda p95 ≈ 0,3 s. Lo que medía
4,6–7,0 s era el **flujo completo del navegador**, que encadenaba en serie varias idas y vueltas
a Data Connect antes de liberar el formulario:

| Paso (antes) | Costo aprox. en prod |
|---|---|
| 1. `GetCatalogosComanda` (todos los clientes, prendas y servicios) antes de cada guardado | 0,6–1,7 s |
| 2. Mutación transaccional | ≈ 1–1,7 s |
| 3. `await refetch()`: `GetComandasPaginadas` (etapas anidadas + 5 conteos) + catálogo de nuevo | 0,6–1,7 s |
| 4. `getComandaDetalle` para el comprobante, después del paso 3 | ≈ 0,6 s |

La suma (≈ 3–6,5 s, más la renovación del token) coincide con los 4,6–7,0 s observados.

### Corrección
`app/intranet/comandas/page.tsx`:
- El catálogo en memoria (que ya se refresca cada 10 s) resuelve prendas y servicios. Solo si falta
  alguno se relee del servidor antes de crearlo (`catalogoCubre`), así se mantiene la protección
  contra duplicar nombres únicos.
- Tras confirmar la transacción, el formulario se cierra y avisa en el acto. La lista y el
  comprobante se cargan **en paralelo y en segundo plano** (`void refetch(true)`), igual en
  editar, anular y entregar.

Resultado: la espera del usuario pasa a ser **solo la transacción** (≈ 1–1,7 s en prod según las
mediciones de consultas), bajo la meta de 2 s.

### Lo que no se cambió y por qué
- **Búsqueda de número repetido sin distinguir mayúsculas (`ILIKE`)**: recorre la tabla `comanda`
  completa, pero con el volumen actual cuesta milisegundos. Reemplazarla por igualdad indexada
  rompía un requisito probado: rechazar `ELCOBRE-Z8Y7` si existe el histórico `ELCOBRE-z8y7`.
  Hacerlo indexado exige una columna normalizada (`upper(numero)`) con índice único y migrar los
  datos existentes en producción; Data Connect no permite declarar índices funcionales. Queda como
  mejora futura si la tabla crece a cientos de miles de filas.
- **No se pudo medir en producción** desde este entorno. Se recomienda volver a cronometrar el
  guardado en prod tras publicar.

### En palabras simples
Guardar una comanda era rápido; lo lento era que la pantalla, antes y después de guardar, iba
a buscar varias listas completas a la base de datos, una detrás de otra, y no te dejaba seguir
hasta terminar todas. Ahora la pantalla guarda, te confirma de inmediato y actualiza las listas
por detrás, sin hacerte esperar.

---

## IA01 — El modelo no desagregaba por tipo de prenda

### Causa (técnica)
Cada línea de comanda ya guardaba su `tipoPrenda`, pero el modelo la descartaba: entrenaba y
estimaba solo con `kg por servicio` (`kgPorServicio`), así que un kg de toallas y un kg de sábanas
consumían lo mismo y no existía ningún desglose por prenda.

### Corrección
- **Esquema**: `TipoPrenda.factorConsumo` (numeric, por defecto 1). Es el consumo relativo por kg
  frente a una prenda promedio (1,3 = gasta 30 % más; 0,9 = 10 % menos). Con todos los factores
  en 1 el modelo se comporta igual que antes.
- **Modelo** (`lib/ia/prendas.ts`, `prediccion.ts`, `comanda.ts`, `recalculo.ts`): trabaja con
  **kg equivalentes = kg × factor de la prenda**. El recálculo NNLS aprende las dosis por kg de
  prenda promedio y guarda en el historial los factores usados. La estimación devuelve
  `porPrenda`: el consumo de cada insumo atribuido a cada prenda (suma exacta del total).
- **Operaciones**: `GetFactoresPrendaIa`, `GetConsumoPrendasIa`, `GuardarFactorPrenda` (solo admin,
  rango 0,1–5). Son consultas nuevas para no alterar respuestas que usa la app móvil.
- **API** `POST /api/ia/estimar-comanda`: acepta opcionalmente
  `prendas: [{ tipoPrendaId, pesoKg }]` y responde `porPrenda`. Sin ese campo responde igual que antes.
- **Interfaz**: el recuadro "Consumo estimado" del formulario muestra el desglose por prenda, y la
  pestaña IA "Dosis por servicio y prenda" agrega la tarjeta "Consumo por tipo de prenda" (kg de
  los últimos 30 días, % del total, factor editable y consumo estimado por insumo).

### Límite conocido
Los factores los define administración (con valores de referencia o fichas técnicas); el modelo
no los aprende solo. Aprenderlos exige estimar dosis por cada par servicio × prenda, y con un conteo
físico por período hay muy pocas observaciones para separarlos de forma confiable.

### En palabras simples
Antes el sistema calculaba "cuánto detergente gasta 1 kg de ropa lavada", sin importar si eran
toallas o sábanas. Ahora cada tipo de prenda tiene un "multiplicador" (las toallas, por ejemplo,
gastan más) y el sistema muestra cuánto insumo se va en cada tipo de prenda, tanto al registrar
una comanda como en el resumen del último mes.

---

## Publicación
El esquema cambió (columna nueva con valor por defecto, compatible). Antes de publicar la web:

```
firebase deploy --only dataconnect
```

Pruebas ejecutadas: `vitest` (102 archivos, 696 pruebas), `test:ia` (14 escenarios),
`test:production` (61 escenarios) y `test:carga` (500 comandas, creación p95 ≈ 0,3 s).
