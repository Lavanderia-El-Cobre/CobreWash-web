"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Hilo de cobre fijo en el borde superior que crece con el avance de la
 * página. Pasa por un resorte para que siga al scroll con algo de inercia.
 */
export default function BarraProgreso() {
  const { scrollYProgress } = useScroll();
  const escala = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: escala }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-amber-400 via-brand-500 to-copper-600 shadow-[0_0_12px_rgba(249,115,22,0.6)]"
    />
  );
}
