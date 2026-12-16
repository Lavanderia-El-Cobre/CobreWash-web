"use client";

import { MotionConfig, motion } from "framer-motion";

/**
 * Next vuelve a montar la plantilla en cada cambio de sección, así todas las
 * páginas de la intranet entran con la misma animación.
 *
 * La intranet se usa decenas de veces al día: la entrada es corta (160 ms),
 * casi sólo opacidad y apenas 6 px de desplazamiento, y nunca bloquea la
 * interacción. `MotionConfig` fija ese mismo ritmo como valor por defecto de
 * cualquier animación sin transición propia dentro de las páginas, y
 * `reducedMotion="user"` quita los desplazamientos cuando el sistema lo pide.
 */
export default function IntranetTemplate({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
