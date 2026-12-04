/**
 * 20 casos de prueba del motor de localización (04 · Fase 3: la correcta primera en ≥ 18).
 * Exploraciones escritas a mano, como las anotaría un estudiante: déficits, normales relevantes y algún test.
 * No son casos de data/casos (esos son los del módulo Casos, en tres idiomas).
 */
import type { Hallazgo } from '../schema/index';

export type CasoPrueba = { id: string; descripcion: string; respuesta: string; hallazgos: Hallazgo[] };

const debil = (objetivo: string): Hallazgo => ({ tipo: 'fuerza', objetivo, valor: 'debil' });
const fuerte = (objetivo: string): Hallazgo => ({ tipo: 'fuerza', objetivo, valor: 'normal' });
const alterada = (objetivo: string): Hallazgo => ({ tipo: 'sensibilidad', objetivo, valor: 'alterada' });
const sensNormal = (objetivo: string): Hallazgo => ({ tipo: 'sensibilidad', objetivo, valor: 'normal' });
const disminuido = (objetivo: string): Hallazgo => ({ tipo: 'reflejo', objetivo, valor: 'disminuido' });
const reflejoNormal = (objetivo: string): Hallazgo => ({ tipo: 'reflejo', objetivo, valor: 'normal' });
const positivo = (objetivo: string): Hallazgo => ({ tipo: 'test', objetivo, valor: 'positivo' });

export const CASOS_PRUEBA: CasoPrueba[] = [
  // ── Nervio periférico (14) ──────────────────────────────────────────
  {
    id: 'tunel-carpiano',
    descripcion: 'Parestesias nocturnas en dedos laterales, tenar débil, palma lateral normal, Phalen y Tinel positivos.',
    respuesta: 'i-tunel-carpiano',
    hallazgos: [
      debil('m-abductor-corto-pulgar'), debil('m-oponente-pulgar'), alterada('z-a-dedos-laterales'), sensNormal('z-a-palma-lateral'),
      fuerte('m-flexor-largo-pulgar'), fuerte('m-pronador-redondo'), positivo('t-phalen'), positivo('t-tinel-carpo'),
    ],
  },
  {
    id: 'interoseo-anterior',
    descripcion: 'No hace la «O»: FLP, FCP del índice y pronador cuadrado débiles; tenar y sensibilidad normales.',
    respuesta: 'i-interoseo-anterior',
    hallazgos: [
      debil('m-flexor-largo-pulgar'), debil('m-flexor-comun-profundo-dedos-ii-iii'), debil('m-pronador-cuadrado'),
      fuerte('m-abductor-corto-pulgar'), fuerte('m-pronador-redondo'), sensNormal('z-a-dedos-laterales'), sensNormal('z-a-palma-lateral'),
    ],
  },
  {
    id: 'sindrome-pronador',
    descripcion: 'Dolor en el antebrazo proximal, flexores del mediano y tenar débiles, palma lateral alterada, pronador redondo respetado.',
    respuesta: 'i-sindrome-pronador',
    hallazgos: [
      debil('m-flexor-radial-carpo'), debil('m-flexor-comun-superficial-dedos'), debil('m-flexor-largo-pulgar'), debil('m-abductor-corto-pulgar'),
      fuerte('m-pronador-redondo'), alterada('z-a-palma-lateral'), alterada('z-a-dedos-laterales'), positivo('t-compresion-pronador'),
    ],
  },
  {
    id: 'tunel-cubital',
    descripcion: 'Intrínsecos cubitales y FCP IV–V débiles, FCU respetado, dorso medial de la mano alterado; flexión del codo con presión y Tinel en el túnel positivos.',
    respuesta: 'i-tunel-cubital',
    hallazgos: [
      debil('m-interoseos'), debil('m-abductor-menique'), debil('m-flexor-comun-profundo-dedos-iv-v'), fuerte('m-flexor-cubital-carpo'),
      alterada('z-a-dedos-mediales'), alterada('z-p-dorso-mano-medial'), fuerte('m-abductor-corto-pulgar'),
      positivo('t-flexion-codo-presion'), positivo('t-tinel-tunel-cubital'),
    ],
  },
  {
    id: 'guyon-zona-1',
    descripcion: 'Ciclista: intrínsecos cubitales débiles y dedos mediales alterados, con dorso de la mano y FCP IV–V normales; Tinel en Guyon positivo.',
    respuesta: 'i-guyon-zona-1',
    hallazgos: [
      debil('m-interoseos'), debil('m-abductor-menique'), debil('m-aductor-pulgar'), alterada('z-a-dedos-mediales'),
      sensNormal('z-p-dorso-mano-medial'), fuerte('m-flexor-comun-profundo-dedos-iv-v'), positivo('t-tinel-guyon'),
    ],
  },
  {
    id: 'guyon-zona-2',
    descripcion: 'Debilidad intrínseca cubital pura (también hipotenar), sin alteración sensitiva.',
    respuesta: 'i-guyon-zona-2',
    hallazgos: [
      debil('m-interoseos'), debil('m-aductor-pulgar'), debil('m-abductor-menique'), sensNormal('z-a-dedos-mediales'),
      sensNormal('z-p-dorso-mano-medial'), fuerte('m-flexor-comun-profundo-dedos-iv-v'),
    ],
  },
  {
    id: 'radial-surco-espiral',
    descripcion: '«Parálisis del sábado noche»: mano caída con braquiorradial débil, tríceps y reflejo tricipital normales, dorso radial de la mano alterado.',
    respuesta: 'i-radial-surco-espiral',
    hallazgos: [
      debil('m-extensor-radial-largo-carpo'), debil('m-extensor-comun-dedos'), debil('m-braquiorradial'),
      fuerte('m-triceps-cabeza-lateral'), reflejoNormal('rf-tricipital'), alterada('z-p-dorso-mano-lateral'),
    ],
  },
  {
    id: 'arcada-frohse',
    descripcion: 'Dedos caídos sin mano caída: extensores de dedos y ECU débiles, ECRL y braquiorradial normales, sin déficit sensitivo.',
    respuesta: 'i-arcada-frohse',
    hallazgos: [
      debil('m-extensor-comun-dedos'), debil('m-extensor-cubital-carpo'), debil('m-extensor-largo-pulgar'),
      fuerte('m-extensor-radial-largo-carpo'), fuerte('m-braquiorradial'), sensNormal('z-p-dorso-mano-lateral'),
    ],
  },
  {
    id: 'wartenberg',
    descripcion: 'Quemazón en el dorso radial de la mano tras llevar un reloj apretado; motor normal; Tinel sobre el radial superficial positivo.',
    respuesta: 'i-wartenberg',
    hallazgos: [
      alterada('z-p-dorso-mano-lateral'), fuerte('m-extensor-radial-largo-carpo'), fuerte('m-extensor-comun-dedos'),
      positivo('t-tinel-radial-superficial'),
    ],
  },
  {
    id: 'musculocutaneo-axila',
    descripcion: 'Flexión del codo débil con coracobraquial débil, reflejo bicipital disminuido y antebrazo lateral alterado; deltoides y braquiorradial normales.',
    respuesta: 'i-musculocutaneo-axila',
    hallazgos: [
      debil('m-biceps-braquial'), debil('m-braquial'), debil('m-coracobraquial'), disminuido('rf-bicipital'),
      alterada('z-a-antebrazo-lateral'), fuerte('m-deltoides-medio'), fuerte('m-braquiorradial'),
    ],
  },
  {
    id: 'espacio-cuadrilatero',
    descripcion: 'Lanzador: deltoides y redondo menor débiles, manguito y bíceps normales; dolor a la palpación del espacio cuadrilátero.',
    respuesta: 'i-espacio-cuadrilatero',
    hallazgos: [
      debil('m-deltoides-medio'), debil('m-redondo-menor'), alterada('z-a-deltoidea'), fuerte('m-supraespinoso'),
      fuerte('m-infraespinoso'), fuerte('m-biceps-braquial'), positivo('t-palpacion-espacio-cuadrilatero'),
    ],
  },
  {
    id: 'cutaneo-lateral-antebrazo',
    descripcion: 'Disestesia en el antebrazo lateral tras levantar peso con el codo extendido; bíceps y braquial normales; Tinel lateral al tendón del bíceps.',
    respuesta: 'i-cutaneo-lateral-antebrazo-codo',
    hallazgos: [
      alterada('z-a-antebrazo-lateral'), fuerte('m-biceps-braquial'), fuerte('m-braquial'), reflejoNormal('rf-bicipital'),
      positivo('t-tinel-cutaneo-lateral-antebrazo'),
    ],
  },
  {
    id: 'rama-recurrente',
    descripcion: 'Atrofia tenar aislada, sin alteración sensitiva en palma ni dedos.',
    respuesta: 'i-mediano-rama-recurrente',
    hallazgos: [
      debil('m-abductor-corto-pulgar'), debil('m-oponente-pulgar'), sensNormal('z-a-dedos-laterales'), sensNormal('z-a-palma-lateral'),
      fuerte('m-lumbricales-i-ii'),
    ],
  },
  {
    id: 'mediano-digital',
    descripcion: 'Hipoestesia en dedos laterales tras un corte en la palma; tenar normal; Tinel digital positivo.',
    respuesta: 'i-mediano-digital',
    hallazgos: [
      alterada('z-a-dedos-laterales'), fuerte('m-abductor-corto-pulgar'), fuerte('m-oponente-pulgar'), sensNormal('z-a-palma-lateral'),
      positivo('t-tinel-digital'),
    ],
  },
  // ── Radiculopatía (4) ───────────────────────────────────────────────
  {
    id: 'radiculopatia-c5',
    descripcion: 'Dolor cervical irradiado al hombro: deltoides, manguito y romboides débiles, bicipital disminuido, dermatoma C5 alterado, Spurling positivo.',
    respuesta: 'i-radiculopatia-c5',
    hallazgos: [
      debil('m-deltoides-medio'), debil('m-supraespinoso'), debil('m-infraespinoso'), debil('m-romboides-mayor'),
      disminuido('rf-bicipital'), alterada('z-a-dermatoma-c5'), positivo('t-spurling'),
    ],
  },
  {
    id: 'radiculopatia-c6',
    descripcion: 'Bíceps, braquiorradial y extensores radiales del carpo débiles; bicipital y estilorradial disminuidos; dermatoma C6 alterado; tenar normal; Spurling positivo.',
    respuesta: 'i-radiculopatia-c6',
    hallazgos: [
      debil('m-biceps-braquial'), debil('m-braquiorradial'), debil('m-extensor-radial-largo-carpo'), disminuido('rf-bicipital'),
      disminuido('rf-estilorradial'), alterada('z-a-dermatoma-c6'), fuerte('m-abductor-corto-pulgar'), positivo('t-spurling'),
    ],
  },
  {
    id: 'radiculopatia-c7',
    descripcion: 'Tríceps, pronador redondo y extensor de los dedos débiles; tricipital disminuido; dermatoma C7 alterado; bíceps y braquiorradial normales.',
    respuesta: 'i-radiculopatia-c7',
    hallazgos: [
      debil('m-triceps-cabeza-lateral'), debil('m-pronador-redondo'), debil('m-extensor-comun-dedos'), disminuido('rf-tricipital'),
      alterada('z-a-dermatoma-c7'), fuerte('m-biceps-braquial'), fuerte('m-braquiorradial'), positivo('t-spurling'),
    ],
  },
  {
    id: 'radiculopatia-c8',
    descripcion: 'Toda la musculatura intrínseca y el FLP débiles (mediano y cubital), dermatoma C8 alterado, Spurling positivo.',
    respuesta: 'i-radiculopatia-c8',
    hallazgos: [
      debil('m-interoseos'), debil('m-abductor-menique'), debil('m-abductor-corto-pulgar'), debil('m-flexor-largo-pulgar'),
      debil('m-flexor-comun-profundo-dedos-iv-v'), alterada('z-a-dermatoma-c8'), positivo('t-spurling'),
    ],
  },
  // ── Plexo (2) ───────────────────────────────────────────────────────
  {
    id: 'erb',
    descripcion: 'Caída de moto: hombro y flexión del codo débiles, romboides y serrato respetados, bicipital disminuido, deltoidea y antebrazo lateral alterados.',
    respuesta: 'i-plexopatia-tronco-superior',
    hallazgos: [
      debil('m-deltoides-medio'), debil('m-supraespinoso'), debil('m-infraespinoso'), debil('m-biceps-braquial'), debil('m-braquiorradial'),
      fuerte('m-romboides-mayor'), fuerte('m-serrato-anterior'), disminuido('rf-bicipital'), alterada('z-a-deltoidea'), alterada('z-a-antebrazo-lateral'),
    ],
  },
  {
    id: 'desfiladero-neurogeno',
    descripcion: 'Atrofia tenar e intrínsecos débiles con antebrazo medial alterado; Roos y ULTT A positivos.',
    respuesta: 'i-desfiladero-toracico-neurogeno',
    hallazgos: [
      debil('m-abductor-corto-pulgar'), debil('m-interoseos'), alterada('z-a-antebrazo-medial'), positivo('t-roos'), positivo('t-ultt-a'),
    ],
  },
];
