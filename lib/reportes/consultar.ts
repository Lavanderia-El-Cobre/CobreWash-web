import {
  getReporteCuentas,
  getReporteCuentasRef,
  getDetalleReporteCuentas,
  getDetalleReporteCuentasRef,
  getFiltrosReportes,
  getFiltrosReportesRef,
  getReporteServicios,
  getReporteServiciosRef,
  getDetalleReporteServicios,
  getDetalleReporteServiciosRef,
  getReporteVolumen,
  getReporteVolumenRef,
  type GetDetalleReporteCuentasData,
  type GetDetalleReporteServiciosData,
  type GetFiltrosReportesData,
  type GetReporteCuentasData,
  type GetReporteServiciosData,
  type GetReporteVolumenData,
} from "@/src/dataconnect-generated";
import { dataConnect } from "@/lib/firebase/client";
import { suscribirConsulta } from "@/lib/firebase/suscripcion";
import { rangoConsulta } from "./fechas";
import {
  claveCuenta,
  totales,
  type FiltrosReporte,
  type Reporte,
  type VistaReporte,
} from "./modelo";
import { volumenPorCuenta } from "./volumen";

const opciones = { fetchPolicy: "SERVER_ONLY" as const };
/** Tamaño de lote por página usado al recorrer consultas completas de reportes. */
export const TAMANO_PAGINA = 500;

export type FiltrosReportesCatalogos = {
  clientes: GetFiltrosReportesData["clientes"];
  servicios: GetFiltrosReportesData["servicios"];
  empresas: string[];
};

/**
 * Recorre todas las páginas de una consulta paginada hasta agotar los resultados.
 * Garantiza que nunca se exporte ni grafique una primera página como si fuera el total.
 *
 * @param consulta - Función que recibe el `offset` y devuelve una página de registros.
 */
export async function todasLasPaginas<T>(
  consulta: (offset: number) => Promise<T[]>,
) {
  const filas: T[] = [];
  for (let offset = 0; ; offset += TAMANO_PAGINA) {
    const pagina = await consulta(offset);
    filas.push(...pagina);
    if (pagina.length < TAMANO_PAGINA) return filas;
  }
}

async function completarResto<T>(
  primera: T[],
  consulta: (offset: number) => Promise<T[]>,
) {
  if (primera.length < TAMANO_PAGINA) return primera;
  const filas = [...primera];
  for (let offset = TAMANO_PAGINA; ; offset += TAMANO_PAGINA) {
    const pagina = await consulta(offset);
    filas.push(...pagina);
    if (pagina.length < TAMANO_PAGINA) return filas;
  }
}

function construirFiltros(
  clientes: GetFiltrosReportesData["clientes"],
  empresas: GetFiltrosReportesData["empresas"],
  servicios: GetFiltrosReportesData["servicios"],
): FiltrosReportesCatalogos {
  return {
    clientes,
    servicios,
    empresas: empresas.map((e) => e.empresa!).filter((e) => e.trim()),
  };
}

function construirVolumen(
  comandas: GetReporteVolumenData["comandas"],
  desde: string,
  hasta: string,
  servicioId?: string,
): Reporte {
  const detalle = comandas.flatMap((c) => {
    const fecha = c.primerCierre[0]?.fecha ?? c.fechaEntregaReal;
    // Si la subconsulta de líneas alcanza el límite de página podría haber truncamiento.
    if (c.prendas.length >= TAMANO_PAGINA)
      throw new Error(
        "Demasiados servicios en una comanda para generar el reporte completo.",
      );
    const lineas = c.prendas.filter(
      (p) => !servicioId || p.tipoServicioId === servicioId,
    );
    const prendas = lineas.reduce((s, p) => s + (p.cantidad_sum ?? 0), 0);
    // El historial de entrega puede caer en el rango aunque la producción
    // terminó antes. Solo cuenta el primer cierre, con entrega como respaldo.
    if (
      !fecha ||
      Date.parse(fecha) < Date.parse(desde) ||
      Date.parse(fecha) >= Date.parse(hasta) ||
      !prendas
    )
      return [];
    return [
      {
        id: c.id,
        numero: c.numeroComanda,
        fecha,
        clienteId: c.cliente.id,
        cliente: c.cliente.nombre,
        empresa: c.empresa ?? "",
        estado: c.estado,
        prendas,
        facturado: lineas.reduce((s, p) => s + (p.subtotal_sum ?? 0), 0),
      },
    ];
  });
  return totales(volumenPorCuenta(detalle), detalle);
}

function construirServicios(
  servicios: GetReporteServiciosData["servicios"],
  detalles: GetDetalleReporteServiciosData["detalles"],
): Reporte {
  const resumen = servicios
    .map((s) => ({
      id: s.tipoServicio.id,
      label: s.tipoServicio.nombre,
      comandas: s.comandaId_count,
      prendas: s.cantidad_sum ?? 0,
      facturado: s.subtotal_sum ?? 0,
    }))
    .sort(
      (a, b) => b.prendas - a.prendas || a.label.localeCompare(b.label, "es"),
    );
  const detalle = detalles.map((d) => ({
    id: d.id,
    comandaId: d.comanda.id,
    numero: d.comanda.numeroComanda,
    fecha: d.comanda.fechaRecepcion,
    cliente: d.comanda.cliente.nombre,
    empresa: d.comanda.empresa ?? "",
    estado: d.comanda.estado,
    servicio: d.tipoServicio.nombre,
    prenda: d.tipoPrenda.nombre,
    pesoKg: d.pesoKg,
    prendas: d.cantidad,
    facturado: d.subtotal,
  }));
  return totales(resumen, detalle);
}

function construirCuentas(
  cuentas: GetReporteCuentasData["cuentas"],
  prendas: GetReporteCuentasData["prendas"],
  comandas: GetDetalleReporteCuentasData["comandas"],
): Reporte {
  const cantidades = new Map(
    prendas.map((p) => [
      claveCuenta(p.comanda.cliente.id, p.comanda.empresa),
      p.cantidad_sum ?? 0,
    ]),
  );
  const resumen = cuentas
    .map((c) => ({
      id: claveCuenta(c.cliente.id, c.empresa),
      label: c.cliente.nombre + (c.empresa ? ` · ${c.empresa}` : ""),
      comandas: c._count,
      prendas: cantidades.get(claveCuenta(c.cliente.id, c.empresa)) ?? 0,
      facturado: c.valorTotal_sum ?? 0,
    }))
    .sort(
      (a, b) =>
        b.facturado - a.facturado || a.label.localeCompare(b.label, "es"),
    );
  const detalle = comandas.map((c) => ({
    id: c.id,
    numero: c.numeroComanda,
    fecha: c.fechaRecepcion,
    cliente: c.cliente.nombre,
    empresa: c.empresa ?? "",
    estado: c.estado,
    prendas: c.prendas[0]?.cantidad_sum ?? 0,
    facturado: c.valorTotal,
  }));
  return totales(resumen, detalle);
}

/**
 * Obtiene los catálogos completos (clientes, empresas no vacías y servicios)
 * necesarios para poblar los selectores de filtros del módulo de reportes.
 */
export async function consultarFiltrosReportes(): Promise<FiltrosReportesCatalogos> {
  const [clientes, empresas, servicios] = await Promise.all([
    todasLasPaginas(
      async (offset) =>
        (
          await getFiltrosReportes(
            dataConnect,
            { limit: TAMANO_PAGINA, offset },
            opciones,
          )
        ).data.clientes,
    ),
    todasLasPaginas(
      async (offset) =>
        (
          await getFiltrosReportes(
            dataConnect,
            { limit: TAMANO_PAGINA, offset },
            opciones,
          )
        ).data.empresas,
    ),
    todasLasPaginas(
      async (offset) =>
        (
          await getFiltrosReportes(
            dataConnect,
            { limit: TAMANO_PAGINA, offset },
            opciones,
          )
        ).data.servicios,
    ),
  ]);
  return construirFiltros(clientes, empresas, servicios);
}

/**
 * Suscribe en tiempo real a los catálogos de filtros del módulo de reportes.
 */
export function suscribirFiltrosReportes(
  onDatos: (datos: FiltrosReportesCatalogos) => void,
  onError?: (error: unknown) => void,
): () => void {
  let secuencia = 0;
  let activo = true;
  const cancelar = suscribirConsulta(
    () => getFiltrosReportesRef(dataConnect, { limit: TAMANO_PAGINA, offset: 0 }),
    {
      onDatos: (data) => {
        const version = ++secuencia;
        if (
          data.clientes.length < TAMANO_PAGINA &&
          data.empresas.length < TAMANO_PAGINA &&
          data.servicios.length < TAMANO_PAGINA
        ) {
          if (activo) onDatos(construirFiltros(data.clientes, data.empresas, data.servicios));
          return;
        }
        void Promise.all([
          completarResto(data.clientes, async (offset) => (await getFiltrosReportes(dataConnect, { limit: TAMANO_PAGINA, offset }, opciones)).data.clientes),
          completarResto(data.empresas, async (offset) => (await getFiltrosReportes(dataConnect, { limit: TAMANO_PAGINA, offset }, opciones)).data.empresas),
          completarResto(data.servicios, async (offset) => (await getFiltrosReportes(dataConnect, { limit: TAMANO_PAGINA, offset }, opciones)).data.servicios),
        ])
          .then(([clientes, empresas, servicios]) => {
            if (activo && version === secuencia) onDatos(construirFiltros(clientes, empresas, servicios));
          })
          .catch((error) => {
            if (activo && version === secuencia) onError?.(error);
          });
      },
      onError,
      respaldo: async () => {
        const version = ++secuencia;
        try {
          const datos = await consultarFiltrosReportes();
          if (activo && version === secuencia) onDatos(datos);
        } catch (error) {
          if (activo && version === secuencia) onError?.(error);
        }
      },
    },
  );
  return () => {
    activo = false;
    secuencia++;
    cancelar();
  };
}

/**
 * Consulta y consolida el reporte completo para la vista y filtros seleccionados.
 * Usa `SERVER_ONLY` y paginación exhaustiva para evitar datos parciales o en caché.
 */
export async function consultarReporte(
  vista: VistaReporte,
  filtros: FiltrosReporte,
): Promise<Reporte> {
  // Un filtro vacío se omite: Data Connect traduce `eq: null` a `IS NULL`,
  // así que enviar null dejaría el reporte sin comandas.
  const variables = {
    ...rangoConsulta(filtros.desde, filtros.hasta),
    clienteId: filtros.clienteId || undefined,
    empresa: filtros.empresa || undefined,
    limit: TAMANO_PAGINA,
  };
  if (vista === "volumen") {
    const vars = variables;
    const comandas = await todasLasPaginas(
      async (offset) =>
        (await getReporteVolumen(dataConnect, { ...vars, offset }, opciones))
          .data.comandas,
    );
    return construirVolumen(comandas, vars.desde, vars.hasta, filtros.servicioId);
  }
  if (vista === "servicio") {
    const vars = { ...variables, servicioId: filtros.servicioId || undefined };
    const [servicios, detalles] = await Promise.all([
      todasLasPaginas(
        async (offset) =>
          (
            await getReporteServicios(
              dataConnect,
              { ...vars, offset },
              opciones,
            )
          ).data.servicios,
      ),
      todasLasPaginas(
        async (offset) =>
          (
            await getDetalleReporteServicios(
              dataConnect,
              { ...vars, offset },
              opciones,
            )
          ).data.detalles,
      ),
    ]);
    return construirServicios(servicios, detalles);
  }
  if (vista !== "cliente") throw new Error("Vista no disponible.");
  const [cuentas, prendas, comandas] = await Promise.all([
    todasLasPaginas(
      async (offset) =>
        (
          await getReporteCuentas(
            dataConnect,
            { ...variables, offset },
            opciones,
          )
        ).data.cuentas,
    ),
    todasLasPaginas(
      async (offset) =>
        (
          await getReporteCuentas(
            dataConnect,
            { ...variables, offset },
            opciones,
          )
        ).data.prendas,
    ),
    todasLasPaginas(
      async (offset) =>
        (
          await getDetalleReporteCuentas(
            dataConnect,
            { ...variables, offset },
            opciones,
          )
        ).data.comandas,
    ),
  ]);
  return construirCuentas(cuentas, prendas, comandas);
}

/**
 * Suscribe en tiempo real al reporte activo, completando páginas extra si supera 500 filas.
 */
export function suscribirReporte(
  vista: VistaReporte,
  filtros: FiltrosReporte,
  onDatos: (datos: Reporte) => void,
  onError?: (error: unknown) => void,
): () => void {
  const variables = {
    ...rangoConsulta(filtros.desde, filtros.hasta),
    clienteId: filtros.clienteId || undefined,
    empresa: filtros.empresa || undefined,
    limit: TAMANO_PAGINA,
  };
  let activo = true;
  let secuencia = 0;

  const respaldo = async () => {
    const version = ++secuencia;
    try {
      const datos = await consultarReporte(vista, filtros);
      if (activo && version === secuencia) onDatos(datos);
    } catch (error) {
      if (activo && version === secuencia) onError?.(error);
    }
  };

  if (vista === "volumen") {
    const cancelar = suscribirConsulta(
      () => getReporteVolumenRef(dataConnect, { ...variables, offset: 0 }),
      {
        onDatos: (data) => {
          const version = ++secuencia;
          void completarResto(
            data.comandas,
            async (offset) => (await getReporteVolumen(dataConnect, { ...variables, offset }, opciones)).data.comandas,
          )
            .then((comandas) => {
              if (activo && version === secuencia) {
                onDatos(construirVolumen(comandas, variables.desde, variables.hasta, filtros.servicioId));
              }
            })
            .catch((error) => {
              if (activo && version === secuencia) onError?.(error);
            });
        },
        onError,
        respaldo,
      },
    );
    return () => { activo = false; secuencia++; cancelar(); };
  }

  if (vista === "servicio") {
    const vars = { ...variables, servicioId: filtros.servicioId || undefined };
    let ultimaResumen: GetReporteServiciosData | null = null;
    let ultimaDetalle: GetDetalleReporteServiciosData | null = null;
    const emitir = () => {
      if (!ultimaResumen || !ultimaDetalle) return;
      const version = ++secuencia;
      const r0 = ultimaResumen;
      const d0 = ultimaDetalle;
      void Promise.all([
        completarResto(r0.servicios, async (offset) => (await getReporteServicios(dataConnect, { ...vars, offset }, opciones)).data.servicios),
        completarResto(d0.detalles, async (offset) => (await getDetalleReporteServicios(dataConnect, { ...vars, offset }, opciones)).data.detalles),
      ])
        .then(([servicios, detalles]) => {
          if (activo && version === secuencia) onDatos(construirServicios(servicios, detalles));
        })
        .catch((error) => {
          if (activo && version === secuencia) onError?.(error);
        });
    };
    const c1 = suscribirConsulta(
      () => getReporteServiciosRef(dataConnect, { ...vars, offset: 0 }),
      { onDatos: (d) => { ultimaResumen = d; emitir(); }, onError, respaldo },
    );
    const c2 = suscribirConsulta(
      () => getDetalleReporteServiciosRef(dataConnect, { ...vars, offset: 0 }),
      { onDatos: (d) => { ultimaDetalle = d; emitir(); }, onError, refrescarAlVolver: false },
    );
    return () => { activo = false; secuencia++; c1(); c2(); };
  }

  if (vista !== "cliente") {
    onError?.(new Error("Vista no disponible."));
    return () => {};
  }

  let ultimaCuentas: GetReporteCuentasData | null = null;
  let ultimaDetalle: GetDetalleReporteCuentasData | null = null;
  const emitir = () => {
    if (!ultimaCuentas || !ultimaDetalle) return;
    const version = ++secuencia;
    const c0 = ultimaCuentas;
    const d0 = ultimaDetalle;
    void Promise.all([
      completarResto(c0.cuentas, async (offset) => (await getReporteCuentas(dataConnect, { ...variables, offset }, opciones)).data.cuentas),
      completarResto(c0.prendas, async (offset) => (await getReporteCuentas(dataConnect, { ...variables, offset }, opciones)).data.prendas),
      completarResto(d0.comandas, async (offset) => (await getDetalleReporteCuentas(dataConnect, { ...variables, offset }, opciones)).data.comandas),
    ])
      .then(([cuentas, prendas, comandas]) => {
        if (activo && version === secuencia) onDatos(construirCuentas(cuentas, prendas, comandas));
      })
      .catch((error) => {
        if (activo && version === secuencia) onError?.(error);
      });
  };
  const c1 = suscribirConsulta(
    () => getReporteCuentasRef(dataConnect, { ...variables, offset: 0 }),
    { onDatos: (d) => { ultimaCuentas = d; emitir(); }, onError, respaldo },
  );
  const c2 = suscribirConsulta(
    () => getDetalleReporteCuentasRef(dataConnect, { ...variables, offset: 0 }),
    { onDatos: (d) => { ultimaDetalle = d; emitir(); }, onError, refrescarAlVolver: false },
  );
  return () => { activo = false; secuencia++; c1(); c2(); };
}
