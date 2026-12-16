"use client";
import { useEffect, useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "framer-motion";
import { Calcetin, Polera } from "./Prendas";

/**
 * Ojo de buey de lavadora en miniatura: el tambor gira con la ropa adentro.
 * Cada cambio de `pulso` le da un empujón (p. ej. al escribir) y `rapido`
 * lo deja centrifugando.
 */
export default function TamborMini({ pulso = 0, rapido = false, className = "" }: { pulso?: number; rapido?: boolean; className?: string }) {
  const reducir = useReducedMotion();
  const giro = useMotionValue(0);
  const impulso = useRef(0);
  const inicial = useRef(pulso);

  useEffect(() => {
    if (pulso !== inicial.current) impulso.current = Math.min(impulso.current + 260, 1100);
  }, [pulso]);

  useAnimationFrame((_, delta) => {
    if (reducir) return;
    const s = Math.min(delta, 64) / 1000;
    impulso.current *= Math.pow(0.12, s);
    giro.set((giro.get() + ((rapido ? 900 : 70) + impulso.current) * s) % 360);
  });

  return (
    <span aria-hidden className={`relative block aspect-square rounded-full bg-gradient-to-br from-stone-200 via-white to-stone-300 p-[12%] shadow-[0_6px_14px_-4px_rgba(0,0,0,0.18),inset_0_2px_3px_rgba(255,255,255,0.9)] ${className}`}>
      <span className="relative block h-full w-full overflow-hidden rounded-full bg-gradient-to-b from-sky-50 via-sky-100 to-sky-200 shadow-[inset_0_3px_8px_rgba(12,74,110,0.35)]">
        <span className="p404-agua absolute -left-full bottom-0 h-[44%] w-[300%]">
          <svg viewBox="0 0 300 40" preserveAspectRatio="none" className="h-full w-full">
            <path d="M0 10 Q 12.5 2 25 10 T 50 10 T 75 10 T 100 10 T 125 10 T 150 10 T 175 10 T 200 10 T 225 10 T 250 10 T 275 10 T 300 10 V40 H0Z" fill="rgba(56,189,248,0.45)" />
          </svg>
        </span>
        <motion.span style={{ rotate: giro }} className="absolute inset-[4%] rounded-full">
          <Calcetin className="absolute left-[14%] top-[12%] w-[36%] -rotate-12 text-copper-500" />
          <Polera className="absolute bottom-[10%] right-[8%] w-[46%] rotate-12 text-brand-500" />
        </motion.span>
        <span className="absolute inset-0 rounded-full [background-image:radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.8),transparent_40%)]" />
      </span>
    </span>
  );
}
