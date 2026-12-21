// @vitest-environment jsdom
import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ComandaEstado } from "@/src/dataconnect-generated";
import { presentarPedido } from "@/lib/seguimiento/publico";
import AvancePedido from "./AvancePedido";

afterEach(() => {
  cleanup();
});

const etapasIniciales = [
  { nombreEtapa: "Recepción", ordenEtapa: 1, estado: "PENDIENTE" as const, fechaCompletado: null, etapa: { nombre: "Recepción", orden: 1 } },
  { nombreEtapa: "Lavado", ordenEtapa: 2, estado: "PENDIENTE" as const, fechaCompletado: null, etapa: { nombre: "Lavado", orden: 2 } },
  { nombreEtapa: "Secado", ordenEtapa: 3, estado: "PENDIENTE" as const, fechaCompletado: null, etapa: { nombre: "Secado", orden: 3 } },
  { nombreEtapa: "Planchado", ordenEtapa: 4, estado: "PENDIENTE" as const, fechaCompletado: null, etapa: { nombre: "Planchado", orden: 4 } },
  { nombreEtapa: "Entrega", ordenEtapa: 5, estado: "PENDIENTE" as const, fechaCompletado: null, etapa: { nombre: "Entrega", orden: 5 } },
];

describe("AvancePedido", () => {
  it("muestra la etapa de Recepción como Recepcionado con su fecha cuando la comanda recién ingresó", () => {
    const vista = presentarPedido({
      estado: ComandaEstado.PENDIENTE,
      comandaDetalles_on_comanda: [{ tipoServicio: { nombre: "Lavado" } }],
      comandaEtapas_on_comanda: etapasIniciales,
    });
    render(createElement(AvancePedido, { vista, estado: ComandaEstado.PENDIENTE, fechaRecepcion: "2026-10-04T12:00:00Z" }));
    expect(screen.getByText("Recepcionado")).toBeTruthy();
    expect(screen.getByText(/09:00/)).toBeTruthy();
    expect(screen.getAllByText("Pendiente")).toHaveLength(4);
  });

  it("muestra Recepción completada y Lavado en curso cuando planta avanzó la primera etapa", () => {
    const vista = presentarPedido({
      estado: ComandaEstado.EN_PROCESO,
      comandaDetalles_on_comanda: [{ tipoServicio: { nombre: "Lavado" } }],
      comandaEtapas_on_comanda: [
        { ...etapasIniciales[0], estado: "COMPLETADA" as const, fechaCompletado: "2026-10-04T12:30:00Z" },
        { ...etapasIniciales[1], estado: "EN_PROCESO" as const },
        ...etapasIniciales.slice(2),
      ],
    });
    render(createElement(AvancePedido, { vista, estado: ComandaEstado.EN_PROCESO, fechaRecepcion: "2026-10-04T12:00:00Z" }));
    expect(screen.getByText("Completada")).toBeTruthy();
    expect(screen.getByText("En curso")).toBeTruthy();
    expect(screen.queryByText("Recepcionado")).toBeNull();
  });

  it("no marca Recepción como activa cuando la comanda fue anulada antes de iniciar producción", () => {
    const vista = presentarPedido({
      estado: ComandaEstado.ANULADA,
      comandaDetalles_on_comanda: [{ tipoServicio: { nombre: "Lavado" } }],
      comandaEtapas_on_comanda: etapasIniciales,
    });
    render(createElement(AvancePedido, { vista, estado: ComandaEstado.ANULADA, fechaRecepcion: "2026-10-04T12:00:00Z" }));
    expect(screen.queryByText("Recepcionado")).toBeNull();
    expect(screen.getAllByText("Pendiente")).toHaveLength(5);
  });
});
