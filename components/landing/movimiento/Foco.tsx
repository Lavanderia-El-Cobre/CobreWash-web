"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Superficie con un foco de luz cálida que sigue al cursor. El gradiente vive
 * en una capa propia: mover el foco no recalcula estilos del contenido.
 */
export default function Foco({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reducir = useReducedMotion();
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const opacidad = useSpring(0, { stiffness: 180, damping: 26 });
  const fondo = useMotionTemplate`radial-gradient(380px circle at ${x}px ${y}px, rgba(251, 146, 60, 0.14), transparent 70%)`;

  return (
    <div
      className={`relative ${className}`}
      onPointerMove={(e) => {
        if (reducir || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerEnter={(e) => { if (!reducir && e.pointerType === "mouse") opacidad.set(1); }}
      onPointerLeave={() => opacidad.set(0)}
    >
      <motion.div aria-hidden style={{ background: fondo, opacity: opacidad }} className="pointer-events-none absolute inset-0 rounded-[inherit]" />
      {children}
    </div>
  );
}
