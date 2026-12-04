/**
 * candidatas(músculo | territorio | dermatoma | zona) → condiciones que pueden afectarlo: el razonamiento inverso de efectos().
 * Una condición es candidata si su lugar está en el camino del nervio hacia ese músculo o territorio,
 * en su punto de inervación o más proximal.
 */
import type { Condicion, Segmento } from '../../schema/index';
import type { Grafo } from '../data/grafo';
import { efectos } from './efectos';

type Punto = { segmento: string; pos: number };

/** Puntos de inervación del objetivo: m-… (músculo), ct-… (territorio) o z-… (zona del mapa). */
function puntosDe(objetivo: string, g: Grafo): Punto[] {
  if (objetivo.startsWith('m-')) {
    const m = g.musculos.find((x) => x.id === objetivo);
    if (!m) throw new Error(`candidatas: músculo desconocido «${objetivo}»`);
    return m.inervacion;
  }
  if (objetivo.startsWith('ct-') || objetivo.startsWith('z-')) {
    const ts = g.territorios.filter((t) => t.id === objetivo || t.zonas.includes(objetivo));
    if (objetivo.startsWith('ct-') && ts.length === 0) throw new Error(`candidatas: territorio desconocido «${objetivo}»`);
    return ts.map((t) => ({ segmento: t.segmento, pos: t.pos }));
  }
  if (objetivo.startsWith('d-')) return [];
  throw new Error(`candidatas: «${objetivo}» no es un músculo, un territorio, un dermatoma ni una zona`);
}

/** Camino desde el punto hacia proximal: segmento → hasta qué pos llega en él. */
function camino(p: Punto, g: Grafo): Map<string, number> {
  const tramos = new Map<string, number>();
  let segmento: string | null = p.segmento;
  let hasta = p.pos;
  while (segmento) {
    const s: Segmento | undefined = g.segmento.get(segmento)?.segmento;
    if (!s) break;
    tramos.set(segmento, Math.max(hasta, tramos.get(segmento) ?? -1));
    hasta = s.origenPos ?? s.desde;
    segmento = s.padre;
  }
  return tramos;
}

export function candidatas(objetivo: string, g: Grafo): Condicion[] {
  const tramos = new Map<string, number>();
  for (const p of puntosDe(objetivo, g)) {
    for (const [seg, hasta] of camino(p, g)) tramos.set(seg, Math.max(hasta, tramos.get(seg) ?? -1));
  }
  // Dermatomas que contienen el objetivo (un d-… o una zona del mapa de dermatomas).
  const dermatomas = new Set(g.dermatomas.filter((d) => d.id === objetivo || d.zonas.includes(objetivo)).map((d) => d.id));
  const territorios = new Set(g.territorios.filter((t) => t.id === objetivo || t.zonas.includes(objetivo)).map((t) => t.id));

  return g.condiciones.filter((c) => {
    const l = c.lugar;
    if ('segmento' in l) {
      const hasta = tramos.get(l.segmento);
      return hasta !== undefined && l.pos <= hasta;
    }
    // Raíz y plexo: se pregunta directamente a efectos() (son pocas y el cálculo es barato).
    const e = efectos(c, g);
    const toca = (r: { afectados: string[]; enRiesgo: string[] }, ids: Set<string>) =>
      [...r.afectados, ...r.enRiesgo].some((x) => ids.has(x));
    if (objetivo.startsWith('m-')) return toca(e.musculos, new Set([objetivo]));
    return toca(e.territorios, territorios) || toca(e.dermatomas, dermatomas);
  });
}
