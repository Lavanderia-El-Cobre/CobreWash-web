"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useAnimate, useAnimationFrame, useMotionValue, useReducedMotion, type MotionValue } from "framer-motion";

/**
 * Logo animado de Lavandería El Cobre: el zorrito al centro y los tres arcos
 * de color girando a su alrededor como el tambor de una lavadora.
 *
 * Las capas salen del propio logo (`public/images/marca/logo-*.webp`), así que
 * la forma y los colores son exactamente los de la marca. Cada arco gira en
 * torno al centro de su circunferencia (ajustado sobre sus píxeles) para que
 * no cabecee al rotar.
 */

const ARCOS = [
  { capa: "azul", origen: "47.7% 53.1%", velocidad: 34, entrada: -160 },
  { capa: "amarillo", origen: "46.9% 56.5%", velocidad: 52, entrada: -230 },
  { capa: "verde", origen: "48.9% 54.1%", velocidad: 74, entrada: -300 },
] as const;

export type EstadoZorrito = "normal" | "error" | "exito";

export default function Zorrito({
  tamano = 120,
  className = "",
  girar = true,
  cargando = false,
  pulso = 0,
  estado = "normal",
  entrada = true,
  retrasoEntrada = 0,
  prioridad = false,
  etiqueta,
  aceleracion,
  sinZorro = false,
  senal,
}: {
  /** Ancho en px (solo para `sizes` de las imágenes; el ancho real lo da `className`). */
  tamano?: number;
  className?: string;
  /** Giro continuo y lento de los arcos. */
  girar?: boolean;
  /** Centrifugado sostenido: sirve como indicador de carga. */
  cargando?: boolean;
  /** Cada cambio de este número da un impulso de centrifugado. */
  pulso?: number;
  /** "error" sacude al zorro; "exito" lo hace saltar. */
  estado?: EstadoZorrito;
  entrada?: boolean;
  retrasoEntrada?: number;
  prioridad?: boolean;
  /** Texto alternativo; sin él el logo es decorativo. */
  etiqueta?: string;
  /** Multiplicador extra en vivo (p. ej. según la velocidad del scroll). */
  aceleracion?: MotionValue<number>;
  /** Solo los arcos, sin el zorro (para fondos). */
  sinZorro?: boolean;
  /** Cambiarla repite la reacción de `estado` (otro error, otro éxito). */
  senal?: string | number;
}) {
  const reducir = useReducedMotion();
  const giros = [useMotionValue(0), useMotionValue(0), useMotionValue(0)];
  const impulso = useRef(0);
  const velocidadActual = useRef(0);
  const [zorro, animarZorro] = useAnimate();
  const primerPulso = useRef(pulso);

  useEffect(() => {
    if (pulso === primerPulso.current) return;
    impulso.current = Math.min(impulso.current + 6, 14);
  }, [pulso]);

  useEffect(() => {
    if (reducir || !zorro.current) return;
    if (estado === "error") {
      void animarZorro(zorro.current, { x: [0, -7, 7, -5, 5, -2, 0], rotate: [0, -4, 4, -3, 3, 0] }, { duration: 0.45, ease: "easeOut" });
    } else if (estado === "exito") {
      void animarZorro(zorro.current, { y: [0, -16, 0, -6, 0], scale: [1, 1.08, 0.96, 1.02, 1] }, { duration: 0.7, ease: "easeOut" });
      impulso.current = 10;
    }
  }, [estado, senal, reducir, animarZorro, zorro]);

  useAnimationFrame((_, delta) => {
    if (reducir) return;
    const s = Math.min(delta, 64) / 1000;
    // Multiplicador objetivo: quieto, giro suave o centrifugado; se acerca con inercia.
    const objetivo = (cargando ? 9 : girar ? 1 : 0) + impulso.current + (aceleracion?.get() ?? 0);
    velocidadActual.current += (objetivo - velocidadActual.current) * Math.min(1, s * (objetivo > velocidadActual.current ? 6 : 2.2));
    impulso.current *= Math.pow(0.3, s);
    ARCOS.forEach((arco, i) => {
      giros[i].set((giros[i].get() + arco.velocidad * velocidadActual.current * s) % 360);
    });
  });

  const sizes = `${tamano}px`;
  return (
    <span
      role={etiqueta ? "img" : undefined}
      aria-label={etiqueta}
      aria-hidden={etiqueta ? undefined : true}
      className={`relative inline-block aspect-[553/544] ${className}`}
    >
      {ARCOS.map((arco, i) => (
        <motion.span
          key={arco.capa}
          className="absolute inset-0"
          style={{ rotate: giros[i], transformOrigin: arco.origen }}
        >
          <motion.span
            className="absolute inset-0"
            style={{ transformOrigin: arco.origen }}
            initial={entrada ? (reducir ? { opacity: 0 } : { opacity: 0, rotate: arco.entrada, scale: 0.55 }) : false}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            transition={reducir
              ? { duration: 0.3, delay: retrasoEntrada }
              : { duration: 1.1, delay: retrasoEntrada + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image src={`/images/marca/logo-${arco.capa}.webp`} alt="" fill sizes={sizes} priority={prioridad} className="select-none object-contain" draggable={false} />
          </motion.span>
        </motion.span>
      ))}
      {!sinZorro && <motion.span
        className="absolute inset-0"
        initial={entrada ? (reducir ? { opacity: 0 } : { opacity: 0, scale: 0.3, rotate: -25 }) : false}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={reducir
          ? { duration: 0.3, delay: retrasoEntrada }
          : { type: "spring", stiffness: 260, damping: 13, delay: retrasoEntrada + 0.45 }}
      >
        <span ref={zorro} className="absolute inset-0 block" style={{ transformOrigin: "51.5% 66%" }}>
          <span className="zorrito-respirar absolute inset-0 block" style={{ transformOrigin: "51.5% 76%" }}>
            <Image src="/images/marca/logo-zorro.webp" alt="" fill sizes={sizes} priority={prioridad} className="select-none object-contain" draggable={false} />
          </span>
        </span>
      </motion.span>}
    </span>
  );
}
