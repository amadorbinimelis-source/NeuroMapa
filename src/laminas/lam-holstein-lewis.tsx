// Lámina lam-holstein-lewis (prototipo: FIG). Textos en i18n: laminas.lam-holstein-lewis.
import { Hueso, Musculo, LigamentoCanto, Nervio, Compresion, Fractura, Texto, Rotulo } from './piezas';

export const ID = 'lam-holstein-lewis';

export default function Dibujo() {
  return (
    <>
      {/* Dibujo del prototipo en espejo: en un brazo derecho visto por lateral, anterior queda a la derecha (P1.5). */}
      <g transform="matrix(-1 0 0 1 360 0)">
      <Hueso d="M150,0 L200,0 L198,200 C214,206 214,226 198,230 L150,230 C136,226 138,206 152,200Z" />
      <Fractura d="M150,110 C165,130 185,140 200,170" />
      <Musculo f="V" tenue d="M50,96 L148,100 L150,230 L70,230Z" />
      <LigamentoCanto d="M176,30 L176,200" w={4} />
      <Nervio d="M290,0 C250,40 214,84 192,120 L176,140 C160,160 130,190 104,230" />
      <Compresion cx={176} cy={140} rx={18} ry={18} />
      </g>
      <Rotulo k="septo" x={4} y={40} ax={182} ay={40} a="start" />
      <Rotulo k="fractura" x={4} y={176} ax={164} ay={164} a="start" />
      <Rotulo k="nRadial" x={4} y={118} ax={172} ay={130} a="start" />
      <Texto k="braquiorradial" x={262} y={174} />
    </>
  );
}
