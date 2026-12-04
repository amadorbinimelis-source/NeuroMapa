/**
 * Coordenadas de dibujo del mapa corporal (miembro superior derecho), heredadas del prototipo (decisión P1.4).
 * Cada forma está unida a una zona de data/zonas.json por su ID. Qué nervio o raíz corresponde a cada zona
 * NO se escribe aquí: sale de data/territorios.json y data/dermatomas.json.
 * Coordenadas locales de una figura: lateral = izquierda. La vista posterior se dibuja en espejo.
 */

export const LIENZO = { ancho: 420, alto: 566 } as const;

/** Desplazamiento de cada figura dentro del lienzo. La posterior se refleja horizontalmente. */
export const FIGURAS = {
  anterior: { transform: 'translate(6,0)', etiquetaX: 97 },
  posterior: { transform: 'translate(414,0) scale(-1,1)', etiquetaX: 323 },
} as const;

/** Silueta del miembro: hombro, brazo, antebrazo, palma, dedos y pulgar. */
export const SILUETA: { tipo: 'path' | 'rect'; atributos: Record<string, string | number> }[] = [
  { tipo: 'path', atributos: { d: 'M60,62 C60,32 84,16 104,16 C126,16 141,32 142,58 L140,98 L58,104 Z' } },
  { tipo: 'path', atributos: { d: 'M58,74 C55,124 61,182 67,238 L129,238 C133,182 139,124 141,62 Z' } },
  { tipo: 'path', atributos: { d: 'M66,226 C69,300 77,360 81,404 L119,404 C123,360 129,300 130,226 Z' } },
  { tipo: 'rect', atributos: { x: 73, y: 396, width: 50, height: 62, rx: 13 } },
  { tipo: 'rect', atributos: { x: 74.5, y: 446, width: 10.5, height: 56, rx: 5.2 } },
  { tipo: 'rect', atributos: { x: 86, y: 446, width: 10.5, height: 64, rx: 5.2 } },
  { tipo: 'rect', atributos: { x: 97.5, y: 446, width: 10.5, height: 58, rx: 5.2 } },
  { tipo: 'rect', atributos: { x: 109, y: 446, width: 10, height: 46, rx: 5 } },
  { tipo: 'rect', atributos: { x: 60, y: 402, width: 12.5, height: 52, rx: 6.2, transform: 'rotate(30 73 404)' } },
];

/** Líneas de detalle (pliegue del codo, muñeca, palma). */
export const DETALLES = [
  'M70,236 Q98,244 128,236',
  'M82,398 L118,398',
  'M78,420 Q95,428 112,418',
  'M100,404 Q104,425 98,446',
];

export type Forma = { poligono: string } | { elipse: [cx: number, cy: number, rx: number, ry: number] };

/** Territorios cutáneos de nervio periférico: una forma por zona. */
export const FORMAS_NERVIO: Record<string, Forma> = {
  // Vista anterior
  'z-a-brazo-medial': { poligono: '112,66 146,58 136,234 110,234' },
  'z-a-antebrazo-medial': { poligono: '98,232 134,232 124,402 99,402' },
  'z-a-antebrazo-lateral': { poligono: '60,232 98,232 99,402 78,402' },
  'z-a-brazo-lateral-inferior': { elipse: [68, 182, 11, 40] },
  'z-a-deltoidea': { elipse: [63, 94, 15, 26] },
  'z-a-palma-lateral': { poligono: '72,396 103,396 103,440 72,440' },
  'z-a-palma-medial': { poligono: '103,396 126,396 126,440 103,440' },
  'z-a-dedos-laterales': { poligono: '28,400 72,400 72,440 103,440 103,532 28,532' },
  'z-a-dedos-mediales': { poligono: '103,440 132,440 132,532 103,532' },
  // Vista posterior
  'z-p-brazo-medial': { poligono: '118,66 146,58 136,234 116,234' },
  'z-p-antebrazo-medial': { poligono: '112,232 134,232 124,400 106,400' },
  'z-p-antebrazo-lateral': { poligono: '60,234 84,234 92,400 78,400' },
  'z-p-brazo-posterior': { elipse: [101, 150, 23, 54] },
  'z-p-antebrazo-posterior': { poligono: '84,232 112,232 106,400 92,400' },
  'z-p-brazo-lateral-inferior': { elipse: [66, 184, 10, 38] },
  'z-p-deltoidea': { elipse: [73, 86, 24, 30] },
  'z-p-dorso-mano-lateral': { poligono: '28,396 103,396 103,480 72,480 72,532 28,532' },
  'z-p-puntas-dedos-laterales': { poligono: '72,480 103,480 103,532 72,532' },
  'z-p-dorso-mano-medial': { poligono: '103,396 132,396 132,532 103,532' },
};

/** Dermatomas (dibujo simplificado del prototipo, igual en las dos vistas): forma, color y posición del rótulo. */
const DERM = {
  c5: { poligono: '20,8 112,8 104,150 92,236 20,236', color: '#60a5fa', rotulo: [58, 130] },
  t2: { poligono: '112,8 160,8 160,150 104,150', color: '#94a3b8', rotulo: [132, 92] },
  t1: { poligono: '104,150 160,150 160,300 92,300 92,236', color: '#c4b5fd', rotulo: [126, 230] },
  c6: { poligono: '20,236 92,236 92,300 86,300 86,540 20,540', color: '#34d399', rotulo: [64, 330] },
  c7: { poligono: '86,300 98,300 98,540 86,540', color: '#fbbf24', rotulo: [92, 486] },
  c8: { poligono: '98,300 160,300 160,540 98,540', color: '#f472b6', rotulo: [114, 360] },
} as const;

export type FormaDermatoma = { poligono: string; color: string; rotulo: readonly [number, number] };

export const FORMAS_DERMATOMA: Record<string, FormaDermatoma> = Object.fromEntries(
  Object.entries(DERM).flatMap(([raiz, f]) => [
    [`z-a-dermatoma-${raiz}`, f],
    [`z-p-dermatoma-${raiz}`, f],
  ]),
);

/** Posición de los rótulos «Lat / Med» de cada figura. */
export const ROTULOS_LADO = [
  { clave: 'lateral', x: 36 },
  { clave: 'medial', x: 160 },
  { clave: 'medial', x: 260 },
  { clave: 'lateral', x: 384 },
] as const;
