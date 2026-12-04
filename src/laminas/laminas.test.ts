/**
 * Láminas ↔ condiciones ↔ traducciones (P1.5).
 * Falla si una condición apunta a una lámina que no existe, si una lámina no la usa ninguna condición,
 * si el archivo no se llama como su ID o si falta algún texto de una lámina en es, ca o en.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import es from '../i18n/es.json';
import ca from '../i18n/ca.json';
import en from '../i18n/en.json';
import { DibujoLamina } from './DibujoLamina';
import { ARCHIVOS_LAMINAS, LAMINAS } from './index';

type Arbol = { [k: string]: string | Arbol };
const IDIOMAS = { es, ca, en } as unknown as Record<string, Arbol>;
const valor = (o: Arbol, clave: string) =>
  clave.split('.').reduce<string | Arbol | undefined>((x, p) => (x && typeof x === 'object' ? x[p] : undefined), o);
const hojas = (o: Arbol, prefijo: string): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [`${prefijo}${k}`] : hojas(v, `${prefijo}${k}.`)));

/** Claves que usa cada lámina al dibujarse con rótulos. */
function clavesUsadas(id: string): string[] {
  const usadas = new Set<string>();
  const t = (k: string) => {
    usadas.add(k);
    return k;
  };
  renderToStaticMarkup(createElement(DibujoLamina, { def: LAMINAS.get(id)!, t }));
  return [...usadas];
}

const referenciadas = grafo.condiciones.map((c) => c.lamina).filter((l): l is string => l !== null);

describe('láminas', () => {
  it('hay 32 láminas, una por interfase del prototipo', () => {
    expect(LAMINAS.size).toBe(32);
  });

  it('cada condición apunta a una lámina que existe', () => {
    const rotas = grafo.condiciones.filter((c) => c.lamina && !LAMINAS.has(c.lamina)).map((c) => `${c.id} → ${c.lamina}`);
    expect(rotas).toEqual([]);
  });

  it('cada lámina la usa al menos una condición', () => {
    const huerfanas = [...LAMINAS.keys()].filter((id) => !referenciadas.includes(id));
    expect(huerfanas).toEqual([]);
  });

  it('cada archivo se llama como el ID de su lámina', () => {
    const distintos = Object.entries(ARCHIVOS_LAMINAS).filter(([id, archivo]) => id !== archivo);
    expect(distintos).toEqual([]);
    expect(Object.keys(ARCHIVOS_LAMINAS)).toHaveLength(LAMINAS.size); // sin IDs repetidos
  });

  it.each(Object.keys(IDIOMAS))('%s tiene la vista y todos los rótulos de cada lámina', (l) => {
    const faltan: string[] = [];
    for (const id of LAMINAS.keys()) {
      for (const k of [`laminas.${id}.vista`, ...clavesUsadas(id)]) {
        const v = valor(IDIOMAS[l], k);
        if (typeof v !== 'string' || !v.trim()) faltan.push(k);
      }
    }
    expect(faltan).toEqual([]);
  });

  it('no sobran textos de láminas (rótulos que ninguna lámina dibuja)', () => {
    const usadas = new Set([...LAMINAS.keys()].flatMap(clavesUsadas));
    const sobran = hojas(IDIOMAS.es.laminas as Arbol, 'laminas.').filter(
      (k) => !usadas.has(k) && !/^laminas\.[^.]+\.(vista|pie)$/.test(k),
    );
    expect(sobran).toEqual([]);
    const sinLamina = Object.keys(IDIOMAS.es.laminas as Arbol).filter((id) => id !== 'comun' && !LAMINAS.has(id));
    expect(sinLamina).toEqual([]);
  });
});
