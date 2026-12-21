"use client";
import { generarNumeroComanda } from "@/lib/seguimiento/numero";

import { limitesFechasConsulta } from "@/lib/reportes/fechas";

import { registrarError } from "@/lib/registro-seguro";

import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Ban,
  Trash2,
  Loader2,
  Check,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  CalendarClock,
} from "lucide-react";
import { useRoleGuard } from "@/components/intranet/useRoleGuard";
import { PaginaHueso } from "@/components/intranet/Skeleton";
import { CampoEntregaEstimada, ChipEntregaEstimada, ModalEntregaEstimada } from "@/components/intranet/EntregaEstimada";
import { isoAValorLocal, validarEntregaEstimada, valorLocalAIso } from "@/lib/comandas/entrega-estimada";
import { useUsuarioActualContext } from "@/components/intranet/AuthGuard";
import ComandaDetalle from "@/components/intranet/ComandaDetalle";
import ConsumoEstimado from "@/components/intranet/ia/ConsumoEstimado";
import { leerPesoKg, repartirPeso, type ModeloComanda, type PesoPrenda } from "@/lib/ia/comanda";
import GlassSelect from "@/components/ui/GlassSelect";
import EncabezadoSeccion, { BOTON_ENCABEZADO, entradaBloque } from "@/components/intranet/EncabezadoSeccion";
import ModalIntranet, { BOTON_MODAL_EXITO, BOTON_MODAL_PELIGRO, BOTON_MODAL_PRIMARIO, BOTON_MODAL_SECUNDARIO } from "@/components/intranet/ModalIntranet";
import {
  PRENDA_POR_KILO, leerPrecioKg, normalizarPrendaNueva, opcionesPrendas, subtotalesPorKg, totalPorKg, type ModalidadCobro,
} from "@/lib/comandas/cobro";
import {
  estadoConfig,
  type EstadoComanda,
  type PrendaLinea,
  type Comanda as MockComanda,
} from "@/lib/mock/comandas";
import { normalizarEtapas, type EtapaVisible } from "@/lib/produccion/modelo";
import { guardarComandaConFlujo, editarComandaConDetalles, fijarEntregaEstimada, type CrearComandaConFlujoVariables } from "@/lib/produccion/guardar";
import { getMiComandaGuardada } from "@/src/dataconnect-generated";
import ConfirmacionCuentaCliente, { OpcionCuentaCliente } from "@/components/intranet/ConfirmacionCuentaCliente";
import { avisoClienteConCuenta, registrarClienteConCuenta, registrarFichaCliente } from "@/lib/clientes/cuenta";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";
import { formatRut, isValidRut } from "@/lib/validators";
import { normalizarTelefono, validarTelefono } from "@/lib/telefonos";
import TelefonoInput from "@/components/ui/TelefonoInput";
import { executeQuery, queryRef } from "firebase/data-connect";
import { 
  TipoCliente, 
  ComandaEstado,
  UnidadCobro,
  getCatalogosComanda,
  getCatalogosComandaRef,
  getComandasPaginadasRef,
  getComandaDetalle,
  getModeloComandaIa,
  getFactoresPrendaIa,
  anularComanda,
  entregarComanda,
  crearTipoPrenda,
  crearTipoServicio,
  type GetComandasPaginadasData,
  type GetComandasPaginadasVariables,
  type GetCatalogosComandaData
} from "@/src/dataconnect-generated";

const clp = (n: number) => `$${n.toLocaleString("es-CL")}`;
const ESTADOS: EstadoComanda[] = ["Pendiente", "En proceso", "Listo", "Entregado", "Anulado"];
const TABS: ("Todas" | EstadoComanda)[] = ["Todas", ...ESTADOS];
const ESTADO_DB: Record<EstadoComanda, ComandaEstado> = {
  Pendiente: ComandaEstado.PENDIENTE,
  "En proceso": ComandaEstado.EN_PROCESO,
  Listo: ComandaEstado.FINALIZADA,
  Entregado: ComandaEstado.ENTREGADA,
  Anulado: ComandaEstado.ANULADA,
};
const PAGE_SIZE = 8;
const PRENDAS_FORMULARIO = [
  "CHAQUETA",
  "GEÓLOGO",
  "GORRO/CAPUCHÓN",
  "CAMISA",
  "PANTALÓN",
  "POLERA",
  "TOALLA",
  "CALCETA",
  "BOLSO",
  "BOXER",
  "POLERÓN",
  "PIJAMA",
] as const;
const PRENDAS_HOTEL = [
  "TOALLA BAÑO", "TOALLA MANO", "TOALLA PISO", "TOALLA FACIAL",
  "SÁBANAS KING / MATRIMONIO", "FUNDAS KING",
  "SÁBANAS 1 1/2 PLAZA / TWIN / SOLTERO", "FUNDAS 1 1/2 PLAZA / QUEEN",
  "FUNDAS CON CIERRE", "DUVET KING / MATRIMONIO",
  "DUVET 1 1/2 PLAZA / SOLTERO", "ALMOHADA", "CORTINA", "VISILLO",
  "PLUMÓN / COBERTOR", "FRAZADAS", "CUBRE COLCHÓN", "MANTEL", "CARPETA",
  "FUNDA SILLA", "FUNDA MESA", "SERVILLETA", "AVIÓN",
] as const;

const normalizarCatalogo = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("es-CL");

/**
 * Reparte el peso escrito en el formulario entre las prendas de la comanda
 * (proporcional a la cantidad, igual que al guardar) para que la estimación de
 * insumos pondere cada kg según su tipo de prenda (IA01).
 */
function pesosPorPrenda(
  lineas: { tipoPrenda: string; cantidad: number }[],
  pesoTexto: string,
  catalogo: { id: string; nombre: string }[],
): PesoPrenda[] | undefined {
  const kg = leerPesoKg(pesoTexto);
  const conPrenda = lineas.filter((l) => l.tipoPrenda.trim());
  if (kg === null || !conPrenda.length) return undefined;
  const ids = new Map(catalogo.map((p) => [normalizarCatalogo(p.nombre), p.id]));
  const pesos = repartirPeso(kg, conPrenda.map((l) => l.cantidad));
  return conPrenda.map((l, i) => ({ prendaId: ids.get(normalizarCatalogo(l.tipoPrenda)) ?? null, nombre: l.tipoPrenda.trim(), kg: pesos[i] }));
}

/**
 * Indica si el catálogo en memoria ya contiene todas las prendas y servicios
 * que usa la comanda. Si falta alguno, el guardado relee el catálogo antes de
 * crearlo; en caso contrario se evita esa consulta (NFR02).
 */
function catalogoCubre(
  catalogo: Pick<GetCatalogosComandaData, "tipoPrendas" | "tipoServicios"> | null,
  requeridos: { tipo: "prenda" | "servicio"; clave: string }[],
) {
  if (!catalogo) return false;
  const prendas = new Set(catalogo.tipoPrendas.map((p) => normalizarCatalogo(p.nombre)));
  const servicios = new Set(catalogo.tipoServicios.map((s) => normalizarCatalogo(s.nombre)));
  return requeridos.every((r) => (r.tipo === "prenda" ? prendas : servicios).has(r.clave));
}



// Extrae la cantidad recibida y la observación desde el formato estructurado usado por clientes tipo HOTEL.
const leerDetalleHotel = (value?: string | null) => {
  const match = value?.match(/^Entregado: \d+ · Recibido: (\d+) · Pendiente: \d+(?: · (.*))?$/);
  return { recibido: match ? Number(match[1]) : 0, observacion: match?.[2] || value || "" };
};


const prendasTotales = (c: Comanda) => c.detalle.reduce((s, d) => s + d.cantidad, 0);
const valorTotal = (c: Comanda) => c.valorTotal;

/** Modelo de vista de una comanda mapeado desde Data Connect para la interfaz de recepción. */
export interface Comanda {
  id: string; // numeroComanda público, ej. "ELCOBRE-14r3"
  dbId: string; // UUID interno; nunca se muestra al usuario
  codigoQr: string;
  actualizadoEn: string;
  cliente: string;
  empresa?: string;
  proyecto?: string;
  tipoCliente: TipoCliente;
  telefono: string;
  email: string;
  direccion?: string;
  servicio: string;
  detalle: PrendaLinea[];
  valorTotal: number;
  modalidadCobro: ModalidadCobro;
  /** Precio por kg aplicado cuando la comanda se cobra por peso. */
  precioKg?: number;
  fechaRecepcion: string;
  fechaRecepcionIso: string;
  fechaEntregaEstimada?: string;
  /** Instante ISO de la entrega estimada, para editarla y calcular atrasos. */
  fechaEntregaEstimadaIso?: string;
  etapaActual: number | null;
  etapas: EtapaVisible[];
  estado: EstadoComanda;
  operario?: string;
  recepcionista?: string;
  observaciones?: string;
  horasEnEtapa?: number;
  motivoAnulacion?: string;
}

type FormLinea = PrendaLinea & { detalle: string; recibido: number };

function presentarComanda(c: GetComandasPaginadasData["comandas"][number]): Comanda {
  return {
    id: c.numeroComanda, dbId: c.id, codigoQr: c.codigoQr, actualizadoEn: c.actualizadoEn,
    cliente: c.cliente.nombre, empresa: c.empresa || undefined, proyecto: c.proyecto || undefined,
    tipoCliente: c.cliente.tipoCliente as TipoCliente,
    telefono: c.cliente.telefono || "", email: c.cliente.email || "", direccion: c.cliente.direccion || "",
    servicio: c.comandaDetalles_on_comanda[0]?.tipoServicio.nombre || "Lavado",
    detalle: c.comandaDetalles_on_comanda.map((d) => ({
      tipoPrenda: [...PRENDAS_FORMULARIO, ...PRENDAS_HOTEL].find(
        (nombre) => normalizarCatalogo(nombre) === normalizarCatalogo(d.tipoPrenda.nombre),
      ) || d.tipoPrenda.nombre,
      servicio: d.tipoServicio.nombre, cantidad: d.cantidad, precioUnitario: d.precioUnitario, detalle: d.detalle || "", pesoKg: d.pesoKg,
      subtotal: d.subtotal,
    })),
    valorTotal: c.valorTotal,
    modalidadCobro: c.modalidadCobro === UnidadCobro.KILO ? "KILO" : "PRENDA",
    precioKg: c.precioKg ?? undefined,
    fechaRecepcion: new Date(c.fechaRecepcion).toLocaleDateString("es-CL", { timeZone: "America/Santiago" }),
    fechaRecepcionIso: new Date(c.fechaRecepcion).toISOString().slice(0, 10),
    fechaEntregaEstimada: c.fechaEntregaEstimada ? new Date(c.fechaEntregaEstimada).toLocaleString("es-CL", { timeZone: "America/Santiago", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : undefined,
    fechaEntregaEstimadaIso: c.fechaEntregaEstimada || undefined,
    etapaActual: null, etapas: normalizarEtapas(c.comandaEtapas_on_comanda),
    estado: (c.estado === ComandaEstado.PENDIENTE ? "Pendiente" :
      c.estado === ComandaEstado.EN_PROCESO ? "En proceso" : c.estado === ComandaEstado.FINALIZADA ? "Listo" :
      c.estado === ComandaEstado.ENTREGADA ? "Entregado" : "Anulado") as EstadoComanda,
    motivoAnulacion: c.motivoAnulacion || undefined, observaciones: c.observaciones || undefined,
  };
}
type FormState = {
  clienteId: string;
  cliente: string;
  rut: string;
  empresa: string;
  proyecto: string;
  tipoCliente: TipoCliente;
  telefono: string;
  email: string;
  direccion: string;
  servicio: string;
  /** Peso total de la comanda en kg, tal como se escribe ("12,5"). */
  pesoKg: string;
  modalidad: ModalidadCobro;
  /** Precio por kg tal como se escribe; solo se usa en la modalidad KILO. */
  precioKg: string;
  detalle: FormLinea[];
  observaciones: string;
  /** Valor de `datetime-local`; vacío = sin entrega estimada. */
  entregaEstimada: string;
};

const emptyForm: FormState = {
  clienteId: "",
  cliente: "",
  rut: "",
  empresa: "",
  proyecto: "",
  tipoCliente: TipoCliente.PARTICULAR,
  telefono: "",
  email: "",
  direccion: "",
  servicio: "",
  pesoKg: "",
  modalidad: "PRENDA",
  precioKg: "",
  detalle: [{ tipoPrenda: "", servicio: "Lavado", cantidad: 1, precioUnitario: 1000, detalle: "", recibido: 0 }],
  observaciones: "",
  entregaEstimada: "",
};

/**
 * Módulo de recepción y gestión de comandas (`/intranet/comandas`).
 * Accesible para `admin` y `recepcionista`. Permite listar con filtros combinados y paginación
 * en servidor, crear/editar comandas (cobro por prenda o por kg, creación de cliente al vuelo
 * y estimación de insumos con IA), emitir comprobante QR, anular y marcar entregas.
 */
export default function ComandasPage() {
  const permitido = useRoleGuard(["admin", "recepcionista"]);
  const esAdmin = useUsuarioActualContext()?.rol.nombre === "admin";
  // Tasas y stock para estimar el consumo de la comanda que se registra.
  const [modeloIa, setModeloIa] = useState<ModeloComanda | null>(null);
  const [errorModeloIa, setErrorModeloIa] = useState(false);
  const cargarModeloIa = useCallback(async () => {
    setErrorModeloIa(false);
    try {
      // IA01: los factores por prenda son opcionales; si fallan se estima como prenda promedio.
      const [modelo, factores] = await Promise.all([
        getModeloComandaIa(dataConnect, { fetchPolicy: "SERVER_ONLY" }),
        getFactoresPrendaIa(dataConnect, { fetchPolicy: "SERVER_ONLY" }).catch((error) => {
          registrarError("No se pudieron cargar los factores por prenda", error);
          return null;
        }),
      ]);
      setModeloIa({ ...modelo.data, tipoPrendas: factores?.data.tipoPrendas ?? null });
    } catch (error) {
      registrarError("No se pudo cargar la estimación de insumos", error);
      setErrorModeloIa(true);
    }
  }, []);

  const [estadosSeleccionados, setEstadosSeleccionados] = useState<EstadoComanda[]>([]);
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [data, setData] = useState<GetComandasPaginadasData | null>(null);
  const [catData, setCatData] = useState<GetCatalogosComandaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const cargadoInicial = useRef(false);
  const solicitudActual = useRef(0);
  // Idempotencia en creación: conserva UUID y número generados y el último payload enviado
  // para verificar en servidor si el INSERT ya se concretó antes de reintentar tras un fallo de red.
  const creacion = useRef<{ id: string; numero: string } | null>(null);
  const guardando = useRef(false);
  const envioPendiente = useRef<CrearComandaConFlujoVariables | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchDebounced(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const variablesComandas = useMemo<GetComandasPaginadasVariables>(
    () => ({
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
      estados: estadosSeleccionados.length ? estadosSeleccionados.map((estado) => ESTADO_DB[estado]) : undefined,
      cliente: searchDebounced.trim() || undefined,
      ...limitesFechasConsulta(fechaDesde, fechaHasta),
    }),
    [estadosSeleccionados, fechaDesde, fechaHasta, page, searchDebounced],
  );

  const fetchData = useCallback(async (silencioso = false) => {
    const solicitud = ++solicitudActual.current;
    try {
      if (!silencioso) {
        if (!cargadoInicial.current) setLoading(true);
        else setRefrescando(true);
      }
      const [resComandas, resCatalogos] = await Promise.all([
        executeQuery(
          queryRef<GetComandasPaginadasData, GetComandasPaginadasVariables>(
            dataConnect,
            "GetComandasPaginadas",
            variablesComandas,
          ),
          { fetchPolicy: "SERVER_ONLY" },
        ),
        getCatalogosComanda(dataConnect, { fetchPolicy: "SERVER_ONLY" }),
      ]);
      if (solicitud === solicitudActual.current) {
        setData(resComandas.data);
        setCatData(resCatalogos.data);
        cargadoInicial.current = true;
      }
    } catch (error) {
      registrarError("Error fetching data:", error);
    } finally {
      if (solicitud === solicitudActual.current) {
        setLoading(false);
        setRefrescando(false);
      }
    }
  }, [variablesComandas]);

  useEffect(() => {
    if (!permitido) return;
    if (cargadoInicial.current) setRefrescando(true);
    const cancelarComandas = suscribirConsulta(
      () => getComandasPaginadasRef(dataConnect, variablesComandas),
      {
        onDatos: (nuevo) => {
          setData(nuevo);
          cargadoInicial.current = true;
          setLoading(false);
          setRefrescando(false);
        },
        onError: (error) => {
          registrarError("Se interrumpió el tiempo real de comandas:", error);
        },
        respaldo: () => fetchData(true),
      },
    );
    return cancelarComandas;
  }, [fetchData, permitido, variablesComandas]);

  useEffect(() => {
    if (!permitido) return;
    return suscribirConsulta(
      () => getCatalogosComandaRef(dataConnect),
      {
        onDatos: (nuevo) => setCatData(nuevo),
        onError: (error) => registrarError("Se interrumpió el tiempo real de catálogos:", error),
        respaldo: async () => {
          const res = await getCatalogosComanda(dataConnect, { fetchPolicy: "SERVER_ONLY" });
          setCatData(res.data);
        },
      },
    );
  }, [permitido]);

  const refetch = fetchData;

  const comandas = useMemo(() => (data?.comandas ?? []).map(presentarComanda), [data]);

  const [detalle, setDetalle] = useState<Comanda | null>(null);
  const [form, setForm] = useState<{ mode: "crear" } | { mode: "editar"; id: string; version: string; entregaOriginal: string } | null>(null);
  const [planificar, setPlanificar] = useState<Comanda | null>(null);
  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [anular, setAnular] = useState<Comanda | null>(null);
  const [motivo, setMotivo] = useState("");
  const [nuevoCliente, setNuevoCliente] = useState(false);
  const [clienteInformado, setClienteInformado] = useState(false);
  // Cliente nuevo con cuenta en la plataforma: exige correo y la confirmación final.
  const [registrarCuenta, setRegistrarCuenta] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [anularError, setAnularError] = useState<string | null>(null);
  const [entregar, setEntregar] = useState<Comanda | null>(null);
  const [entregarLoading, setEntregarLoading] = useState(false);

  const filtered = comandas;
  const totalResultados = data?.total[0]?._count ?? comandas.length;
  const totalPages = Math.max(1, Math.ceil(totalResultados / PAGE_SIZE));
  const pageItems = filtered;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const stateCounts: Record<EstadoComanda, number> = {
    Pendiente: data?.pendientes[0]?._count ?? 0,
    "En proceso": data?.enProceso[0]?._count ?? 0,
    Listo: data?.finalizadas[0]?._count ?? 0,
    Entregado: data?.entregadas[0]?._count ?? 0,
    Anulado: data?.anuladas[0]?._count ?? 0,
  };
  const totalGlobal = Object.values(stateCounts).reduce((sum, count) => sum + count, 0);
  const tabCount = (tab: (typeof TABS)[number]) => tab === "Todas" ? totalGlobal : stateCounts[tab];
  const alternarEstado = (estado: EstadoComanda) => {
    setEstadosSeleccionados((actuales) => actuales.includes(estado)
      ? actuales.filter((actual) => actual !== estado)
      : [...actuales, estado]);
    setPage(1);
  };

  const totalFiltrado = filtered.reduce((s, c) => s + valorTotal(c), 0);

  if (!permitido || loading) {
    return <PaginaHueso indicadores={5} etiqueta="Cargando comandas…" />;
  }

  const openCrear = () => {
    const servicio = catData?.tipoServicios[0];
    const cliente = catData?.clientes[0];
    const prendas = cliente?.tipoCliente === TipoCliente.HOTEL ? PRENDAS_HOTEL : PRENDAS_FORMULARIO;
    setFormError(null);
    setFormData({
      ...emptyForm,
      clienteId: cliente?.id || "",
      cliente: cliente?.nombre || "",
      rut: cliente?.rut || "",
      tipoCliente: cliente?.tipoCliente || TipoCliente.PARTICULAR,
      servicio: servicio?.nombre || "",
      precioKg: servicio?.precioKg ? String(servicio.precioKg) : "",
      detalle: [{
        tipoPrenda: prendas[0],
        servicio: servicio?.nombre || "",
        cantidad: 1,
        precioUnitario: servicio?.precioBase || 0,
        detalle: "",
        recibido: 0,
      }],
    });
    setNuevoCliente((catData?.clientes.length ?? 0) === 0);
    setRegistrarCuenta(false);
    setClienteInformado(false);
    void cargarModeloIa();
    creacion.current = { id: crypto.randomUUID(), numero: generarNumeroComanda() };
    envioPendiente.current = null;
    setForm({ mode: "crear" });
  };
  const openEditar = (c: Comanda) => {
    const fichaCliente = catData?.clientes.find((cliente) => cliente.nombre === c.cliente);
    setFormError(null);
    setDetalle(null);
    setNuevoCliente(false);
    setFormData({
      cliente: c.cliente,
      rut: fichaCliente?.rut || "",
      empresa: c.empresa || "",
      proyecto: c.proyecto || "",
      tipoCliente: c.tipoCliente,
      telefono: c.telefono,
      email: c.email,
      direccion: c.direccion ?? "",
      clienteId: fichaCliente?.id || "",
      servicio: c.servicio,
      pesoKg: (() => {
        const total = Math.round(c.detalle.reduce((s, d) => s + (d.pesoKg ?? 0), 0) * 100) / 100;
        return total > 0 ? String(total).replace(".", ",") : "";
      })(),
      modalidad: c.modalidadCobro,
      precioKg: c.precioKg
        ? String(c.precioKg)
        : String(catData?.tipoServicios.find((s) => s.nombre === c.servicio)?.precioKg || ""),
      detalle: c.detalle.map((d) => {
        const hotel = leerDetalleHotel(d.detalle);
        return { ...d, detalle: c.tipoCliente === TipoCliente.HOTEL ? hotel.observacion : d.detalle || "", recibido: Math.min(d.cantidad, hotel.recibido) };
      }),
      observaciones: c.observaciones || "",
      entregaEstimada: isoAValorLocal(c.fechaEntregaEstimadaIso),
    });
    void cargarModeloIa();
    // Se captura `actualizadoEn` como versión para control de concurrencia optimista al editar.
    setForm({ mode: "editar", id: c.dbId, version: c.actualizadoEn, entregaOriginal: isoAValorLocal(c.fechaEntregaEstimadaIso) });
  };

  const guardar = async () => {
    if (guardando.current) return;
    setFormError(null);
    const porKg = formData.modalidad === "KILO";
    let detalleLimpio = formData.detalle.filter((d) => d.tipoPrenda.trim());
    if (!formData.cliente.trim() || (!porKg && detalleLimpio.length === 0)) {
      setFormError("Selecciona un cliente y agrega al menos una prenda.");
      return;
    }
    // Solo se valida si cambió: una comanda editada con una entrega ya vencida
    // no debe quedar bloqueada por un dato que nadie tocó.
    const entregaCambio = form?.mode !== "editar" || formData.entregaEstimada !== form.entregaOriginal;
    const errorEntrega = entregaCambio ? validarEntregaEstimada(formData.entregaEstimada) : null;
    if (errorEntrega) {
      setFormError(errorEntrega);
      return;
    }
    if (detalleLimpio.some((d) => !Number.isInteger(d.cantidad) || d.cantidad < 1)) {
      setFormError("La cantidad de cada prenda debe ser un número entero mayor que 0.");
      return;
    }
    const precioKg = porKg ? leerPrecioKg(formData.precioKg) : null;
    if (porKg && precioKg === null) {
      setFormError("Ingresa el precio por kg (mayor que 0).");
      return;
    }
    // Por kg las prendas son opcionales: sin detalle se registra la ropa a granel.
    if (porKg && detalleLimpio.length === 0) {
      detalleLimpio = [{ tipoPrenda: PRENDA_POR_KILO, servicio: formData.servicio, cantidad: 1, precioUnitario: 0, detalle: "", recibido: 0 }];
    }
    const pesoTotal = leerPesoKg(formData.pesoKg);
    if (pesoTotal === null) {
      setFormError("Ingresa el peso total de la comanda en kg (mayor que 0 y hasta 10.000).");
      return;
    }
    // El peso se mide por comanda; se reparte entre las líneas según la cantidad.
    const pesos = repartirPeso(pesoTotal, detalleLimpio.map((d) => d.cantidad));
    const subtotalesKg = precioKg === null ? [] : subtotalesPorKg(pesos, precioKg);
    // Por prendas: cantidad × precio. Por kg: la parte del peso × $/kg.
    const cobroLinea = (d: FormLinea, indice: number) => precioKg === null
      ? { precioUnitario: d.precioUnitario, subtotal: d.cantidad * d.precioUnitario }
      : { precioUnitario: precioKg, subtotal: subtotalesKg[indice] };
    const cobroComanda = precioKg === null
      ? { modalidadCobro: UnidadCobro.PRENDA, precioKg: null }
      : { modalidadCobro: UnidadCobro.KILO, precioKg };
    if (nuevoCliente && !isValidRut(formData.rut)) {
      setFormError("Ingresa un RUT chileno válido para el cliente.");
      return;
    }
    const errorTelefono = nuevoCliente ? validarTelefono(formData.telefono) : null;
    if (errorTelefono) {
      setFormError(errorTelefono);
      return;
    }
    const conCuenta = nuevoCliente && registrarCuenta;
    if (conCuenta && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setFormError("Ingresa el correo del cliente: se usa para crear su cuenta.");
      return;
    }
    if (nuevoCliente && formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setFormError("Ingresa un correo válido o déjalo en blanco.");
      return;
    }
    if (conCuenta && !clienteInformado) {
      setFormError("Confirma que informaste al cliente sobre su cuenta.");
      return;
    }

    guardando.current = true;
    setIsSubmitting(true);
    // La confirmación se lee por UUID, independientemente de filtros y página.
    // Un fallo de esta lectura no convierte un INSERT confirmado en fallido.
    let avisoCuenta = "";
    // NFR02: la escritura termina cuando la transacción confirma. La lista y el
    // comprobante se cargan en paralelo y en segundo plano, sin retener el
    // formulario ni sumar sus tiempos al guardado.
    const mostrarCreada = async (id: string) => {
      envioPendiente.current = null;
      setForm(null);
      setNotice(avisoCuenta ? `Comanda creada correctamente. ${avisoCuenta}` : "Comanda creada correctamente.");
      void refetch(true);
      void getComandaDetalle(dataConnect, { id }, { fetchPolicy: "SERVER_ONLY" })
        .then((resultado) => {
          if (!resultado.data.comanda) throw new Error("Comanda no encontrada");
          setDetalle(presentarComanda(resultado.data.comanda));
        })
        .catch(() => setNotice("Comanda creada. No se pudo cargar su comprobante; vuelve a abrirla desde Comandas."));
    };
    try {
      if (form?.mode === "crear" && envioPendiente.current) {
        const anterior = await getMiComandaGuardada(dataConnect, { id: envioPendiente.current.id }, { fetchPolicy: "SERVER_ONLY" });
        if (anterior.data.comanda) {
          await mostrarCreada(anterior.data.comanda.id);
          return;
        }
        envioPendiente.current = null;
      }
      // NFR02: el catálogo en memoria (refrescado cada 10 s) resuelve el caso
      // común sin ida y vuelta a la base. Solo si falta una prenda o servicio se
      // relee del servidor antes de crearla, para no chocar con sus índices
      // únicos cuando otra persona la creó hace poco.
      const nombresRequeridos = detalleLimpio.flatMap((d) => [
        { tipo: "prenda" as const, clave: normalizarCatalogo(d.tipoPrenda) },
        { tipo: "servicio" as const, clave: normalizarCatalogo((formData.servicio || d.servicio)?.trim() || "Lavado") },
      ]);
      let catalogosActuales = catData;
      if (!catalogoCubre(catalogosActuales, nombresRequeridos)) {
        catalogosActuales = (await getCatalogosComanda(dataConnect, { fetchPolicy: "SERVER_ONLY" })).data;
        setCatData(catalogosActuales);
      }
      if (!catalogosActuales) throw new Error("Catálogo de comandas no disponible.");
      const tiposPrendaResueltos = new Map(
        catalogosActuales.tipoPrendas.map((tipo) => [normalizarCatalogo(tipo.nombre), tipo.id]),
      );
      const resolverTipoPrendaId = async (nombre: string) => {
        const clave = normalizarCatalogo(nombre);
        const existente = tiposPrendaResueltos.get(clave);
        if (existente) return existente;
        // Las prendas nuevas se guardan en mayúsculas, como el resto del catálogo.
        const creado = await crearTipoPrenda(dataConnect, { nombre: normalizarPrendaNueva(nombre) });
        const id = creado.data.tipoPrenda_insert.id;
        tiposPrendaResueltos.set(clave, id);
        return id;
      };
      const tiposServicioResueltos = new Map(
        catalogosActuales.tipoServicios.map((tipo) => [normalizarCatalogo(tipo.nombre), tipo.id]),
      );
      const resolverTipoServicioId = async (nombre?: string) => {
        const nombreResuelto = nombre?.trim() || "Lavado";
        const clave = normalizarCatalogo(nombreResuelto);
        const existente = tiposServicioResueltos.get(clave);
        if (existente) return existente;
        const creado = await crearTipoServicio(dataConnect, { nombre: nombreResuelto, precioBase: 0 });
        const id = creado.data.tipoServicio_insert.id;
        tiposServicioResueltos.set(clave, id);
        return id;
      };
      // Resolver primero todas las claves foráneas en forma secuencial para
      // reutilizar el caché de prendas/servicios recién creados sin duplicar `@unique`.
      const lineasResueltas: { linea: FormLinea; tipoPrendaId: string; tipoServicioId: string }[] = [];
      for (const linea of detalleLimpio) {
        const tipoPrendaId = await resolverTipoPrendaId(linea.tipoPrenda);
        // Todas las líneas llevan el servicio elegido para la comanda.
        const tipoServicioId = await resolverTipoServicioId(formData.servicio || linea.servicio);
        lineasResueltas.push({ linea, tipoPrendaId, tipoServicioId });
      }

      if (form?.mode === "crear") {
        const identidad = creacion.current ??= { id: crypto.randomUUID(), numero: generarNumeroComanda() };
        let clienteId = formData.clienteId;

        if (nuevoCliente) {
          const email = formData.email.trim();
          const ficha = {
            nombre: formData.cliente.trim(),
            tipoCliente: formData.tipoCliente,
            rut: formatRut(formData.rut),
            telefono: normalizarTelefono(formData.telefono) || undefined,
            direccion: formData.direccion.trim() || undefined,
          };
          if (conCuenta) {
            // Con cuenta: el cliente recibe un enlace para crear su contraseña.
            const resultado = await registrarClienteConCuenta(dataConnect, { ...ficha, email });
            clienteId = resultado.id;
            avisoCuenta = avisoClienteConCuenta(resultado, email);
          } else {
            clienteId = await registrarFichaCliente(dataConnect, { ...ficha, email: email || undefined });
          }
          setNuevoCliente(false);
          setRegistrarCuenta(false);
          setClienteInformado(false);
          setFormData((prev) => ({ ...prev, clienteId }));
        }
        

        if (!clienteId) throw new Error("El cliente seleccionado no existe en el catálogo.");
        const entregaIso = valorLocalAIso(formData.entregaEstimada);
        const variables: CrearComandaConFlujoVariables = {
          id: identidad.id,
          numeroComanda: identidad.numero,
          clienteId,
          empresa: formData.empresa.trim() || undefined,
          proyecto: formData.proyecto.trim() || undefined,
          observaciones: formData.observaciones.trim() || undefined,
          // Solo se envía si hay fecha: crear sin estimación sigue funcionando
          // aunque el conector desplegado aún no conozca esta variable.
          ...(entregaIso ? { fechaEntregaEstimada: entregaIso } : {}),
          ...cobroComanda,
          detalles: lineasResueltas.map(({ linea: d, tipoPrendaId, tipoServicioId }, indice) => {
            const recibidoClamped = Math.min(d.cantidad, Math.max(0, Math.trunc(d.recibido)));
            return {
              tipoPrendaId, tipoServicioId, cantidad: d.cantidad,
              detalle: formData.tipoCliente === TipoCliente.HOTEL
                ? `Entregado: ${d.cantidad} · Recibido: ${recibidoClamped} · Pendiente: ${Math.max(0, d.cantidad - recibidoClamped)}${d.detalle.trim() ? ` · ${d.detalle.trim()}` : ""}`
                : d.detalle.trim() || undefined,
              pesoKg: pesos[indice],
              ...cobroLinea(d, indice),
            };
          }),
        };
        envioPendiente.current = variables;
        const idCreado = await guardarComandaConFlujo(variables);
        await mostrarCreada(idCreado);
        return;
        } else if (form?.mode === "editar") {
          await editarComandaConDetalles({
            id: form.id,
            version: form.version,
            empresa: formData.empresa.trim() || null,
            proyecto: formData.proyecto.trim() || null,
            observaciones: formData.observaciones.trim() || null,
            ...cobroComanda,
            detalles: lineasResueltas.map(({ linea: d, tipoPrendaId, tipoServicioId }, indice) => {
              const recibidoClamped = Math.min(d.cantidad, Math.max(0, Math.trunc(d.recibido)));
              return {
                comandaId: form.id,
                tipoPrendaId, tipoServicioId, cantidad: d.cantidad,
                detalle: formData.tipoCliente === TipoCliente.HOTEL
                  ? `Entregado: ${d.cantidad} · Recibido: ${recibidoClamped} · Pendiente: ${Math.max(0, d.cantidad - recibidoClamped)}${d.detalle.trim() ? ` · ${d.detalle.trim()}` : ""}`
                  : d.detalle.trim() || undefined,
                pesoKg: pesos[indice],
                ...cobroLinea(d, indice),
              };
            }),
          });
          if (entregaCambio) await fijarEntregaEstimada(form.id, valorLocalAIso(formData.entregaEstimada));
        }
        // NFR02: la lista se refresca en segundo plano; fetchData captura sus errores.
        void refetch(true);
      setNotice("Comanda actualizada correctamente.");
      setForm(null);
    } catch (err) {
      registrarError("Operación de comanda fallida", err);
      setFormError(form?.mode === "editar"
        ? "No se pudo confirmar la edición. Revisa la comanda actualizada antes de reintentar; otra persona pudo modificarla o iniciar su producción."
        : "Error al guardar la comanda.");
    } finally {
      guardando.current = false;
      setIsSubmitting(false);
    }
  };

  const cerrarAnular = () => {
    if (isSubmitting) return;
    setAnular(null);
    setMotivo("");
    setAnularError(null);
  };

  const confirmarAnular = async () => {
    if (!anular || isSubmitting) return;
    setIsSubmitting(true);
    setAnularError(null);
    try {
      await anularComanda(dataConnect, {
        id: anular.dbId,
        motivoAnulacion: motivo.trim() || "Anulación sin motivo"
      });
      void refetch(true);
      setNotice(`Comanda ${anular.id} anulada correctamente.`);
      setAnular(null);
      setMotivo("");
      setDetalle(null);
    } catch (err) {
      registrarError("Operación de comanda fallida", err);
      setAnularError("Error al anular la comanda. Verifica que la comanda siga activa.");
    } finally {
      setIsSubmitting(false);

    }
  };

  const confirmarEntregar = async () => {
    if (!entregar) return;
    setEntregarLoading(true);
    try {
      await entregarComanda(dataConnect, { id: entregar.dbId });
      void refetch(true);
      setNotice(`Comanda ${entregar.id} entregada correctamente. Se registró la fecha y el historial.`);
      setEntregar(null);
    } catch (error) {
      registrarError("Operación de comanda fallida", error);
      setNotice("No se pudo marcar la comanda como entregada.");
    } finally {
      setEntregarLoading(false);
    }
  };

  const updateLinea = (i: number, patch: Partial<FormLinea>) =>
    setFormData((f) => ({
      ...f,
      detalle: f.detalle.map((d, idx) => (idx === i ? { ...d, ...patch } : d)),
    }));

  const formPorKg = formData.modalidad === "KILO";
  const formPeso = leerPesoKg(formData.pesoKg);
  const formPrecioKg = leerPrecioKg(formData.precioKg);
  const formTotal = formPorKg
    ? (formPeso !== null && formPrecioKg !== null ? totalPorKg(formPeso, formPrecioKg) : 0)
    : formData.detalle.reduce((s, d) => s + d.cantidad * d.precioUnitario, 0);
  // Prendas agregadas por el personal: las de la BD fuera del catálogo base.
  const prendasBase = new Set([...PRENDAS_FORMULARIO, ...PRENDAS_HOTEL].map(normalizarCatalogo));
  const prendasAgregadas = (catData?.tipoPrendas ?? []).map((p) => p.nombre).filter((n) => !prendasBase.has(normalizarCatalogo(n)));
  const opcionesPrenda = opcionesPrendas(
    formData.tipoCliente === TipoCliente.HOTEL ? PRENDAS_HOTEL : PRENDAS_FORMULARIO,
    prendasAgregadas,
    formData.detalle.map((d) => d.tipoPrenda).filter((n) => !prendasBase.has(normalizarCatalogo(n))),
  ).map((nombre) => ({ value: nombre, label: nombre }));
  const columnasLinea = formData.tipoCliente === TipoCliente.HOTEL
    ? (formPorKg ? "sm:grid-cols-[1.4fr_80px_80px_80px_1.2fr_auto]" : "sm:grid-cols-[1.4fr_80px_80px_80px_1.2fr_90px_auto]")
    : (formPorKg ? "sm:grid-cols-[1.2fr_80px_1.5fr_auto]" : "sm:grid-cols-[1.2fr_80px_1.5fr_90px_auto]");

  return (
    <div className="min-h-screen text-stone-900 dark:text-stone-100 p-4 sm:p-6 space-y-6">
      <EncabezadoSeccion
        antetitulo="Operaciones · Recepción y despacho"
        titulo="Comandas"
        descripcion={`${totalGlobal} órdenes · mostrando ${comandas.length} en esta página`}
        acciones={
          <button onClick={openCrear} className={BOTON_ENCABEZADO}>
            <Plus className="w-4 h-4" />
            Nueva Comanda
          </button>
        }
      />

      <motion.div
        {...entradaBloque(1)}
        className="grid grid-cols-2 lg:grid-cols-5 gap-3"
      >
        {ESTADOS.map((e, i) => {
          const sc = estadoConfig[e];
          const seleccionado = estadosSeleccionados.includes(e);
          return (
            <motion.button
              key={e}
              type="button"
              aria-pressed={seleccionado}
              aria-label={`Filtrar por ${e}: ${stateCounts[e]} comandas`}
              onClick={() => alternarEstado(e)}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, delay: Math.min(0.03 + i * 0.02, 0.1) }}
              className={`glass-panel press lift relative rounded-2xl p-4 text-left shadow-sm dark:shadow-none ${seleccionado ? "border-brand-500/60 bg-brand-500/10 ring-2 ring-brand-500/25" : "hover:border-brand-500/30"}`}
            >
              {seleccionado && <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-white"><Check className="h-3 w-3" /></span>}
              <p className={`text-2xl font-display font-extrabold ${sc.text}`}>
                {stateCounts[e]}
              </p>
              <p className={`mt-1 text-xs font-semibold ${seleccionado ? "text-brand-700 dark:text-brand-300" : "text-stone-500 dark:text-stone-500"}`}>{e}</p>
            </motion.button>
          );
        })}
      </motion.div>

      <motion.div
        {...entradaBloque(2)}
        className="glass-panel rounded-2xl p-4 space-y-3 shadow-sm dark:shadow-none"
      >
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              aria-pressed={tab === "Todas" ? estadosSeleccionados.length === 0 : estadosSeleccionados.includes(tab)}
              onClick={() => {
                if (tab === "Todas") { setEstadosSeleccionados([]); setPage(1); }
                else alternarEstado(tab);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                (tab === "Todas" ? estadosSeleccionados.length === 0 : estadosSeleccionados.includes(tab))
                  ? "bg-brand-500 text-white shadow-md"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700"
              }`}
            >
              {tab}
              <span
                 className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                   (tab === "Todas" ? estadosSeleccionados.length === 0 : estadosSeleccionados.includes(tab)) ? "bg-white/20" : "bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-500"
                 }`}
              >
                {tabCount(tab)}
              </span>
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-end">
          <div className="relative max-w-sm">
            <input
              type="text"
              placeholder="Buscar por comanda o cliente..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-9 py-2.5 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-white/5 rounded-xl text-sm text-stone-700 dark:text-stone-200 placeholder-stone-400 dark:placeholder-stone-600 focus:outline-none focus:border-brand-500/50 transition-colors"
            />
            <Search className="w-4 h-4 text-stone-400 dark:text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
            {refrescando && <Loader2 className="w-4 h-4 text-brand-500 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />}
          </div>
          <label className="space-y-1 text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Desde
            <input type="date" value={fechaDesde} max={fechaHasta || undefined} onChange={(e) => { setFechaDesde(e.target.value); setPage(1); }} className="block rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs normal-case dark:border-white/10 dark:bg-stone-800" />
          </label>
          <label className="space-y-1 text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Hasta
            <input type="date" value={fechaHasta} min={fechaDesde || undefined} onChange={(e) => { setFechaHasta(e.target.value); setPage(1); }} className="block rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs normal-case dark:border-white/10 dark:bg-stone-800" />
          </label>
          {(fechaDesde || fechaHasta) && (
            <button onClick={() => { setFechaDesde(""); setFechaHasta(""); setPage(1); }} className="rounded-xl px-3 py-2 text-xs font-bold text-brand-600 hover:bg-brand-500/10">Limpiar fechas</button>
          )}
        </div>
      </motion.div>

      <motion.div
        {...entradaBloque(3)}
        className="glass-panel rounded-2xl overflow-hidden shadow-sm dark:shadow-none"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-stone-200 dark:border-white/5 bg-stone-50 dark:bg-stone-800/50">
                {["Comanda", "Cliente", "Servicio", "Prendas", "Fecha", "Estado", "Monto", ""].map((h) => (
                  <th key={h} className="text-left text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-500 px-4 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {pageItems.map((c) => {
                  const sc = estadoConfig[c.estado];
                  return (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.08 } }}
                      transition={{ duration: 0.12 }}
                      className="border-b border-stone-100 dark:border-white/5 last:border-0 hover:bg-stone-50 dark:hover:bg-white/2 transition-colors group cursor-pointer"
                      onClick={() => setDetalle(c)}
                    >
                      <td className="px-4 py-3 font-bold text-stone-700 dark:text-stone-200">{c.id}</td>
                      <td className="px-4 py-3">
                        <p className="text-stone-700 dark:text-stone-200 font-semibold">{c.cliente}</p>
                        <p className="text-stone-400 dark:text-stone-600 text-[10px]">{c.telefono}</p>
                      </td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400">{c.servicio}</td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400 text-center">{prendasTotales(c)}</td>
                      <td className="px-4 py-3 text-stone-400 dark:text-stone-500 whitespace-nowrap">
                        <p>{c.fechaRecepcion}</p>
                        <ChipEntregaEstimada iso={c.fechaEntregaEstimadaIso} activa={c.estado !== "Entregado" && c.estado !== "Anulado"} />
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full ${sc.bg} ${sc.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          {c.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-stone-700 dark:text-stone-200">{clp(valorTotal(c))}</td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setDetalle(c)} className="p-1.5 rounded-lg text-stone-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-500/10 transition-colors" title="Ver detalle">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {c.estado === "Pendiente" && (
                            <button onClick={() => openEditar(c)} className="p-1.5 rounded-lg text-stone-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-500/10 transition-colors" title="Editar">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {c.estado !== "Anulado" && c.estado !== "Entregado" && (
                            <button onClick={() => setPlanificar(c)} className="p-1.5 rounded-lg text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/10 transition-colors" title="Entrega estimada" aria-label={`Entrega estimada de ${c.id}`}>
                              <CalendarClock className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {c.estado !== "Anulado" && c.estado !== "Entregado" && (
                              <button onClick={() => setAnular(c)} className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Anular">
                                <Ban className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {c.estado === "Listo" ? (
                            <button onClick={(e) => {
                              e.stopPropagation();
                              setEntregar(c);
                            }} className="p-1.5 rounded-lg text-stone-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-500/10 transition-colors cursor-pointer" title="Marcar como entregada">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-stone-400 dark:text-stone-600 text-sm">
                    No se encontraron comandas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-stone-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-stone-400 dark:text-stone-600 text-xs">{totalResultados} resultados · Página {page} de {totalPages}</p>
          <p className="text-stone-500 dark:text-stone-400 text-xs font-bold">
            Total página: <span className="text-brand-600 dark:text-brand-400">{clp(totalFiltrado)} CLP</span>
          </p>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-white/10">Anterior</button>
            <button disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold disabled:opacity-40 dark:border-white/10">Siguiente</button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {notice && (
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, transition: { duration: 0.12 } }} transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }} role="status" className="fixed bottom-5 right-5 z-[120] max-w-sm rounded-2xl bg-green-600 px-4 py-3 text-sm font-bold text-white shadow-xl">
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detalle && (
          <ComandaDetalle
            comanda={(comandas.find((c) => c.dbId === detalle.dbId) ?? detalle) as unknown as MockComanda}
            onClose={() => setDetalle(null)}
            onEditar={(c) => {
              const original = comandas.find((item) => item.id === c.id) ?? detalle;
              openEditar(original);
            }}
            onAnular={(c) => {
              setDetalle(null);
              const original = comandas.find((item) => item.id === c.id) ?? detalle;
              setAnular(original);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {form && (
          <ModalIntranet
            onCerrar={() => setForm(null)}
            bloqueado={isSubmitting}
            tamano="xl"
            icono={ClipboardList}
            etiqueta="Recepción"
            titulo={form.mode === "crear" ? "Nueva Comanda" : "Editar Comanda"}
            pie={
              <button onClick={guardar} disabled={isSubmitting} className={`${BOTON_MODAL_PRIMARIO} sm:min-w-48`}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? "Guardando..." : form.mode === "crear" ? "Crear Comanda" : "Guardar Cambios"}
              </button>
            }
          >

              {formError && (
                <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="mb-4 flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs dark:border-white/10 dark:bg-stone-800">
                <span className="font-extrabold uppercase tracking-wider text-stone-500">Formulario de recepción</span>
                <span><strong>Fecha:</strong> {new Date().toLocaleDateString("es-CL")}</span>
              </div>

              <div className="space-y-4">
                {form.mode === "editar" ? (
                  <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-3.5 text-xs dark:border-white/10 dark:bg-stone-800/60">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-stone-800 dark:text-stone-100">{formData.cliente}</span>
                      <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300">
                        {formData.tipoCliente === TipoCliente.HOTEL ? "Hotel" : "Particular / Empresa"}
                      </span>
                    </div>
                    <p className="mt-1 text-stone-500 dark:text-stone-400">
                      {[formData.rut && `RUT ${formData.rut}`, formData.telefono, formData.email, formData.direccion].filter(Boolean).join(" · ") || "Ficha de cliente (solo lectura al editar la comanda)"}
                    </p>
                  </div>
                ) : (
                  <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Cliente</label>
                    <GlassSelect
                      value={nuevoCliente ? "__nuevo__" : formData.clienteId}
                      onChange={(v) => {
                        if (v === "__nuevo__") {
                          setNuevoCliente(true);
                          setFormData({ ...formData, clienteId: "", cliente: "", rut: "", telefono: "", email: "", direccion: "" });
                          return;
                        }
                        const c = catData?.clientes.find(cli => cli.id === v);
                        const prendas = c?.tipoCliente === TipoCliente.HOTEL ? PRENDAS_HOTEL : PRENDAS_FORMULARIO;
                        setNuevoCliente(false);
                        setRegistrarCuenta(false);
                        setClienteInformado(false);
                        setFormData({ 
                          ...formData, 
                          clienteId: c?.id || "",
                          cliente: c?.nombre || "",
                          rut: c?.rut || "",
                          tipoCliente: c?.tipoCliente || TipoCliente.PARTICULAR,
                          telefono: c?.telefono || "",
                          email: c?.email || "",
                          direccion: c?.direccion || "",
                          detalle: formData.detalle.map((linea, index) => ({
                            ...linea,
                            tipoPrenda: index === 0 ? prendas[0] : linea.tipoPrenda,
                            recibido: c?.tipoCliente === TipoCliente.HOTEL ? linea.recibido : 0,
                          })),
                        });
                      }}
                      ariaLabel="Seleccionar cliente"
                      searchable
                      searchPlaceholder="Buscar por nombre o RUT…"
                      options={[
                        { value: "__nuevo__", label: "+ Registrar cliente nuevo" },
                        ...(catData?.clientes || []).map((c) => ({ value: c.id, label: c.rut ? `${c.nombre} · ${c.rut}` : c.nombre })),
                      ]}
                    />
                  </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Tipo</label>
                      <GlassSelect
                        value={formData.tipoCliente}
                        onChange={(v) => {
                          const tipoCliente = v as TipoCliente;
                          const prendas = tipoCliente === TipoCliente.HOTEL ? PRENDAS_HOTEL : PRENDAS_FORMULARIO;
                          setFormData({
                            ...formData,
                            tipoCliente,
                            detalle: formData.detalle.map((linea, index) => ({
                              ...linea,
                              tipoPrenda: index === 0 ? prendas[0] : linea.tipoPrenda,
                              recibido: tipoCliente === TipoCliente.HOTEL ? linea.recibido : 0,
                            })),
                          });
                        }}
                        ariaLabel="Tipo de cliente"
                        options={[
                          { value: TipoCliente.PARTICULAR, label: "Particular / Empresa" },
                          { value: TipoCliente.HOTEL, label: "Hotel" },
                        ]}
                      />
                    </div>
                </div>
                {nuevoCliente && (
                  <OpcionCuentaCliente
                    marcada={registrarCuenta}
                    onChange={(valor) => { setRegistrarCuenta(valor); if (!valor) setClienteInformado(false); }}
                    disabled={isSubmitting}
                  />
                )}
                {nuevoCliente && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <FieldInput label="Nombre del cliente" value={formData.cliente} onChange={(v) => setFormData({ ...formData, cliente: v })} placeholder="Nombre o razón social" />
                    <FieldInput
                      label="RUT de persona o empresa"
                      value={formData.rut}
                      onChange={(v) => setFormData({ ...formData, rut: formatRut(v) })}
                      placeholder="12.345.678-5"
                      hint={formData.rut ? (isValidRut(formData.rut) ? "RUT válido" : "Dígito verificador incorrecto") : "Obligatorio"}
                      valid={formData.rut ? isValidRut(formData.rut) : undefined}
                    />
                  </div>
                )}
                {!nuevoCliente && formData.rut && (
                  <p className="text-xs text-stone-500 dark:text-stone-400"><strong>RUT:</strong> {formData.rut}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="comanda-telefono" className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Teléfono</label>
                    <TelefonoInput id="comanda-telefono" value={formData.telefono} onChange={(telefono) => setFormData((actual) => ({ ...actual, telefono }))} />
                  </div>
                  <FieldInput label={nuevoCliente && registrarCuenta ? "Correo (obligatorio)" : nuevoCliente ? "Correo (opcional)" : "Correo"} value={formData.email} onChange={(v) => setFormData({ ...formData, email: v })} placeholder="correo@ejemplo.com" />
                </div>
                <FieldInput label="Dirección" value={formData.direccion} onChange={(v) => setFormData({ ...formData, direccion: v })} placeholder="Dirección de retiro / entrega" />
                  </>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldInput label="Empresa" value={formData.empresa} onChange={(v) => setFormData({ ...formData, empresa: v })} placeholder="Empresa o mandante" />
                  <FieldInput label="Proyecto" value={formData.proyecto} onChange={(v) => setFormData({ ...formData, proyecto: v })} placeholder="Proyecto, faena u orden" />
                </div>
                {/* Modalidad de cobro: por prendas (cantidad × precio) o por kg (peso × $/kg) */}
                <div className="space-y-1.5">
                  <span id="modalidad-cobro" className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Cobro</span>
                  <div role="radiogroup" aria-labelledby="modalidad-cobro" className="grid grid-cols-2 gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1 dark:border-white/10 dark:bg-stone-800">
                    {([["PRENDA", "Por prendas"], ["KILO", "Por kg"]] as const).map(([valor, etiqueta]) => (
                      <button
                        key={valor}
                        type="button"
                        role="radio"
                        aria-checked={formData.modalidad === valor}
                        onClick={() => {
                          const servicio = catData?.tipoServicios.find((s) => s.nombre === formData.servicio);
                          setFormData({
                            ...formData,
                            modalidad: valor,
                            precioKg: formData.precioKg || (servicio?.precioKg ? String(servicio.precioKg) : ""),
                          });
                        }}
                        className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${formData.modalidad === valor
                          ? "bg-white text-brand-600 shadow-sm dark:bg-stone-900 dark:text-brand-400"
                          : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"}`}
                      >
                        {etiqueta}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Servicio y peso de la comanda: base del cobro por kg y de la estimación de insumos */}
                <div className={`grid grid-cols-1 gap-3 ${formPorKg ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Servicio</label>
                    <GlassSelect
                      value={formData.servicio}
                      onChange={(v) => {
                        const anterior = catData?.tipoServicios.find((s) => s.nombre === formData.servicio);
                        const nuevo = catData?.tipoServicios.find((s) => s.nombre === v);
                        // Solo cambia los precios que seguían el valor base del servicio anterior.
                        const precioKgAnterior = anterior?.precioKg ? String(anterior.precioKg) : "";
                        setFormData({
                          ...formData,
                          servicio: v,
                          precioKg: nuevo?.precioKg && (!formData.precioKg || formData.precioKg === precioKgAnterior) ? String(nuevo.precioKg) : formData.precioKg,
                          detalle: formData.detalle.map((linea) => ({
                            ...linea,
                            servicio: v,
                            precioUnitario: anterior && nuevo && linea.precioUnitario === anterior.precioBase ? nuevo.precioBase : linea.precioUnitario,
                          })),
                        });
                      }}
                      ariaLabel="Servicio de la comanda"
                      placeholder="Selecciona un servicio"
                      options={(catData?.tipoServicios || []).map((s) => ({ value: s.nombre, label: s.nombre }))}
                    />
                  </div>
                  <FieldInput
                    label="Peso total (kg)"
                    value={formData.pesoKg}
                    onChange={(v) => setFormData({ ...formData, pesoKg: v })}
                    placeholder="Ej: 12,5"
                    hint={formData.pesoKg && formPeso === null ? "Ingresa un peso mayor que 0 y hasta 10.000 kg" : formPorKg ? "Obligatorio. Es la base del cobro." : "Obligatorio. Peso de toda la ropa recibida."}
                    valid={formData.pesoKg ? formPeso !== null : undefined}
                  />
                  {formPorKg && (
                    <FieldInput
                      label="Precio por kg"
                      value={formData.precioKg}
                      onChange={(v) => setFormData({ ...formData, precioKg: v })}
                      placeholder="Ej: 2.500"
                      hint={formData.precioKg && formPrecioKg === null ? "Ingresa un precio mayor que 0" : "Sugerido según el servicio; puedes ajustarlo."}
                      valid={formData.precioKg ? formPrecioKg !== null : undefined}
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      {formPorKg ? "Prendas (opcional)" : "Prendas"}
                    </label>
                    <button
                      onClick={() => {
                        const servicio = catData?.tipoServicios.find((s) => s.nombre === formData.servicio) ?? catData?.tipoServicios[0];
                        const prendas = formData.tipoCliente === TipoCliente.HOTEL ? PRENDAS_HOTEL : PRENDAS_FORMULARIO;
                        setFormData({ ...formData, detalle: [...formData.detalle, { tipoPrenda: prendas[0], servicio: servicio?.nombre || "", cantidad: 1, precioUnitario: servicio?.precioBase || 0, detalle: "", recibido: 0 }] });
                      }}
                      className="text-brand-600 dark:text-brand-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar
                    </button>
                  </div>
                  {formPorKg && (
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      Se cobra el peso total. Detallar las prendas es opcional; sin detalle se registra como {PRENDA_POR_KILO}.
                    </p>
                  )}
                  {formData.detalle.length > 0 && (
                    <div className={`hidden px-2 text-[9px] font-extrabold uppercase tracking-wider text-stone-400 sm:grid sm:gap-2 ${columnasLinea}`}>
                      <span>Prenda</span>
                      {formData.tipoCliente === TipoCliente.HOTEL
                        ? <><span>Entregado</span><span>Recibido</span><span>Pendiente</span><span>Observación</span></>
                        : <><span>Cantidad</span><span>Detalle</span></>}
                      {!formPorKg && <span>Precio</span>}
                      <span />
                    </div>
                  )}
                  {formData.detalle.map((d, i) => (
                    <div key={i} className={`grid grid-cols-1 gap-2 rounded-xl border border-stone-200 p-2 sm:items-center dark:border-white/10 ${columnasLinea}`}>
                      <GlassSelect
                        value={d.tipoPrenda}
                        onChange={(v) => updateLinea(i, { tipoPrenda: v })}
                        ariaLabel="Tipo de prenda"
                        options={opcionesPrenda}
                        nuevaOpcion={{ placeholder: "Escribir otra prenda…", normalizar: normalizarPrendaNueva }}
                      />
                      <input type="number" min={1} step={1} value={d.cantidad} aria-label="Cantidad" onChange={(e) => { const cantidad = Math.max(1, Math.trunc(+e.target.value) || 1); updateLinea(i, { cantidad, recibido: Math.min(cantidad, d.recibido) }); }} className="w-14 px-2 py-2 rounded-lg border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs text-center focus:outline-none focus:border-brand-500" />
                      {formData.tipoCliente === TipoCliente.HOTEL && <>
                        <input type="number" min={0} max={d.cantidad} step={1} value={d.recibido} onChange={(e) => updateLinea(i, { recibido: Math.min(d.cantidad, Math.max(0, Math.trunc(+e.target.value) || 0)) })} aria-label="Cantidad recibida" className="w-16 px-2 py-2 rounded-lg border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs text-center focus:outline-none focus:border-brand-500" />
                        <output aria-label="Cantidad pendiente" className="w-16 px-2 py-2 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs text-center font-bold">{Math.max(0, d.cantidad - d.recibido)}</output>
                      </>}
                      <input value={d.detalle} onChange={(e) => updateLinea(i, { detalle: e.target.value })} placeholder="Detalle de la prenda" className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-800 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-stone-800 dark:text-stone-200" />
                      {!formPorKg && (
                        <input type="number" min={0} step={100} value={d.precioUnitario} aria-label="Precio por prenda" onChange={(e) => updateLinea(i, { precioUnitario: Math.max(0, +e.target.value) })} className="w-20 px-2 py-2 rounded-lg border border-stone-200 dark:border-white/10 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs text-center focus:outline-none focus:border-brand-500" />
                      )}
                      {(formPorKg || formData.detalle.length > 1) && (
                        <button onClick={() => setFormData({ ...formData, detalle: formData.detalle.filter((_, idx) => idx !== i) })} aria-label="Quitar prenda" className="p-1.5 text-stone-400 hover:text-red-500 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <p className="text-right text-xs font-bold text-stone-500 dark:text-stone-400">
                    {formPorKg && formPeso !== null && formPrecioKg !== null && (
                      <span className="mr-2 font-semibold">{formPeso.toLocaleString("es-CL")} kg × {clp(formPrecioKg)}/kg =</span>
                    )}
                    Total: <span className="text-brand-600 dark:text-brand-400">{clp(formTotal)}</span>
                  </p>
                </div>

                <ConsumoEstimado
                  modelo={modeloIa}
                  error={errorModeloIa}
                  servicioId={catData?.tipoServicios.find((s) => s.nombre === formData.servicio)?.id ?? null}
                  servicioNombre={formData.servicio}
                  pesoTexto={formData.pesoKg}
                  verStock={esAdmin}
                  prendas={pesosPorPrenda(formData.detalle, formData.pesoKg, catData?.tipoPrendas ?? [])}
                />

                <CampoEntregaEstimada
                  valor={formData.entregaEstimada}
                  onChange={(entregaEstimada) => setFormData((prev) => ({ ...prev, entregaEstimada }))}
                  disabled={isSubmitting}
                />

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Observaciones</label>
                  <textarea value={formData.observaciones} onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })} rows={3} placeholder="Observaciones generales de recepción..." className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-800 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-stone-800 dark:text-stone-200" />
                </div>
                {/* Al final del formulario: confirmación de términos para el cliente que tendrá cuenta. */}
                {nuevoCliente && registrarCuenta && <ConfirmacionCuentaCliente marcada={clienteInformado} onChange={setClienteInformado} disabled={isSubmitting} />}
              </div>
          </ModalIntranet>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {planificar && (
          <ModalEntregaEstimada
            numero={planificar.id}
            isoActual={planificar.fechaEntregaEstimadaIso}
            onCerrar={() => setPlanificar(null)}
            onGuardar={async (iso) => {
              await fijarEntregaEstimada(planificar.dbId, iso);
              setPlanificar(null);
              setNotice(iso ? `Entrega estimada de ${planificar.id} actualizada.` : `Se quitó la entrega estimada de ${planificar.id}.`);
              void refetch(true);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {anular && (
          <ModalIntranet
            onCerrar={cerrarAnular}
            bloqueado={isSubmitting}
            tamano="sm"
            tono="peligro"
            icono={Ban}
            etiqueta="Acción crítica"
            titulo={`Anular ${anular.id}`}
            subtitulo="Esta acción marcará la comanda como anulada permanentemente."
            pie={
              <>
                <button onClick={cerrarAnular} disabled={isSubmitting} className={BOTON_MODAL_SECUNDARIO}>Cancelar</button>
                <button onClick={confirmarAnular} disabled={isSubmitting} className={BOTON_MODAL_PELIGRO}>
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? "Anulando..." : "Anular comanda"}
                </button>
              </>
            }
          >
              {anularError && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{anularError}</span>
                </div>
              )}

              <div className="space-y-1.5 mb-4">
                <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Motivo de anulación</label>
                <textarea
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Describe la razón por la que se anula esta comanda..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-800 placeholder-stone-400 focus:border-red-500 focus:outline-none dark:border-white/10 dark:bg-stone-800 dark:text-stone-200 dark:placeholder-stone-500"
                />
              </div>

          </ModalIntranet>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {entregar && (
          <ModalIntranet
            onCerrar={() => setEntregar(null)}
            bloqueado={entregarLoading}
            tamano="sm"
            tono="exito"
            icono={CheckCircle2}
            etiqueta="Entrega de comanda"
            titulo="Confirmar entrega"
            pie={
              <>
                <button onClick={() => setEntregar(null)} disabled={entregarLoading} className={BOTON_MODAL_SECUNDARIO}>Cancelar</button>
                <button onClick={confirmarEntregar} disabled={entregarLoading} className={BOTON_MODAL_EXITO}>
                  {entregarLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Confirmar entrega
                </button>
              </>
            }
          >
              <div className="rounded-2xl bg-stone-50/70 p-4 space-y-2 dark:bg-white/5 border border-stone-100 dark:border-white/5 text-sm">
                <div className="flex justify-between items-center"><span className="text-xs text-stone-400">Comanda</span><span className="font-bold text-brand-600 dark:text-brand-400">{entregar.id}</span></div>
                <div className="flex justify-between items-center"><span className="text-xs text-stone-400">Cliente</span><span className="font-semibold text-stone-800 dark:text-stone-200">{entregar.cliente}</span></div>
                <div className="flex justify-between items-center"><span className="text-xs text-stone-400">Prendas</span><span className="font-semibold text-stone-800 dark:text-stone-200">{entregar.detalle.reduce((s, d) => s + d.cantidad, 0)} prendas</span></div>
                <div className="flex justify-between items-center pt-1 border-t border-stone-200/50 dark:border-white/5"><span className="text-xs text-stone-400 font-bold">Total</span><span className="font-extrabold text-brand-600 dark:text-brand-400">{clp(valorTotal(entregar))}</span></div>
              </div>
              <p className="mt-4 text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                Al confirmar, el estado cambiará a <strong>Entregada</strong> y se registrará la fecha y hora exacta en la trazabilidad.
              </p>
          </ModalIntranet>
        )}
      </AnimatePresence>
    </div>
  );
}

function FieldInput({ label, value, onChange, placeholder, hint, valid }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; hint?: string; valid?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-xl border bg-stone-50 px-4 py-3 text-sm font-medium text-stone-800 outline-none placeholder-stone-400 focus:border-brand-500 dark:bg-stone-800 dark:text-stone-200 dark:placeholder-stone-600 ${valid === false ? "border-red-400 dark:border-red-500" : valid === true ? "border-emerald-400 dark:border-emerald-500" : "border-stone-200 dark:border-white/10"}`}
      />
      {hint && <p className={`text-[10px] ${valid === false ? "text-red-500" : valid === true ? "text-emerald-600 dark:text-emerald-400" : "text-stone-400"}`}>{hint}</p>}
    </div>
  );
}
