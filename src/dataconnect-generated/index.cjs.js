const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const ClaseMovimiento = {
  COMPRA: "COMPRA",
  AJUSTE_CONTEO: "AJUSTE_CONTEO",
  STOCK_INICIAL: "STOCK_INICIAL",
  CONSUMO: "CONSUMO",
  OTRO: "OTRO",
}
exports.ClaseMovimiento = ClaseMovimiento;

const ComandaEstado = {
  PENDIENTE: "PENDIENTE",
  EN_PROCESO: "EN_PROCESO",
  FINALIZADA: "FINALIZADA",
  ENTREGADA: "ENTREGADA",
  ANULADA: "ANULADA",
}
exports.ComandaEstado = ComandaEstado;

const DerechoPrivacidad = {
  ACCESO: "ACCESO",
  RECTIFICACION: "RECTIFICACION",
  SUPRESION: "SUPRESION",
  OPOSICION: "OPOSICION",
  BLOQUEO: "BLOQUEO",
  PORTABILIDAD: "PORTABILIDAD",
  REVOCACION: "REVOCACION",
}
exports.DerechoPrivacidad = DerechoPrivacidad;

const EstadoConteoInventario = {
  PENDIENTE: "PENDIENTE",
  APROBADO: "APROBADO",
  RECHAZADO: "RECHAZADO",
}
exports.EstadoConteoInventario = EstadoConteoInventario;

const EstadoDerecho = {
  RECIBIDA: "RECIBIDA",
  VERIFICACION: "VERIFICACION",
  EN_GESTION: "EN_GESTION",
  RESPONDIDA: "RESPONDIDA",
}
exports.EstadoDerecho = EstadoDerecho;

const EstadoVehiculo = {
  APTO: "APTO",
  CON_OBSERVACIONES: "CON_OBSERVACIONES",
  NO_APTO: "NO_APTO",
}
exports.EstadoVehiculo = EstadoVehiculo;

const IncidenciaEstado = {
  ABIERTA: "ABIERTA",
  EN_REVISION: "EN_REVISION",
  RESUELTA: "RESUELTA",
}
exports.IncidenciaEstado = IncidenciaEstado;

const MomentoInspeccion = {
  ANTES: "ANTES",
  DESPUES: "DESPUES",
}
exports.MomentoInspeccion = MomentoInspeccion;

const OrigenDato = {
  REAL: "REAL",
  SIMULADO: "SIMULADO",
}
exports.OrigenDato = OrigenDato;

const SalidaVehiculoEstado = {
  PROGRAMADA: "PROGRAMADA",
  EN_SERVICIO: "EN_SERVICIO",
  FINALIZADA: "FINALIZADA",
  CANCELADA: "CANCELADA",
}
exports.SalidaVehiculoEstado = SalidaVehiculoEstado;

const SolicitudContactoEstado = {
  RECIBIDA: "RECIBIDA",
  EN_REVISION: "EN_REVISION",
  ATENDIDA: "ATENDIDA",
}
exports.SolicitudContactoEstado = SolicitudContactoEstado;

const TipoCliente = {
  HOTEL: "HOTEL",
  PARTICULAR: "PARTICULAR",
}
exports.TipoCliente = TipoCliente;

const TipoMovimiento = {
  ENTRADA: "ENTRADA",
  SALIDA: "SALIDA",
}
exports.TipoMovimiento = TipoMovimiento;

const UnidadCobro = {
  PRENDA: "PRENDA",
  KILO: "KILO",
}
exports.UnidadCobro = UnidadCobro;

const connectorConfig = {
  connector: 'example',
  service: 'lavanderia-el-cobre',
  location: 'southamerica-west1'
};
exports.connectorConfig = connectorConfig;

const agregarComentarioComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AgregarComentarioComanda', inputVars);
}
agregarComentarioComandaRef.operationName = 'AgregarComentarioComanda';
exports.agregarComentarioComandaRef = agregarComentarioComandaRef;

exports.agregarComentarioComanda = function agregarComentarioComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(agregarComentarioComandaRef(dcInstance, inputVars));
}
;

const resolverMiIncidenciaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ResolverMiIncidencia', inputVars);
}
resolverMiIncidenciaRef.operationName = 'ResolverMiIncidencia';
exports.resolverMiIncidenciaRef = resolverMiIncidenciaRef;

exports.resolverMiIncidencia = function resolverMiIncidencia(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(resolverMiIncidenciaRef(dcInstance, inputVars));
}
;

const autoAsignarComandaOperarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AutoAsignarComandaOperario', inputVars);
}
autoAsignarComandaOperarioRef.operationName = 'AutoAsignarComandaOperario';
exports.autoAsignarComandaOperarioRef = autoAsignarComandaOperarioRef;

exports.autoAsignarComandaOperario = function autoAsignarComandaOperario(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(autoAsignarComandaOperarioRef(dcInstance, inputVars));
}
;

const getComandaDetalleOperarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandaDetalleOperario', inputVars);
}
getComandaDetalleOperarioRef.operationName = 'GetComandaDetalleOperario';
exports.getComandaDetalleOperarioRef = getComandaDetalleOperarioRef;

exports.getComandaDetalleOperario = function getComandaDetalleOperario(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getComandaDetalleOperarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMisComandasAsignadasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMisComandasAsignadas', inputVars);
}
getMisComandasAsignadasRef.operationName = 'GetMisComandasAsignadas';
exports.getMisComandasAsignadasRef = getMisComandasAsignadasRef;

exports.getMisComandasAsignadas = function getMisComandasAsignadas(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getMisComandasAsignadasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getInsumosOperarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetInsumosOperario', inputVars);
}
getInsumosOperarioRef.operationName = 'GetInsumosOperario';
exports.getInsumosOperarioRef = getInsumosOperarioRef;

exports.getInsumosOperario = function getInsumosOperario(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getInsumosOperarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const crearAvisoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearAviso', inputVars);
}
crearAvisoRef.operationName = 'CrearAviso';
exports.crearAvisoRef = crearAvisoRef;

exports.crearAviso = function crearAviso(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearAvisoRef(dcInstance, inputVars));
}
;

const getAvisosAdministracionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetAvisosAdministracion', inputVars);
}
getAvisosAdministracionRef.operationName = 'GetAvisosAdministracion';
exports.getAvisosAdministracionRef = getAvisosAdministracionRef;

exports.getAvisosAdministracion = function getAvisosAdministracion(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getAvisosAdministracionRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getAvisosParaEquipoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetAvisosParaEquipo', inputVars);
}
getAvisosParaEquipoRef.operationName = 'GetAvisosParaEquipo';
exports.getAvisosParaEquipoRef = getAvisosParaEquipoRef;

exports.getAvisosParaEquipo = function getAvisosParaEquipo(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getAvisosParaEquipoRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getSolicitudContactoConfirmadaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetSolicitudContactoConfirmada', inputVars);
}
getSolicitudContactoConfirmadaRef.operationName = 'GetSolicitudContactoConfirmada';
exports.getSolicitudContactoConfirmadaRef = getSolicitudContactoConfirmadaRef;

exports.getSolicitudContactoConfirmada = function getSolicitudContactoConfirmada(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getSolicitudContactoConfirmadaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const prepararLimiteContactoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'PrepararLimiteContacto', inputVars);
}
prepararLimiteContactoRef.operationName = 'PrepararLimiteContacto';
exports.prepararLimiteContactoRef = prepararLimiteContactoRef;

exports.prepararLimiteContacto = function prepararLimiteContacto(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(prepararLimiteContactoRef(dcInstance, inputVars));
}
;

const getLimiteContactoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetLimiteContacto', inputVars);
}
getLimiteContactoRef.operationName = 'GetLimiteContacto';
exports.getLimiteContactoRef = getLimiteContactoRef;

exports.getLimiteContacto = function getLimiteContacto(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getLimiteContactoRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const registrarSolicitudContactoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarSolicitudContacto', inputVars);
}
registrarSolicitudContactoRef.operationName = 'RegistrarSolicitudContacto';
exports.registrarSolicitudContactoRef = registrarSolicitudContactoRef;

exports.registrarSolicitudContacto = function registrarSolicitudContacto(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarSolicitudContactoRef(dcInstance, inputVars));
}
;

const getSolicitudesContactoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetSolicitudesContacto', inputVars);
}
getSolicitudesContactoRef.operationName = 'GetSolicitudesContacto';
exports.getSolicitudesContactoRef = getSolicitudesContactoRef;

exports.getSolicitudesContacto = function getSolicitudesContacto(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getSolicitudesContactoRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const actualizarEstadoSolicitudContactoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ActualizarEstadoSolicitudContacto', inputVars);
}
actualizarEstadoSolicitudContactoRef.operationName = 'ActualizarEstadoSolicitudContacto';
exports.actualizarEstadoSolicitudContactoRef = actualizarEstadoSolicitudContactoRef;

exports.actualizarEstadoSolicitudContacto = function actualizarEstadoSolicitudContacto(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(actualizarEstadoSolicitudContactoRef(dcInstance, inputVars));
}
;

const getComandasParaEntregaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandasParaEntrega', inputVars);
}
getComandasParaEntregaRef.operationName = 'GetComandasParaEntrega';
exports.getComandasParaEntregaRef = getComandasParaEntregaRef;

exports.getComandasParaEntrega = function getComandasParaEntrega(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getComandasParaEntregaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getInspeccionParaEvidenciasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetInspeccionParaEvidencias', inputVars);
}
getInspeccionParaEvidenciasRef.operationName = 'GetInspeccionParaEvidencias';
exports.getInspeccionParaEvidenciasRef = getInspeccionParaEvidenciasRef;

exports.getInspeccionParaEvidencias = function getInspeccionParaEvidencias(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getInspeccionParaEvidenciasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMovimientoFlotaPorInspeccionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMovimientoFlotaPorInspeccion', inputVars);
}
getMovimientoFlotaPorInspeccionRef.operationName = 'GetMovimientoFlotaPorInspeccion';
exports.getMovimientoFlotaPorInspeccionRef = getMovimientoFlotaPorInspeccionRef;

exports.getMovimientoFlotaPorInspeccion = function getMovimientoFlotaPorInspeccion(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getMovimientoFlotaPorInspeccionRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const registrarEvidenciaGuardadaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarEvidenciaGuardada', inputVars);
}
registrarEvidenciaGuardadaRef.operationName = 'RegistrarEvidenciaGuardada';
exports.registrarEvidenciaGuardadaRef = registrarEvidenciaGuardadaRef;

exports.registrarEvidenciaGuardada = function registrarEvidenciaGuardada(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarEvidenciaGuardadaRef(dcInstance, inputVars));
}
;

const vincularMiFichaVerificadaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'VincularMiFichaVerificada');
}
vincularMiFichaVerificadaRef.operationName = 'VincularMiFichaVerificada';
exports.vincularMiFichaVerificadaRef = vincularMiFichaVerificadaRef;

exports.vincularMiFichaVerificada = function vincularMiFichaVerificada(dc) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dc, undefined);
  return executeMutation(vincularMiFichaVerificadaRef(dcInstance, inputVars));
}
;

const autorizarModuloIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'AutorizarModuloIa');
}
autorizarModuloIaRef.operationName = 'AutorizarModuloIa';
exports.autorizarModuloIaRef = autorizarModuloIaRef;

exports.autorizarModuloIa = function autorizarModuloIa(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(autorizarModuloIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getPanelIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetPanelIa');
}
getPanelIaRef.operationName = 'GetPanelIa';
exports.getPanelIaRef = getPanelIaRef;

exports.getPanelIa = function getPanelIa(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getPanelIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getHistorialAjustesIaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetHistorialAjustesIa', inputVars);
}
getHistorialAjustesIaRef.operationName = 'GetHistorialAjustesIa';
exports.getHistorialAjustesIaRef = getHistorialAjustesIaRef;

exports.getHistorialAjustesIa = function getHistorialAjustesIa(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getHistorialAjustesIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const guardarTasaConsumoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'GuardarTasaConsumo', inputVars);
}
guardarTasaConsumoRef.operationName = 'GuardarTasaConsumo';
exports.guardarTasaConsumoRef = guardarTasaConsumoRef;

exports.guardarTasaConsumo = function guardarTasaConsumo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(guardarTasaConsumoRef(dcInstance, inputVars));
}
;

const eliminarTasaConsumoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EliminarTasaConsumo', inputVars);
}
eliminarTasaConsumoRef.operationName = 'EliminarTasaConsumo';
exports.eliminarTasaConsumoRef = eliminarTasaConsumoRef;

exports.eliminarTasaConsumo = function eliminarTasaConsumo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(eliminarTasaConsumoRef(dcInstance, inputVars));
}
;

const guardarConfiguracionIaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'GuardarConfiguracionIa', inputVars);
}
guardarConfiguracionIaRef.operationName = 'GuardarConfiguracionIa';
exports.guardarConfiguracionIaRef = guardarConfiguracionIaRef;

exports.guardarConfiguracionIa = function guardarConfiguracionIa(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(guardarConfiguracionIaRef(dcInstance, inputVars));
}
;

const registrarConteoFisicoIaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarConteoFisicoIa', inputVars);
}
registrarConteoFisicoIaRef.operationName = 'RegistrarConteoFisicoIa';
exports.registrarConteoFisicoIaRef = registrarConteoFisicoIaRef;

exports.registrarConteoFisicoIa = function registrarConteoFisicoIa(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarConteoFisicoIaRef(dcInstance, inputVars));
}
;

const getInsumosImportacionIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetInsumosImportacionIa');
}
getInsumosImportacionIaRef.operationName = 'GetInsumosImportacionIa';
exports.getInsumosImportacionIaRef = getInsumosImportacionIaRef;

exports.getInsumosImportacionIa = function getInsumosImportacionIa(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getInsumosImportacionIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getRegistrosExistentesIaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetRegistrosExistentesIa', inputVars);
}
getRegistrosExistentesIaRef.operationName = 'GetRegistrosExistentesIa';
exports.getRegistrosExistentesIaRef = getRegistrosExistentesIaRef;

exports.getRegistrosExistentesIa = function getRegistrosExistentesIa(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getRegistrosExistentesIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getDatosEntrenamientoIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetDatosEntrenamientoIa');
}
getDatosEntrenamientoIaRef.operationName = 'GetDatosEntrenamientoIa';
exports.getDatosEntrenamientoIaRef = getDatosEntrenamientoIaRef;

exports.getDatosEntrenamientoIa = function getDatosEntrenamientoIa(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getDatosEntrenamientoIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getTasasSimulacionIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetTasasSimulacionIa');
}
getTasasSimulacionIaRef.operationName = 'GetTasasSimulacionIa';
exports.getTasasSimulacionIaRef = getTasasSimulacionIaRef;

exports.getTasasSimulacionIa = function getTasasSimulacionIa(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getTasasSimulacionIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const borrarSimulacionIaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'BorrarSimulacionIa', inputVars);
}
borrarSimulacionIaRef.operationName = 'BorrarSimulacionIa';
exports.borrarSimulacionIaRef = borrarSimulacionIaRef;

exports.borrarSimulacionIa = function borrarSimulacionIa(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(borrarSimulacionIaRef(dcInstance, inputVars));
}
;

const borrarSimulacionesIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'BorrarSimulacionesIa');
}
borrarSimulacionesIaRef.operationName = 'BorrarSimulacionesIa';
exports.borrarSimulacionesIaRef = borrarSimulacionesIaRef;

exports.borrarSimulacionesIa = function borrarSimulacionesIa(dc) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dc, undefined);
  return executeMutation(borrarSimulacionesIaRef(dcInstance, inputVars));
}
;

const getModeloComandaIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetModeloComandaIa');
}
getModeloComandaIaRef.operationName = 'GetModeloComandaIa';
exports.getModeloComandaIaRef = getModeloComandaIaRef;

exports.getModeloComandaIa = function getModeloComandaIa(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getModeloComandaIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getFactoresPrendaIaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetFactoresPrendaIa');
}
getFactoresPrendaIaRef.operationName = 'GetFactoresPrendaIa';
exports.getFactoresPrendaIaRef = getFactoresPrendaIaRef;

exports.getFactoresPrendaIa = function getFactoresPrendaIa(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getFactoresPrendaIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getConsumoPrendasIaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetConsumoPrendasIa', inputVars);
}
getConsumoPrendasIaRef.operationName = 'GetConsumoPrendasIa';
exports.getConsumoPrendasIaRef = getConsumoPrendasIaRef;

exports.getConsumoPrendasIa = function getConsumoPrendasIa(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getConsumoPrendasIaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const guardarFactorPrendaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'GuardarFactorPrenda', inputVars);
}
guardarFactorPrendaRef.operationName = 'GuardarFactorPrenda';
exports.guardarFactorPrendaRef = guardarFactorPrendaRef;

exports.guardarFactorPrenda = function guardarFactorPrenda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(guardarFactorPrendaRef(dcInstance, inputVars));
}
;

const registrarConteoInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarConteoInventario', inputVars);
}
registrarConteoInventarioRef.operationName = 'RegistrarConteoInventario';
exports.registrarConteoInventarioRef = registrarConteoInventarioRef;

exports.registrarConteoInventario = function registrarConteoInventario(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarConteoInventarioRef(dcInstance, inputVars));
}
;

const getMiConteoInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMiConteoInventario', inputVars);
}
getMiConteoInventarioRef.operationName = 'GetMiConteoInventario';
exports.getMiConteoInventarioRef = getMiConteoInventarioRef;

exports.getMiConteoInventario = function getMiConteoInventario(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getMiConteoInventarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMisConteosInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMisConteosInventario', inputVars);
}
getMisConteosInventarioRef.operationName = 'GetMisConteosInventario';
exports.getMisConteosInventarioRef = getMisConteosInventarioRef;

exports.getMisConteosInventario = function getMisConteosInventario(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getMisConteosInventarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getConteosInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetConteosInventario', inputVars);
}
getConteosInventarioRef.operationName = 'GetConteosInventario';
exports.getConteosInventarioRef = getConteosInventarioRef;

exports.getConteosInventario = function getConteosInventario(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getConteosInventarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const aprobarConteoInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AprobarConteoInventario', inputVars);
}
aprobarConteoInventarioRef.operationName = 'AprobarConteoInventario';
exports.aprobarConteoInventarioRef = aprobarConteoInventarioRef;

exports.aprobarConteoInventario = function aprobarConteoInventario(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(aprobarConteoInventarioRef(dcInstance, inputVars));
}
;

const rechazarConteoInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RechazarConteoInventario', inputVars);
}
rechazarConteoInventarioRef.operationName = 'RechazarConteoInventario';
exports.rechazarConteoInventarioRef = rechazarConteoInventarioRef;

exports.rechazarConteoInventario = function rechazarConteoInventario(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(rechazarConteoInventarioRef(dcInstance, inputVars));
}
;

const getStockInventarioRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetStockInventario');
}
getStockInventarioRef.operationName = 'GetStockInventario';
exports.getStockInventarioRef = getStockInventarioRef;

exports.getStockInventario = function getStockInventario(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getStockInventarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getHistorialInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetHistorialInventario', inputVars);
}
getHistorialInventarioRef.operationName = 'GetHistorialInventario';
exports.getHistorialInventarioRef = getHistorialInventarioRef;

exports.getHistorialInventario = function getHistorialInventario(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getHistorialInventarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const completarEtapaComandaMovilRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CompletarEtapaComandaMovil', inputVars);
}
completarEtapaComandaMovilRef.operationName = 'CompletarEtapaComandaMovil';
exports.completarEtapaComandaMovilRef = completarEtapaComandaMovilRef;

exports.completarEtapaComandaMovil = function completarEtapaComandaMovil(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(completarEtapaComandaMovilRef(dcInstance, inputVars));
}
;

const registrarIncidenciaComandaMovilRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarIncidenciaComandaMovil', inputVars);
}
registrarIncidenciaComandaMovilRef.operationName = 'RegistrarIncidenciaComandaMovil';
exports.registrarIncidenciaComandaMovilRef = registrarIncidenciaComandaMovilRef;

exports.registrarIncidenciaComandaMovil = function registrarIncidenciaComandaMovil(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarIncidenciaComandaMovilRef(dcInstance, inputVars));
}
;

const entregarComandaMovilRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EntregarComandaMovil', inputVars);
}
entregarComandaMovilRef.operationName = 'EntregarComandaMovil';
exports.entregarComandaMovilRef = entregarComandaMovilRef;

exports.entregarComandaMovil = function entregarComandaMovil(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(entregarComandaMovilRef(dcInstance, inputVars));
}
;

const reportarProblemaEntregaMovilRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ReportarProblemaEntregaMovil', inputVars);
}
reportarProblemaEntregaMovilRef.operationName = 'ReportarProblemaEntregaMovil';
exports.reportarProblemaEntregaMovilRef = reportarProblemaEntregaMovilRef;

exports.reportarProblemaEntregaMovil = function reportarProblemaEntregaMovil(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(reportarProblemaEntregaMovilRef(dcInstance, inputVars));
}
;

const registrarSalidaFlotaMovilRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarSalidaFlotaMovil', inputVars);
}
registrarSalidaFlotaMovilRef.operationName = 'RegistrarSalidaFlotaMovil';
exports.registrarSalidaFlotaMovilRef = registrarSalidaFlotaMovilRef;

exports.registrarSalidaFlotaMovil = function registrarSalidaFlotaMovil(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarSalidaFlotaMovilRef(dcInstance, inputVars));
}
;

const registrarRetornoFlotaMovilRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarRetornoFlotaMovil', inputVars);
}
registrarRetornoFlotaMovilRef.operationName = 'RegistrarRetornoFlotaMovil';
exports.registrarRetornoFlotaMovilRef = registrarRetornoFlotaMovilRef;

exports.registrarRetornoFlotaMovil = function registrarRetornoFlotaMovil(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarRetornoFlotaMovilRef(dcInstance, inputVars));
}
;

const registrarConteoInventarioMovilRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarConteoInventarioMovil', inputVars);
}
registrarConteoInventarioMovilRef.operationName = 'RegistrarConteoInventarioMovil';
exports.registrarConteoInventarioMovilRef = registrarConteoInventarioMovilRef;

exports.registrarConteoInventarioMovil = function registrarConteoInventarioMovil(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarConteoInventarioMovilRef(dcInstance, inputVars));
}
;

const registrarseRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'Registrarse', inputVars);
}
registrarseRef.operationName = 'Registrarse';
exports.registrarseRef = registrarseRef;

exports.registrarse = function registrarse(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarseRef(dcInstance, inputVars));
}
;

const crearUsuarioAdministradoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearUsuarioAdministrado', inputVars);
}
crearUsuarioAdministradoRef.operationName = 'CrearUsuarioAdministrado';
exports.crearUsuarioAdministradoRef = crearUsuarioAdministradoRef;

exports.crearUsuarioAdministrado = function crearUsuarioAdministrado(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearUsuarioAdministradoRef(dcInstance, inputVars));
}
;

const registrarseComoClienteRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarseComoCliente', inputVars);
}
registrarseComoClienteRef.operationName = 'RegistrarseComoCliente';
exports.registrarseComoClienteRef = registrarseComoClienteRef;

exports.registrarseComoCliente = function registrarseComoCliente(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarseComoClienteRef(dcInstance, inputVars));
}
;

const crearClienteAdministradoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearClienteAdministrado', inputVars);
}
crearClienteAdministradoRef.operationName = 'CrearClienteAdministrado';
exports.crearClienteAdministradoRef = crearClienteAdministradoRef;

exports.crearClienteAdministrado = function crearClienteAdministrado(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearClienteAdministradoRef(dcInstance, inputVars));
}
;

const aceptarCondicionesVigentesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AceptarCondicionesVigentes', inputVars);
}
aceptarCondicionesVigentesRef.operationName = 'AceptarCondicionesVigentes';
exports.aceptarCondicionesVigentesRef = aceptarCondicionesVigentesRef;

exports.aceptarCondicionesVigentes = function aceptarCondicionesVigentes(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(aceptarCondicionesVigentesRef(dcInstance, inputVars));
}
;

const crearClienteConCuentaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearClienteConCuenta', inputVars);
}
crearClienteConCuentaRef.operationName = 'CrearClienteConCuenta';
exports.crearClienteConCuentaRef = crearClienteConCuentaRef;

exports.crearClienteConCuenta = function crearClienteConCuenta(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearClienteConCuentaRef(dcInstance, inputVars));
}
;

const actualizarUsuarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ActualizarUsuario', inputVars);
}
actualizarUsuarioRef.operationName = 'ActualizarUsuario';
exports.actualizarUsuarioRef = actualizarUsuarioRef;

exports.actualizarUsuario = function actualizarUsuario(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(actualizarUsuarioRef(dcInstance, inputVars));
}
;

const crearVehiculoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearVehiculo', inputVars);
}
crearVehiculoRef.operationName = 'CrearVehiculo';
exports.crearVehiculoRef = crearVehiculoRef;

exports.crearVehiculo = function crearVehiculo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearVehiculoRef(dcInstance, inputVars));
}
;

const actualizarVehiculoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ActualizarVehiculo', inputVars);
}
actualizarVehiculoRef.operationName = 'ActualizarVehiculo';
exports.actualizarVehiculoRef = actualizarVehiculoRef;

exports.actualizarVehiculo = function actualizarVehiculo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(actualizarVehiculoRef(dcInstance, inputVars));
}
;

const crearSalidaVehiculoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearSalidaVehiculo', inputVars);
}
crearSalidaVehiculoRef.operationName = 'CrearSalidaVehiculo';
exports.crearSalidaVehiculoRef = crearSalidaVehiculoRef;

exports.crearSalidaVehiculo = function crearSalidaVehiculo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearSalidaVehiculoRef(dcInstance, inputVars));
}
;

const registrarInspeccionAntesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarInspeccionAntes', inputVars);
}
registrarInspeccionAntesRef.operationName = 'RegistrarInspeccionAntes';
exports.registrarInspeccionAntesRef = registrarInspeccionAntesRef;

exports.registrarInspeccionAntes = function registrarInspeccionAntes(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarInspeccionAntesRef(dcInstance, inputVars));
}
;

const iniciarSalidaVehiculoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'IniciarSalidaVehiculo', inputVars);
}
iniciarSalidaVehiculoRef.operationName = 'IniciarSalidaVehiculo';
exports.iniciarSalidaVehiculoRef = iniciarSalidaVehiculoRef;

exports.iniciarSalidaVehiculo = function iniciarSalidaVehiculo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(iniciarSalidaVehiculoRef(dcInstance, inputVars));
}
;

const registrarInspeccionDespuesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarInspeccionDespues', inputVars);
}
registrarInspeccionDespuesRef.operationName = 'RegistrarInspeccionDespues';
exports.registrarInspeccionDespuesRef = registrarInspeccionDespuesRef;

exports.registrarInspeccionDespues = function registrarInspeccionDespues(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarInspeccionDespuesRef(dcInstance, inputVars));
}
;

const agregarFotoInspeccionVehiculoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AgregarFotoInspeccionVehiculo', inputVars);
}
agregarFotoInspeccionVehiculoRef.operationName = 'AgregarFotoInspeccionVehiculo';
exports.agregarFotoInspeccionVehiculoRef = agregarFotoInspeccionVehiculoRef;

exports.agregarFotoInspeccionVehiculo = function agregarFotoInspeccionVehiculo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(agregarFotoInspeccionVehiculoRef(dcInstance, inputVars));
}
;

const crearClienteComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearClienteComanda', inputVars);
}
crearClienteComandaRef.operationName = 'CrearClienteComanda';
exports.crearClienteComandaRef = crearClienteComandaRef;

exports.crearClienteComanda = function crearClienteComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearClienteComandaRef(dcInstance, inputVars));
}
;

const editarFichaClienteRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EditarFichaCliente', inputVars);
}
editarFichaClienteRef.operationName = 'EditarFichaCliente';
exports.editarFichaClienteRef = editarFichaClienteRef;

exports.editarFichaCliente = function editarFichaCliente(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(editarFichaClienteRef(dcInstance, inputVars));
}
;

const crearComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearComanda', inputVars);
}
crearComandaRef.operationName = 'CrearComanda';
exports.crearComandaRef = crearComandaRef;

exports.crearComanda = function crearComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearComandaRef(dcInstance, inputVars));
}
;

const agregarComandaDetalleRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AgregarComandaDetalle', inputVars);
}
agregarComandaDetalleRef.operationName = 'AgregarComandaDetalle';
exports.agregarComandaDetalleRef = agregarComandaDetalleRef;

exports.agregarComandaDetalle = function agregarComandaDetalle(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(agregarComandaDetalleRef(dcInstance, inputVars));
}
;

const anularComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AnularComanda', inputVars);
}
anularComandaRef.operationName = 'AnularComanda';
exports.anularComandaRef = anularComandaRef;

exports.anularComanda = function anularComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(anularComandaRef(dcInstance, inputVars));
}
;

const entregarComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EntregarComanda', inputVars);
}
entregarComandaRef.operationName = 'EntregarComanda';
exports.entregarComandaRef = entregarComandaRef;

exports.entregarComanda = function entregarComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(entregarComandaRef(dcInstance, inputVars));
}
;

const reportarProblemaEntregaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ReportarProblemaEntrega', inputVars);
}
reportarProblemaEntregaRef.operationName = 'ReportarProblemaEntrega';
exports.reportarProblemaEntregaRef = reportarProblemaEntregaRef;

exports.reportarProblemaEntrega = function reportarProblemaEntrega(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(reportarProblemaEntregaRef(dcInstance, inputVars));
}
;

const editarComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EditarComanda', inputVars);
}
editarComandaRef.operationName = 'EditarComanda';
exports.editarComandaRef = editarComandaRef;

exports.editarComanda = function editarComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(editarComandaRef(dcInstance, inputVars));
}
;

const eliminarDetallesComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EliminarDetallesComanda', inputVars);
}
eliminarDetallesComandaRef.operationName = 'EliminarDetallesComanda';
exports.eliminarDetallesComandaRef = eliminarDetallesComandaRef;

exports.eliminarDetallesComanda = function eliminarDetallesComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(eliminarDetallesComandaRef(dcInstance, inputVars));
}
;

const crearTipoPrendaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearTipoPrenda', inputVars);
}
crearTipoPrendaRef.operationName = 'CrearTipoPrenda';
exports.crearTipoPrendaRef = crearTipoPrendaRef;

exports.crearTipoPrenda = function crearTipoPrenda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearTipoPrendaRef(dcInstance, inputVars));
}
;

const crearTipoServicioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearTipoServicio', inputVars);
}
crearTipoServicioRef.operationName = 'CrearTipoServicio';
exports.crearTipoServicioRef = crearTipoServicioRef;

exports.crearTipoServicio = function crearTipoServicio(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearTipoServicioRef(dcInstance, inputVars));
}
;

const crearInsumoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CrearInsumo', inputVars);
}
crearInsumoRef.operationName = 'CrearInsumo';
exports.crearInsumoRef = crearInsumoRef;

exports.crearInsumo = function crearInsumo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(crearInsumoRef(dcInstance, inputVars));
}
;

const actualizarInsumoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ActualizarInsumo', inputVars);
}
actualizarInsumoRef.operationName = 'ActualizarInsumo';
exports.actualizarInsumoRef = actualizarInsumoRef;

exports.actualizarInsumo = function actualizarInsumo(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(actualizarInsumoRef(dcInstance, inputVars));
}
;

const registrarEntradaInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarEntradaInventario', inputVars);
}
registrarEntradaInventarioRef.operationName = 'RegistrarEntradaInventario';
exports.registrarEntradaInventarioRef = registrarEntradaInventarioRef;

exports.registrarEntradaInventario = function registrarEntradaInventario(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarEntradaInventarioRef(dcInstance, inputVars));
}
;

const registrarSalidaInventarioRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarSalidaInventario', inputVars);
}
registrarSalidaInventarioRef.operationName = 'RegistrarSalidaInventario';
exports.registrarSalidaInventarioRef = registrarSalidaInventarioRef;

exports.registrarSalidaInventario = function registrarSalidaInventario(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarSalidaInventarioRef(dcInstance, inputVars));
}
;

const getMisComandasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMisComandas', inputVars);
}
getMisComandasRef.operationName = 'GetMisComandas';
exports.getMisComandasRef = getMisComandasRef;

exports.getMisComandas = function getMisComandas(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getMisComandasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const vincularMiComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'VincularMiComanda', inputVars);
}
vincularMiComandaRef.operationName = 'VincularMiComanda';
exports.vincularMiComandaRef = vincularMiComandaRef;

exports.vincularMiComanda = function vincularMiComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(vincularMiComandaRef(dcInstance, inputVars));
}
;

const autorizarGestionPrivacidadRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'AutorizarGestionPrivacidad');
}
autorizarGestionPrivacidadRef.operationName = 'AutorizarGestionPrivacidad';
exports.autorizarGestionPrivacidadRef = autorizarGestionPrivacidadRef;

exports.autorizarGestionPrivacidad = function autorizarGestionPrivacidad(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(autorizarGestionPrivacidadRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getComprobanteDerechoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComprobanteDerecho', inputVars);
}
getComprobanteDerechoRef.operationName = 'GetComprobanteDerecho';
exports.getComprobanteDerechoRef = getComprobanteDerechoRef;

exports.getComprobanteDerecho = function getComprobanteDerecho(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getComprobanteDerechoRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const recibirSolicitudDerechoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RecibirSolicitudDerecho', inputVars);
}
recibirSolicitudDerechoRef.operationName = 'RecibirSolicitudDerecho';
exports.recibirSolicitudDerechoRef = recibirSolicitudDerechoRef;

exports.recibirSolicitudDerecho = function recibirSolicitudDerecho(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(recibirSolicitudDerechoRef(dcInstance, inputVars));
}
;

const listarSolicitudesDerechoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListarSolicitudesDerecho', inputVars);
}
listarSolicitudesDerechoRef.operationName = 'ListarSolicitudesDerecho';
exports.listarSolicitudesDerechoRef = listarSolicitudesDerechoRef;

exports.listarSolicitudesDerecho = function listarSolicitudesDerecho(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(listarSolicitudesDerechoRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const gestionarSolicitudDerechoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'GestionarSolicitudDerecho', inputVars);
}
gestionarSolicitudDerechoRef.operationName = 'GestionarSolicitudDerecho';
exports.gestionarSolicitudDerechoRef = gestionarSolicitudDerechoRef;

exports.gestionarSolicitudDerecho = function gestionarSolicitudDerecho(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(gestionarSolicitudDerechoRef(dcInstance, inputVars));
}
;

const contarLimitesContactoVencidosRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ContarLimitesContactoVencidos', inputVars);
}
contarLimitesContactoVencidosRef.operationName = 'ContarLimitesContactoVencidos';
exports.contarLimitesContactoVencidosRef = contarLimitesContactoVencidosRef;

exports.contarLimitesContactoVencidos = function contarLimitesContactoVencidos(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(contarLimitesContactoVencidosRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const purgarLimitesContactoRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'PurgarLimitesContacto', inputVars);
}
purgarLimitesContactoRef.operationName = 'PurgarLimitesContacto';
exports.purgarLimitesContactoRef = purgarLimitesContactoRef;

exports.purgarLimitesContacto = function purgarLimitesContacto(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(purgarLimitesContactoRef(dcInstance, inputVars));
}
;

const asociarFlujoComandaPendienteRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AsociarFlujoComandaPendiente', inputVars);
}
asociarFlujoComandaPendienteRef.operationName = 'AsociarFlujoComandaPendiente';
exports.asociarFlujoComandaPendienteRef = asociarFlujoComandaPendienteRef;

exports.asociarFlujoComandaPendiente = function asociarFlujoComandaPendiente(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(asociarFlujoComandaPendienteRef(dcInstance, inputVars));
}
;

const configurarEtapaProduccionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ConfigurarEtapaProduccion', inputVars);
}
configurarEtapaProduccionRef.operationName = 'ConfigurarEtapaProduccion';
exports.configurarEtapaProduccionRef = configurarEtapaProduccionRef;

exports.configurarEtapaProduccion = function configurarEtapaProduccion(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(configurarEtapaProduccionRef(dcInstance, inputVars));
}
;

const configurarLimitesEtapasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ConfigurarLimitesEtapas', inputVars);
}
configurarLimitesEtapasRef.operationName = 'ConfigurarLimitesEtapas';
exports.configurarLimitesEtapasRef = configurarLimitesEtapasRef;

exports.configurarLimitesEtapas = function configurarLimitesEtapas(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(configurarLimitesEtapasRef(dcInstance, inputVars));
}
;

const completarEtapaComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CompletarEtapaComanda', inputVars);
}
completarEtapaComandaRef.operationName = 'CompletarEtapaComanda';
exports.completarEtapaComandaRef = completarEtapaComandaRef;

exports.completarEtapaComanda = function completarEtapaComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(completarEtapaComandaRef(dcInstance, inputVars));
}
;

const registrarIncidenciaComandaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarIncidenciaComanda', inputVars);
}
registrarIncidenciaComandaRef.operationName = 'RegistrarIncidenciaComanda';
exports.registrarIncidenciaComandaRef = registrarIncidenciaComandaRef;

exports.registrarIncidenciaComanda = function registrarIncidenciaComanda(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarIncidenciaComandaRef(dcInstance, inputVars));
}
;

const actualizarEstadoIncidenciaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ActualizarEstadoIncidencia', inputVars);
}
actualizarEstadoIncidenciaRef.operationName = 'ActualizarEstadoIncidencia';
exports.actualizarEstadoIncidenciaRef = actualizarEstadoIncidenciaRef;

exports.actualizarEstadoIncidencia = function actualizarEstadoIncidencia(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(actualizarEstadoIncidenciaRef(dcInstance, inputVars));
}
;

const reasignarOperarioEtapaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'ReasignarOperarioEtapa', inputVars);
}
reasignarOperarioEtapaRef.operationName = 'ReasignarOperarioEtapa';
exports.reasignarOperarioEtapaRef = reasignarOperarioEtapaRef;

exports.reasignarOperarioEtapa = function reasignarOperarioEtapa(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(reasignarOperarioEtapaRef(dcInstance, inputVars));
}
;

const getEtapasProduccionRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetEtapasProduccion');
}
getEtapasProduccionRef.operationName = 'GetEtapasProduccion';
exports.getEtapasProduccionRef = getEtapasProduccionRef;

exports.getEtapasProduccion = function getEtapasProduccion(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getEtapasProduccionRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getSeguimientoProduccionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetSeguimientoProduccion', inputVars);
}
getSeguimientoProduccionRef.operationName = 'GetSeguimientoProduccion';
exports.getSeguimientoProduccionRef = getSeguimientoProduccionRef;

exports.getSeguimientoProduccion = function getSeguimientoProduccion(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getSeguimientoProduccionRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getPanelProduccionRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetPanelProduccion', inputVars);
}
getPanelProduccionRef.operationName = 'GetPanelProduccion';
exports.getPanelProduccionRef = getPanelProduccionRef;

exports.getPanelProduccion = function getPanelProduccion(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getPanelProduccionRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getComandasParaAlertasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandasParaAlertas', inputVars);
}
getComandasParaAlertasRef.operationName = 'GetComandasParaAlertas';
exports.getComandasParaAlertasRef = getComandasParaAlertasRef;

exports.getComandasParaAlertas = function getComandasParaAlertas(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getComandasParaAlertasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getIncidenciasRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetIncidencias');
}
getIncidenciasRef.operationName = 'GetIncidencias';
exports.getIncidenciasRef = getIncidenciasRef;

exports.getIncidencias = function getIncidencias(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getIncidenciasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMiComandaGuardadaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMiComandaGuardada', inputVars);
}
getMiComandaGuardadaRef.operationName = 'GetMiComandaGuardada';
exports.getMiComandaGuardadaRef = getMiComandaGuardadaRef;

exports.getMiComandaGuardada = function getMiComandaGuardada(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getMiComandaGuardadaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getRolesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetRoles');
}
getRolesRef.operationName = 'GetRoles';
exports.getRolesRef = getRolesRef;

exports.getRoles = function getRoles(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getRolesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMiPerfilRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMiPerfil');
}
getMiPerfilRef.operationName = 'GetMiPerfil';
exports.getMiPerfilRef = getMiPerfilRef;

exports.getMiPerfil = function getMiPerfil(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getMiPerfilRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getUsuariosRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetUsuarios');
}
getUsuariosRef.operationName = 'GetUsuarios';
exports.getUsuariosRef = getUsuariosRef;

exports.getUsuarios = function getUsuarios(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getUsuariosRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getComandaPorQrRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandaPorQr', inputVars);
}
getComandaPorQrRef.operationName = 'GetComandaPorQr';
exports.getComandaPorQrRef = getComandaPorQrRef;

exports.getComandaPorQr = function getComandaPorQr(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getComandaPorQrRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getInsumoPorQrRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetInsumoPorQr', inputVars);
}
getInsumoPorQrRef.operationName = 'GetInsumoPorQr';
exports.getInsumoPorQrRef = getInsumoPorQrRef;

exports.getInsumoPorQr = function getInsumoPorQr(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getInsumoPorQrRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getInventarioRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetInventario');
}
getInventarioRef.operationName = 'GetInventario';
exports.getInventarioRef = getInventarioRef;

exports.getInventario = function getInventario(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getInventarioRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getVehiculosRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetVehiculos');
}
getVehiculosRef.operationName = 'GetVehiculos';
exports.getVehiculosRef = getVehiculosRef;

exports.getVehiculos = function getVehiculos(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getVehiculosRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getMisSalidasVehiculoRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMisSalidasVehiculo');
}
getMisSalidasVehiculoRef.operationName = 'GetMisSalidasVehiculo';
exports.getMisSalidasVehiculoRef = getMisSalidasVehiculoRef;

exports.getMisSalidasVehiculo = function getMisSalidasVehiculo(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getMisSalidasVehiculoRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getComandasPaginadasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandasPaginadas', inputVars);
}
getComandasPaginadasRef.operationName = 'GetComandasPaginadas';
exports.getComandasPaginadasRef = getComandasPaginadasRef;

exports.getComandasPaginadas = function getComandasPaginadas(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getComandasPaginadasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getComandasActivasCountRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandasActivasCount');
}
getComandasActivasCountRef.operationName = 'GetComandasActivasCount';
exports.getComandasActivasCountRef = getComandasActivasCountRef;

exports.getComandasActivasCount = function getComandasActivasCount(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getComandasActivasCountRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getComandaDetalleRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandaDetalle', inputVars);
}
getComandaDetalleRef.operationName = 'GetComandaDetalle';
exports.getComandaDetalleRef = getComandaDetalleRef;

exports.getComandaDetalle = function getComandaDetalle(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getComandaDetalleRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getCatalogosComandaRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetCatalogosComanda');
}
getCatalogosComandaRef.operationName = 'GetCatalogosComanda';
exports.getCatalogosComandaRef = getCatalogosComandaRef;

exports.getCatalogosComanda = function getCatalogosComanda(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getCatalogosComandaRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const diagnosticoComandasRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'DiagnosticoComandas');
}
diagnosticoComandasRef.operationName = 'DiagnosticoComandas';
exports.diagnosticoComandasRef = diagnosticoComandasRef;

exports.diagnosticoComandas = function diagnosticoComandas(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(diagnosticoComandasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getFichasClientesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetFichasClientes');
}
getFichasClientesRef.operationName = 'GetFichasClientes';
exports.getFichasClientesRef = getFichasClientesRef;

exports.getFichasClientes = function getFichasClientes(dcOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(getFichasClientesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getReporteVolumenRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetReporteVolumen', inputVars);
}
getReporteVolumenRef.operationName = 'GetReporteVolumen';
exports.getReporteVolumenRef = getReporteVolumenRef;

exports.getReporteVolumen = function getReporteVolumen(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getReporteVolumenRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getReporteCuentasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetReporteCuentas', inputVars);
}
getReporteCuentasRef.operationName = 'GetReporteCuentas';
exports.getReporteCuentasRef = getReporteCuentasRef;

exports.getReporteCuentas = function getReporteCuentas(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getReporteCuentasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getDetalleReporteCuentasRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetDetalleReporteCuentas', inputVars);
}
getDetalleReporteCuentasRef.operationName = 'GetDetalleReporteCuentas';
exports.getDetalleReporteCuentasRef = getDetalleReporteCuentasRef;

exports.getDetalleReporteCuentas = function getDetalleReporteCuentas(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getDetalleReporteCuentasRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getFiltrosReportesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetFiltrosReportes', inputVars);
}
getFiltrosReportesRef.operationName = 'GetFiltrosReportes';
exports.getFiltrosReportesRef = getFiltrosReportesRef;

exports.getFiltrosReportes = function getFiltrosReportes(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getFiltrosReportesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getReporteServiciosRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetReporteServicios', inputVars);
}
getReporteServiciosRef.operationName = 'GetReporteServicios';
exports.getReporteServiciosRef = getReporteServiciosRef;

exports.getReporteServicios = function getReporteServicios(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getReporteServiciosRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getDetalleReporteServiciosRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetDetalleReporteServicios', inputVars);
}
getDetalleReporteServiciosRef.operationName = 'GetDetalleReporteServicios';
exports.getDetalleReporteServiciosRef = getDetalleReporteServiciosRef;

exports.getDetalleReporteServicios = function getDetalleReporteServicios(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getDetalleReporteServiciosRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getSeguimientoPublicoPorQrRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetSeguimientoPublicoPorQr', inputVars);
}
getSeguimientoPublicoPorQrRef.operationName = 'GetSeguimientoPublicoPorQr';
exports.getSeguimientoPublicoPorQrRef = getSeguimientoPublicoPorQrRef;

exports.getSeguimientoPublicoPorQr = function getSeguimientoPublicoPorQr(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getSeguimientoPublicoPorQrRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getSeguimientoPublicoPorNumeroRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetSeguimientoPublicoPorNumero', inputVars);
}
getSeguimientoPublicoPorNumeroRef.operationName = 'GetSeguimientoPublicoPorNumero';
exports.getSeguimientoPublicoPorNumeroRef = getSeguimientoPublicoPorNumeroRef;

exports.getSeguimientoPublicoPorNumero = function getSeguimientoPublicoPorNumero(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getSeguimientoPublicoPorNumeroRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getComandaOperativaPorQrRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetComandaOperativaPorQr', inputVars);
}
getComandaOperativaPorQrRef.operationName = 'GetComandaOperativaPorQr';
exports.getComandaOperativaPorQrRef = getComandaOperativaPorQrRef;

exports.getComandaOperativaPorQr = function getComandaOperativaPorQr(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getComandaOperativaPorQrRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const registrarVehiculoFlotaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarVehiculoFlota', inputVars);
}
registrarVehiculoFlotaRef.operationName = 'RegistrarVehiculoFlota';
exports.registrarVehiculoFlotaRef = registrarVehiculoFlotaRef;

exports.registrarVehiculoFlota = function registrarVehiculoFlota(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarVehiculoFlotaRef(dcInstance, inputVars));
}
;

const editarVehiculoFlotaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'EditarVehiculoFlota', inputVars);
}
editarVehiculoFlotaRef.operationName = 'EditarVehiculoFlota';
exports.editarVehiculoFlotaRef = editarVehiculoFlotaRef;

exports.editarVehiculoFlota = function editarVehiculoFlota(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(editarVehiculoFlotaRef(dcInstance, inputVars));
}
;

const registrarSalidaFlotaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarSalidaFlota', inputVars);
}
registrarSalidaFlotaRef.operationName = 'RegistrarSalidaFlota';
exports.registrarSalidaFlotaRef = registrarSalidaFlotaRef;

exports.registrarSalidaFlota = function registrarSalidaFlota(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarSalidaFlotaRef(dcInstance, inputVars));
}
;

const registrarRetornoFlotaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RegistrarRetornoFlota', inputVars);
}
registrarRetornoFlotaRef.operationName = 'RegistrarRetornoFlota';
exports.registrarRetornoFlotaRef = registrarRetornoFlotaRef;

exports.registrarRetornoFlota = function registrarRetornoFlota(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(registrarRetornoFlotaRef(dcInstance, inputVars));
}
;

const adjuntarFotoInspeccionFlotaRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AdjuntarFotoInspeccionFlota', inputVars);
}
adjuntarFotoInspeccionFlotaRef.operationName = 'AdjuntarFotoInspeccionFlota';
exports.adjuntarFotoInspeccionFlotaRef = adjuntarFotoInspeccionFlotaRef;

exports.adjuntarFotoInspeccionFlota = function adjuntarFotoInspeccionFlota(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(adjuntarFotoInspeccionFlotaRef(dcInstance, inputVars));
}
;

const getFlotaVehiculosRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetFlotaVehiculos', inputVars);
}
getFlotaVehiculosRef.operationName = 'GetFlotaVehiculos';
exports.getFlotaVehiculosRef = getFlotaVehiculosRef;

exports.getFlotaVehiculos = function getFlotaVehiculos(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getFlotaVehiculosRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getHistorialVehiculosRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetHistorialVehiculos', inputVars);
}
getHistorialVehiculosRef.operationName = 'GetHistorialVehiculos';
exports.getHistorialVehiculosRef = getHistorialVehiculosRef;

exports.getHistorialVehiculos = function getHistorialVehiculos(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getHistorialVehiculosRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getPanelRepartidorRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetPanelRepartidor', inputVars);
}
getPanelRepartidorRef.operationName = 'GetPanelRepartidor';
exports.getPanelRepartidorRef = getPanelRepartidorRef;

exports.getPanelRepartidor = function getPanelRepartidor(dcOrVars, varsOrOptions, options) {

  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, false);
  return executeQuery(getPanelRepartidorRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;
