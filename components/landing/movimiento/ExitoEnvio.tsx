"use client";

import { motion, useReducedMotion } from "framer-motion";
import { EASE_IN_OUT, EASE_EXPO } from "./curvas";

// Ángulos y distancias fijos: el estallido es igual en cada render (sin Math.random en el render).
const PARTICULAS = Array.from({ length: 14 }, (_, i) => {
  const angulo = (i / 14) * Math.PI * 2 + (i % 2 ? 0.18 : -0.12);
  const distancia = 70 + (i % 3) * 22;
  return {
    x: Math.cos(angulo) * distancia,
    y: Math.sin(angulo) * distancia,
    tamano: i % 3 === 0 ? 10 : 7,
    color: ["#f97316", "#db541a", "#fbbf24", "#fdba74"][i % 4],
    retraso: 0.38 + (i % 4) * 0.025,
  };
});

/**
 * Celebración del envío del formulario: el círculo se dibuja, el check se
 * traza justo antes de que termine (causa → efecto) y un estallido de
 * partículas de cobre sale del centro cuando el check aterriza.
 */
export default function ExitoEnvio() {
  const reducir = useReducedMotion();
  return (
    <div className="relative grid h-24 w-24 place-items-center">
      {!reducir && PARTICULAS.map((p, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="absolute left-1/2 top-1/2 rounded-full"
          style={{ width: p.tamano, height: p.tamano, marginLeft: -p.tamano / 2, marginTop: -p.tamano / 2, background: p.color }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.2, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 0.9, delay: p.retraso, ease: EASE_EXPO, times: [0, 0.4, 1] }}
        />
      ))}
      <motion.div
        aria-hidden
        className="absolute inset-0 rounded-full bg-emerald-500/15"
        initial={reducir ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5, duration: 0.7 }}
      />
      <svg viewBox="0 0 52 52" className="relative h-16 w-16 text-emerald-500" aria-hidden>
        <motion.circle
          cx="26" cy="26" r="23" fill="none" stroke="currentColor" strokeWidth="3"
          initial={{ pathLength: reducir ? 1 : 0, rotate: -90 }}
          animate={{ pathLength: 1 }}
          style={{ originX: "50%", originY: "50%" }}
          transition={{ duration: 0.5, ease: EASE_IN_OUT }}
        />
        <motion.path
          d="M15 27 l7.5 7.5 L37 19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: reducir ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, delay: reducir ? 0 : 0.4, ease: EASE_EXPO }}
        />
      </svg>
    </div>
  );
}
