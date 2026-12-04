import { z } from 'zod';
import { idDe, Meta } from './comun';

/** Raíz nerviosa (data/raices.json). */
export const Raiz = z.strictObject({
  id: idDe('r'),
  nivel: z.string().regex(/^[CTLS][0-9]{1,2}$/, 'nivel de raíz no válido (p. ej. «C6»)'),
  reflejos: z.array(idDe('rf')),
  dermatoma: idDe('d'),
  meta: Meta,
});
export type Raiz = z.infer<typeof Raiz>;
