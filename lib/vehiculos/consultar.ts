import {
  getFlotaVehiculos,
  getFlotaVehiculosRef,
  type GetFlotaVehiculosData,
} from "@/src/dataconnect-generated";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";

const PAGE_SIZE = 200;

async function completarPaginasFlota(primera: GetFlotaVehiculosData): Promise<GetFlotaVehiculosData> {
  if (primera.salidas.length < PAGE_SIZE) return primera;
  const salidas = new Map<string, GetFlotaVehiculosData["salidas"][number]>();
  primera.salidas.forEach((s) => salidas.set(s.id, s));
  for (let offset = PAGE_SIZE; ; offset += PAGE_SIZE) {
    const { data } = await getFlotaVehiculos(dataConnect, { limit: PAGE_SIZE, offset }, { fetchPolicy: "SERVER_ONLY" });
    data.salidas.forEach((s) => salidas.set(s.id, s));
    if (data.salidas.length < PAGE_SIZE) return { ...primera, salidas: [...salidas.values()] };
  }
}

/**
 * Carga el estado completo de la flota (vehículos, conductores y todas las salidas).
 * Pagina las salidas de a 200 registros forzando `SERVER_ONLY`, deduplica por `id`
 * ante cambios concurrentes entre páginas y conserva los catálogos de la primera carga.
 */
export async function consultarFlotaCompleta() {
  const { data } = await getFlotaVehiculos(dataConnect, { limit: PAGE_SIZE, offset: 0 }, { fetchPolicy: "SERVER_ONLY" });
  return completarPaginasFlota(data);
}

/**
 * Suscribe en tiempo real al estado de la flota vía Data Connect WebSocket.
 * Si existen más de 200 salidas, completa automáticamente las páginas restantes.
 */
export function suscribirFlotaCompleta(
  onDatos: (data: GetFlotaVehiculosData) => void,
  onError?: (error: unknown) => void,
) {
  let secuencia = 0;
  let activo = true;
  const entregar = (data: GetFlotaVehiculosData) => {
    const version = ++secuencia;
    if (data.salidas.length < PAGE_SIZE) {
      if (activo) onDatos(data);
      return;
    }
    void completarPaginasFlota(data)
      .then((completo) => { if (activo && version === secuencia) onDatos(completo); })
      .catch((error) => { if (activo && version === secuencia) onError?.(error); });
  };
  const cancelar = suscribirConsulta(
    () => getFlotaVehiculosRef(dataConnect, { limit: PAGE_SIZE, offset: 0 }),
    {
      onDatos: entregar,
      onError,
      respaldo: async () => {
        const version = ++secuencia;
        try {
          const completo = await consultarFlotaCompleta();
          if (activo && version === secuencia) onDatos(completo);
        } catch (error) {
          if (activo && version === secuencia) onError?.(error);
        }
      },
    },
  );
  return () => {
    activo = false;
    secuencia++;
    cancelar();
  };
}
