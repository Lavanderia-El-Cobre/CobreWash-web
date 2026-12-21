"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, History, Loader2, RefreshCw, Search, Settings, UserRoundPen } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useRoleGuard } from "@/components/intranet/useRoleGuard";
import { ListaHueso, PaginaHueso, ZonaCarga } from "@/components/intranet/Skeleton";
import { useUsuarioActualContext } from "@/components/intranet/AuthGuard";
import FlujoProduccion from "@/components/intranet/FlujoProduccion";
import EncabezadoSeccion, { BOTON_ENCABEZADO, BOTON_ENCABEZADO_SECUNDARIO } from "@/components/intranet/EncabezadoSeccion";
import ModalIntranet, { BOTON_MODAL_PRIMARIO, BOTON_MODAL_SECUNDARIO } from "@/components/intranet/ModalIntranet";
import GlassSelect from "@/components/ui/GlassSelect";
import AsignarOperarioModal, { type AsignacionOperario } from "@/components/intranet/AsignarOperarioModal";
import { useAlertasRetraso } from "@/components/intranet/AlertasRetraso";
import { limiteEtapaMin } from "@/lib/produccion/limites";
import { formatearDuracion } from "@/lib/produccion/duracion";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";
import { normalizarEtapas, estadoEtapa, type EtapaVisible } from "@/lib/produccion/modelo";
import { MOTIVOS_INCIDENCIA, type MotivoIncidencia } from "@/lib/incidencias";
import { ComandaEstado, getSeguimientoProduccion, getSeguimientoProduccionRef, getEtapasProduccion, getEtapasProduccionRef, configurarEtapaProduccion, asociarFlujoComandaPendiente, completarEtapaComanda, registrarIncidenciaComanda, reasignarOperarioEtapa, type GetSeguimientoProduccionData, type GetEtapasProduccionData } from "@/src/dataconnect-generated";

const PAGE_SIZE = 20;
type EtapaCatalogo = GetEtapasProduccionData["etapaProduccions"][number];
const inputStyle = "mt-1.5 w-full rounded-xl border border-stone-200/80 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-850 outline-none transition-colors focus:border-brand-500/50 focus:bg-white dark:border-white/10 dark:bg-stone-800/50 dark:text-stone-100 dark:focus:bg-stone-900";
/**
 * Tablero de seguimiento de producción por etapas (`/intranet/seguimiento`).
 * Accesible para `admin`, `recepcionista` y `operario` con acciones acotadas por rol:
 * - `admin` y `recepcionista` pueden asociar el flujo a comandas pendientes sin etapas.
 * - `admin` y `operario` pueden completar etapas secuenciales.
 * - `operario` puede reportar incidencias de producción.
 * - `admin` puede configurar el catálogo de 5 etapas y reasignar operarios.
 *
 * Envuelve el contenido en `<Suspense>` por requisito de `useSearchParams` en Next.js.
 */
export default function SeguimientoPage() {
  return <Suspense fallback={<PaginaHueso variante="lista" etiqueta="Cargando seguimiento…" />}><SeguimientoRuta /></Suspense>;
}
function SeguimientoRuta() {
  const params = useSearchParams();
  // `key={params.toString()}` reinicia el filtro y la comanda expandida al navegar desde alertas con query params.
  return <SeguimientoContenido key={params.toString()} buscarInicial={params.get("buscar") ?? ""} comandaInicial={params.get("comanda")} />;
}
function SeguimientoContenido({ buscarInicial, comandaInicial }: { buscarInicial: string; comandaInicial: string | null }) {
  const permitido = useRoleGuard(["admin", "recepcionista", "operario"]);
  const usuario = useUsuarioActualContext();
  const admin = usuario?.rol.nombre === "admin";
  const { alertas, refrescar: refrescarAlertas } = useAlertasRetraso();
  const puedeAsociar = admin || usuario?.rol.nombre === "recepcionista";
  const puedeCompletar = admin || usuario?.rol.nombre === "operario";
  const puedeReportarIncidencia = usuario?.rol.nombre === "operario";
  const [data, setData] = useState<GetSeguimientoProduccionData | null>(null);
  const [catalogo, setCatalogo] = useState<EtapaCatalogo[]>([]);
  const [search, setSearch] = useState(buscarInicial);
  const [searchDebounced, setSearchDebounced] = useState(buscarInicial);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [expanded, setExpanded] = useState<string | null>(comandaInicial);
  const [busy, setBusy] = useState<string | null>(null);
  const [configuracion, setConfiguracion] = useState(false);
  const [editar, setEditar] = useState<EtapaCatalogo | null>(null);
  const [incidencia, setIncidencia] = useState<{ id: string; numero: string; cliente: string } | null>(null);
  const [errorIncidencia, setErrorIncidencia] = useState("");
  const [motivoIncidencia, setMotivoIncidencia] = useState<MotivoIncidencia>(MOTIVOS_INCIDENCIA[0]);
  const [descripcionIncidencia, setDescripcionIncidencia] = useState("");
  const [reasignacion, setReasignacion] = useState<AsignacionOperario | null>(null);
  const solicitud = useRef(0);
  // Bloquea acciones de mutación simultáneas (asociar, completar, reasignar, incidencias) sobre las comandas.
  const operacion = useRef(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSearchDebounced(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const cargar = useCallback(async (silencioso = false) => {
    if (!permitido) return;
    const id = ++solicitud.current;
    if (!silencioso) setLoading(true);
    try {
      const [res, etapas] = await Promise.all([
        getSeguimientoProduccion(dataConnect, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, buscar: searchDebounced.trim() }, { fetchPolicy: "SERVER_ONLY" }),
        getEtapasProduccion(dataConnect, { fetchPolicy: "SERVER_ONLY" }),
      ]);
      if (id !== solicitud.current) return;
      setData(res.data);
      setCatalogo(etapas.data.etapaProduccions);
      setError("");
      const paginas = Math.max(1, Math.ceil((res.data.total[0]?._count ?? 0) / PAGE_SIZE));
      if (page > paginas) setPage(paginas);
    } catch {
      if (id === solicitud.current) setError("No se pudo cargar producción. Intenta actualizar nuevamente.");
    } finally {
      if (id === solicitud.current) setLoading(false);
    }
  }, [permitido, page, searchDebounced]);

  useEffect(() => {
    if (!permitido) return;
    const cancelarSeguimiento = suscribirConsulta(
      () => getSeguimientoProduccionRef(dataConnect, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, buscar: searchDebounced.trim() }),
      {
        onDatos: (nuevo) => {
          setData(nuevo);
          setError("");
          setLoading(false);
          const paginas = Math.max(1, Math.ceil((nuevo.total[0]?._count ?? 0) / PAGE_SIZE));
          if (page > paginas) setPage(paginas);
        },
        onError: () => {
          setError("Se interrumpió la sincronización en tiempo real. Reintentando…");
          setLoading(false);
        },
        respaldo: () => cargar(true),
      },
    );
    const cancelarEtapas = suscribirConsulta(
      () => getEtapasProduccionRef(dataConnect),
      {
        onDatos: (nuevo) => setCatalogo(nuevo.etapaProduccions),
        respaldo: async () => {
          const etapas = await getEtapasProduccion(dataConnect, { fetchPolicy: "SERVER_ONLY" });
          setCatalogo(etapas.data.etapaProduccions);
        },
      },
    );
    return () => {
      cancelarSeguimiento();
      cancelarEtapas();
    };
  }, [cargar, page, permitido, searchDebounced]);
  async function asociar(id: string) {
    if (operacion.current) return;
    operacion.current = true; setBusy(id); setNotice("");
    try {
      await asociarFlujoComandaPendiente(dataConnect, { id });
      setNotice("Flujo asociado correctamente."); refrescarAlertas(); await cargar(true);
    } catch { setError("No se pudo asociar el flujo. Actualiza para comprobar si ya fue asociado."); }
    finally { operacion.current = false; setBusy(null); }
  }
  async function completar(comandaId: string, etapa: EtapaVisible) {
    if (operacion.current) return;
    operacion.current = true; setBusy(comandaId); setError(""); setNotice("");
    try {
      // Al completar la etapa 4 (Planchado) la comanda queda FINALIZADA (lista); la etapa 5 (Entrega) la marca ENTREGADA.
      await completarEtapaComanda(dataConnect, {
        comandaId,
        etapaId: etapa.id,
        orden: etapa.orden,
        estadoComanda: etapa.orden === 5
          ? ComandaEstado.ENTREGADA
          : etapa.orden === 4 ? ComandaEstado.FINALIZADA : ComandaEstado.EN_PROCESO,
      });
      setNotice(`${etapa.nombre} completada correctamente.`); refrescarAlertas(); await cargar(true);
    } catch {
      setError("No se pudo completar la etapa. Actualiza la vista: otra persona pudo haber avanzado esta comanda.");
      await cargar(true);
    } finally { operacion.current = false; setBusy(null); }
  }
  async function guardarEtapa(event: React.FormEvent) {
    event.preventDefault();
    if (!editar || operacion.current) return;
    operacion.current = true; setBusy(editar.id); setNotice("");
    try {
      await configurarEtapaProduccion(dataConnect, { id: editar.id, nombre: editar.nombre.trim(), descripcion: editar.descripcion?.trim() || null, tiempoEstimadoMin: editar.tiempoEstimadoMin ?? null });
      setEditar(null); setNotice("Configuración guardada. Se aplicará a los nuevos flujos."); await cargar(true);
    } catch { setError("No se pudo guardar la etapa. Revisa que el nombre no esté repetido y el tiempo sea positivo."); }
    finally { operacion.current = false; setBusy(null); }
  }
  async function guardarIncidencia(event: React.FormEvent) {
    event.preventDefault();
    if (!incidencia || !puedeReportarIncidencia) return;
    if (operacion.current) return;
    operacion.current = true; setBusy(incidencia.id); setErrorIncidencia("");
    try {
      await registrarIncidenciaComanda(dataConnect, {
        comandaId: incidencia.id,
        motivo: motivoIncidencia,
        descripcion: descripcionIncidencia.trim() || null,
      });
      setIncidencia(null); setDescripcionIncidencia(""); setMotivoIncidencia(MOTIVOS_INCIDENCIA[0]);
      setNotice(`Incidencia registrada correctamente en ${incidencia.numero}.`);
    } catch { setErrorIncidencia("No se pudo registrar la incidencia. Verifica que la comanda siga activa."); }
    finally { operacion.current = false; setBusy(null); }
  }
  async function guardarReasignacion(event: React.FormEvent) {
    event.preventDefault();
    if (!reasignacion || operacion.current || !reasignacion.operarioId) return;
    operacion.current = true; setBusy(reasignacion.comandaId); setError("");
    try {
      await reasignarOperarioEtapa(dataConnect, {
        comandaId: reasignacion.comandaId, etapaId: reasignacion.etapaId,
        operarioId: reasignacion.operarioId, motivo: reasignacion.motivo.trim() || null,
      });
      setReasignacion(null); setNotice("Operario asignado y cambio registrado en el historial."); refrescarAlertas(); await cargar(true);
    } catch { setError("No se pudo reasignar el operario. La etapa pudo haber sido completada."); }
    finally { operacion.current = false; setBusy(null); }
  }
  if (!permitido) return <PaginaHueso variante="lista" etiqueta="Cargando seguimiento…" />;
  const total = data?.total[0]?._count ?? 0;
  const paginas = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return <div className="min-h-screen space-y-6 p-4 text-stone-900 sm:p-6 dark:text-stone-100">
    <EncabezadoSeccion
      antetitulo="Operaciones · Producción en curso"
      titulo="Seguimiento de Producción"
      descripcion={`${total} comandas pendientes, en proceso o listas para entregar`}
      acciones={<>
        {admin && <button onClick={() => setConfiguracion(!configuracion)} aria-expanded={configuracion} className={BOTON_ENCABEZADO_SECUNDARIO}><Settings className="h-4 w-4" />Configurar etapas</button>}
        <button onClick={() => void cargar()} disabled={loading} className={BOTON_ENCABEZADO}><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Actualizar</button>
      </>}
    />
    <AnimatePresence mode="popLayout">
      {error && <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{error}</motion.div>}
      {notice && <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-300">{notice}</motion.div>}
    </AnimatePresence>
    {!loading && catalogo.length !== 5 && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">Falta configurar el catálogo de las cinco etapas de producción. Contacta a administración.</p>}
    {admin && configuracion && <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel space-y-3 rounded-2xl p-5">
      <h2 className="font-bold">Etapas del flujo</h2>
      <p className="text-sm text-stone-500">La secuencia es Recepción, Lavado, Secado, Planchado y Entrega. Puedes ajustar sus nombres, descripciones y tiempos. Las comandas asociadas conservan su configuración.</p>
      <Link href="/intranet/configuracion" className="inline-block text-sm font-bold text-brand-600 dark:text-brand-400">Los límites automáticos se ajustan en Configuración → Límites de etapas.</Link>
      {catalogo.map((etapa) => <div key={etapa.id} className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 p-3 dark:bg-white/5"><span className="text-sm">{etapa.orden}. {etapa.nombre}<span className="ml-2 text-xs text-stone-500">{limiteEtapaMin(etapa.orden, etapa.tiempoEstimadoMin)} min</span></span><button onClick={() => { setError(""); setEditar({ ...etapa, tiempoEstimadoMin: limiteEtapaMin(etapa.orden, etapa.tiempoEstimadoMin) }); }} className="text-sm font-bold text-brand-600 dark:text-brand-400">Editar</button></div>)}
    </motion.section>}
    <label className="relative block max-w-md"><span className="sr-only">Buscar comanda o cliente</span><Search className="absolute left-3 top-3 h-4 w-4 text-stone-400" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Buscar comanda o cliente..." className="w-full rounded-2xl border border-stone-200/70 bg-white/70 py-2.5 pl-9 pr-3 text-sm backdrop-blur-sm transition-colors focus:border-brand-500/40 focus:outline-none dark:border-white/5 dark:bg-white/5" /></label>
    {loading ? <ZonaCarga etiqueta="Cargando producción…"><ListaHueso elementos={4} /></ZonaCarga> : <div className="space-y-3">
      {data?.comandas.map((c, index) => {
        const etapas = normalizarEtapas(c.comandaEtapas_on_comanda);
        const alerta = admin ? alertas.find((a) => a.comandaId === c.id) : null;
        return <motion.article key={c.id} layout="position" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16, delay: Math.min(index * 0.02, 0.1), layout: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } }} className="glass-panel rounded-2xl p-5 transition-colors hover:border-brand-500/30 dark:hover:border-brand-500/20">
          <button onClick={() => setExpanded(expanded === c.id ? null : c.id)} aria-expanded={expanded === c.id} className="flex w-full flex-wrap items-center justify-between gap-3 text-left">
            <span><span className="block font-bold">{c.numeroComanda}</span><span className="text-sm text-stone-500">{c.cliente.nombre} · {(c.comandaDetalles_on_comanda ?? []).reduce((s, d) => s + d.cantidad, 0)} prendas</span></span>
            <span className="flex flex-wrap gap-2">{alerta && <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-600 dark:text-red-300">Retraso · +{formatearDuracion(alerta.excedidoMin)}</span>}<span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-600 dark:text-brand-400">{!etapas.length ? "Sin flujo asociado" : estadoEtapa(etapas)}</span></span>
          </button>
          <AnimatePresence initial={false}>
            {expanded === c.id && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }} className="overflow-hidden">
              <div className="mt-5 space-y-4 border-t border-stone-100 pt-4 dark:border-white/5">
                <p className="text-xs text-stone-500">Ingreso: {new Date(c.fechaRecepcion).toLocaleString("es-CL")}</p>
                {alerta && <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"><strong>{alerta.etapa}: tiempo excedido.</strong> Límite {formatearDuracion(alerta.esperadoMin)}; atraso {formatearDuracion(alerta.excedidoMin)}. Revisa el avance o asigna un operario.</p>}
                <FlujoProduccion etapas={etapas} puedeCompletar={puedeCompletar} completando={busy === c.id} onCompletar={(etapa) => void completar(c.id, etapa)} />
                {admin && etapas.some((etapa) => etapa.estado !== "COMPLETADA") && <button onClick={() => { setError(""); setReasignacion({ comandaId: c.id, numero: c.numeroComanda, etapaId: etapas.find((etapa) => etapa.estado !== "COMPLETADA")?.id ?? "", etapas, operarioId: "", motivo: "" }); }} className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-bold text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300"><UserRoundPen className="h-4 w-4" />Asignar operario</button>}
                {admin && (c.reasignacionOperarios_on_comanda?.length ?? 0) > 0 && <details className="rounded-xl border border-stone-200 p-3 text-xs dark:border-white/10"><summary className="flex cursor-pointer items-center gap-2 font-bold"><History className="h-4 w-4" />Historial de asignaciones ({c.reasignacionOperarios_on_comanda?.length ?? 0})</summary><div className="mt-3 space-y-2">{c.reasignacionOperarios_on_comanda?.map((r) => <p key={r.id} className="text-stone-500"><strong>{r.etapa.nombre}:</strong> {r.operarioAnterior ? `${r.operarioAnterior.nombre} ${r.operarioAnterior.apellido ?? ""}`.trim() : "Sin asignar"} → {`${r.operarioNuevo.nombre} ${r.operarioNuevo.apellido ?? ""}`.trim()} · {new Date(r.fecha).toLocaleString("es-CL")}{r.motivo ? ` · ${r.motivo}` : ""}</p>)}</div></details>}
                {puedeReportarIncidencia && <button onClick={() => { setErrorIncidencia(""); setIncidencia({ id: c.id, numero: c.numeroComanda, cliente: c.cliente.nombre }); }} className="press flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/15"><AlertTriangle className="h-4 w-4" />Reportar incidencia</button>}
                {!etapas.length && c.estado === "PENDIENTE" && puedeAsociar && <button disabled={busy != null || catalogo.length !== 5} onClick={() => void asociar(c.id)} className="press rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-bold text-white shadow-premium hover:shadow-lg disabled:opacity-50">{busy === c.id ? "Asociando..." : "Asociar flujo de producción"}</button>}
                {!etapas.length && c.estado !== "PENDIENTE" && <p className="text-xs text-stone-500">Comanda anterior sin registro de etapas. Su estado se conserva.</p>}
              </div>
            </motion.div>}
          </AnimatePresence>
        </motion.article>;
      })}
      {data && data.comandas.length === 0 && <p className="py-12 text-center text-sm text-stone-500">No hay comandas de producción que coincidan con la búsqueda.</p>}
    </div>}
    <div className="flex items-center justify-between gap-4 text-sm"><span>{total} resultados · Página {page} de {paginas}</span><div className="flex gap-2"><button disabled={loading || page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Anterior</button><button disabled={loading || page >= paginas} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Siguiente</button></div></div>
    <AnimatePresence>
      {incidencia && puedeReportarIncidencia && (
        <ModalIntranet
          key="incidencia"
          onCerrar={() => { setErrorIncidencia(""); setIncidencia(null); }}
          bloqueado={busy != null}
          onSubmit={guardarIncidencia}
          icono={AlertTriangle}
          tono="peligro"
          etiqueta="Incidencia de producción"
          titulo="Reportar problema"
          idTitulo="titulo-incidencia"
          etiquetaCerrar="Cerrar incidencia"
          claseCuerpo="space-y-5"
          pie={<><button type="button" disabled={busy != null} onClick={() => { setErrorIncidencia(""); setIncidencia(null); }} className={BOTON_MODAL_SECUNDARIO}>Cancelar</button><button disabled={busy != null} className={BOTON_MODAL_PRIMARIO}>{busy === incidencia.id && <Loader2 className="h-4 w-4 animate-spin" />}Registrar incidencia</button></>}
        >
        {errorIncidencia && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{errorIncidencia}</p>}
        <div className="grid gap-3 rounded-2xl bg-stone-50 p-4 text-sm sm:grid-cols-2 dark:bg-white/5"><div><p className="text-xs text-stone-400">Comanda</p><p className="font-bold text-brand-600 dark:text-brand-400">{incidencia.numero}</p></div><div><p className="text-xs text-stone-400">Cliente</p><p className="font-semibold">{incidencia.cliente}</p></div></div>
        <div className="space-y-2 text-sm font-semibold"><p>Motivo <span className="text-red-500">*</span></p><GlassSelect ariaLabel="Motivo" value={motivoIncidencia} onChange={(valor) => setMotivoIncidencia(valor as MotivoIncidencia)} options={MOTIVOS_INCIDENCIA.map((motivo) => ({ value: motivo, label: motivo }))} /></div>
        <label className="block text-sm font-semibold">Descripción <span className="font-normal text-stone-400">(opcional)</span><textarea value={descripcionIncidencia} onChange={(event) => setDescripcionIncidencia(event.target.value)} maxLength={300} rows={4} placeholder="Describe qué ocurrió, cuántas prendas afecta o qué acción realizaste..." className="mt-2 w-full resize-none rounded-xl border border-stone-200 bg-white px-3 py-3 text-sm focus:border-brand-500/50 focus:outline-none dark:border-white/10 dark:bg-stone-950" /><span className="mt-1 block text-right text-[10px] text-stone-400">{descripcionIncidencia.length}/300</span></label>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">La incidencia quedará abierta para seguimiento de administración o recepción.</div>
        </ModalIntranet>
      )}
      {editar && admin && (
        <ModalIntranet
          key="etapa"
          onCerrar={() => setEditar(null)}
          bloqueado={busy != null}
          onSubmit={guardarEtapa}
          icono={Settings}
          etiqueta="Configuración de catálogo"
          titulo={`Configurar etapa ${editar.orden}`}
          idTitulo="titulo-etapa"
          etiquetaCerrar="Cerrar configuración"
          claseCuerpo="space-y-5"
          pie={<><button type="button" disabled={busy != null} onClick={() => setEditar(null)} className={BOTON_MODAL_SECUNDARIO}>Cancelar</button><button disabled={busy != null || !editar.nombre.trim()} className={BOTON_MODAL_PRIMARIO}>{busy === editar.id && <Loader2 className="h-4 w-4 animate-spin" />}{busy === editar.id ? "Guardando..." : "Guardar configuración"}</button></>}
        >
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <label className="block text-sm">Nombre<input required maxLength={40} value={editar.nombre} onChange={(e) => setEditar({ ...editar, nombre: e.target.value })} className={inputStyle} /></label>
        <label className="block text-sm">Descripción<textarea maxLength={200} value={editar.descripcion ?? ""} onChange={(e) => setEditar({ ...editar, descripcion: e.target.value })} className={inputStyle} /></label>
        <label className="block text-sm">Tiempo esperado (minutos)<input required type="number" min={1} max={43200} step={1} value={editar.tiempoEstimadoMin ?? ""} onChange={(e) => setEditar({ ...editar, tiempoEstimadoMin: e.target.value === "" ? null : Number(e.target.value) })} className={inputStyle} /></label>
        <div className="rounded-xl border border-stone-200/70 bg-stone-50/70 p-3.5 text-xs text-stone-500 dark:border-white/5 dark:bg-white/5">Los cambios se aplicarán a las nuevas comandas que inicien su flujo.</div>
        </ModalIntranet>
      )}
      {reasignacion && admin && <AsignarOperarioModal key="reasignacion" valor={reasignacion} operarios={data?.operarios ?? []} guardando={busy != null} error={error} onChange={setReasignacion} onSubmit={guardarReasignacion} onCerrar={() => !busy && setReasignacion(null)} />}
    </AnimatePresence>
  </div>;
}
