import {
  getMisComandas,
  getMisComandasRef,
  vincularMiComanda,
  type ComandaEstado,
  type GetMisComandasData,
} from "@/src/dataconnect-generated";
import { auth, dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";
import { normalizarNumeroComanda } from "@/lib/seguimiento/qr";
import { ESTADOS_POR_VISTA, type VistaPedidos } from "./vistas";

/** Comanda individual retornada por Data Connect para el portal de clientes. */
export type PedidoCliente = GetMisComandasData["comandas"][number];
/** Cantidad de pedidos cargados por página en el listado del portal. */
export const TAMANO_PAGINA = 10;

export type ResultadoMisComandas = {
  pedidos: PedidoCliente[];
  total: number;
};

function construirVariables(estado: ComandaEstado | null, pagina: number, vista: VistaPedidos) {
  return {
    ...(estado === null ? {} : { estado }),
    estados: ESTADOS_POR_VISTA[vista],
    limit: TAMANO_PAGINA,
    offset: pagina * TAMANO_PAGINA,
  };
}

/**
 * Consulta una página de pedidos del cliente autenticado filtrada por pestaña y estado.
 * Usa `SERVER_ONLY` para mostrar siempre el avance real sin caché local desactualizada.
 */
export async function consultarMisComandas(estado: ComandaEstado | null, pagina: number, vista: VistaPedidos = "todos"): Promise<ResultadoMisComandas> {
  const { data } = await getMisComandas(dataConnect, construirVariables(estado, pagina, vista), { fetchPolicy: "SERVER_ONLY" });
  return { pedidos: data.comandas, total: data.total[0]?._count ?? 0 };
}

/**
 * Suscribe en tiempo real a los pedidos del cliente autenticado.
 */
export function suscribirMisComandas(
  estado: ComandaEstado | null,
  pagina: number,
  vista: VistaPedidos,
  onDatos: (data: ResultadoMisComandas) => void,
  onError?: (error: unknown) => void,
): () => void {
  const variables = construirVariables(estado, pagina, vista);
  return suscribirConsulta(
    () => getMisComandasRef(dataConnect, variables),
    {
      onDatos: (data) => onDatos({ pedidos: data.comandas, total: data.total[0]?._count ?? 0 }),
      onError,
      respaldo: async () => {
        try {
          onDatos(await consultarMisComandas(estado, pagina, vista));
        } catch (error) {
          onError?.(error);
        }
      },
    },
  );
}

/**
 * Asocia una comanda existente a la cuenta del cliente autenticado mediante su número público.
 */
export async function vincularPedido(numero: string) {
  const numeroComanda = normalizarNumeroComanda(numero);
  const user = auth.currentUser;
  if (!user) throw new Error("Inicia sesión para vincular pedidos.");
  // Fuerza la recarga del perfil y del ID token para que Data Connect reciba claims vigentes (p. ej. email verificado).
  await user.reload();
  await user.getIdToken(true);
  await vincularMiComanda(dataConnect, { numeroComanda });
}
