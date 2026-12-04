// Lámina lam-tunel-cubital (prototipo: FIG). Textos en i18n: laminas.lam-tunel-cubital.
import { Musculo, Ligamento, Nervio, Compresion, Rotulo } from './piezas';
import { CodoPosterior } from './bases';

export const ID = 'lam-tunel-cubital';

export default function Dibujo() {
  return (
    <>
      <CodoPosterior />
      <Nervio d="M116,92 C124,108 128,124 132,150 C136,180 140,210 142,230" profundo />
      <Musculo f="V" d="M92,104 C104,110 120,130 126,150 L124,230 L96,230 C90,180 84,140 92,104Z" />
      <Musculo f="V" d="M152,122 C148,140 142,160 138,180 L132,230 L154,230 L160,150Z" />
      <Nervio d="M86,0 C92,40 104,70 116,92 C120,100 122,108 124,116" />
      <Ligamento d="M100,118 C112,110 142,110 156,124 L152,134 C140,124 114,124 102,128Z" />
      <Compresion cx={128} cy={124} rx={26} ry={14} />
      <Rotulo k="osborne" x={250} y={104} ax={150} ay={120} a="start" />
      <Rotulo k="fcuHumeral" x={4} y={204} ax={100} ay={190} a="start" />
      <Rotulo k="fcuCubital" x={356} y={208} ax={150} ay={196} a="end" />
      <Rotulo k="epicondiloMedial" x={4} y={60} ax={104} ay={92} a="start" />
      <Rotulo k="olecranon" x={250} y={150} ax={180} ay={140} a="start" />
      <Rotulo k="nCubital" x={96} y={16} ax={88} ay={10} a="start" />
    </>
  );
}
