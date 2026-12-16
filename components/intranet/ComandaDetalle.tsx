"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Receipt,
  Printer,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Package,
  Pencil,
  Ban,
  CheckCircle2,
} from "lucide-react";
import QrCode from "@/components/intranet/QrCode";
import { ChipEntregaEstimada } from "@/components/intranet/EntregaEstimada";
import { obtenerEnlaceSeguimiento } from "@/lib/seguimiento/qr";
import { imprimirComprobante } from "@/lib/seguimiento/imprimir";
import FlujoProduccion from "@/components/intranet/FlujoProduccion";
import ModalIntranet, { BOTON_MODAL_PRIMARIO } from "@/components/intranet/ModalIntranet";
import {
  ETAPAS,
  estadoConfig,
  pesoTotal,
  prendasTotales,
  subtotalLinea,
  valorTotal,
  progreso,
  type Comanda,
} from "@/lib/mock/comandas";

const clp = (n: number) => `$${n.toLocaleString("es-CL")}`;
const kg = (n: number) => `${n.toLocaleString("es-CL", { maximumFractionDigits: 2 })} kg`;

/** "12,5 kg × $2.500/kg" para comandas que se cobran por peso. */
function cobroPorKg(comanda: Comanda) {
  if (comanda.modalidadCobro !== "KILO" || !comanda.precioKg) return null;
  return `${kg(pesoTotal(comanda))} × ${clp(comanda.precioKg)}/kg`;
}

/**
 * Modal de detalle completo de una comanda: datos del cliente, desglose de prendas,
 * código QR de seguimiento público, avance de producción y acceso al comprobante imprimible.
 * Mientras el comprobante está abierto bloquea su propio cierre para no cerrarse junto a él.
 *
 * @param comanda - Comanda seleccionada a inspeccionar.
 * @param onClose - Callback para cerrar el modal de detalle.
 * @param onEditar - Acción opcional disponible únicamente cuando la comanda está en estado "Pendiente".
 * @param onAnular - Acción opcional disponible mientras la comanda no esté anulada ni entregada.
 */
export default function ComandaDetalle({
  comanda,
  onClose,
  onEditar,
  onAnular,
}: {
  comanda: Comanda;
  onClose: () => void;
  onEditar?: (c: Comanda) => void;
  onAnular?: (c: Comanda) => void;
}) {
  const [comprobante, setComprobante] = useState(false);
  const sc = estadoConfig[comanda.estado];
  const total = valorTotal(comanda);
  const etapaIdx = comanda.etapaActual;
  const qr = obtenerEnlaceSeguimiento(comanda.codigoQr);

  return (
    <ModalIntranet
      onCerrar={onClose}
      bloqueado={comprobante}
      tamano="lg"
      icono={Package}
      etiqueta="Detalle de comanda"
      titulo={comanda.id}
      extraCabecera={
        <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${sc.bg} ${sc.text}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
          {comanda.estado}
        </span>
      }
      pie={
        <>
          {onAnular && comanda.estado !== "Anulado" && comanda.estado !== "Entregado" && (
            <button
              onClick={() => onAnular(comanda)}
              className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-bold text-red-600 transition-all hover:bg-red-500/20 sm:flex-none dark:text-red-400"
            >
              <Ban className="w-4 h-4" />
              Anular
            </button>
          )}
          {onEditar && comanda.estado === "Pendiente" && (
            <button
              onClick={() => onEditar(comanda)}
              className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-stone-100 px-4 py-2.5 text-sm font-bold text-stone-700 transition-all hover:bg-stone-200 sm:flex-none dark:bg-white/5 dark:text-stone-200 dark:hover:bg-white/10"
            >
              <Pencil className="w-4 h-4" />
              Editar
            </button>
          )}
          <button
            onClick={() => setComprobante(true)}
            disabled={!qr.url}
            className={`${BOTON_MODAL_PRIMARIO} basis-full sm:basis-auto`}
          >
            <Receipt className="w-4 h-4" />
            Generar comprobante
          </button>
        </>
      }
    >
        <div className="grid sm:grid-cols-[1fr_auto] gap-6">
          <div className="space-y-5 min-w-0">
            <div className="bg-stone-50 dark:bg-white/5 rounded-2xl p-4 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-600">
                Cliente
              </p>
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-white">
                <User className="w-4 h-4 text-stone-400" />
                {comanda.cliente}
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400">
                  {comanda.tipoCliente}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1 text-xs text-stone-500 dark:text-stone-400">
                {comanda.empresa && <span><strong>Empresa:</strong> {comanda.empresa}</span>}
                {comanda.proyecto && <span><strong>Proyecto:</strong> {comanda.proyecto}</span>}
                <span className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" />{comanda.telefono}</span>
                <span className="flex items-center gap-2 truncate"><Mail className="w-3.5 h-3.5 shrink-0" />{comanda.email}</span>
                {comanda.direccion && (
                  <span className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 shrink-0" />{comanda.direccion}</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-600 mb-2">
                Detalle de prendas
              </p>
              <div className="rounded-2xl border border-stone-200 dark:border-white/5 overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-stone-50 dark:bg-white/5 text-stone-500 dark:text-stone-500">
                      <th className="text-left font-bold px-3 py-2">Prenda</th>
                      <th className="text-left font-bold px-3 py-2">Servicio</th>
                      <th className="text-center font-bold px-3 py-2">Cant.</th>
                      <th className="text-left font-bold px-3 py-2">Detalle</th>
                      <th className="text-right font-bold px-3 py-2">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comanda.detalle.map((d, i) => (
                      <tr key={i} className="border-t border-stone-100 dark:border-white/5">
                        <td className="px-3 py-2 font-semibold text-stone-700 dark:text-stone-200">{d.tipoPrenda}</td>
                        <td className="px-3 py-2 text-stone-500 dark:text-stone-400">{d.servicio}</td>
                        <td className="px-3 py-2 text-center text-stone-500 dark:text-stone-400">
                          {d.cantidad}
                          {comanda.modalidadCobro === "KILO" && d.pesoKg ? <span className="block text-[10px] text-stone-400">{kg(d.pesoKg)}</span> : null}
                        </td>
                        <td className="px-3 py-2 text-stone-500 dark:text-stone-400">{d.detalle || "—"}</td>
                        <td className="px-3 py-2 text-right font-semibold text-stone-700 dark:text-stone-200">
                          {clp(subtotalLinea(d))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-white/5">
                      <td colSpan={3} className="px-3 py-2 text-stone-500 dark:text-stone-400">
                        {prendasTotales(comanda)} prendas
                        {cobroPorKg(comanda) && <span className="ml-1 font-semibold text-stone-600 dark:text-stone-300">· Cobro por kg: {cobroPorKg(comanda)}</span>}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-stone-500 dark:text-stone-400">Total</td>
                      <td className="px-3 py-2 text-right font-extrabold text-brand-600 dark:text-brand-400">{clp(total)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {comanda.motivoAnulacion && (
              <div className="text-xs bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-xl p-3">
                <span className="font-bold">Anulada:</span> {comanda.motivoAnulacion}
              </div>
            )}

            {comanda.observaciones && (
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600 dark:border-white/10 dark:bg-white/5 dark:text-stone-300">
                <span className="font-bold">Observaciones:</span> {comanda.observaciones}
              </div>
            )}
          </div>

          <div className="flex sm:flex-col items-center gap-4 shrink-0">
            <div className="flex flex-col items-center gap-1.5">
              {qr.url ? <>
                <QrCode value={qr.url} size={160} className="shadow-premium" />
                <a href={qr.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-brand-600 underline">Ver seguimiento público</a>
              </> : <p role="alert" className="text-xs text-red-600">{qr.error}</p>}
              <p className="text-[10px] text-stone-400 dark:text-stone-600 font-semibold">Escanear comanda</p>
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400 space-y-1.5">
              <span className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" />{comanda.fechaRecepcion}</span>
              {comanda.fechaEntregaEstimada && (
                <span className="flex flex-col">
                  <span>Entrega estimada: <strong className="font-semibold text-stone-700 dark:text-stone-200">{comanda.fechaEntregaEstimada}</strong></span>
                  <ChipEntregaEstimada iso={comanda.fechaEntregaEstimadaIso} activa={comanda.estado !== "Entregado" && comanda.estado !== "Anulado"} />
                </span>
              )}
              {comanda.recepcionista && (
                <span className="flex items-center gap-2"><User className="w-3.5 h-3.5" />Rec.: {comanda.recepcionista}</span>
              )}
              {comanda.operario && (
                <span className="flex items-center gap-2"><User className="w-3.5 h-3.5" />Op.: {comanda.operario}</span>
              )}
            </div>
          </div>
        </div>

        {/* El avance de producción ocupa todo el ancho para mantener legibles las cinco etapas. */}
        {comanda.estado !== "Anulado" && comanda.etapas !== undefined && (
          <div className="mt-6"><FlujoProduccion etapas={comanda.etapas} /></div>
        )}
        {comanda.estado !== "Anulado" && comanda.etapas === undefined && (
          <div className="mt-6">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-600">
              Producción · {progreso(comanda)}%
            </p>
            <div className="flex items-center gap-1">
              {ETAPAS.map((etapa, i) => {
                const done = etapaIdx !== null && (etapaIdx > i || comanda.estado === "Entregado");
                const active = etapaIdx === i && comanda.estado === "En proceso";
                return (
                  <div key={etapa} className="flex-1 text-center">
                    <div className={`h-1.5 rounded-full ${done ? "bg-green-500" : active ? "animate-pulse bg-brand-500" : "bg-stone-200 dark:bg-stone-700"}`} />
                    <span className={`mt-1 block text-[9px] font-semibold ${active ? "text-brand-600 dark:text-brand-400" : done ? "text-stone-600 dark:text-stone-300" : "text-stone-400 dark:text-stone-600"}`}>
                      {etapa}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      <AnimatePresence>
        {comprobante && <ComprobanteModal comanda={comanda} onClose={() => setComprobante(false)} />}
      </AnimatePresence>
    </ModalIntranet>
  );
}

/**
 * Vista imprimible del comprobante de recepción de una comanda con QR de seguimiento.
 * Se monta en `document.body` con `z-[110]` para superponerse a `ModalIntranet` (`z-[100]`)
 * y se estiliza siempre sobre fondo blanco para reflejar fielmente el ticket impreso.
 */
export function ComprobanteModal({ comanda, onClose }: { comanda: Comanda; onClose: () => void }) {
  const total = valorTotal(comanda);
  const qr = obtenerEnlaceSeguimiento(comanda.codigoQr);
  const ticketRef = useRef<HTMLDivElement>(null);
  // Se fija al montar el modal para que la marca de generación no cambie en re-renders.
  const [fechaGeneracion] = useState(() => new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago", dateStyle: "medium", timeStyle: "medium", hourCycle: "h23",
  }).format(new Date()));
  const [preparandoImpresion, setPreparandoImpresion] = useState(false);
  const [errorImpresion, setErrorImpresion] = useState("");

  const imprimir = async () => {
    if (!qr.url || preparandoImpresion) return;
    setPreparandoImpresion(true);
    setErrorImpresion("");
    try {
      // Medir con las fuentes cargadas evita cortar texto o agregar otra hoja.
      await document.fonts?.ready;
      if (!ticketRef.current) return;
      imprimirComprobante(ticketRef.current);
    } catch {
      setErrorImpresion("No se pudo preparar la impresión. Vuelve a intentarlo.");
    } finally { setPreparandoImpresion(false); }
  };
  return createPortal(
    <div className="comprobante-modal fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ duration: 0.16 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ scale: 0.97, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.98, opacity: 0, y: 6, transition: { duration: 0.12 } }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="comprobante-contenedor relative z-10 my-auto w-full max-w-sm"
      >
        {/* Ticket — siempre en blanco, como un comprobante impreso */}
        <div ref={ticketRef} className="comprobante-ticket bg-white rounded-2xl overflow-hidden shadow-2xl text-stone-900">
          <div className="bg-gradient-brand text-white px-5 py-4 text-center">
            <p className="font-display font-extrabold tracking-tight text-lg leading-none">Lavandería El Cobre</p>
            <p className="text-[11px] text-white/80 mt-1">Comprobante de recepción · Calama, Chile</p>
          </div>

          <div className="px-5 py-4 space-y-4">
            <div className="flex justify-between items-start text-xs border-b border-dashed border-stone-300 pb-3">
              <div>
                <p className="text-stone-400">Comanda</p>
                <p className="font-extrabold text-base">{comanda.id}</p>
              </div>
              <div className="text-right">
                <p className="text-stone-400">Recepción</p>
                <p className="font-semibold">{comanda.fechaRecepcion}</p>
                {comanda.fechaEntregaEstimada && <>
                  <p className="mt-1 text-stone-400">Entrega estimada</p>
                  <p className="font-semibold">{comanda.fechaEntregaEstimada}</p>
                </>}
              </div>
            </div>

            <div className="text-xs space-y-0.5">
              <p className="text-stone-400">Cliente</p>
              <p className="font-bold">{comanda.cliente} · {comanda.tipoCliente}</p>
              {comanda.empresa && <p className="text-stone-500">Empresa: {comanda.empresa}</p>}
              {comanda.proyecto && <p className="text-stone-500">Proyecto: {comanda.proyecto}</p>}
              <p className="text-stone-500">{comanda.telefono}</p>
            </div>

            <div className="text-xs">
              <div className="flex justify-between text-stone-400 font-semibold border-b border-stone-200 pb-1">
                <span>Detalle</span>
                <span>Subtotal</span>
              </div>
              {comanda.detalle.map((d, i) => (
                <div key={i} className="flex justify-between py-1 border-b border-dashed border-stone-100">
                  <span className="text-stone-700">{d.cantidad}× {d.tipoPrenda} <span className="text-stone-400">· {d.servicio}{d.detalle ? ` · ${d.detalle}` : ""}</span></span>
                  <span className="font-semibold shrink-0 ml-2">{clp(subtotalLinea(d))}</span>
                </div>
              ))}
            </div>

            {cobroPorKg(comanda) && (
              <div className="flex justify-between text-xs text-stone-600">
                <span>Cobro por kg</span>
                <span className="font-semibold">{cobroPorKg(comanda)}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-1">
              <span className="font-bold text-sm">TOTAL</span>
              <span className="font-extrabold text-lg text-brand-600">{clp(total)}</span>
            </div>

            {comanda.observaciones && (
              <div className="border-t border-dashed border-stone-300 pt-2 text-[10px] text-stone-500">
                <strong>Observaciones:</strong> {comanda.observaciones}
              </div>
            )}

            <div className="flex flex-col items-center gap-1 pt-2 border-t border-dashed border-stone-300">
              {qr.url ? <>
                <QrCode value={qr.url} size={160} className="comprobante-qr" />
                <a href={qr.url} className="break-all text-center text-[9px] leading-snug text-stone-600">{qr.url}</a>
              </> : <p role="alert" className="text-xs text-red-600">{qr.error}</p>}
              <p className="text-[10px] text-stone-400">Escanea para seguir tu pedido</p>
              <p className="text-[10px] text-stone-400 text-center leading-snug mt-1">
                ¡Gracias por preferirnos! Conserva este comprobante para retirar tus prendas.
              </p>
              <p className="mt-2 text-center text-[10px] leading-snug text-stone-500">
                Generado el {fechaGeneracion}
              </p>
            </div>
          </div>
        </div>

        {errorImpresion && <p role="alert" className="comprobante-acciones mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{errorImpresion}</p>}
        <div className="comprobante-acciones flex gap-2 mt-3">
          <button
            onClick={() => void imprimir()}
            disabled={!qr.url || preparandoImpresion}
            className="flex-1 flex items-center justify-center gap-2 bg-white text-stone-700 px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg hover:bg-stone-50 transition-all cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            {preparandoImpresion ? "Preparando…" : "Imprimir"}
          </button>
          <button
            onClick={onClose}
            className="flex-1 flex items-center justify-center gap-2 bg-stone-900 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-stone-800 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Listo
          </button>
        </div>
      </motion.div>
    </div>, document.body
  );
}
