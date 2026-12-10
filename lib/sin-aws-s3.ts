/**
 * Sustituto de `@aws-sdk/client-s3` para el bundle de Next.js.
 *
 * unzipper ≥ 0.12 (dependencia de ExcelJS, actualizada por el aviso Zip Slip
 * GHSA-2756-j7rr-9464) hace `require("@aws-sdk/client-s3")` dentro de
 * `Open.s3_v3`, que solo sirve para leer ZIP alojados en S3. ExcelJS nunca lo
 * llama, pero Turbopack necesita resolver el módulo para compilar. Este alias
 * evita instalar el SDK de AWS y falla de forma explícita si alguien lo usara.
 */
function noDisponible(): never {
  throw new Error("@aws-sdk/client-s3 no está disponible en CobreWash.");
}

export class GetObjectCommand {
  constructor() { noDisponible(); }
}

export class HeadObjectCommand {
  constructor() { noDisponible(); }
}
