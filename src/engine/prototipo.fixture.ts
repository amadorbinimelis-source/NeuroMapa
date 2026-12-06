/**
 * Lo que mostraba 08_prototipo_referencia.html para cada interfase, con los IDs nuevos.
 * Generado ejecutando lesion() del prototipo sobre sus propias posiciones; es la referencia de los tests,
 * no un dato de la app. Diferencia esperada: la «rama articular glenohumeral» del axilar ya no es un
 * territorio (P1.2: pasó a la descripción del nervio), así que no aparece.
 */
type Reparto = { afectados: string[]; preservados: string[]; enRiesgo: string[] };
export const PROTOTIPO: Record<string, { musculos: Reparto; territorios: Reparto }> = {
  'i-musculocutaneo-axila': {
    musculos: {
      afectados: ['m-biceps-braquial', 'm-braquial', 'm-coracobraquial'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-musculocutaneo-antebrazo-lateral'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-musculocutaneo-coracobraquial': {
    musculos: {
      afectados: ['m-biceps-braquial', 'm-braquial'],
      enRiesgo: [],
      preservados: ['m-coracobraquial'],
    },
    territorios: {
      afectados: ['ct-musculocutaneo-antebrazo-lateral'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-cutaneo-lateral-antebrazo-codo': {
    musculos: {
      afectados: [],
      enRiesgo: [],
      preservados: ['m-biceps-braquial', 'm-braquial', 'm-coracobraquial'],
    },
    territorios: {
      afectados: ['ct-musculocutaneo-antebrazo-lateral'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-axilar-luxacion-anterior': {
    musculos: {
      afectados: ['m-deltoides-anterior', 'm-deltoides-medio', 'm-deltoides-posterior', 'm-redondo-menor'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-axilar-cutaneo-lateral-superior'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-espacio-cuadrilatero': {
    musculos: {
      afectados: ['m-deltoides-anterior', 'm-deltoides-medio', 'm-deltoides-posterior', 'm-redondo-menor'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-axilar-cutaneo-lateral-superior'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-axilar-fractura-cuello-quirurgico': {
    musculos: {
      afectados: ['m-deltoides-anterior', 'm-deltoides-medio', 'm-deltoides-posterior', 'm-redondo-menor'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-axilar-cutaneo-lateral-superior'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-axilar-rama-posterior': {
    musculos: {
      afectados: ['m-deltoides-posterior', 'm-redondo-menor'],
      enRiesgo: [],
      preservados: ['m-deltoides-anterior', 'm-deltoides-medio'],
    },
    territorios: {
      afectados: ['ct-axilar-cutaneo-lateral-superior'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-axilar-rama-anterior-transdeltoidea': {
    musculos: {
      afectados: ['m-deltoides-anterior'],
      enRiesgo: [],
      preservados: ['m-deltoides-medio', 'm-deltoides-posterior', 'm-redondo-menor'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-axilar-cutaneo-lateral-superior'],
    },
  },
  'i-mediano-brazo': {
    musculos: {
      afectados: ['m-abductor-corto-pulgar', 'm-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-corto-pulgar-superficial', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-lumbricales-i-ii', 'm-oponente-pulgar', 'm-palmar-largo', 'm-pronador-cuadrado', 'm-pronador-redondo'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-mediano-digital', 'ct-mediano-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-ligamento-struthers': {
    musculos: {
      afectados: ['m-abductor-corto-pulgar', 'm-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-corto-pulgar-superficial', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-lumbricales-i-ii', 'm-oponente-pulgar', 'm-palmar-largo', 'm-pronador-cuadrado', 'm-pronador-redondo'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-mediano-digital', 'ct-mediano-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-lacertus-fibrosus': {
    musculos: {
      afectados: ['m-abductor-corto-pulgar', 'm-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-corto-pulgar-superficial', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-lumbricales-i-ii', 'm-oponente-pulgar', 'm-palmar-largo', 'm-pronador-cuadrado'],
      enRiesgo: [],
      preservados: ['m-pronador-redondo'],
    },
    territorios: {
      afectados: ['ct-mediano-digital', 'ct-mediano-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-sindrome-pronador': {
    musculos: {
      // Diferencia esperada (revisión de datos, Amador): pos 470 → 445; el FCR y el palmar largo pasan a afectados.
      afectados: ['m-abductor-corto-pulgar', 'm-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-corto-pulgar-superficial', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-lumbricales-i-ii', 'm-oponente-pulgar', 'm-palmar-largo', 'm-pronador-cuadrado'],
      enRiesgo: [],
      preservados: ['m-pronador-redondo'],
    },
    territorios: {
      afectados: ['ct-mediano-digital', 'ct-mediano-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-arcada-fcs': {
    musculos: {
      afectados: ['m-abductor-corto-pulgar', 'm-flexor-corto-pulgar-superficial', 'm-lumbricales-i-ii', 'm-oponente-pulgar'],
      enRiesgo: [],
      preservados: ['m-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-palmar-largo', 'm-pronador-cuadrado', 'm-pronador-redondo'],
    },
    territorios: {
      afectados: ['ct-mediano-digital', 'ct-mediano-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-interoseo-anterior': {
    musculos: {
      afectados: ['m-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-largo-pulgar', 'm-pronador-cuadrado'],
      enRiesgo: [],
      preservados: ['m-abductor-corto-pulgar', 'm-flexor-comun-superficial-dedos', 'm-flexor-corto-pulgar-superficial', 'm-flexor-radial-carpo', 'm-lumbricales-i-ii', 'm-oponente-pulgar', 'm-palmar-largo', 'm-pronador-redondo'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-mediano-digital', 'ct-mediano-palmar'],
    },
  },
  'i-tunel-carpiano': {
    musculos: {
      afectados: ['m-abductor-corto-pulgar', 'm-flexor-corto-pulgar-superficial', 'm-lumbricales-i-ii', 'm-oponente-pulgar'],
      enRiesgo: [],
      preservados: ['m-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-palmar-largo', 'm-pronador-cuadrado', 'm-pronador-redondo'],
    },
    territorios: {
      afectados: ['ct-mediano-digital'],
      enRiesgo: [],
      preservados: ['ct-mediano-palmar'],
    },
  },
  'i-mediano-rama-recurrente': {
    musculos: {
      afectados: ['m-abductor-corto-pulgar', 'm-flexor-corto-pulgar-superficial', 'm-oponente-pulgar'],
      enRiesgo: [],
      preservados: ['m-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-lumbricales-i-ii', 'm-palmar-largo', 'm-pronador-cuadrado', 'm-pronador-redondo'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-mediano-digital', 'ct-mediano-palmar'],
    },
  },
  'i-mediano-digital': {
    musculos: {
      afectados: [],
      enRiesgo: [],
      preservados: ['m-abductor-corto-pulgar', 'm-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-superficial-dedos', 'm-flexor-corto-pulgar-superficial', 'm-flexor-largo-pulgar', 'm-flexor-radial-carpo', 'm-lumbricales-i-ii', 'm-oponente-pulgar', 'm-palmar-largo', 'm-pronador-cuadrado', 'm-pronador-redondo'],
    },
    territorios: {
      afectados: ['ct-mediano-digital'],
      enRiesgo: [],
      preservados: ['ct-mediano-palmar'],
    },
  },
  'i-arcada-struthers-cubital': {
    musculos: {
      afectados: ['m-abductor-menique', 'm-aductor-pulgar', 'm-flexor-comun-profundo-dedos-iv-v', 'm-flexor-corto-menique', 'm-flexor-corto-pulgar-profundo', 'm-flexor-cubital-carpo', 'm-interoseos', 'm-lumbricales-iii-iv', 'm-oponente-menique', 'm-palmar-corto'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-cubital-digital', 'ct-cubital-dorsal', 'ct-cubital-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-surco-retroepitroclear': {
    musculos: {
      afectados: ['m-abductor-menique', 'm-aductor-pulgar', 'm-flexor-comun-profundo-dedos-iv-v', 'm-flexor-corto-menique', 'm-flexor-corto-pulgar-profundo', 'm-interoseos', 'm-lumbricales-iii-iv', 'm-oponente-menique', 'm-palmar-corto'],
      enRiesgo: ['m-flexor-cubital-carpo'],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-cubital-digital', 'ct-cubital-dorsal', 'ct-cubital-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-tunel-cubital': {
    musculos: {
      afectados: ['m-abductor-menique', 'm-aductor-pulgar', 'm-flexor-comun-profundo-dedos-iv-v', 'm-flexor-corto-menique', 'm-flexor-corto-pulgar-profundo', 'm-interoseos', 'm-lumbricales-iii-iv', 'm-oponente-menique', 'm-palmar-corto'],
      enRiesgo: ['m-flexor-cubital-carpo'],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-cubital-digital', 'ct-cubital-dorsal', 'ct-cubital-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-aponeurosis-flexor-pronadora': {
    musculos: {
      afectados: ['m-abductor-menique', 'm-aductor-pulgar', 'm-flexor-comun-profundo-dedos-iv-v', 'm-flexor-corto-menique', 'm-flexor-corto-pulgar-profundo', 'm-interoseos', 'm-lumbricales-iii-iv', 'm-oponente-menique', 'm-palmar-corto'],
      enRiesgo: [],
      preservados: ['m-flexor-cubital-carpo'],
    },
    territorios: {
      afectados: ['ct-cubital-digital', 'ct-cubital-dorsal', 'ct-cubital-palmar'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-guyon-zona-1': {
    musculos: {
      afectados: ['m-abductor-menique', 'm-aductor-pulgar', 'm-flexor-corto-menique', 'm-flexor-corto-pulgar-profundo', 'm-interoseos', 'm-lumbricales-iii-iv', 'm-oponente-menique', 'm-palmar-corto'],
      enRiesgo: [],
      preservados: ['m-flexor-comun-profundo-dedos-iv-v', 'm-flexor-cubital-carpo'],
    },
    territorios: {
      afectados: ['ct-cubital-digital'],
      enRiesgo: [],
      preservados: ['ct-cubital-dorsal', 'ct-cubital-palmar'],
    },
  },
  'i-guyon-zona-3': {
    musculos: {
      afectados: ['m-palmar-corto'],
      enRiesgo: [],
      preservados: ['m-abductor-menique', 'm-aductor-pulgar', 'm-flexor-comun-profundo-dedos-iv-v', 'm-flexor-corto-menique', 'm-flexor-corto-pulgar-profundo', 'm-flexor-cubital-carpo', 'm-interoseos', 'm-lumbricales-iii-iv', 'm-oponente-menique'],
    },
    territorios: {
      afectados: ['ct-cubital-digital'],
      enRiesgo: [],
      preservados: ['ct-cubital-dorsal', 'ct-cubital-palmar'],
    },
  },
  'i-guyon-zona-2': {
    musculos: {
      afectados: ['m-abductor-menique', 'm-aductor-pulgar', 'm-flexor-corto-menique', 'm-flexor-corto-pulgar-profundo', 'm-interoseos', 'm-lumbricales-iii-iv', 'm-oponente-menique'],
      enRiesgo: [],
      preservados: ['m-flexor-comun-profundo-dedos-iv-v', 'm-flexor-cubital-carpo', 'm-palmar-corto'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-cubital-digital', 'ct-cubital-dorsal', 'ct-cubital-palmar'],
    },
  },
  'i-cubital-gancho-ganchoso': {
    musculos: {
      afectados: ['m-aductor-pulgar', 'm-flexor-corto-pulgar-profundo', 'm-interoseos', 'm-lumbricales-iii-iv'],
      enRiesgo: [],
      preservados: ['m-abductor-menique', 'm-flexor-comun-profundo-dedos-iv-v', 'm-flexor-corto-menique', 'm-flexor-cubital-carpo', 'm-oponente-menique', 'm-palmar-corto'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-cubital-digital', 'ct-cubital-dorsal', 'ct-cubital-palmar'],
    },
  },
  'i-radial-axila': {
    musculos: {
      afectados: ['m-abductor-largo-pulgar', 'm-anconeo', 'm-braquiorradial', 'm-extensor-comun-dedos', 'm-extensor-corto-pulgar', 'm-extensor-cubital-carpo', 'm-extensor-largo-pulgar', 'm-extensor-menique', 'm-extensor-propio-indice', 'm-extensor-radial-corto-carpo', 'm-extensor-radial-largo-carpo', 'm-supinador', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial'],
      enRiesgo: [],
      preservados: [],
    },
    territorios: {
      afectados: ['ct-radial-lateral-inferior-brazo', 'ct-radial-posterior-antebrazo', 'ct-radial-posterior-brazo', 'ct-radial-superficial'],
      enRiesgo: [],
      preservados: [],
    },
  },
  'i-radial-surco-espiral': {
    musculos: {
      afectados: ['m-abductor-largo-pulgar', 'm-braquiorradial', 'm-extensor-comun-dedos', 'm-extensor-corto-pulgar', 'm-extensor-cubital-carpo', 'm-extensor-largo-pulgar', 'm-extensor-menique', 'm-extensor-propio-indice', 'm-extensor-radial-corto-carpo', 'm-extensor-radial-largo-carpo', 'm-supinador'],
      enRiesgo: [],
      preservados: ['m-anconeo', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial'],
    },
    territorios: {
      afectados: ['ct-radial-superficial'],
      enRiesgo: [],
      preservados: ['ct-radial-lateral-inferior-brazo', 'ct-radial-posterior-antebrazo', 'ct-radial-posterior-brazo'],
    },
  },
  'i-holstein-lewis': {
    musculos: {
      afectados: ['m-abductor-largo-pulgar', 'm-braquiorradial', 'm-extensor-comun-dedos', 'm-extensor-corto-pulgar', 'm-extensor-cubital-carpo', 'm-extensor-largo-pulgar', 'm-extensor-menique', 'm-extensor-propio-indice', 'm-extensor-radial-corto-carpo', 'm-extensor-radial-largo-carpo', 'm-supinador'],
      enRiesgo: [],
      preservados: ['m-anconeo', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial'],
    },
    territorios: {
      afectados: ['ct-radial-superficial'],
      enRiesgo: [],
      preservados: ['ct-radial-lateral-inferior-brazo', 'ct-radial-posterior-antebrazo', 'ct-radial-posterior-brazo'],
    },
  },
  'i-tunel-radial': {
    musculos: {
      afectados: [],
      enRiesgo: ['m-abductor-largo-pulgar', 'm-extensor-comun-dedos', 'm-extensor-corto-pulgar', 'm-extensor-cubital-carpo', 'm-extensor-largo-pulgar', 'm-extensor-menique', 'm-extensor-propio-indice', 'm-supinador'],
      preservados: ['m-anconeo', 'm-braquiorradial', 'm-extensor-radial-corto-carpo', 'm-extensor-radial-largo-carpo', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-radial-lateral-inferior-brazo', 'ct-radial-posterior-antebrazo', 'ct-radial-posterior-brazo', 'ct-radial-superficial'],
    },
  },
  'i-arcada-frohse': {
    musculos: {
      afectados: ['m-abductor-largo-pulgar', 'm-extensor-comun-dedos', 'm-extensor-corto-pulgar', 'm-extensor-cubital-carpo', 'm-extensor-largo-pulgar', 'm-extensor-menique', 'm-extensor-propio-indice'],
      enRiesgo: [],
      preservados: ['m-anconeo', 'm-braquiorradial', 'm-extensor-radial-corto-carpo', 'm-extensor-radial-largo-carpo', 'm-supinador', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-radial-lateral-inferior-brazo', 'ct-radial-posterior-antebrazo', 'ct-radial-posterior-brazo', 'ct-radial-superficial'],
    },
  },
  'i-supinador-borde-distal': {
    musculos: {
      afectados: ['m-abductor-largo-pulgar', 'm-extensor-comun-dedos', 'm-extensor-corto-pulgar', 'm-extensor-cubital-carpo', 'm-extensor-largo-pulgar', 'm-extensor-menique', 'm-extensor-propio-indice'],
      enRiesgo: [],
      preservados: ['m-anconeo', 'm-braquiorradial', 'm-extensor-radial-corto-carpo', 'm-extensor-radial-largo-carpo', 'm-supinador', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial'],
    },
    territorios: {
      afectados: [],
      enRiesgo: [],
      preservados: ['ct-radial-lateral-inferior-brazo', 'ct-radial-posterior-antebrazo', 'ct-radial-posterior-brazo', 'ct-radial-superficial'],
    },
  },
  'i-wartenberg': {
    musculos: {
      afectados: [],
      enRiesgo: [],
      preservados: ['m-abductor-largo-pulgar', 'm-anconeo', 'm-braquiorradial', 'm-extensor-comun-dedos', 'm-extensor-corto-pulgar', 'm-extensor-cubital-carpo', 'm-extensor-largo-pulgar', 'm-extensor-menique', 'm-extensor-propio-indice', 'm-extensor-radial-corto-carpo', 'm-extensor-radial-largo-carpo', 'm-supinador', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial'],
    },
    territorios: {
      afectados: ['ct-radial-superficial'],
      enRiesgo: [],
      preservados: ['ct-radial-lateral-inferior-brazo', 'ct-radial-posterior-antebrazo', 'ct-radial-posterior-brazo'],
    },
  },
};
