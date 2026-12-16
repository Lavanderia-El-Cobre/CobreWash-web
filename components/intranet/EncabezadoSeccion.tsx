/**
 * Encabezado común de las secciones de la intranet, tomado del panel de
 * producción: antetítulo pequeño en color de marca (sin íconos), título grande
 * y una descripción breve. Las acciones quedan a la derecha en escritorio y
 * debajo del texto en celular.
 *
 * No anima por su cuenta: la página completa ya entra con la plantilla de la
 * intranet y un segundo escalonado sólo haría esperar a quien navega a diario.
 */
export default function EncabezadoSeccion({
  antetitulo,
  titulo,
  descripcion,
  acciones,
  children,
}: {
  antetitulo: React.ReactNode;
  titulo: React.ReactNode;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  /** Contenido adicional bajo el encabezado (avisos breves, etc.). */
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
          {antetitulo}
        </p>
        <h1 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
          {titulo}
        </h1>
        {descripcion && (
          <p className="mt-1 max-w-2xl text-sm text-stone-500 dark:text-stone-400">
            {descripcion}
          </p>
        )}
        {children}
      </div>
      {acciones && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {acciones}
        </div>
      )}
    </header>
  );
}

/** Botón principal de las acciones del encabezado. */
export const BOTON_ENCABEZADO =
  "press flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-bold text-white shadow-premium transition-[box-shadow,transform,opacity] duration-150 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50";
/** Botón secundario (actualizar, exportar…) de las acciones del encabezado. */
export const BOTON_ENCABEZADO_SECUNDARIO =
  "press flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-200/80 bg-white/80 px-3.5 py-2.5 text-sm font-bold text-stone-700 transition-[background-color,transform] duration-150 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-stone-200 dark:hover:bg-white/10";

/**
 * Entrada breve para los bloques de una sección: sólo opacidad y 4 px, con un
 * desfase mínimo (máx. 80 ms) para que el contenido aparezca casi a la vez.
 * Uso: `<motion.section {...entradaBloque(1)}>`.
 */
export function entradaBloque(orden = 0) {
  return {
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.16, delay: Math.min(orden * 0.025, 0.08), ease: [0.23, 1, 0.32, 1] as const },
  };
}
