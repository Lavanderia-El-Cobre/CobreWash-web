# CobreWash · Lavandería El Cobre

Plataforma web para **Lavandería El Cobre** (Calama, Chile): un sitio institucional
para clientes y una **intranet de gestión operacional** para el equipo interno.
Desde una sola aplicación se presenta el negocio al público y se administran las
comandas, la producción, el inventario y los usuarios de la lavandería.

Desarrollado por **[CobreTech](https://github.com/CobreTech)**.

---

## ✨ Características

### Sitio público
- **Landing** moderna con secciones de Hero, Servicios, Maquinaria, Recepción y
  formulario de contacto.
- Diseño responsivo, animado y con identidad de marca (paleta *copper* sobre
  fondo cálido).

### Intranet de gestión
Panel administrativo con tema oscuro y su propia navegación:

- **Dashboard** — resumen operativo.
- **Comandas** — registro y seguimiento de órdenes de trabajo.
- **Seguimiento de producción** — control por etapas del proceso.
- **Inventario** — gestión de insumos y stock.
- **Clientes** — administración de clientes (hoteles y particulares).
- **Usuarios y roles** — control de acceso interno.
- **Reportes y comunicación** — indicadores y mensajería.
- **Módulo IA** — predicción de consumo de insumos (solo administración).

---

## 🛠️ Stack tecnológico

| Área | Tecnología |
|------|------------|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| UI | React 19, TypeScript |
| Estilos | Tailwind CSS v4 (configuración CSS-first) |
| Animación | Framer Motion |
| Iconos | Lucide React |
| Backend / Auth | Firebase (Auth + Data Connect / PostgreSQL) |
| Gestor de paquetes | pnpm |

---

## 🚀 Puesta en marcha

### Requisitos previos
- [Node.js](https://nodejs.org) compatible con Next.js 16 (entorno validado: 26.13)
- [pnpm](https://pnpm.io/installation) (`npm install -g pnpm`)
- Un proyecto de [Firebase](https://console.firebase.google.com)

### 1. Instalar dependencias
```bash
pnpm install
```

### 2. Configurar las variables de entorno
Copia el archivo de ejemplo y completa las credenciales de tu proyecto Firebase:

```bash
cp .env.example .env.local
```

Luego edita `.env.local` con los valores del **SDK web** de tu proyecto
(Firebase Console → Configuración del proyecto → Tus apps).

Los formularios públicos también requieren `CONTACT_RATE_LIMIT_SALT` y un origen
verificable: Vercel aporta su encabezado de plataforma; otros hosts usan un proxy
firmado. Consulta [Origen de los formularios](#origen-de-los-formularios).

Para emitir QR reales configura `NEXT_PUBLIC_SEGUIMIENTO_BASE_URL` como origen
HTTPS estable (actualmente `https://www.lavanderiaelcobrespa.com`). También debe
estar configurado en Vercel antes del build. No se usa el dominio de previews
como alternativa; una configuración ausente bloquea el comprobante QR.
El QR contiene `/seguimiento?qr=<UUID persistido>`, no el número corto de comanda.
La app Android debe usar ese mismo origen y contrato.

### 3. Levantar el entorno de desarrollo
```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) para ver el sitio público.
La intranet está disponible en [http://localhost:3000/intranet](http://localhost:3000/intranet).

---

## 📦 Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Inicia el servidor de desarrollo |
| `pnpm build` | Genera la build de producción |
| `pnpm start` | Sirve la build de producción |
| `pnpm lint` | Ejecuta ESLint |
| `pnpm test` | Ejecuta las pruebas unitarias |
| `pnpm test:coverage` | Cobertura de los módulos críticos (`lib/ia`, mínimo 80%) |
| `pnpm test:ia` | Integración del módulo IA y sus permisos |
| `pnpm dataconnect:compile:web` | Compila conectores y regenera el SDK web |
| `pnpm test:production` | Integración de producción con emulador demo |
| `pnpm test:portal` | Integración del portal y sus permisos |
| `pnpm test:estabilizacion` | Regresiones de concurrencia, flota y fotos |
| `pnpm test:privacidad` | Integración del canal de derechos |
| `pnpm verify:privacy` | Informa controles de privacidad pendientes de evidencia |

---

## 🗂️ Estructura del proyecto

```
app/                 Rutas (App Router): landing pública + intranet
  ├─ page.tsx        Landing principal
  ├─ intranet/       Panel de gestión (comandas, inventario, usuarios, ...)
  ├─ cuenta/         Cuenta de cliente
  └─ seguimiento/    Seguimiento de pedidos
components/          Componentes de UI
  ├─ landing/        Secciones del sitio público
  ├─ intranet/       Componentes del panel
  └─ layout/         Navbar y Footer compartidos
lib/                 Utilidades y helpers
dataconnect/         Esquema de datos (Firebase Data Connect / PostgreSQL)
docs/                Documentación técnica (arquitectura, APIs, flujos y cumplimiento)
src/                 SDK generado de Data Connect
public/              Recursos estáticos
```

Consulta la documentación técnica completa de arquitectura, endpoints HTTP, conectores Data Connect y flujos principales en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

---

## 🔐 Firebase Data Connect (opcional, entorno local)

El directorio `dataconnect/` contiene el esquema de datos del sistema
(comandas, etapas de producción, insumos, usuarios y roles). Para trabajar con
el emulador local usa la CLI de Firebase:

```bash
firebase emulators:start
```

Los datos del emulador se persisten en `dataconnect/.dataconnect/pgliteData`.

---

## Códigos de comanda

Los códigos nuevos `ELCOBRE-…` tienen cuatro caracteres en mayúsculas e incluyen
al menos una letra y un número, por ejemplo `ELCOBRE-1ABC`. El seguimiento y la
vinculación aceptan el código en minúsculas o mayúsculas, con o sin prefijo desde
los formularios web. Los códigos históricos siguen consultables sin modificarlos.
El servidor normaliza las nuevas altas ELCOBRE y rechaza códigos sin mezcla o
duplicados, incluida una coincidencia con históricos que solo difiera por letras
mayúsculas/minúsculas. Se conservan los formatos anteriores ajenos al prefijo
ELCOBRE para compatibilidad. Publicar web y conectores coordinadamente.

## Módulo IA: predicción de insumos

Solo administración, en `/intranet/ia`. Estima el consumo de insumos (detergente,
suavizante, cloro…) por comanda y aprende de los conteos físicos. **Nunca modifica
el stock**: solo el conteo físico lo reemplaza.

- **Modelo.** Consumo = kg × tasa(servicio, insumo). Entre dos conteos aprobados,
  consumo real = stock anterior + compras − stock actual. Las tasas se ajustan
  por insumo con mínimos cuadrados no negativos regularizados hacia las tasas
  iniciales (`min ||Xθ − y||² + λ||θ − θ0||²`, θ ≥ 0). λ = 1 pesa como un período
  de datos. El rango de cada estimación sale de la desviación de los residuos y
  el margen de seguridad (15% por defecto) decide si el stock alcanza.
- **Código.** Cálculo en funciones puras en `lib/ia/` (cobertura mínima 80% con
  `pnpm test:coverage`); rutas protegidas en `app/api/ia/` (verifican sesión y rol
  admin en el servidor); pantalla en `components/intranet/ia/`.
- **Pestañas.** Resumen (estado, error, días de stock y botón «Recalcular ahora»),
  Tasas (matriz editable y parámetros), Datos (conteo, compra y CSV con vista
  previa), Simulación (lotes con tasas ocultas y curva de aprendizaje) e Historial.
- **Comandas.** El formulario pide servicio y peso total (kg); el peso se reparte
  entre las líneas según la cantidad. Muestra el consumo estimado y avisa si el
  stock no alcanza. La recepción no ve las cantidades de stock.
- **Datos simulados.** Quedan con `origen = SIMULADO`, ligados a su lote, fuera de
  Inventario y del stock real. Solo entrenan el modelo si se activa en Tasas.
- **Recálculo.** Manual, con el botón. No hay ejecución programada.
- Las operaciones del servidor con listas de entrada viven en el conector
  `produccion` (`ia-servidor.gql`) porque el SDK web aún no admite entradas `_Data`.

## Adecuación de privacidad

La matriz verificable está en `docs/cumplimiento-21719.json`. La identidad legal se
configura con las variables `LEGAL_*`. La versión vigente del aviso y de los
Términos y Condiciones es `2026-11-24` (`VERSION_PRIVACIDAD` y `VERSION_TERMINOS`):
`LEGAL_AVISO_APROBADO_VERSION` debe aprobarla expresamente para habilitar el
registro de cuentas y el formulario de cotizaciones.

Cuentas:
- El registro público crea la identidad, envía la verificación del correo y solo
  crea el perfil (`RegistrarseComoCliente`, que exige `email_verified`) después de
  verificarlo, registrando por separado la aceptación de términos y la
  autorización de datos.
- Recepción registra clientes con correo obligatorio y cuenta asociada
  (`CrearClienteConCuenta`); el cliente recibe un enlace para definir su
  contraseña y acepta términos y aviso al ingresar (`AceptarCondicionesVigentes`).
- Las cuentas creadas desde el 24-11-2026 deben verificar su correo para ingresar.
- Agregar el dominio público en Firebase Authentication > Configuración >
  Dominios autorizados para que los enlaces de los correos vuelvan al sitio.
No se declara cumplimiento integral por completar variables o pasar pruebas:
también se deben implantar y verificar los controles operativos del registro.

Infraestructura: Data Connect configurado en Santiago; Storage en Chile y Vercel
en Brasil según confirmación del administrador; Firebase Authentication procesa
datos en EE. UU. Las ubicaciones principales no acreditan por sí solas las de
logs, respaldos y soporte ni las garantías de transferencia.

El portal no ofrece contratación ni pagos en línea. El canal de derechos admite
solicitudes sin cuenta; el cierre administrativo registra resultado, ejecución y
evidencia de respuesta, pero no ejecuta por sí solo borrados, bloqueos o envíos.
La descarga JSON del perfil no sustituye una respuesta completa de acceso.

`pnpm verify:privacy` informa controles sin evidencia (código 2 mientras existan
pendientes). `pnpm privacy:incident indicadores.json` orienta la evaluación local
de brechas sin enviar comunicaciones; esta utilidad usa el runtime Node 26.13
preparado para las pruebas. Ejecutar la validación dentro del entorno aislado
descrito a continuación. El mantenimiento `scripts/privacidad-retencion.mjs`
solo purga contadores técnicos; no elimina automáticamente cuentas, pedidos,
fotografías o expedientes.

## Origen de los formularios

`CONTACT_RATE_LIMIT_SALT` debe ser un secreto de servidor de al menos 32 caracteres.
En Vercel se utiliza `x-vercel-forwarded-for` de la plataforma. No configurar
`VERCEL=1` manualmente en otros hosts ni confiar en `X-Forwarded-For` del cliente.

En otros hosts, el proxy debe eliminar los encabezados recibidos del cliente y
generar `x-cobre-client-ip`, `x-cobre-client-timestamp` (segundos Unix) y
`x-cobre-client-signature` (HMAC-SHA256 hexadecimal). Firma con
`CONTACT_PROXY_SECRET` el mensaje UTF-8 `cobre-solicitudes\n<timestamp>\n<ip>`, con
saltos de línea reales y sin salto final. La IP debe provenir de la conexión, sin
puerto, lista ni zona; se firma exactamente su representación enviada. La tolerancia
temporal es de 60 segundos. Mantener relojes sincronizados y secretos fuera del
navegador y logs. Sin origen verificable, las nuevas solicitudes fallan cerradas.

Sin `CONTACT_RATE_LIMIT_SALT` las cotizaciones y las solicitudes de derechos
responden 503 y el servidor registra `[contacto]` / `[privacidad]` en los logs.

## Correos de cuenta (activar, restablecer, verificar)

Los enlaces que envía Firebase Auth se completan en la página propia
`/cuenta/accion` (`app/cuenta/accion/page.tsx`), en lugar de la página genérica
de Firebase. Configuración única en Firebase Console → Authentication:

1. **Settings → Authorized domains**: incluir `www.lavanderiaelcobrespa.com`.
2. **Templates** → editar cualquier plantilla → *Customize action URL* →
   `https://www.lavanderiaelcobrespa.com/cuenta/accion`. Aplica a todas las plantillas.
3. En cada plantilla, ajustar nombre del remitente, asunto y (solo en
   restablecimiento) el mensaje. Firebase no permite editar el cuerpo del correo
   de verificación.

Las invitaciones de cuentas creadas por el personal llevan `invitacion=1` en el
enlace de retorno, por lo que la página muestra «Activa tu cuenta» en vez de
«Restablece tu contraseña». Al definir la contraseña con el enlace, Firebase
también confirma el correo. El retorno solo acepta rutas del mismo origen.

## Pruebas aisladas y publicación

En el equipo configurado se usa WSL2 `CobreWash-Security` con Bubblewrap, red sin
salida externa y loopback aislado para cada emulador. Entorno vacío con variables
permitidas, sin carpetas Windows, credenciales ni sockets del host. Herramientas
y dependencias de solo lectura; copia descartable de fuente en scratch.

Límites: tmpfs 1 GiB, memoria 3 GiB sin swap, CPU 200%, 128 procesos y 180 segundos
por trabajo; CPU 120 segundos por proceso, archivos 128 MiB, 1024 descriptores y
sin volcados. El lanzador comprueba los límites de cgroup antes de ejecutar código.

```powershell
powershell -NoProfile -File scratch/security-tooling/test-isolated.ps1 -Suite unit
powershell -NoProfile -File scratch/security-tooling/test-isolated.ps1 -Suite production
```

Suites locales: `unit`, `types`, `lint`, `sdk`, `portal`, `production`, `vehiculos`,
`privacidad` y `estabilizacion`. La configuración local en `scratch/` está ignorada
por Git y no se distribuye con el repositorio. El lanzador utiliza la copia Linux
`/opt/cobrewash/source`: actualizarla explícitamente con una lista de fuentes sin
secretos antes de probar una revisión nueva. No sincroniza automáticamente Windows.

Precargar dependencias con lockfile congelado y scripts desactivados antes del
trabajo sin red. Usar identidades ficticias y el proyecto `demo-production`.
No ejecutar pruebas contra producción. Publicar coordinadamente esquema,
conectores y web; un push de Git no publica operaciones en Firebase. El SDK está
versionado; su documentación Markdown generada se ignora. Las fotos requieren
reserva antes de Storage y confirmación posterior; conservar reservas con resultado
incierto para reintentar el mismo ID, sin liberar cupos automáticamente.

## 📄 Licencia

Proyecto privado — © CobreTech. Todos los derechos reservados.
