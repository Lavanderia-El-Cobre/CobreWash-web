import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;


export enum ClaseMovimiento {
  COMPRA = "COMPRA",
  AJUSTE_CONTEO = "AJUSTE_CONTEO",
  STOCK_INICIAL = "STOCK_INICIAL",
  CONSUMO = "CONSUMO",
  OTRO = "OTRO",
};

export enum ComandaEstado {
  PENDIENTE = "PENDIENTE",
  EN_PROCESO = "EN_PROCESO",
  FINALIZADA = "FINALIZADA",
  ENTREGADA = "ENTREGADA",
  ANULADA = "ANULADA",
};

export enum DerechoPrivacidad {
  ACCESO = "ACCESO",
  RECTIFICACION = "RECTIFICACION",
  SUPRESION = "SUPRESION",
  OPOSICION = "OPOSICION",
  BLOQUEO = "BLOQUEO",
  PORTABILIDAD = "PORTABILIDAD",
  REVOCACION = "REVOCACION",
};

export enum EstadoConteoInventario {
  PENDIENTE = "PENDIENTE",
  APROBADO = "APROBADO",
  RECHAZADO = "RECHAZADO",
};

export enum EstadoDerecho {
  RECIBIDA = "RECIBIDA",
  VERIFICACION = "VERIFICACION",
  EN_GESTION = "EN_GESTION",
  RESPONDIDA = "RESPONDIDA",
};

export enum EstadoVehiculo {
  APTO = "APTO",
  CON_OBSERVACIONES = "CON_OBSERVACIONES",
  NO_APTO = "NO_APTO",
};

export enum IncidenciaEstado {
  ABIERTA = "ABIERTA",
  EN_REVISION = "EN_REVISION",
  RESUELTA = "RESUELTA",
};

export enum MomentoInspeccion {
  ANTES = "ANTES",
  DESPUES = "DESPUES",
};

export enum OrigenDato {
  REAL = "REAL",
  SIMULADO = "SIMULADO",
};

export enum SalidaVehiculoEstado {
  PROGRAMADA = "PROGRAMADA",
  EN_SERVICIO = "EN_SERVICIO",
  FINALIZADA = "FINALIZADA",
  CANCELADA = "CANCELADA",
};

export enum SolicitudContactoEstado {
  RECIBIDA = "RECIBIDA",
  EN_REVISION = "EN_REVISION",
  ATENDIDA = "ATENDIDA",
};

export enum TipoCliente {
  HOTEL = "HOTEL",
  PARTICULAR = "PARTICULAR",
};

export enum TipoMovimiento {
  ENTRADA = "ENTRADA",
  SALIDA = "SALIDA",
};

export enum UnidadCobro {
  PRENDA = "PRENDA",
  KILO = "KILO",
};



export interface AceptarCondicionesVigentesData {
  usuario_update?: Usuario_Key | null;
}

export interface AceptarCondicionesVigentesVariables {
  versionPrivacidad: string;
  versionTerminos: string;
}

export interface ActuacionDerecho_Key {
  id: UUIDString;
  __typename?: 'ActuacionDerecho_Key';
}

export interface ActualizarEstadoIncidenciaData {
  incidenciaComanda_update?: IncidenciaComanda_Key | null;
}

export interface ActualizarEstadoIncidenciaVariables {
  id: UUIDString;
  estado: IncidenciaEstado;
}

export interface ActualizarEstadoSolicitudContactoData {
  solicitudContacto_update?: SolicitudContacto_Key | null;
}

export interface ActualizarEstadoSolicitudContactoVariables {
  id: UUIDString;
  estado: SolicitudContactoEstado;
}

export interface ActualizarInsumoData {
  insumo_update?: Insumo_Key | null;
}

export interface ActualizarInsumoVariables {
  id: UUIDString;
  nombre: string;
  unidadMedida: string;
  stockMinimo: number;
  activo: boolean;
}

export interface ActualizarUsuarioData {
  usuario_update?: Usuario_Key | null;
}

export interface ActualizarUsuarioVariables {
  id: string;
  rolId: UUIDString;
  nombre: string;
  apellido?: string | null;
  telefono?: string | null;
  activo: boolean;
}

export interface ActualizarVehiculoData {
  vehiculo_update?: Vehiculo_Key | null;
}

export interface ActualizarVehiculoVariables {
  id: UUIDString;
  patente: string;
  marca: string;
  modelo: string;
  anio?: number | null;
  descripcion?: string | null;
  activo: boolean;
}

export interface AdjuntarFotoInspeccionFlotaData {
  fotoInspeccionVehiculo_insert: FotoInspeccionVehiculo_Key;
}

export interface AdjuntarFotoInspeccionFlotaVariables {
  inspeccionId: UUIDString;
  rutaStorage: string;
  descripcion?: string | null;
  orden?: number | null;
}

export interface AgregarComandaDetalleData {
  comandaDetalle_insert: ComandaDetalle_Key;
}

export interface AgregarComandaDetalleVariables {
  comandaId: UUIDString;
  tipoPrendaId: UUIDString;
  tipoServicioId: UUIDString;
  cantidad: number;
  detalle?: string | null;
  precioUnitario: number;
  subtotal: number;
}

export interface AgregarComentarioComandaData {
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
}

export interface AgregarComentarioComandaVariables {
  comandaId: UUIDString;
  texto: string;
}

export interface AgregarFotoInspeccionVehiculoData {
  fotoInspeccionVehiculo_insert: FotoInspeccionVehiculo_Key;
}

export interface AgregarFotoInspeccionVehiculoVariables {
  inspeccionId: UUIDString;
  rutaStorage: string;
  descripcion?: string | null;
  orden: number;
}

export interface AlertaInventario_Key {
  id: UUIDString;
  __typename?: 'AlertaInventario_Key';
}

export interface AnularComandaData {
  comanda_update?: Comanda_Key | null;
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
}

export interface AnularComandaVariables {
  id: UUIDString;
  motivoAnulacion: string;
}

export interface AprobarConteoInventarioData {
  conteoInventario_update?: ConteoInventario_Key | null;
  insumo_update?: Insumo_Key | null;
  movimientoInventario_insert: MovimientoInventario_Key;
}

export interface AprobarConteoInventarioVariables {
  id: UUIDString;
  motivo: string;
}

export interface AsociarFlujoComandaPendienteData {
  comandaEtapa_insertMany: ComandaEtapa_Key[];
}

export interface AsociarFlujoComandaPendienteVariables {
  id: UUIDString;
}

export interface AutoAsignarComandaOperarioData {
  comandaEtapa_updateMany: number;
}

export interface AutoAsignarComandaOperarioVariables {
  comandaId: UUIDString;
}

export interface AutorizarGestionPrivacidadData {
}

export interface AutorizarModuloIaData {
  yo?: {
    id: string;
    activo: boolean;
    rol: {
      nombre: string;
    };
  } & Usuario_Key;
}

export interface Aviso_Key {
  id: UUIDString;
  __typename?: 'Aviso_Key';
}

export interface BorrarSimulacionIaData {
  produccionSimulada_deleteMany: number;
  conteoInventario_deleteMany: number;
  movimientoInventario_deleteMany: number;
  simulacionIa_delete?: SimulacionIa_Key | null;
}

export interface BorrarSimulacionIaVariables {
  id: UUIDString;
}

export interface BorrarSimulacionesIaData {
  produccionSimulada_deleteMany: number;
  conteoInventario_deleteMany: number;
  movimientoInventario_deleteMany: number;
  simulacionIa_deleteMany: number;
}

export interface Cliente_Key {
  id: UUIDString;
  __typename?: 'Cliente_Key';
}

export interface ComandaDetalle_Key {
  id: UUIDString;
  __typename?: 'ComandaDetalle_Key';
}

export interface ComandaEtapa_Key {
  comandaId: UUIDString;
  etapaId: UUIDString;
  __typename?: 'ComandaEtapa_Key';
}

export interface ComandaHistorialEstado_Key {
  id: UUIDString;
  __typename?: 'ComandaHistorialEstado_Key';
}

export interface ComandaNotificacion_Key {
  id: UUIDString;
  __typename?: 'ComandaNotificacion_Key';
}

export interface ComandaVinculada_Key {
  usuarioId: string;
  comandaId: UUIDString;
  __typename?: 'ComandaVinculada_Key';
}

export interface Comanda_Key {
  id: UUIDString;
  __typename?: 'Comanda_Key';
}

export interface CompletarEtapaComandaData {
  comandaEtapa_update?: ComandaEtapa_Key | null;
  siguiente: number;
  comanda_update?: Comanda_Key | null;
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
  notificacion?: number | null;
}

export interface CompletarEtapaComandaMovilData {
  comandaEtapa_update?: ComandaEtapa_Key | null;
  siguiente: number;
  comanda_update?: Comanda_Key | null;
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
  notificacion?: number | null;
  operacion: OperacionMovil_Key;
}

export interface CompletarEtapaComandaMovilVariables {
  comandaId: UUIDString;
  etapaId: UUIDString;
  orden: number;
  estadoComanda: ComandaEstado;
  idOperacion: UUIDString;
  ocurridoEn: TimestampString;
  relojDudoso?: boolean;
}

export interface CompletarEtapaComandaVariables {
  comandaId: UUIDString;
  etapaId: UUIDString;
  orden: number;
  estadoComanda: ComandaEstado;
}

export interface ConfiguracionIa_Key {
  id: string;
  __typename?: 'ConfiguracionIa_Key';
}

export interface ConfigurarEtapaProduccionData {
  etapaProduccion_update?: EtapaProduccion_Key | null;
}

export interface ConfigurarEtapaProduccionVariables {
  id: UUIDString;
  nombre: string;
  descripcion?: string | null;
  tiempoEstimadoMin?: number | null;
}

export interface ConfigurarLimitesEtapasData {
  recepcion?: EtapaProduccion_Key | null;
  lavado?: EtapaProduccion_Key | null;
  secado?: EtapaProduccion_Key | null;
  planchado?: EtapaProduccion_Key | null;
  entrega?: EtapaProduccion_Key | null;
}

export interface ConfigurarLimitesEtapasVariables {
  recepcion: number;
  lavado: number;
  secado: number;
  planchado: number;
  entrega: number;
}

export interface ContarLimitesContactoVencidosData {
  limiteContactos: ({
    _count: number;
  })[];
}

export interface ContarLimitesContactoVencidosVariables {
  antesDe: TimestampString;
}

export interface ConteoInventario_Key {
  id: UUIDString;
  __typename?: 'ConteoInventario_Key';
}

export interface CrearAvisoData {
  aviso_insert: Aviso_Key;
}

export interface CrearAvisoVariables {
  titulo: string;
  contenido: string;
  rolDestinatarioId?: UUIDString | null;
}

export interface CrearClienteAdministradoData {
  usuario_insert: Usuario_Key;
  cliente_insert: Cliente_Key;
}

export interface CrearClienteAdministradoVariables {
  id: string;
  crearFicha?: boolean;
  rut: string;
  nombre: string;
  apellido: string;
  telefono?: string | null;
  email: string;
  direccion?: string | null;
  tipoCliente: TipoCliente;
}

export interface CrearClienteComandaData {
  cliente_insert: Cliente_Key;
}

export interface CrearClienteComandaVariables {
  nombre: string;
  tipoCliente: TipoCliente;
  rut?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
}

export interface CrearClienteConCuentaData {
  usuario_insert: Usuario_Key;
  cliente_insert: Cliente_Key;
}

export interface CrearClienteConCuentaVariables {
  usuarioId: string;
  nombreUsuario: string;
  apellidoUsuario?: string | null;
  nombre: string;
  tipoCliente: TipoCliente;
  rut?: string | null;
  telefono?: string | null;
  email: string;
  direccion?: string | null;
}

export interface CrearComandaData {
  comanda_insert: Comanda_Key;
  comandaEtapa_insertMany: ComandaEtapa_Key[];
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
}

export interface CrearComandaVariables {
  numeroComanda: string;
  clienteId: UUIDString;
  empresa?: string | null;
  proyecto?: string | null;
  valorTotal: number;
  observaciones?: string | null;
}

export interface CrearInsumoData {
  insumo_insert: Insumo_Key;
  movimientoInventario_insert: MovimientoInventario_Key;
}

export interface CrearInsumoVariables {
  nombre: string;
  unidadMedida: string;
  stockInicial: number;
  stockMinimo: number;
}

export interface CrearSalidaVehiculoData {
  bloqueo?: Vehiculo_Key | null;
  salidaVehiculo_insert: SalidaVehiculo_Key;
}

export interface CrearSalidaVehiculoVariables {
  vehiculoId: UUIDString;
  repartidorId: string;
  observaciones?: string | null;
}

export interface CrearTipoPrendaData {
  tipoPrenda_insert: TipoPrenda_Key;
}

export interface CrearTipoPrendaVariables {
  nombre: string;
}

export interface CrearTipoServicioData {
  tipoServicio_insert: TipoServicio_Key;
}

export interface CrearTipoServicioVariables {
  nombre: string;
  precioBase: number;
}

export interface CrearUsuarioAdministradoData {
  usuario_insert: Usuario_Key;
}

export interface CrearUsuarioAdministradoVariables {
  id: string;
  rolId: UUIDString;
  rut: string;
  nombre: string;
  apellido: string;
  telefono?: string | null;
  email: string;
}

export interface CrearVehiculoData {
  vehiculo_insert: Vehiculo_Key;
}

export interface CrearVehiculoVariables {
  patente: string;
  marca: string;
  modelo: string;
  anio?: number | null;
  descripcion?: string | null;
}

export interface DiagnosticoComandasData {
  tipoPrendas: ({
    id: UUIDString;
    nombre: string;
    activo: boolean;
  } & TipoPrenda_Key)[];
  tipoServicios: ({
    id: UUIDString;
    nombre: string;
    activo: boolean;
    precioBase: number;
  } & TipoServicio_Key)[];
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    valorTotal: number;
    comandaDetalles_on_comanda: ({
      id: UUIDString;
      cantidad: number;
      precioUnitario: number;
      subtotal: number;
      tipoPrenda: {
        id: UUIDString;
        nombre: string;
      } & TipoPrenda_Key;
      tipoServicio: {
        id: UUIDString;
        nombre: string;
      } & TipoServicio_Key;
    } & ComandaDetalle_Key)[];
  } & Comanda_Key)[];
}

export interface EditarComandaData {
  comanda_update?: Comanda_Key | null;
}

export interface EditarComandaVariables {
  id: UUIDString;
  valorTotal: number;
  empresa?: string | null;
  proyecto?: string | null;
  observaciones?: string | null;
}

export interface EditarFichaClienteData {
  cliente_update?: Cliente_Key | null;
}

export interface EditarFichaClienteVariables {
  id: UUIDString;
  nombre: string;
  tipoCliente: TipoCliente;
  rut?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
}

export interface EditarVehiculoFlotaData {
  vehiculo_update?: Vehiculo_Key | null;
}

export interface EditarVehiculoFlotaVariables {
  id: UUIDString;
  patente: string;
  marca: string;
  modelo: string;
  anio?: number | null;
  descripcion?: string | null;
  activo: boolean;
}

export interface EliminarDetallesComandaData {
  comandaDetalle_deleteMany: number;
}

export interface EliminarDetallesComandaVariables {
  comandaId: UUIDString;
}

export interface EliminarTasaConsumoData {
  tasaConsumo_delete?: TasaConsumo_Key | null;
}

export interface EliminarTasaConsumoVariables {
  tipoServicioId: UUIDString;
  insumoId: UUIDString;
}

export interface EntregarComandaData {
  comanda_update?: Comanda_Key | null;
  entrega: number;
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
  problemasResueltos: number;
  comandaNotificacion_insert: ComandaNotificacion_Key;
}

export interface EntregarComandaMovilData {
  comanda_update?: Comanda_Key | null;
  entrega: number;
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
  problemasResueltos: number;
  comandaNotificacion_insert: ComandaNotificacion_Key;
  operacion: OperacionMovil_Key;
}

export interface EntregarComandaMovilVariables {
  id: UUIDString;
  detalle?: string | null;
  idOperacion: UUIDString;
  ocurridoEn: TimestampString;
  relojDudoso?: boolean;
}

export interface EntregarComandaVariables {
  id: UUIDString;
  detalle?: string | null;
}

export interface EtapaProduccion_Key {
  id: UUIDString;
  __typename?: 'EtapaProduccion_Key';
}

export interface FotoInspeccionVehiculo_Key {
  id: UUIDString;
  __typename?: 'FotoInspeccionVehiculo_Key';
}

export interface GestionarSolicitudDerechoData {
  solicitudDerecho_update?: SolicitudDerecho_Key | null;
  actuacionDerecho_insert: ActuacionDerecho_Key;
}

export interface GestionarSolicitudDerechoVariables {
  id: UUIDString;
  revision: number;
  actorId: string;
  estado: EstadoDerecho;
  nota: string;
  evidenciaIdentidad: string;
  evidenciaEnvio: string;
}

export interface GetAvisosAdministracionData {
  avisos: ({
    id: UUIDString;
    titulo: string;
    contenido: string;
    fechaPublicacion: TimestampString;
    autor: {
      nombre: string;
      apellido?: string | null;
    };
    rolDestinatario?: {
      nombre: string;
    };
  } & Aviso_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface GetAvisosAdministracionVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetAvisosParaEquipoData {
  avisos: ({
    id: UUIDString;
    titulo: string;
    contenido: string;
    fechaPublicacion: TimestampString;
    autor: {
      nombre: string;
      apellido?: string | null;
    };
    rolDestinatario?: {
      nombre: string;
    };
  } & Aviso_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface GetAvisosParaEquipoVariables {
  rol: string;
  limit?: number | null;
  offset?: number | null;
}

export interface GetCatalogosComandaData {
  tipoServicios: ({
    id: UUIDString;
    nombre: string;
    precioBase: number;
    precioKg: number;
    unidadCobro: UnidadCobro;
  } & TipoServicio_Key)[];
  tipoPrendas: ({
    id: UUIDString;
    nombre: string;
  } & TipoPrenda_Key)[];
  clientes: ({
    id: UUIDString;
    rut?: string | null;
    nombre: string;
    tipoCliente: TipoCliente;
    telefono?: string | null;
    email?: string | null;
    direccion?: string | null;
  } & Cliente_Key)[];
}

export interface GetComandaDetalleData {
  comanda?: {
    id: UUIDString;
    codigoQr: UUIDString;
    actualizadoEn: TimestampString;
    numeroComanda: string;
    estado: ComandaEstado;
    valorTotal: number;
    modalidadCobro: UnidadCobro;
    precioKg?: number | null;
    empresa?: string | null;
    proyecto?: string | null;
    observaciones?: string | null;
    motivoAnulacion?: string | null;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    cliente: {
      id: UUIDString;
      nombre: string;
      rut?: string | null;
      telefono?: string | null;
      email?: string | null;
      tipoCliente: TipoCliente;
      direccion?: string | null;
    } & Cliente_Key;
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      descripcionEtapa?: string | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      fechaCompletado?: TimestampString | null;
      operario?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      asignadoA?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      etapa: {
        nombre: string;
        orden: number;
        descripcion?: string | null;
        tiempoEstimadoMin?: number | null;
      };
    })[];
    comandaDetalles_on_comanda: ({
      id: UUIDString;
      cantidad: number;
      detalle?: string | null;
      pesoKg?: number | null;
      precioUnitario: number;
      subtotal: number;
      tipoPrenda: {
        id: UUIDString;
        nombre: string;
      } & TipoPrenda_Key;
      tipoServicio: {
        id: UUIDString;
        nombre: string;
      } & TipoServicio_Key;
    } & ComandaDetalle_Key)[];
    comandaHistorialEstados_on_comanda: ({
      id: UUIDString;
      estadoAnterior?: ComandaEstado | null;
      estadoNuevo: ComandaEstado;
      fecha: TimestampString;
      motivo?: string | null;
      usuario?: {
        nombre: string;
      };
    } & ComandaHistorialEstado_Key)[];
    incidenciaComandas_on_comanda: ({
      id: UUIDString;
      motivo: string;
      descripcion?: string | null;
      estado: IncidenciaEstado;
      fecha: TimestampString;
      reportadaPor: {
        id: string;
        nombre: string;
      } & Usuario_Key;
    } & IncidenciaComanda_Key)[];
  } & Comanda_Key;
}

export interface GetComandaDetalleOperarioData {
  comanda?: {
    id: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    actualizadoEn: TimestampString;
    observaciones?: string | null;
    cliente: {
      nombre: string;
    };
    comandaDetalles_on_comanda: ({
      cantidad: number;
      detalle?: string | null;
      pesoKg?: number | null;
      tipoPrenda: {
        nombre: string;
      };
      tipoServicio: {
        nombre: string;
      };
    })[];
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      descripcionEtapa?: string | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      fechaCompletado?: TimestampString | null;
      operario?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      asignadoA?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      etapa: {
        nombre: string;
        orden: number;
        descripcion?: string | null;
        tiempoEstimadoMin?: number | null;
      };
    })[];
    comandaHistorialEstados_on_comanda: ({
      estadoNuevo: ComandaEstado;
      fecha: TimestampString;
      motivo?: string | null;
      usuario?: {
        nombre: string;
      };
    })[];
    incidenciaComandas_on_comanda: ({
      id: UUIDString;
      motivo: string;
      descripcion?: string | null;
      estado: IncidenciaEstado;
      fecha: TimestampString;
      reportadaPor: {
        id: string;
        nombre: string;
      } & Usuario_Key;
    } & IncidenciaComanda_Key)[];
  } & Comanda_Key;
}

export interface GetComandaDetalleOperarioVariables {
  id: UUIDString;
}

export interface GetComandaDetalleVariables {
  id: UUIDString;
}

export interface GetComandaOperativaPorQrData {
  comanda?: {
    id: UUIDString;
    codigoQr: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    actualizadoEn: TimestampString;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    cliente: {
      id: UUIDString;
      nombre: string;
      tipoCliente: TipoCliente;
    } & Cliente_Key;
    comandaDetalles_on_comanda: ({
      id: UUIDString;
      cantidad: number;
      pesoKg?: number | null;
      detalle?: string | null;
      tipoPrenda: {
        nombre: string;
      };
      tipoServicio: {
        nombre: string;
      };
    } & ComandaDetalle_Key)[];
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      descripcionEtapa?: string | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      fechaCompletado?: TimestampString | null;
      operario?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      asignadoA?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      etapa: {
        nombre: string;
        orden: number;
        descripcion?: string | null;
        tiempoEstimadoMin?: number | null;
      };
    })[];
  } & Comanda_Key;
}

export interface GetComandaOperativaPorQrVariables {
  codigoQr: UUIDString;
}

export interface GetComandaPorQrData {
  comanda?: {
    id: UUIDString;
    codigoQr: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    actualizadoEn: TimestampString;
    comandaDetalles_on_comanda: ({
      cantidad: number;
      pesoKg?: number | null;
      tipoPrenda: {
        nombre: string;
      };
      tipoServicio: {
        nombre: string;
      };
    })[];
  } & Comanda_Key;
}

export interface GetComandaPorQrVariables {
  codigoQr: UUIDString;
}

export interface GetComandasActivasCountData {
  pendientes: ({
    _count: number;
  })[];
  enProceso: ({
    _count: number;
  })[];
}

export interface GetComandasPaginadasData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    actualizadoEn: TimestampString;
    codigoQr: UUIDString;
    estado: ComandaEstado;
    valorTotal: number;
    modalidadCobro: UnidadCobro;
    precioKg?: number | null;
    empresa?: string | null;
    proyecto?: string | null;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    observaciones?: string | null;
    motivoAnulacion?: string | null;
    cliente: {
      id: UUIDString;
      nombre: string;
      telefono?: string | null;
      email?: string | null;
      tipoCliente: TipoCliente;
      direccion?: string | null;
    } & Cliente_Key;
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      descripcionEtapa?: string | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      fechaCompletado?: TimestampString | null;
      operario?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      asignadoA?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      etapa: {
        nombre: string;
        orden: number;
        descripcion?: string | null;
        tiempoEstimadoMin?: number | null;
      };
    })[];
    comandaDetalles_on_comanda: ({
      cantidad: number;
      detalle?: string | null;
      pesoKg?: number | null;
      precioUnitario: number;
      subtotal: number;
      tipoPrenda: {
        nombre: string;
      };
      tipoServicio: {
        nombre: string;
      };
    })[];
  } & Comanda_Key)[];
  total: ({
    _count: number;
  })[];
  pendientes: ({
    _count: number;
  })[];
  enProceso: ({
    _count: number;
  })[];
  finalizadas: ({
    _count: number;
  })[];
  entregadas: ({
    _count: number;
  })[];
  anuladas: ({
    _count: number;
  })[];
}

export interface GetComandasPaginadasVariables {
  limit?: number | null;
  offset?: number | null;
  estados?: ComandaEstado[] | null;
  cliente?: string | null;
  fechaDesde?: TimestampString | null;
  fechaHasta?: TimestampString | null;
  fechaHastaExclusiva?: TimestampString | null;
}

export interface GetComandasParaAlertasData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      asignadoA?: {
        nombre: string;
        apellido?: string | null;
      };
      etapa: {
        nombre: string;
        orden: number;
        tiempoEstimadoMin?: number | null;
      };
    })[];
  } & Comanda_Key)[];
}

export interface GetComandasParaAlertasVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetComandasParaEntregaData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    empresa?: string | null;
    proyecto?: string | null;
    observaciones?: string | null;
    fechaEntregaEstimada?: TimestampString | null;
    cliente: {
      nombre: string;
      tipoCliente: TipoCliente;
      telefono?: string | null;
      direccion?: string | null;
    };
    prendas: ({
      cantidad: number;
      tipoPrenda: {
        nombre: string;
      };
    })[];
    problemas: ({
      id: UUIDString;
      motivo: string;
      descripcion?: string | null;
      estado: IncidenciaEstado;
      fecha: TimestampString;
      reportadaPor: {
        nombre: string;
        apellido?: string | null;
      };
    } & IncidenciaComanda_Key)[];
  } & Comanda_Key)[];
  misEntregas: ({
    id: UUIDString;
    fecha: TimestampString;
    motivo?: string | null;
    comanda: {
      id: UUIDString;
      numeroComanda: string;
      cliente: {
        nombre: string;
      };
    } & Comanda_Key;
  } & ComandaHistorialEstado_Key)[];
}

export interface GetComandasParaEntregaVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetComprobanteDerechoData {
  solicitudDerecho?: {
    id: UUIDString;
    secretoHash: string;
    contenidoHash: string;
    estado: EstadoDerecho;
    creadoEn: TimestampString;
    objetivoAtencion: TimestampString;
  } & SolicitudDerecho_Key;
}

export interface GetComprobanteDerechoVariables {
  id: UUIDString;
}

export interface GetConsumoPrendasIaData {
  tipoPrendas: ({
    id: UUIDString;
    nombre: string;
    factorConsumo: number;
  } & TipoPrenda_Key)[];
  comandaDetalles: ({
    tipoPrendaId: UUIDString;
    tipoServicioId: UUIDString;
    pesoKg?: number | null;
  })[];
}

export interface GetConsumoPrendasIaVariables {
  desde: TimestampString;
}

export interface GetConteosInventarioData {
  conteoInventarios: ({
    id: UUIDString;
    cantidadContada: number;
    stockSistema: number;
    revisionStock: number;
    estado: EstadoConteoInventario;
    creadoEn: TimestampString;
    resueltoEn?: TimestampString | null;
    motivoResolucion?: string | null;
    insumo: {
      id: UUIDString;
      nombre: string;
      unidadMedida: string;
      stockActual: number;
      revisionStock: number;
      activo: boolean;
    } & Insumo_Key;
    registradoPor: {
      id: string;
      nombre: string;
      apellido?: string | null;
    } & Usuario_Key;
    resueltoPor?: {
      id: string;
      nombre: string;
      apellido?: string | null;
    } & Usuario_Key;
  } & ConteoInventario_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface GetConteosInventarioVariables {
  estado?: EstadoConteoInventario | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetDatosEntrenamientoIaData {
  configuracionIa?: {
    margenSeguridad: number;
    lambda: number;
    incluirSimulado: boolean;
  };
  tasaConsumos: ({
    tipoServicioId: UUIDString;
    insumoId: UUIDString;
    tasaInicial: number;
    tasaActual: number;
    unidad: string;
    fuente?: string | null;
    tipoServicio: {
      nombre: string;
    };
  } & TasaConsumo_Key)[];
  insumos: ({
    id: UUIDString;
    nombre: string;
    unidadMedida: string;
  } & Insumo_Key)[];
  conteoInventarios: ({
    insumoId: UUIDString;
    cantidadContada: number;
    creadoEn: TimestampString;
    fechaConteo?: TimestampString | null;
    origen: OrigenDato;
  })[];
  movimientoInventarios: ({
    insumoId: UUIDString;
    fecha: TimestampString;
    cantidad: number;
    origen: OrigenDato;
    tipoMovimiento: TipoMovimiento;
    clase?: ClaseMovimiento | null;
    motivo?: string | null;
  })[];
  comandaDetalles: ({
    tipoServicioId: UUIDString;
    pesoKg?: number | null;
    tipoPrenda: {
      id: UUIDString;
      nombre: string;
      factorConsumo: number;
    } & TipoPrenda_Key;
    comanda: {
      fechaRecepcion: TimestampString;
    };
  })[];
  produccionSimuladas: ({
    tipoServicioId: UUIDString;
    fecha: TimestampString;
    kg: number;
  })[];
  modelos: ({
    _count: number;
  })[];
}

export interface GetDetalleReporteCuentasData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    valorTotal: number;
    empresa?: string | null;
    cliente: {
      id: UUIDString;
      nombre: string;
    } & Cliente_Key;
    prendas: ({
      cantidad_sum?: number | null;
    })[];
  } & Comanda_Key)[];
}

export interface GetDetalleReporteCuentasVariables {
  desde: TimestampString;
  hasta: TimestampString;
  clienteId?: UUIDString | null;
  empresa?: string | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetDetalleReporteServiciosData {
  detalles: ({
    id: UUIDString;
    cantidad: number;
    subtotal: number;
    pesoKg?: number | null;
    tipoServicio: {
      id: UUIDString;
      nombre: string;
    } & TipoServicio_Key;
    tipoPrenda: {
      nombre: string;
    };
    comanda: {
      id: UUIDString;
      numeroComanda: string;
      estado: ComandaEstado;
      fechaRecepcion: TimestampString;
      empresa?: string | null;
      cliente: {
        id: UUIDString;
        nombre: string;
      } & Cliente_Key;
    } & Comanda_Key;
  } & ComandaDetalle_Key)[];
}

export interface GetDetalleReporteServiciosVariables {
  desde: TimestampString;
  hasta: TimestampString;
  clienteId?: UUIDString | null;
  empresa?: string | null;
  servicioId?: UUIDString | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetEtapasProduccionData {
  etapaProduccions: ({
    id: UUIDString;
    nombre: string;
    orden: number;
    descripcion?: string | null;
    tiempoEstimadoMin?: number | null;
  } & EtapaProduccion_Key)[];
}

export interface GetFactoresPrendaIaData {
  tipoPrendas: ({
    id: UUIDString;
    nombre: string;
    factorConsumo: number;
  } & TipoPrenda_Key)[];
}

export interface GetFichasClientesData {
  clientes: ({
    id: UUIDString;
    rut?: string | null;
    nombre: string;
    tipoCliente: TipoCliente;
    telefono?: string | null;
    email?: string | null;
    direccion?: string | null;
    creadoEn: TimestampString;
    comandas_on_cliente: ({
      id: UUIDString;
      estado: ComandaEstado;
      valorTotal: number;
      fechaRecepcion: TimestampString;
      comandaDetalles_on_comanda: ({
        cantidad: number;
      })[];
    } & Comanda_Key)[];
  } & Cliente_Key)[];
}

export interface GetFiltrosReportesData {
  clientes: ({
    id: UUIDString;
    nombre: string;
  } & Cliente_Key)[];
  empresas: ({
    empresa?: string | null;
  })[];
  servicios: ({
    id: UUIDString;
    nombre: string;
  } & TipoServicio_Key)[];
}

export interface GetFiltrosReportesVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetFlotaVehiculosData {
  vehiculos: ({
    id: UUIDString;
    patente: string;
    marca: string;
    modelo: string;
    anio?: number | null;
    descripcion?: string | null;
    activo: boolean;
    creadoEn: TimestampString;
  } & Vehiculo_Key)[];
  conductores: ({
    id: string;
    rut?: string | null;
    nombre: string;
    apellido?: string | null;
    email: string;
    telefono?: string | null;
    rol: {
      nombre: string;
    };
  } & Usuario_Key)[];
  salidas: ({
    id: UUIDString;
    estado: SalidaVehiculoEstado;
    fechaSalida?: TimestampString | null;
    fechaRetorno?: TimestampString | null;
    observaciones?: string | null;
    creadoEn: TimestampString;
    vehiculo: {
      id: UUIDString;
      patente: string;
      marca: string;
      modelo: string;
      anio?: number | null;
      activo: boolean;
    } & Vehiculo_Key;
    repartidor: {
      id: string;
      rut?: string | null;
      nombre: string;
      apellido?: string | null;
      email: string;
      telefono?: string | null;
      rol: {
        nombre: string;
      };
    } & Usuario_Key;
    inspecciones: ({
      id: UUIDString;
      momento: MomentoInspeccion;
      estadoVehiculo: EstadoVehiculo;
      kilometraje: number;
      observaciones?: string | null;
      registradoEn: TimestampString;
      fotos: ({
        id: UUIDString;
        rutaStorage: string;
        descripcion?: string | null;
        orden: number;
        creadoEn: TimestampString;
      } & FotoInspeccionVehiculo_Key)[];
    } & InspeccionVehiculo_Key)[];
  } & SalidaVehiculo_Key)[];
}

export interface GetFlotaVehiculosVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetHistorialAjustesIaData {
  modeloIas: ({
    id: UUIDString;
    version: string;
    fechaEntrenamiento: TimestampString;
    activo: boolean;
    mae?: number | null;
    mape?: number | null;
    desviacionRelativa?: number | null;
    observaciones: number;
    lambda?: number | null;
    margenSeguridad?: number | null;
    incluyeSimulado: boolean;
    tasasJson?: string | null;
    ejecutadoPor?: {
      nombre: string;
      apellido?: string | null;
    };
  } & ModeloIa_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface GetHistorialAjustesIaVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetHistorialInventarioData {
  movimientoInventarios: ({
    id: UUIDString;
    tipoMovimiento: TipoMovimiento;
    cantidad: number;
    motivo?: string | null;
    fecha: TimestampString;
    insumo: {
      id: UUIDString;
      nombre: string;
      unidadMedida: string;
    } & Insumo_Key;
    usuario?: {
      id: string;
      nombre: string;
      apellido?: string | null;
    } & Usuario_Key;
  } & MovimientoInventario_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface GetHistorialInventarioVariables {
  insumoId?: UUIDString | null;
  tipo?: TipoMovimiento | null;
  fechaDesde?: TimestampString | null;
  fechaHastaExclusiva?: TimestampString | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetHistorialVehiculosData {
  salidas: ({
    id: UUIDString;
    estado: SalidaVehiculoEstado;
    fechaSalida?: TimestampString | null;
    fechaRetorno?: TimestampString | null;
    observaciones?: string | null;
    creadoEn: TimestampString;
    vehiculo: {
      id: UUIDString;
      patente: string;
      marca: string;
      modelo: string;
      anio?: number | null;
      activo: boolean;
    } & Vehiculo_Key;
    repartidor: {
      id: string;
      rut?: string | null;
      nombre: string;
      apellido?: string | null;
      email: string;
      telefono?: string | null;
      rol: {
        nombre: string;
      };
    } & Usuario_Key;
    inspecciones: ({
      id: UUIDString;
      momento: MomentoInspeccion;
      estadoVehiculo: EstadoVehiculo;
      kilometraje: number;
      observaciones?: string | null;
      registradoEn: TimestampString;
      fotos: ({
        id: UUIDString;
        rutaStorage: string;
        descripcion?: string | null;
        orden: number;
        creadoEn: TimestampString;
      } & FotoInspeccionVehiculo_Key)[];
    } & InspeccionVehiculo_Key)[];
  } & SalidaVehiculo_Key)[];
}

export interface GetHistorialVehiculosVariables {
  vehiculoId?: UUIDString | null;
  repartidorId?: string | null;
  estado?: SalidaVehiculoEstado | null;
  desde?: TimestampString | null;
  hasta?: TimestampString | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetIncidenciasData {
  incidenciaComandas: ({
    id: UUIDString;
    motivo: string;
    descripcion?: string | null;
    estado: IncidenciaEstado;
    fecha: TimestampString;
    actualizadaEn: TimestampString;
    comanda: {
      id: UUIDString;
      numeroComanda: string;
      estado: ComandaEstado;
      cliente: {
        nombre: string;
      };
    } & Comanda_Key;
    reportadaPor: {
      id: string;
      nombre: string;
      apellido?: string | null;
    } & Usuario_Key;
  } & IncidenciaComanda_Key)[];
}

export interface GetInspeccionParaEvidenciasData {
  inspeccionVehiculo?: {
    id: UUIDString;
    salida: {
      repartidorId: string;
    };
  } & InspeccionVehiculo_Key;
}

export interface GetInspeccionParaEvidenciasVariables {
  id: UUIDString;
}

export interface GetInsumoPorQrData {
  insumo?: {
    id: UUIDString;
    codigoQr: UUIDString;
    nombre: string;
    unidadMedida: string;
    stockActual: number;
    stockMinimo: number;
    revisionStock: number;
    activo: boolean;
  } & Insumo_Key;
}

export interface GetInsumoPorQrVariables {
  codigoQr: UUIDString;
}

export interface GetInsumosImportacionIaData {
  insumos: ({
    id: UUIDString;
    nombre: string;
    unidadMedida: string;
  } & Insumo_Key)[];
}

export interface GetInsumosOperarioData {
  insumos: ({
    id: UUIDString;
    codigoQr: UUIDString;
    nombre: string;
    unidadMedida: string;
    stockActual: number;
    stockMinimo: number;
    activo: boolean;
    revisionStock: number;
  } & Insumo_Key)[];
}

export interface GetInsumosOperarioVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetInventarioData {
  insumos: ({
    id: UUIDString;
    codigoQr: UUIDString;
    nombre: string;
    unidadMedida: string;
    stockActual: number;
    stockMinimo: number;
    activo: boolean;
    creadoEn: TimestampString;
  } & Insumo_Key)[];
  movimientoInventarios: ({
    id: UUIDString;
    tipoMovimiento: TipoMovimiento;
    cantidad: number;
    motivo?: string | null;
    fecha: TimestampString;
    insumo: {
      id: UUIDString;
      nombre: string;
      unidadMedida: string;
    } & Insumo_Key;
    usuario?: {
      id: string;
      nombre: string;
      apellido?: string | null;
    } & Usuario_Key;
  } & MovimientoInventario_Key)[];
}

export interface GetLimiteContactoData {
  limiteContacto?: {
    id: string;
  } & LimiteContacto_Key;
}

export interface GetLimiteContactoVariables {
  id: string;
}

export interface GetMiComandaGuardadaData {
  comanda?: {
    id: UUIDString;
    numeroComanda: string;
  } & Comanda_Key;
}

export interface GetMiComandaGuardadaVariables {
  id: UUIDString;
}

export interface GetMiConteoInventarioData {
  conteoInventario?: {
    id: UUIDString;
    insumoId: UUIDString;
    cantidadContada: number;
    stockSistema: number;
    revisionStock: number;
    estado: EstadoConteoInventario;
    creadoEn: TimestampString;
  } & ConteoInventario_Key;
}

export interface GetMiConteoInventarioVariables {
  id: UUIDString;
}

export interface GetMiPerfilData {
  usuario?: {
    id: string;
    rut?: string | null;
    nombre: string;
    apellido?: string | null;
    email: string;
    telefono?: string | null;
    activo: boolean;
    creadoEn: TimestampString;
    versionPrivacidad?: string | null;
    versionTerminos?: string | null;
    rol: {
      id: UUIDString;
      nombre: string;
      descripcion?: string | null;
    } & Rol_Key;
    clientes_on_usuario: ({
      id: UUIDString;
      tipoCliente: TipoCliente;
      direccion?: string | null;
    } & Cliente_Key)[];
  } & Usuario_Key;
}

export interface GetMisComandasAsignadasData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    actualizadoEn: TimestampString;
    observaciones?: string | null;
    cliente: {
      nombre: string;
    };
    comandaDetalles_on_comanda: ({
      cantidad: number;
      detalle?: string | null;
      pesoKg?: number | null;
      tipoPrenda: {
        nombre: string;
      };
      tipoServicio: {
        nombre: string;
      };
    })[];
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      descripcionEtapa?: string | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      fechaCompletado?: TimestampString | null;
      operario?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      asignadoA?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      etapa: {
        nombre: string;
        orden: number;
        descripcion?: string | null;
        tiempoEstimadoMin?: number | null;
      };
    })[];
    comandaHistorialEstados_on_comanda: ({
      estadoNuevo: ComandaEstado;
      fecha: TimestampString;
      motivo?: string | null;
      usuario?: {
        nombre: string;
      };
    })[];
    incidenciaComandas_on_comanda: ({
      id: UUIDString;
      motivo: string;
      descripcion?: string | null;
      estado: IncidenciaEstado;
      fecha: TimestampString;
      reportadaPor: {
        id: string;
        nombre: string;
      } & Usuario_Key;
    } & IncidenciaComanda_Key)[];
  } & Comanda_Key)[];
}

export interface GetMisComandasAsignadasVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetMisComandasData {
  comandas: ({
    id: UUIDString;
    codigoQr: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    valorTotal: number;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    actualizadoEn: TimestampString;
    comandaDetalles_on_comanda: ({
      id: UUIDString;
      cantidad: number;
      pesoKg?: number | null;
      precioUnitario: number;
      subtotal: number;
      tipoPrenda: {
        nombre: string;
      };
      tipoServicio: {
        nombre: string;
      };
    } & ComandaDetalle_Key)[];
    comandaEtapas_on_comanda: ({
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      estado: EtapaEstado;
      fechaCompletado?: TimestampString | null;
      etapa: {
        nombre: string;
        orden: number;
      };
    })[];
  } & Comanda_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface GetMisComandasVariables {
  estado?: ComandaEstado | null;
  estados?: ComandaEstado[] | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetMisConteosInventarioData {
  conteoInventarios: ({
    id: UUIDString;
    insumoId: UUIDString;
    cantidadContada: number;
    stockSistema: number;
    estado: EstadoConteoInventario;
    creadoEn: TimestampString;
    motivoResolucion?: string | null;
  } & ConteoInventario_Key)[];
}

export interface GetMisConteosInventarioVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetMisSalidasVehiculoData {
  salidaVehiculos: ({
    id: UUIDString;
    estado: SalidaVehiculoEstado;
    fechaSalida?: TimestampString | null;
    fechaRetorno?: TimestampString | null;
    observaciones?: string | null;
    creadoEn: TimestampString;
    vehiculo: {
      id: UUIDString;
      patente: string;
      marca: string;
      modelo: string;
    } & Vehiculo_Key;
    inspeccionVehiculos_on_salida: ({
      id: UUIDString;
      momento: MomentoInspeccion;
      estadoVehiculo: EstadoVehiculo;
      kilometraje: number;
      observaciones?: string | null;
      registradoEn: TimestampString;
      fotoInspeccionVehiculos_on_inspeccion: ({
        id: UUIDString;
        rutaStorage: string;
        descripcion?: string | null;
        orden: number;
      } & FotoInspeccionVehiculo_Key)[];
    } & InspeccionVehiculo_Key)[];
  } & SalidaVehiculo_Key)[];
}

export interface GetModeloComandaIaData {
  configuracionIa?: {
    margenSeguridad: number;
  };
  tasaConsumos: ({
    tipoServicioId: UUIDString;
    insumoId: UUIDString;
    tasaInicial: number;
    tasaActual: number;
    unidad: string;
  } & TasaConsumo_Key)[];
  insumos: ({
    id: UUIDString;
    nombre: string;
    unidadMedida: string;
    stockActual: number;
  } & Insumo_Key)[];
  modeloVigente: ({
    desviacionRelativa?: number | null;
    tasasJson?: string | null;
  })[];
}

export interface GetMovimientoFlotaPorInspeccionData {
  inspeccionVehiculo?: {
    id: UUIDString;
    salidaId: UUIDString;
    momento: MomentoInspeccion;
    kilometraje: number;
  } & InspeccionVehiculo_Key;
}

export interface GetMovimientoFlotaPorInspeccionVariables {
  id: UUIDString;
}

export interface GetPanelIaData {
  configuracionIa?: {
    margenSeguridad: number;
    lambda: number;
    incluirSimulado: boolean;
    actualizadoEn: TimestampString;
  };
  tasaConsumos: ({
    tipoServicioId: UUIDString;
    insumoId: UUIDString;
    tasaInicial: number;
    tasaActual: number;
    unidad: string;
    fuente?: string | null;
    actualizadoEn: TimestampString;
    tipoServicio: {
      id: UUIDString;
      nombre: string;
    } & TipoServicio_Key;
    insumo: {
      id: UUIDString;
      nombre: string;
      unidadMedida: string;
    } & Insumo_Key;
  } & TasaConsumo_Key)[];
  modeloVigente: ({
    id: UUIDString;
    version: string;
    fechaEntrenamiento: TimestampString;
    mae?: number | null;
    mape?: number | null;
    desviacionRelativa?: number | null;
    observaciones: number;
    lambda?: number | null;
    margenSeguridad?: number | null;
    incluyeSimulado: boolean;
    tasasJson?: string | null;
  } & ModeloIa_Key)[];
  insumos: ({
    id: UUIDString;
    nombre: string;
    unidadMedida: string;
    stockActual: number;
    stockMinimo: number;
    revisionStock: number;
  } & Insumo_Key)[];
  tipoServicios: ({
    id: UUIDString;
    nombre: string;
    unidadCobro: UnidadCobro;
  } & TipoServicio_Key)[];
  conteosReales: ({
    _count: number;
  })[];
  conteosSimulados: ({
    _count: number;
  })[];
  ultimoConteoReal: ({
    fechaConteo?: TimestampString | null;
    creadoEn: TimestampString;
  })[];
  simulaciones: ({
    id: UUIDString;
    semanas: number;
    creadoEn: TimestampString;
    parametrosJson: string;
    tasasVerdaderasJson: string;
  } & SimulacionIa_Key)[];
}

export interface GetPanelProduccionData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    valorTotal: number;
    fechaRecepcion: TimestampString;
    actualizadoEn: TimestampString;
    cliente: {
      id: UUIDString;
      nombre: string;
      tipoCliente: TipoCliente;
    } & Cliente_Key;
    comandaDetalles_on_comanda: ({
      cantidad: number;
    })[];
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      fechaCompletado?: TimestampString | null;
      asignadoA?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      operario?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      etapa: {
        nombre: string;
        orden: number;
        tiempoEstimadoMin?: number | null;
      };
    })[];
    incidenciaComandas_on_comanda: ({
      id: UUIDString;
      estado: IncidenciaEstado;
    } & IncidenciaComanda_Key)[];
  } & Comanda_Key)[];
  pendientes: ({
    _count: number;
  })[];
  enProceso: ({
    _count: number;
  })[];
  listas: ({
    _count: number;
  })[];
}

export interface GetPanelProduccionVariables {
  limit?: number | null;
  offset?: number | null;
}

export interface GetPanelRepartidorData {
  vehiculos: ({
    id: UUIDString;
    patente: string;
    marca: string;
    modelo: string;
    anio?: number | null;
    descripcion?: string | null;
    enCurso: ({
      id: UUIDString;
      estado: SalidaVehiculoEstado;
      fechaSalida?: TimestampString | null;
      repartidor: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
    } & SalidaVehiculo_Key)[];
    recientes: ({
      inspecciones: ({
        kilometraje: number;
      })[];
    })[];
  } & Vehiculo_Key)[];
  misSalidas: ({
    id: UUIDString;
    estado: SalidaVehiculoEstado;
    fechaSalida?: TimestampString | null;
    fechaRetorno?: TimestampString | null;
    observaciones?: string | null;
    creadoEn: TimestampString;
    vehiculo: {
      id: UUIDString;
      patente: string;
      marca: string;
      modelo: string;
      anio?: number | null;
      activo: boolean;
    } & Vehiculo_Key;
    inspecciones: ({
      id: UUIDString;
      momento: MomentoInspeccion;
      estadoVehiculo: EstadoVehiculo;
      kilometraje: number;
      observaciones?: string | null;
      registradoEn: TimestampString;
      fotos: ({
        id: UUIDString;
        rutaStorage: string;
        descripcion?: string | null;
        orden: number;
        creadoEn: TimestampString;
      } & FotoInspeccionVehiculo_Key)[];
    } & InspeccionVehiculo_Key)[];
  } & SalidaVehiculo_Key)[];
}

export interface GetPanelRepartidorVariables {
  limit?: number | null;
}

export interface GetRegistrosExistentesIaData {
  conteoInventarios: ({
    insumoId: UUIDString;
    fechaConteo?: TimestampString | null;
  })[];
  movimientoInventarios: ({
    insumoId: UUIDString;
    fecha: TimestampString;
    cantidad: number;
  })[];
}

export interface GetRegistrosExistentesIaVariables {
  desde: TimestampString;
  hasta: TimestampString;
}

export interface GetReporteCuentasData {
  cuentas: ({
    cliente: {
      id: UUIDString;
      nombre: string;
    } & Cliente_Key;
    empresa?: string | null;
    _count: number;
    valorTotal_sum?: number | null;
  })[];
  prendas: ({
    comanda: {
      cliente: {
        id: UUIDString;
        nombre: string;
      } & Cliente_Key;
      empresa?: string | null;
    };
    cantidad_sum?: number | null;
  })[];
}

export interface GetReporteCuentasVariables {
  desde: TimestampString;
  hasta: TimestampString;
  clienteId?: UUIDString | null;
  empresa?: string | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetReporteServiciosData {
  servicios: ({
    tipoServicio: {
      id: UUIDString;
      nombre: string;
    } & TipoServicio_Key;
    comandaId_count: number;
    cantidad_sum?: number | null;
    subtotal_sum?: number | null;
    pesoKg_sum?: number | null;
  })[];
}

export interface GetReporteServiciosVariables {
  desde: TimestampString;
  hasta: TimestampString;
  clienteId?: UUIDString | null;
  empresa?: string | null;
  servicioId?: UUIDString | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetReporteVolumenData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    empresa?: string | null;
    fechaEntregaReal?: TimestampString | null;
    cliente: {
      id: UUIDString;
      nombre: string;
    } & Cliente_Key;
    primerCierre: ({
      fecha: TimestampString;
    })[];
    prendas: ({
      tipoServicioId: UUIDString;
      cantidad_sum?: number | null;
      subtotal_sum?: number | null;
    })[];
  } & Comanda_Key)[];
}

export interface GetReporteVolumenVariables {
  desde: TimestampString;
  hasta: TimestampString;
  clienteId?: UUIDString | null;
  empresa?: string | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetRolesData {
  rols: ({
    id: UUIDString;
    nombre: string;
    descripcion?: string | null;
  } & Rol_Key)[];
}

export interface GetSeguimientoProduccionData {
  comandas: ({
    id: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    cliente: {
      nombre: string;
    };
    comandaDetalles_on_comanda: ({
      cantidad: number;
      tipoPrenda: {
        nombre: string;
      };
      tipoServicio: {
        nombre: string;
      };
    })[];
    comandaEtapas_on_comanda: ({
      etapaId: UUIDString;
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      descripcionEtapa?: string | null;
      tiempoEstimadoMin?: number | null;
      estado: EtapaEstado;
      fechaInicio?: TimestampString | null;
      fechaCompletado?: TimestampString | null;
      operario?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      asignadoA?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      etapa: {
        nombre: string;
        orden: number;
        descripcion?: string | null;
        tiempoEstimadoMin?: number | null;
      };
    })[];
    reasignacionOperarios_on_comanda: ({
      id: UUIDString;
      fecha: TimestampString;
      motivo?: string | null;
      etapa: {
        id: UUIDString;
        nombre: string;
        orden: number;
      } & EtapaProduccion_Key;
      operarioAnterior?: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      operarioNuevo: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
      realizadoPor: {
        id: string;
        nombre: string;
        apellido?: string | null;
      } & Usuario_Key;
    } & ReasignacionOperario_Key)[];
  } & Comanda_Key)[];
  total: ({
    _count: number;
  })[];
  operarios: ({
    id: string;
    nombre: string;
    apellido?: string | null;
  } & Usuario_Key)[];
}

export interface GetSeguimientoProduccionVariables {
  limit?: number | null;
  offset?: number | null;
  buscar?: string | null;
}

export interface GetSeguimientoPublicoPorNumeroData {
  comanda?: {
    codigoQr: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    actualizadoEn: TimestampString;
    comandaDetalles_on_comanda: ({
      tipoServicio: {
        nombre: string;
      };
    })[];
    comandaEtapas_on_comanda: ({
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      estado: EtapaEstado;
      fechaCompletado?: TimestampString | null;
      etapa: {
        nombre: string;
        orden: number;
      };
    })[];
  };
}

export interface GetSeguimientoPublicoPorNumeroVariables {
  numeroComanda: string;
}

export interface GetSeguimientoPublicoPorQrData {
  comanda?: {
    codigoQr: UUIDString;
    numeroComanda: string;
    estado: ComandaEstado;
    fechaRecepcion: TimestampString;
    fechaEntregaEstimada?: TimestampString | null;
    fechaEntregaReal?: TimestampString | null;
    actualizadoEn: TimestampString;
    comandaDetalles_on_comanda: ({
      tipoServicio: {
        nombre: string;
      };
    })[];
    comandaEtapas_on_comanda: ({
      nombreEtapa?: string | null;
      ordenEtapa?: number | null;
      estado: EtapaEstado;
      fechaCompletado?: TimestampString | null;
      etapa: {
        nombre: string;
        orden: number;
      };
    })[];
  };
}

export interface GetSeguimientoPublicoPorQrVariables {
  codigoQr: UUIDString;
}

export interface GetSolicitudContactoConfirmadaData {
  solicitudContacto?: {
    id: UUIDString;
    hashContenido: string;
  } & SolicitudContacto_Key;
}

export interface GetSolicitudContactoConfirmadaVariables {
  id: UUIDString;
}

export interface GetSolicitudesContactoData {
  solicitudContactos: ({
    id: UUIDString;
    nombre: string;
    email: string;
    telefono: string;
    servicio: string;
    mensaje: string;
    estado: SolicitudContactoEstado;
    creadoEn: TimestampString;
    actualizadoEn: TimestampString;
  } & SolicitudContacto_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface GetSolicitudesContactoVariables {
  estado?: SolicitudContactoEstado | null;
  limit?: number | null;
  offset?: number | null;
}

export interface GetStockInventarioData {
  insumos: ({
    id: UUIDString;
    codigoQr: UUIDString;
    nombre: string;
    unidadMedida: string;
    stockActual: number;
    stockMinimo: number;
    activo: boolean;
    creadoEn: TimestampString;
    revisionStock: number;
  } & Insumo_Key)[];
}

export interface GetTasasSimulacionIaData {
  configuracionIa?: {
    lambda: number;
  };
  tasaConsumos: ({
    tipoServicioId: UUIDString;
    insumoId: UUIDString;
    tasaInicial: number;
    tasaActual: number;
    unidad: string;
    tipoServicio: {
      nombre: string;
    };
    insumo: {
      nombre: string;
    };
  } & TasaConsumo_Key)[];
  insumos: ({
    id: UUIDString;
    nombre: string;
    unidadMedida: string;
  } & Insumo_Key)[];
}

export interface GetUsuariosData {
  usuarios: ({
    id: string;
    rut?: string | null;
    nombre: string;
    apellido?: string | null;
    email: string;
    telefono?: string | null;
    activo: boolean;
    creadoEn: TimestampString;
    rol: {
      id: UUIDString;
      nombre: string;
    } & Rol_Key;
  } & Usuario_Key)[];
}

export interface GetVehiculosData {
  vehiculos: ({
    id: UUIDString;
    patente: string;
    marca: string;
    modelo: string;
    anio?: number | null;
    descripcion?: string | null;
    activo: boolean;
    creadoEn: TimestampString;
  } & Vehiculo_Key)[];
}

export interface GuardarConfiguracionIaData {
  configuracionIa_upsert: ConfiguracionIa_Key;
}

export interface GuardarConfiguracionIaVariables {
  margenSeguridad: number;
  lambda: number;
  incluirSimulado: boolean;
}

export interface GuardarFactorPrendaData {
  tipoPrenda_update?: TipoPrenda_Key | null;
}

export interface GuardarFactorPrendaVariables {
  tipoPrendaId: UUIDString;
  factorConsumo: number;
}

export interface GuardarTasaConsumoData {
  tasaConsumo_upsert: TasaConsumo_Key;
}

export interface GuardarTasaConsumoVariables {
  tipoServicioId: UUIDString;
  insumoId: UUIDString;
  tasaInicial: number;
  tasaActual: number;
  unidad: string;
  fuente?: string | null;
}

export interface IncidenciaComanda_Key {
  id: UUIDString;
  __typename?: 'IncidenciaComanda_Key';
}

export interface IniciarSalidaVehiculoData {
  salidaVehiculo_update?: SalidaVehiculo_Key | null;
}

export interface IniciarSalidaVehiculoVariables {
  salidaId: UUIDString;
}

export interface InspeccionVehiculo_Key {
  id: UUIDString;
  __typename?: 'InspeccionVehiculo_Key';
}

export interface Insumo_Key {
  id: UUIDString;
  __typename?: 'Insumo_Key';
}

export interface LimiteContacto_Key {
  id: string;
  __typename?: 'LimiteContacto_Key';
}

export interface ListarSolicitudesDerechoData {
  solicitudDerechos: ({
    id: UUIDString;
    nombre: string;
    email: string;
    derecho: DerechoPrivacidad;
    detalle: string;
    versionAviso: string;
    estado: EstadoDerecho;
    revision: number;
    creadoEn: TimestampString;
    actualizadoEn: TimestampString;
    objetivoAtencion: TimestampString;
    actuacionDerechos_on_solicitud: ({
      id: UUIDString;
      estado: EstadoDerecho;
      nota: string;
      evidenciaIdentidad: string;
      evidenciaEnvio: string;
      creadoEn: TimestampString;
      actor: {
        id: string;
        nombre: string;
      } & Usuario_Key;
    } & ActuacionDerecho_Key)[];
  } & SolicitudDerecho_Key)[];
  total: ({
    _count: number;
  })[];
}

export interface ListarSolicitudesDerechoVariables {
  offset?: number;
  estados?: EstadoDerecho[];
}

export interface ModeloIa_Key {
  id: UUIDString;
  __typename?: 'ModeloIa_Key';
}

export interface MovimientoInventario_Key {
  id: UUIDString;
  __typename?: 'MovimientoInventario_Key';
}

export interface OperacionMovil_Key {
  id: UUIDString;
  __typename?: 'OperacionMovil_Key';
}

export interface PrediccionInsumo_Key {
  id: UUIDString;
  __typename?: 'PrediccionInsumo_Key';
}

export interface PrepararLimiteContactoData {
  limiteContacto_insert: LimiteContacto_Key;
}

export interface PrepararLimiteContactoVariables {
  id: string;
}

export interface ProduccionSimulada_Key {
  id: UUIDString;
  __typename?: 'ProduccionSimulada_Key';
}

export interface PurgarLimitesContactoData {
  limiteContacto_deleteMany: number;
}

export interface PurgarLimitesContactoVariables {
  antesDe: TimestampString;
}

export interface ReasignacionOperario_Key {
  id: UUIDString;
  __typename?: 'ReasignacionOperario_Key';
}

export interface ReasignarOperarioEtapaData {
  comandaEtapa_update?: ComandaEtapa_Key | null;
  reasignacionOperario_insert: ReasignacionOperario_Key;
}

export interface ReasignarOperarioEtapaVariables {
  comandaId: UUIDString;
  etapaId: UUIDString;
  operarioId: string;
  motivo?: string | null;
}

export interface RechazarConteoInventarioData {
  conteoInventario_update?: ConteoInventario_Key | null;
}

export interface RechazarConteoInventarioVariables {
  id: UUIDString;
  motivo: string;
}

export interface RecibirSolicitudDerechoData {
  limiteContacto_update?: LimiteContacto_Key | null;
  solicitudDerecho_insert: SolicitudDerecho_Key;
}

export interface RecibirSolicitudDerechoVariables {
  id: UUIDString;
  secretoHash: string;
  contenidoHash: string;
  nombre: string;
  email: string;
  derecho: DerechoPrivacidad;
  detalle: string;
  versionAviso: string;
  objetivoAtencion: TimestampString;
  limiteId: string;
}

export interface RegistrarConteoFisicoIaData {
  conteoInventario_insert: ConteoInventario_Key;
  insumo_update?: Insumo_Key | null;
  movimientoInventario_insert: MovimientoInventario_Key;
}

export interface RegistrarConteoFisicoIaVariables {
  id: UUIDString;
  insumoId: UUIDString;
  cantidad: number;
  revisionStock: number;
}

export interface RegistrarConteoInventarioData {
  conteoInventario_insert: ConteoInventario_Key;
}

export interface RegistrarConteoInventarioMovilData {
  conteoInventario_insert: ConteoInventario_Key;
  operacion: OperacionMovil_Key;
}

export interface RegistrarConteoInventarioMovilVariables {
  id: UUIDString;
  insumoId: UUIDString;
  cantidad: number;
  revisionStock: number;
  idOperacion: UUIDString;
  ocurridoEn: TimestampString;
  relojDudoso?: boolean;
}

export interface RegistrarConteoInventarioVariables {
  id: UUIDString;
  insumoId: UUIDString;
  cantidad: number;
  revisionStock: number;
}

export interface RegistrarEntradaInventarioData {
  insumo_update?: Insumo_Key | null;
  movimientoInventario_insert: MovimientoInventario_Key;
}

export interface RegistrarEntradaInventarioVariables {
  insumoId: UUIDString;
  cantidad: number;
  motivo?: string | null;
}

export interface RegistrarEvidenciaGuardadaData {
  fotoInspeccionVehiculo_upsert?: FotoInspeccionVehiculo_Key | null;
}

export interface RegistrarEvidenciaGuardadaVariables {
  id: UUIDString;
  inspeccionId: UUIDString;
  rutaStorage: string;
  descripcion?: string | null;
  orden: number;
  confirmar?: boolean;
}

export interface RegistrarIncidenciaComandaData {
  incidenciaComanda_insert: IncidenciaComanda_Key;
}

export interface RegistrarIncidenciaComandaMovilData {
  incidenciaComanda_insert: IncidenciaComanda_Key;
  operacion: OperacionMovil_Key;
}

export interface RegistrarIncidenciaComandaMovilVariables {
  comandaId: UUIDString;
  motivo: string;
  descripcion?: string | null;
  idOperacion: UUIDString;
  ocurridoEn: TimestampString;
  relojDudoso?: boolean;
}

export interface RegistrarIncidenciaComandaVariables {
  comandaId: UUIDString;
  motivo: string;
  descripcion?: string | null;
}

export interface RegistrarInspeccionAntesData {
  bloqueo?: Vehiculo_Key | null;
  inspeccionVehiculo_insert: InspeccionVehiculo_Key;
}

export interface RegistrarInspeccionAntesVariables {
  salidaId: UUIDString;
  estadoVehiculo: EstadoVehiculo;
  kilometraje: number;
  observaciones?: string | null;
}

export interface RegistrarInspeccionDespuesData {
  inspeccionVehiculo_insert: InspeccionVehiculo_Key;
  salidaVehiculo_update?: SalidaVehiculo_Key | null;
}

export interface RegistrarInspeccionDespuesVariables {
  salidaId: UUIDString;
  estadoVehiculo: EstadoVehiculo;
  kilometraje: number;
  observaciones?: string | null;
}

export interface RegistrarRetornoFlotaData {
  bloqueo?: Vehiculo_Key | null;
  inspeccion: InspeccionVehiculo_Key;
  salidaVehiculo_update?: SalidaVehiculo_Key | null;
}

export interface RegistrarRetornoFlotaMovilData {
  bloqueo?: Vehiculo_Key | null;
  inspeccion: InspeccionVehiculo_Key;
  salidaVehiculo_update?: SalidaVehiculo_Key | null;
  operacion: OperacionMovil_Key;
}

export interface RegistrarRetornoFlotaMovilVariables {
  inspeccionId?: UUIDString | null;
  salidaId: UUIDString;
  kilometraje: number;
  estadoVehiculo: EstadoVehiculo;
  observacionesRetorno?: string | null;
  observacionesInspeccion?: string | null;
  idOperacion: UUIDString;
  ocurridoEn: TimestampString;
  relojDudoso?: boolean;
}

export interface RegistrarRetornoFlotaVariables {
  inspeccionId?: UUIDString | null;
  salidaId: UUIDString;
  kilometraje: number;
  estadoVehiculo: EstadoVehiculo;
  observacionesRetorno?: string | null;
  observacionesInspeccion?: string | null;
}

export interface RegistrarSalidaFlotaData {
  bloqueo?: Vehiculo_Key | null;
  salida: SalidaVehiculo_Key;
  inspeccion: InspeccionVehiculo_Key;
}

export interface RegistrarSalidaFlotaMovilData {
  bloqueo?: Vehiculo_Key | null;
  salida: SalidaVehiculo_Key;
  inspeccion: InspeccionVehiculo_Key;
  operacion: OperacionMovil_Key;
}

export interface RegistrarSalidaFlotaMovilVariables {
  salidaId?: UUIDString | null;
  inspeccionId?: UUIDString | null;
  vehiculoId: UUIDString;
  repartidorId: string;
  kilometraje: number;
  estadoVehiculo: EstadoVehiculo;
  observaciones?: string | null;
  observacionesInspeccion?: string | null;
  idOperacion: UUIDString;
  ocurridoEn: TimestampString;
  relojDudoso?: boolean;
}

export interface RegistrarSalidaFlotaVariables {
  salidaId?: UUIDString | null;
  inspeccionId?: UUIDString | null;
  vehiculoId: UUIDString;
  repartidorId: string;
  kilometraje: number;
  estadoVehiculo: EstadoVehiculo;
  observaciones?: string | null;
  observacionesInspeccion?: string | null;
}

export interface RegistrarSalidaInventarioData {
  insumo_update?: Insumo_Key | null;
  movimientoInventario_insert: MovimientoInventario_Key;
}

export interface RegistrarSalidaInventarioVariables {
  insumoId: UUIDString;
  cantidad: number;
  motivo?: string | null;
}

export interface RegistrarSolicitudContactoData {
  limiteContacto_update?: LimiteContacto_Key | null;
  solicitudContacto_insert: SolicitudContacto_Key;
}

export interface RegistrarSolicitudContactoVariables {
  id: UUIDString;
  nombre: string;
  email: string;
  telefono: string;
  servicio: string;
  mensaje: string;
  hashContenido: string;
  limiteId: string;
  versionPrivacidad: string;
}

export interface RegistrarVehiculoFlotaData {
  vehiculo_insert: Vehiculo_Key;
}

export interface RegistrarVehiculoFlotaVariables {
  patente: string;
  marca: string;
  modelo: string;
  anio?: number | null;
  descripcion?: string | null;
}

export interface RegistrarseComoClienteData {
  usuario_insert: Usuario_Key;
  cliente_insert: Cliente_Key;
}

export interface RegistrarseComoClienteVariables {
  crearFicha?: boolean;
  rut: string;
  nombre: string;
  apellido: string;
  telefono?: string | null;
  email: string;
  direccion?: string | null;
  tipoCliente: TipoCliente;
  versionPrivacidad: string;
  versionTerminos?: string | null;
}

export interface RegistrarseData {
  usuario_insert: Usuario_Key;
}

export interface RegistrarseVariables {
  rolId: UUIDString;
  rut: string;
  nombre: string;
  apellido: string;
  telefono?: string | null;
  email: string;
}

export interface ReportarProblemaEntregaData {
  bloqueo?: Comanda_Key | null;
  incidenciaComanda_insert: IncidenciaComanda_Key;
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
}

export interface ReportarProblemaEntregaMovilData {
  bloqueo?: Comanda_Key | null;
  incidenciaComanda_insert: IncidenciaComanda_Key;
  comandaHistorialEstado_insert: ComandaHistorialEstado_Key;
  operacion: OperacionMovil_Key;
}

export interface ReportarProblemaEntregaMovilVariables {
  comandaId: UUIDString;
  motivo: string;
  detalle?: string | null;
  idOperacion: UUIDString;
  ocurridoEn: TimestampString;
  relojDudoso?: boolean;
}

export interface ReportarProblemaEntregaVariables {
  comandaId: UUIDString;
  motivo: string;
  detalle?: string | null;
}

export interface ResolverMiIncidenciaData {
  incidenciaComanda_update?: IncidenciaComanda_Key | null;
}

export interface ResolverMiIncidenciaVariables {
  id: UUIDString;
}

export interface Rol_Key {
  id: UUIDString;
  __typename?: 'Rol_Key';
}

export interface SalidaVehiculo_Key {
  id: UUIDString;
  __typename?: 'SalidaVehiculo_Key';
}

export interface SimulacionIa_Key {
  id: UUIDString;
  __typename?: 'SimulacionIa_Key';
}

export interface SolicitudContacto_Key {
  id: UUIDString;
  __typename?: 'SolicitudContacto_Key';
}

export interface SolicitudDerecho_Key {
  id: UUIDString;
  __typename?: 'SolicitudDerecho_Key';
}

export interface TasaConsumo_Key {
  tipoServicioId: UUIDString;
  insumoId: UUIDString;
  __typename?: 'TasaConsumo_Key';
}

export interface TipoPrenda_Key {
  id: UUIDString;
  __typename?: 'TipoPrenda_Key';
}

export interface TipoServicio_Key {
  id: UUIDString;
  __typename?: 'TipoServicio_Key';
}

export interface Usuario_Key {
  id: string;
  __typename?: 'Usuario_Key';
}

export interface Vehiculo_Key {
  id: UUIDString;
  __typename?: 'Vehiculo_Key';
}

export interface VincularMiComandaData {
  comandaVinculada_upsert: ComandaVinculada_Key;
}

export interface VincularMiComandaVariables {
  numeroComanda: string;
}

export interface VincularMiFichaVerificadaData {
  cliente_update?: Cliente_Key | null;
}

interface AgregarComentarioComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AgregarComentarioComandaVariables): MutationRef<AgregarComentarioComandaData, AgregarComentarioComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AgregarComentarioComandaVariables): MutationRef<AgregarComentarioComandaData, AgregarComentarioComandaVariables>;
  operationName: string;
}
export const agregarComentarioComandaRef: AgregarComentarioComandaRef;

export function agregarComentarioComanda(vars: AgregarComentarioComandaVariables): MutationPromise<AgregarComentarioComandaData, AgregarComentarioComandaVariables>;
export function agregarComentarioComanda(dc: DataConnect, vars: AgregarComentarioComandaVariables): MutationPromise<AgregarComentarioComandaData, AgregarComentarioComandaVariables>;

interface ResolverMiIncidenciaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ResolverMiIncidenciaVariables): MutationRef<ResolverMiIncidenciaData, ResolverMiIncidenciaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ResolverMiIncidenciaVariables): MutationRef<ResolverMiIncidenciaData, ResolverMiIncidenciaVariables>;
  operationName: string;
}
export const resolverMiIncidenciaRef: ResolverMiIncidenciaRef;

export function resolverMiIncidencia(vars: ResolverMiIncidenciaVariables): MutationPromise<ResolverMiIncidenciaData, ResolverMiIncidenciaVariables>;
export function resolverMiIncidencia(dc: DataConnect, vars: ResolverMiIncidenciaVariables): MutationPromise<ResolverMiIncidenciaData, ResolverMiIncidenciaVariables>;

interface AutoAsignarComandaOperarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AutoAsignarComandaOperarioVariables): MutationRef<AutoAsignarComandaOperarioData, AutoAsignarComandaOperarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AutoAsignarComandaOperarioVariables): MutationRef<AutoAsignarComandaOperarioData, AutoAsignarComandaOperarioVariables>;
  operationName: string;
}
export const autoAsignarComandaOperarioRef: AutoAsignarComandaOperarioRef;

export function autoAsignarComandaOperario(vars: AutoAsignarComandaOperarioVariables): MutationPromise<AutoAsignarComandaOperarioData, AutoAsignarComandaOperarioVariables>;
export function autoAsignarComandaOperario(dc: DataConnect, vars: AutoAsignarComandaOperarioVariables): MutationPromise<AutoAsignarComandaOperarioData, AutoAsignarComandaOperarioVariables>;

interface GetComandaDetalleOperarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetComandaDetalleOperarioVariables): QueryRef<GetComandaDetalleOperarioData, GetComandaDetalleOperarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetComandaDetalleOperarioVariables): QueryRef<GetComandaDetalleOperarioData, GetComandaDetalleOperarioVariables>;
  operationName: string;
}
export const getComandaDetalleOperarioRef: GetComandaDetalleOperarioRef;

export function getComandaDetalleOperario(vars: GetComandaDetalleOperarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaDetalleOperarioData, GetComandaDetalleOperarioVariables>;
export function getComandaDetalleOperario(dc: DataConnect, vars: GetComandaDetalleOperarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaDetalleOperarioData, GetComandaDetalleOperarioVariables>;

interface GetMisComandasAsignadasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetMisComandasAsignadasVariables): QueryRef<GetMisComandasAsignadasData, GetMisComandasAsignadasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetMisComandasAsignadasVariables): QueryRef<GetMisComandasAsignadasData, GetMisComandasAsignadasVariables>;
  operationName: string;
}
export const getMisComandasAsignadasRef: GetMisComandasAsignadasRef;

export function getMisComandasAsignadas(vars?: GetMisComandasAsignadasVariables, options?: ExecuteQueryOptions): QueryPromise<GetMisComandasAsignadasData, GetMisComandasAsignadasVariables>;
export function getMisComandasAsignadas(dc: DataConnect, vars?: GetMisComandasAsignadasVariables, options?: ExecuteQueryOptions): QueryPromise<GetMisComandasAsignadasData, GetMisComandasAsignadasVariables>;

interface GetInsumosOperarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetInsumosOperarioVariables): QueryRef<GetInsumosOperarioData, GetInsumosOperarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetInsumosOperarioVariables): QueryRef<GetInsumosOperarioData, GetInsumosOperarioVariables>;
  operationName: string;
}
export const getInsumosOperarioRef: GetInsumosOperarioRef;

export function getInsumosOperario(vars?: GetInsumosOperarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetInsumosOperarioData, GetInsumosOperarioVariables>;
export function getInsumosOperario(dc: DataConnect, vars?: GetInsumosOperarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetInsumosOperarioData, GetInsumosOperarioVariables>;

interface CrearAvisoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearAvisoVariables): MutationRef<CrearAvisoData, CrearAvisoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearAvisoVariables): MutationRef<CrearAvisoData, CrearAvisoVariables>;
  operationName: string;
}
export const crearAvisoRef: CrearAvisoRef;

export function crearAviso(vars: CrearAvisoVariables): MutationPromise<CrearAvisoData, CrearAvisoVariables>;
export function crearAviso(dc: DataConnect, vars: CrearAvisoVariables): MutationPromise<CrearAvisoData, CrearAvisoVariables>;

interface GetAvisosAdministracionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetAvisosAdministracionVariables): QueryRef<GetAvisosAdministracionData, GetAvisosAdministracionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetAvisosAdministracionVariables): QueryRef<GetAvisosAdministracionData, GetAvisosAdministracionVariables>;
  operationName: string;
}
export const getAvisosAdministracionRef: GetAvisosAdministracionRef;

export function getAvisosAdministracion(vars?: GetAvisosAdministracionVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvisosAdministracionData, GetAvisosAdministracionVariables>;
export function getAvisosAdministracion(dc: DataConnect, vars?: GetAvisosAdministracionVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvisosAdministracionData, GetAvisosAdministracionVariables>;

interface GetAvisosParaEquipoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetAvisosParaEquipoVariables): QueryRef<GetAvisosParaEquipoData, GetAvisosParaEquipoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetAvisosParaEquipoVariables): QueryRef<GetAvisosParaEquipoData, GetAvisosParaEquipoVariables>;
  operationName: string;
}
export const getAvisosParaEquipoRef: GetAvisosParaEquipoRef;

export function getAvisosParaEquipo(vars: GetAvisosParaEquipoVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvisosParaEquipoData, GetAvisosParaEquipoVariables>;
export function getAvisosParaEquipo(dc: DataConnect, vars: GetAvisosParaEquipoVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvisosParaEquipoData, GetAvisosParaEquipoVariables>;

interface GetSolicitudContactoConfirmadaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetSolicitudContactoConfirmadaVariables): QueryRef<GetSolicitudContactoConfirmadaData, GetSolicitudContactoConfirmadaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetSolicitudContactoConfirmadaVariables): QueryRef<GetSolicitudContactoConfirmadaData, GetSolicitudContactoConfirmadaVariables>;
  operationName: string;
}
export const getSolicitudContactoConfirmadaRef: GetSolicitudContactoConfirmadaRef;

export function getSolicitudContactoConfirmada(vars: GetSolicitudContactoConfirmadaVariables, options?: ExecuteQueryOptions): QueryPromise<GetSolicitudContactoConfirmadaData, GetSolicitudContactoConfirmadaVariables>;
export function getSolicitudContactoConfirmada(dc: DataConnect, vars: GetSolicitudContactoConfirmadaVariables, options?: ExecuteQueryOptions): QueryPromise<GetSolicitudContactoConfirmadaData, GetSolicitudContactoConfirmadaVariables>;

interface PrepararLimiteContactoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: PrepararLimiteContactoVariables): MutationRef<PrepararLimiteContactoData, PrepararLimiteContactoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: PrepararLimiteContactoVariables): MutationRef<PrepararLimiteContactoData, PrepararLimiteContactoVariables>;
  operationName: string;
}
export const prepararLimiteContactoRef: PrepararLimiteContactoRef;

export function prepararLimiteContacto(vars: PrepararLimiteContactoVariables): MutationPromise<PrepararLimiteContactoData, PrepararLimiteContactoVariables>;
export function prepararLimiteContacto(dc: DataConnect, vars: PrepararLimiteContactoVariables): MutationPromise<PrepararLimiteContactoData, PrepararLimiteContactoVariables>;

interface GetLimiteContactoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetLimiteContactoVariables): QueryRef<GetLimiteContactoData, GetLimiteContactoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetLimiteContactoVariables): QueryRef<GetLimiteContactoData, GetLimiteContactoVariables>;
  operationName: string;
}
export const getLimiteContactoRef: GetLimiteContactoRef;

export function getLimiteContacto(vars: GetLimiteContactoVariables, options?: ExecuteQueryOptions): QueryPromise<GetLimiteContactoData, GetLimiteContactoVariables>;
export function getLimiteContacto(dc: DataConnect, vars: GetLimiteContactoVariables, options?: ExecuteQueryOptions): QueryPromise<GetLimiteContactoData, GetLimiteContactoVariables>;

interface RegistrarSolicitudContactoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarSolicitudContactoVariables): MutationRef<RegistrarSolicitudContactoData, RegistrarSolicitudContactoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarSolicitudContactoVariables): MutationRef<RegistrarSolicitudContactoData, RegistrarSolicitudContactoVariables>;
  operationName: string;
}
export const registrarSolicitudContactoRef: RegistrarSolicitudContactoRef;

export function registrarSolicitudContacto(vars: RegistrarSolicitudContactoVariables): MutationPromise<RegistrarSolicitudContactoData, RegistrarSolicitudContactoVariables>;
export function registrarSolicitudContacto(dc: DataConnect, vars: RegistrarSolicitudContactoVariables): MutationPromise<RegistrarSolicitudContactoData, RegistrarSolicitudContactoVariables>;

interface GetSolicitudesContactoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetSolicitudesContactoVariables): QueryRef<GetSolicitudesContactoData, GetSolicitudesContactoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetSolicitudesContactoVariables): QueryRef<GetSolicitudesContactoData, GetSolicitudesContactoVariables>;
  operationName: string;
}
export const getSolicitudesContactoRef: GetSolicitudesContactoRef;

export function getSolicitudesContacto(vars?: GetSolicitudesContactoVariables, options?: ExecuteQueryOptions): QueryPromise<GetSolicitudesContactoData, GetSolicitudesContactoVariables>;
export function getSolicitudesContacto(dc: DataConnect, vars?: GetSolicitudesContactoVariables, options?: ExecuteQueryOptions): QueryPromise<GetSolicitudesContactoData, GetSolicitudesContactoVariables>;

interface ActualizarEstadoSolicitudContactoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ActualizarEstadoSolicitudContactoVariables): MutationRef<ActualizarEstadoSolicitudContactoData, ActualizarEstadoSolicitudContactoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ActualizarEstadoSolicitudContactoVariables): MutationRef<ActualizarEstadoSolicitudContactoData, ActualizarEstadoSolicitudContactoVariables>;
  operationName: string;
}
export const actualizarEstadoSolicitudContactoRef: ActualizarEstadoSolicitudContactoRef;

export function actualizarEstadoSolicitudContacto(vars: ActualizarEstadoSolicitudContactoVariables): MutationPromise<ActualizarEstadoSolicitudContactoData, ActualizarEstadoSolicitudContactoVariables>;
export function actualizarEstadoSolicitudContacto(dc: DataConnect, vars: ActualizarEstadoSolicitudContactoVariables): MutationPromise<ActualizarEstadoSolicitudContactoData, ActualizarEstadoSolicitudContactoVariables>;

interface GetComandasParaEntregaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetComandasParaEntregaVariables): QueryRef<GetComandasParaEntregaData, GetComandasParaEntregaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetComandasParaEntregaVariables): QueryRef<GetComandasParaEntregaData, GetComandasParaEntregaVariables>;
  operationName: string;
}
export const getComandasParaEntregaRef: GetComandasParaEntregaRef;

export function getComandasParaEntrega(vars?: GetComandasParaEntregaVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandasParaEntregaData, GetComandasParaEntregaVariables>;
export function getComandasParaEntrega(dc: DataConnect, vars?: GetComandasParaEntregaVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandasParaEntregaData, GetComandasParaEntregaVariables>;

interface GetInspeccionParaEvidenciasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetInspeccionParaEvidenciasVariables): QueryRef<GetInspeccionParaEvidenciasData, GetInspeccionParaEvidenciasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetInspeccionParaEvidenciasVariables): QueryRef<GetInspeccionParaEvidenciasData, GetInspeccionParaEvidenciasVariables>;
  operationName: string;
}
export const getInspeccionParaEvidenciasRef: GetInspeccionParaEvidenciasRef;

export function getInspeccionParaEvidencias(vars: GetInspeccionParaEvidenciasVariables, options?: ExecuteQueryOptions): QueryPromise<GetInspeccionParaEvidenciasData, GetInspeccionParaEvidenciasVariables>;
export function getInspeccionParaEvidencias(dc: DataConnect, vars: GetInspeccionParaEvidenciasVariables, options?: ExecuteQueryOptions): QueryPromise<GetInspeccionParaEvidenciasData, GetInspeccionParaEvidenciasVariables>;

interface GetMovimientoFlotaPorInspeccionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetMovimientoFlotaPorInspeccionVariables): QueryRef<GetMovimientoFlotaPorInspeccionData, GetMovimientoFlotaPorInspeccionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetMovimientoFlotaPorInspeccionVariables): QueryRef<GetMovimientoFlotaPorInspeccionData, GetMovimientoFlotaPorInspeccionVariables>;
  operationName: string;
}
export const getMovimientoFlotaPorInspeccionRef: GetMovimientoFlotaPorInspeccionRef;

export function getMovimientoFlotaPorInspeccion(vars: GetMovimientoFlotaPorInspeccionVariables, options?: ExecuteQueryOptions): QueryPromise<GetMovimientoFlotaPorInspeccionData, GetMovimientoFlotaPorInspeccionVariables>;
export function getMovimientoFlotaPorInspeccion(dc: DataConnect, vars: GetMovimientoFlotaPorInspeccionVariables, options?: ExecuteQueryOptions): QueryPromise<GetMovimientoFlotaPorInspeccionData, GetMovimientoFlotaPorInspeccionVariables>;

interface RegistrarEvidenciaGuardadaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarEvidenciaGuardadaVariables): MutationRef<RegistrarEvidenciaGuardadaData, RegistrarEvidenciaGuardadaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarEvidenciaGuardadaVariables): MutationRef<RegistrarEvidenciaGuardadaData, RegistrarEvidenciaGuardadaVariables>;
  operationName: string;
}
export const registrarEvidenciaGuardadaRef: RegistrarEvidenciaGuardadaRef;

export function registrarEvidenciaGuardada(vars: RegistrarEvidenciaGuardadaVariables): MutationPromise<RegistrarEvidenciaGuardadaData, RegistrarEvidenciaGuardadaVariables>;
export function registrarEvidenciaGuardada(dc: DataConnect, vars: RegistrarEvidenciaGuardadaVariables): MutationPromise<RegistrarEvidenciaGuardadaData, RegistrarEvidenciaGuardadaVariables>;

interface VincularMiFichaVerificadaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<VincularMiFichaVerificadaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<VincularMiFichaVerificadaData, undefined>;
  operationName: string;
}
export const vincularMiFichaVerificadaRef: VincularMiFichaVerificadaRef;

export function vincularMiFichaVerificada(): MutationPromise<VincularMiFichaVerificadaData, undefined>;
export function vincularMiFichaVerificada(dc: DataConnect): MutationPromise<VincularMiFichaVerificadaData, undefined>;

interface AutorizarModuloIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<AutorizarModuloIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<AutorizarModuloIaData, undefined>;
  operationName: string;
}
export const autorizarModuloIaRef: AutorizarModuloIaRef;

export function autorizarModuloIa(options?: ExecuteQueryOptions): QueryPromise<AutorizarModuloIaData, undefined>;
export function autorizarModuloIa(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<AutorizarModuloIaData, undefined>;

interface GetPanelIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetPanelIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetPanelIaData, undefined>;
  operationName: string;
}
export const getPanelIaRef: GetPanelIaRef;

export function getPanelIa(options?: ExecuteQueryOptions): QueryPromise<GetPanelIaData, undefined>;
export function getPanelIa(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetPanelIaData, undefined>;

interface GetHistorialAjustesIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetHistorialAjustesIaVariables): QueryRef<GetHistorialAjustesIaData, GetHistorialAjustesIaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetHistorialAjustesIaVariables): QueryRef<GetHistorialAjustesIaData, GetHistorialAjustesIaVariables>;
  operationName: string;
}
export const getHistorialAjustesIaRef: GetHistorialAjustesIaRef;

export function getHistorialAjustesIa(vars?: GetHistorialAjustesIaVariables, options?: ExecuteQueryOptions): QueryPromise<GetHistorialAjustesIaData, GetHistorialAjustesIaVariables>;
export function getHistorialAjustesIa(dc: DataConnect, vars?: GetHistorialAjustesIaVariables, options?: ExecuteQueryOptions): QueryPromise<GetHistorialAjustesIaData, GetHistorialAjustesIaVariables>;

interface GuardarTasaConsumoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GuardarTasaConsumoVariables): MutationRef<GuardarTasaConsumoData, GuardarTasaConsumoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GuardarTasaConsumoVariables): MutationRef<GuardarTasaConsumoData, GuardarTasaConsumoVariables>;
  operationName: string;
}
export const guardarTasaConsumoRef: GuardarTasaConsumoRef;

export function guardarTasaConsumo(vars: GuardarTasaConsumoVariables): MutationPromise<GuardarTasaConsumoData, GuardarTasaConsumoVariables>;
export function guardarTasaConsumo(dc: DataConnect, vars: GuardarTasaConsumoVariables): MutationPromise<GuardarTasaConsumoData, GuardarTasaConsumoVariables>;

interface EliminarTasaConsumoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EliminarTasaConsumoVariables): MutationRef<EliminarTasaConsumoData, EliminarTasaConsumoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EliminarTasaConsumoVariables): MutationRef<EliminarTasaConsumoData, EliminarTasaConsumoVariables>;
  operationName: string;
}
export const eliminarTasaConsumoRef: EliminarTasaConsumoRef;

export function eliminarTasaConsumo(vars: EliminarTasaConsumoVariables): MutationPromise<EliminarTasaConsumoData, EliminarTasaConsumoVariables>;
export function eliminarTasaConsumo(dc: DataConnect, vars: EliminarTasaConsumoVariables): MutationPromise<EliminarTasaConsumoData, EliminarTasaConsumoVariables>;

interface GuardarConfiguracionIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GuardarConfiguracionIaVariables): MutationRef<GuardarConfiguracionIaData, GuardarConfiguracionIaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GuardarConfiguracionIaVariables): MutationRef<GuardarConfiguracionIaData, GuardarConfiguracionIaVariables>;
  operationName: string;
}
export const guardarConfiguracionIaRef: GuardarConfiguracionIaRef;

export function guardarConfiguracionIa(vars: GuardarConfiguracionIaVariables): MutationPromise<GuardarConfiguracionIaData, GuardarConfiguracionIaVariables>;
export function guardarConfiguracionIa(dc: DataConnect, vars: GuardarConfiguracionIaVariables): MutationPromise<GuardarConfiguracionIaData, GuardarConfiguracionIaVariables>;

interface RegistrarConteoFisicoIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarConteoFisicoIaVariables): MutationRef<RegistrarConteoFisicoIaData, RegistrarConteoFisicoIaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarConteoFisicoIaVariables): MutationRef<RegistrarConteoFisicoIaData, RegistrarConteoFisicoIaVariables>;
  operationName: string;
}
export const registrarConteoFisicoIaRef: RegistrarConteoFisicoIaRef;

export function registrarConteoFisicoIa(vars: RegistrarConteoFisicoIaVariables): MutationPromise<RegistrarConteoFisicoIaData, RegistrarConteoFisicoIaVariables>;
export function registrarConteoFisicoIa(dc: DataConnect, vars: RegistrarConteoFisicoIaVariables): MutationPromise<RegistrarConteoFisicoIaData, RegistrarConteoFisicoIaVariables>;

interface GetInsumosImportacionIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetInsumosImportacionIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetInsumosImportacionIaData, undefined>;
  operationName: string;
}
export const getInsumosImportacionIaRef: GetInsumosImportacionIaRef;

export function getInsumosImportacionIa(options?: ExecuteQueryOptions): QueryPromise<GetInsumosImportacionIaData, undefined>;
export function getInsumosImportacionIa(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetInsumosImportacionIaData, undefined>;

interface GetRegistrosExistentesIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetRegistrosExistentesIaVariables): QueryRef<GetRegistrosExistentesIaData, GetRegistrosExistentesIaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetRegistrosExistentesIaVariables): QueryRef<GetRegistrosExistentesIaData, GetRegistrosExistentesIaVariables>;
  operationName: string;
}
export const getRegistrosExistentesIaRef: GetRegistrosExistentesIaRef;

export function getRegistrosExistentesIa(vars: GetRegistrosExistentesIaVariables, options?: ExecuteQueryOptions): QueryPromise<GetRegistrosExistentesIaData, GetRegistrosExistentesIaVariables>;
export function getRegistrosExistentesIa(dc: DataConnect, vars: GetRegistrosExistentesIaVariables, options?: ExecuteQueryOptions): QueryPromise<GetRegistrosExistentesIaData, GetRegistrosExistentesIaVariables>;

interface GetDatosEntrenamientoIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetDatosEntrenamientoIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetDatosEntrenamientoIaData, undefined>;
  operationName: string;
}
export const getDatosEntrenamientoIaRef: GetDatosEntrenamientoIaRef;

export function getDatosEntrenamientoIa(options?: ExecuteQueryOptions): QueryPromise<GetDatosEntrenamientoIaData, undefined>;
export function getDatosEntrenamientoIa(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetDatosEntrenamientoIaData, undefined>;

interface GetTasasSimulacionIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetTasasSimulacionIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetTasasSimulacionIaData, undefined>;
  operationName: string;
}
export const getTasasSimulacionIaRef: GetTasasSimulacionIaRef;

export function getTasasSimulacionIa(options?: ExecuteQueryOptions): QueryPromise<GetTasasSimulacionIaData, undefined>;
export function getTasasSimulacionIa(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetTasasSimulacionIaData, undefined>;

interface BorrarSimulacionIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: BorrarSimulacionIaVariables): MutationRef<BorrarSimulacionIaData, BorrarSimulacionIaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: BorrarSimulacionIaVariables): MutationRef<BorrarSimulacionIaData, BorrarSimulacionIaVariables>;
  operationName: string;
}
export const borrarSimulacionIaRef: BorrarSimulacionIaRef;

export function borrarSimulacionIa(vars: BorrarSimulacionIaVariables): MutationPromise<BorrarSimulacionIaData, BorrarSimulacionIaVariables>;
export function borrarSimulacionIa(dc: DataConnect, vars: BorrarSimulacionIaVariables): MutationPromise<BorrarSimulacionIaData, BorrarSimulacionIaVariables>;

interface BorrarSimulacionesIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<BorrarSimulacionesIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<BorrarSimulacionesIaData, undefined>;
  operationName: string;
}
export const borrarSimulacionesIaRef: BorrarSimulacionesIaRef;

export function borrarSimulacionesIa(): MutationPromise<BorrarSimulacionesIaData, undefined>;
export function borrarSimulacionesIa(dc: DataConnect): MutationPromise<BorrarSimulacionesIaData, undefined>;

interface GetModeloComandaIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetModeloComandaIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetModeloComandaIaData, undefined>;
  operationName: string;
}
export const getModeloComandaIaRef: GetModeloComandaIaRef;

export function getModeloComandaIa(options?: ExecuteQueryOptions): QueryPromise<GetModeloComandaIaData, undefined>;
export function getModeloComandaIa(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetModeloComandaIaData, undefined>;

interface GetFactoresPrendaIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetFactoresPrendaIaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetFactoresPrendaIaData, undefined>;
  operationName: string;
}
export const getFactoresPrendaIaRef: GetFactoresPrendaIaRef;

export function getFactoresPrendaIa(options?: ExecuteQueryOptions): QueryPromise<GetFactoresPrendaIaData, undefined>;
export function getFactoresPrendaIa(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetFactoresPrendaIaData, undefined>;

interface GetConsumoPrendasIaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetConsumoPrendasIaVariables): QueryRef<GetConsumoPrendasIaData, GetConsumoPrendasIaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetConsumoPrendasIaVariables): QueryRef<GetConsumoPrendasIaData, GetConsumoPrendasIaVariables>;
  operationName: string;
}
export const getConsumoPrendasIaRef: GetConsumoPrendasIaRef;

export function getConsumoPrendasIa(vars: GetConsumoPrendasIaVariables, options?: ExecuteQueryOptions): QueryPromise<GetConsumoPrendasIaData, GetConsumoPrendasIaVariables>;
export function getConsumoPrendasIa(dc: DataConnect, vars: GetConsumoPrendasIaVariables, options?: ExecuteQueryOptions): QueryPromise<GetConsumoPrendasIaData, GetConsumoPrendasIaVariables>;

interface GuardarFactorPrendaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GuardarFactorPrendaVariables): MutationRef<GuardarFactorPrendaData, GuardarFactorPrendaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GuardarFactorPrendaVariables): MutationRef<GuardarFactorPrendaData, GuardarFactorPrendaVariables>;
  operationName: string;
}
export const guardarFactorPrendaRef: GuardarFactorPrendaRef;

export function guardarFactorPrenda(vars: GuardarFactorPrendaVariables): MutationPromise<GuardarFactorPrendaData, GuardarFactorPrendaVariables>;
export function guardarFactorPrenda(dc: DataConnect, vars: GuardarFactorPrendaVariables): MutationPromise<GuardarFactorPrendaData, GuardarFactorPrendaVariables>;

interface RegistrarConteoInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarConteoInventarioVariables): MutationRef<RegistrarConteoInventarioData, RegistrarConteoInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarConteoInventarioVariables): MutationRef<RegistrarConteoInventarioData, RegistrarConteoInventarioVariables>;
  operationName: string;
}
export const registrarConteoInventarioRef: RegistrarConteoInventarioRef;

export function registrarConteoInventario(vars: RegistrarConteoInventarioVariables): MutationPromise<RegistrarConteoInventarioData, RegistrarConteoInventarioVariables>;
export function registrarConteoInventario(dc: DataConnect, vars: RegistrarConteoInventarioVariables): MutationPromise<RegistrarConteoInventarioData, RegistrarConteoInventarioVariables>;

interface GetMiConteoInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetMiConteoInventarioVariables): QueryRef<GetMiConteoInventarioData, GetMiConteoInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetMiConteoInventarioVariables): QueryRef<GetMiConteoInventarioData, GetMiConteoInventarioVariables>;
  operationName: string;
}
export const getMiConteoInventarioRef: GetMiConteoInventarioRef;

export function getMiConteoInventario(vars: GetMiConteoInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetMiConteoInventarioData, GetMiConteoInventarioVariables>;
export function getMiConteoInventario(dc: DataConnect, vars: GetMiConteoInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetMiConteoInventarioData, GetMiConteoInventarioVariables>;

interface GetMisConteosInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetMisConteosInventarioVariables): QueryRef<GetMisConteosInventarioData, GetMisConteosInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetMisConteosInventarioVariables): QueryRef<GetMisConteosInventarioData, GetMisConteosInventarioVariables>;
  operationName: string;
}
export const getMisConteosInventarioRef: GetMisConteosInventarioRef;

export function getMisConteosInventario(vars?: GetMisConteosInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetMisConteosInventarioData, GetMisConteosInventarioVariables>;
export function getMisConteosInventario(dc: DataConnect, vars?: GetMisConteosInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetMisConteosInventarioData, GetMisConteosInventarioVariables>;

interface GetConteosInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetConteosInventarioVariables): QueryRef<GetConteosInventarioData, GetConteosInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetConteosInventarioVariables): QueryRef<GetConteosInventarioData, GetConteosInventarioVariables>;
  operationName: string;
}
export const getConteosInventarioRef: GetConteosInventarioRef;

export function getConteosInventario(vars?: GetConteosInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetConteosInventarioData, GetConteosInventarioVariables>;
export function getConteosInventario(dc: DataConnect, vars?: GetConteosInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetConteosInventarioData, GetConteosInventarioVariables>;

interface AprobarConteoInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AprobarConteoInventarioVariables): MutationRef<AprobarConteoInventarioData, AprobarConteoInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AprobarConteoInventarioVariables): MutationRef<AprobarConteoInventarioData, AprobarConteoInventarioVariables>;
  operationName: string;
}
export const aprobarConteoInventarioRef: AprobarConteoInventarioRef;

export function aprobarConteoInventario(vars: AprobarConteoInventarioVariables): MutationPromise<AprobarConteoInventarioData, AprobarConteoInventarioVariables>;
export function aprobarConteoInventario(dc: DataConnect, vars: AprobarConteoInventarioVariables): MutationPromise<AprobarConteoInventarioData, AprobarConteoInventarioVariables>;

interface RechazarConteoInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RechazarConteoInventarioVariables): MutationRef<RechazarConteoInventarioData, RechazarConteoInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RechazarConteoInventarioVariables): MutationRef<RechazarConteoInventarioData, RechazarConteoInventarioVariables>;
  operationName: string;
}
export const rechazarConteoInventarioRef: RechazarConteoInventarioRef;

export function rechazarConteoInventario(vars: RechazarConteoInventarioVariables): MutationPromise<RechazarConteoInventarioData, RechazarConteoInventarioVariables>;
export function rechazarConteoInventario(dc: DataConnect, vars: RechazarConteoInventarioVariables): MutationPromise<RechazarConteoInventarioData, RechazarConteoInventarioVariables>;

interface GetStockInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetStockInventarioData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetStockInventarioData, undefined>;
  operationName: string;
}
export const getStockInventarioRef: GetStockInventarioRef;

export function getStockInventario(options?: ExecuteQueryOptions): QueryPromise<GetStockInventarioData, undefined>;
export function getStockInventario(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetStockInventarioData, undefined>;

interface GetHistorialInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetHistorialInventarioVariables): QueryRef<GetHistorialInventarioData, GetHistorialInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetHistorialInventarioVariables): QueryRef<GetHistorialInventarioData, GetHistorialInventarioVariables>;
  operationName: string;
}
export const getHistorialInventarioRef: GetHistorialInventarioRef;

export function getHistorialInventario(vars?: GetHistorialInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetHistorialInventarioData, GetHistorialInventarioVariables>;
export function getHistorialInventario(dc: DataConnect, vars?: GetHistorialInventarioVariables, options?: ExecuteQueryOptions): QueryPromise<GetHistorialInventarioData, GetHistorialInventarioVariables>;

interface CompletarEtapaComandaMovilRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CompletarEtapaComandaMovilVariables): MutationRef<CompletarEtapaComandaMovilData, CompletarEtapaComandaMovilVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CompletarEtapaComandaMovilVariables): MutationRef<CompletarEtapaComandaMovilData, CompletarEtapaComandaMovilVariables>;
  operationName: string;
}
export const completarEtapaComandaMovilRef: CompletarEtapaComandaMovilRef;

export function completarEtapaComandaMovil(vars: CompletarEtapaComandaMovilVariables): MutationPromise<CompletarEtapaComandaMovilData, CompletarEtapaComandaMovilVariables>;
export function completarEtapaComandaMovil(dc: DataConnect, vars: CompletarEtapaComandaMovilVariables): MutationPromise<CompletarEtapaComandaMovilData, CompletarEtapaComandaMovilVariables>;

interface RegistrarIncidenciaComandaMovilRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarIncidenciaComandaMovilVariables): MutationRef<RegistrarIncidenciaComandaMovilData, RegistrarIncidenciaComandaMovilVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarIncidenciaComandaMovilVariables): MutationRef<RegistrarIncidenciaComandaMovilData, RegistrarIncidenciaComandaMovilVariables>;
  operationName: string;
}
export const registrarIncidenciaComandaMovilRef: RegistrarIncidenciaComandaMovilRef;

export function registrarIncidenciaComandaMovil(vars: RegistrarIncidenciaComandaMovilVariables): MutationPromise<RegistrarIncidenciaComandaMovilData, RegistrarIncidenciaComandaMovilVariables>;
export function registrarIncidenciaComandaMovil(dc: DataConnect, vars: RegistrarIncidenciaComandaMovilVariables): MutationPromise<RegistrarIncidenciaComandaMovilData, RegistrarIncidenciaComandaMovilVariables>;

interface EntregarComandaMovilRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EntregarComandaMovilVariables): MutationRef<EntregarComandaMovilData, EntregarComandaMovilVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EntregarComandaMovilVariables): MutationRef<EntregarComandaMovilData, EntregarComandaMovilVariables>;
  operationName: string;
}
export const entregarComandaMovilRef: EntregarComandaMovilRef;

export function entregarComandaMovil(vars: EntregarComandaMovilVariables): MutationPromise<EntregarComandaMovilData, EntregarComandaMovilVariables>;
export function entregarComandaMovil(dc: DataConnect, vars: EntregarComandaMovilVariables): MutationPromise<EntregarComandaMovilData, EntregarComandaMovilVariables>;

interface ReportarProblemaEntregaMovilRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReportarProblemaEntregaMovilVariables): MutationRef<ReportarProblemaEntregaMovilData, ReportarProblemaEntregaMovilVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ReportarProblemaEntregaMovilVariables): MutationRef<ReportarProblemaEntregaMovilData, ReportarProblemaEntregaMovilVariables>;
  operationName: string;
}
export const reportarProblemaEntregaMovilRef: ReportarProblemaEntregaMovilRef;

export function reportarProblemaEntregaMovil(vars: ReportarProblemaEntregaMovilVariables): MutationPromise<ReportarProblemaEntregaMovilData, ReportarProblemaEntregaMovilVariables>;
export function reportarProblemaEntregaMovil(dc: DataConnect, vars: ReportarProblemaEntregaMovilVariables): MutationPromise<ReportarProblemaEntregaMovilData, ReportarProblemaEntregaMovilVariables>;

interface RegistrarSalidaFlotaMovilRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarSalidaFlotaMovilVariables): MutationRef<RegistrarSalidaFlotaMovilData, RegistrarSalidaFlotaMovilVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarSalidaFlotaMovilVariables): MutationRef<RegistrarSalidaFlotaMovilData, RegistrarSalidaFlotaMovilVariables>;
  operationName: string;
}
export const registrarSalidaFlotaMovilRef: RegistrarSalidaFlotaMovilRef;

export function registrarSalidaFlotaMovil(vars: RegistrarSalidaFlotaMovilVariables): MutationPromise<RegistrarSalidaFlotaMovilData, RegistrarSalidaFlotaMovilVariables>;
export function registrarSalidaFlotaMovil(dc: DataConnect, vars: RegistrarSalidaFlotaMovilVariables): MutationPromise<RegistrarSalidaFlotaMovilData, RegistrarSalidaFlotaMovilVariables>;

interface RegistrarRetornoFlotaMovilRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarRetornoFlotaMovilVariables): MutationRef<RegistrarRetornoFlotaMovilData, RegistrarRetornoFlotaMovilVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarRetornoFlotaMovilVariables): MutationRef<RegistrarRetornoFlotaMovilData, RegistrarRetornoFlotaMovilVariables>;
  operationName: string;
}
export const registrarRetornoFlotaMovilRef: RegistrarRetornoFlotaMovilRef;

export function registrarRetornoFlotaMovil(vars: RegistrarRetornoFlotaMovilVariables): MutationPromise<RegistrarRetornoFlotaMovilData, RegistrarRetornoFlotaMovilVariables>;
export function registrarRetornoFlotaMovil(dc: DataConnect, vars: RegistrarRetornoFlotaMovilVariables): MutationPromise<RegistrarRetornoFlotaMovilData, RegistrarRetornoFlotaMovilVariables>;

interface RegistrarConteoInventarioMovilRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarConteoInventarioMovilVariables): MutationRef<RegistrarConteoInventarioMovilData, RegistrarConteoInventarioMovilVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarConteoInventarioMovilVariables): MutationRef<RegistrarConteoInventarioMovilData, RegistrarConteoInventarioMovilVariables>;
  operationName: string;
}
export const registrarConteoInventarioMovilRef: RegistrarConteoInventarioMovilRef;

export function registrarConteoInventarioMovil(vars: RegistrarConteoInventarioMovilVariables): MutationPromise<RegistrarConteoInventarioMovilData, RegistrarConteoInventarioMovilVariables>;
export function registrarConteoInventarioMovil(dc: DataConnect, vars: RegistrarConteoInventarioMovilVariables): MutationPromise<RegistrarConteoInventarioMovilData, RegistrarConteoInventarioMovilVariables>;

interface RegistrarseRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarseVariables): MutationRef<RegistrarseData, RegistrarseVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarseVariables): MutationRef<RegistrarseData, RegistrarseVariables>;
  operationName: string;
}
export const registrarseRef: RegistrarseRef;

export function registrarse(vars: RegistrarseVariables): MutationPromise<RegistrarseData, RegistrarseVariables>;
export function registrarse(dc: DataConnect, vars: RegistrarseVariables): MutationPromise<RegistrarseData, RegistrarseVariables>;

interface CrearUsuarioAdministradoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearUsuarioAdministradoVariables): MutationRef<CrearUsuarioAdministradoData, CrearUsuarioAdministradoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearUsuarioAdministradoVariables): MutationRef<CrearUsuarioAdministradoData, CrearUsuarioAdministradoVariables>;
  operationName: string;
}
export const crearUsuarioAdministradoRef: CrearUsuarioAdministradoRef;

export function crearUsuarioAdministrado(vars: CrearUsuarioAdministradoVariables): MutationPromise<CrearUsuarioAdministradoData, CrearUsuarioAdministradoVariables>;
export function crearUsuarioAdministrado(dc: DataConnect, vars: CrearUsuarioAdministradoVariables): MutationPromise<CrearUsuarioAdministradoData, CrearUsuarioAdministradoVariables>;

interface RegistrarseComoClienteRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarseComoClienteVariables): MutationRef<RegistrarseComoClienteData, RegistrarseComoClienteVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarseComoClienteVariables): MutationRef<RegistrarseComoClienteData, RegistrarseComoClienteVariables>;
  operationName: string;
}
export const registrarseComoClienteRef: RegistrarseComoClienteRef;

export function registrarseComoCliente(vars: RegistrarseComoClienteVariables): MutationPromise<RegistrarseComoClienteData, RegistrarseComoClienteVariables>;
export function registrarseComoCliente(dc: DataConnect, vars: RegistrarseComoClienteVariables): MutationPromise<RegistrarseComoClienteData, RegistrarseComoClienteVariables>;

interface CrearClienteAdministradoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearClienteAdministradoVariables): MutationRef<CrearClienteAdministradoData, CrearClienteAdministradoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearClienteAdministradoVariables): MutationRef<CrearClienteAdministradoData, CrearClienteAdministradoVariables>;
  operationName: string;
}
export const crearClienteAdministradoRef: CrearClienteAdministradoRef;

export function crearClienteAdministrado(vars: CrearClienteAdministradoVariables): MutationPromise<CrearClienteAdministradoData, CrearClienteAdministradoVariables>;
export function crearClienteAdministrado(dc: DataConnect, vars: CrearClienteAdministradoVariables): MutationPromise<CrearClienteAdministradoData, CrearClienteAdministradoVariables>;

interface AceptarCondicionesVigentesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AceptarCondicionesVigentesVariables): MutationRef<AceptarCondicionesVigentesData, AceptarCondicionesVigentesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AceptarCondicionesVigentesVariables): MutationRef<AceptarCondicionesVigentesData, AceptarCondicionesVigentesVariables>;
  operationName: string;
}
export const aceptarCondicionesVigentesRef: AceptarCondicionesVigentesRef;

export function aceptarCondicionesVigentes(vars: AceptarCondicionesVigentesVariables): MutationPromise<AceptarCondicionesVigentesData, AceptarCondicionesVigentesVariables>;
export function aceptarCondicionesVigentes(dc: DataConnect, vars: AceptarCondicionesVigentesVariables): MutationPromise<AceptarCondicionesVigentesData, AceptarCondicionesVigentesVariables>;

interface CrearClienteConCuentaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearClienteConCuentaVariables): MutationRef<CrearClienteConCuentaData, CrearClienteConCuentaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearClienteConCuentaVariables): MutationRef<CrearClienteConCuentaData, CrearClienteConCuentaVariables>;
  operationName: string;
}
export const crearClienteConCuentaRef: CrearClienteConCuentaRef;

export function crearClienteConCuenta(vars: CrearClienteConCuentaVariables): MutationPromise<CrearClienteConCuentaData, CrearClienteConCuentaVariables>;
export function crearClienteConCuenta(dc: DataConnect, vars: CrearClienteConCuentaVariables): MutationPromise<CrearClienteConCuentaData, CrearClienteConCuentaVariables>;

interface ActualizarUsuarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ActualizarUsuarioVariables): MutationRef<ActualizarUsuarioData, ActualizarUsuarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ActualizarUsuarioVariables): MutationRef<ActualizarUsuarioData, ActualizarUsuarioVariables>;
  operationName: string;
}
export const actualizarUsuarioRef: ActualizarUsuarioRef;

export function actualizarUsuario(vars: ActualizarUsuarioVariables): MutationPromise<ActualizarUsuarioData, ActualizarUsuarioVariables>;
export function actualizarUsuario(dc: DataConnect, vars: ActualizarUsuarioVariables): MutationPromise<ActualizarUsuarioData, ActualizarUsuarioVariables>;

interface CrearVehiculoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearVehiculoVariables): MutationRef<CrearVehiculoData, CrearVehiculoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearVehiculoVariables): MutationRef<CrearVehiculoData, CrearVehiculoVariables>;
  operationName: string;
}
export const crearVehiculoRef: CrearVehiculoRef;

export function crearVehiculo(vars: CrearVehiculoVariables): MutationPromise<CrearVehiculoData, CrearVehiculoVariables>;
export function crearVehiculo(dc: DataConnect, vars: CrearVehiculoVariables): MutationPromise<CrearVehiculoData, CrearVehiculoVariables>;

interface ActualizarVehiculoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ActualizarVehiculoVariables): MutationRef<ActualizarVehiculoData, ActualizarVehiculoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ActualizarVehiculoVariables): MutationRef<ActualizarVehiculoData, ActualizarVehiculoVariables>;
  operationName: string;
}
export const actualizarVehiculoRef: ActualizarVehiculoRef;

export function actualizarVehiculo(vars: ActualizarVehiculoVariables): MutationPromise<ActualizarVehiculoData, ActualizarVehiculoVariables>;
export function actualizarVehiculo(dc: DataConnect, vars: ActualizarVehiculoVariables): MutationPromise<ActualizarVehiculoData, ActualizarVehiculoVariables>;

interface CrearSalidaVehiculoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearSalidaVehiculoVariables): MutationRef<CrearSalidaVehiculoData, CrearSalidaVehiculoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearSalidaVehiculoVariables): MutationRef<CrearSalidaVehiculoData, CrearSalidaVehiculoVariables>;
  operationName: string;
}
export const crearSalidaVehiculoRef: CrearSalidaVehiculoRef;

export function crearSalidaVehiculo(vars: CrearSalidaVehiculoVariables): MutationPromise<CrearSalidaVehiculoData, CrearSalidaVehiculoVariables>;
export function crearSalidaVehiculo(dc: DataConnect, vars: CrearSalidaVehiculoVariables): MutationPromise<CrearSalidaVehiculoData, CrearSalidaVehiculoVariables>;

interface RegistrarInspeccionAntesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarInspeccionAntesVariables): MutationRef<RegistrarInspeccionAntesData, RegistrarInspeccionAntesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarInspeccionAntesVariables): MutationRef<RegistrarInspeccionAntesData, RegistrarInspeccionAntesVariables>;
  operationName: string;
}
export const registrarInspeccionAntesRef: RegistrarInspeccionAntesRef;

export function registrarInspeccionAntes(vars: RegistrarInspeccionAntesVariables): MutationPromise<RegistrarInspeccionAntesData, RegistrarInspeccionAntesVariables>;
export function registrarInspeccionAntes(dc: DataConnect, vars: RegistrarInspeccionAntesVariables): MutationPromise<RegistrarInspeccionAntesData, RegistrarInspeccionAntesVariables>;

interface IniciarSalidaVehiculoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: IniciarSalidaVehiculoVariables): MutationRef<IniciarSalidaVehiculoData, IniciarSalidaVehiculoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: IniciarSalidaVehiculoVariables): MutationRef<IniciarSalidaVehiculoData, IniciarSalidaVehiculoVariables>;
  operationName: string;
}
export const iniciarSalidaVehiculoRef: IniciarSalidaVehiculoRef;

export function iniciarSalidaVehiculo(vars: IniciarSalidaVehiculoVariables): MutationPromise<IniciarSalidaVehiculoData, IniciarSalidaVehiculoVariables>;
export function iniciarSalidaVehiculo(dc: DataConnect, vars: IniciarSalidaVehiculoVariables): MutationPromise<IniciarSalidaVehiculoData, IniciarSalidaVehiculoVariables>;

interface RegistrarInspeccionDespuesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarInspeccionDespuesVariables): MutationRef<RegistrarInspeccionDespuesData, RegistrarInspeccionDespuesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarInspeccionDespuesVariables): MutationRef<RegistrarInspeccionDespuesData, RegistrarInspeccionDespuesVariables>;
  operationName: string;
}
export const registrarInspeccionDespuesRef: RegistrarInspeccionDespuesRef;

export function registrarInspeccionDespues(vars: RegistrarInspeccionDespuesVariables): MutationPromise<RegistrarInspeccionDespuesData, RegistrarInspeccionDespuesVariables>;
export function registrarInspeccionDespues(dc: DataConnect, vars: RegistrarInspeccionDespuesVariables): MutationPromise<RegistrarInspeccionDespuesData, RegistrarInspeccionDespuesVariables>;

interface AgregarFotoInspeccionVehiculoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AgregarFotoInspeccionVehiculoVariables): MutationRef<AgregarFotoInspeccionVehiculoData, AgregarFotoInspeccionVehiculoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AgregarFotoInspeccionVehiculoVariables): MutationRef<AgregarFotoInspeccionVehiculoData, AgregarFotoInspeccionVehiculoVariables>;
  operationName: string;
}
export const agregarFotoInspeccionVehiculoRef: AgregarFotoInspeccionVehiculoRef;

export function agregarFotoInspeccionVehiculo(vars: AgregarFotoInspeccionVehiculoVariables): MutationPromise<AgregarFotoInspeccionVehiculoData, AgregarFotoInspeccionVehiculoVariables>;
export function agregarFotoInspeccionVehiculo(dc: DataConnect, vars: AgregarFotoInspeccionVehiculoVariables): MutationPromise<AgregarFotoInspeccionVehiculoData, AgregarFotoInspeccionVehiculoVariables>;

interface CrearClienteComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearClienteComandaVariables): MutationRef<CrearClienteComandaData, CrearClienteComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearClienteComandaVariables): MutationRef<CrearClienteComandaData, CrearClienteComandaVariables>;
  operationName: string;
}
export const crearClienteComandaRef: CrearClienteComandaRef;

export function crearClienteComanda(vars: CrearClienteComandaVariables): MutationPromise<CrearClienteComandaData, CrearClienteComandaVariables>;
export function crearClienteComanda(dc: DataConnect, vars: CrearClienteComandaVariables): MutationPromise<CrearClienteComandaData, CrearClienteComandaVariables>;

interface EditarFichaClienteRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EditarFichaClienteVariables): MutationRef<EditarFichaClienteData, EditarFichaClienteVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EditarFichaClienteVariables): MutationRef<EditarFichaClienteData, EditarFichaClienteVariables>;
  operationName: string;
}
export const editarFichaClienteRef: EditarFichaClienteRef;

export function editarFichaCliente(vars: EditarFichaClienteVariables): MutationPromise<EditarFichaClienteData, EditarFichaClienteVariables>;
export function editarFichaCliente(dc: DataConnect, vars: EditarFichaClienteVariables): MutationPromise<EditarFichaClienteData, EditarFichaClienteVariables>;

interface CrearComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearComandaVariables): MutationRef<CrearComandaData, CrearComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearComandaVariables): MutationRef<CrearComandaData, CrearComandaVariables>;
  operationName: string;
}
export const crearComandaRef: CrearComandaRef;

export function crearComanda(vars: CrearComandaVariables): MutationPromise<CrearComandaData, CrearComandaVariables>;
export function crearComanda(dc: DataConnect, vars: CrearComandaVariables): MutationPromise<CrearComandaData, CrearComandaVariables>;

interface AgregarComandaDetalleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AgregarComandaDetalleVariables): MutationRef<AgregarComandaDetalleData, AgregarComandaDetalleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AgregarComandaDetalleVariables): MutationRef<AgregarComandaDetalleData, AgregarComandaDetalleVariables>;
  operationName: string;
}
export const agregarComandaDetalleRef: AgregarComandaDetalleRef;

export function agregarComandaDetalle(vars: AgregarComandaDetalleVariables): MutationPromise<AgregarComandaDetalleData, AgregarComandaDetalleVariables>;
export function agregarComandaDetalle(dc: DataConnect, vars: AgregarComandaDetalleVariables): MutationPromise<AgregarComandaDetalleData, AgregarComandaDetalleVariables>;

interface AnularComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AnularComandaVariables): MutationRef<AnularComandaData, AnularComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AnularComandaVariables): MutationRef<AnularComandaData, AnularComandaVariables>;
  operationName: string;
}
export const anularComandaRef: AnularComandaRef;

export function anularComanda(vars: AnularComandaVariables): MutationPromise<AnularComandaData, AnularComandaVariables>;
export function anularComanda(dc: DataConnect, vars: AnularComandaVariables): MutationPromise<AnularComandaData, AnularComandaVariables>;

interface EntregarComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EntregarComandaVariables): MutationRef<EntregarComandaData, EntregarComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EntregarComandaVariables): MutationRef<EntregarComandaData, EntregarComandaVariables>;
  operationName: string;
}
export const entregarComandaRef: EntregarComandaRef;

export function entregarComanda(vars: EntregarComandaVariables): MutationPromise<EntregarComandaData, EntregarComandaVariables>;
export function entregarComanda(dc: DataConnect, vars: EntregarComandaVariables): MutationPromise<EntregarComandaData, EntregarComandaVariables>;

interface ReportarProblemaEntregaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReportarProblemaEntregaVariables): MutationRef<ReportarProblemaEntregaData, ReportarProblemaEntregaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ReportarProblemaEntregaVariables): MutationRef<ReportarProblemaEntregaData, ReportarProblemaEntregaVariables>;
  operationName: string;
}
export const reportarProblemaEntregaRef: ReportarProblemaEntregaRef;

export function reportarProblemaEntrega(vars: ReportarProblemaEntregaVariables): MutationPromise<ReportarProblemaEntregaData, ReportarProblemaEntregaVariables>;
export function reportarProblemaEntrega(dc: DataConnect, vars: ReportarProblemaEntregaVariables): MutationPromise<ReportarProblemaEntregaData, ReportarProblemaEntregaVariables>;

interface EditarComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EditarComandaVariables): MutationRef<EditarComandaData, EditarComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EditarComandaVariables): MutationRef<EditarComandaData, EditarComandaVariables>;
  operationName: string;
}
export const editarComandaRef: EditarComandaRef;

export function editarComanda(vars: EditarComandaVariables): MutationPromise<EditarComandaData, EditarComandaVariables>;
export function editarComanda(dc: DataConnect, vars: EditarComandaVariables): MutationPromise<EditarComandaData, EditarComandaVariables>;

interface EliminarDetallesComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EliminarDetallesComandaVariables): MutationRef<EliminarDetallesComandaData, EliminarDetallesComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EliminarDetallesComandaVariables): MutationRef<EliminarDetallesComandaData, EliminarDetallesComandaVariables>;
  operationName: string;
}
export const eliminarDetallesComandaRef: EliminarDetallesComandaRef;

export function eliminarDetallesComanda(vars: EliminarDetallesComandaVariables): MutationPromise<EliminarDetallesComandaData, EliminarDetallesComandaVariables>;
export function eliminarDetallesComanda(dc: DataConnect, vars: EliminarDetallesComandaVariables): MutationPromise<EliminarDetallesComandaData, EliminarDetallesComandaVariables>;

interface CrearTipoPrendaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearTipoPrendaVariables): MutationRef<CrearTipoPrendaData, CrearTipoPrendaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearTipoPrendaVariables): MutationRef<CrearTipoPrendaData, CrearTipoPrendaVariables>;
  operationName: string;
}
export const crearTipoPrendaRef: CrearTipoPrendaRef;

export function crearTipoPrenda(vars: CrearTipoPrendaVariables): MutationPromise<CrearTipoPrendaData, CrearTipoPrendaVariables>;
export function crearTipoPrenda(dc: DataConnect, vars: CrearTipoPrendaVariables): MutationPromise<CrearTipoPrendaData, CrearTipoPrendaVariables>;

interface CrearTipoServicioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearTipoServicioVariables): MutationRef<CrearTipoServicioData, CrearTipoServicioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearTipoServicioVariables): MutationRef<CrearTipoServicioData, CrearTipoServicioVariables>;
  operationName: string;
}
export const crearTipoServicioRef: CrearTipoServicioRef;

export function crearTipoServicio(vars: CrearTipoServicioVariables): MutationPromise<CrearTipoServicioData, CrearTipoServicioVariables>;
export function crearTipoServicio(dc: DataConnect, vars: CrearTipoServicioVariables): MutationPromise<CrearTipoServicioData, CrearTipoServicioVariables>;

interface CrearInsumoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CrearInsumoVariables): MutationRef<CrearInsumoData, CrearInsumoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CrearInsumoVariables): MutationRef<CrearInsumoData, CrearInsumoVariables>;
  operationName: string;
}
export const crearInsumoRef: CrearInsumoRef;

export function crearInsumo(vars: CrearInsumoVariables): MutationPromise<CrearInsumoData, CrearInsumoVariables>;
export function crearInsumo(dc: DataConnect, vars: CrearInsumoVariables): MutationPromise<CrearInsumoData, CrearInsumoVariables>;

interface ActualizarInsumoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ActualizarInsumoVariables): MutationRef<ActualizarInsumoData, ActualizarInsumoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ActualizarInsumoVariables): MutationRef<ActualizarInsumoData, ActualizarInsumoVariables>;
  operationName: string;
}
export const actualizarInsumoRef: ActualizarInsumoRef;

export function actualizarInsumo(vars: ActualizarInsumoVariables): MutationPromise<ActualizarInsumoData, ActualizarInsumoVariables>;
export function actualizarInsumo(dc: DataConnect, vars: ActualizarInsumoVariables): MutationPromise<ActualizarInsumoData, ActualizarInsumoVariables>;

interface RegistrarEntradaInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarEntradaInventarioVariables): MutationRef<RegistrarEntradaInventarioData, RegistrarEntradaInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarEntradaInventarioVariables): MutationRef<RegistrarEntradaInventarioData, RegistrarEntradaInventarioVariables>;
  operationName: string;
}
export const registrarEntradaInventarioRef: RegistrarEntradaInventarioRef;

export function registrarEntradaInventario(vars: RegistrarEntradaInventarioVariables): MutationPromise<RegistrarEntradaInventarioData, RegistrarEntradaInventarioVariables>;
export function registrarEntradaInventario(dc: DataConnect, vars: RegistrarEntradaInventarioVariables): MutationPromise<RegistrarEntradaInventarioData, RegistrarEntradaInventarioVariables>;

interface RegistrarSalidaInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarSalidaInventarioVariables): MutationRef<RegistrarSalidaInventarioData, RegistrarSalidaInventarioVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarSalidaInventarioVariables): MutationRef<RegistrarSalidaInventarioData, RegistrarSalidaInventarioVariables>;
  operationName: string;
}
export const registrarSalidaInventarioRef: RegistrarSalidaInventarioRef;

export function registrarSalidaInventario(vars: RegistrarSalidaInventarioVariables): MutationPromise<RegistrarSalidaInventarioData, RegistrarSalidaInventarioVariables>;
export function registrarSalidaInventario(dc: DataConnect, vars: RegistrarSalidaInventarioVariables): MutationPromise<RegistrarSalidaInventarioData, RegistrarSalidaInventarioVariables>;

interface GetMisComandasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetMisComandasVariables): QueryRef<GetMisComandasData, GetMisComandasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetMisComandasVariables): QueryRef<GetMisComandasData, GetMisComandasVariables>;
  operationName: string;
}
export const getMisComandasRef: GetMisComandasRef;

export function getMisComandas(vars?: GetMisComandasVariables, options?: ExecuteQueryOptions): QueryPromise<GetMisComandasData, GetMisComandasVariables>;
export function getMisComandas(dc: DataConnect, vars?: GetMisComandasVariables, options?: ExecuteQueryOptions): QueryPromise<GetMisComandasData, GetMisComandasVariables>;

interface VincularMiComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: VincularMiComandaVariables): MutationRef<VincularMiComandaData, VincularMiComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: VincularMiComandaVariables): MutationRef<VincularMiComandaData, VincularMiComandaVariables>;
  operationName: string;
}
export const vincularMiComandaRef: VincularMiComandaRef;

export function vincularMiComanda(vars: VincularMiComandaVariables): MutationPromise<VincularMiComandaData, VincularMiComandaVariables>;
export function vincularMiComanda(dc: DataConnect, vars: VincularMiComandaVariables): MutationPromise<VincularMiComandaData, VincularMiComandaVariables>;

interface AutorizarGestionPrivacidadRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<AutorizarGestionPrivacidadData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<AutorizarGestionPrivacidadData, undefined>;
  operationName: string;
}
export const autorizarGestionPrivacidadRef: AutorizarGestionPrivacidadRef;

export function autorizarGestionPrivacidad(options?: ExecuteQueryOptions): QueryPromise<AutorizarGestionPrivacidadData, undefined>;
export function autorizarGestionPrivacidad(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<AutorizarGestionPrivacidadData, undefined>;

interface GetComprobanteDerechoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetComprobanteDerechoVariables): QueryRef<GetComprobanteDerechoData, GetComprobanteDerechoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetComprobanteDerechoVariables): QueryRef<GetComprobanteDerechoData, GetComprobanteDerechoVariables>;
  operationName: string;
}
export const getComprobanteDerechoRef: GetComprobanteDerechoRef;

export function getComprobanteDerecho(vars: GetComprobanteDerechoVariables, options?: ExecuteQueryOptions): QueryPromise<GetComprobanteDerechoData, GetComprobanteDerechoVariables>;
export function getComprobanteDerecho(dc: DataConnect, vars: GetComprobanteDerechoVariables, options?: ExecuteQueryOptions): QueryPromise<GetComprobanteDerechoData, GetComprobanteDerechoVariables>;

interface RecibirSolicitudDerechoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RecibirSolicitudDerechoVariables): MutationRef<RecibirSolicitudDerechoData, RecibirSolicitudDerechoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RecibirSolicitudDerechoVariables): MutationRef<RecibirSolicitudDerechoData, RecibirSolicitudDerechoVariables>;
  operationName: string;
}
export const recibirSolicitudDerechoRef: RecibirSolicitudDerechoRef;

export function recibirSolicitudDerecho(vars: RecibirSolicitudDerechoVariables): MutationPromise<RecibirSolicitudDerechoData, RecibirSolicitudDerechoVariables>;
export function recibirSolicitudDerecho(dc: DataConnect, vars: RecibirSolicitudDerechoVariables): MutationPromise<RecibirSolicitudDerechoData, RecibirSolicitudDerechoVariables>;

interface ListarSolicitudesDerechoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: ListarSolicitudesDerechoVariables): QueryRef<ListarSolicitudesDerechoData, ListarSolicitudesDerechoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: ListarSolicitudesDerechoVariables): QueryRef<ListarSolicitudesDerechoData, ListarSolicitudesDerechoVariables>;
  operationName: string;
}
export const listarSolicitudesDerechoRef: ListarSolicitudesDerechoRef;

export function listarSolicitudesDerecho(vars?: ListarSolicitudesDerechoVariables, options?: ExecuteQueryOptions): QueryPromise<ListarSolicitudesDerechoData, ListarSolicitudesDerechoVariables>;
export function listarSolicitudesDerecho(dc: DataConnect, vars?: ListarSolicitudesDerechoVariables, options?: ExecuteQueryOptions): QueryPromise<ListarSolicitudesDerechoData, ListarSolicitudesDerechoVariables>;

interface GestionarSolicitudDerechoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GestionarSolicitudDerechoVariables): MutationRef<GestionarSolicitudDerechoData, GestionarSolicitudDerechoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GestionarSolicitudDerechoVariables): MutationRef<GestionarSolicitudDerechoData, GestionarSolicitudDerechoVariables>;
  operationName: string;
}
export const gestionarSolicitudDerechoRef: GestionarSolicitudDerechoRef;

export function gestionarSolicitudDerecho(vars: GestionarSolicitudDerechoVariables): MutationPromise<GestionarSolicitudDerechoData, GestionarSolicitudDerechoVariables>;
export function gestionarSolicitudDerecho(dc: DataConnect, vars: GestionarSolicitudDerechoVariables): MutationPromise<GestionarSolicitudDerechoData, GestionarSolicitudDerechoVariables>;

interface ContarLimitesContactoVencidosRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ContarLimitesContactoVencidosVariables): QueryRef<ContarLimitesContactoVencidosData, ContarLimitesContactoVencidosVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ContarLimitesContactoVencidosVariables): QueryRef<ContarLimitesContactoVencidosData, ContarLimitesContactoVencidosVariables>;
  operationName: string;
}
export const contarLimitesContactoVencidosRef: ContarLimitesContactoVencidosRef;

export function contarLimitesContactoVencidos(vars: ContarLimitesContactoVencidosVariables, options?: ExecuteQueryOptions): QueryPromise<ContarLimitesContactoVencidosData, ContarLimitesContactoVencidosVariables>;
export function contarLimitesContactoVencidos(dc: DataConnect, vars: ContarLimitesContactoVencidosVariables, options?: ExecuteQueryOptions): QueryPromise<ContarLimitesContactoVencidosData, ContarLimitesContactoVencidosVariables>;

interface PurgarLimitesContactoRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: PurgarLimitesContactoVariables): MutationRef<PurgarLimitesContactoData, PurgarLimitesContactoVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: PurgarLimitesContactoVariables): MutationRef<PurgarLimitesContactoData, PurgarLimitesContactoVariables>;
  operationName: string;
}
export const purgarLimitesContactoRef: PurgarLimitesContactoRef;

export function purgarLimitesContacto(vars: PurgarLimitesContactoVariables): MutationPromise<PurgarLimitesContactoData, PurgarLimitesContactoVariables>;
export function purgarLimitesContacto(dc: DataConnect, vars: PurgarLimitesContactoVariables): MutationPromise<PurgarLimitesContactoData, PurgarLimitesContactoVariables>;

interface AsociarFlujoComandaPendienteRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AsociarFlujoComandaPendienteVariables): MutationRef<AsociarFlujoComandaPendienteData, AsociarFlujoComandaPendienteVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AsociarFlujoComandaPendienteVariables): MutationRef<AsociarFlujoComandaPendienteData, AsociarFlujoComandaPendienteVariables>;
  operationName: string;
}
export const asociarFlujoComandaPendienteRef: AsociarFlujoComandaPendienteRef;

export function asociarFlujoComandaPendiente(vars: AsociarFlujoComandaPendienteVariables): MutationPromise<AsociarFlujoComandaPendienteData, AsociarFlujoComandaPendienteVariables>;
export function asociarFlujoComandaPendiente(dc: DataConnect, vars: AsociarFlujoComandaPendienteVariables): MutationPromise<AsociarFlujoComandaPendienteData, AsociarFlujoComandaPendienteVariables>;

interface ConfigurarEtapaProduccionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ConfigurarEtapaProduccionVariables): MutationRef<ConfigurarEtapaProduccionData, ConfigurarEtapaProduccionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ConfigurarEtapaProduccionVariables): MutationRef<ConfigurarEtapaProduccionData, ConfigurarEtapaProduccionVariables>;
  operationName: string;
}
export const configurarEtapaProduccionRef: ConfigurarEtapaProduccionRef;

export function configurarEtapaProduccion(vars: ConfigurarEtapaProduccionVariables): MutationPromise<ConfigurarEtapaProduccionData, ConfigurarEtapaProduccionVariables>;
export function configurarEtapaProduccion(dc: DataConnect, vars: ConfigurarEtapaProduccionVariables): MutationPromise<ConfigurarEtapaProduccionData, ConfigurarEtapaProduccionVariables>;

interface ConfigurarLimitesEtapasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ConfigurarLimitesEtapasVariables): MutationRef<ConfigurarLimitesEtapasData, ConfigurarLimitesEtapasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ConfigurarLimitesEtapasVariables): MutationRef<ConfigurarLimitesEtapasData, ConfigurarLimitesEtapasVariables>;
  operationName: string;
}
export const configurarLimitesEtapasRef: ConfigurarLimitesEtapasRef;

export function configurarLimitesEtapas(vars: ConfigurarLimitesEtapasVariables): MutationPromise<ConfigurarLimitesEtapasData, ConfigurarLimitesEtapasVariables>;
export function configurarLimitesEtapas(dc: DataConnect, vars: ConfigurarLimitesEtapasVariables): MutationPromise<ConfigurarLimitesEtapasData, ConfigurarLimitesEtapasVariables>;

interface CompletarEtapaComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CompletarEtapaComandaVariables): MutationRef<CompletarEtapaComandaData, CompletarEtapaComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CompletarEtapaComandaVariables): MutationRef<CompletarEtapaComandaData, CompletarEtapaComandaVariables>;
  operationName: string;
}
export const completarEtapaComandaRef: CompletarEtapaComandaRef;

export function completarEtapaComanda(vars: CompletarEtapaComandaVariables): MutationPromise<CompletarEtapaComandaData, CompletarEtapaComandaVariables>;
export function completarEtapaComanda(dc: DataConnect, vars: CompletarEtapaComandaVariables): MutationPromise<CompletarEtapaComandaData, CompletarEtapaComandaVariables>;

interface RegistrarIncidenciaComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarIncidenciaComandaVariables): MutationRef<RegistrarIncidenciaComandaData, RegistrarIncidenciaComandaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarIncidenciaComandaVariables): MutationRef<RegistrarIncidenciaComandaData, RegistrarIncidenciaComandaVariables>;
  operationName: string;
}
export const registrarIncidenciaComandaRef: RegistrarIncidenciaComandaRef;

export function registrarIncidenciaComanda(vars: RegistrarIncidenciaComandaVariables): MutationPromise<RegistrarIncidenciaComandaData, RegistrarIncidenciaComandaVariables>;
export function registrarIncidenciaComanda(dc: DataConnect, vars: RegistrarIncidenciaComandaVariables): MutationPromise<RegistrarIncidenciaComandaData, RegistrarIncidenciaComandaVariables>;

interface ActualizarEstadoIncidenciaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ActualizarEstadoIncidenciaVariables): MutationRef<ActualizarEstadoIncidenciaData, ActualizarEstadoIncidenciaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ActualizarEstadoIncidenciaVariables): MutationRef<ActualizarEstadoIncidenciaData, ActualizarEstadoIncidenciaVariables>;
  operationName: string;
}
export const actualizarEstadoIncidenciaRef: ActualizarEstadoIncidenciaRef;

export function actualizarEstadoIncidencia(vars: ActualizarEstadoIncidenciaVariables): MutationPromise<ActualizarEstadoIncidenciaData, ActualizarEstadoIncidenciaVariables>;
export function actualizarEstadoIncidencia(dc: DataConnect, vars: ActualizarEstadoIncidenciaVariables): MutationPromise<ActualizarEstadoIncidenciaData, ActualizarEstadoIncidenciaVariables>;

interface ReasignarOperarioEtapaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReasignarOperarioEtapaVariables): MutationRef<ReasignarOperarioEtapaData, ReasignarOperarioEtapaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ReasignarOperarioEtapaVariables): MutationRef<ReasignarOperarioEtapaData, ReasignarOperarioEtapaVariables>;
  operationName: string;
}
export const reasignarOperarioEtapaRef: ReasignarOperarioEtapaRef;

export function reasignarOperarioEtapa(vars: ReasignarOperarioEtapaVariables): MutationPromise<ReasignarOperarioEtapaData, ReasignarOperarioEtapaVariables>;
export function reasignarOperarioEtapa(dc: DataConnect, vars: ReasignarOperarioEtapaVariables): MutationPromise<ReasignarOperarioEtapaData, ReasignarOperarioEtapaVariables>;

interface GetEtapasProduccionRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetEtapasProduccionData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetEtapasProduccionData, undefined>;
  operationName: string;
}
export const getEtapasProduccionRef: GetEtapasProduccionRef;

export function getEtapasProduccion(options?: ExecuteQueryOptions): QueryPromise<GetEtapasProduccionData, undefined>;
export function getEtapasProduccion(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetEtapasProduccionData, undefined>;

interface GetSeguimientoProduccionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetSeguimientoProduccionVariables): QueryRef<GetSeguimientoProduccionData, GetSeguimientoProduccionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetSeguimientoProduccionVariables): QueryRef<GetSeguimientoProduccionData, GetSeguimientoProduccionVariables>;
  operationName: string;
}
export const getSeguimientoProduccionRef: GetSeguimientoProduccionRef;

export function getSeguimientoProduccion(vars?: GetSeguimientoProduccionVariables, options?: ExecuteQueryOptions): QueryPromise<GetSeguimientoProduccionData, GetSeguimientoProduccionVariables>;
export function getSeguimientoProduccion(dc: DataConnect, vars?: GetSeguimientoProduccionVariables, options?: ExecuteQueryOptions): QueryPromise<GetSeguimientoProduccionData, GetSeguimientoProduccionVariables>;

interface GetPanelProduccionRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetPanelProduccionVariables): QueryRef<GetPanelProduccionData, GetPanelProduccionVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetPanelProduccionVariables): QueryRef<GetPanelProduccionData, GetPanelProduccionVariables>;
  operationName: string;
}
export const getPanelProduccionRef: GetPanelProduccionRef;

export function getPanelProduccion(vars?: GetPanelProduccionVariables, options?: ExecuteQueryOptions): QueryPromise<GetPanelProduccionData, GetPanelProduccionVariables>;
export function getPanelProduccion(dc: DataConnect, vars?: GetPanelProduccionVariables, options?: ExecuteQueryOptions): QueryPromise<GetPanelProduccionData, GetPanelProduccionVariables>;

interface GetComandasParaAlertasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetComandasParaAlertasVariables): QueryRef<GetComandasParaAlertasData, GetComandasParaAlertasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetComandasParaAlertasVariables): QueryRef<GetComandasParaAlertasData, GetComandasParaAlertasVariables>;
  operationName: string;
}
export const getComandasParaAlertasRef: GetComandasParaAlertasRef;

export function getComandasParaAlertas(vars?: GetComandasParaAlertasVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandasParaAlertasData, GetComandasParaAlertasVariables>;
export function getComandasParaAlertas(dc: DataConnect, vars?: GetComandasParaAlertasVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandasParaAlertasData, GetComandasParaAlertasVariables>;

interface GetIncidenciasRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetIncidenciasData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetIncidenciasData, undefined>;
  operationName: string;
}
export const getIncidenciasRef: GetIncidenciasRef;

export function getIncidencias(options?: ExecuteQueryOptions): QueryPromise<GetIncidenciasData, undefined>;
export function getIncidencias(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetIncidenciasData, undefined>;

interface GetMiComandaGuardadaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetMiComandaGuardadaVariables): QueryRef<GetMiComandaGuardadaData, GetMiComandaGuardadaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetMiComandaGuardadaVariables): QueryRef<GetMiComandaGuardadaData, GetMiComandaGuardadaVariables>;
  operationName: string;
}
export const getMiComandaGuardadaRef: GetMiComandaGuardadaRef;

export function getMiComandaGuardada(vars: GetMiComandaGuardadaVariables, options?: ExecuteQueryOptions): QueryPromise<GetMiComandaGuardadaData, GetMiComandaGuardadaVariables>;
export function getMiComandaGuardada(dc: DataConnect, vars: GetMiComandaGuardadaVariables, options?: ExecuteQueryOptions): QueryPromise<GetMiComandaGuardadaData, GetMiComandaGuardadaVariables>;

interface GetRolesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetRolesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetRolesData, undefined>;
  operationName: string;
}
export const getRolesRef: GetRolesRef;

export function getRoles(options?: ExecuteQueryOptions): QueryPromise<GetRolesData, undefined>;
export function getRoles(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetRolesData, undefined>;

interface GetMiPerfilRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMiPerfilData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMiPerfilData, undefined>;
  operationName: string;
}
export const getMiPerfilRef: GetMiPerfilRef;

export function getMiPerfil(options?: ExecuteQueryOptions): QueryPromise<GetMiPerfilData, undefined>;
export function getMiPerfil(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetMiPerfilData, undefined>;

interface GetUsuariosRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetUsuariosData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetUsuariosData, undefined>;
  operationName: string;
}
export const getUsuariosRef: GetUsuariosRef;

export function getUsuarios(options?: ExecuteQueryOptions): QueryPromise<GetUsuariosData, undefined>;
export function getUsuarios(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetUsuariosData, undefined>;

interface GetComandaPorQrRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetComandaPorQrVariables): QueryRef<GetComandaPorQrData, GetComandaPorQrVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetComandaPorQrVariables): QueryRef<GetComandaPorQrData, GetComandaPorQrVariables>;
  operationName: string;
}
export const getComandaPorQrRef: GetComandaPorQrRef;

export function getComandaPorQr(vars: GetComandaPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaPorQrData, GetComandaPorQrVariables>;
export function getComandaPorQr(dc: DataConnect, vars: GetComandaPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaPorQrData, GetComandaPorQrVariables>;

interface GetInsumoPorQrRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetInsumoPorQrVariables): QueryRef<GetInsumoPorQrData, GetInsumoPorQrVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetInsumoPorQrVariables): QueryRef<GetInsumoPorQrData, GetInsumoPorQrVariables>;
  operationName: string;
}
export const getInsumoPorQrRef: GetInsumoPorQrRef;

export function getInsumoPorQr(vars: GetInsumoPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetInsumoPorQrData, GetInsumoPorQrVariables>;
export function getInsumoPorQr(dc: DataConnect, vars: GetInsumoPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetInsumoPorQrData, GetInsumoPorQrVariables>;

interface GetInventarioRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetInventarioData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetInventarioData, undefined>;
  operationName: string;
}
export const getInventarioRef: GetInventarioRef;

export function getInventario(options?: ExecuteQueryOptions): QueryPromise<GetInventarioData, undefined>;
export function getInventario(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetInventarioData, undefined>;

interface GetVehiculosRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetVehiculosData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetVehiculosData, undefined>;
  operationName: string;
}
export const getVehiculosRef: GetVehiculosRef;

export function getVehiculos(options?: ExecuteQueryOptions): QueryPromise<GetVehiculosData, undefined>;
export function getVehiculos(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetVehiculosData, undefined>;

interface GetMisSalidasVehiculoRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMisSalidasVehiculoData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMisSalidasVehiculoData, undefined>;
  operationName: string;
}
export const getMisSalidasVehiculoRef: GetMisSalidasVehiculoRef;

export function getMisSalidasVehiculo(options?: ExecuteQueryOptions): QueryPromise<GetMisSalidasVehiculoData, undefined>;
export function getMisSalidasVehiculo(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetMisSalidasVehiculoData, undefined>;

interface GetComandasPaginadasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetComandasPaginadasVariables): QueryRef<GetComandasPaginadasData, GetComandasPaginadasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetComandasPaginadasVariables): QueryRef<GetComandasPaginadasData, GetComandasPaginadasVariables>;
  operationName: string;
}
export const getComandasPaginadasRef: GetComandasPaginadasRef;

export function getComandasPaginadas(vars?: GetComandasPaginadasVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandasPaginadasData, GetComandasPaginadasVariables>;
export function getComandasPaginadas(dc: DataConnect, vars?: GetComandasPaginadasVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandasPaginadasData, GetComandasPaginadasVariables>;

interface GetComandasActivasCountRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetComandasActivasCountData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetComandasActivasCountData, undefined>;
  operationName: string;
}
export const getComandasActivasCountRef: GetComandasActivasCountRef;

export function getComandasActivasCount(options?: ExecuteQueryOptions): QueryPromise<GetComandasActivasCountData, undefined>;
export function getComandasActivasCount(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetComandasActivasCountData, undefined>;

interface GetComandaDetalleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetComandaDetalleVariables): QueryRef<GetComandaDetalleData, GetComandaDetalleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetComandaDetalleVariables): QueryRef<GetComandaDetalleData, GetComandaDetalleVariables>;
  operationName: string;
}
export const getComandaDetalleRef: GetComandaDetalleRef;

export function getComandaDetalle(vars: GetComandaDetalleVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaDetalleData, GetComandaDetalleVariables>;
export function getComandaDetalle(dc: DataConnect, vars: GetComandaDetalleVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaDetalleData, GetComandaDetalleVariables>;

interface GetCatalogosComandaRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCatalogosComandaData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetCatalogosComandaData, undefined>;
  operationName: string;
}
export const getCatalogosComandaRef: GetCatalogosComandaRef;

export function getCatalogosComanda(options?: ExecuteQueryOptions): QueryPromise<GetCatalogosComandaData, undefined>;
export function getCatalogosComanda(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetCatalogosComandaData, undefined>;

interface DiagnosticoComandasRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<DiagnosticoComandasData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<DiagnosticoComandasData, undefined>;
  operationName: string;
}
export const diagnosticoComandasRef: DiagnosticoComandasRef;

export function diagnosticoComandas(options?: ExecuteQueryOptions): QueryPromise<DiagnosticoComandasData, undefined>;
export function diagnosticoComandas(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<DiagnosticoComandasData, undefined>;

interface GetFichasClientesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetFichasClientesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetFichasClientesData, undefined>;
  operationName: string;
}
export const getFichasClientesRef: GetFichasClientesRef;

export function getFichasClientes(options?: ExecuteQueryOptions): QueryPromise<GetFichasClientesData, undefined>;
export function getFichasClientes(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetFichasClientesData, undefined>;

interface GetReporteVolumenRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetReporteVolumenVariables): QueryRef<GetReporteVolumenData, GetReporteVolumenVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetReporteVolumenVariables): QueryRef<GetReporteVolumenData, GetReporteVolumenVariables>;
  operationName: string;
}
export const getReporteVolumenRef: GetReporteVolumenRef;

export function getReporteVolumen(vars: GetReporteVolumenVariables, options?: ExecuteQueryOptions): QueryPromise<GetReporteVolumenData, GetReporteVolumenVariables>;
export function getReporteVolumen(dc: DataConnect, vars: GetReporteVolumenVariables, options?: ExecuteQueryOptions): QueryPromise<GetReporteVolumenData, GetReporteVolumenVariables>;

interface GetReporteCuentasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetReporteCuentasVariables): QueryRef<GetReporteCuentasData, GetReporteCuentasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetReporteCuentasVariables): QueryRef<GetReporteCuentasData, GetReporteCuentasVariables>;
  operationName: string;
}
export const getReporteCuentasRef: GetReporteCuentasRef;

export function getReporteCuentas(vars: GetReporteCuentasVariables, options?: ExecuteQueryOptions): QueryPromise<GetReporteCuentasData, GetReporteCuentasVariables>;
export function getReporteCuentas(dc: DataConnect, vars: GetReporteCuentasVariables, options?: ExecuteQueryOptions): QueryPromise<GetReporteCuentasData, GetReporteCuentasVariables>;

interface GetDetalleReporteCuentasRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetDetalleReporteCuentasVariables): QueryRef<GetDetalleReporteCuentasData, GetDetalleReporteCuentasVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetDetalleReporteCuentasVariables): QueryRef<GetDetalleReporteCuentasData, GetDetalleReporteCuentasVariables>;
  operationName: string;
}
export const getDetalleReporteCuentasRef: GetDetalleReporteCuentasRef;

export function getDetalleReporteCuentas(vars: GetDetalleReporteCuentasVariables, options?: ExecuteQueryOptions): QueryPromise<GetDetalleReporteCuentasData, GetDetalleReporteCuentasVariables>;
export function getDetalleReporteCuentas(dc: DataConnect, vars: GetDetalleReporteCuentasVariables, options?: ExecuteQueryOptions): QueryPromise<GetDetalleReporteCuentasData, GetDetalleReporteCuentasVariables>;

interface GetFiltrosReportesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetFiltrosReportesVariables): QueryRef<GetFiltrosReportesData, GetFiltrosReportesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetFiltrosReportesVariables): QueryRef<GetFiltrosReportesData, GetFiltrosReportesVariables>;
  operationName: string;
}
export const getFiltrosReportesRef: GetFiltrosReportesRef;

export function getFiltrosReportes(vars?: GetFiltrosReportesVariables, options?: ExecuteQueryOptions): QueryPromise<GetFiltrosReportesData, GetFiltrosReportesVariables>;
export function getFiltrosReportes(dc: DataConnect, vars?: GetFiltrosReportesVariables, options?: ExecuteQueryOptions): QueryPromise<GetFiltrosReportesData, GetFiltrosReportesVariables>;

interface GetReporteServiciosRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetReporteServiciosVariables): QueryRef<GetReporteServiciosData, GetReporteServiciosVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetReporteServiciosVariables): QueryRef<GetReporteServiciosData, GetReporteServiciosVariables>;
  operationName: string;
}
export const getReporteServiciosRef: GetReporteServiciosRef;

export function getReporteServicios(vars: GetReporteServiciosVariables, options?: ExecuteQueryOptions): QueryPromise<GetReporteServiciosData, GetReporteServiciosVariables>;
export function getReporteServicios(dc: DataConnect, vars: GetReporteServiciosVariables, options?: ExecuteQueryOptions): QueryPromise<GetReporteServiciosData, GetReporteServiciosVariables>;

interface GetDetalleReporteServiciosRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetDetalleReporteServiciosVariables): QueryRef<GetDetalleReporteServiciosData, GetDetalleReporteServiciosVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetDetalleReporteServiciosVariables): QueryRef<GetDetalleReporteServiciosData, GetDetalleReporteServiciosVariables>;
  operationName: string;
}
export const getDetalleReporteServiciosRef: GetDetalleReporteServiciosRef;

export function getDetalleReporteServicios(vars: GetDetalleReporteServiciosVariables, options?: ExecuteQueryOptions): QueryPromise<GetDetalleReporteServiciosData, GetDetalleReporteServiciosVariables>;
export function getDetalleReporteServicios(dc: DataConnect, vars: GetDetalleReporteServiciosVariables, options?: ExecuteQueryOptions): QueryPromise<GetDetalleReporteServiciosData, GetDetalleReporteServiciosVariables>;

interface GetSeguimientoPublicoPorQrRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetSeguimientoPublicoPorQrVariables): QueryRef<GetSeguimientoPublicoPorQrData, GetSeguimientoPublicoPorQrVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetSeguimientoPublicoPorQrVariables): QueryRef<GetSeguimientoPublicoPorQrData, GetSeguimientoPublicoPorQrVariables>;
  operationName: string;
}
export const getSeguimientoPublicoPorQrRef: GetSeguimientoPublicoPorQrRef;

export function getSeguimientoPublicoPorQr(vars: GetSeguimientoPublicoPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetSeguimientoPublicoPorQrData, GetSeguimientoPublicoPorQrVariables>;
export function getSeguimientoPublicoPorQr(dc: DataConnect, vars: GetSeguimientoPublicoPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetSeguimientoPublicoPorQrData, GetSeguimientoPublicoPorQrVariables>;

interface GetSeguimientoPublicoPorNumeroRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetSeguimientoPublicoPorNumeroVariables): QueryRef<GetSeguimientoPublicoPorNumeroData, GetSeguimientoPublicoPorNumeroVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetSeguimientoPublicoPorNumeroVariables): QueryRef<GetSeguimientoPublicoPorNumeroData, GetSeguimientoPublicoPorNumeroVariables>;
  operationName: string;
}
export const getSeguimientoPublicoPorNumeroRef: GetSeguimientoPublicoPorNumeroRef;

export function getSeguimientoPublicoPorNumero(vars: GetSeguimientoPublicoPorNumeroVariables, options?: ExecuteQueryOptions): QueryPromise<GetSeguimientoPublicoPorNumeroData, GetSeguimientoPublicoPorNumeroVariables>;
export function getSeguimientoPublicoPorNumero(dc: DataConnect, vars: GetSeguimientoPublicoPorNumeroVariables, options?: ExecuteQueryOptions): QueryPromise<GetSeguimientoPublicoPorNumeroData, GetSeguimientoPublicoPorNumeroVariables>;

interface GetComandaOperativaPorQrRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetComandaOperativaPorQrVariables): QueryRef<GetComandaOperativaPorQrData, GetComandaOperativaPorQrVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetComandaOperativaPorQrVariables): QueryRef<GetComandaOperativaPorQrData, GetComandaOperativaPorQrVariables>;
  operationName: string;
}
export const getComandaOperativaPorQrRef: GetComandaOperativaPorQrRef;

export function getComandaOperativaPorQr(vars: GetComandaOperativaPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaOperativaPorQrData, GetComandaOperativaPorQrVariables>;
export function getComandaOperativaPorQr(dc: DataConnect, vars: GetComandaOperativaPorQrVariables, options?: ExecuteQueryOptions): QueryPromise<GetComandaOperativaPorQrData, GetComandaOperativaPorQrVariables>;

interface RegistrarVehiculoFlotaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarVehiculoFlotaVariables): MutationRef<RegistrarVehiculoFlotaData, RegistrarVehiculoFlotaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarVehiculoFlotaVariables): MutationRef<RegistrarVehiculoFlotaData, RegistrarVehiculoFlotaVariables>;
  operationName: string;
}
export const registrarVehiculoFlotaRef: RegistrarVehiculoFlotaRef;

export function registrarVehiculoFlota(vars: RegistrarVehiculoFlotaVariables): MutationPromise<RegistrarVehiculoFlotaData, RegistrarVehiculoFlotaVariables>;
export function registrarVehiculoFlota(dc: DataConnect, vars: RegistrarVehiculoFlotaVariables): MutationPromise<RegistrarVehiculoFlotaData, RegistrarVehiculoFlotaVariables>;

interface EditarVehiculoFlotaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: EditarVehiculoFlotaVariables): MutationRef<EditarVehiculoFlotaData, EditarVehiculoFlotaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: EditarVehiculoFlotaVariables): MutationRef<EditarVehiculoFlotaData, EditarVehiculoFlotaVariables>;
  operationName: string;
}
export const editarVehiculoFlotaRef: EditarVehiculoFlotaRef;

export function editarVehiculoFlota(vars: EditarVehiculoFlotaVariables): MutationPromise<EditarVehiculoFlotaData, EditarVehiculoFlotaVariables>;
export function editarVehiculoFlota(dc: DataConnect, vars: EditarVehiculoFlotaVariables): MutationPromise<EditarVehiculoFlotaData, EditarVehiculoFlotaVariables>;

interface RegistrarSalidaFlotaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarSalidaFlotaVariables): MutationRef<RegistrarSalidaFlotaData, RegistrarSalidaFlotaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarSalidaFlotaVariables): MutationRef<RegistrarSalidaFlotaData, RegistrarSalidaFlotaVariables>;
  operationName: string;
}
export const registrarSalidaFlotaRef: RegistrarSalidaFlotaRef;

export function registrarSalidaFlota(vars: RegistrarSalidaFlotaVariables): MutationPromise<RegistrarSalidaFlotaData, RegistrarSalidaFlotaVariables>;
export function registrarSalidaFlota(dc: DataConnect, vars: RegistrarSalidaFlotaVariables): MutationPromise<RegistrarSalidaFlotaData, RegistrarSalidaFlotaVariables>;

interface RegistrarRetornoFlotaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RegistrarRetornoFlotaVariables): MutationRef<RegistrarRetornoFlotaData, RegistrarRetornoFlotaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RegistrarRetornoFlotaVariables): MutationRef<RegistrarRetornoFlotaData, RegistrarRetornoFlotaVariables>;
  operationName: string;
}
export const registrarRetornoFlotaRef: RegistrarRetornoFlotaRef;

export function registrarRetornoFlota(vars: RegistrarRetornoFlotaVariables): MutationPromise<RegistrarRetornoFlotaData, RegistrarRetornoFlotaVariables>;
export function registrarRetornoFlota(dc: DataConnect, vars: RegistrarRetornoFlotaVariables): MutationPromise<RegistrarRetornoFlotaData, RegistrarRetornoFlotaVariables>;

interface AdjuntarFotoInspeccionFlotaRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AdjuntarFotoInspeccionFlotaVariables): MutationRef<AdjuntarFotoInspeccionFlotaData, AdjuntarFotoInspeccionFlotaVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AdjuntarFotoInspeccionFlotaVariables): MutationRef<AdjuntarFotoInspeccionFlotaData, AdjuntarFotoInspeccionFlotaVariables>;
  operationName: string;
}
export const adjuntarFotoInspeccionFlotaRef: AdjuntarFotoInspeccionFlotaRef;

export function adjuntarFotoInspeccionFlota(vars: AdjuntarFotoInspeccionFlotaVariables): MutationPromise<AdjuntarFotoInspeccionFlotaData, AdjuntarFotoInspeccionFlotaVariables>;
export function adjuntarFotoInspeccionFlota(dc: DataConnect, vars: AdjuntarFotoInspeccionFlotaVariables): MutationPromise<AdjuntarFotoInspeccionFlotaData, AdjuntarFotoInspeccionFlotaVariables>;

interface GetFlotaVehiculosRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetFlotaVehiculosVariables): QueryRef<GetFlotaVehiculosData, GetFlotaVehiculosVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetFlotaVehiculosVariables): QueryRef<GetFlotaVehiculosData, GetFlotaVehiculosVariables>;
  operationName: string;
}
export const getFlotaVehiculosRef: GetFlotaVehiculosRef;

export function getFlotaVehiculos(vars?: GetFlotaVehiculosVariables, options?: ExecuteQueryOptions): QueryPromise<GetFlotaVehiculosData, GetFlotaVehiculosVariables>;
export function getFlotaVehiculos(dc: DataConnect, vars?: GetFlotaVehiculosVariables, options?: ExecuteQueryOptions): QueryPromise<GetFlotaVehiculosData, GetFlotaVehiculosVariables>;

interface GetHistorialVehiculosRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetHistorialVehiculosVariables): QueryRef<GetHistorialVehiculosData, GetHistorialVehiculosVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetHistorialVehiculosVariables): QueryRef<GetHistorialVehiculosData, GetHistorialVehiculosVariables>;
  operationName: string;
}
export const getHistorialVehiculosRef: GetHistorialVehiculosRef;

export function getHistorialVehiculos(vars?: GetHistorialVehiculosVariables, options?: ExecuteQueryOptions): QueryPromise<GetHistorialVehiculosData, GetHistorialVehiculosVariables>;
export function getHistorialVehiculos(dc: DataConnect, vars?: GetHistorialVehiculosVariables, options?: ExecuteQueryOptions): QueryPromise<GetHistorialVehiculosData, GetHistorialVehiculosVariables>;

interface GetPanelRepartidorRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: GetPanelRepartidorVariables): QueryRef<GetPanelRepartidorData, GetPanelRepartidorVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: GetPanelRepartidorVariables): QueryRef<GetPanelRepartidorData, GetPanelRepartidorVariables>;
  operationName: string;
}
export const getPanelRepartidorRef: GetPanelRepartidorRef;

export function getPanelRepartidor(vars?: GetPanelRepartidorVariables, options?: ExecuteQueryOptions): QueryPromise<GetPanelRepartidorData, GetPanelRepartidorVariables>;
export function getPanelRepartidor(dc: DataConnect, vars?: GetPanelRepartidorVariables, options?: ExecuteQueryOptions): QueryPromise<GetPanelRepartidorData, GetPanelRepartidorVariables>;
