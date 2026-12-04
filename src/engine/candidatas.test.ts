import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import { candidatas } from './candidatas';
import { efectos } from './efectos';

const ids = (objetivo: string) => candidatas(objetivo, grafo).map((c) => c.id);

describe('candidatas()', () => {
  it('FLP: todo lo proximal en el mediano y el interóseo anterior; nada distal', () => {
    expect(ids('m-flexor-largo-pulgar')).toEqual([
      'i-mediano-brazo', 'i-ligamento-struthers', 'i-lacertus-fibrosus', 'i-sindrome-pronador', 'i-interoseo-anterior',
    ]);
  });

  it('FCU: incluye surco y túnel cubital (a menudo preservado, pero posible)', () => {
    expect(ids('m-flexor-cubital-carpo')).toEqual(['i-arcada-struthers-cubital', 'i-surco-retroepitroclear', 'i-tunel-cubital']);
  });

  it('palmar corto: rama superficial, Guyon zona I y III; no la rama profunda', () => {
    const c = ids('m-palmar-corto');
    expect(c).toContain('i-guyon-zona-1');
    expect(c).toContain('i-guyon-zona-3');
    expect(c).not.toContain('i-guyon-zona-2');
    expect(c).not.toContain('i-cubital-gancho-ganchoso');
  });

  it('zona dorsal cubital de la mano: codo sí, Guyon no', () => {
    const c = ids('z-p-dorso-mano-medial');
    expect(c).toContain('i-tunel-cubital');
    expect(c).not.toContain('i-guyon-zona-1');
  });

  it('una zona sin nervio con condiciones no tiene candidatas', () => {
    expect(ids('z-a-antebrazo-medial')).toEqual([]);
  });

  it('es exactamente el inverso de efectos() para todos los músculos y territorios', () => {
    const objetivos = [...grafo.musculos.map((m) => m.id), ...grafo.territorios.map((t) => t.id)];
    for (const o of objetivos) {
      // De momento candidatas() solo razona con lesiones de segmento (raíz y plexo: pendiente).
      const esperado = grafo.condiciones
        .filter((c) => 'segmento' in c.lugar)
        .filter((c) => {
          const e = efectos(c, grafo);
          const r = o.startsWith('m-') ? e.musculos : e.territorios;
          return r.afectados.includes(o) || r.enRiesgo.includes(o);
        })
        .map((c) => c.id);
      expect(ids(o), o).toEqual(esperado);
    }
  });
});
