/**
 * Fondos que comparten varias láminas (en el prototipo: SHO, QUAD, ELB, BIC, POSTELB, GUY y RTB).
 * Los rótulos comunes van en `laminas.comun.*`.
 */
import { Arteria, Fantasma, Flecha, Hueso, HuesoE, Ligamento, LigamentoCanto, Musculo, Nervio, Numero, Piel, Rotulo, Tendon, Texto, Vena } from './piezas';

/**
 * Hombro derecho, vista anterior (lateral a la izquierda), con luxación anterior subcoracoidea: la cabeza
 * sale de la glenoide hacia delante, abajo y medial, y queda bajo la apófisis coracoides.
 * Corregido respecto al prototipo (P1.5), que la dibujaba lateral a su posición normal.
 */
export const HombroLuxado = () => (
  <>
    <Hueso d="M266,34 C296,32 334,44 356,62 L356,230 L304,230 C284,182 272,144 270,130Z" />
    <Hueso d="M258,64 C248,82 248,110 258,128 L272,128 C266,110 266,82 272,64Z" />
    <Hueso d="M296,66 C294,46 278,30 260,30 C246,30 242,40 248,46 C258,48 270,52 278,72Z" />
    <Fantasma cx={232} cy={96} r={30} />
    <Hueso d="M262,172 L196,230 L246,230 L298,182Z" />
    <HuesoE cx={284} cy={150} rx={34} />
    <Flecha d="M240,110 L262,128" />
  </>
);
export const HombroLuxadoRotulos = () => (
  <>
    <Rotulo c="apofisisCoracoides" x={200} y={26} ax={250} ay={40} a="end" />
    <Rotulo c="cabezaLuxada" x={206} y={144} ax={258} ay={152} a="end" />
    <Rotulo c="glenoideVacia" x={356} y={18} ax={262} ay={92} a="end" />
  </>
);

/** Hombro derecho, vista posterior: espacio cuadrilátero (QUAD). */
export const Cuadrilatero = () => (
  <>
    <Hueso d="M10,18 L176,26 C186,40 182,58 166,70 L62,212 L10,212Z" />
    <Hueso d="M262,22 C262,4 304,0 322,14 L314,62 L308,230 L278,230 L272,62Z" />
    <Musculo f="H" d="M78,70 C140,60 210,58 272,70 L272,90 C210,84 140,88 88,98Z" />
    <Musculo f="H" d="M66,150 C140,140 210,138 274,146 L274,168 C210,162 140,168 78,182Z" />
    <Musculo f="V" d="M186,40 C198,38 208,40 212,48 L214,230 L188,230 L184,48Z" />
  </>
);
export const CuadrilateroRotulos = () => (
  <>
    <Rotulo c="redondoMenor" x={114} y={55} ax={132} ay={74} a="end" />
    <Rotulo c="redondoMayor" x={114} y={212} ax={132} ay={164} a="end" />
    <Rotulo c="cabezaLargaTriceps" x={176} y={16} ax={196} ay={44} a="end" />
    <Rotulo c="humero" x={352} y={224} ax={300} ay={204} a="end" />
  </>
);
/** Nervio axilar saliendo del espacio con la a. circunfleja humeral posterior (QNV). */
export const CuadrilateroNervio = () => (
  <>
    <circle className="ind" cx="242" cy="118" r="5" />
    <Arteria d="M246,126 C262,124 276,114 296,106 C312,100 330,106 346,120" />
    <Nervio d="M242,118 C256,108 268,96 290,84 C306,76 326,80 344,94" />
  </>
);

/** Codo derecho, vista anterior: húmero distal, radio (lateral, izquierda) y cúbito (ELB). */
export const CodoAnterior = () => (
  <>
    <Hueso d="M150,0 L192,0 C194,40 200,70 216,86 C222,92 219,100 210,100 L199,99 C190,106 160,106 152,99 L141,100 C132,100 129,92 135,86 C149,70 151,40 150,0Z" />
    <Hueso d="M138,108 C150,103 162,105 165,112 L158,135 L148,230 L128,230 L136,135 C132,122 132,113 138,108Z" />
    <Hueso d="M172,104 C188,100 206,102 211,110 L197,134 L186,230 L167,230 L173,134 C170,120 168,110 172,104Z" />
  </>
);
/** Bíceps braquial y su tendón (BIC). */
export const Biceps = () => (
  <>
    <Musculo f="V" d="M150,0 L198,0 C198,25 190,45 180,58 L168,58 C160,45 152,25 150,0Z" />
    <Tendon d="M174,56 L171,88 C169,104 164,116 158,126" w={9} />
  </>
);

/** Codo derecho, vista posterior (medial a la izquierda) (POSTELB). */
export const CodoPosterior = () => (
  <>
    <Hueso d="M140,0 L196,0 C198,50 206,80 230,96 C238,104 232,116 220,114 L208,112 C196,126 150,126 132,112 L116,114 C96,118 88,100 102,90 C126,74 140,50 140,0Z" />
    <Hueso d="M144,98 C156,88 184,88 194,98 L194,130 L184,230 L152,230 L146,130Z" />
  </>
);

/** Muñeca derecha, vista palmar: canal de Guyon (GUY). */
export const Guyon = () => (
  <>
    <Piel d="M100,0 L330,0 L340,230 L90,230Z" />
    <HuesoE cx={170} cy={122} rx={30} ry={24} />
    <Hueso d="M182,106 L196,80 L208,86 L196,114Z" />
    <HuesoE cx={256} cy={70} rx={22} ry={20} />
    <Musculo f="V" tenue d="M262,104 C302,112 322,160 304,226 L254,226 C264,184 262,140 254,112Z" />
    <Arteria d="M232,0 C230,40 222,80 210,116 C200,146 170,178 140,200" />
    <Nervio d="M250,0 C248,30 244,62 238,96" />
    <Nervio d="M238,96 C234,130 238,172 252,230" w={4} />
    <Nervio d="M238,96 C222,108 206,108 198,120 C188,134 160,152 104,172" w={4} />
    <Ligamento d="M200,36 L290,36 L290,88 L200,88Z" />
  </>
);
export const GuyonRotulos = () => (
  <>
    <Rotulo c="pisiforme" x={356} y={60} ax={274} ay={66} a="end" />
    <Rotulo c="ganchoGanchoso" x={134} y={76} ax={192} ay={92} a="end" />
    <Rotulo c="ligCarpianoVolar" x={356} y={29} ax={284} ay={38} a="end" />
    <Rotulo c="ramaSuperficial" x={240} y={224} ax={248} ay={214} a="end" />
    <Rotulo c="ramaProfunda" x={96} y={204} ax={126} ay={166} a="start" />
    <Rotulo c="arteriaCubital" x={172} y={16} ax={231} ay={20} a="end" />
  </>
);

/** Codo derecho, vista anterolateral: túnel radial con sus cinco puntos de compresión (RTB). */
export const TunelRadial = () => (
  <>
    <Hueso d="M100,0 L150,0 C152,40 158,60 170,72 L160,90 C140,96 110,96 96,88 C86,84 84,72 92,66 C100,50 102,30 100,0Z" />
    <HuesoE cx={130} cy={104} rx={26} ry={10} />
    <Hueso d="M112,112 L148,112 L170,230 L140,230Z" />
    <Hueso d="M190,90 L222,90 L228,230 L200,230Z" />
    <Nervio d="M140,140 C134,160 124,180 118,200" w={4} profundo />
    <Musculo f="E" d="M152,120 C110,128 94,150 98,190 L120,202 C122,172 136,152 172,146Z" />
    <Nervio d="M40,0 C60,40 80,70 98,92" />
    <Nervio d="M98,92 C88,130 74,180 64,230" w={3.5} />
    <Nervio d="M98,92 C112,110 128,124 140,140" w={4} />
    <Nervio d="M118,200 C116,214 118,224 122,230" w={4} />
    <Arteria d="M178,100 C156,108 134,114 114,118" w={2.5} />
    <Vena d="M178,108 C158,116 138,122 116,126" w={2} />
    <LigamentoCanto d="M58,92 C78,108 98,118 120,124" w={4} />
    <LigamentoCanto d="M152,124 C132,128 116,136 108,146" w={5} />
    <LigamentoCanto d="M98,190 L120,202" w={5} />
    <LigamentoCanto d="M112,100 C124,96 140,96 152,100" w={3} />
  </>
);
/** Números de los cinco puntos, su leyenda y los rótulos (la leyenda va debajo del dibujo). */
export const TunelRadialRotulos = () => (
  <>
    <Numero n={1} x={132} y={92} />
    <Numero n={2} x={168} y={112} />
    <Numero n={3} x={72} y={104} />
    <Numero n={4} x={124} y={142} />
    <Numero n={5} x={104} y={206} />
    {[1, 2, 3, 4, 5].map((n, i) => (
      <g key={n}>
        <Numero n={n} x={16} y={250 + i * 20} />
        <Texto c={`punto${n}`} x={30} y={254.5 + i * 20} a="start" />
      </g>
    ))}
    <Rotulo c="nRadial" x={50} y={18} ax={54} ay={28} a="start" />
    <Rotulo c="rSuperficial" x={72} y={231} ax={66} ay={220} a="start" />
    <Rotulo c="supinador" x={240} y={160} ax={150} ay={160} a="start" />
    <Rotulo c="nInteroseoPosterior" x={240} y={192} ax={124} ay={188} a="start" />
  </>
);
