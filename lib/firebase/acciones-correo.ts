import { applyActionCode, checkActionCode, confirmPasswordReset, verifyPasswordResetCode, type Auth } from "firebase/auth";
import { validatePassword } from "@/lib/validators";

/**
 * Acciones de los enlaces de correo de Firebase Auth (contraseña y correo)
 * que completa la página `/cuenta/accion`. El parseo del enlace está en
 * `enlaces-correo.ts`.
 */

const MENSAJES: Record<string, string> = {
  "auth/expired-action-code": "Este enlace expiró. Solicita uno nuevo desde «¿Olvidaste tu contraseña?» o pide al personal que te reenvíe la invitación.",
  "auth/invalid-action-code": "Este enlace ya se usó o no es válido. Si ya definiste tu contraseña, inicia sesión; si no, solicita un enlace nuevo.",
  "auth/user-disabled": "Esta cuenta se encuentra inactiva. Contacta a la lavandería.",
  "auth/user-not-found": "La cuenta asociada a este enlace ya no existe. Contacta a la lavandería.",
  "auth/weak-password": "La contraseña es demasiado débil. Usa al menos 8 caracteres con letras y números.",
  "auth/password-does-not-meet-requirements": "La contraseña no cumple los requisitos de seguridad. Usa al menos 8 caracteres con letras y números.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos e intenta nuevamente.",
  "auth/network-request-failed": "No pudimos conectarnos. Revisa tu conexión e intenta nuevamente.",
};

/** Mensaje comprensible para los errores de los enlaces de correo. */
export function mensajeAccion(error: unknown): string {
  const code = (error as { code?: string } | null)?.code;
  if (code && MENSAJES[code]) return MENSAJES[code];
  if (error instanceof Error && !code) return error.message;
  return "No pudimos completar la acción. Intenta nuevamente o solicita un enlace nuevo.";
}

/** Comprueba el enlace de contraseña sin consumirlo y devuelve el correo de la cuenta. */
export function revisarEnlaceContrasena(auth: Auth, codigo: string): Promise<string> {
  return verifyPasswordResetCode(auth, codigo);
}

/**
 * Define la contraseña con el enlace del correo. Al hacerlo Firebase también
 * confirma el correo, por lo que la cuenta queda activa.
 */
export async function definirContrasena(auth: Auth, codigo: string, nueva: string, confirmacion: string): Promise<void> {
  const validacion = validatePassword(nueva);
  if (!validacion.valid) throw new Error(validacion.message);
  if (nueva !== confirmacion) throw new Error("Las contraseñas no coinciden.");
  await confirmPasswordReset(auth, codigo, nueva);
}

/** Confirma la dirección de correo y refresca la sesión abierta, si la hay. */
export async function confirmarCorreo(auth: Auth, codigo: string): Promise<void> {
  await applyActionCode(auth, codigo);
  await auth.currentUser?.reload().catch(() => undefined);
}

/** Revierte un cambio de correo y devuelve la dirección restaurada. */
export async function recuperarCorreo(auth: Auth, codigo: string): Promise<string> {
  const info = await checkActionCode(auth, codigo);
  await applyActionCode(auth, codigo);
  return info.data.email ?? "";
}
