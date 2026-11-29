// @vitest-environment jsdom
import { createElement } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ params: new URLSearchParams(), verify: vi.fn(), confirm: vi.fn(), apply: vi.fn(), check: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => m.params }));
vi.mock("@/lib/firebase/client", () => ({ auth: { currentUser: null } }));
vi.mock("@/components/layout/Navbar", () => ({ default: () => null }));
vi.mock("firebase/auth", () => ({ verifyPasswordResetCode: m.verify, confirmPasswordReset: m.confirm, applyActionCode: m.apply, checkActionCode: m.check }));
import AccionCuentaPage from "./page";

const enlace = (valores: Record<string, string>) => { m.params = new URLSearchParams(valores); };
const escribir = (etiqueta: string, valor: string) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

beforeEach(() => { vi.resetAllMocks(); });
afterEach(() => { cleanup(); });

it("activa una cuenta creada por el personal", async () => {
  enlace({ mode: "resetPassword", oobCode: "codigo", continueUrl: `${window.location.origin}/?login=1&invitacion=1` });
  m.verify.mockResolvedValue("ana@example.test");
  m.confirm.mockResolvedValue(undefined);
  render(createElement(AccionCuentaPage));
  expect(await screen.findByText("ana@example.test")).toBeTruthy();
  expect(screen.getByText("Activa tu cuenta")).toBeTruthy();

  const boton = screen.getByRole("button", { name: "Activar mi cuenta" }) as HTMLButtonElement;
  escribir("Contraseña", "Segura123");
  escribir("Repite la contraseña", "Segura12");
  expect(screen.getByText("Las contraseñas no coinciden.")).toBeTruthy();
  expect(boton.disabled).toBe(true);
  escribir("Repite la contraseña", "Segura123");
  expect(boton.disabled).toBe(false);

  await act(async () => { fireEvent.click(boton); });
  expect(m.confirm).toHaveBeenCalledWith(expect.anything(), "codigo", "Segura123");
  expect(screen.getByText("¡Tu cuenta está activa!")).toBeTruthy();
  expect(screen.getByRole("link", { name: /Iniciar sesión/ }).getAttribute("href")).toBe("/?login=1&invitacion=1");
});

it("un restablecimiento común usa sus propios textos", async () => {
  enlace({ mode: "resetPassword", oobCode: "codigo" });
  m.verify.mockResolvedValue("ana@example.test");
  render(createElement(AccionCuentaPage));
  expect(await screen.findByRole("button", { name: "Guardar contraseña" })).toBeTruthy();
  expect(screen.getByText("Restablece tu")).toBeTruthy();
});

it("muestra un enlace vencido como error final", async () => {
  enlace({ mode: "resetPassword", oobCode: "viejo" });
  m.verify.mockRejectedValue({ code: "auth/expired-action-code" });
  render(createElement(AccionCuentaPage));
  expect((await screen.findByRole("alert")).textContent).toMatch(/expiró/);
  expect(screen.queryByLabelText("Contraseña")).toBeNull();
});

it("confirma el correo solo después del clic", async () => {
  enlace({ mode: "verifyEmail", oobCode: "codigo" });
  m.apply.mockResolvedValue(undefined);
  render(createElement(AccionCuentaPage));
  const boton = await screen.findByRole("button", { name: "Confirmar mi correo" });
  expect(m.apply).not.toHaveBeenCalled();
  await act(async () => { fireEvent.click(boton); });
  expect(m.apply).toHaveBeenCalledWith(expect.anything(), "codigo");
  await waitFor(() => expect(screen.getByText("Correo confirmado")).toBeTruthy());
});

it("rechaza enlaces sin código o con un modo desconocido", async () => {
  enlace({ mode: "signIn", oobCode: "x" });
  render(createElement(AccionCuentaPage));
  expect((await screen.findByRole("alert")).textContent).toMatch(/no es válido/);
  expect(m.verify).not.toHaveBeenCalled();
});
