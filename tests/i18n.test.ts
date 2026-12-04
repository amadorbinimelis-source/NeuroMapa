import { describe, expect, it } from 'vitest';
import es from '../src/i18n/es.json';
import ca from '../src/i18n/ca.json';
import en from '../src/i18n/en.json';

// Regla 8: ningún texto visible sin clave en los tres idiomas.
function claves(obj: object, prefijo = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? claves(v, `${prefijo}${k}.`) : [`${prefijo}${k}`],
  );
}

describe('traducciones', () => {
  const base = claves(es).sort();

  it.each([
    ['ca', ca],
    ['en', en],
  ])('%s tiene exactamente las mismas claves que es', (_, idioma) => {
    expect(claves(idioma).sort()).toEqual(base);
  });

  it('ningún texto en castellano está vacío', () => {
    const vacios = base.filter((k) => !k.split('.').reduce<any>((o, p) => o[p], es));
    expect(vacios).toEqual([]);
  });
});
