import { z } from 'zod';
import { I18n, idDe, Meta, Nivel, Pos } from './comun';

const Proporcion = z.number().min(0, 'Debe estar entre 0 y 1').max(1, 'Debe estar entre 0 y 1 (0,85 = 85 %)');
const LR = z.number().positive('El LR debe ser mayor que 0');

/** Valor diagnóstico de un test para esta condición. Una cifra sin fuente la rechaza scripts/validar.ts. */
export const HallazgoClave = z.strictObject({
  test: idDe('t'),
  sensibilidad: Proporcion.nullable(),
  especificidad: Proporcion.nullable(),
  LRpos: LR.nullable(),
  LRneg: LR.nullable(),
  fuente: idDe('f').nullable(),
});

export type Lugar =
  | { segmento: string; pos: number; nivel: Nivel }
  | { raiz: string }
  | { plexo: string };

/**
 * Lugar de la lesión: { segmento, pos, nivel }, { raiz } o { plexo }.
 * Se define con campos opcionales + comprobación para que los errores digan exactamente qué falta.
 */
export const Lugar = z
  .strictObject({
    segmento: idDe('s').optional(),
    pos: Pos.optional(),
    nivel: Nivel.optional(),
    raiz: idDe('r').optional(),
    plexo: idDe('pl').optional(),
  })
  .superRefine((l, ctx) => {
    const tipos = [l.segmento, l.raiz, l.plexo].filter((v) => v !== undefined).length;
    if (tipos !== 1) {
      ctx.addIssue({ code: 'custom', message: 'lugar debe ser { segmento, pos, nivel }, { raiz } o { plexo }' });
      return;
    }
    if (l.segmento !== undefined) {
      if (l.pos === undefined) ctx.addIssue({ code: 'custom', message: 'Falta «pos» en el lugar', path: ['pos'] });
      if (l.nivel === undefined) ctx.addIssue({ code: 'custom', message: 'Falta «nivel» junto a la pos', path: ['nivel'] });
    } else if (l.pos !== undefined || l.nivel !== undefined) {
      ctx.addIssue({ code: 'custom', message: '«pos» y «nivel» solo van con «segmento»' });
    }
  })
  .transform((l) => l as Lugar);

/** Condición: una lesión en un lugar (data/condiciones/<region>.json, lista). Sus efectos se calculan. */
export const Condicion = z.strictObject({
  id: idDe('i'),
  nombre: I18n,
  /** Rótulo corto para el mapa del nervio (p. ej., «Túnel carpiano»). Si falta, se usa `nombre`. */
  nombreCorto: I18n.optional(),
  tipo: z.enum(['atrapamiento', 'traumatica', 'radiculopatia', 'plexopatia']),
  lugar: Lugar,
  preservaFrecuente: z.array(idDe('m', 'ct')),
  enRiesgoSinDeficit: z.boolean().optional(),
  etiologia: I18n,
  clinica: z.array(I18n),
  hallazgosClave: z.array(HallazgoClave),
  diferencialCon: z.array(idDe('i')),
  lamina: idDe('lam').nullable(),
  prevalenciaRelativa: z.enum(['muy-alta', 'alta', 'media', 'baja', 'rara']).nullable(),
  perla: I18n,
  meta: Meta,
});
export type HallazgoClave = z.infer<typeof HallazgoClave>;
export type Condicion = z.infer<typeof Condicion>;
