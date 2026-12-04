import { z } from 'zod';
import { I18n, idDe, Meta, Pos } from './comun';

/**
 * Segmento de un nervio. Todos los segmentos de un nervio comparten la escala 0–1000.
 * Las reglas entre segmentos (un solo principal, origenPos dentro del padre…) se comprueban en scripts/validar.ts.
 */
export const Segmento = z
  .strictObject({
    id: idDe('s'),
    padre: idDe('s').nullable(),
    origenPos: Pos.optional(),
    nombre: I18n,
    tipo: z.enum(['mixto', 'motor', 'sensitivo']),
    desde: Pos,
    hasta: Pos,
  })
  .refine((s) => s.desde < s.hasta, { message: '«desde» debe ser menor que «hasta»', path: ['hasta'] });

/** Nervio (data/nervios/<nervio>.json, un nervio por archivo). */
export const Nervio = z.strictObject({
  id: idDe('n'),
  nombre: I18n,
  origen: z.array(idDe('pl', 'r')).min(1, 'Falta el origen del nervio'),
  raices: z.array(idDe('r')).min(1, 'Faltan las raíces del nervio'),
  segmentos: z.array(Segmento).min(1, 'El nervio no tiene segmentos'),
  descripcion: I18n,
  signoClave: I18n,
  variantes: I18n,
  meta: Meta,
});
export type Segmento = z.infer<typeof Segmento>;
export type Nervio = z.infer<typeof Nervio>;
