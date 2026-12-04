/**
 * candidatas(músculo | zona) → condiciones que pueden afectarlo: el razonamiento inverso de efectos().
 * Una condición es candidata si su lugar está en el camino del nervio hacia ese músculo o territorio,
 * en su punto de inervación o más proximal.
 */
import type { Condicion, Segmento } from '../../schema/index';
import type { Grafo } from '../data/grafo';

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
  throw new Error(`candidatas: «${objetivo}» no es un músculo, un territorio ni una zona`);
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
  // De momento solo lugares de tipo segmento; raíz y plexo llegan en la Fase 2.
  return g.condiciones.filter((c) => {
    const l = c.lugar;
    if (!('segmento' in l)) return false;
    const hasta = tramos.get(l.segmento);
    return hasta !== undefined && l.pos <= hasta;
  });
}
