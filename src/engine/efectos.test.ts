import { describe, expect, it } from 'vitest';
import { crearGrafo, grafo } from '../data/grafo';
import { efectos } from './efectos';
import { PROTOTIPO } from './prototipo.fixture';

const ordenar = (r: { afectados: string[]; preservados: string[]; enRiesgo: string[] }) => ({
  afectados: [...r.afectados].sort(),
  enRiesgo: [...r.enRiesgo].sort(),
  preservados: [...r.preservados].sort(),
});

describe('efectos() reproduce el prototipo', () => {
  it('hay 32 condiciones y todas tienen referencia', () => {
    expect(grafo.condiciones).toHaveLength(32);
    expect(Object.keys(PROTOTIPO).sort()).toEqual(grafo.condiciones.map((c) => c.id).sort());
  });

  for (const c of grafo.condiciones) {
    it(c.id, () => {
      const e = efectos(c, grafo);
      const esperado = PROTOTIPO[c.id];
      expect(ordenar(e.musculos)).toEqual(ordenar(esperado.musculos));
      expect(ordenar(e.territorios)).toEqual(ordenar(esperado.territorios));
    });
  }
});

describe('efectos() se calcula desde la anatomía', () => {
  it('si el interóseo anterior naciera más distal, la arcada del FDS lo afectaría', () => {
    const arcada = grafo.condiciones.find((c) => c.id === 'i-arcada-fcs')!;
    expect(efectos(arcada, grafo).musculos.afectados).not.toContain('m-flexor-largo-pulgar');

    // Copia de los datos con la rama movida de 478 a 560 (la arcada está en 505). No toca data/.
    const nervios = grafo.nervios.map((n) =>
      n.id !== 'n-mediano'
        ? n
        : { ...n, segmentos: n.segmentos.map((s) => (s.id === 's-interoseo-anterior' ? { ...s, origenPos: 560, desde: 560 } : s)) },
    );
    const g2 = crearGrafo({ ...grafo, nervios });
    const e = efectos(arcada, g2).musculos.afectados;
    expect(e).toContain('m-flexor-largo-pulgar');
    expect(e).toContain('m-pronador-cuadrado');
  });

  it('una lesión de raíz o plexo avisa de que llega en la Fase 2', () => {
    const c = { ...grafo.condiciones[0], lugar: { raiz: 'r-c6' } };
    expect(() => efectos(c, grafo)).toThrow(/Fase 2/);
  });

  it('los reflejos quedan vacíos en lesiones de segmento (⚠ pendiente de decidir)', () => {
    const r = efectos(grafo.condiciones[0], grafo).reflejos;
    expect(r).toEqual({ afectados: [], preservados: [], enRiesgo: [] });
  });
});
