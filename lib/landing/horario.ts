/**
 * Horario de atención de la recepción de Calama, en minutos desde medianoche
 * (hora de Chile continental). Domingo = 0 … sábado = 6. Los festivos no se
 * conocen aquí: la sección los aclara por escrito.
 */
const HORARIO: Record<number, [number, number] | null> = {
  0: null,
  1: [11 * 60 + 30, 20 * 60],
  2: [11 * 60 + 30, 20 * 60],
  3: [11 * 60 + 30, 20 * 60],
  4: [11 * 60 + 30, 20 * 60],
  5: [11 * 60 + 30, 20 * 60],
  6: [10 * 60, 14 * 60],
};

const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

const hhmm = (minutos: number) => `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

/** Día de la semana y minuto del día de `fecha` en America/Santiago. */
function enSantiago(fecha: Date) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(fecha);
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? "";
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(valor("weekday"));
  return { dia, minuto: Number(valor("hour")) * 60 + Number(valor("minute")) };
}

/**
 * Indica si la recepción está abierta en `fecha` y arma un texto breve:
 * "Abierto · cierra 20:00", "Cerrado · abre hoy 11:30" o "Cerrado · abre lun 11:30".
 */
export function estadoAtencion(fecha: Date): { abierto: boolean; texto: string } {
  const { dia, minuto } = enSantiago(fecha);
  const hoy = HORARIO[dia];
  if (hoy && minuto >= hoy[0] && minuto < hoy[1]) {
    return { abierto: true, texto: `Abierto ahora · cierra ${hhmm(hoy[1])}` };
  }
  if (hoy && minuto < hoy[0]) return { abierto: false, texto: `Cerrado · abre hoy ${hhmm(hoy[0])}` };
  for (let salto = 1; salto <= 7; salto++) {
    const siguiente = (dia + salto) % 7;
    const tramo = HORARIO[siguiente];
    if (tramo) {
      const cuando = salto === 1 ? "mañana" : DIAS[siguiente];
      return { abierto: false, texto: `Cerrado · abre ${cuando} ${hhmm(tramo[0])}` };
    }
  }
  return { abierto: false, texto: "Cerrado" };
}
