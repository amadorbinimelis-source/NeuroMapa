import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import { efectos, raicesDePlexo } from './efectos';

const cond = (id: string) => grafo.condiciones.find((c) => c.id === id)!;
const nervioDe = (musculo: string) =>
  grafo.segmento.get(grafo.musculos.find((m) => m.id === musculo)!.inervacion[0].segmento)!.nervio;
const deLesion = (lugar: { raiz: string } | { plexo: string }) => efectos({ ...cond('i-radiculopatia-c6'), lugar }, grafo);

describe('efectos() · lesión de raíz', () => {
  const c6 = efectos(cond('i-radiculopatia-c6'), grafo);

  it('C6 afecta a músculos de varios nervios', () => {
    const nervios = new Set(c6.musculos.afectados.map(nervioDe));
    for (const n of ['n-musculocutaneo', 'n-radial', 'n-mediano']) expect(nervios).toContain(n);
    // Supraespinoso: C5 principal, C6 secundaria → «posible» en C6.
    expect(c6.musculos.enRiesgo).toContain('m-supraespinoso');
  });

  it('C6 frente a túnel carpiano: la eminencia tenar sale preservada', () => {
    for (const m of ['m-abductor-corto-pulgar', 'm-oponente-pulgar']) expect(c6.musculos.preservados).toContain(m);
  });

  it('raíz secundaria → «posible», no debilidad segura (07 · P2.2): C6 y tríceps o dorsal ancho', () => {
    for (const m of ['m-dorsal-ancho', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial']) {
      expect(c6.musculos.enRiesgo, m).toContain(m);
      expect(c6.musculos.afectados, m).not.toContain(m);
    }
    expect(c6.reflejos.afectados).not.toContain('rf-tricipital');
  });

  it('reflejos por sus raíces y sensibilidad por su dermatoma', () => {
    expect(c6.reflejos.afectados.sort()).toEqual(['rf-bicipital', 'rf-estilorradial']);
    expect(c6.dermatomas.afectados).toEqual(['d-c6']);
    expect(c6.territorios.afectados).toEqual([]);
    const c8 = efectos(cond('i-radiculopatia-c8'), grafo);
    expect(c8.reflejos.afectados).toEqual([]);
  });

  it('C7 respeta bíceps y braquiorradial', () => {
    const c7 = efectos(cond('i-radiculopatia-c7'), grafo);
    expect(c7.musculos.preservados).toEqual(expect.arrayContaining(['m-biceps-braquial', 'm-braquiorradial']));
    expect(c7.reflejos.afectados).toEqual(['rf-tricipital']);
  });
});

describe('efectos() · lesión de plexo', () => {
  it('raíces de cada elemento, recorriendo «de»', () => {
    expect([...raicesDePlexo('pl-cordon-lateral', grafo)].sort()).toEqual(['r-c5', 'r-c6', 'r-c7']);
    expect([...raicesDePlexo('pl-cordon-posterior', grafo)].sort()).toEqual(['r-c5', 'r-c6', 'r-c7', 'r-c8', 'r-t1']);
  });

  it('Erb afecta a deltoides, supraespinoso y bíceps, y respeta romboides y serrato (sus nervios salen antes)', () => {
    const e = efectos(cond('i-plexopatia-tronco-superior'), grafo);
    expect(e.musculos.afectados).toEqual(expect.arrayContaining(['m-deltoides-medio', 'm-supraespinoso', 'm-infraespinoso', 'm-biceps-braquial']));
    expect(e.musculos.preservados).toEqual(expect.arrayContaining(['m-romboides-mayor', 'm-romboides-menor', 'm-serrato-anterior', 'm-elevador-escapula']));
    expect(e.reflejos.afectados).toEqual(expect.arrayContaining(['rf-bicipital', 'rf-estilorradial']));
  });

  it('en el plexo solo cuenta la raíz principal (07 · P2.2): Erb respeta el tríceps (C7) y su reflejo', () => {
    const e = efectos(cond('i-plexopatia-tronco-superior'), grafo);
    expect(e.musculos.preservados).toEqual(expect.arrayContaining(['m-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial']));
    expect(e.reflejos.preservados).toContain('rf-tricipital');
  });

  it('cordón lateral: pronador redondo sí, eminencia tenar no; respeta lo que sale antes', () => {
    const e = deLesion({ plexo: 'pl-cordon-lateral' });
    expect(e.musculos.afectados).toContain('m-pronador-redondo');
    expect(e.musculos.preservados).toEqual(expect.arrayContaining(['m-abductor-corto-pulgar', 'm-supraespinoso', 'm-romboides-mayor']));
    expect(e.musculos.afectados).not.toContain('m-deltoides-medio'); // axilar: cordón posterior
  });

  it('inervación doble con un solo nervio lesionado → en riesgo', () => {
    const e = deLesion({ plexo: 'pl-cordon-medial' });
    expect(e.musculos.enRiesgo).toEqual(expect.arrayContaining(['m-pectoral-mayor-esternocostal', 'm-pectoral-menor']));
  });

  it('Klumpke afecta a toda la musculatura intrínseca de la mano y al cutáneo medial del antebrazo', () => {
    const e = efectos(cond('i-plexopatia-tronco-inferior'), grafo);
    expect(e.musculos.afectados).toEqual(
      expect.arrayContaining(['m-abductor-corto-pulgar', 'm-oponente-pulgar', 'm-interoseos', 'm-abductor-menique', 'm-aductor-pulgar']),
    );
    expect(e.territorios.afectados).toContain('ct-cutaneo-medial-antebrazo');
    expect(e.musculos.preservados).toContain('m-deltoides-medio');
  });

  it('nada se escribe a mano: todas las condiciones de raíz y plexo se calculan sin error', () => {
    for (const c of grafo.condiciones.filter((x) => !('segmento' in x.lugar))) {
      expect(efectos(c, grafo).musculos.afectados.length, c.id).toBeGreaterThan(0);
    }
  });
});
