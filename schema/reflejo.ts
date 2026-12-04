import { z } from 'zod';
import { I18n, idDe, Meta } from './comun';

/** Reflejo osteotendinoso (data/reflejos.json). */
export const Reflejo = z.strictObject({
  id: idDe('rf'),
  nombre: I18n,
  raices: z.array(idDe('r')).min(1, 'Reflejo sin raíces'),
  nervio: idDe('n'),
  /** Músculos que hacen el reflejo: el reflejo sigue su estado en las lesiones de nervio. */
  musculos: z.array(idDe('m')).min(1, 'Reflejo sin músculos'),
  meta: Meta,
});
export type Reflejo = z.infer<typeof Reflejo>;
