import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import { comparar } from './comparar';
import { efectos } from './efectos';

const cond = (id: string) => grafo.condiciones.find((c) => c.id === id)!;

describe('comparar() · C6 frente a túnel carpiano (04 · Fase 2, «Hecho cuando»)', () => {
  const r = comparar(cond('i-radiculopatia-c6'), cond('i-tunel-carpiano'), grafo);
  const fila = (id: string) => r.diferencian.find((f) => f.id === id);

  it('el bíceps y los reflejos de C6 separan: afectados en C6, normales en el túnel carpiano', () => {
    expect(fila('m-biceps-braquial')).toMatchObject({ a: 'afectado', b: 'normal' });
    expect(fila('rf-bicipital')).toMatchObject({ a: 'afectado', b: 'normal' });
    expect(fila('rf-estilorradial')).toMatchObject({ a: 'afectado', b: 'normal' });
  });

  it('el tríceps (C6 secundaria) sale como posible, no como afectado', () => {
    expect(fila('m-triceps-cabeza-lateral')).toMatchObject({ a: 'enRiesgo', b: 'normal' });
  });

  it('la eminencia tenar separa en sentido contrario', () => {
    expect(fila('m-abductor-corto-pulgar')).toMatchObject({ a: 'normal', b: 'afectado' });
  });

  it('sensibilidad: dermatoma C6 frente al territorio del mediano', () => {
    expect(r.sensibilidad.a).toEqual(['d-c6']);
    expect(r.sensibilidad.b.length).toBeGreaterThan(0);
    expect(r.sensibilidad.b.every((id) => id.startsWith('ct-'))).toBe(true);
  });
});

describe('comparar() · propiedades', () => {
  const pares = grafo.condiciones.flatMap((a) => a.diferencialCon.map((b) => [a, cond(b)] as const));

  it('sale de efectos(): cada fila coincide con lo que calcula el motor para A y para B', () => {
    for (const [a, b] of pares) {
      const ea = efectos(a, grafo);
      const r = comparar(a, b, grafo);
      for (const f of [...r.diferencian, ...r.comparten]) {
        const grupo = f.tipo === 'musculo' ? ea.musculos : ea.reflejos;
        const esperado = grupo.afectados.includes(f.id) ? 'afectado' : grupo.enRiesgo.includes(f.id) ? 'enRiesgo' : 'normal';
        expect(f.a, `${a.id} · ${f.id}`).toBe(esperado);
      }
    }
  });

  it('es simétrica: comparar(b, a) intercambia las columnas', () => {
    for (const [a, b] of pares) {
      const ab = comparar(a, b, grafo);
      const ba = comparar(b, a, grafo);
      const clave = (f: { id: string; a: string; b: string }) => `${f.id}:${f.a}:${f.b}`;
      expect(ba.diferencian.map((f) => clave({ ...f, a: f.b, b: f.a })).sort()).toEqual(ab.diferencian.map(clave).sort());
    }
  });

  it('una condición comparada consigo misma no tiene diferencias', () => {
    for (const c of grafo.condiciones) expect(comparar(c, c, grafo).diferencian, c.id).toEqual([]);
  });

  it('primero lo que separa con claridad (afectado frente a normal)', () => {
    for (const [a, b] of pares) {
      const d = comparar(a, b, grafo).diferencian;
      const primerDudoso = d.findIndex((f) => f.a === 'enRiesgo' || f.b === 'enRiesgo');
      if (primerDudoso >= 0) expect(d.slice(primerDudoso).every((f) => f.a === 'enRiesgo' || f.b === 'enRiesgo')).toBe(true);
    }
  });
});
