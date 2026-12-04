import { describe, expect, it } from 'vitest';
import { Hallazgo } from '../schema/index';
import { grafo } from '../src/data/grafo';
import { agrupar, localizar } from '../src/engine/localizar';
import { siguienteTest } from '../src/engine/siguienteTest';
import { CASOS_PRUEBA } from './casos-localizar';

describe('casos de prueba (04 · Fase 3: la correcta primera en ≥ 18 de 20)', () => {
  it('hay 20 casos: ≥ 3 de radiculopatía, ≥ 2 de plexo; todos válidos y con respuesta existente', () => {
    expect(CASOS_PRUEBA).toHaveLength(20);
    const tipo = (id: string) => grafo.condiciones.find((c) => c.id === id)!.lugar;
    expect(CASOS_PRUEBA.filter((c) => 'raiz' in tipo(c.respuesta)).length).toBeGreaterThanOrEqual(3);
    expect(CASOS_PRUEBA.filter((c) => 'plexo' in tipo(c.respuesta)).length).toBeGreaterThanOrEqual(2);
    for (const c of CASOS_PRUEBA) {
      for (const h of c.hallazgos) expect(Hallazgo.safeParse(h).success, `${c.id} · ${h.objetivo}`).toBe(true);
      const ids = new Set([...grafo.musculos, ...grafo.reflejos, ...grafo.zonas, ...grafo.tests].map((x) => x.id));
      for (const h of c.hallazgos) expect(ids.has(h.objetivo), `${c.id} · ${h.objetivo}`).toBe(true);
    }
  });

  const resultados = CASOS_PRUEBA.map((c) => ({ caso: c, ranking: localizar(c.hallazgos, grafo) }));

  it('la respuesta correcta sale primera en al menos 18', () => {
    const fallos = resultados.filter((r) => r.ranking[0]?.condicion !== r.caso.respuesta);
    const informe = fallos.map((r) => `${r.caso.id}: 1.ª ${r.ranking[0]?.condicion}, correcta en ${r.ranking.findIndex((x) => x.condicion === r.caso.respuesta) + 1}.ª`);
    expect(CASOS_PRUEBA.length - fallos.length, informe.join('\n')).toBeGreaterThanOrEqual(18);
  });

  it('la respuesta correcta no queda contradicha en al menos 18', () => {
    const limpios = resultados.filter((r) => r.ranking.find((x) => x.condicion === r.caso.respuesta)?.contradice.length === 0);
    expect(limpios.length).toBeGreaterThanOrEqual(18);
  });
});

describe('localizar() · reglas', () => {
  it('sin hallazgos alterados no hay ranking', () => {
    expect(localizar([{ tipo: 'fuerza', objetivo: 'm-biceps-braquial', valor: 'normal' }], grafo)).toEqual([]);
  });

  it('un test positivo solo desempata: no suma puntos', () => {
    const base: Hallazgo[] = [{ tipo: 'fuerza', objetivo: 'm-abductor-corto-pulgar', valor: 'debil' }];
    const sin = localizar(base, grafo).find((r) => r.condicion === 'i-tunel-carpiano')!;
    const con = localizar([...base, { tipo: 'test', objetivo: 't-phalen', valor: 'positivo' }], grafo).find((r) => r.condicion === 'i-tunel-carpiano')!;
    expect(con.puntos).toBe(sin.puntos);
    expect(con.apoyoTests).toBe(1);
  });

  it('un test negativo no resta (sin LR−)', () => {
    const base: Hallazgo[] = [{ tipo: 'fuerza', objetivo: 'm-abductor-corto-pulgar', valor: 'debil' }];
    const neg = localizar([...base, { tipo: 'test', objetivo: 't-phalen', valor: 'negativo' }], grafo);
    expect(neg.map((r) => r.condicion)).toEqual(localizar(base, grafo).map((r) => r.condicion));
  });

  it('empate: primero la más económica (solo tenar débil → rama recurrente)', () => {
    expect(localizar([{ tipo: 'fuerza', objetivo: 'm-abductor-corto-pulgar', valor: 'debil' }], grafo)[0].condicion).toBe('i-mediano-rama-recurrente');
  });

  it('los puntos del codo del cubital empatados se agrupan como un nivel', () => {
    const h: Hallazgo[] = [
      { tipo: 'fuerza', objetivo: 'm-interoseos', valor: 'debil' },
      { tipo: 'fuerza', objetivo: 'm-flexor-comun-profundo-dedos-iv-v', valor: 'debil' },
    ];
    const [primero] = agrupar(localizar(h, grafo), grafo);
    expect(primero.length).toBeGreaterThan(1);
    expect(new Set(primero.map((r) => grafo.segmento.get((grafo.condiciones.find((c) => c.id === r.condicion)!.lugar as { segmento: string }).segmento)?.nervio))).toEqual(
      new Set(['n-cubital']),
    );
  });
});

describe('siguienteTest()', () => {
  const sugerir = (h: Hallazgo[]) => siguienteTest(localizar(h, grafo), h, grafo);

  it('arcada del FCS frente a túnel carpiano: la palma lateral los separa', () => {
    const s = sugerir([
      { tipo: 'fuerza', objetivo: 'm-abductor-corto-pulgar', valor: 'debil' },
      { tipo: 'fuerza', objetivo: 'm-oponente-pulgar', valor: 'debil' },
      { tipo: 'sensibilidad', objetivo: 'z-a-dedos-laterales', valor: 'alterada' },
      { tipo: 'fuerza', objetivo: 'm-flexor-largo-pulgar', valor: 'normal' },
    ]);
    expect(s).toMatchObject({ tipo: 'hallazgo', objetivo: 'z-a-palma-lateral' });
  });

  it('Klumpke y desfiladero no se separan con el grafo: propone un test clínico', () => {
    const s = sugerir([
      { tipo: 'fuerza', objetivo: 'm-abductor-corto-pulgar', valor: 'debil' },
      { tipo: 'fuerza', objetivo: 'm-interoseos', valor: 'debil' },
      { tipo: 'sensibilidad', objetivo: 'z-a-antebrazo-medial', valor: 'alterada' },
    ]);
    expect(s?.tipo).toBe('test');
    expect(['t-roos', 't-ultt-a']).toContain(s && s.tipo === 'test' ? s.test : '');
  });

  it('nunca propone algo ya explorado', () => {
    for (const c of CASOS_PRUEBA) {
      const s = siguienteTest(localizar(c.hallazgos, grafo), c.hallazgos, grafo);
      if (!s) continue;
      const id = s.tipo === 'test' ? s.test : s.objetivo;
      expect(c.hallazgos.some((h) => h.objetivo === id), c.id).toBe(false);
    }
  });
});
