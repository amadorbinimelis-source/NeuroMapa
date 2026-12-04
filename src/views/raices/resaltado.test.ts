import { describe, expect, it } from 'vitest';
import { grafo } from '../../data/grafo';
import { recorridoNodo, recorridoRaiz, resaltadoLesion } from './resaltado';

const cond = (id: string) => grafo.condiciones.find((c) => c.id === id)!;

describe('resaltado del diagrama del plexo', () => {
  it('C6: tronco superior, cordones lateral y posterior y los nervios con C6; no el cubital', () => {
    const r = recorridoRaiz('r-c6', grafo);
    for (const id of ['pl-tronco-superior', 'pl-cordon-lateral', 'pl-cordon-posterior', 'n-musculocutaneo', 'n-mediano', 'n-radial']) {
      expect(r.has(id), id).toBe(true);
    }
    for (const id of ['pl-tronco-inferior', 'pl-cordon-medial', 'n-cubital']) expect(r.has(id), id).toBe(false);
  });

  it('un nervio se resalta con su camino hasta las raíces', () => {
    const r = recorridoNodo('n-cubital', grafo);
    for (const id of ['pl-cordon-medial', 'pl-division-anterior-inferior', 'pl-tronco-inferior', 'r-c8', 'r-t1']) expect(r.has(id), id).toBe(true);
    expect(r.has('r-c5')).toBe(false);
  });

  it('Erb: tronco superior y cordones en rojo; respeta el dorsal de la escápula y el cubital', () => {
    const r = resaltadoLesion(cond('i-plexopatia-tronco-superior'), grafo);
    for (const id of ['pl-tronco-superior', 'pl-cordon-lateral', 'pl-cordon-posterior', 'n-musculocutaneo', 'n-axilar', 'n-supraescapular']) {
      expect(r.get(id), id).toBe('aff');
    }
    for (const id of ['r-c5', 'n-dorsal-escapula', 'n-cubital', 'pl-cordon-medial']) expect(r.has(id), id).toBe(false);
  });

  it('lesión de nervio periférico: solo ese nervio', () => {
    expect([...resaltadoLesion(cond('i-tunel-carpiano'), grafo).keys()]).toEqual(['n-mediano']);
  });
});
