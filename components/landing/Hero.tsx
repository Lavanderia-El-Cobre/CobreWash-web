"use client";

import { useRef } from "react";
import { ArrowRight, Archive, ShieldCheck, Clock, MapPinHouse } from "lucide-react";
import {
  motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue,
} from "framer-motion";
import Zorrito from "@/components/marca/Zorrito";
import ZorroLavandero from "@/components/marca/ZorroLavandero";
import Tendedero from "@/components/landing/movimiento/Tendedero";
import { Calcetin, Polera, Toalla } from "@/components/landing/movimiento/Prendas";
import { EASE_EXPO, EASE_OUT } from "@/components/landing/movimiento/curvas";

const LINEA_1 = ["Cuidado", "Impecable", "para"];
const LINEA_2 = ["Tus", "Prendas", "y", "Textiles"];

/** Burbujas que salen de las lavadoras del local (posiciones fijas para SSR). */
const BURBUJAS = [
  { x: 24, s: 14, d: 4.2, r: 0 }, { x: 31, s: 9, d: 3.6, r: 1.1 }, { x: 38, s: 18, d: 5.1, r: 2.3 },
  { x: 58, s: 11, d: 3.9, r: 0.6 }, { x: 64, s: 16, d: 4.8, r: 1.8 }, { x: 71, s: 8, d: 3.4, r: 2.9 },
  { x: 46, s: 12, d: 4.4, r: 3.4 }, { x: 52, s: 20, d: 5.6, r: 0.3 },
];

const ESTADISTICAS = [
  { Icono: ShieldCheck, titulo: "Garantía", texto: "Cuidado Certificado" },
  { Icono: Clock, titulo: "Eficiencia", texto: "Entregas a tiempo" },
  { Icono: Archive, titulo: "Retiro y Entrega", texto: "A tu puerta" },
];

/** Palabra del título que sube desde una máscara. */
function Palabra({ children, indice, gradiente = false }: { children: string; indice: number; gradiente?: boolean }) {
  const reducir = useReducedMotion();
  return (
    <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom">
      <motion.span
        className={`inline-block ${gradiente ? "text-gradient" : ""}`}
        initial={reducir ? { opacity: 0 } : { y: "112%", rotate: 6 }}
        animate={reducir ? { opacity: 1 } : { y: "0%", rotate: 0 }}
        transition={{ duration: reducir ? 0.4 : 0.95, ease: EASE_EXPO, delay: 0.25 + indice * 0.065 }}
        style={{ transformOrigin: "0% 100%" }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Capa con profundidad: se desplaza con el cursor proporcional a `profundidad`. */
function Capa({ px, py, profundidad, className = "", children }: {
  px: MotionValue<number>; py: MotionValue<number>; profundidad: number; className?: string; children: React.ReactNode;
}) {
  const x = useTransform(px, (v) => v * profundidad);
  const y = useTransform(py, (v) => v * profundidad * 0.7);
  return <motion.div style={{ x, y }} className={className}>{children}</motion.div>;
}

/**
 * Cabecera principal (`#inicio`) de la página de inicio.
 * El logo cobra vida: los arcos del zorrito giran como el tambor de una
 * lavadora (y centrifugan al hacer scroll), el local cae en su lugar, sale
 * espuma de las máquinas y un tendedero se mece con el cursor.
 */
export default function Hero() {
  const reducir = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  // Desvanece y desplaza las ondas decorativas inferiores durante los primeros 320 px de scroll.
  const waveOpacity = useTransform(scrollY, [0, 320], [1, 0]);
  const waveY = useTransform(scrollY, [0, 320], [0, 80]);
  const waveScrollX = useTransform(scrollY, [0, 320], [0, 60]);

  // Centrifugado: cuanto más rápido el scroll, más rápido giran los arcos.
  const velocidadScroll = useVelocity(scrollY);
  const aceleracion = useTransform(velocidadScroll, (v) => Math.min(Math.abs(v) / 260, 10));
  const composicionY = useTransform(scrollY, [0, 500], [0, -60]);

  // Paralaje del cursor (solo mouse), suavizado con resortes.
  const crudoX = useMotionValue(0);
  const crudoY = useMotionValue(0);
  const px = useSpring(crudoX, { stiffness: 110, damping: 20, mass: 0.6 });
  const py = useSpring(crudoY, { stiffness: 110, damping: 20, mass: 0.6 });
  const seguirCursor = (e: React.PointerEvent<HTMLElement>) => {
    if (reducir || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    crudoX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    crudoY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <section
      id="inicio"
      ref={containerRef}
      onPointerMove={seguirCursor}
      onPointerLeave={() => { crudoX.set(0); crudoY.set(0); }}
      className="relative overflow-hidden bg-gradient-light min-h-screen lg:h-screen lg:min-h-0 lg:max-h-screen lg:overflow-hidden flex items-start lg:items-center pt-28 pb-16 sm:pt-32 lg:pt-0 lg:pb-0"
    >
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-60" />
      <Capa px={px} py={py} profundidad={-22} className="absolute top-20 right-10 -z-10">
        <div className="halo-hero h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
      </Capa>
      <Capa px={px} py={py} profundidad={16} className="absolute bottom-20 left-10 -z-10">
        <div className="h-96 w-96 rounded-full bg-copper-100/50 blur-3xl" />
      </Capa>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          <div className="lg:col-span-7 space-y-8 text-left">
            <motion.div
              initial={reducir ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={reducir ? { duration: 0.4 } : { type: "spring", stiffness: 320, damping: 22 }}
              className="inline-flex items-center gap-2.5 bg-white/80 border border-brand-200/60 py-1.5 pl-1.5 pr-4 rounded-full text-brand-700 text-xs sm:text-sm font-semibold shadow-sm backdrop-blur"
            >
              <Zorrito tamano={32} className="w-8" prioridad retrasoEntrada={0.1} />
              <span>El mejor servicio de lavandería en Calama</span>
            </motion.div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-900 leading-[1.1]">
                <span className="sr-only">Cuidado Impecable para Tus Prendas y Textiles</span>
                <span aria-hidden>
                  {LINEA_1.map((p, i) => <span key={p}><Palabra indice={i}>{p}</Palabra>{" "}</span>)}
                  <br />
                  <span className="relative inline-block">
                    {LINEA_2.map((p, i) => (
                      <span key={p}><Palabra indice={LINEA_1.length + i} gradiente>{p}</Palabra>{i < LINEA_2.length - 1 ? " " : ""}</span>
                    ))}
                    {/* Trazo a mano bajo la segunda línea, con los colores de los arcos del logo. */}
                    <svg viewBox="0 0 400 24" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-3 left-0 h-4 w-full overflow-visible sm:-bottom-4 sm:h-5">
                      {[
                        { d: "M4 14 C 90 4, 200 22, 396 8", c: "#5aaee0", w: 5, r: 0 },
                        { d: "M14 18 C 120 10, 230 24, 380 14", c: "#f7d154", w: 4, r: 0.12 },
                        { d: "M30 21 C 140 16, 240 26, 360 19", c: "#7cc242", w: 3, r: 0.24 },
                      ].map((t) => (
                        <motion.path
                          key={t.c}
                          d={t.d}
                          fill="none"
                          stroke={t.c}
                          strokeWidth={t.w}
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: reducir ? 0.01 : 0.8, delay: (reducir ? 0.3 : 1.05) + t.r, ease: [0.65, 0, 0.35, 1] }}
                        />
                      ))}
                    </svg>
                  </span>
                </span>
              </h1>
              <motion.p
                initial={{ opacity: 0, y: reducir ? 0 : 14, filter: reducir ? "none" : "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.7, delay: 0.7, ease: EASE_OUT }}
                className="pt-2 text-lg text-stone-600 max-w-xl font-normal leading-relaxed"
              >
                En <strong className="text-stone-850 font-semibold">Lavandería El Cobre</strong> combinamos tecnología industrial avanzada con un trato delicado para ofrecerte resultados excepcionales. Nos encargamos de todo, desde tu ropa diaria hasta mantas, uniformes y mantelería corporativa.
              </motion.p>
            </div>

            <motion.div
              initial="oculto"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.85 } } }}
              className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center"
            >
              <motion.a
                variants={{ oculto: { opacity: 0, y: reducir ? 0 : 16, scale: reducir ? 1 : 0.94 }, visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 20 } } }}
                href="#contacto"
                className="press group relative flex items-center justify-center gap-2 overflow-hidden bg-gradient-brand text-white px-8 py-4 rounded-xl font-bold text-base shadow-premium hover:shadow-[0_18px_40px_-12px_rgba(219,84,26,0.55)]"
              >
                <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[460%]" />
                <span>Cotizar Servicio</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-1.5" />
              </motion.a>
              <motion.a
                variants={{ oculto: { opacity: 0, y: reducir ? 0 : 16, scale: reducir ? 1 : 0.94 }, visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 20 } } }}
                href="#servicios"
                className="press lift flex items-center justify-center gap-2 bg-white border border-stone-250 text-stone-700 hover:border-brand-300 hover:text-stone-900 px-8 py-4 rounded-xl font-bold text-base shadow-sm"
              >
                <span>Ver Servicios</span>
              </motion.a>
            </motion.div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-stone-200/85">
              {ESTADISTICAS.map(({ Icono, titulo, texto }, i) => (
                <motion.div
                  key={titulo}
                  initial={{ opacity: 0, y: reducir ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.05 + i * 0.09, ease: EASE_OUT }}
                  className="group flex flex-col sm:flex-row sm:items-center gap-2"
                >
                  <motion.div
                    initial={reducir ? false : { scale: 0.4, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 14, delay: 1.1 + i * 0.09 }}
                    className="p-2 bg-white/65 backdrop-blur-md border border-white/70 rounded-lg text-brand-650 w-fit shadow-sm transition-[background-color,color] duration-200 group-hover:bg-brand-500 group-hover:text-white"
                  >
                    <Icono className="w-5 h-5 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-12 group-hover:scale-110" />
                  </motion.div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-stone-850">{titulo}</p>
                    <p className="text-[10px] sm:text-xs text-stone-500">{texto}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Composición visual oculta en móvil para priorizar el mensaje y los CTA sobre el pliegue */}
          <motion.div style={{ y: composicionY }} className="hidden lg:flex lg:col-span-5 relative items-center justify-center">
            <div className="relative w-full max-w-sm lg:max-w-md aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/5] max-h-[38vh] lg:max-h-[50vh] flex items-center justify-center">

              {/* Arcos del logo gigantes detrás del local: el tambor que centrifuga con el scroll. */}
              <Capa px={px} py={py} profundidad={-14} className="pointer-events-none absolute left-1/2 top-1/2 -z-0 w-[135%] -translate-x-1/2 -translate-y-1/2 opacity-[0.22]">
                <Zorrito tamano={560} className="w-full" sinZorro aceleracion={aceleracion} retrasoEntrada={0.2} />
              </Capa>

              {/* Tendedero sobre el local */}
              <Capa px={px} py={py} profundidad={10} className="hero-tendedero absolute -top-14 left-[4%] right-[4%] z-30 h-24 text-stone-400">
                <Tendedero
                  comba={22}
                  retraso={1.1}
                  margenX={16}
                  elementos={[
                    <Calcetin key="c" className="w-7 text-copper-500 drop-shadow-sm" />,
                    <Polera key="p" className="w-12 text-brand-500 drop-shadow-sm" />,
                    <Toalla key="t" className="w-10 text-sky-400 drop-shadow-sm" />,
                    <Calcetin key="c2" className="w-7 -scale-x-100 text-amber-400 drop-shadow-sm" />,
                  ]}
                />
              </Capa>

              <Capa px={px} py={py} profundidad={22} className="absolute top-[16%] -left-10 z-20">
                <motion.div
                  initial={reducir ? { opacity: 0 } : { opacity: 0, scale: 0.4, x: 60, y: 40, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: -3 }}
                  transition={reducir ? { duration: 0.4, delay: 0.6 } : { type: "spring", stiffness: 260, damping: 16, delay: 1.25 }}
                  whileHover={reducir ? undefined : { rotate: 0, scale: 1.04 }}
                  className="glass-card bg-white/80 backdrop-blur-lg p-3.5 rounded-xl shadow-lg flex items-center gap-2.5 max-w-[190px] hero-badge-left"
                >
                  <ShieldCheck className="w-5 h-5 text-brand-650 shrink-0" />
                  <div>
                    <p className="text-xs font-extrabold text-stone-900 leading-none">Seguro & Confiable</p>
                    <p className="text-[9px] text-stone-500 mt-1 font-semibold leading-none">Cuidado Garantizado</p>
                  </div>
                </motion.div>
              </Capa>

              <Capa px={px} py={py} profundidad={28} className="absolute bottom-[10%] -right-8 z-20">
                <motion.div
                  initial={reducir ? { opacity: 0 } : { opacity: 0, scale: 0.4, x: -60, y: -40, rotate: 12 }}
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: 3 }}
                  transition={reducir ? { duration: 0.4, delay: 0.7 } : { type: "spring", stiffness: 260, damping: 16, delay: 1.4 }}
                  whileHover={reducir ? undefined : { rotate: 0, scale: 1.04 }}
                  className="bg-gradient-brand text-white p-3.5 rounded-xl shadow-lg border border-brand-600/50 flex items-center gap-2.5 max-w-[180px] hero-badge-right"
                >
                  <MapPinHouse className="w-5 h-5 text-amber-300 shrink-0" />
                  <div>
                    <p className="text-xs font-extrabold leading-none">100% Calameño</p>
                    <p className="text-[9px] text-brand-100 mt-1 font-semibold leading-none">Orgullosamente Local</p>
                  </div>
                </motion.div>
              </Capa>

              {/* El zorro del logo sobre una lavadora: sigue al cursor, parpadea y centrifuga. */}
              <Capa px={px} py={py} profundidad={8} className="relative z-10 flex h-full w-full items-end justify-center">
                {/* Espuma que escapa por detrás de la lavadora */}
                {!reducir && BURBUJAS.map((b, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="burbuja-hero pointer-events-none absolute rounded-full border border-white/90 bg-gradient-to-br from-white/90 to-sky-100/40 shadow-[inset_-2px_-2px_6px_rgba(56,189,248,0.25)]"
                    style={{ left: `${b.x}%`, bottom: "44%", width: b.s, height: b.s, animationDuration: `${b.d}s`, animationDelay: `${2 + b.r}s` }}
                  />
                ))}
                <ZorroLavandero px={px} py={py} retraso={0.35} className="relative h-full w-auto max-w-full drop-shadow-[0_20px_30px_rgba(120,53,15,0.12)]" />
              </Capa>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Ondas SVG en bucle continuo: cada capa mide 200% de ancho y se traslada 50% para empatar sin saltos */}
      <motion.div
        style={{ opacity: waveOpacity, y: waveY, x: waveScrollX }}
        className="hidden lg:block absolute bottom-0 left-0 right-0 z-20 pointer-events-none w-full overflow-hidden h-[165px] xl:h-[185px] hero-waves"
      >
        <motion.div
          initial={{ y: reducir ? 0 : 60 }}
          animate={{ y: 0 }}
          transition={{ duration: 1.2, ease: EASE_EXPO, delay: 0.2 }}
          className="absolute inset-0"
        >
          <div className="ola-hero absolute inset-0 w-[200%] h-full" style={{ animationDuration: "20s" }}>
            <svg viewBox="0 0 2880 185" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" preserveAspectRatio="none">
              <path opacity="0.72" d="M0 72 C240 48 480 98 720 74 C960 50 1200 96 1440 72 C1680 48 1920 98 2160 74 C2400 50 2640 94 2880 70 V185 H0 Z" fill="#ffedd5" />
            </svg>
          </div>
        </motion.div>
        <motion.div
          initial={{ y: reducir ? 0 : 80 }}
          animate={{ y: 0 }}
          transition={{ duration: 1.3, ease: EASE_EXPO, delay: 0.3 }}
          className="absolute inset-0"
        >
          <div className="ola-hero absolute inset-0 w-[200%] h-full" style={{ animationDuration: "28s", animationDirection: "reverse" }}>
            <svg viewBox="0 0 2880 185" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" preserveAspectRatio="none">
              <path opacity="0.96" d="M0 112 C240 92 480 138 720 116 C960 94 1200 136 1440 112 C1680 90 1920 138 2160 116 C2400 94 2640 132 2880 108 V185 H0 Z" fill="#fed7aa" />
            </svg>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
