// Lámina lam-holstein-lewis (prototipo: FIG). Textos en i18n: laminas.lam-holstein-lewis.
import { Hueso, Musculo, LigamentoCanto, Nervio, Compresion, Fractura, Texto, Rotulo } from './piezas';

export const ID = 'lam-holstein-lewis';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M150,0 L200,0 L198,200 C214,206 214,226 198,230 L150,230 C136,226 138,206 152,200Z" />
      <Fractura d="M150,110 C165,130 185,140 200,170" />
      <Musculo f="V" tenue d="M50,96 L148,100 L150,230 L70,230Z" />
      <LigamentoCanto d="M176,30 L176,200" w={4} />
      <Nervio d="M290,0 C250,40 214,84 192,120 L176,140 C160,160 130,190 104,230" />
      <Compresion cx={176} cy={140} rx={18} ry={18} />
      <Rotulo k="septo" x={356} y={40} ax={178} ay={40} a="end" />
      <Rotulo k="fractura" x={356} y={176} ax={196} ay={164} a="end" />
      <Rotulo k="nRadial" x={356} y={118} ax={188} ay={130} a="end" />
      <Texto k="braquiorradial" x={98} y={174} />
    </>
  );
}
