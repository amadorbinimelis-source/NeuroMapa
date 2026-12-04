/**
 * efectos(condicion) → qué músculos, territorios y reflejos afecta una lesión (02_modelo_de_datos.md · Motor).
 * Se calcula a partir de la anatomía: nada de lo que devuelve está escrito a mano en la condición.
 */
import type { Condicion } from '../../schema/index';
import type { Grafo } from '../data/grafo';

/** IDs repartidos en tres grupos. «enRiesgo» = en riesgo / a menudo preservado. */
export type Reparto = { afectados: string[]; preservados: string[]; enRiesgo: string[] };
/** `dermatomas` solo se rellena en lesiones de raíz; en las de nervio y plexo va vacío. */
export type Efectos = { musculos: Reparto; territorios: Reparto; reflejos: Reparto; dermatomas: Reparto };

const vacio = (): Reparto => ({ afectados: [], preservados: [], enRiesgo: [] });

type Punto = { segmento: string; pos: number };

/**
 * Tramos afectados por una lesión en (segmento, pos): el resto de ese segmento desde pos hacia distal
 * y, entero, cada rama que sale en pos o más abajo (con sus sub-ramas). Devuelve segmento → pos inicial.
 * Una lesión justo en el punto de salida de una rama o de un músculo lo afecta (≥), como en el prototipo.
 */
export function tramosAfectados(lugar: Punto, g: Grafo): Map<string, number> {
  const tramos = new Map<string, number>();
  const marcar = (segmento: string, desde: number) => {
    tramos.set(segmento, desde);
    for (const rama of g.ramas.get(segmento) ?? []) {
      if ((rama.origenPos ?? rama.desde) >= desde) marcar(rama.id, rama.desde);
    }
  };
  marcar(lugar.segmento, lugar.pos);
  return tramos;
}

const dentro = (p: Punto, tramos: Map<string, number>) => {
  const desde = tramos.get(p.segmento);
  return desde !== undefined && p.pos >= desde;
};

export function efectos(condicion: Condicion, g: Grafo): Efectos {
  const lugar = condicion.lugar;
  if ('raiz' in lugar) return efectosRaiz(condicion, lugar.raiz, g);
  if ('plexo' in lugar) return efectosPlexo(condicion, lugar.plexo, g);
  const nervio = g.segmento.get(lugar.segmento)?.nervio;
  if (!nervio) throw new Error(`efectos(${condicion.id}): segmento desconocido «${lugar.segmento}»`);

  const tramos = tramosAfectados(lugar, g);
  const delNervio = (p: Punto) => g.segmento.get(p.segmento)?.nervio === nervio;
  const enRiesgoForzado = (id: string) => condicion.enRiesgoSinDeficit === true || condicion.preservaFrecuente.includes(id);

  /** Reparte una lista de entidades con sus puntos de inervación. */
  const repartir = (entidades: { id: string; puntos: Punto[] }[]): Reparto => {
    const r: Reparto = { afectados: [], preservados: [], enRiesgo: [] };
    for (const { id, puntos } of entidades) {
      const propios = puntos.filter(delNervio);
      if (propios.length === 0) continue; // de otro nervio: no se muestra
      const tocados = propios.filter((p) => dentro(p, tramos)).length;
      if (tocados === 0) r.preservados.push(id);
      // ⚠ revisar: con inervación doble y solo una rama lesionada, se marca «en riesgo / a menudo preservado».
      // Hoy ningún músculo de data/ tiene inervación doble.
      else if (enRiesgoForzado(id) || tocados < puntos.length) r.enRiesgo.push(id);
      else r.afectados.push(id);
    }
    return r;
  };

  const musculos = repartir(g.musculos.map((m) => ({ id: m.id, puntos: m.inervacion })));

  // Reflejos del nervio lesionado: siguen a sus músculos. Falla (afectado) si la lesión está por encima
  // de alguno de ellos; «en riesgo» si alguno está en riesgo; si la lesión queda por debajo de todos, normal.
  const reflejos: Reparto = { afectados: [], preservados: [], enRiesgo: [] };
  for (const rf of g.reflejos) {
    if (rf.nervio !== nervio) continue;
    if (rf.musculos.some((m) => musculos.afectados.includes(m))) reflejos.afectados.push(rf.id);
    else if (rf.musculos.some((m) => musculos.enRiesgo.includes(m))) reflejos.enRiesgo.push(rf.id);
    else reflejos.preservados.push(rf.id);
  }

  return {
    musculos,
    territorios: repartir(g.territorios.map((t) => ({ id: t.id, puntos: [{ segmento: t.segmento, pos: t.pos }] }))),
    reflejos,
    dermatomas: vacio(),
  };
}

// ── Raíz y plexo ────────────────────────────────────────────────────────
// Peso de raíz (07 · P2.2, Amador): en una lesión de raíz, la raíz principal da «afectado» y la secundaria,
// «en riesgo / posible». En una lesión de plexo solo cuenta la raíz principal (Erb respeta el tríceps, C7).

const tieneAlguna = (raices: readonly string[], buscadas: Set<string>) => raices.some((r) => buscadas.has(r));
const raicesPrincipales = (m: Grafo['musculos'][number]) => m.raices.filter((r) => r.peso === 'principal').map((r) => r.raiz);

/**
 * Lesión de raíz: afecta a los músculos con esa raíz como principal («en riesgo» si es secundaria), a los reflejos
 * con esa raíz y a su dermatoma.
 * Preservados: el resto de músculos de los nervios que llevan esa raíz (p. ej., C6 → la eminencia tenar
 * del mediano), para poder compararla con una lesión de nervio.
 */
function efectosRaiz(condicion: Condicion, raiz: string, g: Grafo): Efectos {
  const nerviosConRaiz = new Set(g.nervios.filter((n) => n.raices.includes(raiz)).map((n) => n.id));
  const enRiesgoForzado = (id: string) => condicion.enRiesgoSinDeficit === true || condicion.preservaFrecuente.includes(id);

  const musculos = vacio();
  for (const m of g.musculos) {
    const peso = m.raices.find((r) => r.raiz === raiz)?.peso;
    if (peso === 'principal') (enRiesgoForzado(m.id) ? musculos.enRiesgo : musculos.afectados).push(m.id);
    else if (peso === 'secundaria') musculos.enRiesgo.push(m.id);
    else if (m.inervacion.some((p) => nerviosConRaiz.has(g.segmento.get(p.segmento)?.nervio ?? ''))) musculos.preservados.push(m.id);
  }

  const reflejos = vacio();
  for (const rf of g.reflejos) (rf.raices.includes(raiz) ? reflejos.afectados : reflejos.preservados).push(rf.id);

  const dermatomas = vacio();
  for (const d of g.dermatomas) (d.raiz === raiz ? dermatomas.afectados : dermatomas.preservados).push(d.id);

  // La sensibilidad de una raíz se lee en su dermatoma, no en los territorios de los nervios.
  return { musculos, territorios: vacio(), reflejos, dermatomas };
}

/** Raíces que lleva un elemento del plexo, recorriendo «de» hacia arriba. */
export function raicesDePlexo(id: string, g: Grafo): Set<string> {
  const salida = new Set<string>();
  const subir = (x: string) => {
    if (x.startsWith('r-')) salida.add(x);
    else for (const padre of g.plexo.find((p) => p.id === x)?.de ?? []) subir(padre);
  };
  subir(id);
  return salida;
}

/** El elemento y todos los que están por debajo de él (los que lo tienen en su cadena de «de»). */
export function elementosDistales(id: string, g: Grafo): Set<string> {
  const salida = new Set([id]);
  let crece = true;
  while (crece) {
    crece = false;
    for (const p of g.plexo) {
      if (!salida.has(p.id) && p.de.some((d) => salida.has(d))) {
        salida.add(p.id);
        crece = true;
      }
    }
  }
  return salida;
}

/**
 * Lesión de plexo (02 · Motor): 1) raíces del elemento; 2) nervios que salen de él o de elementos distales;
 * 3) en esos nervios, afectado lo que comparte raíz con el elemento (en los músculos, solo su raíz principal).
 * Preservados: lo que comparte raíz pero cuyo nervio sale antes (p. ej., Erb → romboides y serrato) y lo que
 * está en esos nervios sin compartir raíz (p. ej., cordón lateral → eminencia tenar).
 * Inervación doble con solo uno de los nervios lesionado → «en riesgo», como en las lesiones de nervio.
 */
function efectosPlexo(condicion: Condicion, plexo: string, g: Grafo): Efectos {
  const raices = raicesDePlexo(plexo, g);
  const distales = elementosDistales(plexo, g);
  const lesionados = new Set(g.nervios.filter((n) => n.origen.some((o) => distales.has(o))).map((n) => n.id));
  const nervioDe = (segmento: string) => g.segmento.get(segmento)?.nervio ?? '';
  const enRiesgoForzado = (id: string) => condicion.enRiesgoSinDeficit === true || condicion.preservaFrecuente.includes(id);

  const repartir = (entidades: { id: string; raices: readonly string[]; segmentos: string[] }[]): Reparto => {
    const r = vacio();
    for (const e of entidades) {
      const comparte = tieneAlguna(e.raices, raices);
      const tocados = e.segmentos.filter((s) => lesionados.has(nervioDe(s))).length;
      if (comparte && tocados > 0) {
        (enRiesgoForzado(e.id) || tocados < e.segmentos.length ? r.enRiesgo : r.afectados).push(e.id);
      } else if (comparte || tocados > 0) r.preservados.push(e.id);
    }
    return r;
  };

  const musculos = repartir(g.musculos.map((m) => ({ id: m.id, raices: raicesPrincipales(m), segmentos: m.inervacion.map((p) => p.segmento) })));
  const territorios = repartir(g.territorios.map((t) => ({ id: t.id, raices: t.raices, segmentos: [t.segmento] })));

  // Reflejos: siguen a sus músculos, como en las lesiones de nervio.
  const reflejos = vacio();
  for (const rf of g.reflejos) {
    if (rf.musculos.some((m) => musculos.afectados.includes(m))) reflejos.afectados.push(rf.id);
    else if (rf.musculos.some((m) => musculos.enRiesgo.includes(m))) reflejos.enRiesgo.push(rf.id);
    else reflejos.preservados.push(rf.id);
  }

  return { musculos, territorios, reflejos, dermatomas: vacio() };
}
