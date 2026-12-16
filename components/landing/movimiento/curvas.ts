/**
 * Curvas y tiempos de movimiento de la landing.
 *
 * La landing se ve una vez por visita: puede permitirse entradas largas
 * (0,6–1,1 s) y escalonados amplios, siempre con curvas `ease-out` fuertes
 * para que el primer cuadro ya se mueva. Los mismos valores viven como
 * variables CSS en `globals.css` (`--ease-out`, `--ease-in-out`).
 */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** Desaceleración tipo "expo": arranca muy rápido y aterriza suave. */
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Retraso escalonado que se acorta con cada elemento (0, 0.1, 0.17, 0.24…).
 * Un escalonado uniforme se siente mecánico; uno que se comprime se lee como
 * una ola.
 */
export function retrasoOrganico(indice: number, paso = 0.1, base = 0) {
  return base + paso * Math.pow(indice, 0.8);
}

/** Margen de disparo común: la animación empieza un poco antes de entrar del todo. */
export const VIEWPORT_UNA_VEZ = { once: true, margin: "0px 0px -12% 0px" } as const;
