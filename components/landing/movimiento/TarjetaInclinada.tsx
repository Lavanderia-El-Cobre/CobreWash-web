"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/**
 * Tarjeta con profundidad: se inclina en 3D siguiendo al cursor y un brillo
 * cálido recorre su superficie. El giro pasa por un resorte para que tenga
 * inercia en vez de pegarse al puntero; al salir vuelve a reposo con la misma
 * física. Sólo se activa con puntero fino y sin "reducir movimiento".
 */
export default function TarjetaInclinada({
  children,
  className = "",
  intensidad = 7,
}: {
  children: React.ReactNode;
  className?: string;
  intensidad?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reducir = useReducedMotion();
  const [punteroFino, setPunteroFino] = useState(false);
  useEffect(() => {
    const consulta = window.matchMedia("(hover: hover) and (pointer: fine)");
    const actualizar = () => setPunteroFino(consulta.matches);
    actualizar();
    consulta.addEventListener("change", actualizar);
    return () => consulta.removeEventListener("change", actualizar);
  }, []);
  const activa = punteroFino && !reducir;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const resorte = { stiffness: 170, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [intensidad, -intensidad]), resorte);
  const rotateY = useSpring(useTransform(px, [0, 1], [-intensidad, intensidad]), resorte);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const brillo = useMotionTemplate`radial-gradient(520px circle at ${gx} ${gy}, rgba(255, 237, 213, 0.55), rgba(251, 146, 60, 0.08) 35%, transparent 60%)`;
  const opacidadBrillo = useSpring(0, { stiffness: 200, damping: 30 });

  const mover = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activa || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const salir = () => { px.set(0.5); py.set(0.5); opacidadBrillo.set(0); };

  return (
    <motion.div
      ref={ref}
      onPointerMove={mover}
      onPointerEnter={() => activa && opacidadBrillo.set(1)}
      onPointerLeave={salir}
      style={activa ? { rotateX, rotateY, transformPerspective: 1000 } : undefined}
      className={`relative ${className}`}
    >
      {children}
      {activa && (
        <motion.div
          aria-hidden
          style={{ background: brillo, opacity: opacidadBrillo }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] mix-blend-soft-light"
        />
      )}
    </motion.div>
  );
}
