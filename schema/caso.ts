import { z } from 'zod';
import { I18n, idDe, Meta } from './comun';
import { Hallazgo } from './hallazgo';

/** Caso clínico (data/casos/*.json, lista de casos). */
export const Caso = z.strictObject({
  id: idDe('caso'),
  titulo: I18n,
  historia: I18n,
  hallazgos: z.array(Hallazgo).min(1, 'El caso no tiene hallazgos'),
  respuesta: idDe('i'),
  explicacion: I18n,
  dificultad: z.union([z.literal(1), z.literal(2), z.literal(3)], { error: 'dificultad debe ser 1, 2 o 3' }),
  meta: Meta,
});
export type Caso = z.infer<typeof Caso>;
