/**
 * Suite principal de integración contra el emulador aislado de Data Connect para producción,
 * comandas, entregas, incidencias, reasignaciones, inventario y alertas.
 *
 * Valida creación y edición atómica de comandas (por prenda y por kilo) con rollback y control
 * de concurrencia optimista, avance secuencial de 5 etapas con snapshot estable, seguimiento
 * público y operativo por QR, entregas y problemas de reparto, gestión de incidencias y
 * reasignaciones, entradas/salidas de inventario sin stock negativo, configuración de tiempos
 * límite y normalización segura de códigos `ELCOBRE`.
 *
 * Invocación:
 *   node scripts/test-production.mjs   (con el emulador aislado activo en el puerto 9499)
 *
 * Variables de entorno opcionales:
 *   - `FIREBASE_DATA_CONNECT_EMULATOR_HOST`: por defecto `127.0.0.1:9499`.
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

// Guardia de seguridad: esta suite solo acepta el emulador local de un proyecto demo.
const host = (process.env.FIREBASE_DATA_CONNECT_EMULATOR_HOST ?? "127.0.0.1:9499").replace(/^http:\/\//, "");
assert.match(host, /^(127\.0\.0\.1|localhost):9499$/);
const endpoint = "http://" + host + "/v1/projects/demo-production/locations/southamerica-west1/services/lavanderia-el-cobre:executeGraphql";
const mutation = await readFile("dataconnect/produccion/mutations.gql", "utf8");
const production = await readFile("dataconnect/example/produccion-mutations.gql", "utf8");
const queries = await readFile("dataconnect/example/produccion-queries.gql", "utf8");
const commandQueries = await readFile("dataconnect/example/queries.gql", "utf8");
const trackingQueries = await readFile("dataconnect/example/seguimiento-queries.gql", "utf8");
const legacy = await readFile("dataconnect/example/mutations.gql", "utf8");
const deliveries = await readFile("dataconnect/example/entregas.gql", "utf8");
let count = 0;
/**
 * Ejecuta una operación GraphQL en el emulador (`user` `undefined` = privilegios de servidor,
 * `null` = anónimo, string = UID autenticado).
 */
async function execute(query, operationName, variables = {}, user = undefined) {
  const impersonate = user === null ? { unauthenticated: true } : user ? { authClaims: { sub: user, firebase: { sign_in_provider: "password" } } } : undefined;
  const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, operationName, variables, extensions: { impersonate } }) });
  const body = await res.json();
  if (!res.ok || body.errors?.length || !body.data) throw new Error(JSON.stringify(body));
  return body.data;
}
async function check(name, fn) { await fn(); count++; console.log("OK " + name); }
const clienteId = "00000000-0000-4000-8000-000000000010";
const etapaIds = [
  "00000000-0000-4000-8000-000000000020",
  "00000000-0000-4000-8000-000000000021",
  "00000000-0000-4000-8000-000000000022",
  "00000000-0000-4000-8000-000000000023",
  "00000000-0000-4000-8000-000000000024",
];
const detail = { tipoPrendaId: "00000000-0000-4000-8000-000000000011", tipoServicioId: "00000000-0000-4000-8000-000000000012", cantidad: 2, precioUnitario: 1000, subtotal: 2000 };
function variables() { const id = randomUUID(); return { id, numeroComanda: "TEST-" + id.slice(0, 8), clienteId, detalles: [{ ...detail }] }; }
const read = (id) => execute(`query Inspect($id:UUID!) { comanda(id:$id) { id codigoQr estado valorTotal modalidadCobro precioKg recepcionistaId fechaEntregaReal actualizadoEn empresa proyecto observaciones
  comandaDetalles_on_comanda { cantidad subtotal }
  comandaEtapas_on_comanda(orderBy:[{ordenEtapa:ASC}]) { etapaId estado nombreEtapa ordenEtapa descripcionEtapa tiempoEstimadoMin fechaInicio fechaCompletado operarioId }
  comandaHistorialEstados_on_comanda { estadoNuevo usuarioId }
  comandaNotificacions_on_comanda { mensaje }
} }`, "Inspect", { id }).then((r) => r.comanda);
await execute(await readFile("dataconnect/seed_data.gql", "utf8"), "SeedProduccion");
await check("el catálogo con datos de clientes solo está disponible para personal autorizado", async () => {
  for (const user of ["test-admin", "test-recepcion"]) await execute(commandQueries, "GetCatalogosComanda", {}, user);
  for (const user of [null, "test-cliente", "test-operario", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(commandQueries, "GetCatalogosComanda", {}, user), `Acceso indebido: ${user}`);
  }
});
await check("un usuario autenticado sin perfil no puede crear ni editar datos administrativos", async () => {
  await assert.rejects(execute(legacy, "CrearClienteComanda", { nombre: "No autorizado", tipoCliente: "PARTICULAR" }, "sin-perfil"));
  await assert.rejects(execute(legacy, "CrearTipoPrenda", { nombre: "No autorizada" }, "sin-perfil"));
  await assert.rejects(execute(legacy, "CrearTipoServicio", { nombre: "No autorizado", precioBase: 0 }, "sin-perfil"));
  await assert.rejects(execute(legacy, "ActualizarUsuario", { id: "test-cliente", rolId: "00000000-0000-4000-8000-000000000001", nombre: "Cliente", activo: true }, "sin-perfil"));
});
const good = variables();
await check("creación atómica con cinco etapas pendientes y total calculado", async () => {
  await execute(mutation, "CrearComandaConFlujo", good, "test-recepcion");
  const c = await read(good.id);
  assert.equal(c.estado, "PENDIENTE"); assert.equal(c.valorTotal, 2000);
  assert.equal(c.comandaDetalles_on_comanda.length, 1);
  assert.equal(c.comandaEtapas_on_comanda.length, 5);
  assert.deepEqual(c.comandaEtapas_on_comanda.map((e) => e.nombreEtapa), ["Recepción", "Lavado", "Secado", "Planchado", "Entrega"]);
  assert(c.comandaEtapas_on_comanda.every((e) => e.estado === "PENDIENTE" && !e.fechaInicio && !e.fechaCompletado && !e.operarioId));
  assert.deepEqual(c.comandaEtapas_on_comanda.map((e) => e.tiempoEstimadoMin), [15, 90, 60, 60, 1440]);
  assert.equal(c.comandaHistorialEstados_on_comanda.length, 1);
  assert.equal(c.comandaHistorialEstados_on_comanda[0].usuarioId, "test-recepcion");
});
const codigoQrInicial = (await read(good.id)).codigoQr;
await check("seguimiento público por QR y número solo devuelve campos permitidos", async () => {
  const porQr = (await execute(trackingQueries, "GetSeguimientoPublicoPorQr", { codigoQr: codigoQrInicial }, null)).comanda;
  const porNumero = (await execute(trackingQueries, "GetSeguimientoPublicoPorNumero", { numeroComanda: good.numeroComanda }, null)).comanda;
  assert.deepEqual(porQr, porNumero);
  assert.deepEqual(Object.keys(porQr).sort(), ["numeroComanda", "codigoQr", "estado", "fechaRecepcion", "fechaEntregaEstimada", "fechaEntregaReal", "actualizadoEn", "comandaDetalles_on_comanda", "comandaEtapas_on_comanda"].sort());
  assert.equal(porQr.codigoQr, codigoQrInicial);
  assert.equal(porQr.estado, "PENDIENTE");
  assert.equal(porQr.comandaEtapas_on_comanda.length, 5);
  assert(porQr.comandaEtapas_on_comanda.every((e) => e.estado === "PENDIENTE"));
  for (const detalle of porQr.comandaDetalles_on_comanda) assert.deepEqual(Object.keys(detalle), ["tipoServicio"]);
  for (const etapa of porQr.comandaEtapas_on_comanda) {
    assert.deepEqual(Object.keys(etapa).sort(), ["nombreEtapa", "ordenEtapa", "estado", "fechaCompletado", "etapa"].sort());
    assert.deepEqual(Object.keys(etapa.etapa).sort(), ["nombre", "orden"]);
  }
  assert.equal((await execute(commandQueries, "GetComandaPorQr", { codigoQr: codigoQrInicial }, null)).comanda.numeroComanda, good.numeroComanda);
});
await check("QR operativo valida perfil activo y rol en el servidor", async () => {
  for (const user of ["test-admin", "test-recepcion", "test-operario"]) {
    const c = (await execute(trackingQueries, "GetComandaOperativaPorQr", { codigoQr: codigoQrInicial }, user)).comanda;
    assert.equal(c.id.replaceAll("-", ""), good.id.replaceAll("-", ""));
    assert(c.cliente.nombre); assert.equal(c.comandaDetalles_on_comanda[0].cantidad, 2);
    assert.equal(c.comandaEtapas_on_comanda.length, 5);
  }
  for (const user of [null, "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(trackingQueries, "GetComandaOperativaPorQr", { codigoQr: codigoQrInicial }, user));
  }
});
await check("códigos inexistentes no generan resultados ficticios y UUID inválido se rechaza", async () => {
  assert.equal((await execute(trackingQueries, "GetSeguimientoPublicoPorQr", { codigoQr: randomUUID() }, null)).comanda, null);
  assert.equal((await execute(trackingQueries, "GetSeguimientoPublicoPorNumero", { numeroComanda: "NO-EXISTE" }, null)).comanda, null);
  assert.equal((await execute(trackingQueries, "GetComandaOperativaPorQr", { codigoQr: randomUUID() }, "test-operario")).comanda, null);
  await assert.rejects(execute(trackingQueries, "GetSeguimientoPublicoPorQr", { codigoQr: "ELCOBRE-14r3" }, null));
});
await check("recupera el QR de una comanda guardada aunque los filtros la oculten", async () => {
  const lista = await execute(commandQueries, "GetComandasPaginadas", { estados: ["ENTREGADA"] }, "test-recepcion");
  assert(!lista.comandas.some(c => c.id.replaceAll("-", "") === good.id.replaceAll("-", "")));
  const detalle = (await execute(commandQueries, "GetComandaDetalle", { id: good.id }, "test-recepcion")).comanda;
  assert.equal(detalle.numeroComanda, good.numeroComanda);
  assert.equal(detalle.codigoQr, codigoQrInicial);
});
await check("la entrega estimada es opcional al crear y se fija, cambia o quita sin alterar la versión", async () => {
  const leer = (id) => execute(`query EntregaInspect($id:UUID!) { comanda(id:$id) { fechaEntregaEstimada actualizadoEn } }`, "EntregaInspect", { id }).then((r) => r.comanda);
  const compromiso = "2030-01-15T21:30:00.000Z";
  const conFecha = { ...variables(), fechaEntregaEstimada: compromiso };
  await execute(mutation, "CrearComandaConFlujo", conFecha, "test-recepcion");
  const creada = await leer(conFecha.id);
  assert.equal(Date.parse(creada.fechaEntregaEstimada), Date.parse(compromiso));
  assert.equal((await leer(good.id)).fechaEntregaEstimada, null);
  const nueva = "2030-01-16T15:00:00.000Z";
  await execute(mutation, "FijarEntregaEstimadaComanda", { id: conFecha.id, fechaEntregaEstimada: nueva }, "test-admin");
  const cambiada = await leer(conFecha.id);
  assert.equal(Date.parse(cambiada.fechaEntregaEstimada), Date.parse(nueva));
  assert.equal(cambiada.actualizadoEn, creada.actualizadoEn);
  await execute(mutation, "FijarEntregaEstimadaComanda", { id: conFecha.id, fechaEntregaEstimada: null }, "test-recepcion");
  assert.equal((await leer(conFecha.id)).fechaEntregaEstimada, null);
  for (const user of [null, "test-cliente", "test-operario", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(mutation, "FijarEntregaEstimadaComanda", { id: conFecha.id, fechaEntregaEstimada: nueva }, user), `Acceso indebido: ${user}`);
  }
  assert.equal((await leer(conFecha.id)).fechaEntregaEstimada, null);
  await execute(legacy, "AnularComanda", { id: conFecha.id, motivoAnulacion: "Prueba de entrega estimada" }, "test-recepcion");
  await assert.rejects(execute(mutation, "FijarEntregaEstimadaComanda", { id: conFecha.id, fechaEntregaEstimada: nueva }, "test-admin"));
  await assert.rejects(execute(mutation, "FijarEntregaEstimadaComanda", { id: randomUUID(), fechaEntregaEstimada: nueva }, "test-admin"));
});
await check("un reintento no duplica cabecera, prendas ni flujo", async () => {
  await assert.rejects(execute(mutation, "CrearComandaConFlujo", good, "test-recepcion"));
  const c = await read(good.id); assert.equal(c.comandaEtapas_on_comanda.length, 5); assert.equal(c.comandaDetalles_on_comanda.length, 1);
  assert.equal(c.codigoQr, codigoQrInicial);
});
for (const user of [null, "test-cliente", "test-operario", "test-inactivo", "sin-perfil"]) {
  await check("rechaza creación por " + user, async () => {
    const v = variables(); await assert.rejects(execute(mutation, "CrearComandaConFlujo", v, user)); assert.equal(await read(v.id), null);
  });
}
for (const [name, detalles] of [
  ["lista vacía", []], ["cantidad negativa", [{ ...detail, cantidad: -2 }]],
  ["subtotal adulterado", [{ ...detail, subtotal: 1 }]],
  ["campos ajenos en input", [{ ...detail, comandaId: good.id }]],
  ["prenda inexistente", [{ ...detail, tipoPrendaId: randomUUID() }]],
]) await check("rollback: " + name, async () => {
  const v = { ...variables(), detalles }; await assert.rejects(execute(mutation, "CrearComandaConFlujo", v, "test-admin")); assert.equal(await read(v.id), null);
});
const lineaKg = { ...detail, cantidad: 2, pesoKg: 3.33, precioUnitario: 2500, subtotal: 8325 };
const variablesKg = (extra = {}) => ({ ...variables(), modalidadCobro: "KILO", precioKg: 2500, detalles: [{ ...lineaKg }], ...extra });
await check("comanda por kg: cobra el peso por el precio por kg y lo guarda", async () => {
  const v = variablesKg();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const c = await read(v.id);
  assert.equal(c.modalidadCobro, "KILO"); assert.equal(c.precioKg, 2500); assert.equal(c.valorTotal, 8325);
  assert.equal(c.comandaEtapas_on_comanda.length, 5);
  // Por prendas sigue siendo la modalidad por omisión.
  assert.equal((await read(good.id)).modalidadCobro, "PRENDA");
});
for (const [name, extra] of [
  ["por kg sin precio por kg", { precioKg: undefined }],
  ["por kg con precio 0", { precioKg: 0 }],
  ["por kg con línea sin peso", { detalles: [{ ...lineaKg, pesoKg: undefined }] }],
  ["por kg con precio de línea distinto", { detalles: [{ ...lineaKg, precioUnitario: 2000 }] }],
  ["por kg con subtotal adulterado", { detalles: [{ ...lineaKg, subtotal: 5000 }] }],
  ["por prendas con subtotal calculado por kg", { modalidadCobro: "PRENDA" }],
]) await check("rollback: " + name, async () => {
  const v = variablesKg(extra); await assert.rejects(execute(mutation, "CrearComandaConFlujo", v, "test-admin")); assert.equal(await read(v.id), null);
});
await check("una prenda escrita a mano se guarda en mayúsculas", async () => {
  const id = (await execute(legacy, "CrearTipoPrenda", { nombre: "overol termico" }, "test-recepcion")).tipoPrenda_insert.id;
  const prenda = (await execute(`query P($id: UUID!) { tipoPrenda(id: $id) { nombre } }`, "P", { id })).tipoPrenda;
  assert.equal(prenda.nombre, "OVEROL TERMICO");
  await assert.rejects(execute(legacy, "CrearTipoPrenda", { nombre: "x" }, "test-recepcion"));
});
await check("configuración solo admin y snapshot estable", async () => {
  const config = { id:"00000000-0000-4000-8000-000000000021", nombre:"Lavado industrial", descripcion:"Nueva descripción", tiempoEstimadoMin:45 };
  for (const user of ["test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil", null]) await assert.rejects(execute(production, "ConfigurarEtapaProduccion", config, user));
  await execute(production, "ConfigurarEtapaProduccion", config, "test-admin");
  assert.equal((await read(good.id)).comandaEtapas_on_comanda[1].nombreEtapa, "Lavado");
  const v = variables(); await execute(mutation, "CrearComandaConFlujo", v, "test-admin");
  const etapa = (await read(v.id)).comandaEtapas_on_comanda[1]; assert.equal(etapa.nombreEtapa, "Lavado industrial"); assert.equal(etapa.tiempoEstimadoMin, 45);
});
await check("consulta real paginada y permisos", async () => {
  for (const user of ["test-admin","test-recepcion","test-operario"]) {
    const result = await execute(queries, "GetSeguimientoProduccion", {buscar:good.numeroComanda,limit:20,offset:0}, user);
    assert.equal(result.total[0]._count,1); assert.equal(result.comandas[0].id.replaceAll("-", ""),good.id.replaceAll("-", "")); assert.equal(result.comandas[0].comandaEtapas_on_comanda.length,5);
  }
  for (const user of ["test-cliente","test-inactivo","sin-perfil",null]) await assert.rejects(execute(queries,"GetSeguimientoProduccion",{},user));
});
await check("filtro múltiple y contador de comandas activas", async () => {
  const multi = await execute(commandQueries, "GetComandasPaginadas", { limit: 100, offset: 0, estados: ["PENDIENTE", "EN_PROCESO"] }, "test-admin");
  assert(multi.comandas.every((comanda) => ["PENDIENTE", "EN_PROCESO"].includes(comanda.estado)));
  assert.equal(multi.total[0]._count, multi.comandas.length);
  const single = await execute(commandQueries, "GetComandasPaginadas", { limit: 100, offset: 0, estado: "PENDIENTE" }, "test-recepcion");
  assert(single.comandas.every((comanda) => comanda.estado === "PENDIENTE"));
  const contador = await execute(commandQueries, "GetComandasActivasCount", {}, "test-admin");
  assert.equal(contador.pendientes[0]._count + contador.enProceso[0]._count, multi.total[0]._count);
  for (const user of ["test-operario", "test-cliente", "test-inactivo", "sin-perfil", null]) {
    await assert.rejects(execute(commandQueries, "GetComandasActivasCount", {}, user));
    await assert.rejects(execute(commandQueries, "GetComandasPaginadas", {}, user));
    await assert.rejects(execute(commandQueries, "GetComandaDetalle", { id: good.id }, user));
  }
});
await check("confirmación de guardado acotada al creador", async () => {
  assert.equal((await execute(queries,"GetMiComandaGuardada",{id:good.id},"test-recepcion")).comanda.id.replaceAll("-", ""),good.id.replaceAll("-", ""));
  assert.equal((await execute(queries,"GetMiComandaGuardada",{id:good.id},"test-admin")).comanda,null);
});
await check("compatibilidad del contrato de creación anterior", async () => {
  const v = variables();
  const result = await execute(legacy,"CrearComanda",{numeroComanda:v.numeroComanda,clienteId,valorTotal:0},"test-recepcion");
  assert.equal((await read(result.comanda_insert.id)).comandaEtapas_on_comanda.length,5);
});
await check("asociación de pendientes anteriores sin reiniciar flujos", async () => {
  const v = variables();
  await execute(`mutation Old($id:UUID!,$numero:String!,$clienteId:UUID!) {comanda_insert(data:{id:$id,numeroComanda:$numero,clienteId:$clienteId})}`, "Old", {id:v.id,numero:v.numeroComanda,clienteId});
  await execute(production,"AsociarFlujoComandaPendiente",{id:v.id},"test-recepcion");
  assert.equal((await read(v.id)).comandaEtapas_on_comanda.length,5);
  await assert.rejects(execute(production,"AsociarFlujoComandaPendiente",{id:v.id},"test-admin"));
  assert.equal((await read(v.id)).comandaEtapas_on_comanda.length,5);
});
await check("avance secuencial autorizado para operario y administración", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const completar = (orden, user, estadoComanda = orden === 5 ? "ENTREGADA" : orden === 4 ? "FINALIZADA" : "EN_PROCESO") => execute(
    production,
    "CompletarEtapaComanda",
    { comandaId: v.id, etapaId: etapaIds[orden - 1], orden, estadoComanda },
    user,
  );

  await assert.rejects(completar(2, "test-operario"));
  for (const user of ["test-recepcion", "test-cliente", "test-inactivo", "sin-perfil", null]) await assert.rejects(completar(1, user));
  await assert.rejects(completar(1, "test-admin", "ENTREGADA"));

  const inicio = Date.now();
  const qrAntesDelAvance = (await read(v.id)).codigoQr;
  await completar(1, "test-operario");
  let c = await read(v.id);
  assert.equal(c.codigoQr, qrAntesDelAvance);
  const publicoEnProceso = (await execute(trackingQueries, "GetSeguimientoPublicoPorQr", { codigoQr: c.codigoQr }, null)).comanda;
  assert.equal(publicoEnProceso.estado, "EN_PROCESO");
  assert.equal(publicoEnProceso.comandaEtapas_on_comanda.filter(e => e.estado === "COMPLETADA").length, 1);
  assert.equal(c.estado, "EN_PROCESO");
  assert.deepEqual(c.comandaEtapas_on_comanda.map((e) => e.estado), ["COMPLETADA", "EN_PROCESO", "PENDIENTE", "PENDIENTE", "PENDIENTE"]);
  const primera = c.comandaEtapas_on_comanda[0];
  assert.equal(primera.operarioId, "test-operario");
  assert(Date.parse(primera.fechaCompletado) >= inicio - 1000);
  assert(Date.parse(primera.fechaCompletado) <= Date.now() + 1000);
  assert.equal(c.comandaEtapas_on_comanda[1].fechaInicio, primera.fechaCompletado);
  assert.equal(c.comandaEtapas_on_comanda[1].operarioId, null);
  assert.equal(c.comandaEtapas_on_comanda[1].fechaCompletado, null);
  // El cliente solo envía la transición: autor y hora no son variables aceptadas.
  await assert.rejects(execute(production, "CompletarEtapaComanda", {
    comandaId: v.id, etapaId: etapaIds[1], orden: 2, estadoComanda: "EN_PROCESO",
    operarioId: "test-admin", fechaCompletado: "2000-01-01T00:00:00Z",
  }, "test-operario"));
  await assert.rejects(completar(1, "test-operario"));
  await assert.rejects(completar(3, "test-admin"));

  await completar(2, "test-admin");
  await completar(3, "test-operario");
  await completar(4, "test-admin");
  c = await read(v.id);
  assert.equal(c.estado, "FINALIZADA");
  assert.equal(c.comandaEtapas_on_comanda[4].estado, "EN_PROCESO");
  assert.equal((await execute(trackingQueries, "GetSeguimientoPublicoPorQr", { codigoQr: c.codigoQr }, null)).comanda.estado, "FINALIZADA");
  await completar(5, "test-operario");
  c = await read(v.id);
  assert.equal(c.estado, "ENTREGADA");
  assert.equal(c.codigoQr, qrAntesDelAvance);
  const publicoEntregado = (await execute(trackingQueries, "GetSeguimientoPublicoPorQr", { codigoQr: c.codigoQr }, null)).comanda;
  assert.equal(publicoEntregado.estado, "ENTREGADA");
  assert.equal(publicoEntregado.comandaEtapas_on_comanda.filter(e => e.estado === "COMPLETADA").length, 5);
  assert(c.comandaEtapas_on_comanda.every((e) => e.estado === "COMPLETADA"));
  assert.deepEqual(c.comandaEtapas_on_comanda.map((e) => e.operarioId), ["test-operario", "test-admin", "test-operario", "test-admin", "test-operario"]);
  assert(c.comandaEtapas_on_comanda.every((e) => Number.isFinite(Date.parse(e.fechaCompletado))));
  assert.equal(c.fechaEntregaReal, c.comandaEtapas_on_comanda[4].fechaCompletado);
  assert.equal(c.comandaHistorialEstados_on_comanda.length, 6);
  assert.equal(c.comandaNotificacions_on_comanda.length, 1);
  assert.deepEqual(c.comandaEtapas_on_comanda[0], primera);
  const detalle = await execute(commandQueries, "GetComandaDetalle", { id: v.id }, "test-recepcion");
  assert.equal(detalle.comanda.codigoQr, qrAntesDelAvance);
  assert.equal(detalle.comanda.comandaEtapas_on_comanda[0].operario.nombre, "Operario");
  assert.equal(detalle.comanda.comandaEtapas_on_comanda[0].fechaCompletado, primera.fechaCompletado);
});
await check("edición atómica preserva prendas y monto si falla una clave foránea", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const anterior = await read(v.id);
  const cambios = { id: v.id, version: anterior.actualizadoEn, empresa: "Cambio", modalidadCobro: "PRENDA", detalles: [{ ...detail, comandaId: v.id, cantidad: 3, subtotal: 3000 }] };
  await assert.rejects(execute(mutation, "EditarComandaConDetalles", { ...cambios, detalles: [...cambios.detalles, { ...detail, tipoPrendaId: randomUUID() }] }, "test-recepcion"));
  assert.deepEqual(await read(v.id), anterior);
  for (const user of [null, "sin-perfil", "test-inactivo", "test-cliente", "test-operario"]) await assert.rejects(execute(mutation, "EditarComandaConDetalles", cambios, user));
  await execute(mutation, "EditarComandaConDetalles", cambios, "test-recepcion");
  const c = await read(v.id);
  assert.equal(c.valorTotal, 3000);
  assert.equal(c.codigoQr, anterior.codigoQr);
  assert.equal(c.empresa, "Cambio");
  assert.equal(c.comandaDetalles_on_comanda.length, 1);
  assert.equal(c.comandaDetalles_on_comanda[0].cantidad, 3);
  assert.deepEqual(c.comandaEtapas_on_comanda, anterior.comandaEtapas_on_comanda);
  // Un formulario antiguo no puede sobrescribir la edición confirmada.
  await assert.rejects(execute(mutation, "EditarComandaConDetalles", cambios, "test-admin"));
  assert.deepEqual(await read(v.id), c);
  await execute(production, "CompletarEtapaComanda", { comandaId: v.id, etapaId: etapaIds[0], orden: 1, estadoComanda: "EN_PROCESO" }, "test-operario");
  const iniciada = await read(v.id);
  await assert.rejects(execute(mutation, "EditarComandaConDetalles", { ...cambios, version: iniciada.actualizadoEn }, "test-recepcion"));
  assert.deepEqual(await read(v.id), iniciada);
});
await check("editar una comanda la puede pasar a cobro por kg y recalcula el total", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const anterior = await read(v.id);
  await execute(mutation, "EditarComandaConDetalles", { id: v.id, version: anterior.actualizadoEn, modalidadCobro: "KILO", precioKg: 2500, detalles: [{ ...lineaKg, comandaId: v.id }] }, "test-recepcion");
  const c = await read(v.id);
  assert.equal(c.modalidadCobro, "KILO"); assert.equal(c.precioKg, 2500); assert.equal(c.valorTotal, 8325);
});
await check("editar sin modalidad de cobro (app antigua) se rechaza y no altera una comanda por kg", async () => {
  const v = variablesKg();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const anterior = await read(v.id);
  // Lo que envía la app móvil instalada: sin modalidadCobro, precioKg ni pesoKg.
  const lineaApp = { comandaId: v.id, tipoPrendaId: detail.tipoPrendaId, tipoServicioId: detail.tipoServicioId, cantidad: 2, precioUnitario: 2500, subtotal: 5000 };
  await assert.rejects(execute(mutation, "EditarComandaConDetalles", { id: v.id, version: anterior.actualizadoEn, detalles: [lineaApp] }, "test-recepcion"));
  const c = await read(v.id);
  assert.deepEqual(c, anterior);
  assert.equal(c.modalidadCobro, "KILO"); assert.equal(c.valorTotal, 8325);
});
await check("dos editores simultáneos no mezclan las prendas ni pierden cambios confirmados", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const original = await read(v.id);
  const resultados = await Promise.allSettled([3, 4].map(cantidad => execute(mutation, "EditarComandaConDetalles", {
    id: v.id, version: original.actualizadoEn, modalidadCobro: "PRENDA", detalles: [{ ...detail, comandaId: v.id, cantidad, subtotal: cantidad * 1000 }],
  }, "test-recepcion")));
  assert.equal(resultados.filter(r => r.status === "fulfilled").length, 1);
  const c = await read(v.id);
  const cantidad = resultados[0].status === "fulfilled" ? 3 : 4;
  assert.equal(c.valorTotal, cantidad * 1000);
  assert.equal(c.comandaDetalles_on_comanda.length, 1);
  assert.equal(c.comandaDetalles_on_comanda[0].cantidad, cantidad);
});
await check("entrega desde recepción conserva avances y registra autor, hora e historial", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  for (let orden = 1; orden <= 4; orden++) await execute(production, "CompletarEtapaComanda", {
    comandaId: v.id, etapaId: etapaIds[orden - 1], orden,
    estadoComanda: orden === 4 ? "FINALIZADA" : "EN_PROCESO",
  }, "test-operario");
  const anterior = await read(v.id);
  const seguimiento = await execute(queries, "GetSeguimientoProduccion", { buscar: v.numeroComanda }, "test-operario");
  assert.equal(seguimiento.comandas[0].comandaEtapas_on_comanda[0].operario.id, "test-operario");
  for (const user of [null, "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(legacy, "EntregarComanda", { id: v.id }, user));
  }
  await execute(legacy, "EntregarComanda", { id: v.id }, "test-recepcion");
  const c = await read(v.id);
  assert.deepEqual(c.comandaEtapas_on_comanda.slice(0, 4), anterior.comandaEtapas_on_comanda.slice(0, 4));
  assert.equal(c.comandaEtapas_on_comanda[4].estado, "COMPLETADA");
  assert.equal(c.comandaEtapas_on_comanda[4].operarioId, "test-recepcion");
  assert.equal(c.comandaEtapas_on_comanda[4].fechaCompletado, c.fechaEntregaReal);
  assert.equal(c.comandaHistorialEstados_on_comanda.length, 6);
  assert.equal(c.comandaNotificacions_on_comanda.length, 1);
  await assert.rejects(execute(legacy, "EntregarComanda", { id: v.id }, "test-admin"));
  assert.deepEqual(await read(v.id), c);
});
await check("reportes concurrentes no sobrescriben al autor confirmado", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const users = ["test-operario", "test-admin"];
  const resultados = await Promise.allSettled(users.map(user => execute(production, "CompletarEtapaComanda", {
    comandaId: v.id, etapaId: etapaIds[0], orden: 1, estadoComanda: "EN_PROCESO",
  }, user)));
  assert.equal(resultados.filter(r => r.status === "fulfilled").length, 1);
  const c = await read(v.id);
  assert.equal(c.comandaEtapas_on_comanda[0].operarioId, users[resultados.findIndex(r => r.status === "fulfilled")]);
  assert.equal(c.comandaHistorialEstados_on_comanda.length, 2);
});
await check("un avance concurrente no puede reabrir una cancelación confirmada", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const [avance, cancelacion] = await Promise.allSettled([
    execute(production, "CompletarEtapaComanda", { comandaId: v.id, etapaId: etapaIds[0], orden: 1, estadoComanda: "EN_PROCESO" }, "test-operario"),
    execute(legacy, "AnularComanda", { id: v.id, motivoAnulacion: "Cancelación de prueba" }, "test-recepcion"),
  ]);
  const c = await read(v.id);
  if (cancelacion.status === "fulfilled") {
    assert.equal(c.estado, "ANULADA");
    const antes = await read(v.id);
    await assert.rejects(execute(production, "CompletarEtapaComanda", { comandaId: v.id, etapaId: etapaIds[0], orden: 1, estadoComanda: "EN_PROCESO" }, "test-operario"));
    assert.deepEqual(await read(v.id), antes);
    if (avance.status === "rejected") assert(c.comandaEtapas_on_comanda.every(e => e.estado === "PENDIENTE"));
  } else {
    assert.equal(avance.status, "fulfilled"); assert.equal(c.estado, "EN_PROCESO");
  }
});
await check("entrega histórica sin flujo no inventa etapas ni responsables anteriores", async () => {
  const v = variables();
  await execute(`mutation Old($id:UUID!,$numero:String!,$clienteId:UUID!) { comanda_insert(data:{id:$id,numeroComanda:$numero,clienteId:$clienteId,estado:FINALIZADA}) }`, "Old", {id:v.id,numero:v.numeroComanda,clienteId});
  await execute(legacy, "EntregarComanda", { id: v.id }, "test-recepcion");
  const c = await read(v.id);
  assert.equal(c.estado, "ENTREGADA");
  assert.equal(c.comandaEtapas_on_comanda.length, 0);
  assert(c.fechaEntregaReal);
});
await check("entregar desde seguimiento y recepción a la vez registra una sola entrega", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  for (let orden = 1; orden <= 4; orden++) await execute(production, "CompletarEtapaComanda", {
    comandaId: v.id, etapaId: etapaIds[orden - 1], orden, estadoComanda: orden === 4 ? "FINALIZADA" : "EN_PROCESO",
  }, "test-operario");
  const resultados = await Promise.allSettled([
    execute(production, "CompletarEtapaComanda", { comandaId: v.id, etapaId: etapaIds[4], orden: 5, estadoComanda: "ENTREGADA" }, "test-operario"),
    execute(legacy, "EntregarComanda", { id: v.id }, "test-recepcion"),
  ]);
  assert.equal(resultados.filter(r => r.status === "fulfilled").length, 1);
  const c = await read(v.id);
  assert.equal(c.estado, "ENTREGADA");
  assert.equal(c.comandaEtapas_on_comanda[4].fechaCompletado, c.fechaEntregaReal);
  assert.equal(c.comandaEtapas_on_comanda[4].operarioId, resultados[0].status === "fulfilled" ? "test-operario" : "test-recepcion");
  assert.equal(c.comandaNotificacions_on_comanda.length, 1);
  assert.equal(c.comandaHistorialEstados_on_comanda.length, 6);
});
for (const estado of ["EN_PROCESO","FINALIZADA","ENTREGADA","ANULADA"]) await check("conserva comanda histórica " + estado, async () => {
  const v = variables();
  await execute(`mutation Old($id:UUID!,$numero:String!,$clienteId:UUID!,$estado:ComandaEstado!){comanda_insert(data:{id:$id,numeroComanda:$numero,clienteId:$clienteId,estado:$estado})}`,"Old",{id:v.id,numero:v.numeroComanda,clienteId,estado});
  await assert.rejects(execute(production,"AsociarFlujoComandaPendiente",{id:v.id},"test-admin"));
  const c=await read(v.id); assert.equal(c.estado,estado); assert.equal(c.comandaEtapas_on_comanda.length,0);
  const publico = (await execute(trackingQueries, "GetSeguimientoPublicoPorNumero", { numeroComanda: v.numeroComanda }, null)).comanda;
  assert.equal(publico.estado, estado); assert.equal(publico.comandaEtapas_on_comanda.length, 0);
});
const listaParaEntregar = async (v) => {
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  for (let orden = 1; orden <= 4; orden++) await execute(production, "CompletarEtapaComanda", {
    comandaId: v.id, etapaId: etapaIds[orden - 1], orden, estadoComanda: orden === 4 ? "FINALIZADA" : "EN_PROCESO",
  }, "test-operario");
};
const historialDe = (id) => execute(`query H($id:UUID!) { comanda(id:$id) { comandaHistorialEstados_on_comanda(orderBy:[{fecha:ASC},{id:ASC}]) { estadoAnterior estadoNuevo motivo usuarioId }
  incidenciaComandas_on_comanda(orderBy:[{fecha:ASC}]) { motivo descripcion estado reportadaPorId } } }`, "H", { id }).then((r) => r.comanda);
const sinGuiones = (id) => id.replaceAll("-", "");
await check("el repartidor ve solo comandas listas para entregar y sus datos de contacto", async () => {
  const lista = variables();
  const pendiente = variables();
  await listaParaEntregar(lista);
  await execute(mutation, "CrearComandaConFlujo", pendiente, "test-recepcion");
  for (const user of ["test-repartidor", "test-conductor", "test-admin"]) {
    const data = await execute(deliveries, "GetComandasParaEntrega", { limit: 500 }, user);
    const ids = data.comandas.map((c) => sinGuiones(c.id));
    assert(ids.includes(sinGuiones(lista.id)));
    assert(!ids.includes(sinGuiones(pendiente.id)));
    const comanda = data.comandas.find((c) => sinGuiones(c.id) === sinGuiones(lista.id));
    assert.deepEqual(Object.keys(comanda.cliente).sort(), ["direccion", "nombre", "telefono", "tipoCliente"]);
    assert.equal(comanda.prendas[0].cantidad, 2);
  }
  for (const user of [null, "test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(deliveries, "GetComandasParaEntrega", {}, user), undefined, `Acceso indebido: ${user}`);
  }
  for (const user of ["test-repartidor", "test-admin"]) {
    await assert.rejects(execute(legacy, "EntregarComanda", { id: pendiente.id }, user), /finalizada/);
    await assert.rejects(execute(legacy, "ReportarProblemaEntrega", { comandaId: pendiente.id, motivo: "Cliente ausente" }, user), /listas para entregar/);
  }
});
await check("un problema de entrega queda en incidencias e historial sin cerrar la comanda", async () => {
  const v = variables();
  await listaParaEntregar(v);
  const invalidos = [
    [{ motivo: "Me dio flojera" }, "test-repartidor"],
    [{ motivo: "Otro" }, "test-repartidor"],
    [{ motivo: "Otro", detalle: "   " }, "test-repartidor"],
    [{ motivo: "Cliente ausente", detalle: "x".repeat(251) }, "test-repartidor"],
    [{ motivo: "Cliente ausente" }, "test-operario"],
    [{ motivo: "Cliente ausente" }, "test-recepcion"],
    [{ motivo: "Cliente ausente" }, "test-cliente"],
    [{ motivo: "Cliente ausente" }, "test-inactivo"],
    [{ motivo: "Cliente ausente" }, null],
  ];
  for (const [vars, user] of invalidos) {
    await assert.rejects(execute(legacy, "ReportarProblemaEntrega", { comandaId: v.id, ...vars }, user), undefined, `Aceptó ${JSON.stringify(vars)} de ${user}`);
  }
  const antes = await read(v.id);
  await execute(legacy, "ReportarProblemaEntrega", { comandaId: v.id, motivo: "Cliente ausente", detalle: "Nadie responde, se llamó dos veces" }, "test-repartidor");
  await execute(legacy, "ReportarProblemaEntrega", { comandaId: v.id, motivo: "Dirección errónea" }, "test-conductor");
  const c = await read(v.id);
  assert.equal(c.estado, "FINALIZADA");
  assert.deepEqual(c.comandaEtapas_on_comanda.map((e) => e.estado), antes.comandaEtapas_on_comanda.map((e) => e.estado));
  assert.equal(c.comandaEtapas_on_comanda[4].estado, "EN_PROCESO");
  assert.equal(c.fechaEntregaReal, null);
  const h = await historialDe(v.id);
  assert.deepEqual(h.comandaHistorialEstados_on_comanda.slice(-2), [
    { estadoAnterior: "FINALIZADA", estadoNuevo: "FINALIZADA", motivo: "Problema de entrega: Cliente ausente — Nadie responde, se llamó dos veces", usuarioId: "test-repartidor" },
    { estadoAnterior: "FINALIZADA", estadoNuevo: "FINALIZADA", motivo: "Problema de entrega: Dirección errónea", usuarioId: "test-conductor" },
  ]);
  assert.deepEqual(h.incidenciaComandas_on_comanda, [
    { motivo: "Entrega: Cliente ausente", descripcion: "Nadie responde, se llamó dos veces", estado: "ABIERTA", reportadaPorId: "test-repartidor" },
    { motivo: "Entrega: Dirección errónea", descripcion: null, estado: "ABIERTA", reportadaPorId: "test-conductor" },
  ]);
  const panel = (await execute(deliveries, "GetComandasParaEntrega", { limit: 500 }, "test-repartidor")).comandas.find((x) => sinGuiones(x.id) === sinGuiones(v.id));
  assert.deepEqual(panel.problemas.map((p) => p.motivo), ["Entrega: Dirección errónea", "Entrega: Cliente ausente"]);
  const admin = (await execute(queries, "GetIncidencias", {}, "test-admin")).incidenciaComandas.filter((i) => i.comanda.numeroComanda === v.numeroComanda);
  assert.equal(admin.length, 2);
});
await check("el repartidor marca la entrega con detalle opcional, autor, hora e historial", async () => {
  const v = variables();
  await listaParaEntregar(v);
  await execute(production, "RegistrarIncidenciaComanda", { comandaId: v.id, motivo: "Mancha persistente" }, "test-operario");
  await execute(legacy, "ReportarProblemaEntrega", { comandaId: v.id, motivo: "Cliente ausente" }, "test-repartidor");
  for (const detalle of ["x".repeat(281), "  "]) {
    await assert.rejects(execute(legacy, "EntregarComanda", { id: v.id, detalle }, "test-repartidor"), /detalle/);
  }
  for (const user of [null, "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(legacy, "EntregarComanda", { id: v.id, detalle: "Intento indebido" }, user));
  }
  await execute(legacy, "EntregarComanda", { id: v.id, detalle: "Recibió María en recepción" }, "test-repartidor");
  const c = await read(v.id);
  assert.equal(c.estado, "ENTREGADA");
  assert.equal(c.comandaEtapas_on_comanda[4].estado, "COMPLETADA");
  assert.equal(c.comandaEtapas_on_comanda[4].operarioId, "test-repartidor");
  assert.equal(c.comandaEtapas_on_comanda[4].fechaCompletado, c.fechaEntregaReal);
  assert.equal(c.comandaNotificacions_on_comanda.length, 1);
  const h = await historialDe(v.id);
  assert.deepEqual(h.comandaHistorialEstados_on_comanda.at(-1), { estadoAnterior: "FINALIZADA", estadoNuevo: "ENTREGADA", motivo: "Entrega a cliente: Recibió María en recepción", usuarioId: "test-repartidor" });
  // La entrega resuelve los problemas de entrega, no las incidencias de producción.
  assert.deepEqual(h.incidenciaComandas_on_comanda.map((i) => [i.motivo, i.estado]), [["Mancha persistente", "ABIERTA"], ["Entrega: Cliente ausente", "RESUELTA"]]);
  await assert.rejects(execute(legacy, "EntregarComanda", { id: v.id }, "test-repartidor"));
  await assert.rejects(execute(legacy, "ReportarProblemaEntrega", { comandaId: v.id, motivo: "Cliente ausente" }, "test-repartidor"), /listas para entregar/);
  const propias = await execute(deliveries, "GetComandasParaEntrega", { limit: 500 }, "test-repartidor");
  assert(!propias.comandas.some((x) => sinGuiones(x.id) === sinGuiones(v.id)));
  const entrega = propias.misEntregas.find((x) => x.comanda.numeroComanda === v.numeroComanda);
  assert.equal(entrega.motivo, "Entrega a cliente: Recibió María en recepción");
  const ajenas = await execute(deliveries, "GetComandasParaEntrega", { limit: 500 }, "test-conductor");
  assert(!ajenas.misEntregas.some((x) => x.comanda.numeroComanda === v.numeroComanda));
  // Sin detalle conserva el motivo histórico.
  const sinDetalle = variables();
  await listaParaEntregar(sinDetalle);
  await execute(legacy, "EntregarComanda", { id: sinDetalle.id }, "test-conductor");
  assert.equal((await historialDe(sinDetalle.id)).comandaHistorialEstados_on_comanda.at(-1).motivo, "Entrega a cliente");
});
await check("incidencias se persisten y solo los roles autorizados las gestionan", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  const creada = await execute(production, "RegistrarIncidenciaComanda", {
    comandaId: v.id, motivo: "Falla de maquinaria", descripcion: "Prueba de integración",
  }, "test-operario");
  const incidenciaId = creada.incidenciaComanda_insert.id;
  for (const user of ["test-admin", "test-recepcion"]) {
    const listado = await execute(queries, "GetIncidencias", {}, user);
    const incidencia = listado.incidenciaComandas.find((item) => item.id.replaceAll("-", "") === incidenciaId.replaceAll("-", ""));
    assert.equal(incidencia.comanda.numeroComanda, v.numeroComanda);
    assert.equal(incidencia.reportadaPor.id, "test-operario");
    assert.equal(incidencia.estado, "ABIERTA");
  }
  for (const user of [null, "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(queries, "GetIncidencias", {}, user));
  }
  for (const user of [null, "test-admin", "test-recepcion", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(production, "RegistrarIncidenciaComanda", { comandaId: v.id, motivo: "Ilegal" }, user));
  }
  await execute(production, "ActualizarEstadoIncidencia", { id: incidenciaId, estado: "RESUELTA" }, "test-recepcion");
  const resuelta = (await execute(queries, "GetIncidencias", {}, "test-admin")).incidenciaComandas.find((item) => item.id.replaceAll("-", "") === incidenciaId.replaceAll("-", ""));
  assert.equal(resuelta.estado, "RESUELTA");
  for (const user of [null, "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(production, "ActualizarEstadoIncidencia", { id: incidenciaId, estado: "ABIERTA" }, user));
  }
});
await check("reasignación conserva responsable vigente e historial de auditoría", async () => {
  const v = variables();
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  await execute(production, "ReasignarOperarioEtapa", {
    comandaId: v.id, etapaId: etapaIds[0], operarioId: "test-operario", motivo: "Inicio de turno",
  }, "test-admin");
  const inspect = await execute(`query Assignment($id:UUID!){comanda(id:$id){
    comandaEtapas_on_comanda(orderBy:[{ordenEtapa:ASC}]){etapaId asignadoA{id nombre}}
    reasignacionOperarios_on_comanda{etapa{id} operarioAnterior{id} operarioNuevo{id} realizadoPor{id} motivo}
  }}`, "Assignment", { id: v.id });
  assert.equal(inspect.comanda.comandaEtapas_on_comanda[0].asignadoA.id, "test-operario");
  assert.equal(inspect.comanda.reasignacionOperarios_on_comanda.length, 1);
  assert.equal(inspect.comanda.reasignacionOperarios_on_comanda[0].operarioAnterior, null);
  assert.equal(inspect.comanda.reasignacionOperarios_on_comanda[0].operarioNuevo.id, "test-operario");
  assert.equal(inspect.comanda.reasignacionOperarios_on_comanda[0].realizadoPor.id, "test-admin");
  for (const user of [null, "test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(production, "ReasignarOperarioEtapa", {
      comandaId: v.id, etapaId: etapaIds[0], operarioId: "test-operario",
    }, user));
  }
  await execute(production, "CompletarEtapaComanda", { comandaId: v.id, etapaId: etapaIds[0], orden: 1, estadoComanda: "EN_PROCESO" }, "test-operario");
  await assert.rejects(execute(production, "ReasignarOperarioEtapa", {
    comandaId: v.id, etapaId: etapaIds[0], operarioId: "test-operario",
  }, "test-admin"));
});
await check("panel productivo usa datos reales y es exclusivo de administración", async () => {
  const panel = await execute(queries, "GetPanelProduccion", { limit: 100 }, "test-admin");
  assert(panel.comandas.length > 0);
  assert.equal(panel.pendientes[0]._count + panel.enProceso[0]._count + panel.listas[0]._count, panel.comandas.length);
  for (const user of [null, "test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(queries, "GetPanelProduccion", {}, user));
  }
});
await check("catálogo incompleto impide creación sin dejar cabecera", async () => {
  await execute(`mutation { etapaProduccion_update(id:"00000000-0000-4000-8000-000000000024",data:{orden:6}) }`);
  const v=variables(); await assert.rejects(execute(mutation,"CrearComandaConFlujo",v,"test-admin")); assert.equal(await read(v.id),null);
  await assert.rejects(execute(production, "ConfigurarLimitesEtapas", { recepcion: 15, lavado: 90, secado: 60, planchado: 60, entrega: 1440 }, "test-admin"));
  await execute(`mutation { etapaProduccion_update(id:"00000000-0000-4000-8000-000000000024",data:{orden:5}) }`);
});
await check("inventario real permite alta y conserva el movimiento inicial", async () => {
  const nombre = "Detergente integración " + randomUUID().slice(0, 8);
  const creado = await execute(legacy, "CrearInsumo", {
    nombre, unidadMedida: "L", stockInicial: 10, stockMinimo: 4,
  }, "test-admin");
  const id = creado.insumo_insert.id;
  const inventario = await execute(commandQueries, "GetInventario", {}, "test-admin");
  const insumo = inventario.insumos.find((item) => item.id.replaceAll("-", "") === id.replaceAll("-", ""));
  assert.equal(insumo.nombre, nombre);
  assert.equal(insumo.stockActual, 10);
  const inicial = inventario.movimientoInventarios.find((item) => item.insumo.id.replaceAll("-", "") === id.replaceAll("-", ""));
  assert.equal(inicial.tipoMovimiento, "ENTRADA");
  assert.equal(inicial.cantidad, 10);
  assert.equal(inicial.usuario.id, "test-admin");
});
await check("inventario rechaza accesos y valores inválidos", async () => {
  for (const user of [null, "test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(commandQueries, "GetInventario", {}, user));
    await assert.rejects(execute(legacy, "CrearInsumo", {
      nombre: "Ilegal " + randomUUID(), unidadMedida: "kg", stockInicial: 1, stockMinimo: 1,
    }, user));
  }
  await assert.rejects(execute(legacy, "CrearInsumo", {
    nombre: "Stock negativo " + randomUUID(), unidadMedida: "kg", stockInicial: -1, stockMinimo: 1,
  }, "test-admin"));
});
await check("entradas actualizan stock y registran trazabilidad atómicamente", async () => {
  const creado = await execute(legacy, "CrearInsumo", {
    nombre: "Suavizante integración " + randomUUID().slice(0, 8), unidadMedida: "L", stockInicial: 5, stockMinimo: 2,
  }, "test-admin");
  const id = creado.insumo_insert.id;
  await execute(legacy, "RegistrarEntradaInventario", { insumoId: id, cantidad: 3.5, motivo: "Factura 123" }, "test-admin");
  const inventario = await execute(commandQueries, "GetInventario", {}, "test-admin");
  const insumo = inventario.insumos.find((item) => item.id.replaceAll("-", "") === id.replaceAll("-", ""));
  assert.equal(insumo.stockActual, 8.5);
  const movimientos = inventario.movimientoInventarios.filter((item) => item.insumo.id.replaceAll("-", "") === id.replaceAll("-", ""));
  assert.equal(movimientos.length, 2);
  assert.equal(movimientos[0].motivo, "Factura 123");
  await Promise.all([
    execute(legacy, "RegistrarEntradaInventario", { insumoId: id, cantidad: 1, motivo: "Concurrente A" }, "test-admin"),
    execute(legacy, "RegistrarEntradaInventario", { insumoId: id, cantidad: 2, motivo: "Concurrente B" }, "test-admin"),
  ]);
  await assert.rejects(execute(legacy, "RegistrarEntradaInventario", { insumoId: id, cantidad: 0 }, "test-admin"));
  await execute(legacy, "ActualizarInsumo", {
    id, nombre: insumo.nombre, unidadMedida: "L", stockMinimo: 2, activo: false,
  }, "test-admin");
  await assert.rejects(execute(legacy, "RegistrarEntradaInventario", { insumoId: id, cantidad: 1 }, "test-admin"));
  const final = await execute(commandQueries, "GetInventario", {}, "test-admin");
  assert.equal(final.insumos.find((item) => item.id.replaceAll("-", "") === id.replaceAll("-", "")).stockActual, 11.5);
});
await check("salidas descuentan stock sin permitir valores negativos", async () => {
  const creado = await execute(legacy, "CrearInsumo", {
    nombre: "Desmanchador salida " + randomUUID().slice(0, 8), unidadMedida: "L", stockInicial: 5, stockMinimo: 2,
  }, "test-admin");
  const id = creado.insumo_insert.id;
  await execute(legacy, "RegistrarSalidaInventario", {
    insumoId: id, cantidad: 2, motivo: "Consumo turno mañana",
  }, "test-admin");
  let inventario = await execute(commandQueries, "GetInventario", {}, "test-admin");
  let insumo = inventario.insumos.find((item) => item.id.replaceAll("-", "") === id.replaceAll("-", ""));
  assert.equal(insumo.stockActual, 3);
  const salida = inventario.movimientoInventarios.find((item) =>
    item.insumo.id.replaceAll("-", "") === id.replaceAll("-", "") && item.tipoMovimiento === "SALIDA");
  assert.equal(salida.cantidad, 2);
  assert.equal(salida.motivo, "Consumo turno mañana");
  await assert.rejects(execute(legacy, "RegistrarSalidaInventario", {
    insumoId: id, cantidad: 4, motivo: "Excede disponible",
  }, "test-admin"));
  await assert.rejects(execute(legacy, "RegistrarSalidaInventario", {
    insumoId: id, cantidad: 0, motivo: "Inválida",
  }, "test-admin"));
  for (const user of [null, "test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) {
    await assert.rejects(execute(legacy, "RegistrarSalidaInventario", {
      insumoId: id, cantidad: 1, motivo: "Sin autorización",
    }, user));
  }
  const concurrentes = await Promise.allSettled([
    execute(legacy, "RegistrarSalidaInventario", { insumoId: id, cantidad: 2, motivo: "Concurrente A" }, "test-admin"),
    execute(legacy, "RegistrarSalidaInventario", { insumoId: id, cantidad: 2, motivo: "Concurrente B" }, "test-admin"),
  ]);
  assert.equal(concurrentes.filter((resultado) => resultado.status === "fulfilled").length, 1);
  assert.equal(concurrentes.filter((resultado) => resultado.status === "rejected").length, 1);
  inventario = await execute(commandQueries, "GetInventario", {}, "test-admin");
  insumo = inventario.insumos.find((item) => item.id.replaceAll("-", "") === id.replaceAll("-", ""));
  assert.equal(insumo.stockActual, 1);
});
await check("cola de alertas exclusiva de administración activa y paginada", async () => {
  const primera = await execute(queries, "GetComandasParaAlertas", { limit: 2, offset: 0 }, "test-admin");
  const segunda = await execute(queries, "GetComandasParaAlertas", { limit: 2, offset: 2 }, "test-admin");
  assert.equal(primera.comandas.length, 2);
  assert(segunda.comandas.length > 0);
  assert(!segunda.comandas.some(c => primera.comandas.some(p => p.id === c.id)));
  for (const c of [...primera.comandas, ...segunda.comandas]) {
    assert(["PENDIENTE", "EN_PROCESO", "FINALIZADA"].includes(c.estado));
    assert(!("cliente" in c));
  }
  for (const user of [null, "test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) await assert.rejects(execute(queries, "GetComandasParaAlertas", {}, user));
});
await check("límites configurables, permisos, validación y copia estable por comanda", async () => {
  const anteriores = (await read(good.id)).comandaEtapas_on_comanda.map(e => e.tiempoEstimadoMin);
  const limites = { recepcion: 20, lavado: 120, secado: 45, planchado: 90, entrega: 2880 };
  for (const user of [null, "test-recepcion", "test-operario", "test-cliente", "test-inactivo", "sin-perfil"]) await assert.rejects(execute(production, "ConfigurarLimitesEtapas", limites, user));
  await execute(production, "ConfigurarLimitesEtapas", limites, "test-admin");
  const catalogo = () => execute(queries, "GetEtapasProduccion", {}, "test-admin").then(r => r.etapaProduccions.map(e => e.tiempoEstimadoMin));
  assert.deepEqual(await catalogo(), [20, 120, 45, 90, 2880]);
  assert.deepEqual((await read(good.id)).comandaEtapas_on_comanda.map(e => e.tiempoEstimadoMin), anteriores);
  for (const lavado of [0, -1, 43201]) {
    await assert.rejects(execute(production, "ConfigurarLimitesEtapas", { ...limites, recepcion: 25, lavado }, "test-admin"));
    assert.deepEqual(await catalogo(), [20, 120, 45, 90, 2880]);
  }
  const v = variables(); await execute(mutation, "CrearComandaConFlujo", v, "test-admin");
  assert.deepEqual((await read(v.id)).comandaEtapas_on_comanda.map(e => e.tiempoEstimadoMin), [20, 120, 45, 90, 2880]);
});
await check("los códigos ELCOBRE nuevos se guardan en mayúsculas y se consultan sin distinguir capitalización", async () => {
  const v = { ...variables(), numeroComanda: "elcobre-a1b2" };
  await execute(mutation, "CrearComandaConFlujo", v, "test-recepcion");
  for (const numeroComanda of ["ELCOBRE-A1B2", "elcobre-a1b2", "ElCoBrE-a1B2"]) {
    const d = await execute(trackingQueries, "GetSeguimientoPublicoPorNumero", { numeroComanda }, null);
    assert.equal(d.comanda.numeroComanda, "ELCOBRE-A1B2");
  }
  await assert.rejects(execute(mutation, "CrearComandaConFlujo", { ...v, id: randomUUID(), numeroComanda: "ELCOBRE-A1B2" }, "test-recepcion"));
  const old = await execute(legacy, "CrearComanda", { numeroComanda: "elcobre-c3d4", clienteId, valorTotal: 0 }, "test-recepcion");
  assert(old.comanda_insert.id);
  assert.equal((await execute(trackingQueries, "GetSeguimientoPublicoPorNumero", { numeroComanda: "elcobre-c3d4" }, null)).comanda.numeroComanda, "ELCOBRE-C3D4");
});
await check("ambas altas exigen letras y números, impiden comodines y respetan códigos históricos", async () => {
  for (const numeroComanda of ["ELCOBRE-ABCD", "ELCOBRE-1234", "ELCOBRE-A_B1", "ELCOBRE-%", "ELCOBRE-A1B22"]) {
    const v = { ...variables(), numeroComanda };
    await assert.rejects(execute(mutation, "CrearComandaConFlujo", v, "test-recepcion"));
    assert.equal(await read(v.id), null);
    await assert.rejects(execute(legacy, "CrearComanda", { numeroComanda, clienteId, valorTotal: 0 }, "test-recepcion"));
  }
  await execute('mutation Historico($cliente:UUID!){comanda_insert(data:{numeroComanda:"ELCOBRE-tqnj",clienteId:$cliente})}', "Historico", { cliente: clienteId });
  assert.equal((await execute(trackingQueries, "GetSeguimientoPublicoPorNumero", { numeroComanda: "elcobre-TQNJ" }, null)).comanda.numeroComanda, "ELCOBRE-tqnj");
  for (const numeroComanda of ["%", "ELCOBRE-____", "ELCOBRE-A1%_"]) await assert.rejects(execute(trackingQueries, "GetSeguimientoPublicoPorNumero", { numeroComanda }, null));
  await execute('mutation Historico($cliente:UUID!){comanda_insert(data:{numeroComanda:"ELCOBRE-z8y7",clienteId:$cliente})}', "Historico", { cliente: clienteId });
  await assert.rejects(execute(mutation, "CrearComandaConFlujo", { ...variables(), numeroComanda: "ELCOBRE-Z8Y7" }, "test-recepcion"));
});
console.log(count + " escenarios de integración aprobados.");
