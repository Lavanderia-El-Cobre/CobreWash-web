"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

/** Lavadora mini que separa las frases: el tambor gira con un calcetín dentro. */
function LavadoraMini() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="2.5" width="18" height="19" rx="3" />
      <path d="M3 7h18" />
      <circle cx="6.5" cy="4.8" r="0.6" fill="currentColor" />
      <circle cx="9" cy="4.8" r="0.6" fill="currentColor" />
      <circle cx="12" cy="14.2" r="5" />
      <g className="lavadora-mini-tambor">
        <path d="M9.6 13.2c1-.9 2.3-.9 3.2 0s2.1.9 2.6.2" opacity="0.9" />
        <circle cx="10.6" cy="16" r="0.9" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

/** Envuelve `v` en el rango [min, max) para que la banda se repita sin saltos. */
function envolver(min: number, max: number, v: number) {
  const rango = max - min;
  return ((((v - min) % rango) + rango) % rango) + min;
}

/**
 * Cinta de texto en bucle infinito cuya velocidad reacciona al scroll: al
 * bajar rápido acelera y cambia de sentido según la dirección. El contenido se
 * repite cuatro veces y se envuelve en -25 %, así el corte nunca se ve.
 */
function Cinta({ frases, velocidad, className, invertida = false }: { frases: string[]; velocidad: number; className: string; invertida?: boolean }) {
  const reducir = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocidadScroll = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocidadScroll, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(base, (v) => `${envolver(-25, 0, v)}%`);
  const sentido = useRef(invertida ? -1 : 1);

  useAnimationFrame((_, delta) => {
    if (reducir) return;
    let avance = sentido.current * velocidad * (delta / 1000);
    const f = factor.get();
    if (f < 0) sentido.current = invertida ? 1 : -1;
    else if (f > 0) sentido.current = invertida ? -1 : 1;
    avance += sentido.current * Math.abs(avance) * Math.abs(f);
    base.set(base.get() - avance);
  });

  const bloque = (
    <>
      {frases.map((frase) => (
        <span key={frase} className="flex shrink-0 items-center gap-6 pr-6">
          <span>{frase}</span>
          <LavadoraMini />
        </span>
      ))}
    </>
  );

  return (
    <div className={`flex overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div style={{ x }} className="flex shrink-0 will-change-transform">
        {bloque}{bloque}{bloque}{bloque}
      </motion.div>
    </div>
  );
}

/**
 * Dos cintas cruzadas (cobre y carbón) que separan "Nosotros" de "Servicios".
 * Es decorativa: queda oculta para lectores de pantalla.
 */
export default function Marquesina() {
  const frases = ["Lavado industrial", "Secado controlado", "Planchado a vapor", "Retiro y entrega", "Hecho en Calama", "Sanitización certificada"];
  return (
    <section aria-hidden className="relative isolate -my-4 overflow-hidden py-14 sm:py-16">
      <div className="absolute inset-x-[-5%] top-1/2 -translate-y-1/2 rotate-[2.2deg]">
        <Cinta frases={frases} velocidad={2.2} invertida className="bg-stone-900 py-3 font-display text-lg font-extrabold uppercase tracking-wide text-stone-100 sm:text-xl" />
      </div>
      <div className="relative -rotate-[2.2deg] shadow-[0_20px_50px_-20px_rgba(219,84,26,0.55)]">
        <Cinta frases={frases} velocidad={3} className="bg-gradient-to-r from-brand-500 via-copper-500 to-brand-600 py-4 font-display text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl" />
      </div>
    </section>
  );
}
