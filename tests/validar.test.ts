import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validarDatos } from '../scripts/validar';
import { I18n, Meta } from '../schema/comun';

const carpetaTemporal = () => mkdtempSync(join(tmpdir(), 'neuromapa-'));

describe('npm run validar', () => {
  it('pasa con la carpeta data/ actual', () => {
    expect(validarDatos(resolve(__dirname, '../data')).errores).toEqual([]);
  });

  it('detecta un ID repetido entre archivos', () => {
    const dir = carpetaTemporal();
    mkdirSync(join(dir, 'nervios'));
    writeFileSync(join(dir, 'a.json'), JSON.stringify([{ id: 'm-biceps' }]));
    writeFileSync(join(dir, 'nervios', 'b.json'), JSON.stringify({ id: 'n-x', segmentos: [{ id: 'm-biceps' }] }));
    const { errores } = validarDatos(dir);
    expect(errores).toHaveLength(1);
    expect(errores[0]).toContain('m-biceps');
  });

  it('detecta un JSON mal escrito', () => {
    const dir = carpetaTemporal();
    writeFileSync(join(dir, 'roto.json'), '{ "id": ');
    expect(validarDatos(dir).errores[0]).toContain('roto.json');
  });
});

describe('esquemas comunes', () => {
  it('exige el texto en castellano', () => {
    expect(I18n.safeParse({ es: '', ca: 'x', en: 'x' }).success).toBe(false);
    expect(I18n.safeParse({ es: 'Nervio mediano' }).success).toBe(true);
  });

  it('solo acepta los tres estados de revisión', () => {
    expect(Meta.safeParse({ fuentes: [], revision: 'borrador', nota: null }).success).toBe(true);
    expect(Meta.safeParse({ fuentes: [], revision: 'aprobado', nota: null }).success).toBe(false);
  });
});
