/**
 * Agrupación de los músculos por acción en la pantalla del paciente virtual (decisión D1 de P3.3).
 * Es presentación, no anatomía: el motor no la usa. Un test exige que cada músculo de data/ esté en un solo grupo.
 */
export const GRUPOS_MUSCULOS: { clave: string; musculos: string[] }[] = [
  {
    clave: 'escapula',
    musculos: ['m-elevador-escapula', 'm-romboides-menor', 'm-romboides-mayor', 'm-serrato-anterior', 'm-subclavio', 'm-pectoral-menor'],
  },
  {
    clave: 'hombro',
    musculos: [
      'm-supraespinoso', 'm-infraespinoso', 'm-redondo-menor', 'm-deltoides-anterior', 'm-deltoides-medio', 'm-deltoides-posterior',
      'm-subescapular', 'm-redondo-mayor', 'm-dorsal-ancho', 'm-pectoral-mayor-clavicular', 'm-pectoral-mayor-esternocostal', 'm-coracobraquial',
    ],
  },
  {
    clave: 'codo',
    musculos: ['m-biceps-braquial', 'm-braquial', 'm-braquiorradial', 'm-triceps-cabeza-larga', 'm-triceps-cabeza-lateral', 'm-triceps-cabeza-medial', 'm-anconeo'],
  },
  {
    clave: 'munecaAntebrazo',
    musculos: [
      'm-pronador-redondo', 'm-pronador-cuadrado', 'm-supinador', 'm-flexor-radial-carpo', 'm-palmar-largo', 'm-flexor-cubital-carpo',
      'm-extensor-radial-largo-carpo', 'm-extensor-radial-corto-carpo', 'm-extensor-cubital-carpo',
    ],
  },
  {
    clave: 'dedos',
    musculos: [
      'm-flexor-comun-superficial-dedos', 'm-flexor-comun-profundo-dedos-ii-iii', 'm-flexor-comun-profundo-dedos-iv-v',
      'm-extensor-comun-dedos', 'm-extensor-menique', 'm-extensor-propio-indice',
    ],
  },
  {
    clave: 'pulgar',
    musculos: [
      'm-flexor-largo-pulgar', 'm-abductor-largo-pulgar', 'm-extensor-corto-pulgar', 'm-extensor-largo-pulgar', 'm-abductor-corto-pulgar',
      'm-flexor-corto-pulgar-superficial', 'm-oponente-pulgar', 'm-aductor-pulgar', 'm-flexor-corto-pulgar-profundo',
    ],
  },
  {
    clave: 'intrinsecos',
    musculos: [
      'm-lumbricales-i-ii', 'm-lumbricales-iii-iv', 'm-interoseos', 'm-abductor-menique', 'm-flexor-corto-menique', 'm-oponente-menique', 'm-palmar-corto',
    ],
  },
];
