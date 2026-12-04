/**
 * siguienteTest(ranking, hallazgos) → qué explorar ahora (07 · P3.1).
 * 1) Entre lo no explorado (músculos, reflejos y zonas), lo que separa con seguridad la 1.ª opción de la 2.ª,
 *    puntuando también si separa 1.ª-3.ª y 2.ª-3.ª (3 · 2 · 1). «Posible» no separa.
 *    A igualdad: músculo con prueba de fuerza definida, luego reflejo, luego zona.
 * 2) Si nada del grafo separa la 1.ª de la 2.ª: un test de provocación o neurodinámico de los hallazgosClave
 *    de una de las dos que no esté en la otra.
 * 3) Si tampoco: lo que mejor separe a las demás, o null.
 */
import type { Hallazgo } from '../../schema/index';
import type { Grafo } from '../data/grafo';
import { esperado, type Esperado, type Resultado } from './localizar';

export type Sugerencia =
  | {
      tipo: 'hallazgo';
      /** m-, rf- o z-. */
      objetivo: string;
      /** Prueba de fuerza del músculo, si existe. */
      prueba: string | null;
      /** Qué espera cada una de las primeras opciones. */
      predicciones: { condicion: string; esperado: Esperado }[];
    }
  | {
      tipo: 'test';
      test: string;
      /** Condición a la que apoya si sale positivo. */
      apoya: string;
      /** Opción con la que la separa. */
      frente: string;
    };

const PESOS_PAR: [number, number, number][] = [
  [0, 1, 3],
  [0, 2, 2],
  [1, 2, 1],
];

export function siguienteTest(ranking: Resultado[], hallazgos: Hallazgo[], g: Grafo): Sugerencia | null {
  const top = ranking.slice(0, 3).map((r) => g.condiciones.find((c) => c.id === r.condicion)!);
  if (top.length < 2) return null;
  const vistos = new Set(hallazgos.map((h) => h.objetivo));

  const objetivos = [...g.musculos.map((m) => m.id), ...g.reflejos.map((r) => r.id), ...g.zonas.map((z) => z.id)].filter((id) => !vistos.has(id));
  const prioridad = (id: string) => (id.startsWith('m-') ? (g.musculos.find((m) => m.id === id)!.pruebaFuerza ? 0 : 1) : id.startsWith('rf-') ? 2 : 3);
  const separa = (p: Esperado[], i: number, j: number) => i < p.length && j < p.length && p[i] !== 'posible' && p[j] !== 'posible' && p[i] !== p[j];

  const candidatos = objetivos
    .map((objetivo) => {
      const p = top.map((c) => esperado(c, objetivo, g));
      const valor = PESOS_PAR.reduce((s, [i, j, w]) => s + (separa(p, i, j) ? w : 0), 0);
      return { objetivo, p, valor, separa01: separa(p, 0, 1) };
    })
    .filter((x) => x.valor > 0)
    .sort((a, b) => b.valor - a.valor || prioridad(a.objetivo) - prioridad(b.objetivo));

  const comoSugerencia = (x: (typeof candidatos)[number]): Sugerencia => ({
    tipo: 'hallazgo',
    objetivo: x.objetivo,
    prueba: g.musculos.find((m) => m.id === x.objetivo)?.pruebaFuerza ?? null,
    predicciones: top.map((c, i) => ({ condicion: c.id, esperado: x.p[i] })),
  });

  const primero = candidatos.find((x) => x.separa01);
  if (primero) return comoSugerencia(primero);

  // Nada del grafo separa 1.ª y 2.ª: test clínico de una que no esté en la otra.
  const clinico = (id: string) => ['provocacion', 'neurodinamico'].includes(g.tests.find((t) => t.id === id)?.tipo ?? '');
  const [a, b] = top;
  for (const [x, y] of [[a, b], [b, a]]) {
    const t = x.hallazgosClave.map((k) => k.test).find((id) => clinico(id) && !vistos.has(id) && !y.hallazgosClave.some((k) => k.test === id));
    if (t) return { tipo: 'test', test: t, apoya: x.id, frente: y.id };
  }
  return candidatos[0] ? comoSugerencia(candidatos[0]) : null;
}
