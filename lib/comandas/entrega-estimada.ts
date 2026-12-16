/**
 * Entrega estimada opcional de una comanda.
 *
 * El formulario trabaja con el valor de un `<input type="datetime-local">`
 * ("2026-12-15T18:30", hora local del equipo de recepción) y la base de datos
 * con un Timestamp ISO. Estas funciones convierten entre ambos, validan y
 * describen la fecha en lenguaje corriente ("en 3 h", "atrasada 2 d").
 */

/** Atajos que ofrece el formulario. `horas: null` deja la comanda sin estimación. */
export const ATAJOS_ENTREGA = [
  { id: "sin", etiqueta: "Sin definir", horas: null },
  { id: "4h", etiqueta: "En 4 h", horas: 4 },
  { id: "24h", etiqueta: "24 h", horas: 24 },
  { id: "48h", etiqueta: "48 h", horas: 48 },
  { id: "72h", etiqueta: "72 h", horas: 72 },
] as const;

/** Plazo máximo admitido: más allá suele ser un error de tipeo en el año. */
export const MAX_DIAS_ENTREGA = 60;

const dos = (n: number) => String(n).padStart(2, "0");

/** Fecha → valor de `datetime-local` en la hora local del navegador. */
export function aValorLocal(fecha: Date): string {
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}T${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
}

/** ISO guardado → valor de `datetime-local`; vacío si no hay fecha válida. */
export function isoAValorLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime()) ? "" : aValorLocal(fecha);
}

/** Valor de `datetime-local` → ISO para la base; `null` si está vacío o es inválido. */
export function valorLocalAIso(valor: string): string | null {
  if (!valor.trim()) return null;
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha.toISOString();
}

/**
 * Suma horas a `ahora` y redondea hacia arriba al cuarto de hora siguiente,
 * para que un atajo dé "18:15" y no "18:07".
 */
export function entregaEnHoras(horas: number, ahora = new Date()): string {
  const fecha = new Date(ahora.getTime() + horas * 3_600_000);
  fecha.setSeconds(0, 0);
  const resto = fecha.getMinutes() % 15;
  if (resto) fecha.setMinutes(fecha.getMinutes() + 15 - resto);
  return aValorLocal(fecha);
}

/** Mensaje de error para el formulario, o `null` si el valor es aceptable (vacío incluido). */
export function validarEntregaEstimada(valor: string, ahora = new Date()): string | null {
  if (!valor.trim()) return null;
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "La fecha de entrega no es válida.";
  if (fecha.getTime() <= ahora.getTime()) return "La entrega estimada debe ser posterior a este momento.";
  if (fecha.getTime() - ahora.getTime() > MAX_DIAS_ENTREGA * 86_400_000) return `La entrega estimada no puede superar ${MAX_DIAS_ENTREGA} días.`;
  return null;
}

function plazo(ms: number): string {
  const minutos = Math.round(ms / 60_000);
  if (minutos < 60) return `${Math.max(1, minutos)} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 48) return `${horas} h`;
  return `${Math.round(horas / 24)} d`;
}

export interface DescripcionEntrega {
  /** "en 3 h", "atrasada 2 d". */
  relativo: string;
  /** "lun 16 dic, 18:30" en hora de Chile. */
  fecha: string;
  atrasada: boolean;
  /** Menos de 3 horas para la entrega. */
  proxima: boolean;
}

/** Describe una entrega estimada respecto de `ahora`. `null` si no hay fecha. */
export function describirEntrega(iso: string | null | undefined, ahora = new Date()): DescripcionEntrega | null {
  if (!iso) return null;
  const objetivo = new Date(iso);
  if (Number.isNaN(objetivo.getTime())) return null;
  const diferencia = objetivo.getTime() - ahora.getTime();
  const fecha = objetivo.toLocaleString("es-CL", {
    timeZone: "America/Santiago", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).replace(/\./g, "");
  if (diferencia < 0) return { relativo: `atrasada ${plazo(-diferencia)}`, fecha, atrasada: true, proxima: false };
  return { relativo: `en ${plazo(diferencia)}`, fecha, atrasada: false, proxima: diferencia < 3 * 3_600_000 };
}
