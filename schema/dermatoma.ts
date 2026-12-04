import { z } from 'zod';
import { idDe, Meta } from './comun';

/** Dermatoma (data/dermatomas.json). */
export const Dermatoma = z.strictObject({
  id: idDe('d'),
  raiz: idDe('r'),
  zonas: z.array(idDe('z')).min(1, 'Dermatoma sin zonas'),
  meta: Meta,
});
export type Dermatoma = z.infer<typeof Dermatoma>;
