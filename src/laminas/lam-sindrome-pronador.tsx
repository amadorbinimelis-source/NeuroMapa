// Lámina lam-sindrome-pronador (prototipo: FIG). Textos en i18n: laminas.lam-sindrome-pronador.
import { Hueso, HuesoE, Musculo, Nervio, Compresion, Rotulo } from './piezas';

export const ID = 'lam-sindrome-pronador';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M70,0 L96,0 L104,230 L78,230Z" />
      <Hueso d="M236,40 L262,40 L248,230 L224,230Z" />
      <HuesoE cx={286} cy={26} rx={24} ry={18} />
      <Musculo f="D" d="M236,74 C204,88 160,122 108,150 L106,164 C160,140 208,108 244,90Z" />
      <Nervio d="M222,0 C220,50 212,100 206,140 C202,170 196,200 192,230" />
      <Nervio d="M208,126 C196,150 186,180 176,230" w={3} />
      <Musculo f="D" tenue d="M286,40 C240,66 166,124 104,160 L108,184 C172,144 246,90 296,58Z" />
      <Compresion cx={208} cy={112} rx={20} ry={18} />
      <Rotulo k="cabezaHumeral" x={356} y={108} ax={262} ay={74} a="end" />
      <Rotulo k="cabezaCubital" x={150} y={56} ax={226} ay={84} a="end" />
      <Rotulo k="nMediano" x={232} y={16} ax={222} ay={6} a="start" />
      <Rotulo k="nInteroseoAnterior" x={150} y={198} ax={184} ay={206} a="end" />
      <Rotulo k="epicondiloMedial" x={356} y={60} ax={300} ay={28} a="end" />
    </>
  );
}
