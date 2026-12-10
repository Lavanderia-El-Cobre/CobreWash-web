/**
 * Prueba de carga y escalabilidad: verifica que el sistema soporte al menos
 * 500 comandas mensuales completas (500 cabeceras + 500 detalles + 2.500 etapas de producción
 * + 500 registros de historial) sin degradación de rendimiento (< 2.000 ms en p95).
 *
 * Invocación:
 *   npm run test:carga
 *   (ejecuta sobre el emulador aislado de Firebase Data Connect en el puerto 9499)
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";

const host = (process.env.FIREBASE_DATA_CONNECT_EMULATOR_HOST ?? "127.0.0.1:9499").replace(/^http:\/\//, "");
assert.match(host, /^(127\.0\.0\.1|localhost):(9499|9599)$/);
const endpoint = `http://${host}/v1/projects/demo-production/locations/southamerica-west1/services/lavanderia-el-cobre:executeGraphql`;

const mutation = await readFile("dataconnect/produccion/mutations.gql", "utf8");
const commandQueries = await readFile("dataconnect/example/queries.gql", "utf8");
const prodQueries = await readFile("dataconnect/example/produccion-queries.gql", "utf8");
const reportQueries = await readFile("dataconnect/example/reportes-queries.gql", "utf8");

async function execute(query, operationName, variables = {}, user = undefined) {
  const impersonate = user === null
    ? { unauthenticated: true }
    : user
      ? { authClaims: { sub: user, firebase: { sign_in_provider: "password" } } }
      : undefined;
  const t0 = performance.now();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, operationName, variables, extensions: { impersonate } }),
  });
  const body = await res.json();
  const ms = performance.now() - t0;
  if (!res.ok || body.errors?.length || !body.data) {
    throw new Error(`${operationName} falló: ${JSON.stringify(body)}`);
  }
  return { data: body.data, ms };
}

function stats(muestras) {
  const ordenadas = [...muestras].sort((a, b) => a - b);
  const promedio = ordenadas.reduce((a, b) => a + b, 0) / ordenadas.length;
  const p50 = ordenadas[Math.floor(ordenadas.length * 0.5)];
  const p95 = ordenadas[Math.min(ordenadas.length - 1, Math.floor(ordenadas.length * 0.95))];
  const max = ordenadas[ordenadas.length - 1];
  return { promedio, p50, p95, max };
}

await execute(await readFile("dataconnect/seed_data.gql", "utf8"), "SeedProduccion");

const TOTAL_COMANDAS = 500;
const CONCURRENCIA = 10;
const clienteId = "00000000-0000-4000-8000-000000000010";
const tipoPrendaId = "00000000-0000-4000-8000-000000000011";
const tipoServicioId = "00000000-0000-4000-8000-000000000012";

const tiemposCreacion = [];
const inicioCarga = performance.now();

for (let base = 0; base < TOTAL_COMANDAS; base += CONCURRENCIA) {
  const lote = [];
  for (let i = base; i < Math.min(base + CONCURRENCIA, TOTAL_COMANDAS); i++) {
    const sufijo = `A${String(i).padStart(3, "0")}`;
    const cantidad = (i % 5) + 1;
    const subtotal = cantidad * 1500;
    lote.push(
      execute(
        mutation,
        "CrearComandaConFlujo",
        {
          id: randomUUID(),
          numeroComanda: `ELCOBRE-${sufijo}`,
          clienteId,
          empresa: i % 2 === 0 ? "Hotel Cobre Norte" : null,
          detalles: [{ tipoPrendaId, tipoServicioId, cantidad, precioUnitario: 1500, subtotal }],
        },
        "test-recepcion",
      ).then((r) => tiemposCreacion.push(r.ms)),
    );
  }
  await Promise.all(lote);
}

const totalCargaMs = performance.now() - inicioCarga;
const sCreacion = stats(tiemposCreacion);
console.log(
  `OK ${TOTAL_COMANDAS} comandas creadas atómicamente (2.500 etapas) en ${(totalCargaMs / 1000).toFixed(2)} s ` +
  `[p50=${sCreacion.p50.toFixed(1)} ms, p95=${sCreacion.p95.toFixed(1)} ms, max=${sCreacion.max.toFixed(1)} ms]`,
);
assert.equal(tiemposCreacion.length, TOTAL_COMANDAS);
assert.ok(sCreacion.p95 < 2000, `p95 creación superó 2000 ms: ${sCreacion.p95.toFixed(1)} ms`);

// La verificación de número disponible debe seguir rechazando duplicados aunque
// cambie la capitalización, también con la tabla cargada.
for (const repetido of ["ELCOBRE-A001", "elcobre-a001"]) {
  await assert.rejects(
    execute(mutation, "CrearComandaConFlujo", {
      id: randomUUID(), numeroComanda: repetido, clienteId,
      detalles: [{ tipoPrendaId, tipoServicioId, cantidad: 1, precioUnitario: 1500, subtotal: 1500 }],
    }, "test-recepcion"),
    /ya existe/,
    `Se aceptó el número duplicado ${repetido}`,
  );
}
console.log("OK número de comanda duplicado rechazado (mayúsculas y minúsculas) con 500 comandas cargadas");

const ahora = new Date();
const desde = new Date(ahora.getTime() - 24 * 3600 * 1000).toISOString();
const hasta = new Date(ahora.getTime() + 24 * 3600 * 1000).toISOString();

const pruebas = [
  {
    nombre: "GetComandasPaginadas (página 1, 20 de 500+)",
    op: () => execute(commandQueries, "GetComandasPaginadas", { limit: 20, offset: 0 }, "test-admin"),
    validar: (d) => assert.ok(d.comandas.length === 20 && (d.total[0]?._count ?? 0) >= TOTAL_COMANDAS),
  },
  {
    nombre: "GetComandasPaginadas (filtro texto + estado)",
    op: () => execute(commandQueries, "GetComandasPaginadas", { limit: 20, offset: 0, cliente: "ELCOBRE-A4", estados: ["PENDIENTE"] }, "test-admin"),
    validar: (d) => assert.ok(d.comandas.length > 0),
  },
  {
    nombre: "GetPanelProduccion (500 activas)",
    op: () => execute(prodQueries, "GetPanelProduccion", { limit: 50, offset: 0 }, "test-admin"),
    validar: (d) => assert.ok((d.pendientes[0]?._count ?? 0) >= TOTAL_COMANDAS),
  },
  {
    nombre: "GetSeguimientoProduccion (página 1)",
    op: () => execute(prodQueries, "GetSeguimientoProduccion", { limit: 50, offset: 0, buscar: "" }, "test-operario"),
    validar: (d) => assert.ok(d.comandas.length === 50 && (d.total[0]?._count ?? 0) >= TOTAL_COMANDAS),
  },
  {
    nombre: "GetReporteCuentas (500 comandas)",
    op: () => execute(reportQueries, "GetReporteCuentas", { desde, hasta, limit: 500, offset: 0 }, "test-admin"),
    validar: (d) => assert.ok(d.cuentas.length > 0),
  },
  {
    nombre: "GetReporteServicios (500 comandas)",
    op: () => execute(reportQueries, "GetReporteServicios", { desde, hasta, limit: 500, offset: 0 }, "test-admin"),
    validar: (d) => assert.ok(d.servicios.length > 0),
  },
];

for (const prueba of pruebas) {
  const tiempos = [];
  for (let r = 0; r < 5; r++) {
    const res = await prueba.op();
    prueba.validar(res.data);
    tiempos.push(res.ms);
  }
  const s = stats(tiempos);
  console.log(
    `OK ${prueba.nombre}: p50=${s.p50.toFixed(1)} ms, p95=${s.p95.toFixed(1)} ms, max=${s.max.toFixed(1)} ms`,
  );
  assert.ok(s.p95 < 2000, `${prueba.nombre} superó 2000 ms (p95=${s.p95.toFixed(1)} ms)`);
}

console.log("Prueba de carga (500 comandas/mes) aprobada sin degradación.");
