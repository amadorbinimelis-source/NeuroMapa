// Lámina lam-axilar-rama-posterior (prototipo: FIG). Textos en i18n: laminas.lam-axilar-rama-posterior.
import { Nervio, Compresion, Rotulo } from './piezas';
import { Cuadrilatero, CuadrilateroRotulos, CuadrilateroNervio } from './bases';

export const ID = 'lam-axilar-rama-posterior';

export default function Dibujo() {
  return (
    <>
      <Cuadrilatero />
      <CuadrilateroNervio />
      <Nervio d="M250,112 C244,100 236,92 226,82" w={3} />
      <Compresion cx={236} cy={96} rx={16} ry={14} />
      <CuadrilateroRotulos />
      <Rotulo k="ramaRedondoMenor" x={356} y={44} ax={232} ay={88} a="end" />
    </>
  );
}
