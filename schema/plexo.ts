import { z } from 'zod';
import { I18n, idDe, Meta } from './comun';

/** Elemento del plexo (data/plexo.json). Sus raíces se calculan recorriendo «de». */
export const Plexo = z.strictObject({
  id: idDe('pl'),
  tipo: z.enum(['tronco', 'division', 'cordon']),
  nombre: I18n,
  de: z.array(idDe('r', 'pl')).min(1, 'Un elemento del plexo debe salir de algo («de» vacío)'),
  meta: Meta,
});
export type Plexo = z.infer<typeof Plexo>;
