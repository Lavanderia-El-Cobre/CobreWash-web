"use client";

import { WashingMachine, Wind, Layers } from "lucide-react";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import TituloSeccion from "./movimiento/TituloSeccion";
import ImagenParallax from "./movimiento/ImagenParallax";
import { RevelarGrupo, RevelarItem } from "./movimiento/Revelar";

type Maquina = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  icon: typeof WashingMachine;
  details: { label: string; text: string }[];
  color: string;
};

/**
 * Una fila de maquinaria. La foto se descubre con una cortina desde su lado
 * y queda en parallax; un número gigante en contorno se desplaza en sentido
 * contrario detrás del texto, que entra en ola desde el lado opuesto.
 */
function FilaMaquina({ item, index }: { item: Maquina; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducir = useReducedMotion();
  const isEven = index % 2 === 0;
  const IconComponent = item.icon;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yNumero = useTransform(scrollYProgress, [0, 1], reducir ? [0, 0] : [120, -120]);
  const rotarIcono = useTransform(scrollYProgress, [0, 1], reducir ? [0, 0] : [-90, 90]);
  const lado = isEven ? "derecha" : "izquierda";

  return (
    <div ref={ref} className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
      <div className={`lg:col-span-6 ${isEven ? "lg:order-1" : "lg:order-2"}`}>
        <div className="group relative">
          <div aria-hidden className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-brand-400 to-amber-500 opacity-15 blur-xl transition-opacity duration-500 group-hover:opacity-30" />
          <ImagenParallax
            src={item.image}
            alt={item.title}
            sizes="(max-width: 768px) 100vw, 50vw"
            direccion={isEven ? "izquierda" : "derecha"}
            className="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3]"
            marcoClassName="rounded-2xl border-4 border-stone-100 shadow-xl"
            imagenClassName="transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-105"
          />
          <motion.div
            initial={reducir ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -20 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", bounce: 0.45, duration: 0.8, delay: 0.75 }}
            className={`absolute -bottom-5 ${isEven ? "-right-3 sm:-right-5" : "-left-3 sm:-left-5"} grid h-16 w-16 place-items-center rounded-2xl bg-gradient-brand text-white shadow-[0_14px_30px_-10px_rgba(219,84,26,0.7)]`}
          >
            <motion.span style={{ rotate: rotarIcono }} className="grid place-items-center">
              <IconComponent className="h-7 w-7" />
            </motion.span>
          </motion.div>
        </div>
      </div>

      <div className={`relative lg:col-span-6 ${isEven ? "lg:order-2" : "lg:order-1"}`}>
        <motion.span
          aria-hidden
          style={{ y: yNumero, WebkitTextStroke: "2px rgba(234, 88, 12, 0.14)" }}
          className={`pointer-events-none absolute -top-16 select-none font-display text-[9rem] font-extrabold leading-none text-transparent sm:text-[12rem] ${isEven ? "right-0" : "left-0 lg:left-auto lg:right-0"}`}
        >
          0{index + 1}
        </motion.span>
        <RevelarGrupo className="relative space-y-6">
          <RevelarItem efecto={lado} indice={0}>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
                <IconComponent className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                {item.tagline}
              </span>
            </div>
          </RevelarItem>

          <RevelarItem efecto={lado} indice={1}>
            <h3 className="text-2xl font-extrabold leading-tight text-stone-900 sm:text-4xl">
              {item.title}
            </h3>
          </RevelarItem>
          <RevelarItem efecto="desenfoque" indice={2}>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              {item.description}
            </p>
          </RevelarItem>

          <div className="grid grid-cols-1 gap-4 border-t border-stone-100 pt-4 sm:grid-cols-2">
            {item.details.map((detail, dIndex) => (
              <RevelarItem key={dIndex} efecto="subir" indice={3 + dIndex}>
                <div className="group/detalle space-y-1 rounded-xl p-2 -m-2 transition-colors duration-300 hover:bg-brand-50/70">
                  <div className="flex items-center gap-2">
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", bounce: 0.6, delay: 0.6 + dIndex * 0.1 }}
                      className="h-1.5 w-1.5 rounded-full bg-brand-500 transition-transform duration-300 group-hover/detalle:scale-150"
                    />
                    <h4 className="text-xs font-bold text-stone-850 sm:text-sm">
                      {detail.label}
                    </h4>
                  </div>
                  <p className="pl-3.5 text-xs leading-relaxed text-stone-500">
                    {detail.text}
                  </p>
                </div>
              </RevelarItem>
            ))}
          </div>
        </RevelarGrupo>
      </div>
    </div>
  );
}

/**
 * Sección de equipamiento industrial (`#maquinaria`) de la landing.
 * Alterna la posición imagen/texto por fila; cada fila se coreografía en `FilaMaquina`.
 */
export default function Machinery() {
  const machineryItems: Maquina[] = [
    {
      id: "washers",
      title: "Lavadoras Industriales",
      tagline: "Higiene y dosificación automatizada",
      description: "Equipos industriales de alta tecnología con control avanzado de ciclos. Regulan de forma exacta la temperatura, la velocidad de rotación y la dosificación de insumos, eliminando grasa y suciedad extrema sin comprometer la resistencia del tejido.",
      image: "/images/machinery/machinery-1.webp",
      icon: WashingMachine,
      details: [
        { label: "Dosificación Inteligente", text: "Regulación automática de detergente por peso." },
        { label: "Desinfección Térmica", text: "Ciclos de temperatura que aseguran eliminación patógena." }
      ],
      color: "from-amber-500/10 to-brand-500/10"
    },
    {
      id: "dryers",
      title: "Secadoras Eficientes",
      tagline: "Protección de fibras por humedad residual",
      description: "Sistemas de secado rápido y eficiente que controlan la humedad del tambor de forma constante. Evitan el sobrecalentamiento, reduciendo la fricción estática y prolongando la vida útil de uniformes y prendas del hogar.",
      image: "/images/machinery/machinery-2.webp",
      icon: Wind,
      details: [
        { label: "Secado Inteligente", text: "Apagado automático al alcanzar la humedad exacta." },
        { label: "Rotación Reversible", text: "Evita enredos y arrugas profundas durante el secado." }
      ],
      color: "from-orange-500/10 to-copper-600/10"
    },
    {
      id: "ironers",
      title: "Sistema de Planchado",
      tagline: "Acabado profesional a vapor",
      description: "Contamos con calandras de planchado industrial y prensas a vapor para un acabado liso y libre de arrugas. Ideal para mantelería fina de restaurantes, sábanas de hoteles, camisas y uniformes corporativos.",
      image: "/images/machinery/machinery-3.webp",
      icon: Layers,
      details: [
        { label: "Calandrado Industrial", text: "Planchado y secado simultáneo de textiles planos." },
        { label: "Termo-acabado", text: "Prensado de precisión para cuellos, puños y prendas de vestir." }
      ],
      color: "from-brand-500/10 to-amber-600/10"
    }
  ];

  return (
    <section id="maquinaria" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div aria-hidden className="absolute left-0 top-1/3 h-80 w-80 rounded-full bg-brand-50 opacity-60 blur-3xl" />
      <div aria-hidden className="absolute bottom-1/4 right-0 h-80 w-80 rounded-full bg-copper-50 opacity-60 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TituloSeccion
          className="mb-20"
          antetitulo="Nuestra Tecnología"
          titulo="Equipamiento de"
          resaltado="Última Generación"
          descripcion="Garantizamos resultados óptimos mediante el uso de tecnología avanzada que optimiza el agua, la energía y el cuidado de los textiles."
        />

        <div className="space-y-24 md:space-y-36">
          {machineryItems.map((item, index) => (
            <FilaMaquina key={item.id} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
