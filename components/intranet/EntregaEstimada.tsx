"use client";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CalendarClock, Loader2 } from "lucide-react";
import ModalIntranet, { BOTON_MODAL_PRIMARIO, BOTON_MODAL_SECUNDARIO } from "@/components/intranet/ModalIntranet";
import {
  ATAJOS_ENTREGA, describirEntrega, entregaEnHoras, isoAValorLocal, validarEntregaEstimada, valorLocalAIso,
} from "@/lib/comandas/entrega-estimada";

/** Re-evalúa cada minuto: "en 3 h" no debe quedar congelado en pantalla. */
function useAhora(intervalo = 60_000) {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), intervalo);
    return () => clearInterval(id);
  }, [intervalo]);
  return ahora;
}

/**
 * Campo opcional de entrega estimada: atajos (4/24/48/72 h) y selector de
 * fecha y hora. Trabaja con el valor de `datetime-local`; vacío = sin definir.
 */
export function CampoEntregaEstimada({ valor, onChange, disabled = false }: {
  valor: string;
  onChange: (valor: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const ahora = useAhora();
  const error = validarEntregaEstimada(valor, ahora);
  const descripcion = error ? null : describirEntrega(valorLocalAIso(valor), ahora);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Entrega estimada <span className="font-semibold normal-case tracking-normal text-stone-400">· opcional</span>
        </label>
      </div>
      <div role="group" aria-label="Atajos de entrega estimada" className="flex flex-wrap gap-1.5">
        {ATAJOS_ENTREGA.map((atajo) => {
          const activo = atajo.horas === null && !valor;
          return (
            <button
              key={atajo.id}
              type="button"
              disabled={disabled}
              aria-pressed={atajo.horas === null ? activo : undefined}
              onClick={() => onChange(atajo.horas === null ? "" : entregaEnHoras(atajo.horas))}
              className={`press rounded-lg border px-2.5 py-1.5 text-[11px] font-bold disabled:opacity-50 ${activo
                ? "border-brand-500/50 bg-brand-500/10 text-brand-700 dark:text-brand-300"
                : "border-stone-200 bg-white text-stone-600 hover:border-brand-500/40 hover:text-brand-700 dark:border-white/10 dark:bg-stone-800 dark:text-stone-300 dark:hover:text-brand-300"}`}
            >
              {atajo.etiqueta}
            </button>
          );
        })}
      </div>
      <div className="relative">
        <CalendarClock aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          id={id}
          type="datetime-local"
          value={valor}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-ayuda`}
          className={`w-full rounded-xl border bg-stone-50 py-3 pl-10 pr-4 text-sm text-stone-800 transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-2 dark:bg-stone-800 dark:text-stone-200 dark:[color-scheme:dark] ${error
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
            : "border-stone-200 focus:border-brand-500 focus:ring-brand-500/20 dark:border-white/10"}`}
        />
      </div>
      <p id={`${id}-ayuda`} aria-live="polite" className={`min-h-4 text-[11px] font-semibold ${error ? "text-red-600 dark:text-red-400" : "text-stone-500 dark:text-stone-400"}`}>
        {error ?? (descripcion
          ? <>Se mostrará al cliente: <span className="text-stone-700 dark:text-stone-200">{descripcion.fecha}</span> · {descripcion.relativo}</>
          : "Sin compromiso de entrega: el seguimiento mostrará «Sin registro».")}
      </p>
    </div>
  );
}

/** Chip compacto para listas: "en 3 h", con color de alerta si vence pronto o ya venció. */
export function ChipEntregaEstimada({ iso, activa = true }: { iso?: string | null; activa?: boolean }) {
  const ahora = useAhora();
  const d = describirEntrega(iso, ahora);
  if (!d) return null;
  const tono = !activa
    ? "text-stone-400 dark:text-stone-500"
    : d.atrasada
      ? "bg-red-500/10 text-red-600 dark:text-red-400"
      : d.proxima
        ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
        : "bg-stone-500/10 text-stone-500 dark:text-stone-400";
  return (
    <span title={`Entrega estimada: ${d.fecha}`} className={`mt-1 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${tono}`}>
      <CalendarClock aria-hidden className="h-3 w-3" />
      <span className="sr-only">Entrega estimada </span>
      {activa ? d.relativo : d.fecha}
    </span>
  );
}

/** Modal para fijar, cambiar o quitar la entrega estimada de una comanda activa. */
export function ModalEntregaEstimada({ numero, isoActual, onCerrar, onGuardar }: {
  numero: string;
  isoActual?: string | null;
  onCerrar: () => void;
  /** Persiste el cambio; recibe ISO o `null` para quitar la estimación. */
  onGuardar: (iso: string | null) => Promise<void>;
}) {
  const inicial = isoAValorLocal(isoActual);
  const [valor, setValor] = useState(inicial);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sinCambios = valor === inicial;
  const invalido = validarEntregaEstimada(valor) !== null;

  const guardar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (guardando || sinCambios || invalido) return;
    setGuardando(true);
    setError(null);
    try {
      await onGuardar(valorLocalAIso(valor));
    } catch {
      setError("No se pudo guardar la entrega estimada. La comanda pudo cambiar de estado; actualiza e intenta de nuevo.");
      setGuardando(false);
    }
  };

  return (
    <ModalIntranet
      onCerrar={onCerrar}
      bloqueado={guardando}
      tamano="sm"
      icono={CalendarClock}
      etiqueta="Planificación"
      titulo={`Entrega de ${numero}`}
      subtitulo="Compromiso de entrega que verá el cliente en el seguimiento."
      onSubmit={guardar}
      noValidate
      pie={
        <>
          <button type="button" onClick={onCerrar} disabled={guardando} className={BOTON_MODAL_SECUNDARIO}>Cancelar</button>
          <button type="submit" disabled={guardando || sinCambios || invalido} className={BOTON_MODAL_PRIMARIO}>
            {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
            {guardando ? "Guardando…" : valor ? "Guardar entrega" : "Quitar estimación"}
          </button>
        </>
      }
    >
      <AnimatePresence initial={false}>
        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />{error}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <CampoEntregaEstimada valor={valor} onChange={setValor} disabled={guardando} />
    </ModalIntranet>
  );
}
