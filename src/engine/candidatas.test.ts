import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import { candidatas } from './candidatas';
import { efectos } from './efectos';

const ids = (objetivo: string) => candidatas(objetivo, grafo).map((c) => c.id);
/** Solo las lesiones de nervio (segmento), sin las de raíz y plexo. */
const idsNervio = (objetivo: string) =>
  candidatas(objetivo, grafo).filter((c) => 'segmento' in c.lugar).map((c) => c.id);

describe('candidatas()', () => {
  it('FLP: todo lo proximal en el mediano y el interóseo anterior; nada distal', () => {
    expect(idsNervio('m-flexor-largo-pulgar')).toEqual([
      'i-mediano-brazo', 'i-ligamento-struthers', 'i-lacertus-fibrosus', 'i-sindrome-pronador', 'i-interoseo-anterior',
    ]);
  });

  it('FCU: incluye surco y túnel cubital (a menudo preservado, pero posible)', () => {
    expect(idsNervio('m-flexor-cubital-carpo')).toEqual(['i-arcada-struthers-cubital', 'i-surco-retroepitroclear', 'i-tunel-cubital']);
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

  it('zona del cutáneo medial del antebrazo: solo lesiones del tronco inferior (no hay de nervio)', () => {
    expect(ids('z-a-antebrazo-medial')).toEqual(['i-plexopatia-tronco-inferior', 'i-desfiladero-toracico-neurogeno']);
  });

  it('FLP: también las lesiones de sus raíces (C7, C8) y del tronco inferior, no las de C6 ni Erb', () => {
    const c = ids('m-flexor-largo-pulgar');
    expect(c).toEqual(expect.arrayContaining(['i-radiculopatia-c7', 'i-radiculopatia-c8', 'i-plexopatia-tronco-inferior']));
    expect(c).not.toContain('i-radiculopatia-c6');
    expect(c).not.toContain('i-plexopatia-tronco-superior');
  });

  it('una zona del mapa de dermatomas apunta a su radiculopatía', () => {
    expect(ids('z-a-dermatoma-c6')).toEqual(['i-radiculopatia-c6']);
  });

  it('es exactamente el inverso de efectos() para todos los músculos y territorios', () => {
    const objetivos = [...grafo.musculos.map((m) => m.id), ...grafo.territorios.map((t) => t.id)];
    for (const o of objetivos) {
      const esperado = grafo.condiciones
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
