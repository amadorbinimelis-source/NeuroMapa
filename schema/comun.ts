import { z } from 'zod';

/**
 * Piezas comunes a todas las entidades (02_modelo_de_datos.md · Convenciones).
 */

// Mensajes de error de Zod en castellano.
z.config(z.locales.es());

const FORMATO_ID = /^[a-z]+-[a-z0-9]+(-[a-z0-9]+)*$/;

/** ID estable: minúsculas, números y guiones, con prefijo de tipo (r-c6, n-mediano…). */
export const Id = z.string().regex(FORMATO_ID, 'ID con formato no válido');

/** ID que además debe llevar un prefijo concreto (p. ej. idDe('m') → «m-…»). */
export const idDe = (...prefijos: string[]) =>
  Id.refine((v) => prefijos.some((p) => v.startsWith(p + '-')), {
    message: `El ID debe empezar por ${prefijos.map((p) => `«${p}-»`).join(' o ')}`,
  });

/** Texto traducible. El castellano es obligatorio; ca y en pueden quedar vacíos. */
export const I18n = z.strictObject({
  es: z.string({ error: 'Falta el texto en castellano' }).trim().min(1, 'Falta el texto en castellano'),
  ca: z.string().default(''),
  en: z.string().default(''),
});

export const Revision = z.enum(['borrador', 'revisado', 'validado']);

export const Meta = z.strictObject({
  fuentes: z.array(idDe('f')),
  revision: Revision,
  nota: z.string().nullable(),
});

/** Posición a lo largo de un nervio: escala única de 0 (proximal) a 1000 (distal). */
export const Pos = z.number().min(0, 'pos menor que 0').max(1000, 'pos mayor que 1000');

export const NIVELES = ['cuello', 'hombro', 'axila', 'brazo', 'codo', 'antebrazo', 'muneca', 'mano'] as const;
export const Nivel = z.enum(NIVELES, {
  error: (issue) =>
    issue.input === undefined
      ? 'Falta «nivel» junto a la pos'
      : `nivel «${String(issue.input)}» no está en la lista (${NIVELES.join(', ')})`,
});

/** Lugar a lo largo de un nervio: siempre segmento + pos + nivel. */
export const PuntoEnNervio = z.strictObject({
  segmento: idDe('s'),
  pos: Pos,
  nivel: Nivel,
});

export type I18n = z.infer<typeof I18n>;
export type Meta = z.infer<typeof Meta>;
export type Nivel = z.infer<typeof Nivel>;
export type PuntoEnNervio = z.infer<typeof PuntoEnNervio>;
