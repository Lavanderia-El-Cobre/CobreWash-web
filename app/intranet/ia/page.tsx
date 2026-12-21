"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Database, FlaskConical, Gauge, History, Table2 } from "lucide-react";
import { QueryFetchPolicy } from "firebase/data-connect";
import { useRoleGuard } from "@/components/intranet/useRoleGuard";
import { PaginaHueso } from "@/components/intranet/Skeleton";
import DatosIa from "@/components/intranet/ia/DatosIa";
import HistorialIa from "@/components/intranet/ia/HistorialIa";
import ResumenIa from "@/components/intranet/ia/ResumenIa";
import SimulacionIa from "@/components/intranet/ia/SimulacionIa";
import TasasIa from "@/components/intranet/ia/TasasIa";
import PrendasIa from "@/components/intranet/ia/PrendasIa";
import { AvisoFlotante, type Aviso, type PestanaIa } from "@/components/intranet/ia/ui";
import EncabezadoSeccion from "@/components/intranet/EncabezadoSeccion";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";
import { registrarError } from "@/lib/registro-seguro";
import { getPanelIa, getPanelIaRef, type GetPanelIaData } from "@/src/dataconnect-generated";

const PESTANAS: readonly { id: PestanaIa; etiqueta: string; icono: React.ElementType }[] = [
  { id: "resumen", etiqueta: "Predicción y stock", icono: Gauge },
  { id: "tasas", etiqueta: "Dosis por servicio y prenda", icono: Table2 },
  { id: "datos", etiqueta: "Cargar datos", icono: Database },
  { id: "laboratorio", etiqueta: "Pruebas e historial", icono: FlaskConical },
];

type SubLaboratorio = "historial" | "simulacion";

/**
 * Módulo de inteligencia y predicción de consumo de insumos (`/intranet/ia`).
 * Reservado al rol `admin`. Organiza cobertura de stock, dosis por servicio, carga de datos
 * y laboratorio/historial en 4 pestañas accesibles por teclado.
 */
export default function ModuloIaPage() {
  const permitido = useRoleGuard(["admin"]);
  const [pestana, setPestana] = useState<PestanaIa>("resumen");
  const [subLab, setSubLab] = useState<SubLaboratorio>("historial");
  const [panel, setPanel] = useState<GetPanelIaData | null>(null);
  const [error, setError] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [cambiosSesion, setCambiosSesion] = useState(false);
  const temporizador = useRef<number | undefined>(undefined);
  // Evita que una consulta lenta sobreescriba una recarga más reciente.
  const solicitud = useRef(0);
  const cargado = useRef(false);

  const avisar = useCallback((texto: string, tipo: Aviso["tipo"] = "success") => {
    setAviso({ texto, tipo });
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), 5000);
  }, []);

  const recargar = useCallback(async () => {
    const actual = ++solicitud.current;
    try {
      const { data } = await getPanelIa(dataConnect, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      if (actual === solicitud.current) { cargado.current = true; setPanel(data); setError(false); }
    } catch (e) {
      registrarError("No se pudo cargar el módulo IA", e);
      if (actual === solicitud.current) setError(true);
    }
  }, []);

  useEffect(() => {
    if (!permitido) return;
    const cancelar = suscribirConsulta(
      () => getPanelIaRef(dataConnect),
      {
        onDatos: (data) => {
          cargado.current = true;
          setPanel(data);
          setError(false);
        },
        onError: (e) => {
          registrarError("Se interrumpió la sincronización en tiempo real del módulo IA", e);
          if (!cargado.current) setError(true);
        },
        respaldo: recargar,
      },
    );
    return () => {
      cancelar();
      window.clearTimeout(temporizador.current);
    };
  }, [permitido, recargar]);

  // Detecta conteos reales más recientes que el último ajuste o cambios realizados en la sesión.
  const hayCambiosPendientes = useMemo(() => {
    if (cambiosSesion) return true;
    if (!panel || !panel.tasaConsumos.length) return false;
    const ultimo = panel.ultimoConteoReal?.[0];
    const fechaConteo = ultimo ? Date.parse(ultimo.fechaConteo ?? ultimo.creadoEn) : NaN;
    if (!Number.isFinite(fechaConteo)) return false;
    const modelo = panel.modeloVigente[0];
    if (!modelo) return true;
    return fechaConteo > Date.parse(modelo.fechaEntrenamiento);
  }, [cambiosSesion, panel]);

  const marcarPendiente = useCallback(() => setCambiosSesion(true), []);
  const limpiarPendiente = useCallback(() => setCambiosSesion(false), []);

  // Navegación con flechas entre pestañas, según el patrón ARIA de tabs.
  const moverConTeclado = (e: React.KeyboardEvent, indice: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const siguiente = (indice + (e.key === "ArrowRight" ? 1 : -1) + PESTANAS.length) % PESTANAS.length;
    setPestana(PESTANAS[siguiente].id);
    document.getElementById(`pestana-ia-${PESTANAS[siguiente].id}`)?.focus();
  };

  if (!permitido || (!panel && !error)) {
    return <PaginaHueso variante="panel" indicadores={4} etiqueta="Cargando inteligencia de producción…" />;
  }

  return (
    <div className="min-h-screen space-y-6 p-4 text-stone-900 sm:p-6 dark:text-stone-100">
      <AvisoFlotante aviso={aviso} />
      <EncabezadoSeccion
        antetitulo="Inteligencia · Predicción de insumos"
        titulo="Predicción de insumos"
        descripcion="Estima cuántos días duran tus insumos y cuánto gasta cada servicio por kg. El cálculo automático nunca cambia el stock; solo los conteos y compras del día actualizan el inventario."
      />

      <div role="tablist" aria-label="Secciones del módulo de predicción" className="flex gap-2 overflow-x-auto">
        {PESTANAS.map((p, i) => (
          <button
            key={p.id} id={`pestana-ia-${p.id}`} role="tab" type="button"
            aria-selected={pestana === p.id} aria-controls={`panel-ia-${p.id}`} tabIndex={pestana === p.id ? 0 : -1}
            onClick={() => setPestana(p.id)} onKeyDown={(e) => moverConTeclado(e, i)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${pestana === p.id ? "bg-brand-500 text-white shadow-premium" : "bg-stone-100 text-stone-500 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700"}`}
          >
            <p.icono className="h-4 w-4" />{p.etiqueta}
          </button>
        ))}
      </div>

      {error || !panel ? (
        <div role="alert" className="glass-panel rounded-2xl p-6 text-center text-sm text-stone-500">
          No se pudo cargar el módulo IA.
          <button type="button" onClick={() => void recargar()} className="ml-2 font-bold text-brand-600 hover:underline">Reintentar</button>
        </div>
      ) : (
        <div role="tabpanel" id={`panel-ia-${pestana}`} aria-labelledby={`pestana-ia-${pestana}`}>
          {pestana === "resumen" && (
            <ResumenIa
              panel={panel}
              recargar={recargar}
              avisar={avisar}
              hayCambiosPendientes={hayCambiosPendientes}
              onRecalculado={limpiarPendiente}
              irAPestana={setPestana}
            />
          )}
          {pestana === "tasas" && (
            <div className="space-y-6">
              <TasasIa panel={panel} recargar={recargar} avisar={avisar} onCambioDatos={marcarPendiente} />
              <PrendasIa panel={panel} avisar={avisar} onCambioDatos={marcarPendiente} />
            </div>
          )}
          {pestana === "datos" && (
            <DatosIa panel={panel} recargar={recargar} avisar={avisar} onCambioDatos={marcarPendiente} irAPestana={setPestana} />
          )}
          {pestana === "laboratorio" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSubLab("historial")}
                  aria-pressed={subLab === "historial"}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${subLab === "historial" ? "bg-stone-900 text-white dark:bg-white dark:text-stone-900" : "bg-stone-100 text-stone-500 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400"}`}
                >
                  <History className="h-3.5 w-3.5" />Historial de ajustes
                </button>
                <button
                  type="button"
                  onClick={() => setSubLab("simulacion")}
                  aria-pressed={subLab === "simulacion"}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${subLab === "simulacion" ? "bg-stone-900 text-white dark:bg-white dark:text-stone-900" : "bg-stone-100 text-stone-500 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400"}`}
                >
                  <FlaskConical className="h-3.5 w-3.5" />Simulador de pruebas
                </button>
              </div>
              {subLab === "historial" ? (
                <HistorialIa revision={panel.modeloVigente[0]?.id ?? ""} />
              ) : (
                <SimulacionIa panel={panel} recargar={recargar} avisar={avisar} onRecalculado={limpiarPendiente} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
