// Requiere estado y efectos de React para gestionar suscripciones en tiempo real en el cliente.
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  suscribirFiltrosReportes,
  suscribirReporte,
  type FiltrosReportesCatalogos,
} from "./consultar";
import { errorRango } from "./fechas";
import type { FiltrosReporte, Reporte, VistaReporte } from "./modelo";

/**
 * Gestiona la suscripción en tiempo real de catálogos de filtros y datos del reporte activo
 * en la intranet. Valida el rango de fechas antes de suscribirse y asocia cada respuesta a
 * una `clave` compuesta para descartar resultados desfasados al cambiar de vista, filtros o usuario.
 *
 * @param usuarioId - Identificador del usuario autenticado; evita cruzar caché entre sesiones.
 * @param habilitado - Activa o pausa las consultas (p. ej. mientras se validan permisos).
 * @param vista - Vista analítica seleccionada.
 * @param filtros - Filtros activos de fechas, cliente, empresa y servicio.
 */
export function useReportes(
  usuarioId: string | undefined,
  habilitado: boolean,
  vista: VistaReporte,
  filtros: FiltrosReporte,
) {
  const { desde, hasta, clienteId, empresa, servicioId } = filtros;
  const filtrosEstables = useMemo(
    () => ({ desde, hasta, clienteId, empresa, servicioId }),
    [desde, hasta, clienteId, empresa, servicioId],
  );
  const [version, setVersion] = useState(0);
  const [resultado, setResultado] = useState<{
    clave: string;
    datos?: Reporte;
    error?: string;
  } | null>(null);
  const [catalogos, setCatalogos] = useState<{
    usuarioId: string;
    datos?: FiltrosReportesCatalogos;
    error?: string;
  } | null>(null);
  const clave = JSON.stringify([usuarioId, vista, filtros, version]);
  const validacion = errorRango(filtros.desde, filtros.hasta);

  useEffect(() => {
    if (!habilitado || !usuarioId) return;
    let vigente = true;
    const cancelar = suscribirFiltrosReportes(
      (datos) => {
        if (vigente) setCatalogos({ usuarioId, datos });
      },
      () => {
        if (vigente) {
          setCatalogos({
            usuarioId,
            error: "No se pudieron cargar los filtros. Vuelve a intentar.",
          });
        }
      },
    );
    return () => {
      vigente = false;
      cancelar();
    };
  }, [usuarioId, habilitado, version]);

  useEffect(() => {
    if (!habilitado || !usuarioId || validacion) return;
    let vigente = true;
    const cancelar = suscribirReporte(
      vista,
      filtrosEstables,
      (datos) => {
        if (vigente) setResultado({ clave, datos });
      },
      () => {
        if (vigente) {
          setResultado({
            clave,
            error:
              "No se pudo generar el reporte. Revisa tu conexión y vuelve a intentar.",
          });
        }
      },
    );
    return () => {
      vigente = false;
      cancelar();
    };
  }, [clave, usuarioId, habilitado, vista, filtrosEstables, validacion]);

  // Solo expone datos si coinciden exactamente con la consulta/sesión vigente.
  const actual = habilitado && resultado?.clave === clave ? resultado : null;
  const filtrosActuales =
    habilitado && catalogos?.usuarioId === usuarioId ? catalogos : null;
  return {
    datos: actual?.datos ?? null,
    error: validacion || actual?.error || filtrosActuales?.error || "",
    cargando: habilitado && !validacion && !actual,
    catalogos: filtrosActuales?.datos,
    recargar: () => setVersion((v) => v + 1),
  };
}
