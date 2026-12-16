import { describe, expect, it } from "vitest";
import { estadoAtencion } from "./horario";

// Diciembre: Chile continental está en UTC-3 (horario de verano).
const santiago = (iso: string) => new Date(`${iso}-03:00`);

describe("estadoAtencion", () => {
  it("abre de lunes a viernes de 11:30 a 20:00", () => {
    expect(estadoAtencion(santiago("2026-12-15T12:00:00"))).toEqual({ abierto: true, texto: "Abierto ahora · cierra 20:00" });
    expect(estadoAtencion(santiago("2026-12-15T11:29:00")).texto).toBe("Cerrado · abre hoy 11:30");
    expect(estadoAtencion(santiago("2026-12-15T20:00:00")).texto).toBe("Cerrado · abre mañana 11:30");
  });

  it("el sábado atiende de 10:00 a 14:00 y el domingo cierra", () => {
    expect(estadoAtencion(santiago("2026-12-19T13:59:00")).abierto).toBe(true);
    expect(estadoAtencion(santiago("2026-12-19T14:00:00")).texto).toBe("Cerrado · abre lun 11:30");
    expect(estadoAtencion(santiago("2026-12-20T12:00:00")).texto).toBe("Cerrado · abre mañana 11:30");
  });

  it("el viernes de noche anuncia la apertura del sábado", () => {
    expect(estadoAtencion(santiago("2026-12-18T21:00:00")).texto).toBe("Cerrado · abre mañana 10:00");
  });
});
