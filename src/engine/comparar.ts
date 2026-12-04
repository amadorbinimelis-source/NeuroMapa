/**
 * comparar(a, b) → qué hallazgos separan dos condiciones (p. ej., «C6 frente a túnel carpiano»).
 * Sale entero de efectos(): no hay nada escrito a mano. Decisión P2.2 (Amador): un músculo o reflejo que una
 * condición no menciona cuenta como normal en ella (el bíceps en el túnel carpiano).
 * La sensibilidad no se cruza por ID: una raíz da un dermatoma y un nervio, su territorio cutáneo.
 */
import type { Condicion } from '../../schema/index';
import type { Grafo } from '../data/grafo';
import { efectos, type Reparto } from './efectos';

export type EstadoHallazgo = 'afectado' | 'enRiesgo' | 'normal';

export type FilaComparacion = {
  tipo: 'musculo' | 'reflejo';
  id: string;
  a: EstadoHallazgo;
  b: EstadoHallazgo;
  /** Prueba de fuerza del músculo (data/musculos.json · pruebaFuerza), si existe. */
  prueba: string | null;
};

export type Comparacion = {
  /** Estado distinto en A y en B. Primero los claros (afectado frente a normal). */
  diferencian: FilaComparacion[];
  /** Alterado en las dos, con el mismo estado. */
  comparten: FilaComparacion[];
  /** Sensibilidad alterada (afectada o en riesgo) en cada una: territorios cutáneos y dermatomas. */
  sensibilidad: { a: string[]; b: string[] };
};

const estadoEn = (r: Reparto, id: string): EstadoHallazgo =>
  r.afectados.includes(id) ? 'afectado' : r.enRiesgo.includes(id) ? 'enRiesgo' : 'normal';

const alterados = (r: Reparto) => [...r.afectados, ...r.enRiesgo];

/** 0: afectado frente a normal (separa con claridad); 1: interviene un «en riesgo». */
const claridad = (f: FilaComparacion) => (f.a !== 'enRiesgo' && f.b !== 'enRiesgo' ? 0 : 1);

export function comparar(a: Condicion, b: Condicion, g: Grafo): Comparacion {
  const ea = efectos(a, g);
  const eb = efectos(b, g);
  const filas: FilaComparacion[] = [];

  // Músculos que alguna de las dos altera, en el orden de data/musculos.json.
  const musculos = new Set([...alterados(ea.musculos), ...alterados(eb.musculos)]);
  for (const m of g.musculos) {
    if (!musculos.has(m.id)) continue;
    filas.push({ tipo: 'musculo', id: m.id, a: estadoEn(ea.musculos, m.id), b: estadoEn(eb.musculos, m.id), prueba: m.pruebaFuerza });
  }
  const reflejos = new Set([...alterados(ea.reflejos), ...alterados(eb.reflejos)]);
  for (const rf of g.reflejos) {
    if (!reflejos.has(rf.id)) continue;
    filas.push({ tipo: 'reflejo', id: rf.id, a: estadoEn(ea.reflejos, rf.id), b: estadoEn(eb.reflejos, rf.id), prueba: null });
  }

  const diferencian = filas.filter((f) => f.a !== f.b);
  diferencian.sort((x, y) => claridad(x) - claridad(y)); // sort estable: dentro de cada grupo, orden de data/

  return {
    diferencian,
    comparten: filas.filter((f) => f.a === f.b),
    sensibilidad: {
      a: [...alterados(ea.territorios), ...alterados(ea.dermatomas)],
      b: [...alterados(eb.territorios), ...alterados(eb.dermatomas)],
    },
  };
}
