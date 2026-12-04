import { z } from 'zod';

/**
 * Piezas comunes a todas las entidades (02_modelo_de_datos.md · Convenciones).
 * Los esquemas de cada entidad (raíz, nervio, músculo…) se añaden en la Fase 1 (P1.1).
 */

/** ID estable: minúsculas, números y guiones, con prefijo de tipo (r-c6, n-mediano…). */
export const Id = z.string().regex(/^[a-z]+-[a-z0-9]+(-[a-z0-9]+)*$/, 'ID con formato no válido');

/** Texto traducible. El castellano es obligatorio; ca y en pueden quedar vacíos. */
export const I18n = z.object({
  es: z.string().min(1, 'Falta el texto en castellano'),
  ca: z.string().default(''),
  en: z.string().default(''),
});

export const Revision = z.enum(['borrador', 'revisado', 'validado']);

export const Meta = z.object({
  fuentes: z.array(Id),
  revision: Revision,
  nota: z.string().nullable(),
});

export type I18n = z.infer<typeof I18n>;
export type Meta = z.infer<typeof Meta>;
