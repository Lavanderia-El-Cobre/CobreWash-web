"use client";
import { useEffect, useRef, type ReactNode } from "react";
import {
  motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue,
} from "framer-motion";
import { EASE_IN_OUT } from "./curvas";

/**
 * Cuerda de tendedero con elementos colgados (prendas, letras…).
 *
 * - Al entrar en pantalla la cuerda se dibuja y cada elemento cae y queda
 *   colgado con un rebote, de izquierda a derecha.
 * - El movimiento del cursor hace de viento: cada elemento responde con su
 *   propio resorte, así no se mueven al unísono y se ve como tela.
 * - En reposo se mecen apenas, cada uno con otra fase.
 */
export default function Tendedero({
  elementos,
  comba = 28,
  className = "",
  retraso = 0,
  margenX = 6,
  ganchos = true,
}: {
  elementos: ReactNode[];
  /** Cuánto cuelga la cuerda al centro, en px. */
  comba?: number;
  className?: string;
  retraso?: number;
  /** Margen lateral (en % del ancho) antes del primer y después del último elemento. */
  margenX?: number;
  /** Dibuja perritos de ropa sobre cada elemento. */
  ganchos?: boolean;
}) {
  const reducir = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const viento = useMotionValue(0);

  useEffect(() => {
    if (reducir) return;
    let ultimo: { x: number; t: number } | null = null;
    let calma: ReturnType<typeof setTimeout> | undefined;
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const ahora = performance.now();
      if (ultimo) {
        const dt = Math.max(ahora - ultimo.t, 8);
        const vx = (e.clientX - ultimo.x) / dt; // px por ms
        viento.set(Math.max(-1, Math.min(1, vx / 2.2)));
      }
      ultimo = { x: e.clientX, t: ahora };
      clearTimeout(calma);
      calma = setTimeout(() => viento.set(0), 90);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => { window.removeEventListener("pointermove", mover); clearTimeout(calma); };
  }, [reducir, viento]);

  const n = elementos.length;
  const posicion = (i: number) => (n === 1 ? 0.5 : margenX / 100 + (i / (n - 1)) * (1 - (2 * margenX) / 100));

  return (
    <div ref={ref} aria-hidden className={`relative ${className}`}>
      <svg className="absolute inset-x-0 top-0 w-full overflow-visible" style={{ height: comba + 4 }} viewBox={`0 0 1000 ${comba + 4}`} preserveAspectRatio="none">
        <motion.path
          d={`M0 2 Q500 ${2 * comba + 2} 1000 2`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reducir ? 1 : 0, opacity: reducir ? 0 : 1 }}
          animate={visible ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: reducir ? 0.3 : 0.9, delay: retraso, ease: EASE_IN_OUT }}
        />
      </svg>
      {elementos.map((elemento, i) => {
        const t = posicion(i);
        return (
          <Colgado
            key={i}
            indice={i}
            viento={viento}
            visible={visible}
            retraso={retraso + 0.45 + i * 0.07}
            ganchos={ganchos}
            style={{ left: `${t * 100}%`, top: 4 * comba * t * (1 - t) + 1 }}
          >
            {elemento}
          </Colgado>
        );
      })}
    </div>
  );
}

function Colgado({ children, indice, viento, visible, retraso, ganchos, style }: {
  children: ReactNode;
  indice: number;
  viento: MotionValue<number>;
  visible: boolean;
  retraso: number;
  ganchos: boolean;
  style: React.CSSProperties;
}) {
  const reducir = useReducedMotion();
  // Resortes distintos por elemento: unos reaccionan antes, otros oscilan más.
  const resorte = useSpring(viento, { stiffness: 70 + (indice % 4) * 22, damping: 5 + (indice % 3) * 2, mass: 0.8 + (indice % 2) * 0.4 });
  const rotate = useTransform(resorte, (v) => v * -28);
  return (
    <div className="absolute -translate-x-1/2" style={style}>
      <motion.div
        initial={reducir ? { opacity: 0 } : { opacity: 0, y: -46, rotate: indice % 2 ? 14 : -14 }}
        animate={visible ? { opacity: 1, y: 0, rotate: 0 } : undefined}
        transition={reducir
          ? { duration: 0.3, delay: retraso }
          : { type: "spring", stiffness: 300, damping: 11, mass: 0.7, delay: retraso }}
        style={{ transformOrigin: "50% 0%" }}
      >
        <motion.div style={{ rotate, transformOrigin: "50% 0%" }}>
          <div className="tendedero-mecer" style={{ animationDelay: `${-indice * 0.73}s`, animationDuration: `${3.2 + (indice % 3) * 0.6}s` }}>
            <div className="relative">
              {ganchos && (
                <span className="absolute -top-1.5 left-1/2 z-10 flex w-[62%] -translate-x-1/2 justify-between">
                  <span className="h-3 w-1.5 rounded-[2px] bg-amber-700/80 shadow-sm" />
                  <span className="h-3 w-1.5 rounded-[2px] bg-amber-700/80 shadow-sm" />
                </span>
              )}
              {children}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
