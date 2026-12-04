import { z } from 'zod';
import { idDe } from './comun';

/** Fuente bibliográfica (data/fuentes.json). */
export const Fuente = z.strictObject({
  id: idDe('f'),
  cita: z.string().trim().min(1, 'Falta la cita'),
  tipo: z.enum(['libro', 'articulo', 'guia']),
  url: z.url().optional(),
  doi: z.string().trim().min(1).optional(),
});
export type Fuente = z.infer<typeof Fuente>;
