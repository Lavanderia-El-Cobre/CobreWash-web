// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ComandaEstado } from "@/src/dataconnect-generated";
import type { VistaPedidos } from "./vistas";
const mocks = vi.hoisted(() => ({ consultar: vi.fn(), suscribir: vi.fn() }));
vi.mock("./consultar", () => ({
  consultarMisComandas: mocks.consultar,
  suscribirMisComandas: mocks.suscribir,
}));
import { usePedidosCliente } from "./usePedidosCliente";

beforeEach(() => {
  mocks.consultar.mockReset();
  mocks.suscribir.mockReset();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

it("oculta inmediatamente los pedidos al cambiar de cuenta y descarta emisiones antiguas", async () => {
  const emisores: Array<(d: unknown) => void> = [];
  const canceladores: Array<ReturnType<typeof vi.fn>> = [];
  mocks.suscribir.mockImplementation((_e, _p, _v, onDatos) => {
    emisores.push(onDatos);
    const cancelar = vi.fn();
    canceladores.push(cancelar);
    return cancelar;
  });
  const { result, rerender } = renderHook(({ uid }) => usePedidosCliente(uid, null, 0), { initialProps: { uid: "a" as string | null } });
  rerender({ uid: "b" });
  expect(canceladores[0]).toHaveBeenCalledOnce();
  expect(result.current.pedidos).toEqual([]);
  await act(async () => { emisores[1]({ pedidos: [{ numeroComanda: "cuenta-b" }], total: 1 }); });
  await act(async () => { emisores[0]({ pedidos: [{ numeroComanda: "cuenta-a" }], total: 1 }); });
  expect(result.current.pedidos).toEqual([{ numeroComanda: "cuenta-b" }]);
  rerender({ uid: null });
  expect(result.current.pedidos).toEqual([]);
  expect(canceladores[1]).toHaveBeenCalledOnce();
  expect(mocks.suscribir).toHaveBeenCalledTimes(2);
});

it("cambia filtro y página, distingue errores y permite reintentar", async () => {
  mocks.suscribir
    .mockImplementationOnce((_e, _p, _v, onDatos) => {
      void Promise.resolve().then(() => onDatos({ pedidos: [], total: 0 }));
      return vi.fn();
    })
    .mockImplementationOnce((_e, _p, _v, _onDatos, onError) => {
      void Promise.resolve().then(() => onError(new Error("red")));
      return vi.fn();
    });
  mocks.consultar.mockResolvedValueOnce({ pedidos: [{ numeroComanda: "recuperado" }], total: 12 });
  const { result, rerender } = renderHook(({ estado, pagina }) => usePedidosCliente("a", estado, pagina), {
    initialProps: { estado: null as ComandaEstado | null, pagina: 0 },
  });
  await act(async () => {});
  expect(result.current.error).toBe(""); expect(result.current.total).toBe(0);
  rerender({ estado: ComandaEstado.ENTREGADA, pagina: 1 });
  await act(async () => {});
  expect(mocks.suscribir).toHaveBeenLastCalledWith(ComandaEstado.ENTREGADA, 1, "todos", expect.any(Function), expect.any(Function));
  expect(result.current.error).toMatch(/cargar/);
  await act(() => result.current.actualizar());
  expect(result.current.error).toBe(""); expect(result.current.total).toBe(12);
});

it("el historial no conserva filas ni emisiones pendientes de la vista de activos", async () => {
  const emisores: Array<(d: unknown) => void> = [];
  mocks.suscribir.mockImplementation((_e, _p, _v, onDatos) => {
    emisores.push(onDatos);
    return vi.fn();
  });
  const { result, rerender } = renderHook(({ vista }) => usePedidosCliente("a", null, 0, vista), { initialProps: { vista: "activos" as VistaPedidos } });
  rerender({ vista: "historial" });
  expect(result.current.pedidos).toEqual([]);
  await act(async () => { emisores[1]({ pedidos: [{ numeroComanda: "histórico" }], total: 1 }); });
  await act(async () => { emisores[0]({ pedidos: [{ numeroComanda: "activo" }], total: 1 }); });
  expect(mocks.suscribir).toHaveBeenLastCalledWith(null, 0, "historial", expect.any(Function), expect.any(Function));
  expect(result.current.pedidos).toEqual([{ numeroComanda: "histórico" }]);
});
