import { z } from 'zod';
import { I18n, idDe } from './comun';

/** Región dibujable del mapa corporal (data/zonas.json). Compartida por 2D y 3D. */
export const Zona = z.strictObject({
  id: idDe('z'),
  nombre: I18n,
  vista: z.enum(['anterior', 'posterior']),
});
export type Zona = z.infer<typeof Zona>;
