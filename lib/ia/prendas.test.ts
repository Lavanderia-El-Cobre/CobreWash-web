import { describe, expect, it } from "vitest";
import { estimarConsumoComanda, type ModeloComanda } from "./comanda";
import { desglosarPorPrenda, estimarComanda, kgPorServicio } from "./prediccion";
import { describirFactor, factorDePrenda, factorValido, indicePrendas } from "./prendas";
import { prepararRecalculo, type DatosRecalculo } from "./recalculo";

const sin = (id: string) => id.replaceAll("-", "");
const DET = "10000000-0000-4000-8000-000000000001";
const LAV = "20000000-0000-4000-8000-000000000001";
const TOALLA = "30000000-0000-4000-8000-000000000001";
const SABANA = "30000000-0000-4000-8000-000000000002";

describe("factores por tipo de prenda", () => {
  it("acepta factores en rango y usa 1 para valores ausentes o inválidos", () => {
    expect(factorValido(1.3)).toBe(1.3);
    expect([undefined, null, Number.NaN, 0, 0.05, 6].map(factorValido)).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it("cruza ids con o sin guiones y describe el factor", () => {
    const indice = indicePrendas([{ id: TOALLA, nombre: "TOALLA", factorConsumo: 1.3 }]);
    expect(factorDePrenda(indice, sin(TOALLA))).toBe(1.3);
    expect(factorDePrenda(indice, SABANA)).toBe(1);
    expect(factorDePrenda(indice, null)).toBe(1);
    expect(describirFactor(1.3)).toBe("30 % más que el promedio");
    expect(describirFactor(0.8)).toBe("20 % menos que el promedio");
    expect(describirFactor(1)).toBe("Consumo promedio");
  });
});

describe("estimación desagregada por prenda", () => {
  const insumos = [{ id: "det", nombre: "Detergente", unidadMedida: "ml", stockActual: 1000 }];
  const tasas = { det: [{ servicioId: "lav", tasaInicial: 10, tasaActual: 10 }] };
  const lineas = [
    { servicioId: "lav", kg: 6, prendaId: "toalla", prendaNombre: "TOALLA", factor: 1.5 },
    { servicioId: "lav", kg: 4, prendaId: "sabana", prendaNombre: "SÁBANA", factor: 1 },
  ];

  it("pondera cada kg por el factor de su prenda", () => {
    expect(kgPorServicio(lineas)).toEqual({ lav: 6 * 1.5 + 4 });
    expect(kgPorServicio([{ servicioId: "lav", kg: 10 }])).toEqual({ lav: 10 });
  });

  it("el desglose por prenda suma exactamente el total estimado", () => {
    const r = estimarComanda({ lineas, tasas, insumos, margenSeguridad: 0 });
    expect(r.insumos[0].estimado).toBeCloseTo(130);
    expect(r.porPrenda.map((p) => [p.nombre, p.kg, p.kgEquivalentes, p.insumos[0].estimado])).toEqual([
      ["TOALLA", 6, 9, 90],
      ["SÁBANA", 4, 4, 40],
    ]);
    const suma = r.porPrenda.reduce((s, p) => s + p.insumos[0].estimado, 0);
    expect(suma).toBeCloseTo(r.insumos[0].estimado);
  });

  it("agrupa líneas repetidas de la misma prenda y omite insumos sin dosis", () => {
    const d = desglosarPorPrenda({
      lineas: [...lineas, { servicioId: "lav", kg: 2, prendaId: "toalla", prendaNombre: "TOALLA", factor: 1.5 }, { servicioId: "otro", kg: 3 }],
      tasas, insumos,
    });
    expect(d.find((p) => p.prendaId === "toalla")).toMatchObject({ kg: 8, kgEquivalentes: 12 });
    expect(d.find((p) => p.prendaId === null)).toMatchObject({ nombre: "Sin tipo de prenda", kg: 3, insumos: [] });
  });
});

describe("estimación del formulario con prendas", () => {
  const modelo: ModeloComanda = {
    configuracionIa: { margenSeguridad: 0 },
    tasaConsumos: [{ tipoServicioId: LAV, insumoId: DET, tasaInicial: 10, tasaActual: 10, unidad: "ml" }],
    insumos: [{ id: DET, nombre: "Detergente", unidadMedida: "L", stockActual: 10 }],
    modeloVigente: [],
    tipoPrendas: [{ id: TOALLA, nombre: "TOALLA", factorConsumo: 1.5 }, { id: SABANA, nombre: "SÁBANA", factorConsumo: 1 }],
  };

  it("usa el factor de cada prenda y entrega el desglose", () => {
    const r = estimarConsumoComanda(modelo, LAV, 10, [
      { prendaId: TOALLA, nombre: "TOALLA", kg: 6 },
      { prendaId: SABANA, nombre: "SÁBANA", kg: 4 },
    ]);
    expect(r.insumos[0].estimado).toBeCloseTo(0.13);
    expect(r.porPrenda.map((p) => p.nombre)).toEqual(["TOALLA", "SÁBANA"]);
  });

  it("sin prendas o si no suman el peso total, estima como prenda promedio", () => {
    expect(estimarConsumoComanda(modelo, LAV, 10).insumos[0].estimado).toBeCloseTo(0.1);
    const r = estimarConsumoComanda(modelo, LAV, 10, [{ prendaId: TOALLA, nombre: "TOALLA", kg: 3 }]);
    expect(r.insumos[0].estimado).toBeCloseTo(0.1);
    expect(r.porPrenda[0].prendaId).toBeNull();
  });

  it("una prenda fuera del catálogo cuenta con factor 1", () => {
    const r = estimarConsumoComanda(modelo, LAV, 10, [{ prendaId: null, nombre: "Cortina nueva", kg: 10 }]);
    expect(r.insumos[0].estimado).toBeCloseTo(0.1);
    expect(r.porPrenda[0]).toMatchObject({ nombre: "Cortina nueva", factor: 1 });
  });
});

describe("recálculo con kg equivalentes", () => {
  const dia = (n: number, hora = 23) => new Date(Date.UTC(2026, 8, n, hora)).toISOString();
  /** Cuatro semanas: 1.000 kg reales por semana y 10 L de consumo. */
  const datos = (factor: number): DatosRecalculo => ({
    configuracionIa: { margenSeguridad: 0.15, lambda: 0, incluirSimulado: false },
    tasaConsumos: [{ tipoServicioId: LAV, insumoId: DET, tasaInicial: 10, tasaActual: 10, unidad: "ml", fuente: null, tipoServicio: { nombre: "Lavado" } }],
    insumos: [{ id: sin(DET), nombre: "Detergente", unidadMedida: "L" }],
    conteoInventarios: [1, 8, 15, 22, 29].map((d, i) => ({ insumoId: sin(DET), cantidadContada: 100 - 10 * i, creadoEn: dia(d), fechaConteo: null, origen: "REAL" as const })),
    movimientoInventarios: [],
    comandaDetalles: [3, 10, 17, 24].map((d) => ({
      tipoServicioId: sin(LAV), pesoKg: 1000, comanda: { fechaRecepcion: dia(d, 12) },
      tipoPrenda: { id: TOALLA, nombre: "TOALLA", factorConsumo: factor },
    })),
    produccionSimuladas: [],
    modelos: [{ _count: 0 }],
  });

  it("aprende la dosis por kg de prenda promedio y registra los factores usados", () => {
    const base = prepararRecalculo(datos(1), { id: "m1", usuarioId: "a", ahora: new Date(dia(30)) });
    const toallas = prepararRecalculo(datos(2), { id: "m2", usuarioId: "a", ahora: new Date(dia(30)) });
    expect(base.tasas[0].tasaActual).toBeCloseTo(10, 1);
    // Con factor 2 cada kg real equivale a 2 kg promedio: la dosis por kg promedio es la mitad.
    expect(toallas.tasas[0].tasaActual).toBeCloseTo(5, 1);
    expect(toallas.detalle.prendas).toEqual([{ prendaId: sin(TOALLA), nombre: "TOALLA", factor: 2, kg: 4000 }]);
  });
});
