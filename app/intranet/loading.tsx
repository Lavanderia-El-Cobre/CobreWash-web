import { PaginaHueso } from "@/components/intranet/Skeleton";

/**
 * Mientras Next descarga el código de una sección de la intranet, se muestra
 * su forma (encabezado, indicadores y tabla) en vez de una pantalla vacía.
 */
export default function CargandoIntranet() {
  return <PaginaHueso indicadores={4} />;
}
