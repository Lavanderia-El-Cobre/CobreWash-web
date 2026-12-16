"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, MapPin, PackageCheck, Shirt, Truck, type LucideIcon } from "lucide-react";
import TituloSeccion from "./movimiento/TituloSeccion";
import { Revelar } from "./movimiento/Revelar";

const PASOS: { icon: LucideIcon; titulo: string; texto: string }[] = [
  { icon: Shirt, titulo: "Atención según tus prendas", texto: "Coordinamos el servicio para tus textiles personales, uniformes y ropa de trabajo." },
  { icon: PackageCheck, titulo: "Cada pedido, identificado", texto: "Tu comanda permite consultar el avance y conservar la referencia de tu pedido." },
  { icon: Truck, titulo: "Recepción y entrega coordinadas", texto: "Consulta en recepción las opciones de atención y la disponibilidad de retiro y entrega." },
];

/**
 * Un paso del recorrido: el ícono se enciende (fondo cobre, ícono blanco) y el
 * texto gana contraste cuando el hilo de progreso lo alcanza.
 */
function Paso({ paso, indice, progreso }: { paso: (typeof PASOS)[number]; indice: number; progreso: MotionValue<number> }) {
  const umbral = indice / (PASOS.length - 1);
  const encendido = useTransform(progreso, [umbral - 0.12, umbral], [0, 1]);
  const escala = useTransform(encendido, [0, 1], [0.85, 1]);
  const opacidadTexto = useTransform(encendido, [0, 1], [0.45, 1]);
  const Icon = paso.icon;
  return (
    <div className="relative flex gap-4 rounded-2xl p-3 sm:p-4">
      <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-brand-500/15">
        <Icon className="h-5 w-5" />
        <motion.span aria-hidden style={{ opacity: encendido, scale: escala }} className="absolute inset-0 grid place-items-center rounded-2xl bg-gradient-brand text-white shadow-[0_8px_24px_-6px_rgba(219,84,26,0.6)]">
          <Icon className="h-5 w-5" />
        </motion.span>
      </span>
      <motion.div style={{ opacity: opacidadTexto }}>
        <h3 className="text-sm font-bold text-stone-900">{paso.titulo}</h3>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">{paso.texto}</p>
      </motion.div>
    </div>
  );
}

/**
 * Sección institucional «Nosotros» de la página de inicio.
 * Presenta el propósito de Lavandería El Cobre y resume el acompañamiento del
 * pedido como un recorrido: un hilo de cobre se dibuja con el scroll y va
 * encendiendo cada paso a medida que lo alcanza.
 */
export default function About() {
  const recorrido = useRef<HTMLDivElement>(null);
  const reducir = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: recorrido, offset: ["start 75%", "end 55%"] });
  const progreso = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const progresoVisible = reducir ? scrollYProgress : progreso;

  return <section id="nosotros" className="relative overflow-hidden bg-stone-50/60 py-20 sm:py-24">
    <div aria-hidden className="pointer-events-none absolute -left-32 top-0 h-96 w-96 animate-[halo-respirar_9s_ease-in-out_infinite] rounded-full bg-brand-100/50 blur-3xl" />
    <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-8">
      <div className="space-y-6">
        <TituloSeccion alineacion="izquierda" antetitulo="Conoce El Cobre" titulo="Cuidado para tus prendas." resaltado="Cercanía en cada entrega." saltoAntesResaltado descripcion="Somos Lavandería El Cobre, en Calama. Atendemos a particulares y empresas con servicios de lavado, cuidado de textiles y coordinación de retiro y entrega." />
        <Revelar efecto="izquierda" retraso={0.2}>
          <div className="relative overflow-hidden rounded-2xl border-l-4 border-brand-500 bg-white/70 px-5 py-4 shadow-sm">
            <h3 className="font-display text-lg font-bold text-stone-900">Nuestro propósito</h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">Facilitar el cuidado de tus textiles con una atención cercana, procesos organizados y un seguimiento claro desde la recepción hasta la entrega.</p>
          </div>
        </Revelar>
        <Revelar retraso={0.3}>
          <a href="#recepcion" className="press group inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition-colors hover:text-brand-600">
            <MapPin className="h-4 w-4 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-0.5" />
            <span className="subrayado-animado">Conoce nuestra recepción en Calama</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </Revelar>
      </div>
      <Revelar efecto="escala" retraso={0.1}>
        <div className="glass-card rounded-3xl bg-white/65 p-5 shadow-premium sm:p-7">
          <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">Así acompañamos tu pedido</p>
          <div ref={recorrido} className="relative space-y-2">
            {/* Riel gris y el hilo de cobre que lo recorre con el scroll. */}
            <span aria-hidden className="absolute bottom-10 left-[2.15rem] top-10 w-0.5 rounded-full bg-stone-200 sm:left-[2.4rem]" />
            <motion.span aria-hidden style={{ scaleY: progresoVisible }} className="absolute bottom-10 left-[2.15rem] top-10 w-0.5 origin-top rounded-full bg-gradient-to-b from-amber-400 via-brand-500 to-copper-600 sm:left-[2.4rem]" />
            {PASOS.map((paso, indice) => <Paso key={paso.titulo} paso={paso} indice={indice} progreso={progresoVisible} />)}
          </div>
        </div>
      </Revelar>
    </div>
  </section>;
}
