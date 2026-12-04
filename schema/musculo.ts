import { z } from 'zod';
import { I18n, idDe, Meta, PuntoEnNervio } from './comun';

/** Músculo (data/musculos.json). */
export const Musculo = z.strictObject({
  id: idDe('m'),
  nombre: I18n,
  abreviatura: z.string().trim().min(1).optional(),
  raices: z
    .array(z.strictObject({ raiz: idDe('r'), peso: z.enum(['principal', 'secundaria']) }))
    .min(1, 'Músculo sin raíces'),
  inervacion: z.array(PuntoEnNervio).min(1, 'Músculo sin inervación'),
  accion: I18n,
  pruebaFuerza: idDe('t').nullable(),
  meta: Meta,
});
export type Musculo = z.infer<typeof Musculo>;
