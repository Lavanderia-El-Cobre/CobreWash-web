"use client";
import { useCallback, useEffect, useRef } from "react";
import {
  motion, useAnimate, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionValue,
} from "framer-motion";

/**
 * Mascota de Lavandería El Cobre: un zorro naranjo con pañuelo (azul de los
 * arcos del logo) sentado sobre una lavadora.
 *
 * - Parpadea, mueve la cola y respira; la cabeza y la mirada siguen al cursor.
 * - Cada cierto tiempo (o al hacer clic) la lavadora centrifuga: el tambor se
 *   acelera, la máquina tiembla y el zorro rebota con las orejas al viento.
 * - Con "reducir movimiento" queda quieto.
 */

const NARANJO = "#f97316";
const NARANJO_OSCURO = "#ea580c";
const CREMA = "#fff7ed";
const TINTA = "#1c1917";
const PATAS = "#44403c";
const AZUL_LOGO = "#5aaee0";

const CENTRO_TAMBOR = { x: 200, y: 386 };

export default function ZorroLavandero({
  px,
  py,
  className = "",
  retraso = 0,
}: {
  /** Posición del cursor normalizada [-1, 1]; si no viene, mira al frente. */
  px?: MotionValue<number>;
  py?: MotionValue<number>;
  className?: string;
  retraso?: number;
}) {
  const reducir = useReducedMotion();
  const ceroX = useMotionValue(0);
  const ceroY = useMotionValue(0);
  const mx = px ?? ceroX;
  const my = py ?? ceroY;

  // Cabeza y ojos siguen al cursor.
  const cabezaRot = useTransform(mx, (v) => v * 7);
  const cabezaX = useTransform(mx, (v) => v * 5);
  const cabezaY = useTransform(my, (v) => v * 3);
  const pupilaX = useTransform(mx, (v) => v * 2.6);
  const pupilaY = useTransform(my, (v) => v * 2);

  // Tambor: giro continuo con impulso que decae.
  const giro = useMotionValue(0);
  const impulso = useRef(0);
  useAnimationFrame((_, delta) => {
    if (reducir) return;
    const s = Math.min(delta, 64) / 1000;
    impulso.current *= Math.pow(0.45, s);
    giro.set((giro.get() + (80 + impulso.current) * s) % 360);
  });

  const [escena, animar] = useAnimate();
  const ocupado = useRef(false);

  const centrifugar = useCallback(async () => {
    if (reducir || ocupado.current || !escena.current) return;
    ocupado.current = true;
    impulso.current = 1300;
    const temblor = { x: [0, -3, 3, -3, 3, -2, 2, -1, 1, 0], rotate: [0, -0.6, 0.6, -0.6, 0.6, -0.3, 0.3, 0] };
    await Promise.all([
      animar(".zl-maquina", temblor, { duration: 1.3, ease: "linear" }),
      animar(".zl-zorro", { y: [0, -18, 0, -12, 0, -6, 0] }, { duration: 1.3, ease: "easeOut" }),
      animar(".zl-oreja-izq", { rotate: [0, -16, 4, -12, 2, -6, 0] }, { duration: 1.3 }),
      animar(".zl-oreja-der", { rotate: [0, 16, -4, 12, -2, 6, 0] }, { duration: 1.3 }),
      animar(".zl-led", { opacity: [1, 0.2, 1, 0.2, 1, 0.2, 1] }, { duration: 1.3 }),
    ]);
    ocupado.current = false;
  }, [animar, escena, reducir]);

  // Parpadeo y centrifugado automáticos.
  useEffect(() => {
    if (reducir) return;
    let vivo = true;
    const parpadear = () => {
      if (!vivo || !escena.current) return;
      void animar(".zl-ojo", { scaleY: [1, 0.08, 1] }, { duration: 0.2, ease: "easeInOut" });
    };
    const t1 = setInterval(() => {
      parpadear();
      // Doble parpadeo de vez en cuando.
      if (Math.random() < 0.3) setTimeout(parpadear, 260);
    }, 3400);
    const t2 = setInterval(() => { if (document.visibilityState === "visible") void centrifugar(); }, 9000);
    const t3 = setTimeout(() => void centrifugar(), (retraso + 2.6) * 1000);
    return () => { vivo = false; clearInterval(t1); clearInterval(t2); clearTimeout(t3); };
  }, [animar, centrifugar, escena, reducir, retraso]);

  return (
    <svg
      ref={escena}
      viewBox="0 0 400 500"
      role="img"
      aria-label="Zorro naranjo de Lavandería El Cobre sentado sobre una lavadora"
      onClick={() => void centrifugar()}
      className={`cursor-pointer overflow-visible ${className}`}
    >
      <defs>
        <linearGradient id="zl-cuerpo-maquina" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ece7e3" />
        </linearGradient>
        <linearGradient id="zl-aro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e7e5e4" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6d3d1" />
        </linearGradient>
        <linearGradient id="zl-vidrio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0f9ff" />
          <stop offset="1" stopColor="#bae6fd" />
        </linearGradient>
        <clipPath id="zl-recorte-vidrio">
          <circle cx={CENTRO_TAMBOR.x} cy={CENTRO_TAMBOR.y} r="54" />
        </clipPath>
      </defs>

      {/* Sombra en el suelo */}
      <motion.ellipse
        cx="200" cy="488" rx="128" ry="11" fill="#78350f" opacity="0.14"
        initial={reducir ? false : { scaleX: 0.3, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 0.14 }}
        transition={{ duration: 0.6, delay: retraso + 0.25, ease: [0.23, 1, 0.32, 1] }}
      />

      {/* ── Lavadora ── */}
      <motion.g
        initial={reducir ? { opacity: 0 } : { y: -140, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={reducir ? { duration: 0.4, delay: retraso } : { type: "spring", stiffness: 190, damping: 14, mass: 1.1, delay: retraso }}
      >
        <g className="zl-maquina">
          <rect x="82" y="252" width="236" height="230" rx="26" fill="url(#zl-cuerpo-maquina)" stroke="#e7e5e4" strokeWidth="2" />
          <path d="M82 298 H318" stroke="#e7e5e4" strokeWidth="2" />
          <circle cx="112" cy="275" r="9" fill="#f5f5f4" stroke="#d6d3d1" strokeWidth="2" />
          <circle cx="140" cy="275" r="9" fill="#f5f5f4" stroke="#d6d3d1" strokeWidth="2" />
          <rect x="236" y="265" width="62" height="20" rx="6" fill={TINTA} />
          <g className="zl-led">
            <circle cx="252" cy="275" r="3" fill={NARANJO} />
            <circle cx="267" cy="275" r="3" fill={NARANJO} opacity="0.7" />
            <circle cx="282" cy="275" r="3" fill={NARANJO} opacity="0.4" />
          </g>
          {/* Ojo de buey */}
          <circle cx={CENTRO_TAMBOR.x} cy={CENTRO_TAMBOR.y} r="70" fill="url(#zl-aro)" stroke="#d6d3d1" strokeWidth="2" />
          <circle cx={CENTRO_TAMBOR.x} cy={CENTRO_TAMBOR.y} r="54" fill="url(#zl-vidrio)" />
          <g clipPath="url(#zl-recorte-vidrio)">
            <motion.path
              d="M120 400 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V460 H120 Z"
              fill="#38bdf8" opacity="0.4"
              animate={reducir ? undefined : { x: [0, -48] }}
              transition={{ duration: 1.6, ease: "linear", repeat: Infinity }}
            />
            <motion.g style={{ rotate: giro }}>
              <circle cx={CENTRO_TAMBOR.x} cy={CENTRO_TAMBOR.y} r="54" fill="transparent" />
              {/* Calcetín */}
              <path transform="translate(166 344) rotate(-20) scale(1.25)" d="M9 2h11v15c0 2 1 3 3 4l4 2c3 1.5 4 5 2 8s-5 3-8 2l-9-4c-3-1.5-4-4-4-7V2z" fill="#db541a" />
              {/* Polera */}
              <path transform="translate(198 380) rotate(18) scale(1.15)" d="M14 2 4 7l4 8 4-2v21h16V13l4 2 4-8-10-5c-1 3-4 5-6 5s-5-2-6-5z" fill={NARANJO} />
              {/* Toalla */}
              <rect x="160" y="396" width="30" height="18" rx="4" fill={AZUL_LOGO} transform="rotate(-24 175 405)" />
            </motion.g>
            <circle cx="176" cy="362" r="30" fill="#ffffff" opacity="0.35" />
          </g>
          <circle cx={CENTRO_TAMBOR.x} cy={CENTRO_TAMBOR.y} r="54" fill="none" stroke="#a8a29e" strokeOpacity="0.4" strokeWidth="3" />
          <rect x="120" y="462" width="160" height="6" rx="3" fill="#e7e5e4" />
        </g>
      </motion.g>

      {/* ── Zorro ── */}
      <motion.g
        initial={reducir ? { opacity: 0 } : { y: 150, opacity: 0, scale: 0.7 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={reducir ? { duration: 0.4, delay: retraso + 0.2 } : { type: "spring", stiffness: 260, damping: 13, delay: retraso + 0.55 }}
        style={{ originX: 0.5, originY: 1 }}
      >
        <g className="zl-zorro">
          {/* Cola: se mece desde la base y cuelga por el costado de la lavadora */}
          <motion.g
            className="zl-cola"
            style={{ originX: 0.04, originY: 0.18 }}
            animate={reducir ? undefined : { rotate: [-6, 9, -6] }}
            transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity }}
          >
            <path d="M240 226 Q306 206 330 258 Q350 306 320 356 Q314 318 296 296 Q276 268 240 250 Z" fill={NARANJO} />
            <path d="M262 230 Q314 224 330 262 Q338 288 332 318 Q322 280 300 262 Q284 246 262 238 Z" fill={NARANJO_OSCURO} opacity="0.55" />
            <path d="M320 356 Q314 326 302 310 Q326 314 336 332 Q334 346 320 356 Z" fill={CREMA} />
          </motion.g>

          {/* Cuerpo sentado con respiración */}
          <g className="zl-respirar">
            <path d="M162 190 Q144 222 142 254 L258 254 Q256 222 238 190 Z" fill={NARANJO} />
            <path d="M222 194 Q242 222 246 254 L258 254 Q256 222 238 190 Z" fill={NARANJO_OSCURO} opacity="0.7" />
            {/* Patas delanteras */}
            <rect x="156" y="222" width="24" height="34" rx="12" fill={PATAS} />
            <rect x="220" y="222" width="24" height="34" rx="12" fill={PATAS} />
            {/* Pecho */}
            <path d="M178 198 Q200 214 222 198 Q228 234 200 252 Q172 234 178 198 Z" fill={CREMA} />
            {/* Pañuelo */}
            <path d="M164 190 Q200 206 236 190 L228 204 Q214 228 200 234 Q186 228 172 204 Z" fill={AZUL_LOGO} />
            <circle cx="190" cy="208" r="2.2" fill="#ffffff" opacity="0.85" />
            <circle cx="208" cy="214" r="2.2" fill="#ffffff" opacity="0.85" />
            <circle cx="199" cy="223" r="2.2" fill="#ffffff" opacity="0.85" />
          </g>

          {/* Cabeza: sigue al cursor */}
          <motion.g style={{ rotate: cabezaRot, x: cabezaX, y: cabezaY, originX: 0.5, originY: 0.95 }}>
            <g className="zl-oreja-izq" style={{ transformBox: "fill-box", transformOrigin: "60% 95%" }}>
              <path d="M150 116 L144 44 Q146 38 151 42 L194 94 Z" fill={NARANJO} />
              <path d="M157 106 L154 62 L183 95 Z" fill={TINTA} opacity="0.85" />
            </g>
            <g className="zl-oreja-der" style={{ transformBox: "fill-box", transformOrigin: "40% 95%" }}>
              <path d="M250 116 L256 44 Q254 38 249 42 L206 94 Z" fill={NARANJO} />
              <path d="M243 106 L246 62 L217 95 Z" fill={TINTA} opacity="0.85" />
            </g>
            <path d="M138 122 Q146 88 200 84 Q254 88 262 122 L278 152 Q246 198 200 204 Q154 198 122 152 Z" fill={NARANJO} />
            <path d="M186 92 Q200 86 214 92 L206 120 Q200 124 194 120 Z" fill={NARANJO_OSCURO} opacity="0.6" />
            {/* Máscara crema */}
            <path d="M122 152 Q160 146 182 170 Q192 180 200 182 Q208 180 218 170 Q240 146 278 152 Q246 198 200 204 Q154 198 122 152 Z" fill={CREMA} />
            {/* Mejillas */}
            <ellipse cx="152" cy="170" rx="11" ry="6" fill="#fb7185" opacity="0.3" />
            <ellipse cx="248" cy="170" rx="11" ry="6" fill="#fb7185" opacity="0.3" />
            {/* Ojos */}
            {[172, 228].map((cx) => (
              <g key={cx} className="zl-ojo" style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}>
                <ellipse cx={cx} cy="140" rx="7.5" ry="9.5" fill={TINTA} />
                <motion.circle cx={cx + 2.5} cy="136" r="2.6" fill="#ffffff" style={{ x: pupilaX, y: pupilaY }} />
              </g>
            ))}
            {/* Nariz y boca */}
            <path d="M189 177 Q200 170 211 177 Q206 189 200 190 Q194 189 189 177 Z" fill={TINTA} />
            <path d="M192 194 Q196 199 200 194 Q204 199 208 194" stroke={TINTA} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </motion.g>
        </g>
      </motion.g>
    </svg>
  );
}
