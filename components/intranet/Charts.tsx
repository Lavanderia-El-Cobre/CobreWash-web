"use client";

import { motion } from "framer-motion";

/**
 * Gráfico de barras verticales animado con opacidad progresiva de izquierda a derecha.
 *
 * @param data - Serie numérica alineada posicionalmente con `labels`.
 * @param labels - Etiquetas del eje X.
 * @param color - Color CSS de relleno para todas las barras.
 * @param height - Altura total del contenedor en píxeles.
 */
export function BarChart({
  data,
  labels,
  color = "#f97316",
  height = 144,
}: {
  data: number[];
  labels: string[];
  color?: string;
  height?: number;
}) {
  // Piso de 1 para evitar divisiones por cero cuando la serie está vacía o en cero.
  const maxVal = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-1.5 w-full" style={{ height }}>
      {data.map((val, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
          <motion.div
            className="w-full origin-bottom rounded-t-md transition-[height] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ backgroundColor: color, height: `${(val / maxVal) * 100}%` }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 0.55 + (i / data.length) * 0.45 }}
            transition={{ delay: Math.min(i * 0.025, 0.15), duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
          />
          <span className="text-[10px] text-stone-500 dark:text-stone-500 font-medium text-center leading-tight">
            {labels[i]}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Gráfico de barras horizontales pensado para rankings y comparativas.
 *
 * @param items - Elementos a representar; `hint` permite mostrar un dato secundario junto al valor.
 * @param formatValue - Formateador del valor principal (por defecto separadores `es-CL`).
 * @param color - Color CSS de la barra de progreso.
 */
export function HBarChart({
  items,
  formatValue = (v) => v.toLocaleString("es-CL"),
  color = "#f97316",
}: {
  items: { id?: string; label: string; value: number; hint?: string }[];
  formatValue?: (v: number) => string;
  color?: string;
}) {
  // Piso de 1 para evitar divisiones por cero cuando todos los ítems valen 0.
  const maxVal = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={item.id ?? item.label} className="space-y-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs font-semibold text-stone-700 dark:text-stone-200 truncate">
              {item.label}
            </span>
            <span className="text-xs font-bold text-stone-900 dark:text-white shrink-0">
              {formatValue(item.value)}
              {item.hint && (
                <span className="text-stone-400 dark:text-stone-600 font-medium ml-1">{item.hint}</span>
              )}
            </span>
          </div>
          <div className="h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <motion.div
              className="h-full origin-left rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{ backgroundColor: color, width: `${(item.value / maxVal) * 100}%` }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: Math.min(0.04 + i * 0.03, 0.16), duration: 0.36, ease: [0.23, 1, 0.32, 1] }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Gráfico de dona en SVG con métrica central y leyenda de porcentajes.
 *
 * @param segments - Segmentos proporcionales que conforman la circunferencia.
 * @param centerValue - Valor destacado en el centro de la dona.
 * @param centerLabel - Etiqueta descriptiva bajo el valor central.
 */
export function DonutChart({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: { label: string; value: number; color: string }[];
  centerValue: string | number;
  centerLabel: string;
}) {
  const size = 148;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;

  // Offsets acumulados precalculados (sin mutar variables durante el render).
  const arcs: { arc: number; offset: number; color: string }[] = [];
  segments.reduce((acc, seg) => {
    const percent = seg.value / total;
    arcs.push({ arc: circumference * percent, offset: acc * circumference, color: seg.color });
    return acc + percent;
  }, 0);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* Rotado -90° para que el primer segmento inicie arriba (las 12 en punto). */}
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            className="stroke-stone-200 dark:stroke-stone-800"
            strokeWidth={strokeWidth}
          />
          {arcs.map((a, i) => (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={a.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${a.arc} ${circumference}`}
              strokeDashoffset={-a.offset}
              initial={{ strokeDasharray: `0 ${circumference}` }}
              animate={{ strokeDasharray: `${a.arc} ${circumference}` }}
              transition={{ duration: 0.45, delay: Math.min(0.05 + i * 0.06, 0.25), ease: [0.23, 1, 0.32, 1] }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-stone-900 dark:text-white font-display font-extrabold text-xl">
            {centerValue}
          </span>
          <span className="text-stone-500 dark:text-stone-500 text-[10px] font-medium">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="w-full space-y-2">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="text-xs text-stone-500 dark:text-stone-400 truncate">{seg.label}</span>
            </div>
            <span className="text-xs font-bold text-stone-700 dark:text-stone-200 shrink-0">
              {Math.round((seg.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
