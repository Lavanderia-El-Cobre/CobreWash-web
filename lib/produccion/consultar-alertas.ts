import {
  getComandasParaAlertas,
  getComandasParaAlertasRef,
  type GetComandasParaAlertasData,
} from "@/src/dataconnect-generated";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";

const PAGE_SIZE = 100;
type Comanda = GetComandasParaAlertasData["comandas"][number];

async function completarRestoAlertas(
  primera: Comanda[],
  vigente: () => boolean,
  consultar: (offset: number) => Promise<Comanda[]>,
) {
  const comandas = new Map<string, Comanda>();
  for (const c of primera) comandas.set(c.id, c);
  if (primera.length < PAGE_SIZE) return [...comandas.values()];
  for (let offset = PAGE_SIZE; vigente(); offset += PAGE_SIZE) {
    const pagina = await consultar(offset);
    if (!vigente()) return null;
    for (const c of pagina) comandas.set(c.id, c);
    if (pagina.length < PAGE_SIZE) return [...comandas.values()];
  }
  return null;
}

const consultarPaginaServidor = async (offset: number) => {
  const resultado = await getComandasParaAlertas(dataConnect, { limit: PAGE_SIZE, offset }, { fetchPolicy: "SERVER_ONLY" });
  return resultado.data.comandas;
};

/**
 * Carga paginada de todas las comandas relevantes para calcular alertas de atraso.
 * Consulta siempre al servidor (`SERVER_ONLY`) para reflejar cambios recientes,
 * deduplica por `id` ante desplazamientos entre páginas y se detiene si el
 * llamador deja de estar vigente (p. ej. efecto desmontado o consulta reemplazada).
 *
 * @param vigente - Predicado que indica si el resultado de esta carga sigue siendo necesario.
 * @param consultar - Función inyectable para obtener una página por `offset` (facilita pruebas).
 * @returns Lista deduplicada de comandas, o `null` si la operación fue cancelada.
 */
export async function consultarComandasAlertas(vigente: () => boolean, consultar = consultarPaginaServidor) {
  const comandas = new Map<string, Comanda>();
  for (let offset = 0; vigente(); offset += PAGE_SIZE) {
    const pagina = await consultar(offset);
    if (!vigente()) return null;
    for (const c of pagina) comandas.set(c.id, c);
    if (pagina.length < PAGE_SIZE) return [...comandas.values()];
  }
  return null;
}

/**
 * Suscribe en tiempo real a las comandas relevantes para detectar retrasos en producción.
 * Si la primera página alcanza 100 registros, completa las páginas restantes automáticamente.
 */
export function suscribirComandasAlertas(
  onDatos: (comandas: Comanda[]) => void,
  onError?: (error: unknown) => void,
) {
  let secuencia = 0;
  let activo = true;
  const entregar = (data: GetComandasParaAlertasData) => {
    const version = ++secuencia;
    if (data.comandas.length < PAGE_SIZE) {
      if (activo) onDatos(data.comandas);
      return;
    }
    void completarRestoAlertas(data.comandas, () => activo && version === secuencia, consultarPaginaServidor)
      .then((comandas) => { if (activo && version === secuencia && comandas) onDatos(comandas); })
      .catch((error) => { if (activo && version === secuencia) onError?.(error); });
  };
  const cancelar = suscribirConsulta(
    () => getComandasParaAlertasRef(dataConnect, { limit: PAGE_SIZE, offset: 0 }),
    {
      onDatos: entregar,
      onError,
      respaldo: async () => {
        const version = ++secuencia;
        try {
          const comandas = await consultarComandasAlertas(() => activo && version === secuencia);
          if (activo && version === secuencia && comandas) onDatos(comandas);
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
