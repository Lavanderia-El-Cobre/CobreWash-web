/**
 * Desagregación del consumo por tipo de prenda (IA01).
 *
 * Cada tipo de prenda tiene un factor de consumo relativo (TipoPrenda.factorConsumo):
 * 1 es una prenda promedio; 1,3 significa que un kg de esa prenda gasta 30 % más
 * insumos que el promedio (toallas absorben más detergente y suavizante); 0,8,
 * un 20 % menos. El modelo trabaja con "kg equivalentes":
 *
 *   kg equivalentes = kg reales × factor de la prenda
 *
 * Las tasas por servicio quedan expresadas por kg equivalente, de modo que con
 * todos los factores en 1 el comportamiento es idéntico al modelo anterior.
 */

/** Factor de una prenda sin configurar o desconocida (prenda promedio). */
export const FACTOR_PRENDA_DEFECTO = 1;
/** Rango admitido; coincide con el @check de GuardarFactorPrenda. */
export const FACTOR_PRENDA_MIN = 0.1;
export const FACTOR_PRENDA_MAX = 5;

const uuid = (id: string) => id.replaceAll("-", "").toLowerCase();

/** Devuelve el factor si es válido; de lo contrario, el factor promedio. */
export function factorValido(factor: number | null | undefined): number {
  return typeof factor === "number" && Number.isFinite(factor) && factor >= FACTOR_PRENDA_MIN && factor <= FACTOR_PRENDA_MAX
    ? factor
    : FACTOR_PRENDA_DEFECTO;
}

/** Prenda con su factor, tal como la entregan GetFactoresPrendaIa y GetConsumoPrendasIa. */
export interface PrendaFactor {
  id: string;
  nombre: string;
  factorConsumo: number;
}

/** Índice por UUID normalizado (con o sin guiones) para cruzar con líneas de comanda. */
export function indicePrendas(prendas: PrendaFactor[] | null | undefined): Map<string, PrendaFactor> {
  return new Map((prendas ?? []).map((p) => [uuid(p.id), { ...p, factorConsumo: factorValido(p.factorConsumo) }]));
}

/** Factor de una prenda por id; el promedio si no existe o no tiene id. */
export function factorDePrenda(indice: Map<string, PrendaFactor>, prendaId: string | null | undefined): number {
  return prendaId ? indice.get(uuid(prendaId))?.factorConsumo ?? FACTOR_PRENDA_DEFECTO : FACTOR_PRENDA_DEFECTO;
}

/** Explicación corta del factor para la interfaz: "30 % más que el promedio". */
export function describirFactor(factor: number): string {
  const diferencia = Math.round((factorValido(factor) - 1) * 100);
  if (diferencia === 0) return "Consumo promedio";
  return `${Math.abs(diferencia)} % ${diferencia > 0 ? "más" : "menos"} que el promedio`;
}
