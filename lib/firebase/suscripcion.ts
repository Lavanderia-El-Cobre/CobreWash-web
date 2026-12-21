import { subscribe, type QueryRef } from "firebase/data-connect";

export type OpcionesSuscripcion<TData> = {
  /** Recibe cada conjunto de datos entregado por la suscripción en tiempo real. */
  onDatos: (data: TData) => void;
  /** Recibe los errores emitidos por la suscripción en tiempo real. */
  onError?: (error: unknown) => void;
  /** Respaldo `SERVER_ONLY` al recuperar el foco/visibilidad o ante un corte del canal. */
  respaldo?: () => Promise<void> | void;
  /** Escucha `focus`, `visibilitychange` y `online` para sincronizar al volver (por defecto `true`). */
  refrescarAlVolver?: boolean;
  /** Espera inicial en ms antes de reintentar la reconexión tras un corte (por defecto `5000`). */
  reintentoBaseMs?: number;
  /** Espera máxima en ms para el backoff exponencial de reconexión (por defecto `30000`). */
  reintentoMaximoMs?: number;
};

/**
 * Suscribe una `QueryRef` de Firebase Data Connect en tiempo real (WebSocket `wss://`),
 * agregando recuperación automática ante cortes del canal y sincronización de respaldo
 * al volver a la pestaña o recuperar conexión.
 */
export function suscribirConsulta<TData, TVars>(
  crearRef: () => QueryRef<TData, TVars>,
  opciones: OpcionesSuscripcion<TData>,
): () => void {
  const refrescarAlVolver = opciones.refrescarAlVolver ?? true;
  const reintentoBaseMs = opciones.reintentoBaseMs ?? 5_000;
  const reintentoMaximoMs = opciones.reintentoMaximoMs ?? 30_000;

  let activo = true;
  let desconectado = false;
  let intentos = 0;
  let cancelarActual: (() => void) | null = null;
  let timerReconexion: ReturnType<typeof setTimeout> | null = null;

  const limpiarTimer = () => {
    if (timerReconexion !== null) {
      clearTimeout(timerReconexion);
      timerReconexion = null;
    }
  };

  const ejecutarRespaldo = () => {
    if (!activo || !opciones.respaldo) return;
    void Promise.resolve(opciones.respaldo()).catch(() => {});
  };

  const cerrarActual = () => {
    const fn = cancelarActual;
    cancelarActual = null;
    if (!fn) return;
    try {
      fn();
    } catch {
      // El transporte pudo haber cerrado la suscripción antes.
    }
  };

  const programarReconexion = () => {
    if (!activo || timerReconexion !== null) return;
    const espera = Math.min(reintentoBaseMs * 2 ** intentos, reintentoMaximoMs);
    intentos += 1;
    timerReconexion = setTimeout(() => {
      timerReconexion = null;
      if (!activo) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      conectar();
    }, espera);
  };

  const manejarFallo = (error: unknown) => {
    if (!activo) return;
    desconectado = true;
    cerrarActual();
    opciones.onError?.(error);
    ejecutarRespaldo();
    programarReconexion();
  };

  const conectar = () => {
    if (!activo) return;
    limpiarTimer();
    cerrarActual();
    desconectado = false;
    let falloSincrono = false;
    try {
      const cancelar = subscribe(
        crearRef(),
        (resultado) => {
          if (!activo) return;
          desconectado = false;
          intentos = 0;
          opciones.onDatos(resultado.data);
        },
        (error) => {
          falloSincrono = true;
          manejarFallo(error);
        },
      );
      if (activo && !falloSincrono) {
        cancelarActual = cancelar;
      } else {
        try {
          cancelar();
        } catch {
          // Ignorar error de cierre tardío.
        }
      }
    } catch (error) {
      manejarFallo(error);
    }
  };

  const alRecuperar = () => {
    if (!activo) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    if (desconectado) {
      intentos = 0;
      conectar();
      return;
    }
    ejecutarRespaldo();
  };

  conectar();

  if (refrescarAlVolver && typeof window !== "undefined") {
    window.addEventListener("focus", alRecuperar);
    window.addEventListener("online", alRecuperar);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", alRecuperar);
    }
  }

  return () => {
    activo = false;
    limpiarTimer();
    cerrarActual();
    if (refrescarAlVolver && typeof window !== "undefined") {
      window.removeEventListener("focus", alRecuperar);
      window.removeEventListener("online", alRecuperar);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", alRecuperar);
      }
    }
  };
}
