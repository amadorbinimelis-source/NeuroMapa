import { z } from 'zod';
import { I18n, idDe, Meta, Nivel, Pos } from './comun';

/** Territorio cutáneo de un nervio (data/territorios.json). */
export const Territorio = z.strictObject({
  id: idDe('ct'),
  nombre: I18n,
  segmento: idDe('s'),
  pos: Pos,
  nivel: Nivel,
  raices: z.array(idDe('r'), { error: 'Territorio cutáneo sin raíces' }).min(1, 'Territorio cutáneo sin raíces'),
  zonas: z.array(idDe('z')).min(1, 'Territorio sin zonas'),
  meta: Meta,
});
export type Territorio = z.infer<typeof Territorio>;
