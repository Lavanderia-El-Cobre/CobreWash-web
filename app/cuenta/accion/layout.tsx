import type { Metadata } from "next";

/**
 * Metadatos de la página de acciones de correo (`/cuenta/accion`).
 * El enlace trae un código de un solo uso en la URL: no se indexa y no se
 * envía como `Referer` a otros sitios.
 */
export const metadata: Metadata = {
  title: "Tu cuenta | Lavandería El Cobre",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Layout de la página de acciones de correo; hereda el pie de página de `/cuenta`. */
export default function AccionCuentaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
