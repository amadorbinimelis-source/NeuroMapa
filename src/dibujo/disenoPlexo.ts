/**
 * Diseño del diagrama del plexo: nodos y líneas. Las conexiones salen del grafo (plexo «de», nervio «origen»);
 * las posiciones, de src/dibujo/plexo.ts.
 */
import type { Grafo } from '../data/grafo';
import { COLUMNAS, ORDEN_NERVIOS, RAICES_DIBUJADAS, Y_PLEXO, yNervio } from './plexo';

export type TipoNodo = 'raiz' | 'tronco' | 'division' | 'cordon' | 'nervio';
export type Nodo = { id: string; tipo: TipoNodo; x: number; y: number };
export type Linea = { de: string; a: string; d: string };

const curva = (a: Nodo, b: Nodo) => {
  const m = (a.x + b.x) / 2;
  return `M${a.x},${a.y} C${m},${a.y} ${m},${b.y} ${b.x},${b.y}`;
};

export function disenoPlexo(g: Grafo): { nodos: Nodo[]; lineas: Linea[] } {
  const nodos: Nodo[] = [
    ...RAICES_DIBUJADAS.map((id) => ({ id, tipo: 'raiz' as const, x: COLUMNAS.raiz, y: Y_PLEXO[id] })),
    ...g.plexo.map((p) => ({ id: p.id, tipo: p.tipo, x: COLUMNAS[p.tipo], y: Y_PLEXO[p.id] })),
    ...ORDEN_NERVIOS.map((id) => ({ id, tipo: 'nervio' as const, x: COLUMNAS.nervio, y: yNervio(id) })),
  ];
  const porId = new Map(nodos.map((n) => [n.id, n]));
  const lineas: Linea[] = [];
  const unir = (de: string, a: string) => {
    const x = porId.get(de);
    const y = porId.get(a);
    if (x && y) lineas.push({ de, a, d: curva(x, y) });
  };
  for (const p of g.plexo) for (const de of p.de) unir(de, p.id);
  for (const id of ORDEN_NERVIOS) for (const de of g.nervios.find((n) => n.id === id)?.origen ?? []) unir(de, id);
  return { nodos, lineas };
}
