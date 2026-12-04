// Lámina lam-radial-surco-espiral (prototipo: FIG). Textos en i18n: laminas.lam-radial-surco-espiral.
import { Hueso, Musculo, Nervio, Arteria, Compresion, Flecha, Fractura, Objeto, Surco, Texto, Rotulo } from './piezas';

export const ID = 'lam-radial-surco-espiral';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M140,0 L200,0 L196,230 L144,230Z" />
      <Surco d="M128,58 C158,88 190,120 212,160" />
      <Fractura d="M138,118 L152,126 L164,114 L178,128 L190,116 L202,124" />
      <Arteria d="M76,30 C104,50 132,72 156,92 C180,116 198,142 218,170" w={3} />
      <Nervio d="M70,20 C100,40 130,62 150,82 C176,108 196,134 214,164 C228,186 250,210 270,230" />
      <Musculo f="V" tenue d="M210,0 L330,0 L310,230 L216,230Z" />
      <Objeto d="M30,132 L132,112 L138,130 L36,152Z" />
      <Flecha d="M60,186 L86,148" />
      <Compresion cx={168} cy={112} rx={22} ry={18} />
      <Rotulo k="surco" x={110} y={214} ax={206} ay={152} a="end" />
      <Rotulo k="nRadialArteria" x={20} y={16} ax={70} ay={20} a="start" />
      <Rotulo k="fractura" x={356} y={120} ax={204} ay={122} a="end" />
      <Texto k="silla" x={84} y={172} />
      <Texto k="triceps" x={270} y={40} />
    </>
  );
}
