/**
 * Coordenadas de dibujo del diagrama del plexo braquial (vista Raíces). No es anatomía (decisión P1.4):
 * qué sale de qué se lee de data/plexo.json («de») y de data/nervios/ («origen»). Aquí solo se decide
 * dónde va cada caja. Esquema de izquierda (raíces) a derecha (nervios), miembro superior derecho.
 * Unidades: x en 0–ANCHO; y en las mismas unidades (el lienzo mantiene la proporción).
 */

export const LIENZO_PLEXO = { ancho: 360, alto: 790 } as const;

/** Altura de las cabeceras de columna. */
export const CABECERA_Y = 18;

/** x de cada columna. Los nervios: punto en `nervio` y rótulo a su derecha. */
export const COLUMNAS = { raiz: 22, tronco: 72, division: 118, cordon: 162, nervio: 200 } as const;

/** Separación entre filas de nervios (≥ 44 px de objetivo táctil en un móvil de 360–390 px). */
const FILA = 46;
const PRIMERA_FILA = 60;

/**
 * Orden de los nervios de arriba abajo: los que salen de las raíces y del tronco superior, luego los del cordón
 * lateral, medial y posterior (así se cruzan pocas líneas). El torácico largo va arriba, cerca de sus raíces.
 */
export const ORDEN_NERVIOS = [
  'n-dorsal-escapula',
  'n-toracico-largo',
  'n-supraescapular',
  'n-subclavio',
  'n-pectoral-lateral',
  'n-musculocutaneo',
  'n-mediano',
  'n-cubital',
  'n-cutaneo-medial-antebrazo',
  'n-cutaneo-medial-brazo',
  'n-pectoral-medial',
  'n-subescapular-superior',
  'n-toracodorsal',
  'n-subescapular-inferior',
  'n-axilar',
  'n-radial',
] as const;

/**
 * Nervios que no se dibujan: el intercostobraquial sale de T2, fuera del plexo braquial (C5–T1).
 * Un test exige que cada nervio de data/ esté en ORDEN_NERVIOS o aquí.
 */
export const NERVIOS_FUERA_DEL_DIAGRAMA = ['n-intercostobraquial'] as const;

/** Raíces que se dibujan (T2 no forma parte del plexo braquial). */
export const RAICES_DIBUJADAS = ['r-c5', 'r-c6', 'r-c7', 'r-c8', 'r-t1'] as const;

/** y de las raíces y de cada elemento del plexo. */
export const Y_PLEXO: Record<string, number> = {
  'r-c5': 190,
  'r-c6': 280,
  'r-c7': 380,
  'r-c8': 480,
  'r-t1': 570,
  'pl-tronco-superior': 235,
  'pl-tronco-medio': 380,
  'pl-tronco-inferior': 525,
  'pl-division-anterior-superior': 268,
  'pl-division-anterior-medio': 340,
  'pl-division-anterior-inferior': 460,
  'pl-division-posterior-superior': 600,
  'pl-division-posterior-medio': 640,
  'pl-division-posterior-inferior': 680,
  'pl-cordon-lateral': 290,
  'pl-cordon-medial': 445,
  'pl-cordon-posterior': 680,
};

/** y de la fila de un nervio. */
export const yNervio = (id: string): number => {
  const i = (ORDEN_NERVIOS as readonly string[]).indexOf(id);
  return i < 0 ? NaN : PRIMERA_FILA + i * FILA;
};
