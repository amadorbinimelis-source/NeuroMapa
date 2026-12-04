/**
 * localizar(hallazgos) → ranking de localizaciones compatibles (07 · P3.1).
 * Lo que espera cada condición sale de efectos(); aquí no hay anatomía escrita.
 *
 * Por cada hallazgo marcado:
 *  - explica (+1): un hallazgo alterado que la condición espera; si solo lo espera como «posible», +½.
 *  - contradice (−PESO_CONTRADICCION): se esperaba alterado y es normal, o al revés.
 *  - concuerda (0): normal donde se espera normal. Se muestra, pero no suma.
 *  - sin evaluar (0): el hallazgo no dice nada de esa condición.
 * Un test positivo que está en los hallazgosClave de la condición la apoya, pero solo desempata
 * (no suma puntos mientras no tenga LR con fuente). Un test negativo no resta (sin LR−).
 * Orden: puntos ↓, apoyo de tests ↓, déficits predichos sin explorar ↑ (la más económica), prevalencia, orden de data/.
 */
import type { Condicion, Hallazgo } from '../../schema/index';
import type { Grafo } from '../data/grafo';
import { efectos, type Efectos, type Reparto } from './efectos';

/** Parámetros del modelo (no son cifras clínicas). */
export const PESO_CONTRADICCION = 2;
export const PESO_POSIBLE = 0.5;

/** Lo que una condición espera de un hallazgo: alterado, quizá alterado o normal. */
export type Esperado = 'alterado' | 'posible' | 'normal';

export type Resultado = {
  condicion: string;
  puntos: number;
  explica: Hallazgo[];
  /** Hallazgos alterados que la condición solo explica como «posible». */
  explicaPosible: Hallazgo[];
  concuerda: Hallazgo[];
  contradice: Hallazgo[];
  sinEvaluar: Hallazgo[];
  /** Tests positivos de sus hallazgosClave (solo desempatan). */
  apoyoTests: number;
  /** Déficits (músculos y reflejos afectados) que predice y aún no se han explorado. */
  pendientes: number;
};

const ORDEN_PREVALENCIA = ['muy-alta', 'alta', 'media', 'baja', 'rara'];
const rangoPrevalencia = (c: Condicion) => {
  const i = c.prevalenciaRelativa ? ORDEN_PREVALENCIA.indexOf(c.prevalenciaRelativa) : -1;
  return i < 0 ? ORDEN_PREVALENCIA.length : i;
};

const estado = (r: Reparto, id: string): Esperado =>
  r.afectados.includes(id) ? 'alterado' : r.enRiesgo.includes(id) ? 'posible' : 'normal';

/** Combina dos expectativas quedándose con la más fuerte (alterado > posible > normal). */
const masFuerte = (a: Esperado, b: Esperado): Esperado =>
  a === 'alterado' || b === 'alterado' ? 'alterado' : a === 'posible' || b === 'posible' ? 'posible' : 'normal';

/** efectos() de cada condición, calculados una vez por grafo. */
const cache = new WeakMap<Grafo, Map<string, Efectos>>();
export function efectosDe(c: Condicion, g: Grafo): Efectos {
  let m = cache.get(g);
  if (!m) cache.set(g, (m = new Map()));
  let e = m.get(c.id);
  if (!e) m.set(c.id, (e = efectos(c, g)));
  return e;
}

/**
 * Qué espera la condición de un objetivo (m-, rf-, z-). Para las zonas (decisión A de P3.1):
 * lo que diga su territorio o su dermatoma; además, una lesión de raíz deja «posible» una zona de nervio
 * cuyo territorio lleva esa raíz, y una lesión de nervio o plexo deja «posible» una zona de dermatoma si algún
 * territorio afectado lleva esa raíz.
 */
export function esperado(c: Condicion, objetivo: string, g: Grafo): Esperado {
  const e = efectosDe(c, g);
  if (objetivo.startsWith('m-')) return estado(e.musculos, objetivo);
  if (objetivo.startsWith('rf-')) return estado(e.reflejos, objetivo);
  if (!objetivo.startsWith('z-')) throw new Error(`esperado: «${objetivo}» no es un músculo, un reflejo ni una zona`);

  let r: Esperado = 'normal';
  const raiz = 'raiz' in c.lugar ? c.lugar.raiz : null;
  for (const t of g.territorios) {
    if (!t.zonas.includes(objetivo)) continue;
    r = masFuerte(r, estado(e.territorios, t.id));
    if (raiz && t.raices.includes(raiz)) r = masFuerte(r, 'posible');
  }
  const raicesAfectadas = new Set(g.territorios.filter((t) => e.territorios.afectados.includes(t.id)).flatMap((t) => t.raices));
  for (const d of g.dermatomas) {
    if (!d.zonas.includes(objetivo)) continue;
    r = masFuerte(r, estado(e.dermatomas, d.id));
    if (!raiz && raicesAfectadas.has(d.raiz)) r = masFuerte(r, 'posible');
  }
  return r;
}

const esAlterado = (h: Hallazgo) => h.valor === 'debil' || h.valor === 'alterada' || h.valor === 'disminuido' || h.valor === 'positivo';

export function puntuar(c: Condicion, hallazgos: Hallazgo[], g: Grafo): Resultado {
  const r: Resultado = {
    condicion: c.id, puntos: 0, explica: [], explicaPosible: [], concuerda: [], contradice: [], sinEvaluar: [], apoyoTests: 0, pendientes: 0,
  };
  for (const h of hallazgos) {
    if (h.tipo === 'test') {
      if (h.valor === 'positivo' && c.hallazgosClave.some((k) => k.test === h.objetivo)) {
        r.apoyoTests++;
        r.explica.push(h);
      } else r.sinEvaluar.push(h);
      continue;
    }
    const esp = esperado(c, h.objetivo, g);
    if (esAlterado(h)) {
      if (esp === 'alterado') {
        r.puntos += 1;
        r.explica.push(h);
      } else if (esp === 'posible') {
        r.puntos += PESO_POSIBLE;
        r.explicaPosible.push(h);
      } else {
        r.puntos -= PESO_CONTRADICCION;
        r.contradice.push(h);
      }
    } else if (esp === 'alterado') {
      r.puntos -= PESO_CONTRADICCION;
      r.contradice.push(h);
    } else r.concuerda.push(h);
  }
  const vistos = new Set(hallazgos.map((h) => h.objetivo));
  const e = efectosDe(c, g);
  r.pendientes = [...e.musculos.afectados, ...e.reflejos.afectados].filter((x) => !vistos.has(x)).length;
  return r;
}

/** Ranking de localizaciones compatibles: solo las que explican al menos un hallazgo alterado. */
export function localizar(hallazgos: Hallazgo[], g: Grafo): Resultado[] {
  const indice = new Map(g.condiciones.map((c, i) => [c.id, i]));
  const cond = new Map(g.condiciones.map((c) => [c.id, c]));
  return g.condiciones
    .map((c) => puntuar(c, hallazgos, g))
    .filter((r) => r.explica.length + r.explicaPosible.length > 0)
    .sort(
      (a, b) =>
        b.puntos - a.puntos ||
        b.apoyoTests - a.apoyoTests ||
        a.pendientes - b.pendientes ||
        rangoPrevalencia(cond.get(a.condicion)!) - rangoPrevalencia(cond.get(b.condicion)!) ||
        indice.get(a.condicion)! - indice.get(b.condicion)!,
    );
}

/** Nervio de una condición de segmento (null en raíz y plexo). */
const nervioDe = (c: Condicion, g: Grafo) => ('segmento' in c.lugar ? g.segmento.get(c.lugar.segmento)?.nervio ?? null : null);

/**
 * Agrupa los resultados seguidos que empatan (mismos puntos y apoyo de tests) y son del mismo nervio:
 * «nivel compatible: cubital (4 interfases)». Raíz y plexo nunca se agrupan.
 */
export function agrupar(ranking: Resultado[], g: Grafo): Resultado[][] {
  const grupos: Resultado[][] = [];
  const cond = (r: Resultado) => g.condiciones.find((c) => c.id === r.condicion)!;
  for (const r of ranking) {
    const ultimo = grupos[grupos.length - 1];
    const ref = ultimo?.[0];
    const n = nervioDe(cond(r), g);
    if (ref && n && n === nervioDe(cond(ref), g) && ref.puntos === r.puntos && ref.apoyoTests === r.apoyoTests) ultimo.push(r);
    else grupos.push([r]);
  }
  return grupos;
}
