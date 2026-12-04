import { describe, expect, it } from 'vitest';
import { crearGrafo, grafo } from '../data/grafo';
import { efectos } from './efectos';
import { PROTOTIPO } from './prototipo.fixture';

const ordenar = (r: { afectados: string[]; preservados: string[]; enRiesgo: string[] }) => ({
  afectados: [...r.afectados].sort(),
  enRiesgo: [...r.enRiesgo].sort(),
  preservados: [...r.preservados].sort(),
});

// Las condiciones del prototipo son todas de segmento; las de raíz y plexo (Fase 2) se prueban aparte.
const deSegmento = grafo.condiciones.filter((c) => 'segmento' in c.lugar);

describe('efectos() reproduce el prototipo', () => {
  it('hay 32 condiciones de segmento y todas tienen referencia', () => {
    expect(deSegmento).toHaveLength(32);
    expect(Object.keys(PROTOTIPO).sort()).toEqual(deSegmento.map((c) => c.id).sort());
  });

  for (const c of deSegmento) {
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

});

describe('efectos() · reflejos: fallan si la lesión está por encima de su músculo', () => {
  const reflejos = (id: string) => {
    const c = grafo.condiciones.find((x) => x.id === id)!;
    return ordenar(efectos(c, grafo).reflejos);
  };
  const r = (afectados: string[], enRiesgo: string[], preservados: string[]) => ({ afectados, enRiesgo, preservados });

  it('radial en la axila: tricipital y estilorradial fallan', () => {
    expect(reflejos('i-radial-axila')).toEqual(r(['rf-estilorradial', 'rf-tricipital'], [], []));
  });
  it('surco espiral: tricipital normal, estilorradial falla', () => {
    expect(reflejos('i-radial-surco-espiral')).toEqual(r(['rf-estilorradial'], [], ['rf-tricipital']));
  });
  it('interóseo posterior (Frohse): los dos reflejos del radial normales', () => {
    expect(reflejos('i-arcada-frohse')).toEqual(r([], [], ['rf-estilorradial', 'rf-tricipital']));
  });
  it('musculocutáneo en la axila: bicipital falla', () => {
    expect(reflejos('i-musculocutaneo-axila')).toEqual(r(['rf-bicipital'], [], []));
  });
  it('cutáneo lateral del antebrazo en el codo: bicipital normal', () => {
    expect(reflejos('i-cutaneo-lateral-antebrazo-codo')).toEqual(r([], [], ['rf-bicipital']));
  });
  it('nervios sin reflejo propio (mediano, cubital, axilar): lista vacía', () => {
    for (const id of ['i-tunel-carpiano', 'i-tunel-cubital', 'i-espacio-cuadrilatero']) {
      expect(reflejos(id)).toEqual(r([], [], []));
    }
  });
  it('si el músculo está en riesgo, el reflejo también', () => {
    const c = { ...grafo.condiciones.find((x) => x.id === 'i-musculocutaneo-axila')!, enRiesgoSinDeficit: true };
    expect(ordenar(efectos(c, grafo).reflejos)).toEqual(r([], ['rf-bicipital'], []));
  });
});
