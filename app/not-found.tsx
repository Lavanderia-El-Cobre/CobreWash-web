import type { Metadata } from "next";
import Pagina404 from "@/components/error404/Pagina404";

export const metadata: Metadata = {
  title: "Página no encontrada | Lavandería El Cobre",
  description: "La página que buscas no existe o cambió de lugar.",
};

/** 404 global: cualquier ruta inexistente o llamada a `notFound()`. */
export default function NotFound() {
  return <Pagina404 />;
}
