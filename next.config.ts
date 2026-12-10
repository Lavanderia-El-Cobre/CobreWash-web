import type { NextConfig } from "next";

/**
 * Política de seguridad de contenidos (CSP) aplicada a todas las rutas.
 *
 * `subscribe()` de Data Connect abre un WebSocket (`wss://`) para las consultas
 * en tiempo real; `https://*.googleapis.com` no lo cubre en `connect-src`.
 */
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://*.googleusercontent.com;
  font-src 'self' data:;
  connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com wss://firebasedataconnect.googleapis.com;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
`.replace(/\s{2,}/g, " ").trim();

/**
 * Configuración de Next.js con cabeceras globales de endurecimiento HTTP.
 * `camera=(self)` permanece habilitada para el escaneo de códigos QR y la captura fotográfica.
 */
const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      // unzipper (vía ExcelJS) requiere el SDK de S3 solo para leer ZIP remotos; ver lib/sin-aws-s3.ts.
      "@aws-sdk/client-s3": "./lib/sin-aws-s3.ts",
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      { key: "Content-Security-Policy", value: cspHeader },
    ] }];
  },
};

export default nextConfig;
