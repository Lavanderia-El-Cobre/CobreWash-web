"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  motion, useAnimate, useAnimationFrame, useMotionValue, useReducedMotion, useSpring, useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowLeft, MessageCircle, PackageSearch } from "lucide-react";
import { Calcetin, Polera, Toalla } from "@/components/landing/movimiento/Prendas";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

/** Burbujas de fondo con posiciones fijas: el HTML del servidor y del cliente coincide. */
const BURBUJAS = [
  { x: 6, t: 18, d: 11, r: 0 }, { x: 14, t: 34, d: 14, r: 3.2 }, { x: 22, t: 12, d: 9, r: 6.1 },
  { x: 31, t: 26, d: 13, r: 1.4 }, { x: 43, t: 10, d: 10, r: 7.7 }, { x: 52, t: 40, d: 16, r: 2.3 },
  { x: 61, t: 16, d: 12, r: 5.2 }, { x: 70, t: 30, d: 15, r: 0.8 }, { x: 78, t: 14, d: 10, r: 4.4 },
  { x: 86, t: 24, d: 13, r: 8.3 }, { x: 93, t: 36, d: 17, r: 2.9 }, { x: 38, t: 20, d: 11, r: 9.6 },
];

const PALABRAS = ["Esta", "página", "se", "perdió", "en", "el", "lavado"];

/** Dígito gigante que cae con resorte y se desplaza en sentido contrario al cursor. */
function Digito({ children, indice, px, py }: { children: string; indice: number; px: MotionValue<number>; py: MotionValue<number> }) {
  const reducir = useReducedMotion();
  const x = useTransform(px, (v) => v * (indice === 0 ? -18 : 18));
  const y = useTransform(py, (v) => v * -10);
  return (
    <motion.span style={{ x, y }} className="relative inline-block">
      <motion.span
        aria-hidden
        initial={reducir ? { opacity: 0 } : { opacity: 0, y: "-60%", rotate: indice === 0 ? -14 : 14 }}
        animate={{ opacity: 1, y: "0%", rotate: 0 }}
        transition={reducir
          ? { duration: 0.3 }
          : { type: "spring", stiffness: 260, damping: 14, mass: 0.9, delay: 0.15 + indice * 0.16 }}
        className="block bg-gradient-to-b from-stone-900 via-stone-800 to-copper-700 bg-clip-text font-display text-[clamp(7rem,24vw,16rem)] font-black leading-[0.85] tracking-tighter text-transparent"
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

/**
 * Lavadora que reemplaza al "0". El tambor gira sin parar; al hacer clic
 * centrifuga (se acelera y la máquina tiembla) y luego vuelve a su ritmo.
 */
function Lavadora({ px, py }: { px: MotionValue<number>; py: MotionValue<number> }) {
  const reducir = useReducedMotion();
  const giro = useMotionValue(0);
  const impulso = useRef(0);
  const [cuerpo, animar] = useAnimate();
  const x = useTransform(px, (v) => v * 8);
  const y = useTransform(py, (v) => v * 6);
  const brillo = useTransform(px, (v) => `${50 + v * 18}% ${30 + v * 10}%`);

  useAnimationFrame((_, delta) => {
    if (reducir) return;
    const s = Math.min(delta, 64) / 1000;
    impulso.current *= Math.pow(0.28, s);
    giro.set((giro.get() + (110 + impulso.current) * s) % 360);
  });

  const centrifugar = () => {
    if (reducir) return;
    impulso.current = Math.min(impulso.current + 900, 2400);
    void animar(cuerpo.current, { x: [0, -3, 3, -2, 2, -1, 0], rotate: [0, -1.2, 1.2, -0.8, 0.8, 0] }, { duration: 0.55, ease: "easeOut" });
  };

  return (
    <motion.span style={{ x, y }} className="relative mx-[0.04em] inline-block align-middle">
      <motion.span
        initial={reducir ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -8 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={reducir ? { duration: 0.3 } : { type: "spring", stiffness: 220, damping: 15, delay: 0.32 }}
        className="block"
      >
        <button
          ref={cuerpo}
          type="button"
          onClick={centrifugar}
          aria-label="Lavadora decorativa: presiona para centrifugar"
          className="group relative block aspect-[5/6] w-[clamp(7rem,20vw,13.5rem)] cursor-pointer rounded-[1.6rem] border border-stone-200 bg-gradient-to-b from-white to-stone-100 shadow-[0_30px_60px_-20px_rgba(120,53,15,0.35),inset_0_-6px_0_rgba(0,0,0,0.04)] outline-none focus-visible:ring-4 focus-visible:ring-brand-500/40"
        >
          {/* Panel superior: perillas y pantalla */}
          <span className="absolute inset-x-0 top-0 flex h-[17%] items-center gap-[6%] border-b border-stone-200/80 px-[9%]">
            <span className="aspect-square h-[42%] rounded-full bg-gradient-to-br from-stone-100 to-stone-300 shadow-inner ring-1 ring-stone-300" />
            <span className="aspect-square h-[42%] rounded-full bg-gradient-to-br from-stone-100 to-stone-300 shadow-inner ring-1 ring-stone-300" />
            <span className="ml-auto rounded-md bg-stone-900 px-[6%] py-[2%] font-mono text-[clamp(0.45rem,1.1vw,0.7rem)] font-bold tracking-widest text-brand-400">
              <span className="p404-led">E-404</span>
            </span>
          </span>
          {/* Ojo de buey */}
          <span className="absolute left-1/2 top-[58%] aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-stone-200 via-white to-stone-300 p-[7%] shadow-[0_6px_14px_rgba(0,0,0,0.12),inset_0_2px_4px_rgba(255,255,255,0.9)]">
            <span className="relative block h-full w-full overflow-hidden rounded-full bg-gradient-to-b from-sky-50 via-sky-100 to-sky-200 shadow-[inset_0_4px_12px_rgba(12,74,110,0.35)]">
              {/* Agua con oleaje */}
              <span className="p404-agua absolute -left-full bottom-0 h-[46%] w-[300%]">
                <svg viewBox="0 0 300 40" preserveAspectRatio="none" className="h-full w-full">
                  <path d="M0 10 Q 12.5 2 25 10 T 50 10 T 75 10 T 100 10 T 125 10 T 150 10 T 175 10 T 200 10 T 225 10 T 250 10 T 275 10 T 300 10 V40 H0Z" fill="rgba(56,189,248,0.45)" />
                </svg>
              </span>
              {/* Tambor perforado con la ropa */}
              <motion.span
                style={{ rotate: giro }}
                className="absolute inset-[6%] rounded-full [background-image:radial-gradient(rgba(14,116,144,0.18)_1.2px,transparent_1.6px)] [background-size:10px_10px]"
              >
                <Calcetin className="absolute left-[14%] top-[14%] w-[30%] -rotate-12 text-copper-500 drop-shadow" />
                <Polera className="absolute bottom-[12%] right-[10%] w-[40%] rotate-12 text-brand-500 drop-shadow" />
                <Toalla className="absolute bottom-[20%] left-[10%] w-[30%] rotate-[24deg] text-stone-500 drop-shadow" />
              </motion.span>
              {/* Burbujitas internas */}
              {[18, 42, 66, 80].map((left, i) => (
                <span key={left} className="p404-burbuja-mini absolute bottom-0 h-[6%] w-[6%] rounded-full border border-white/80 bg-white/40" style={{ left: `${left}%`, animationDelay: `${i * 0.7}s` }} />
              ))}
              {/* Reflejo del vidrio que sigue al cursor */}
              <motion.span
                aria-hidden
                style={{ backgroundPosition: brillo }}
                className="absolute inset-0 rounded-full [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.75),transparent_38%)] [background-size:180%_180%] mix-blend-screen"
              />
            </span>
          </span>
          <span className="absolute inset-x-[12%] bottom-[5%] h-[3%] rounded-full bg-stone-200" />
        </button>
      </motion.span>
      <motion.span
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.4 }}
        className="pointer-events-none absolute -bottom-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-stone-400 [@media(hover:hover)]:block"
      >
        Haz clic para centrifugar
      </motion.span>
    </motion.span>
  );
}

/** Página 404 de Lavandería El Cobre. */
export default function Pagina404() {
  const reducir = useReducedMotion();
  const crudoX = useMotionValue(0);
  const crudoY = useMotionValue(0);
  const px = useSpring(crudoX, { stiffness: 120, damping: 20, mass: 0.6 });
  const py = useSpring(crudoY, { stiffness: 120, damping: 20, mass: 0.6 });
  const halo = useTransform(px, (v) => v * 40);
  const calcetinX = useTransform(px, (v) => v * 30);
  const calcetinY = useTransform(py, (v) => v * 24);

  const seguirCursor = (e: React.PointerEvent<HTMLElement>) => {
    if (reducir || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    crudoX.set(((e.clientX - r.left) / r.width) * 2 - 1);
    crudoY.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <main
      onPointerMove={seguirCursor}
      onPointerLeave={() => { crudoX.set(0); crudoY.set(0); }}
      className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#fdfcfb] text-stone-900"
    >
      {/* Fondo: cuadrícula, halo cobre y burbujas */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 [background-image:linear-gradient(to_right,rgba(120,113,108,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,113,108,0.08)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <motion.div style={{ x: halo }} className="p404-halo absolute left-1/2 top-[38%] h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.20),rgba(219,84,26,0.08)_45%,transparent_70%)] blur-2xl" />
        {!reducir && BURBUJAS.map((b, i) => (
          <span
            key={i}
            className="p404-burbuja absolute bottom-[-6rem] rounded-full border border-brand-500/25 bg-gradient-to-br from-white/80 to-brand-100/30 shadow-[inset_-4px_-4px_10px_rgba(249,115,22,0.12)]"
            style={{ left: `${b.x}%`, width: `${b.t * 0.12}rem`, height: `${b.t * 0.12}rem`, animationDuration: `${b.d}s`, animationDelay: `${b.r}s` }}
          />
        ))}
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="press flex items-center gap-2.5 rounded-xl">
          <Image src="/logo.webp" alt="" width={40} height={40} className="h-10 w-10 rounded-xl object-contain" />
          <span className="font-display text-lg font-extrabold tracking-tight">Lavandería <span className="text-brand-600">El Cobre</span></span>
        </Link>
        <span className="hidden rounded-full border border-stone-200 bg-white/70 px-3 py-1 font-mono text-[11px] font-bold text-stone-500 sm:inline">HTTP 404</span>
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-4 text-center sm:px-8">
        <motion.p
          initial={{ opacity: 0, y: reducir ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/25 bg-brand-50/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand-700"
        >
          <span className="pulso-vivo relative inline-block h-2 w-2 rounded-full bg-brand-500" />
          Error 404<span className="hidden sm:inline"> · Página no encontrada</span>
        </motion.p>

        <div className="relative flex items-center justify-center select-none" aria-hidden={false}>
          <span className="sr-only">404</span>
          <Digito indice={0} px={px} py={py}>4</Digito>
          <Lavadora px={px} py={py} />
          <Digito indice={1} px={px} py={py}>4</Digito>
          {/* El calcetín que escapó */}
          <motion.span
            aria-hidden
            style={{ x: calcetinX, y: calcetinY }}
            className="pointer-events-none absolute -right-2 -top-6 w-[clamp(2.2rem,6vw,3.6rem)] sm:-right-10"
          >
            <motion.span
              initial={reducir ? { opacity: 0 } : { opacity: 0, x: -140, y: 90, rotate: -200, scale: 0.4 }}
              animate={{ opacity: 1, x: 0, y: 0, rotate: 18, scale: 1 }}
              transition={reducir ? { duration: 0.3 } : { duration: 1.1, ease: EASE_EXPO, delay: 0.9 }}
              className="block"
            >
              <span className="p404-flotar block">
                <Calcetin className="w-full text-copper-500 drop-shadow-[0_8px_10px_rgba(219,84,26,0.35)]" />
              </span>
            </motion.span>
          </motion.span>
        </div>

        <h1 className="mt-10 max-w-4xl text-balance font-display text-[clamp(1.9rem,5vw,3.4rem)] font-extrabold leading-[1.05] tracking-tight">
          <span className="sr-only">Esta página se perdió en el lavado</span>
          <span aria-hidden className="inline">
            {PALABRAS.map((palabra, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <motion.span
                  initial={reducir ? { opacity: 0 } : { y: "110%", rotate: 5 }}
                  animate={reducir ? { opacity: 1 } : { y: "0%", rotate: 0 }}
                  transition={{ duration: 0.8, ease: EASE_EXPO, delay: 0.55 + i * 0.055 }}
                  className={`inline-block ${i >= 4 ? "bg-gradient-to-r from-brand-500 to-copper-600 bg-clip-text text-transparent" : ""}`}
                >
                  {palabra}
                </motion.span>
                {i < PALABRAS.length - 1 && <span>&nbsp;</span>}
              </span>
            ))}
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: reducir ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.95 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg"
        >
          Revisamos todos los bolsillos y no apareció. Puede que el enlace esté roto o que la página haya cambiado de lugar,
          pero tus prendas siguen en buenas manos.
        </motion.p>

        <motion.div
          initial="oculto"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.07, delayChildren: 1.1 } } }}
          className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center"
        >
          {[
            { href: "/", etiqueta: "Volver al inicio", Icono: ArrowLeft, primario: true },
            { href: "/seguimiento", etiqueta: "Seguir mi pedido", Icono: PackageSearch, primario: false },
            { href: "/#contacto", etiqueta: "Hablar con nosotros", Icono: MessageCircle, primario: false },
          ].map(({ href, etiqueta, Icono, primario }) => (
            <motion.span
              key={href}
              variants={{
                oculto: reducir ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 },
                visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: EASE_OUT } },
              }}
              className="block"
            >
              <Link
                href={href}
                className={`press lift group relative flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 py-3 text-sm font-bold ${primario
                  ? "bg-gradient-brand text-white shadow-premium hover:shadow-lg"
                  : "border border-stone-200 bg-white/80 text-stone-700 backdrop-blur hover:border-brand-500/40 hover:text-brand-700"}`}
              >
                {primario && <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[420%]" />}
                <Icono className={`h-4 w-4 transition-transform duration-200 ${primario ? "group-hover:-translate-x-0.5" : "group-hover:scale-110"}`} />
                {etiqueta}
              </Link>
            </motion.span>
          ))}
        </motion.div>
      </section>

      <footer className="relative z-10 pb-6 text-center text-[11px] font-medium text-stone-400">
        Lavandería El Cobre · Calama
      </footer>
    </main>
  );
}
