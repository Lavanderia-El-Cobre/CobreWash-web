/**
 * Piezas de carga tipo "skeleton" para la intranet.
 *
 * En vez de un spinner centrado, la vista dibuja la forma de lo que va a
 * llegar (encabezado, indicadores, tabla, tarjetas). Así el usuario sabe qué
 * se está cargando, la página no salta al recibir datos y la espera se
 * percibe más corta. El brillo vive en CSS (`.skeleton` en globals.css) y
 * sólo anima `transform`, por lo que no compite con la carga de datos.
 *
 * Accesibilidad: el contenedor anuncia "Cargando…" una vez (`aria-busy` +
 * texto oculto); las formas son decorativas.
 */

type Clase = { className?: string };

/** Bloque base con brillo. */
export function Hueso({ className = "" }: Clase) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

/** Varias líneas de texto de anchos decrecientes. */
export function LineasHueso({ lineas = 3, className = "" }: { lineas?: number } & Clase) {
  const anchos = ["w-full", "w-11/12", "w-4/5", "w-2/3", "w-3/5"];
  return (
    <div aria-hidden className={`space-y-2 ${className}`}>
      {Array.from({ length: lineas }, (_, i) => <Hueso key={i} className={`h-3 ${anchos[i % anchos.length]}`} />)}
    </div>
  );
}

/** Contenedor que anuncia la carga a lectores de pantalla. */
export function ZonaCarga({ etiqueta = "Cargando…", className = "", children }: { etiqueta?: string; children: React.ReactNode } & Clase) {
  return (
    <div aria-busy="true" aria-live="polite" className={`skeleton-entrada ${className}`}>
      <span className="sr-only">{etiqueta}</span>
      {children}
    </div>
  );
}

/** Encabezado de sección: antetítulo, título, descripción y un botón a la derecha. */
export function EncabezadoHueso({ acciones = 1 }: { acciones?: number }) {
  return (
    <div aria-hidden className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <Hueso className="h-2.5 w-40" />
        <Hueso className="h-8 w-56 rounded-xl" />
        <Hueso className="h-3 w-72 max-w-full" />
      </div>
      {acciones > 0 && (
        <div className="flex gap-2">
          {Array.from({ length: acciones }, (_, i) => <Hueso key={i} className="h-10 w-36 rounded-xl" />)}
        </div>
      )}
    </div>
  );
}

/** Fila de tarjetas de indicadores (número grande + etiqueta + ícono). */
export function IndicadoresHueso({ cantidad = 4, className = "" }: { cantidad?: number } & Clase) {
  const columnas: Record<number, string> = {
    2: "grid-cols-2",
    3: "grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-2 xl:grid-cols-5",
  };
  return (
    <div aria-hidden className={`grid gap-3 ${columnas[cantidad] ?? "grid-cols-2 lg:grid-cols-4"} ${className}`}>
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="glass-panel flex items-center justify-between rounded-2xl p-4">
          <div className="space-y-2">
            <Hueso className="h-2.5 w-20" />
            <Hueso className="h-7 w-12 rounded-lg" />
          </div>
          <Hueso className="h-10 w-10 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

/** Panel con barra de filtros y una tabla de `filas` × `columnas`. */
export function TablaHueso({ filas = 6, columnas = 6, filtros = true, className = "" }: { filas?: number; columnas?: number; filtros?: boolean } & Clase) {
  const anchos = ["w-24", "w-32", "w-20", "w-16", "w-28", "w-14", "w-24", "w-20"];
  return (
    <div aria-hidden className={`glass-panel overflow-hidden rounded-2xl ${className}`}>
      {filtros && (
        <div className="flex flex-col gap-3 border-b border-stone-200/70 p-4 lg:flex-row dark:border-white/5">
          <Hueso className="h-10 flex-1 rounded-xl" />
          <Hueso className="h-10 rounded-xl lg:w-48" />
          <Hueso className="h-10 rounded-xl lg:w-48" />
        </div>
      )}
      <div className="flex gap-6 border-b border-stone-200/70 bg-stone-50/60 px-4 py-3 dark:border-white/5 dark:bg-white/[0.02]">
        {Array.from({ length: columnas }, (_, c) => <Hueso key={c} className={`h-2.5 ${anchos[c % anchos.length]} flex-1`} />)}
      </div>
      <div className="divide-y divide-stone-100 dark:divide-white/5">
        {Array.from({ length: filas }, (_, f) => (
          <div key={f} className="flex items-center gap-6 px-4 py-3.5" style={{ opacity: 1 - f * (0.6 / Math.max(1, filas)) }}>
            {Array.from({ length: columnas }, (_, c) => (
              <div key={c} className="flex-1">
                <Hueso className={`h-3 ${c === 0 ? "w-20" : anchos[(c + f) % anchos.length]} max-w-full`} />
                {c === 1 && <Hueso className="mt-1.5 h-2 w-14" />}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Lista de tarjetas (avatar/ícono + dos líneas + acción). */
export function ListaHueso({ elementos = 5, className = "" }: { elementos?: number } & Clase) {
  return (
    <div aria-hidden className={`space-y-3 ${className}`}>
      {Array.from({ length: elementos }, (_, i) => (
        <div key={i} className="glass-panel flex items-center gap-4 rounded-2xl p-4" style={{ opacity: 1 - i * (0.5 / Math.max(1, elementos)) }}>
          <Hueso className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Hueso className="h-3 w-1/3" />
            <Hueso className="h-2.5 w-2/3" />
          </div>
          <Hueso className="hidden h-8 w-24 rounded-xl sm:block" />
        </div>
      ))}
    </div>
  );
}

/** Rejilla de tarjetas con cabecera y contenido (catálogos, flota, configuración). */
export function TarjetasHueso({ cantidad = 6, className = "" }: { cantidad?: number } & Clase) {
  return (
    <div aria-hidden className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${className}`}>
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="glass-panel space-y-4 rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <Hueso className="h-10 w-10 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Hueso className="h-3 w-1/2" />
              <Hueso className="h-2.5 w-1/3" />
            </div>
          </div>
          <LineasHueso lineas={3} />
          <div className="flex gap-2">
            <Hueso className="h-6 w-16 rounded-full" />
            <Hueso className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Panel genérico: título + bloque (gráficos, formularios). */
export function PanelHueso({ alto = "h-56", className = "" }: { alto?: string } & Clase) {
  return (
    <div aria-hidden className={`glass-panel space-y-4 rounded-2xl p-5 ${className}`}>
      <div className="flex items-center justify-between">
        <Hueso className="h-3.5 w-40" />
        <Hueso className="h-8 w-24 rounded-xl" />
      </div>
      <Hueso className={`${alto} w-full rounded-xl`} />
    </div>
  );
}

/**
 * Vista completa de carga para una página de la intranet: encabezado y el
 * cuerpo que corresponda a la sección. Usa el mismo padding que las páginas
 * para que el cambio a contenido real no mueva nada.
 */
export function PaginaHueso({
  variante = "tabla",
  indicadores = 0,
  etiqueta = "Cargando sección…",
}: {
  variante?: "tabla" | "lista" | "tarjetas" | "panel";
  indicadores?: number;
  etiqueta?: string;
}) {
  return (
    <ZonaCarga etiqueta={etiqueta} className="min-h-screen space-y-6 p-4 sm:p-6">
      <EncabezadoHueso />
      {indicadores > 0 && <IndicadoresHueso cantidad={indicadores} />}
      {variante === "tabla" && <TablaHueso />}
      {variante === "lista" && <ListaHueso />}
      {variante === "tarjetas" && <TarjetasHueso />}
      {variante === "panel" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <PanelHueso />
          <PanelHueso />
          <PanelHueso className="lg:col-span-2" alto="h-40" />
        </div>
      )}
    </ZonaCarga>
  );
}
