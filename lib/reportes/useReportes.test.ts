// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ reporte: vi.fn(), filtros: vi.fn() }));
vi.mock("./consultar", () => ({
  suscribirReporte: mocks.reporte,
  suscribirFiltrosReportes: mocks.filtros,
}));
import { useReportes } from "./useReportes";
const filtros = {
  desde: "2026-10-01",
  hasta: "2026-10-05",
  clienteId: "",
  empresa: "",
};
const datos = {
  resumen: [],
  detalle: [],
  comandas: 0,
  prendas: 0,
  facturado: 0,
};
beforeEach(() => {
  mocks.reporte.mockReset().mockImplementation((_vista, _filtros, onDatos) => {
    void Promise.resolve().then(() => onDatos(datos));
    return vi.fn();
  });
  mocks.filtros.mockReset().mockImplementation((onDatos) => {
    void Promise.resolve().then(() => onDatos({ clientes: [], empresas: [], servicios: [] }));
    return vi.fn();
  });
});
afterEach(cleanup);
describe("carga de reportes en tiempo real", () => {
  it("no se suscribe sin acceso o con fechas inválidas", async () => {
    const { rerender, result } = renderHook(
      ({ acceso, hasta }) =>
        useReportes("admin", acceso, "cliente", { ...filtros, hasta }),
      { initialProps: { acceso: false, hasta: filtros.hasta } },
    );
    expect(mocks.reporte).not.toHaveBeenCalled();
    rerender({ acceso: true, hasta: "2026-09-01" });
    expect(result.current.error).toMatch(/inicial/);
    expect(mocks.reporte).not.toHaveBeenCalled();
  });
  it("descarta emisiones antiguas al cambiar los filtros y oculta datos al revocar acceso", async () => {
    const emisores: Array<(d: unknown) => void> = [];
    const canceladores: Array<ReturnType<typeof vi.fn>> = [];
    mocks.reporte.mockImplementation((_vista, _filtros, onDatos) => {
      emisores.push(onDatos);
      const cancelar = vi.fn();
      canceladores.push(cancelar);
      return cancelar;
    });
    const { result, rerender } = renderHook(
      ({ empresa, acceso }) =>
        useReportes("admin", acceso, "cliente", { ...filtros, empresa }),
      { initialProps: { empresa: "Anterior", acceso: true } },
    );
    rerender({ empresa: "Actual", acceso: true });
    expect(canceladores[0]).toHaveBeenCalledOnce();
    await act(async () => emisores[1](datos));
    await waitFor(() => expect(result.current.datos).toEqual(datos));
    await act(async () => emisores[0]({ ...datos, comandas: 99 }));
    expect(result.current.datos?.comandas).toBe(0);
    rerender({ empresa: "Actual", acceso: false });
    expect(canceladores[1]).toHaveBeenCalledOnce();
    expect(result.current.datos).toBeNull();
  });
  it("distingue errores de resultados vacíos y permite reintentar", async () => {
    mocks.reporte
      .mockImplementationOnce((_vista, _filtros, _onDatos, onError) => {
        void Promise.resolve().then(() => onError(new Error("red")));
        return vi.fn();
      })
      .mockImplementationOnce((_vista, _filtros, onDatos) => {
        void Promise.resolve().then(() => onDatos(datos));
        return vi.fn();
      });
    const { result } = renderHook(() =>
      useReportes("admin", true, "cliente", filtros),
    );
    await waitFor(() => expect(result.current.error).toMatch(/conexión/));
    act(() => result.current.recargar());
    await waitFor(() => expect(result.current.datos).toEqual(datos));
    expect(result.current.error).toBe("");
  });
});
