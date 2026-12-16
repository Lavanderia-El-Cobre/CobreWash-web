"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import Zorrito from "@/components/marca/Zorrito";
import Tendedero from "@/components/landing/movimiento/Tendedero";
import { Calcetin } from "@/components/landing/movimiento/Prendas";

/** Paño colgado con una letra; los colores salen de los arcos y el zorro del logo. */
function Pano({ letra, fondo, tinta = "text-white", indice }: { letra: string; fondo: string; tinta?: string; indice: number }) {
  const reducir = useReducedMotion();
  return (
    <motion.div
      whileHover={reducir ? undefined : { rotate: [0, indice % 2 ? 14 : -14, indice % 2 ? -8 : 8, 3, 0], transition: { duration: 0.8 } }}
      style={{ transformOrigin: "50% 0%" }}
      className={`relative grid aspect-[4/5] w-[clamp(2.3rem,9.5vw,6.5rem)] cursor-default place-items-center rounded-b-[0.9rem] rounded-t-sm shadow-[0_14px_24px_-14px_rgba(68,64,60,0.55)] ${fondo}`}
    >
      {/* Textura de tela: costura superior y trama */}
      <span aria-hidden className="absolute inset-x-0 top-[9%] border-t border-dashed border-white/45" />
      <span aria-hidden className="absolute inset-0 rounded-[inherit] opacity-30 [background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.18)_0_2px,transparent_2px_7px)]" />
      <span aria-hidden className="absolute inset-y-0 right-0 w-1/3 rounded-br-[0.9rem] bg-gradient-to-l from-black/10 to-transparent" />
      <span className={`relative font-display text-[clamp(1.35rem,6vw,4.2rem)] font-black leading-none ${tinta} drop-shadow-[0_2px_0_rgba(0,0,0,0.12)]`}>{letra}</span>
    </motion.div>
  );
}

const PANOS = [
  { letra: "E", fondo: "bg-[#e8702c]" },
  { letra: "L", fondo: "bg-[#5aaee0]" },
  { letra: "C", fondo: "bg-[#f7d154]", tinta: "text-stone-900" },
  { letra: "O", fondo: "bg-[#7cc242]" },
  { letra: "B", fondo: "bg-[#db541a]" },
  { letra: "R", fondo: "bg-stone-800" },
  { letra: "E", fondo: "bg-[#5aaee0]" },
];

/**
 * Cierre del sitio: el nombre de la marca colgado en un tendedero que se mece
 * con el cursor, y el zorrito del logo para volver arriba (centrifuga al
 * tocarlo).
 */
export default function FooterEscena() {
  const reducir = useReducedMotion();
  const [pulso, setPulso] = useState(0);
  const elementos = [
    ...PANOS.slice(0, 2).map((p, i) => <Pano key={`p${i}`} indice={i} {...p} />),
    <div key="calcetin" className="pt-1"><Calcetin className="w-[clamp(1.2rem,4vw,2.6rem)] text-[#e8702c] drop-shadow-sm" /></div>,
    ...PANOS.slice(2).map((p, i) => <Pano key={`p${i + 2}`} indice={i + 2} {...p} />),
  ];
  return (
    <div className="relative mt-12 select-none">
      <Tendedero
        comba={34}
        margenX={5}
        elementos={elementos}
        className="h-[clamp(6.5rem,19vw,12rem)] text-stone-300"
      />
      <div className="relative z-10 -mt-2 flex justify-center pb-2">
        <motion.button
          type="button"
          onClick={() => {
            setPulso((n) => n + 1);
            window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });
          }}
          whileHover={reducir ? undefined : { y: -3 }}
          whileTap={reducir ? undefined : { scale: 0.96 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
          className="group flex items-center gap-3 rounded-full border border-stone-200 bg-white/80 py-1.5 pl-1.5 pr-5 text-xs font-bold text-stone-600 shadow-sm backdrop-blur transition-colors hover:border-brand-300 hover:text-brand-700"
        >
          <Zorrito tamano={44} className="w-11" pulso={pulso} entrada={false} />
          <span>Volver arriba</span>
          <ArrowUp className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1" />
        </motion.button>
      </div>
    </div>
  );
}
