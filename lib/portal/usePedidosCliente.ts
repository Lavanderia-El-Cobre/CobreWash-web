"use client";
// Hook de cliente: gestiona estado reactivo y suscripción en tiempo real de pedidos en el navegador.

import { useCallback, useEffect, useRef, useState } from "react";
import type { ComandaEstado } from "@/src/dataconnect-generated";
import { consultarMisComandas, suscribirMisComandas, type PedidoCliente } from "./consultar";
import type { VistaPedidos } from "./vistas";

/**
 * Carga y mantiene actualizados en tiempo real los pedidos del cliente autenticado,
 * descartando respuestas obsoletas si el usuario cambia rápido de pestaña, filtro o página.
 *
 * @param uid - Identificador del cliente autenticado; si es null no consulta.
 * @param estado - Filtro puntual de estado o null para incluir toda la vista.
 * @param pagina - Índice de página (base 0).
 * @param vista - Pestaña activa del portal (`"todos"`, `"activos"` o `"historial"`).
 */
export function usePedidosCliente(uid: string | null, estado: ComandaEstado | null, pagina: number, vista: VistaPedidos = "todos") {
  const [datos, setDatos] = useState<{ uid: string; estado: ComandaEstado | null; pagina: number; vista: VistaPedidos; pedidos: PedidoCliente[]; total: number } | null>(null);
  const [fallo, setFallo] = useState<{ clave: string; mensaje: string } | null>(null);
  const [cargandoManual, setCargandoManual] = useState(false);
  // Contador monotónico para ignorar respuestas de consultas previas que lleguen fuera de orden.
  const version = useRef(0);
  const clave = `${uid}:${estado ?? ""}:${pagina}:${vista}`;

  const cargar = useCallback(async () => {
    if (!uid) return;
    const actual = ++version.current;
    setCargandoManual(true);
    setFallo(null);
    try {
      const resultado = await consultarMisComandas(estado, pagina, vista);
      if (actual === version.current) setDatos({ uid, estado, pagina, vista, ...resultado });
    } catch {
      if (actual === version.current) setFallo({ clave, mensaje: "No pudimos cargar tus pedidos. Vuelve a intentarlo." });
    } finally {
      if (actual === version.current) setCargandoManual(false);
    }
  }, [uid, estado, pagina, vista, clave]);

  useEffect(() => {
    if (!uid) return;
    const solicitudes = version;
    const actual = ++solicitudes.current;
    const cancelar = suscribirMisComandas(
      estado,
      pagina,
      vista,
      (resultado) => {
        if (actual !== solicitudes.current) return;
        setDatos({ uid, estado, pagina, vista, ...resultado });
        setFallo(null);
      },
      () => {
        if (actual !== solicitudes.current) return;
        setFallo({ clave, mensaje: "No pudimos cargar tus pedidos. Vuelve a intentarlo." });
      },
    );
    return () => {
      solicitudes.current++;
      cancelar();
    };
  }, [uid, estado, pagina, vista, clave]);

  // Evita mostrar brevemente filas de otra vista/página mientras llega la nueva consulta.
  const vigentes = datos?.uid === uid && datos.estado === estado && datos.pagina === pagina && datos.vista === vista ? datos : null;
  const error = uid && fallo?.clave === clave ? fallo.mensaje : "";
  const cargando = Boolean(uid) && (cargandoManual || (!vigentes && !error));
  return { pedidos: vigentes?.pedidos ?? [], total: vigentes?.total ?? 0, cargando, error, actualizar: cargar };
}
