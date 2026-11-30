# Documentación Técnica — Arquitectura, APIs y Flujos (CobreWash)

Este documento describe la arquitectura del sistema **CobreWash** para **Lavandería El Cobre (Calama)**, el catálogo de APIs HTTP, el esquema de datos en Firebase Data Connect (PostgreSQL) y los flujos operativos principales compartidos entre la web y la app Android.

---

## 1. Arquitectura general

CobreWash está compuesto por una plataforma web (Next.js 16 + React 19 desplegada en Vercel) y una aplicación móvil Android (Kotlin Multiplatform + Compose Multiplatform) que comparten un único backend sobre **Firebase Authentication**, **Firebase Data Connect (Cloud SQL / PostgreSQL)** y **Firebase Storage**.

```mermaid
flowchart LR
  subgraph Clientes
    LP["Landing Pública & Portal /seguimiento, /cuenta"]
    INT["Intranet Web /intranet/* (Admin, Recepción, Operario, Reparto)"]
    AND["App Android KMP (Tablet Planta y Vehículos)"]
  end

  subgraph Next["Next.js 16 App Router (Vercel)"]
    API["Route Handlers /app/api/* (IA, Contacto, Evidencias, Privacidad)"]
  end

  subgraph Firebase["Firebase (lavanderia-el-cobre-16fd5)"]
    AUTH["Firebase Authentication"]
    DC["Firebase Data Connect (PostgreSQL)"]
    STG["Firebase Storage (storage.rules deny-all)"]
  end

  LP --> AUTH
  LP --> DC
  LP --> API
  INT --> AUTH
  INT --> DC
  INT --> API
  AND --> AUTH
  AND --> DC
  AND --> API
  API --> AUTH
  API --> DC
  API --> STG
```

### Organización modular (`CobreWash-web`)

| Carpeta | Responsabilidad |
|---|---|
| `app/` | Rutas App Router: landing (`/`), seguimiento público (`/seguimiento`), portal cliente (`/cuenta`), privacidad (`/privacidad/*`), intranet (`/intranet/*`) y APIs (`/api/*`). |
| `components/` | Componentes de interfaz separados por área (`landing/`, `layout/`, `intranet/`, `portal/`, `seguimiento/`, `ui/`). |
| `lib/` | Lógica de dominio pura y adaptadores independientes por módulo (`avisos`, `clientes`, `comandas`, `contacto`, `entregas`, `firebase`, `ia`, `inventario`, `portal`, `privacidad`, `produccion`, `reportes`, `seguimiento`, `solicitudes`, `vehiculos`). |
| `dataconnect/` | Esquema relacional (`schema/schema.gql`), conector cliente (`example/*.gql`) y conector de servidor/administración (`produccion/*.gql`). |
| `src/dataconnect-generated/` | SDK TypeScript generado automáticamente desde los conectores Data Connect. |
| `scripts/` | Pruebas de integración contra emulador Data Connect (`test-*.mjs`) y scripts de verificación (`verificar-privacidad.mjs`, `verificar-publicacion.mjs`, `verificar-firebase-runtime.cjs`). |

---

## 2. Seguridad, autenticación y control de acceso (RBAC)

- **Autenticación:** gestionada exclusivamente por **Firebase Authentication** (sin almacenamiento de contraseñas en texto plano en PostgreSQL).
- **Roles internos y externos:** `admin`, `recepcionista`, `operario`, `repartidor`/`conductor` y `cliente`.
- **Defensa en profundidad:**
  - En UI (`lib/roles.ts`, `AuthGuard.tsx`, `useRoleGuard.ts`) cada rol es redirigido a su vista inicial y se bloquean rutas ajenas.
  - En base de datos (Data Connect), todas las consultas y mutaciones sensibles usan `@auth(level: USER)` o `@auth(level: NO_ACCESS)` (solo Admin SDK) y validan `usuario.activo == true` + `rol.nombre` mediante `@check` contra PostgreSQL.
  - En `storage.rules` se bloquea todo acceso directo de clientes; las fotografías de inspección solo se suben y descargan autenticadas a través de Next.js con limpieza de metadatos EXIF/GPS (`sharp`).

---

## 3. Catálogo de endpoints HTTP (`app/api/`)

| Endpoint | Métodos | Autenticación / Rol | Propósito |
|---|---|---|---|
| `/api/contacto` | `POST` | Pública (HMAC origen + rate limit + consentimiento) | Registra solicitudes de cotización/contacto en `SolicitudContacto`. |
| `/api/ia/estimar-comanda` | `POST` | `USER` (`admin`, `recepcionista`) | Estima consumo de insumos para una comanda según servicio/peso y alerta falta de stock. |
| `/api/ia/recalcular` | `POST` | `USER` (`admin`) | Ejecuta ajuste NNLS regularizado sobre historial de comandas y conteos físicos; guarda nueva versión `ModeloIa`. |
| `/api/ia/importar` | `POST` | `USER` (`admin`) | Importa históricos CSV (comandas/compras/conteos) para entrenamiento del modelo IA. |
| `/api/ia/simulacion` | `POST`, `DELETE` | `USER` (`admin`) | Genera o limpia lotes simulados controlados para validar reducción de error (MAPE/MAE). |
| `/api/inspecciones/[id]/fotos/[fotoId]` | `GET`, `POST`, `DELETE` | `USER` (`admin` o conductor de la inspección) | Sube (con limpieza EXIF/GPS), descarga o elimina fotografías de inspección de flota en Firebase Storage. |
| `/api/privacidad/configuracion` | `GET` | Pública | Expone versión vigente y estado de publicación del aviso legal / términos (Ley 19.628 / 21.719). |
| `/api/privacidad/solicitudes` | `POST` | Pública (con rate limit) | Registra solicitudes de derechos ARCO+ y emite comprobante con código y hash SHA-256. |
| `/api/privacidad/seguimiento` | `POST` | Pública (por código de solicitud) | Permite consultar el estado de una solicitud de derechos ingresada. |
| `/api/privacidad/mis-datos` | `GET` | `USER` (titular autenticado) | Exporta en JSON los datos personales del cliente autenticado. |
| `/api/privacidad/gestion` | `GET` | `USER` (`admin`) | Lista la bandeja interna de solicitudes de derechos personales. |
| `/api/privacidad/gestion/[id]` | `PATCH` | `USER` (`admin`) | Actualiza el estado y respuesta de una solicitud de privacidad. |

---

## 4. Conectores Firebase Data Connect (`dataconnect/`)

- **Esquema (`dataconnect/schema/schema.gql`):** define entidades de `Usuario`, `Rol`, `Cliente`, `TipoServicio`, `TipoPrenda`, `Comanda`, `ComandaDetalle`, `ComandaEtapa`, `EtapaProduccion`, `ComandaHistorialEstado`, `IncidenciaComanda`, `ComandaVinculada`, `Insumo`, `MovimientoInventario`, `ConteoInventario`, `Aviso`, `Vehiculo`, `MovimientoVehiculo`, `InspeccionVehiculo`, `FotoInspeccion`, `TasaConsumo`, `ModeloIa`, `OperacionMovil`, `SolicitudContacto` y `SolicitudPrivacidad`.
- **Conector cliente (`dataconnect/example/`):** agrupa consultas y mutaciones por dominio (`produccion-*`, `app-comandas-*`, `inventario-*`, `avisos-*`, `vehiculos-*`, `entregas`, `evidencias`, `reportes-*`, `seguimiento-*`, `portal-cliente`, `ia`, `contacto`, `privacidad`, `movil`).
- **Conector de servidor (`dataconnect/produccion/`):** operaciones privilegiadas ejecutadas mediante Admin SDK (`ia-servidor.gql`) y mutaciones transaccionales de comandas (`CrearComandaConFlujo`, `EditarComandaConDetalles`).

---

## 5. Flujos operativos principales

1. **Registro de comanda y comprobante QR:** Recepción/Admin crea la comanda (`CrearComandaConFlujo`) con cliente existente o nuevo, servicio, prendas/peso y cálculo autoritativo en servidor; se generan atómicamente código `ELCOBRE-XXXX`, UUID `codigoQr` y las 5 etapas (`Recepción`, `Lavado`, `Secado`, `Planchado`, `Entrega`), más vista imprimible de comprobante y estimación IA de consumo.
2. **Seguimiento en planta (Android + Web):** El operario escanea el QR o selecciona una comanda en la tablet, avanza etapas secuencialmente (`CompletarEtapaComandaMovil`) o registra incidencias (`RegistrarIncidenciaMovil`) incluso sin conexión mediante cola atómica persistente; Administración monitorea avances, retrasos (`AlertasRetraso`) e incidencias desde `/intranet`.
3. **Portal del cliente (`/seguimiento` y `/cuenta`):** Cualquier cliente consulta su estado por código `ELCOBRE-XXXX` o `?qr=<UUID>` sin autenticarse y sin exposición de datos internos; opcionalmente crea cuenta particular o empresa para vincular comandas y revisar historial/detalle.
4. **Inventario e IA de predicción:** Administración gestiona insumos, mínimos, alertas, entradas/salidas, etiquetas QR y aprobación de conteos físicos reportados desde tablet; el módulo `/intranet/ia` ajusta tasas por servicio mediante NNLS regularizado y entrega alertas preventivas de stock al crear comandas.
5. **Flota y entregas:** Reparto/Admin registran salidas y regresos con odómetro, condición técnica, comentarios y fotografías autenticadas (`/api/inspecciones/...`), quedando auditables con comparativa `ANTES`/`DESPUÉS` en `/intranet/vehiculos`.
6. **Reportes y exportación:** Administración filtra por cliente/empresa, tipo de servicio o volumen de prendas en `/intranet/reportes` y exporta directamente a `.xlsx` (`exceljs`) o `.pdf` (`jspdf-autotable`).
