// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ consultar: vi.fn(), suscribir: vi.fn() }));
vi.mock("./consultar", () => ({
  consultarAvisos: mocks.consultar,
  suscribirAvisos: mocks.suscribir,
}));
import { useAvisos } from "./useAvisos";

const data = { avisos: [{ id: "aviso", titulo: "Cambio de turno" }], total: 1 };
beforeEach(() => {
  mocks.consultar.mockReset().mockResolvedValue(data);
  mocks.suscribir.mockReset().mockImplementation((_rol, _pagina, onDatos) => {
    void Promise.resolve().then(() => onDatos(data));
    return vi.fn();
  });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("actualización de avisos en tiempo real", () => {
  it("se suscribe a los avisos del rol actual y aplica cambios en tiempo real", async () => {
    let emitir!: (d: unknown) => void;
    mocks.suscribir.mockImplementation((_rol, _pagina, onDatos) => {
      emitir = onDatos;
      return vi.fn();
    });
    const { result } = renderHook(() => useAvisos("operario-1", "operario", true, 1));
    expect(result.current.cargando).toBe(true);
    expect(mocks.suscribir).toHaveBeenCalledWith("operario", 1, expect.any(Function), expect.any(Function));
    await act(async () => emitir(data));
    expect(result.current.avisos).toEqual(data.avisos);
    await act(async () => emitir({ avisos: [...data.avisos, { id: "nuevo" }], total: 2 }));
    expect(result.current.total).toBe(2);
  });

  it("descarta emisiones antiguas al cambiar de usuario, rol y página", async () => {
    const emisores: Array<(d: unknown) => void> = [];
    const canceladores: Array<ReturnType<typeof vi.fn>> = [];
    mocks.suscribir.mockImplementation((_rol, _pagina, onDatos) => {
      emisores.push(onDatos);
      const cancelar = vi.fn();
      canceladores.push(cancelar);
      return cancelar;
    });
    const { result, rerender } = renderHook(
      ({ id, rol, pagina }) => useAvisos(id, rol, true, pagina),
      { initialProps: { id: "admin-1", rol: "admin", pagina: 1 } },
    );
    rerender({ id: "recepcion-1", rol: "recepcionista", pagina: 2 });
    expect(canceladores[0]).toHaveBeenCalledOnce();
    expect(result.current.avisos).toEqual([]);
    await act(async () => emisores[1](data));
    await act(async () => emisores[0]({ avisos: [{ id: "privado" }], total: 1 }));
    expect(result.current.avisos).toEqual(data.avisos);
    expect(mocks.suscribir).toHaveBeenLastCalledWith("recepcionista", 2, expect.any(Function), expect.any(Function));
  });

  it("oculta inmediatamente los avisos anteriores al revocar el acceso", async () => {
    const cancelar = vi.fn();
    mocks.suscribir.mockImplementation((_rol, _pagina, onDatos) => {
      void Promise.resolve().then(() => onDatos(data));
      return cancelar;
    });
    const { result, rerender } = renderHook(
      ({ habilitado }) => useAvisos("admin-1", "admin", habilitado, 1),
      { initialProps: { habilitado: true } },
    );
    await act(async () => {});
    expect(result.current.avisos).toEqual(data.avisos);
    rerender({ habilitado: false });
    expect(result.current.avisos).toEqual([]);
    expect(cancelar).toHaveBeenCalledOnce();
    expect(mocks.suscribir).toHaveBeenCalledTimes(1);
  });

  it("distingue un error de red de una lista vacía y permite reintentar", async () => {
    mocks.suscribir.mockImplementation((_rol, _pagina, _onDatos, onError) => {
      void Promise.resolve().then(() => onError(new Error("red")));
      return vi.fn();
    });
    mocks.consultar.mockResolvedValueOnce({ avisos: [], total: 0 });
    const { result } = renderHook(() => useAvisos("operario-1", "operario", true, 1));
    await act(async () => {});
    expect(result.current.error).toMatch(/conexión/);
    expect(result.current.cargando).toBe(false);
    await act(() => result.current.recargar());
    expect(result.current.error).toBe("");
    expect(result.current.avisos).toEqual([]);
  });

  it("cancela la suscripción al abandonar la página", async () => {
    const cancelar = vi.fn();
    mocks.suscribir.mockImplementation((_rol, _pagina, onDatos) => {
      void Promise.resolve().then(() => onDatos(data));
      return cancelar;
    });
    const { unmount } = renderHook(() => useAvisos("operario-1", "operario", true, 1));
    await act(async () => {});
    unmount();
    expect(cancelar).toHaveBeenCalledOnce();
  });
});
