"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, Eye, Search, ShieldAlert } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useRoleGuard } from "@/components/intranet/useRoleGuard";
import { ListaHueso, PaginaHueso, ZonaCarga } from "@/components/intranet/Skeleton";
import EncabezadoSeccion from "@/components/intranet/EncabezadoSeccion";
import ModalIntranet from "@/components/intranet/ModalIntranet";
import GlassSelect from "@/components/ui/GlassSelect";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";
import { actualizarEstadoIncidencia, getIncidencias, getIncidenciasRef, IncidenciaEstado, type GetIncidenciasData } from "@/src/dataconnect-generated";

type Incidencia = GetIncidenciasData["incidenciaComandas"][number];

const ESTADO_LABEL: Record<IncidenciaEstado, string> = {
  ABIERTA: "Abierta",
  EN_REVISION: "En revisión",
  RESUELTA: "Resuelta",
};

const ESTADO_STYLE: Record<IncidenciaEstado, string> = {
  ABIERTA: "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300",
  EN_REVISION: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300",
  RESUELTA: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300",
};

function EstadoBadge({ estado }: { estado: IncidenciaEstado }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold ${ESTADO_STYLE[estado]}`}>{ESTADO_LABEL[estado]}</span>;
}

/**
 * Gestión y seguimiento de incidencias de comandas (`/intranet/incidencias`).
 * Accesible para `admin` y `recepcionista`. Consolida los problemas reportados desde
 * producción o entrega, permite filtrar por estado/texto y actualizar el seguimiento
 * (`ABIERTA` → `EN_REVISION` → `RESUELTA`) con actualización periódica cada 10 segundos.
 */
export default function IncidenciasPage() {
  const permitido = useRoleGuard(["admin", "recepcionista"]);
  const [incidencias, setIncidencias] = useState<Incidencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errorModal, setErrorModal] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<IncidenciaEstado | "TODAS">("TODAS");
  const [seleccionada, setSeleccionada] = useState<Incidencia | null>(null);
  // Control de secuencia para descartar respuestas de polling anteriores a una mutación.
  const consultaRef = useRef(0);

  const cargar = useCallback(async (silencioso = false) => {
    if (!permitido) return;
    const consulta = ++consultaRef.current;
    if (!silencioso) setLoading(true);
    try {
      const result = await getIncidencias(dataConnect, { fetchPolicy: "SERVER_ONLY" });
      if (consulta !== consultaRef.current) return;
      const lista = result.data?.incidenciaComandas ?? [];
      setIncidencias(lista);
      setSeleccionada((prev) => (prev ? (lista.find((item) => item.id === prev.id) ?? prev) : null));
      setError("");
    } catch {
      if (consulta === consultaRef.current && !silencioso) setError("No se pudieron cargar las incidencias.");
    } finally {
      if (consulta === consultaRef.current && !silencioso) setLoading(false);
    }
  }, [permitido]);

  useEffect(() => {
    if (!permitido) return;
    return suscribirConsulta(
      () => getIncidenciasRef(dataConnect),
      {
        onDatos: (data) => {
          const lista = data.incidenciaComandas ?? [];
          setIncidencias(lista);
          setSeleccionada((prev) => (prev ? (lista.find((item) => item.id === prev.id) ?? prev) : null));
          setError("");
          setLoading(false);
        },
        onError: () => {
          setError("Se interrumpió la sincronización en tiempo real. Reintentando…");
          setLoading(false);
        },
        respaldo: () => cargar(true),
      },
    );
  }, [cargar, permitido]);

  const visibles = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es-CL");
    return incidencias.filter((item) => (estado === "TODAS" || item.estado === estado)
      && (!termino || `${item.id} ${item.comanda?.numeroComanda ?? ""} ${item.comanda?.cliente?.nombre ?? ""} ${item.motivo}`.toLocaleLowerCase("es-CL").includes(termino)));
  }, [busqueda, estado, incidencias]);

  const cambiarEstado = async (nuevoEstado: IncidenciaEstado) => {
    if (!seleccionada || saving) return;
    ++consultaRef.current;
    setSaving(true);
    setErrorModal("");
    try {
      await actualizarEstadoIncidencia(dataConnect, { id: seleccionada.id, estado: nuevoEstado });
      setSeleccionada({ ...seleccionada, estado: nuevoEstado });
      await cargar(true);
    } catch {
      setErrorModal("No se pudo actualizar la incidencia.");
    } finally { setSaving(false); }
  };

  if (!permitido) return <PaginaHueso variante="lista" indicadores={3} etiqueta="Cargando incidencias…" />;

  const abiertas = incidencias.filter((item) => item.estado === "ABIERTA").length;
  const revision = incidencias.filter((item) => item.estado === "EN_REVISION").length;
  const resueltas = incidencias.filter((item) => item.estado === "RESUELTA").length;

  return <div className="min-h-screen space-y-6 p-4 text-stone-900 sm:p-6 dark:text-stone-100">
    <EncabezadoSeccion
      antetitulo="Control de producción"
      titulo="Incidencias de comandas"
      descripcion="Problemas reportados por operarios durante el proceso productivo."
      acciones={<span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">Conectado a producción</span>}
    />

    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { label: "Total registradas", value: incidencias.length, icon: ShieldAlert, tone: "text-brand-600 bg-brand-500/10" },
        { label: "Abiertas", value: abiertas, icon: AlertTriangle, tone: "text-red-600 bg-red-500/10" },
        { label: "En revisión", value: revision, icon: Clock3, tone: "text-amber-600 bg-amber-500/10" },
        { label: "Resueltas", value: resueltas, icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-500/10" },
      ].map((item, index) => <motion.article key={item.label} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16, delay: Math.min(index * 0.02, 0.08) }} className="glass-panel rounded-2xl p-4">
        <div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-stone-500">{item.label}</p><p className="mt-1 font-display text-2xl font-extrabold">{item.value}</p></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${item.tone}`}><item.icon className="h-5 w-5" /></span></div>
      </motion.article>)}
    </section>

    <section className="glass-panel overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 border-b border-stone-200/70 p-4 sm:flex-row dark:border-white/5">
        <label className="relative flex-1"><span className="sr-only">Buscar incidencia</span><Search className="absolute left-3 top-3 h-4 w-4 text-stone-400" /><input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por comanda, cliente o motivo..." className="w-full rounded-xl border border-stone-200 bg-white/70 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500/50 focus:outline-none dark:border-white/10 dark:bg-white/5" /></label>
        <div className="sm:w-56"><GlassSelect ariaLabel="Estado" value={estado} onChange={(valor) => setEstado(valor as IncidenciaEstado | "TODAS")} options={[
          { value: "TODAS", label: "Todos los estados" }, { value: "ABIERTA", label: "Abiertas" }, { value: "EN_REVISION", label: "En revisión" }, { value: "RESUELTA", label: "Resueltas" },
        ]} /></div>
      </div>

      <div className="hidden grid-cols-[0.65fr_1fr_1.4fr_1fr_0.8fr_44px] gap-4 border-b border-stone-200/70 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-stone-400 lg:grid dark:border-white/5">
        <span>Incidencia</span><span>Comanda</span><span>Cliente / motivo</span><span>Registrada</span><span>Estado</span><span />
      </div>
      <div className="divide-y divide-stone-200/70 dark:divide-white/5">
        {loading ? <ZonaCarga etiqueta="Cargando incidencias…"><ListaHueso elementos={4} /></ZonaCarga> : visibles.map((item, index) => <motion.article key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.14, delay: Math.min(index * 0.015, 0.1) }} className="grid gap-3 p-4 transition-colors duration-150 hover:bg-brand-50/40 lg:grid-cols-[0.65fr_1fr_1.4fr_1fr_0.8fr_44px] lg:items-center lg:gap-4 lg:px-5 dark:hover:bg-brand-500/5">
          <div><span className="text-[10px] font-bold uppercase text-stone-400 lg:hidden">Incidencia</span><p className="font-bold">INC-{item.id.slice(0, 8)}</p></div>
          <div><span className="text-[10px] font-bold uppercase text-stone-400 lg:hidden">Comanda</span><p className="font-semibold text-brand-600 dark:text-brand-400">{item.comanda?.numeroComanda}</p></div>
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{item.comanda?.cliente?.nombre}</p><p className="truncate text-xs text-stone-500">{item.motivo}</p></div>
          <div><p className="text-xs font-semibold">{new Date(item.fecha).toLocaleDateString("es-CL")}</p><p className="text-xs text-stone-500">{new Date(item.fecha).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })} · {[item.reportadaPor?.nombre, item.reportadaPor?.apellido].filter(Boolean).join(" ")}</p></div>
          <div><EstadoBadge estado={item.estado} /></div>
          <button onClick={() => { setErrorModal(""); setSeleccionada(item); }} aria-label={`Ver ${item.id}`} className="grid h-9 w-9 place-items-center rounded-xl bg-stone-100 text-stone-500 transition-colors hover:bg-brand-500 hover:text-white dark:bg-white/5"><Eye className="h-4 w-4" /></button>
        </motion.article>)}
        {!visibles.length && <div className="p-12 text-center"><ShieldAlert className="mx-auto mb-3 h-8 w-8 text-stone-300" /><p className="text-sm font-semibold">No hay incidencias que coincidan con el filtro.</p></div>}
      </div>
    </section>

    <AnimatePresence>
      {seleccionada && <ModalIntranet
        onCerrar={() => { setErrorModal(""); setSeleccionada(null); }}
        bloqueado={saving}
        etiqueta={`INC-${seleccionada.id.slice(0, 8)} · ${seleccionada.comanda?.numeroComanda ?? ""}`}
        titulo={seleccionada.motivo}
        idTitulo="incidencia-titulo"
        etiquetaCerrar="Cerrar detalle"
        icono={ShieldAlert}
        tono="aviso"
      >
          {errorModal && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">{errorModal}</p>}
          <div className="grid gap-3 rounded-2xl bg-stone-50 p-4 text-sm sm:grid-cols-2 dark:bg-white/5"><div><p className="text-xs text-stone-400">Cliente</p><p className="font-semibold">{seleccionada.comanda?.cliente?.nombre}</p></div><div><p className="text-xs text-stone-400">Reportada por</p><p className="font-semibold">{[seleccionada.reportadaPor?.nombre, seleccionada.reportadaPor?.apellido].filter(Boolean).join(" ")}</p></div></div>
          <div className="mt-4"><p className="text-xs font-bold uppercase tracking-wider text-stone-400">Descripción</p><p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">{seleccionada.descripcion || "Sin descripción adicional."}</p></div>
          <div className="mt-6"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-400">Actualizar seguimiento</p><div className="grid gap-2 sm:grid-cols-3">{Object.values(IncidenciaEstado).map((opcion) => <button key={opcion} disabled={saving} onClick={() => void cambiarEstado(opcion)} className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-bold transition-all disabled:opacity-50 ${seleccionada.estado === opcion ? ESTADO_STYLE[opcion] : "border-stone-200 text-stone-500 hover:border-brand-300 dark:border-white/10"}`}>{ESTADO_LABEL[opcion]}</button>)}</div></div>
      </ModalIntranet>}
    </AnimatePresence>
  </div>;
}
