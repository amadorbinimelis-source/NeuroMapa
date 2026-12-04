import { z } from 'zod';
import { I18n, idDe, Meta } from './comun';

/** Reflejo osteotendinoso (data/reflejos.json). */
export const Reflejo = z.strictObject({
  id: idDe('rf'),
  nombre: I18n,
  raices: z.array(idDe('r')).min(1, 'Reflejo sin raíces'),
  nervio: idDe('n'),
  meta: Meta,
});
export type Reflejo = z.infer<typeof Reflejo>;
