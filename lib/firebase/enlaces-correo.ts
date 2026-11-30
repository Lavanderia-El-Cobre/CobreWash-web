/**
 * Enlaces que Firebase Auth envía por correo hacia nuestra propia página
 * (`/cuenta/accion`), configurada como "URL de acción personalizada" en
 * Firebase Console → Authentication → Templates.
 *
 * Firebase agrega a esa URL `mode`, `oobCode` y, si se envió con
 * `ActionCodeSettings.url`, `continueUrl`. Este módulo no importa Firebase.
 */
export type ModoAccion = "resetPassword" | "verifyEmail" | "verifyAndChangeEmail" | "recoverEmail";

const MODOS: ReadonlySet<string> = new Set<ModoAccion>(["resetPassword", "verifyEmail", "verifyAndChangeEmail", "recoverEmail"]);

/** Destino por defecto al terminar: el inicio de sesión del sitio. */
export const DESTINO_INGRESO = "/?login=1";

/** Marca que distingue la invitación de una cuenta creada por el personal de un restablecimiento. */
export const PARAMETRO_INVITACION = "invitacion";

/** Acción leída desde el enlace del correo. */
export interface AccionCorreo {
  modo: ModoAccion | null;
  codigo: string;
  /** Ruta interna (misma procedencia) a la que volver al terminar. */
  destino: string;
  /** La cuenta fue creada por el personal y la persona define su primera contraseña. */
  invitacion: boolean;
}

/**
 * Reduce `continueUrl` a una ruta del mismo origen. Cualquier otro destino se
 * descarta para que el enlace no sirva como redirección abierta.
 */
export function destinoSeguro(continueUrl: string | null, origen: string): string {
  if (!continueUrl) return DESTINO_INGRESO;
  try {
    const url = new URL(continueUrl, origen);
    if (url.origin !== new URL(origen).origin) return DESTINO_INGRESO;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DESTINO_INGRESO;
  }
}

/** Interpreta los parámetros que Firebase agrega al enlace del correo. */
export function leerAccion(params: URLSearchParams, origen: string): AccionCorreo {
  const modo = params.get("mode");
  const destino = destinoSeguro(params.get("continueUrl"), origen);
  const invitacion = new URL(destino, origen).searchParams.get(PARAMETRO_INVITACION) === "1";
  return {
    modo: modo && MODOS.has(modo) ? (modo as ModoAccion) : null,
    codigo: params.get("oobCode")?.trim() ?? "",
    destino,
    invitacion,
  };
}
