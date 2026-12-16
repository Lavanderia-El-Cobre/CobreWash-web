"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { EASE_EXPO, EASE_IN_OUT, VIEWPORT_UNA_VEZ } from "./curvas";

/**
 * Encabezado de sección de la landing con una coreografía en tres tiempos:
 *
 * 1. El antetítulo entra deslizándose junto a una línea que se dibuja.
 * 2. Cada palabra del título sube desde detrás de una máscara (ola de 70 ms
 *    con giro leve) y la frase resaltada aterriza al final.
 * 3. Un trazo a mano alzada subraya lo resaltado y la barra de marca se
 *    extiende desde el centro (o desde la izquierda).
 *
 * Los lectores de pantalla leen el título completo; las piezas animadas
 * quedan ocultas para ellos.
 */
export default function TituloSeccion({
  antetitulo,
  titulo,
  resaltado,
  descripcion,
  alineacion = "centro",
  saltoAntesResaltado = false,
  className = "",
}: {
  antetitulo: string;
  titulo: string;
  resaltado?: string;
  descripcion?: React.ReactNode;
  alineacion?: "centro" | "izquierda";
  saltoAntesResaltado?: boolean;
  className?: string;
}) {
  const reducir = useReducedMotion();
  const centro = alineacion === "centro";
  const palabras = titulo.split(" ").filter(Boolean);
  const palabrasResaltadas = (resaltado ?? "").split(" ").filter(Boolean);
  const total = palabras.length + palabrasResaltadas.length;

  const palabra: Variants = reducir
    ? { oculto: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.3 } } }
    : {
      oculto: { y: "115%", rotate: 6, opacity: 0 },
      visible: (i: number) => ({
        y: "0%", rotate: 0, opacity: 1,
        transition: { duration: 0.9, delay: 0.15 + i * 0.07, ease: EASE_EXPO },
      }),
    };

  const linea = (desde: "centro" | "izquierda"): Variants => ({
    oculto: { scaleX: 0, originX: desde === "centro" ? 0.5 : 0 },
    visible: { scaleX: 1, transition: { duration: reducir ? 0 : 0.9, delay: reducir ? 0 : 0.25 + total * 0.07, ease: EASE_IN_OUT } },
  });

  const renderPalabra = (texto: string, i: number, conResalte: boolean) => (
    <span key={`${texto}-${i}`} aria-hidden className="relative inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom">
      <motion.span custom={i} variants={palabra} className={`inline-block origin-bottom-left will-change-transform ${conResalte ? "text-brand-600" : ""}`}>
        {texto}
      </motion.span>
    </span>
  );

  return (
    <motion.div
      initial="oculto"
      whileInView="visible"
      viewport={VIEWPORT_UNA_VEZ}
      className={`${centro ? "mx-auto max-w-3xl text-center" : "max-w-xl"} space-y-4 ${className}`}
    >
      <motion.p
        variants={{
          oculto: reducir ? { opacity: 0 } : { opacity: 0, x: centro ? 0 : -16, y: centro ? 8 : 0 },
          visible: { opacity: 1, x: 0, y: 0, transition: { duration: 0.6, ease: EASE_EXPO } },
        }}
        className={`flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-650 ${centro ? "justify-center" : ""}`}
      >
        <motion.span variants={linea("izquierda")} aria-hidden className="h-px w-8 bg-brand-500/70" />
        {antetitulo}
        {centro && <motion.span variants={linea("izquierda")} aria-hidden className="h-px w-8 bg-brand-500/70" style={{ originX: 1 }} />}
      </motion.p>

      <h2 className="text-3xl font-extrabold leading-[1.12] text-stone-900 sm:text-4xl lg:text-[2.6rem]">
        <span className="sr-only">{resaltado ? `${titulo} ${resaltado}` : titulo}</span>
        {palabras.map((texto, i) => (
          <span key={`p-${i}`}>{renderPalabra(texto, i, false)}{i < palabras.length - 1 ? " " : ""}</span>
        ))}
        {palabrasResaltadas.length > 0 && (saltoAntesResaltado ? <br aria-hidden /> : " ")}
        {palabrasResaltadas.length > 0 && (
          <span className="relative inline-block whitespace-nowrap">
            {palabrasResaltadas.map((texto, i) => (
              <span key={`r-${i}`}>{renderPalabra(texto, palabras.length + i, true)}{i < palabrasResaltadas.length - 1 ? " " : ""}</span>
            ))}
            {/* Trazo a mano alzada bajo la frase resaltada. */}
            <svg aria-hidden viewBox="0 0 300 18" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full overflow-visible text-brand-400/80">
              <motion.path
                d="M3 12 C 60 4, 120 4, 170 9 S 260 16, 297 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                variants={{
                  oculto: { pathLength: 0, opacity: 0 },
                  visible: {
                    pathLength: 1, opacity: 1,
                    transition: { duration: reducir ? 0 : 0.8, delay: reducir ? 0 : 0.35 + total * 0.07, ease: EASE_IN_OUT },
                  },
                }}
              />
            </svg>
          </span>
        )}
      </h2>

      <motion.div variants={linea(centro ? "centro" : "izquierda")} aria-hidden className={`h-1 w-20 rounded-full bg-gradient-to-r from-brand-400 via-brand-500 to-copper-600 ${centro ? "mx-auto" : ""}`} />

      {descripcion && (
        <motion.p
          variants={{
            oculto: reducir ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(6px)" },
            visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, delay: reducir ? 0 : 0.3 + total * 0.05, ease: EASE_EXPO } },
          }}
          className={`text-base text-stone-600 sm:text-lg ${centro ? "" : "max-w-xl leading-relaxed"}`}
        >
          {descripcion}
        </motion.p>
      )}
    </motion.div>
  );
}
