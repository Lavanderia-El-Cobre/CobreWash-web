import type { GetFactoresPrendaIaData, GetMiPerfilData, GetModeloComandaIaData } from "@/src/dataconnect-generated";
import { serviciosAdmin } from "@/lib/firebase/admin";
import { verificarSesionAdmin } from "@/lib/firebase/sesion-admin";
import { estimarConsumoComanda, PESO_MAXIMO_KG, TOLERANCIA_PESO_KG, type ModeloComanda, type PesoPrenda } from "@/lib/ia/comanda";
import { ErrorIa, errorIa, leerJson, responder } from "@/lib/ia/servidor";

// Requiere runtime Node.js para Firebase Admin SDK y verificación de sesión.
export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
/** Máximo de líneas por prenda aceptadas; igual al límite de detalles de una comanda. */
const MAXIMO_PRENDAS = 100;

/** Valida el desglose opcional `prendas` y lo lleva al formato de lib/ia/comanda. */
function leerPrendas(valor: unknown, pesoTotal: number): { tipoPrendaId: string; pesoKg: number }[] | null {
  if (valor === undefined || valor === null) return null;
  if (!Array.isArray(valor) || valor.length === 0 || valor.length > MAXIMO_PRENDAS) {
    throw new ErrorIa(400, `Envía entre 1 y ${MAXIMO_PRENDAS} prendas.`);
  }
  const prendas = valor.map((p) => {
    const id = (p as { tipoPrendaId?: unknown })?.tipoPrendaId;
    const kg = (p as { pesoKg?: unknown })?.pesoKg;
    if (typeof id !== "string" || !UUID.test(id)) throw new ErrorIa(400, "Prenda inválida.");
    if (typeof kg !== "number" || !Number.isFinite(kg) || kg <= 0 || kg > PESO_MAXIMO_KG) throw new ErrorIa(400, "Peso de prenda inválido.");
    return { tipoPrendaId: id, pesoKg: kg };
  });
  const suma = prendas.reduce((s, p) => s + p.pesoKg, 0);
  if (Math.abs(suma - pesoTotal) > TOLERANCIA_PESO_KG) throw new ErrorIa(400, "El peso de las prendas debe sumar el peso total.");
  return prendas;
}

/**
 * Estima el consumo de insumos para una comanda en curso (equivalente al cálculo
 * de `ConsumoEstimado` en la intranet). Utilizado por la app móvil, que no
 * embebe el modelo de IA y solo envía el servicio y el peso total.
 *
 * - **Contrato HTTP**: `POST /api/ia/estimar-comanda` con JSON `{ tipoServicioId: UUID, pesoKg: number }`
 *   (`pesoKg` finito en `(0, PESO_MAXIMO_KG]`). Opcional (IA01):
 *   `prendas: [{ tipoPrendaId: UUID, pesoKg: number }]` (1 a 100, deben sumar `pesoKg`)
 *   pondera cada kg por el factor de su prenda y agrega `porPrenda` a la respuesta.
 *   Límite del cuerpo: 8.000 bytes.
 * - **Autenticación y roles**: `Authorization: Bearer <ID token>` vigente y no
 *   revocado. `GetModeloComandaIa` se ejecuta con impersonación del llamante,
 *   exigiendo rol `admin` o `recepcionista` activo. Solo `admin` recibe el campo
 *   `stockActual`; recepción recibe únicamente rangos y alerta de suficiencia.
 * - **Efectos / idempotencia**: solo lectura (idempotente); no persiste datos ni
 *   altera el inventario.
 * - **Respuestas**:
 *   - `200`: `{ insumos, alerta, sinTasas }` y, si se enviaron prendas, `porPrenda`.
 *   - `400`: servicio o peso fuera de rango, o JSON inválido.
 *   - `401`: falta token Bearer o la sesión venció/fue revocada.
 *   - `403`: rol no autorizado o cuenta inactiva.
 *   - `503`: fallo al validar la sesión contra Firebase.
 */
export async function POST(request: Request) {
  try {
    const bearer = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1];
    if (!bearer) throw new ErrorIa(401, "Inicia sesión.");
    const admin = serviciosAdmin();
    const token = await verificarSesionAdmin(admin.auth, bearer, {
      sesionVencida: () => new ErrorIa(401, "La sesión venció. Vuelve a iniciar sesión."),
      servidor: () => new ErrorIa(503, "El servidor no pudo validar la sesión con Firebase."),
    });

    const cuerpo = (await leerJson(request, 8_000)) as { tipoServicioId?: unknown; pesoKg?: unknown; prendas?: unknown } | null;
    const servicioId = cuerpo?.tipoServicioId;
    const kg = cuerpo?.pesoKg;
    if (typeof servicioId !== "string" || !UUID.test(servicioId)) throw new ErrorIa(400, "Servicio inválido.");
    if (typeof kg !== "number" || !Number.isFinite(kg) || kg <= 0 || kg > PESO_MAXIMO_KG) {
      throw new ErrorIa(400, `El peso debe ser mayor que 0 y hasta ${PESO_MAXIMO_KG.toLocaleString("es-CL")} kg.`);
    }
    const prendas = leerPrendas(cuerpo?.prendas, kg);

    const como = { impersonate: { authClaims: token } };
    let modelo: ModeloComanda;
    try {
      modelo = (await admin.db.executeQuery<GetModeloComandaIaData, Record<string, never>>("GetModeloComandaIa", {}, como)).data;
    } catch (error) {
      const texto = String(error);
      if (/ECONNREFUSED|ETIMEDOUT|ENOTFOUND|ECONNRESET|UNAVAILABLE|DEADLINE_EXCEEDED|INTERNAL|pq:|fetch failed|network|timeout/i.test(texto)) {
        throw new ErrorIa(503, "No se pudo consultar el modelo de estimación. Intenta nuevamente.");
      }
      throw new ErrorIa(403, "Solo administración y recepción con cuenta activa pueden ver la estimación.");
    }
    const { data: perfil } = await admin.db.executeQuery<GetMiPerfilData, Record<string, never>>("GetMiPerfil", {}, como);
    const verStock = perfil.usuario?.rol.nombre === "admin";

    let pesosPrenda: PesoPrenda[] | undefined;
    if (prendas) {
      const { data: factores } = await admin.db.executeQuery<GetFactoresPrendaIaData, Record<string, never>>("GetFactoresPrendaIa", {}, como);
      modelo = { ...modelo, tipoPrendas: factores.tipoPrendas };
      const nombre = new Map(factores.tipoPrendas.map((p) => [p.id.replaceAll("-", "").toLowerCase(), p.nombre]));
      pesosPrenda = prendas.map((p) => ({
        prendaId: p.tipoPrendaId, kg: p.pesoKg,
        nombre: nombre.get(p.tipoPrendaId.replaceAll("-", "").toLowerCase()) ?? "Prenda sin catálogo",
      }));
    }

    const r = estimarConsumoComanda(modelo, servicioId, kg, pesosPrenda);
    // Las prendas se cruzan con UUID normalizados; la respuesta devuelve el id tal como llegó.
    const idOriginal = new Map((prendas ?? []).map((p) => [p.tipoPrendaId.replaceAll("-", "").toLowerCase(), p.tipoPrendaId]));
    return responder({
      insumos: r.insumos.map((i) => ({
        insumoId: i.insumoId,
        nombre: i.nombre,
        unidad: i.unidad,
        minimo: i.minimo,
        maximo: i.maximo,
        nivel: i.nivel,
        ...(verStock ? { stockActual: i.stockActual } : {}),
      })),
      alerta: r.alerta,
      /** El servicio aún no tiene tasas de consumo en el Módulo IA. */
      sinTasas: r.insumos.length === 0,
      ...(prendas ? {
        porPrenda: r.porPrenda.map((p) => ({
          tipoPrendaId: idOriginal.get(p.prendaId ?? "") ?? p.prendaId, nombre: p.nombre, pesoKg: p.kg, factor: p.factor,
          insumos: p.insumos.map((i) => ({ insumoId: i.insumoId, nombre: i.nombre, unidad: i.unidad, estimado: i.estimado })),
        })),
      } : {}),
    });
  } catch (e) {
    return errorIa(e);
  }
}
