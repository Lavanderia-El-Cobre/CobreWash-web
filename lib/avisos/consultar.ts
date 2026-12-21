import {
  getAvisosAdministracion,
  getAvisosAdministracionRef,
  getAvisosParaEquipo,
  getAvisosParaEquipoRef,
  type GetAvisosAdministracionData,
} from "@/src/dataconnect-generated";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";

/** Cantidad de avisos internos que se muestran por página. */
export const AVISOS_POR_PAGINA = 20;

export type ResultadoAvisos = {
  avisos: GetAvisosAdministracionData["avisos"];
  total: number;
};

const ROLES_PERSONAL = ["admin", "operario", "recepcionista", "repartidor", "conductor"];

/**
 * Consulta una página de avisos internos desde el servidor (sin caché local).
 * Los administradores ven todos los avisos; el resto del personal solo recibe
 * los avisos dirigidos a todos o a su propio rol.
 *
 * @param rol - Rol interno del usuario autenticado.
 * @param pagina - Número de página basado en 1.
 */
export async function consultarAvisos(rol: string, pagina: number): Promise<ResultadoAvisos> {
  const variables = { limit: AVISOS_POR_PAGINA, offset: (pagina - 1) * AVISOS_POR_PAGINA };
  // SERVER_ONLY evita mostrar avisos vencidos o perder publicaciones recién creadas por caché local.
  const opciones = { fetchPolicy: "SERVER_ONLY" as const };
  if (!ROLES_PERSONAL.includes(rol)) {
    throw new Error("Acceso reservado al personal.");
  }
  const rolConsulta = rol === "conductor" ? "repartidor" : rol;
  const { data } = rol === "admin"
    ? await getAvisosAdministracion(dataConnect, variables, opciones)
    : await getAvisosParaEquipo(dataConnect, { ...variables, rol: rolConsulta }, opciones);
  return { avisos: data.avisos, total: data.total[0]?._count ?? 0 };
}

/**
 * Suscribe en tiempo real a una página de avisos internos según el rol del usuario.
 */
export function suscribirAvisos(
  rol: string,
  pagina: number,
  onDatos: (data: ResultadoAvisos) => void,
  onError?: (error: unknown) => void,
): () => void {
  if (!ROLES_PERSONAL.includes(rol)) {
    onError?.(new Error("Acceso reservado al personal."));
    return () => {};
  }
  const variables = { limit: AVISOS_POR_PAGINA, offset: (pagina - 1) * AVISOS_POR_PAGINA };
  const rolConsulta = rol === "conductor" ? "repartidor" : rol;
  const respaldo = async () => {
    try {
      onDatos(await consultarAvisos(rol, pagina));
    } catch (error) {
      onError?.(error);
    }
  };
  if (rol === "admin") {
    return suscribirConsulta(
      () => getAvisosAdministracionRef(dataConnect, variables),
      {
        onDatos: (data) => onDatos({ avisos: data.avisos, total: data.total[0]?._count ?? 0 }),
        onError,
        respaldo,
      },
    );
  }
  return suscribirConsulta(
    () => getAvisosParaEquipoRef(dataConnect, { ...variables, rol: rolConsulta }),
    {
      onDatos: (data) => onDatos({ avisos: data.avisos, total: data.total[0]?._count ?? 0 }),
      onError,
      respaldo,
    },
  );
}
