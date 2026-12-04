// Lámina lam-surco-retroepitroclear (prototipo: FIG). Textos en i18n: laminas.lam-surco-retroepitroclear.
import { Nervio, Compresion, Flecha, Texto, Rotulo } from './piezas';
import { CodoPosterior } from './bases';

export const ID = 'lam-surco-retroepitroclear';

export default function Dibujo() {
  return (
    <>
      <CodoPosterior />
      <Nervio d="M86,0 C92,40 104,70 116,92 C124,108 128,124 132,150 C136,180 140,210 142,230" />
      <Flecha d="M40,140 L92,110" />
      <Compresion cx={116} cy={98} rx={18} ry={20} />
      <Rotulo k="epicondiloMedial" x={4} y={60} ax={104} ay={92} a="start" />
      <Rotulo k="olecranon" x={250} y={150} ax={190} ay={130} a="start" />
      <Rotulo k="surco" x={238} y={60} ax={124} ay={100} a="start" />
      <Rotulo k="nCubital" x={96} y={16} ax={88} ay={10} a="start" />
      <Texto k="apoyo" x={48} y={166} />
    </>
  );
}
