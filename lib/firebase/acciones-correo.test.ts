import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ apply: vi.fn(), check: vi.fn(), confirm: vi.fn(), verify: vi.fn() }));
vi.mock("firebase/auth", () => ({ applyActionCode: m.apply, checkActionCode: m.check, confirmPasswordReset: m.confirm, verifyPasswordResetCode: m.verify }));
import { confirmarCorreo, definirContrasena, mensajeAccion, recuperarCorreo, revisarEnlaceContrasena } from "./acciones-correo";
import { destinoSeguro, leerAccion } from "./enlaces-correo";
import type { Auth } from "firebase/auth";

const ORIGEN = "https://www.lavanderiaelcobrespa.com";
const auth = {} as Auth;
beforeEach(() => { vi.resetAllMocks(); });

describe("lectura del enlace", () => {
  it("interpreta una invitación con retorno al inicio de sesión", () => {
    const params = new URLSearchParams({ mode: "resetPassword", oobCode: "abc", continueUrl: `${ORIGEN}/?login=1&invitacion=1`, apiKey: "k", lang: "es" });
    expect(leerAccion(params, ORIGEN)).toEqual({ modo: "resetPassword", codigo: "abc", destino: "/?login=1&invitacion=1", invitacion: true });
  });

  it("un restablecimiento común no es invitación", () => {
    const accion = leerAccion(new URLSearchParams({ mode: "resetPassword", oobCode: "abc" }), ORIGEN);
    expect(accion.invitacion).toBe(false);
    expect(accion.destino).toBe("/?login=1");
  });

  it("descarta modos desconocidos", () => {
    expect(leerAccion(new URLSearchParams({ mode: "signIn", oobCode: "x" }), ORIGEN).modo).toBeNull();
    expect(leerAccion(new URLSearchParams(), ORIGEN)).toMatchObject({ modo: null, codigo: "" });
  });

  it("no permite redirecciones a otros sitios", () => {
    expect(destinoSeguro("https://evil.example/robo", ORIGEN)).toBe("/?login=1");
    expect(destinoSeguro("//evil.example/robo", ORIGEN)).toBe("/?login=1");
    expect(destinoSeguro("javascript:alert(1)", ORIGEN)).toBe("/?login=1");
    expect(destinoSeguro("/cuenta", ORIGEN)).toBe("/cuenta");
  });
});

describe("acciones", () => {
  it("revisa el enlace de contraseña sin consumirlo", async () => {
    m.verify.mockResolvedValue("ana@example.com");
    await expect(revisarEnlaceContrasena(auth, "abc")).resolves.toBe("ana@example.com");
    expect(m.confirm).not.toHaveBeenCalled();
  });

  it("valida la contraseña antes de enviarla a Firebase", async () => {
    await expect(definirContrasena(auth, "abc", "corta1", "corta1")).rejects.toThrow("Mínimo 8 caracteres");
    await expect(definirContrasena(auth, "abc", "Segura123", "Segura124")).rejects.toThrow("no coinciden");
    expect(m.confirm).not.toHaveBeenCalled();
    await definirContrasena(auth, "abc", "Segura123", "Segura123");
    expect(m.confirm).toHaveBeenCalledWith(auth, "abc", "Segura123");
  });

  it("confirma el correo y refresca la sesión abierta", async () => {
    const reload = vi.fn().mockResolvedValue(undefined);
    const conSesion = { currentUser: { reload } } as unknown as Auth;
    await confirmarCorreo(conSesion, "abc");
    expect(m.apply).toHaveBeenCalledWith(conSesion, "abc");
    expect(reload).toHaveBeenCalled();
    await expect(confirmarCorreo({ currentUser: null } as Auth, "abc")).resolves.toBeUndefined();
  });

  it("recupera el correo anterior", async () => {
    m.check.mockResolvedValue({ data: { email: "anterior@example.com" } });
    await expect(recuperarCorreo(auth, "abc")).resolves.toBe("anterior@example.com");
    expect(m.apply).toHaveBeenCalledWith(auth, "abc");
  });

  it("traduce los errores de Firebase", () => {
    expect(mensajeAccion({ code: "auth/expired-action-code" })).toMatch(/expiró/);
    expect(mensajeAccion({ code: "auth/invalid-action-code" })).toMatch(/ya se usó/);
    expect(mensajeAccion(new Error("Las contraseñas no coinciden."))).toBe("Las contraseñas no coinciden.");
    expect(mensajeAccion({ code: "auth/otro" })).toMatch(/No pudimos completar/);
  });
});
