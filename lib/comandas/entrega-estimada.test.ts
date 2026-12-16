import { describe, expect, it } from "vitest";
import {
  aValorLocal, describirEntrega, entregaEnHoras, isoAValorLocal, validarEntregaEstimada, valorLocalAIso,
} from "./entrega-estimada";

const ahora = new Date(2026, 11, 15, 10, 7); // 15 dic 2026, 10:07 hora local

describe("conversión de valores", () => {
  it("ida y vuelta entre datetime-local e ISO conserva el instante", () => {
    const valor = "2026-12-16T18:30";
    const iso = valorLocalAIso(valor);
    expect(iso).not.toBeNull();
    expect(isoAValorLocal(iso)).toBe(valor);
  });
  it("vacío o inválido no produce fecha", () => {
    expect(valorLocalAIso("")).toBeNull();
    expect(valorLocalAIso("mañana")).toBeNull();
    expect(isoAValorLocal(null)).toBe("");
    expect(isoAValorLocal("no-es-fecha")).toBe("");
  });
});

describe("atajos", () => {
  it("redondea al cuarto de hora siguiente", () => {
    expect(entregaEnHoras(4, ahora)).toBe(aValorLocal(new Date(2026, 11, 15, 14, 15)));
    expect(entregaEnHoras(24, ahora)).toBe(aValorLocal(new Date(2026, 11, 16, 10, 15)));
  });
  it("no mueve una hora que ya cae en cuarto exacto", () => {
    expect(entregaEnHoras(2, new Date(2026, 11, 15, 10, 30))).toBe("2026-12-15T12:30");
  });
});

describe("validación", () => {
  it("acepta vacío porque la estimación es opcional", () => {
    expect(validarEntregaEstimada("", ahora)).toBeNull();
  });
  it("rechaza fechas pasadas, inválidas o demasiado lejanas", () => {
    expect(validarEntregaEstimada("2026-12-15T09:00", ahora)).toMatch(/posterior/);
    expect(validarEntregaEstimada("xx", ahora)).toMatch(/no es válida/);
    expect(validarEntregaEstimada("2027-06-01T10:00", ahora)).toMatch(/60 días/);
  });
  it("acepta una fecha futura razonable", () => {
    expect(validarEntregaEstimada("2026-12-17T12:00", ahora)).toBeNull();
  });
});

describe("descripción relativa", () => {
  it("describe plazos futuros en minutos, horas o días", () => {
    expect(describirEntrega(new Date(ahora.getTime() + 25 * 60_000).toISOString(), ahora)?.relativo).toBe("en 25 min");
    const pronto = describirEntrega(new Date(ahora.getTime() + 2 * 3_600_000).toISOString(), ahora);
    expect(pronto).toMatchObject({ relativo: "en 2 h", proxima: true, atrasada: false });
    expect(describirEntrega(new Date(ahora.getTime() + 72 * 3_600_000).toISOString(), ahora)?.relativo).toBe("en 3 d");
  });
  it("marca las entregas vencidas como atrasadas", () => {
    const vencida = describirEntrega(new Date(ahora.getTime() - 5 * 3_600_000).toISOString(), ahora);
    expect(vencida).toMatchObject({ relativo: "atrasada 5 h", atrasada: true, proxima: false });
  });
  it("sin fecha no hay descripción", () => {
    expect(describirEntrega(null, ahora)).toBeNull();
    expect(describirEntrega("basura", ahora)).toBeNull();
  });
});
