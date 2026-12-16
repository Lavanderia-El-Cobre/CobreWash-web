"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { EASE_IN_OUT } from "./curvas";

type Direccion = "izquierda" | "derecha" | "abajo";

/** Máscara inicial: la imagen se "descubre" desde el lado indicado. */
const MASCARA: Record<Direccion, string> = {
  izquierda: "inset(0% 100% 0% 0% round 1rem)",
  derecha: "inset(0% 0% 0% 100% round 1rem)",
  abajo: "inset(100% 0% 0% 0% round 1rem)",
};

/**
 * Imagen que se revela con una cortina (`clip-path`) al entrar en pantalla y
 * luego se desplaza más lento que la página (parallax), lo que la hace sentir
 * detrás del contenido. La foto está sobredimensionada para que el
 * desplazamiento nunca muestre bordes.
 */
export default function ImagenParallax({
  src,
  alt,
  sizes,
  direccion = "izquierda",
  className = "",
  marcoClassName = "",
  imagenClassName = "",
  retraso = 0,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  direccion?: Direccion;
  /** Tamaño y posición del bloque (aspect-ratio, márgenes…). */
  className?: string;
  /** Borde, sombra y radio: se revelan junto con la foto. */
  marcoClassName?: string;
  imagenClassName?: string;
  retraso?: number;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reducir = useReducedMotion();
  // El disparador vive en el contenedor sin recorte: un elemento con clip-path
  // completo puede no contar como visible para IntersectionObserver.
  const visible = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reducir ? ["0%", "0%"] : ["-9%", "9%"]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div
        className={`absolute inset-0 overflow-hidden ${marcoClassName}`}
        initial={reducir ? { opacity: 0 } : { clipPath: MASCARA[direccion] }}
        animate={visible ? (reducir ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0% round 1rem)" }) : undefined}
        transition={{ duration: reducir ? 0.4 : 1.15, delay: retraso, ease: EASE_IN_OUT }}
      >
        <motion.div style={{ y }} className="absolute -inset-[10%]">
          <motion.div
            className="relative h-full w-full"
            initial={reducir ? false : { scale: 1.25 }}
            animate={visible ? { scale: 1 } : undefined}
            transition={{ duration: 1.6, delay: retraso, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${imagenClassName}`} />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
