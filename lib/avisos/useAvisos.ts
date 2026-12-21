"use client";
// Requiere hooks de React y suscripción en tiempo real en cliente.

import { useCallback, useEffect, useRef, useState } from "react";
import { consultarAvisos, suscribirAvisos, type ResultadoAvisos } from "./consultar";

/**
 * Carga y mantiene actualizados en tiempo real los avisos internos paginados del usuario actual.
 * Descarta respuestas fuera de orden cuando cambian la página, el rol o el usuario.
 */
export function useAvisos(usuarioId: string | undefined, rol: string | undefined, habilitado: boolean, pagina: number) {
  const [resultado, setResultado] = useState<{ clave: string; data: ResultadoAvisos } | null>(null);
  const [fallo, setFallo] = useState<{ clave: string; mensaje: string } | null>(null);
  // Contador monotónico para ignorar respuestas lentas de una consulta anterior.
  const secuencia = useRef(0);
  // Evita apilar refrescos manuales si la consulta previa aún no termina.
  const enCurso = useRef(false);
  const clave = `${usuarioId}:${rol}:${pagina}`;

  const cargar = useCallback(async (silencioso = false) => {
    if (!habilitado || !usuarioId || !rol || (silencioso && enCurso.current)) return;
    const version = ++secuencia.current;
    enCurso.current = true;
    try {
      const data = await consultarAvisos(rol, pagina);
      if (version !== secuencia.current) return;
      setResultado({ clave, data });
      setFallo(null);
    } catch {
      if (version !== secuencia.current) return;
      setFallo({ clave, mensaje: "No se pudieron cargar los avisos. Revisa tu conexión y vuelve a intentar." });
    } finally {
      if (version === secuencia.current) enCurso.current = false;
    }
  }, [clave, habilitado, pagina, rol, usuarioId]);

  useEffect(() => {
    if (!habilitado || !usuarioId || !rol) return;
    const solicitudes = secuencia;
    const version = ++solicitudes.current;
    const cancelar = suscribirAvisos(
      rol,
      pagina,
      (data) => {
        if (version !== solicitudes.current) return;
        setResultado({ clave, data });
        setFallo(null);
      },
      () => {
        if (version !== solicitudes.current) return;
        setFallo({ clave, mensaje: "No se pudieron cargar los avisos. Revisa tu conexión y vuelve a intentar." });
      },
    );
    return () => {
      solicitudes.current++;
      enCurso.current = false;
      cancelar();
    };
  }, [clave, habilitado, pagina, rol, usuarioId]);

  // Solo expone datos o error que correspondan a la clave activa (usuario/rol/página).
  const datos = habilitado && resultado?.clave === clave ? resultado.data : null;
  const error = habilitado && fallo?.clave === clave ? fallo.mensaje : "";
  return {
    avisos: datos?.avisos ?? [], total: datos?.total ?? 0,
    cargando: habilitado && !datos && !error, error, recargar: cargar,
  };
}
