/**
 * Coordenadas de dibujo del mapa esquemático del nervio (decisión P1.4).
 * Esto NO es anatomía: solo dice dónde se pinta cada cosa. La anatomía (qué sale de dónde y a qué pos)
 * se lee de data/. Si cambia la anatomía, el dibujo se recoloca solo; si cambia el dibujo, la anatomía no.
 */

/** Nervios con pestaña en el Atlas, en este orden. Los demás (cutáneos del cordón medial, intercostobraquial)
 *  se abren como «territorio de referencia» desde el mapa corporal. */
export const NERVIOS_CON_PESTANA = ['n-musculocutaneo', 'n-axilar', 'n-mediano', 'n-cubital', 'n-radial'] as const;

/** Posición horizontal de los dos carriles (unidades del SVG). */
export const CARRIL_X = { centro: 500, lateral: 680 } as const;
export type Carril = keyof typeof CARRIL_X;
export type Lado = 'izquierda' | 'derecha';

/** Dónde se dibuja cada rama. El segmento principal va siempre en el carril central y no hace falta listarlo. */
export type DibujoSegmento = {
  carril: Carril;
  /** Lado del rótulo vertical con el nombre de la rama. Por defecto: derecha en el centro, izquierda en el lateral. */
  ladoRotulo?: Lado;
};

export const SEGMENTOS: Record<string, DibujoSegmento> = {
  's-musculocutaneo-cutaneo-lateral': { carril: 'centro' },
  's-axilar-anterior': { carril: 'centro' },
  's-axilar-posterior': { carril: 'lateral' },
  's-interoseo-anterior': { carril: 'lateral' },
  's-mediano-recurrente': { carril: 'lateral' },
  's-cubital-superficial': { carril: 'centro' },
  's-cubital-profunda': { carril: 'lateral' },
  's-radial-superficial': { carril: 'centro', ladoRotulo: 'izquierda' },
  's-interoseo-posterior': { carril: 'lateral' },
};

/** Excepciones del lado del rótulo de una interfase (por defecto: derecha en el centro, izquierda en el lateral). */
export const LADO_ROTULO_CONDICION: Record<string, Lado> = {
  'i-guyon-zona-3': 'izquierda',
};

/** Medidas del dibujo. */
export const MEDIDAS = {
  inicioY: 40, // el origen del nervio se dibuja aquí (pos 0 queda debajo)
  desvioRama: 15, // lo que baja una rama lateral mientras se separa del tronco
  separacionPastilla: 90, // distancia horizontal entre el nervio y las pastillas
  altoPastilla: 26,
  huecoPastillas: 38, // separación vertical mínima entre pastillas del mismo lado
  fuentePastilla: 16,
  fuenteRaices: 12,
  fuenteRotulo: 14,
} as const;
