"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { EASE_EXPO, VIEWPORT_UNA_VEZ, retrasoOrganico } from "./curvas";

type Efecto = "subir" | "desenfoque" | "escala" | "izquierda" | "derecha";

const DESDE: Record<Efecto, Record<string, number | string>> = {
  subir: { opacity: 0, y: 32 },
  desenfoque: { opacity: 0, y: 18, filter: "blur(8px)" },
  escala: { opacity: 0, scale: 0.92, y: 12 },
  izquierda: { opacity: 0, x: -48 },
  derecha: { opacity: 0, x: 48 },
};

const HASTA = { opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)" };

/**
 * Aparición al entrar en pantalla, una sola vez por visita.
 * Con "reducir movimiento" sólo queda el fundido.
 */
export function Revelar({
  children,
  efecto = "subir",
  retraso = 0,
  duracion = 0.8,
  className,
}: {
  children: React.ReactNode;
  efecto?: Efecto;
  retraso?: number;
  duracion?: number;
  className?: string;
}) {
  const reducir = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reducir ? { opacity: 0 } : DESDE[efecto]}
      whileInView={reducir ? { opacity: 1 } : HASTA}
      viewport={VIEWPORT_UNA_VEZ}
      transition={{ duration: reducir ? 0.3 : duracion, delay: retraso, ease: EASE_EXPO }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Contenedor de un grupo que entra en ola. Los hijos usan `RevelarItem` y
 * reciben su posición con `indice` para calcular un retraso que se acorta.
 */
export function RevelarGrupo({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "ul" | "dl";
}) {
  const Componente = as === "ul" ? motion.ul : as === "dl" ? motion.dl : motion.div;
  return (
    <Componente className={className} initial="oculto" whileInView="visible" viewport={VIEWPORT_UNA_VEZ}>
      {children}
    </Componente>
  );
}

/** Elemento de un `RevelarGrupo`. */
export function RevelarItem({
  children,
  indice = 0,
  efecto = "subir",
  paso = 0.1,
  base = 0,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  indice?: number;
  efecto?: Efecto;
  paso?: number;
  base?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const reducir = useReducedMotion();
  const variantes: Variants = {
    oculto: reducir ? { opacity: 0 } : DESDE[efecto],
    visible: {
      ...(reducir ? { opacity: 1 } : HASTA),
      transition: { duration: reducir ? 0.3 : 0.75, delay: reducir ? 0 : retrasoOrganico(indice, paso, base), ease: EASE_EXPO },
    },
  };
  const Componente = as === "li" ? motion.li : motion.div;
  return (
    <Componente className={className} variants={variantes}>
      {children}
    </Componente>
  );
}
