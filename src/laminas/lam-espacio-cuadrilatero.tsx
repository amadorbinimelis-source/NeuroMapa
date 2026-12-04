// Lámina lam-espacio-cuadrilatero (prototipo: FIG). Textos en i18n: laminas.lam-espacio-cuadrilatero.
import { Ligamento, Compresion, Texto, Rotulo } from './piezas';
import { Cuadrilatero, CuadrilateroRotulos, CuadrilateroNervio } from './bases';

export const ID = 'lam-espacio-cuadrilatero';

export default function Dibujo() {
  return (
    <>
      <Cuadrilatero />
      <Ligamento d="M214,104 L272,112 L272,119 L214,111Z" />
      <CuadrilateroNervio />
      <Compresion cx={243} cy={118} rx={30} ry={24} />
      <CuadrilateroRotulos />
      <Rotulo k="nAxilarArteria" x={356} y={52} ax={330} ay={82} a="end" />
      <Texto k="espacio" x={243} y={160} />
    </>
  );
}
