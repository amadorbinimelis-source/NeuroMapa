import { z } from 'zod';
import { idDe } from './comun';

/** Lo que el usuario marca en el paciente virtual. */
export const Hallazgo = z.discriminatedUnion('tipo', [
  z.strictObject({ tipo: z.literal('fuerza'), objetivo: idDe('m'), valor: z.enum(['debil', 'normal']) }),
  z.strictObject({ tipo: z.literal('sensibilidad'), objetivo: idDe('z'), valor: z.enum(['alterada', 'normal']) }),
  z.strictObject({ tipo: z.literal('reflejo'), objetivo: idDe('rf'), valor: z.enum(['disminuido', 'normal']) }),
  z.strictObject({ tipo: z.literal('test'), objetivo: idDe('t'), valor: z.enum(['positivo', 'negativo']) }),
]);
export type Hallazgo = z.infer<typeof Hallazgo>;
