"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Shirt } from "lucide-react";
import { QueryFetchPolicy } from "firebase/data-connect";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";
import { registrarError } from "@/lib/registro-seguro";
import { Hueso, ZonaCarga } from "@/components/intranet/Skeleton";
import { formatoCantidad } from "@/lib/ia/comanda";
import { desglosarPorPrenda, type DesglosePrenda } from "@/lib/ia/prediccion";
import { describirFactor, FACTOR_PRENDA_MAX, FACTOR_PRENDA_MIN, factorValido } from "@/lib/ia/prendas";
import { tasasPorInsumo } from "@/lib/ia/tasas";
import {
  getConsumoPrendasIa, getConsumoPrendasIaRef, guardarFactorPrenda, type GetConsumoPrendasIaData, type GetPanelIaData,
} from "@/src/dataconnect-generated";
import { BotonGuardar, claseBotonSecundario, claseCampo, claseEtiqueta, formatoNumero, leerNumero, Modal, Tarjeta, type Avisar } from "./ui";

/** Ventana del desglose: últimos 30 días de comandas no anuladas. */
const DIAS_VENTANA = 30;
const uuid = (id: string) => id.replaceAll("-", "").toLowerCase();

type Prenda = GetConsumoPrendasIaData["tipoPrendas"][number];

/**
 * Consumo de insumos desagregado por tipo de prenda (IA01). Muestra los kg
 * reales de cada prenda en los últimos 30 días y el consumo que el modelo les
 * atribuye (kg × factor × dosis del servicio), y permite ajustar el factor de
 * consumo relativo de cada prenda.
 */
export default function PrendasIa({ panel, avisar, onCambioDatos }: {
  panel: GetPanelIaData;
  avisar: Avisar;
  onCambioDatos?: () => void;
}) {
  const [datos, setDatos] = useState<GetConsumoPrendasIaData | null>(null);
  const [error, setError] = useState(false);
  const [edicion, setEdicion] = useState<{ prenda: Prenda; valor: string } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  // Ventana estable redondeada a la hora para reutilizar la misma suscripción en Data Connect.
  const [desde] = useState(() => {
    const hora = Math.floor((Date.now() - DIAS_VENTANA * 86_400_000) / 3_600_000) * 3_600_000;
    return new Date(hora).toISOString();
  });

  const cargar = useCallback(async () => {
    try {
      const { data } = await getConsumoPrendasIa(dataConnect, { desde }, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
      setDatos(data);
      setError(false);
    } catch (e) {
      registrarError("No se pudo cargar el consumo por prenda", e);
      setError(true);
    }
  }, [desde]);

  useEffect(() => {
    let activo = true;
    const cancelar = suscribirConsulta(
      () => getConsumoPrendasIaRef(dataConnect, { desde }),
      {
        onDatos: (data) => {
          if (!activo) return;
          setDatos(data);
          setError(false);
        },
        onError: (e) => {
          registrarError("No se pudo cargar el consumo por prenda", e);
          if (activo) setError(true);
        },
        respaldo: cargar,
      },
    );
    return () => {
      activo = false;
      cancelar();
    };
  }, [cargar, desde]);

  const filas = useMemo(() => {
    if (!datos) return [];
    const insumos = panel.insumos.map((i) => ({ ...i, id: uuid(i.id) }));
    const { tasas } = tasasPorInsumo(
      panel.tasaConsumos.map((t) => ({ ...t, servicioId: uuid(t.tipoServicioId), insumoId: uuid(t.insumoId) })),
      insumos,
    );
    const prendas = new Map(datos.tipoPrendas.map((p) => [uuid(p.id), p]));
    const desglose = desglosarPorPrenda({
      lineas: datos.comandaDetalles.map((d) => {
        const prenda = prendas.get(uuid(d.tipoPrendaId));
        return {
          servicioId: uuid(d.tipoServicioId), kg: d.pesoKg ?? 0,
          prendaId: uuid(d.tipoPrendaId), prendaNombre: prenda?.nombre ?? "Prenda inactiva",
          factor: prenda?.factorConsumo,
        };
      }),
      tasas,
      insumos,
    });
    const porId = new Map(desglose.map((d) => [d.prendaId, d]));
    // Todas las prendas activas aparecen, aunque no tengan kg, para poder ajustar su factor.
    const resultado: { prenda: Prenda | null; desglose: DesglosePrenda | null }[] = datos.tipoPrendas.map((p) => ({
      prenda: p, desglose: porId.get(uuid(p.id)) ?? null,
    }));
    for (const d of desglose) if (!prendas.has(d.prendaId ?? "")) resultado.push({ prenda: null, desglose: d });
    return resultado.sort((a, b) => (b.desglose?.kg ?? 0) - (a.desglose?.kg ?? 0)
      || (a.prenda?.nombre ?? "").localeCompare(b.prenda?.nombre ?? "", "es"));
  }, [datos, panel.insumos, panel.tasaConsumos]);

  const totalKg = filas.reduce((s, f) => s + (f.desglose?.kg ?? 0), 0);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edicion || guardando) return;
    const valor = leerNumero(edicion.valor);
    if (valor === null || valor < FACTOR_PRENDA_MIN || valor > FACTOR_PRENDA_MAX) {
      setErrorModal(`El factor debe estar entre ${formatoNumero(FACTOR_PRENDA_MIN)} y ${formatoNumero(FACTOR_PRENDA_MAX)}.`);
      return;
    }
    setGuardando(true);
    setErrorModal(null);
    try {
      await guardarFactorPrenda(dataConnect, { tipoPrendaId: edicion.prenda.id, factorConsumo: valor });
      setEdicion(null);
      onCambioDatos?.();
      avisar(`Factor de ${edicion.prenda.nombre} guardado. Recalcula el modelo para reajustar las dosis.`, "success");
      void cargar();
    } catch (error) {
      registrarError("No se pudo guardar el factor de prenda", error);
      setErrorModal("No se pudo guardar el factor. Revisa el valor e intenta nuevamente.");
    } finally {
      setGuardando(false);
    }
  };

  const valorEdicion = edicion ? leerNumero(edicion.valor) : null;

  return (
    <Tarjeta
      icono={Shirt}
      titulo="Consumo por tipo de prenda"
      descripcion={`Últimos ${DIAS_VENTANA} días. Reparte el consumo estimado entre las prendas procesadas. El factor indica cuánto gasta un kg de esa prenda frente a una prenda promedio (1).`}
    >
      {error ? (
        <p role="alert" className="text-sm text-stone-500">
          No se pudo cargar el consumo por prenda.
          <button type="button" onClick={() => void cargar()} className="ml-2 font-bold text-brand-600 hover:underline">Reintentar</button>
        </p>
      ) : !datos ? (
        <ZonaCarga etiqueta="Cargando consumo por prenda…" className="space-y-2.5"><Hueso className="h-9 w-full rounded-xl" />{Array.from({ length: 5 }, (_, i) => <Hueso key={i} className="h-7 w-full" />)}</ZonaCarga>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className={claseEtiqueta}>
                <th className="py-2 pr-3">Prenda</th>
                <th className="py-2 pr-3 text-right">Kg</th>
                <th className="py-2 pr-3 text-right">% kg</th>
                <th className="py-2 pr-3">Factor</th>
                <th className="py-2 pr-3">Consumo estimado</th>
                <th className="py-2" aria-label="Acciones" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-white/5">
              {filas.map(({ prenda, desglose }) => {
                const factor = factorValido(prenda?.factorConsumo ?? desglose?.factor);
                return (
                  <tr key={prenda?.id ?? desglose?.prendaId ?? desglose?.nombre}>
                    <td className="py-2.5 pr-3 font-semibold text-stone-700 dark:text-stone-200">{prenda?.nombre ?? desglose?.nombre}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{formatoNumero(desglose?.kg ?? 0, 1)}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-stone-500">
                      {totalKg > 0 ? `${formatoNumero(((desglose?.kg ?? 0) / totalKg) * 100, 1)} %` : "—"}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="font-semibold tabular-nums">{formatoNumero(factor, 2)}</span>
                      <span className="block text-[11px] text-stone-400">{describirFactor(factor)}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-stone-600 dark:text-stone-300">
                      {desglose?.insumos.length
                        ? desglose.insumos.map((i) => {
                          const c = formatoCantidad(i.estimado, i.unidad);
                          return <span key={i.insumoId} className="mr-3 inline-block">{i.nombre}: <strong>{c.valor} {c.unidad}</strong></span>;
                        })
                        : <span className="text-stone-400">{desglose ? "Sin dosis definidas para sus servicios" : "Sin kg en el período"}</span>}
                    </td>
                    <td className="py-2.5 text-right">
                      {prenda && (
                        <button
                          type="button"
                          onClick={() => { setErrorModal(null); setEdicion({ prenda, valor: String(factor).replace(".", ",") }); }}
                          className={`${claseBotonSecundario} px-2.5 py-1.5`}
                          aria-label={`Editar factor de ${prenda.nombre}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filas.length === 0 && <p className="py-4 text-center text-sm text-stone-400">No hay prendas activas en el catálogo.</p>}
        </div>
      )}

      <Modal
        abierto={!!edicion} alCerrar={() => setEdicion(null)} bloqueado={guardando} icono={Shirt}
        titulo="Factor de consumo de la prenda" subtitulo={edicion?.prenda.nombre}
      >
        {edicion && (
          <form onSubmit={guardar} className="space-y-4">
            {errorModal && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                {errorModal}
              </p>
            )}
            <label className="block space-y-1.5">
              <span className={claseEtiqueta}>Factor (1 = prenda promedio)</span>
              <input autoFocus inputMode="decimal" required value={edicion.valor} onChange={(e) => setEdicion({ ...edicion, valor: e.target.value })} className={claseCampo} />
              <span className="block text-[11px] text-stone-400">
                Entre {formatoNumero(FACTOR_PRENDA_MIN)} y {formatoNumero(FACTOR_PRENDA_MAX)}. Ej.: toallas 1,3 (absorben más), sábanas 0,9.
              </span>
            </label>
            {valorEdicion !== null && valorEdicion >= FACTOR_PRENDA_MIN && valorEdicion <= FACTOR_PRENDA_MAX && (
              <p className="rounded-xl bg-brand-500/5 px-3 py-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
                {describirFactor(valorEdicion)}: 10 kg de esta prenda equivalen a {formatoNumero(valorEdicion * 10, 1)} kg de prenda promedio.
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={() => setEdicion(null)} disabled={guardando} className={`${claseBotonSecundario} ml-auto`}>Cancelar</button>
              <BotonGuardar guardando={guardando}>Guardar factor</BotonGuardar>
            </div>
          </form>
        )}
      </Modal>
    </Tarjeta>
  );
}
