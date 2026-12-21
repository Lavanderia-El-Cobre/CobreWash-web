// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { QueryRef } from "firebase/data-connect";

const mocks = vi.hoisted(() => ({
  subscribe: vi.fn(),
}));

vi.mock("firebase/data-connect", () => ({
  subscribe: (...args: unknown[]) => mocks.subscribe(...args),
}));

import { suscribirConsulta } from "./suscripcion";

const fakeRef = () => ({ name: "TestQuery" } as unknown as QueryRef<{ valor: number }, undefined>);

beforeEach(() => {
  vi.useFakeTimers();
  mocks.subscribe.mockReset();
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("suscribirConsulta", () => {
  it("entrega actualizaciones en tiempo real y cancela al desmontar", () => {
    let onNext!: (res: { data: { valor: number } }) => void;
    const cancelar = vi.fn();
    mocks.subscribe.mockImplementation((_ref, next) => {
      onNext = next;
      return cancelar;
    });

    const onDatos = vi.fn();
    const stop = suscribirConsulta(fakeRef, { onDatos });

    onNext({ data: { valor: 1 } });
    onNext({ data: { valor: 2 } });
    expect(onDatos).toHaveBeenNthCalledWith(1, { valor: 1 });
    expect(onDatos).toHaveBeenNthCalledWith(2, { valor: 2 });

    stop();
    expect(cancelar).toHaveBeenCalledOnce();
    onNext({ data: { valor: 3 } });
    expect(onDatos).toHaveBeenCalledTimes(2);
  });

  it("ejecuta respaldo ante corte y reconecta con backoff exponencial", async () => {
    let onError!: (err: Error) => void;
    const cancelar1 = vi.fn();
    const cancelar2 = vi.fn();
    mocks.subscribe
      .mockImplementationOnce((_ref, _next, err) => {
        onError = err;
        return cancelar1;
      })
      .mockImplementationOnce((_ref, next) => {
        next({ data: { valor: 99 } });
        return cancelar2;
      });

    const onDatos = vi.fn();
    const onErrorCb = vi.fn();
    const respaldo = vi.fn().mockResolvedValue(undefined);

    const stop = suscribirConsulta(fakeRef, {
      onDatos,
      onError: onErrorCb,
      respaldo,
      reintentoBaseMs: 5_000,
    });

    onError(new Error("ws desconectado"));
    expect(onErrorCb).toHaveBeenCalledOnce();
    expect(respaldo).toHaveBeenCalledOnce();
    expect(cancelar1).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(4_999);
    expect(mocks.subscribe).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);
    expect(mocks.subscribe).toHaveBeenCalledTimes(2);
    expect(onDatos).toHaveBeenCalledWith({ valor: 99 });

    stop();
    expect(cancelar2).toHaveBeenCalledOnce();
  });

  it("sincroniza al recuperar foco/visibilidad y reconecta de inmediato si estaba caída", async () => {
    let onError!: (err: Error) => void;
    mocks.subscribe
      .mockImplementationOnce((_ref, _next, err) => {
        onError = err;
        return vi.fn();
      })
      .mockImplementationOnce(() => vi.fn());

    const respaldo = vi.fn().mockResolvedValue(undefined);
    const stop = suscribirConsulta(fakeRef, { onDatos: vi.fn(), respaldo });

    window.dispatchEvent(new Event("focus"));
    expect(respaldo).toHaveBeenCalledTimes(1);

    Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
    onError(new Error("corte en segundo plano"));
    expect(respaldo).toHaveBeenCalledTimes(2);

    // En segundo plano el timer no reconecta hasta que vuelva a ser visible.
    await vi.advanceTimersByTimeAsync(10_000);
    expect(mocks.subscribe).toHaveBeenCalledTimes(1);

    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(mocks.subscribe).toHaveBeenCalledTimes(2);

    stop();
  });
});
