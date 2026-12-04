// Lámina lam-radial-axila (prototipo: FIG). Textos en i18n: laminas.lam-radial-axila.
import { Hueso, Nervio, Arteria, Compresion, Flecha, Objeto, Piel, Texto, Rotulo } from './piezas';

export const ID = 'lam-radial-axila';

export default function Dibujo() {
  return (
    <>
      <Piel d="M10,0 L170,0 C190,80 200,160 200,230 L10,230Z" />
      <Hueso d="M250,40 C250,10 300,4 316,30 L304,80 L300,230 L268,230 L268,80Z" />
      <Arteria d="M110,0 C160,44 210,84 244,118 C254,130 258,160 258,230" />
      <Nervio d="M120,0 C170,40 220,80 250,110 C262,122 268,150 270,230" />
      <Objeto d="M196,120 L300,112 L302,128 L198,138Z" />
      <Objeto d="M236,134 L230,230 L246,230 L252,132Z" />
      <Flecha d="M200,200 L214,146" />
      <Compresion cx={240} cy={116} rx={22} ry={16} />
      <Texto k="pared" x={80} y={120} />
      <Rotulo k="muleta" x={186} y={212} ax={236} ay={190} a="end" />
      <Rotulo k="nRadial" x={356} y={60} ax={236} ay={90} a="end" />
      <Rotulo k="humero" x={356} y={200} ax={302} ay={190} a="end" />
    </>
  );
}
