import {
  getPanelProduccion,
  getPanelProduccionRef,
  type GetPanelProduccionData,
} from "@/src/dataconnect-generated";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";

const PAGE_SIZE = 100;

async function completarPaginasPanel(primera: GetPanelProduccionData): Promise<GetPanelProduccionData> {
  if (primera.comandas.length < PAGE_SIZE) return primera;
  const comandas = new Map<string, GetPanelProduccionData["comandas"][number]>();
  primera.comandas.forEach((c) => comandas.set(c.id, c));
  for (let offset = PAGE_SIZE; ; offset += PAGE_SIZE) {
    const { data } = await getPanelProduccion(dataConnect, { limit: PAGE_SIZE, offset }, { fetchPolicy: "SERVER_ONLY" });
    data.comandas.forEach((c) => comandas.set(c.id, c));
    if (data.comandas.length < PAGE_SIZE) return { ...primera, comandas: [...comandas.values()] };
  }
}

/**
 * Obtiene el conjunto completo de comandas y catálogos para el panel de producción.
 * Pagina de a 100 registros forzando `SERVER_ONLY`, deduplica comandas por `id`
 * ante inserciones concurrentes entre páginas y conserva los catálogos de la primera carga.
 */
export async function consultarPanelProduccion() {
  const { data } = await getPanelProduccion(dataConnect, { limit: PAGE_SIZE, offset: 0 }, { fetchPolicy: "SERVER_ONLY" });
  return completarPaginasPanel(data);
}

/**
 * Suscribe en tiempo real al panel de producción vía Data Connect WebSocket.
 * Si la primera página alcanza 100 comandas, completa el resto de páginas sin truncar totales.
 */
export function suscribirPanelProduccion(
  onDatos: (data: GetPanelProduccionData) => void,
  onError?: (error: unknown) => void,
) {
  let secuencia = 0;
  let activo = true;
  const entregar = (data: GetPanelProduccionData) => {
    const version = ++secuencia;
    if (data.comandas.length < PAGE_SIZE) {
      if (activo) onDatos(data);
      return;
    }
    void completarPaginasPanel(data)
      .then((completo) => { if (activo && version === secuencia) onDatos(completo); })
      .catch((error) => { if (activo && version === secuencia) onError?.(error); });
  };
  const cancelar = suscribirConsulta(
    () => getPanelProduccionRef(dataConnect, { limit: PAGE_SIZE, offset: 0 }),
    {
      onDatos: entregar,
      onError,
      respaldo: async () => {
        const version = ++secuencia;
        try {
          const completo = await consultarPanelProduccion();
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
