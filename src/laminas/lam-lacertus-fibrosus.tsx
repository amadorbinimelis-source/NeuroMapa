// Lámina lam-lacertus-fibrosus (prototipo: FIG). Textos en i18n: laminas.lam-lacertus-fibrosus.
import { Musculo, Ligamento, Nervio, Arteria, Compresion, Rotulo } from './piezas';
import { CodoAnterior, Biceps } from './bases';

export const ID = 'lam-lacertus-fibrosus';

export default function Dibujo() {
  return (
    <>
      <CodoAnterior />
      <Musculo f="E" tenue d="M222,88 C236,104 222,150 160,176 L154,162 C196,142 214,116 210,94Z" />
      <Biceps />
      <Arteria d="M206,0 C204,40 204,70 208,100 C210,122 200,152 180,176" w={4} />
      <Nervio d="M226,0 C224,40 224,70 228,100 C232,130 226,170 208,230" />
      <Ligamento d="M176,66 C206,72 240,90 266,118 L254,132 C230,108 204,90 174,84Z" />
      <Compresion cx={228} cy={102} rx={18} ry={16} />
      <Rotulo k="tendonBiceps" x={120} y={56} ax={170} ay={70} a="end" />
      <Rotulo k="lacertus" x={262} y={156} ax={256} ay={126} a="start" />
      <Rotulo k="nMediano" x={240} y={22} ax={225} ay={30} a="start" />
      <Rotulo k="arteriaBraquial" x={140} y={18} ax={204} ay={24} a="end" />
      <Rotulo k="pronador" x={120} y={196} ax={170} ay={168} a="end" />
    </>
  );
}
