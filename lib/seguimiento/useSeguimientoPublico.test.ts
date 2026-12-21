// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PedidoPublico } from "./publico";
import { ComandaEstado } from "@/src/dataconnect-generated";
const mocks = vi.hoisted(() => ({ consultar: vi.fn(), suscribir: vi.fn() }));
vi.mock("./consultar", () => ({
  consultarSeguimiento: mocks.consultar,
  suscribirSeguimiento: mocks.suscribir,
}));
import { useSeguimientoPublico } from "./useSeguimientoPublico";

const pedido: PedidoPublico = {
  codigoQr: "12345678-1234-4234-8234-123456789abc", numeroComanda: "ELCOBRE-14r3", estado: ComandaEstado.PENDIENTE,
  fechaRecepcion: "2026-10-04T12:00:00Z", actualizadoEn: "2026-10-04T12:00:00Z",
  comandaDetalles_on_comanda: [], comandaEtapas_on_comanda: [],
};
beforeEach(() => {
  mocks.consultar.mockReset();
  mocks.suscribir.mockReset();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("búsqueda y actualización pública en tiempo real", () => {
  it("una emisión antigua no sustituye una búsqueda más reciente", async () => {
    const emisores: Array<(p: PedidoPublico | null) => void> = [];
    const canceladores: Array<ReturnType<typeof vi.fn>> = [];
    mocks.suscribir.mockImplementation((_consulta, onDatos) => {
      emisores.push(onDatos);
      const cancelar = vi.fn();
      canceladores.push(cancelar);
      return cancelar;
    });
    const { result } = renderHook(useSeguimientoPublico);
    await act(async () => { await result.current.ejecutar({ tipo: "numero", valor: "14r3" }); });
    await act(async () => { await result.current.ejecutar({ tipo: "numero", valor: "otro" }); });
    expect(canceladores[0]).toHaveBeenCalledOnce();
    await act(async () => { emisores[1]({ ...pedido, numeroComanda: "ELCOBRE-otro" }); });
    await act(async () => { emisores[0](pedido); });
    expect(result.current.pedido?.numeroComanda).toBe("ELCOBRE-otro");
    expect(result.current.buscando).toBe(false);
  });

  it("un código inválido invalida una suscripción anterior sin abrir una nueva", async () => {
    const cancelar = vi.fn();
    let emitir!: (p: PedidoPublico | null) => void;
    mocks.suscribir.mockImplementation((_consulta, onDatos) => {
      emitir = onDatos;
      return cancelar;
    });
    const { result } = renderHook(useSeguimientoPublico);
    await act(async () => { await result.current.ejecutar({ tipo: "numero", valor: "14r3" }); });
    await act(async () => { await result.current.ejecutar({ tipo: "qr", valor: "inválido" }); });
    expect(cancelar).toHaveBeenCalledOnce();
    await act(async () => { emitir(pedido); });
    expect(result.current.pedido).toBeNull();
    expect(result.current.error).toMatch(/inválido/);
    expect(mocks.suscribir).toHaveBeenCalledTimes(1);
  });

  it("distingue inexistente de fallo de red y permite reintentar", async () => {
    mocks.suscribir.mockImplementation((_consulta, onDatos) => {
      void Promise.resolve().then(() => onDatos(null));
      return vi.fn();
    });
    mocks.consultar.mockRejectedValueOnce(new Error("red")).mockResolvedValueOnce(pedido);
    const { result } = renderHook(useSeguimientoPublico);
    await act(async () => { await result.current.ejecutar({ tipo: "numero", valor: "14r3" }); });
    expect(result.current.consultado).toBe(true); expect(result.current.pedido).toBeNull(); expect(result.current.error).toBe("");
    await act(async () => { await result.current.actualizar(); });
    expect(result.current.error).toMatch(/conexión/);
    await act(async () => { await result.current.actualizar(); });
    expect(result.current.pedido).toEqual(pedido); expect(result.current.error).toBe("");
  });

  it("recibe avances del pedido en tiempo real y cierra la suscripción al desmontar", async () => {
    const cancelar = vi.fn();
    let emitir!: (p: PedidoPublico | null) => void;
    mocks.suscribir.mockImplementation((_consulta, onDatos) => {
      emitir = onDatos;
      return cancelar;
    });
    const { result, unmount } = renderHook(useSeguimientoPublico);
    await act(async () => { await result.current.ejecutar({ tipo: "numero", valor: "14r3" }); });
    await act(async () => { emitir(pedido); });
    expect(result.current.pedido?.estado).toBe(ComandaEstado.PENDIENTE);
    await act(async () => { emitir({ ...pedido, estado: ComandaEstado.EN_PROCESO }); });
    expect(result.current.pedido?.estado).toBe(ComandaEstado.EN_PROCESO);
    unmount();
    expect(cancelar).toHaveBeenCalledOnce();
  });

  it("no acumula actualizaciones manuales mientras una consulta está pendiente", async () => {
    mocks.suscribir.mockReturnValue(vi.fn());
    mocks.consultar.mockReturnValue(new Promise(() => {}));
    const { result } = renderHook(useSeguimientoPublico);
    await act(async () => { await result.current.ejecutar({ tipo: "numero", valor: "14r3" }); });
    act(() => { void result.current.actualizar(); });
    act(() => { void result.current.actualizar(); });
    expect(mocks.consultar).toHaveBeenCalledTimes(1);
  });
});
