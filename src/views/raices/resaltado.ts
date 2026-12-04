/**
 * Qué se colorea en el diagrama del plexo. Todo sale del grafo y de efectos(); aquí no hay anatomía escrita.
 */
import type { Condicion } from '../../../schema/index';
import type { Grafo } from '../../data/grafo';
import { efectos, elementosDistales, raicesDePlexo } from '../../engine/efectos';
import { ORDEN_NERVIOS } from '../../dibujo/plexo';

/** route: recorrido (azul); aff: afectado (rojo); risk: en riesgo (ámbar). */
export type Marca = 'route' | 'aff' | 'risk';
export type Resaltado = Map<string, Marca>;

const nervioDe = (segmento: string, g: Grafo) => g.segmento.get(segmento)?.nervio ?? '';

/** Raíces que lleva un nodo: la propia raíz, las de un elemento del plexo o las de un nervio. */
export function raicesDeNodo(id: string, g: Grafo): Set<string> {
  if (id.startsWith('r-')) return new Set([id]);
  if (id.startsWith('pl-')) return raicesDePlexo(id, g);
  return new Set(g.nervios.find((n) => n.id === id)?.raices ?? []);
}

/** Recorrido de una raíz: los elementos del plexo que la llevan y los nervios que tienen esa raíz. */
export function recorridoRaiz(raiz: string, g: Grafo, marca: Marca = 'route'): Resaltado {
  const r: Resaltado = new Map([[raiz, marca]]);
  for (const p of g.plexo) if (raicesDePlexo(p.id, g).has(raiz)) r.set(p.id, marca);
  for (const id of ORDEN_NERVIOS) if (g.nervios.find((n) => n.id === id)?.raices.includes(raiz)) r.set(id, marca);
  return r;
}

/** Antecesores de un nodo (por «de» del plexo y «origen» del nervio), él incluido. */
export function antecesores(id: string, g: Grafo): Set<string> {
  const salida = new Set<string>();
  const subir = (x: string) => {
    if (salida.has(x)) return;
    salida.add(x);
    const padres = x.startsWith('n-') ? g.nervios.find((n) => n.id === x)?.origen : g.plexo.find((p) => p.id === x)?.de;
    for (const p of padres ?? []) subir(p);
  };
  subir(id);
  return salida;
}

/** Recorrido de un nodo en «Recorrido»: raíz → su recorrido; elemento o nervio → de dónde viene (y, si es un elemento, los nervios que salen de él). */
export function recorridoNodo(id: string, g: Grafo): Resaltado {
  if (id.startsWith('r-')) return recorridoRaiz(id, g);
  const r: Resaltado = new Map();
  for (const x of antecesores(id, g)) r.set(x, 'route');
  if (id.startsWith('pl-')) for (const n of g.nervios) if (n.origen.includes(id)) r.set(n.id, 'route');
  return r;
}

/**
 * Lesión: raíz → todo su recorrido en rojo; plexo → el elemento y lo que está por debajo y comparte raíz, y los
 * nervios según efectos() (rojo si afecta a algo suyo, ámbar si solo hay riesgo); nervio periférico → ese nervio.
 */
export function resaltadoLesion(c: Condicion, g: Grafo): Resaltado {
  const l = c.lugar;
  if ('raiz' in l) return recorridoRaiz(l.raiz, g, 'aff');
  if ('segmento' in l) return new Map([[nervioDe(l.segmento, g), 'aff']]);

  const r: Resaltado = new Map();
  const raices = raicesDePlexo(l.plexo, g);
  for (const x of elementosDistales(l.plexo, g)) {
    if ([...raicesDePlexo(x, g)].some((y) => raices.has(y))) r.set(x, 'aff');
  }
  const e = efectos(c, g);
  const nerviosDe = (ids: string[]) => {
    const s = new Set<string>();
    for (const id of ids) {
      const m = g.musculos.find((x) => x.id === id);
      if (m) for (const p of m.inervacion) s.add(nervioDe(p.segmento, g));
      const t = g.territorios.find((x) => x.id === id);
      if (t) s.add(nervioDe(t.segmento, g));
    }
    return s;
  };
  const afectados = nerviosDe([...e.musculos.afectados, ...e.territorios.afectados]);
  const enRiesgo = nerviosDe([...e.musculos.enRiesgo, ...e.territorios.enRiesgo]);
  for (const id of ORDEN_NERVIOS) {
    if (afectados.has(id)) r.set(id, 'aff');
    else if (enRiesgo.has(id)) r.set(id, 'risk');
  }
  return r;
}

const PESO: Record<Marca, number> = { route: 1, risk: 2, aff: 3 };

/** Marca de una línea: la más débil de sus dos extremos (si los dos están marcados). */
export function marcaLinea(de: string, a: string, r: Resaltado): Marca | null {
  const x = r.get(de);
  const y = r.get(a);
  if (!x || !y) return null;
  return PESO[x] <= PESO[y] ? x : y;
}
