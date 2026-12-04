/**
 * efectos(condicion) → qué músculos, territorios y reflejos afecta una lesión (02_modelo_de_datos.md · Motor).
 * Se calcula a partir de la anatomía: nada de lo que devuelve está escrito a mano en la condición.
 */
import type { Condicion } from '../../schema/index';
import type { Grafo } from '../data/grafo';

/** IDs repartidos en tres grupos. «enRiesgo» = en riesgo / a menudo preservado. */
export type Reparto = { afectados: string[]; preservados: string[]; enRiesgo: string[] };
export type Efectos = { musculos: Reparto; territorios: Reparto; reflejos: Reparto };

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
  if (!('segmento' in lugar)) {
    throw new Error(`efectos(${condicion.id}): las lesiones de raíz y de plexo llegan en la Fase 2`);
  }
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

  return {
    musculos: repartir(g.musculos.map((m) => ({ id: m.id, puntos: m.inervacion }))),
    territorios: repartir(g.territorios.map((t) => ({ id: t.id, puntos: [{ segmento: t.segmento, pos: t.pos }] }))),
    // ⚠ revisar: un reflejo solo indica su nervio, no un punto del nervio, así que en una lesión de
    // segmento no se puede calcular. Queda vacío hasta decidir cómo enlazarlo (p. ej., con su músculo).
    reflejos: { afectados: [], preservados: [], enRiesgo: [] },
  };
}
