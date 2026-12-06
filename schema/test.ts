import { z } from 'zod';
import { I18n, idDe, Meta } from './comun';

/**
 * Test de exploración (data/tests.json).
 * Sin cifras: el valor diagnóstico vive en los hallazgosClave de cada condición.
 */
export const Test = z.strictObject({
  id: idDe('t'),
  nombre: I18n,
  // «orientativo»: cuestionarios, pruebas vasculares y de integridad; apoyan, pero no separan localizaciones.
  tipo: z.enum(['provocacion', 'fuerza', 'sensibilidad', 'reflejo', 'neurodinamico', 'orientativo']),
  procedimiento: I18n,
  positivo: I18n,
  meta: Meta,
});
export type Test = z.infer<typeof Test>;
