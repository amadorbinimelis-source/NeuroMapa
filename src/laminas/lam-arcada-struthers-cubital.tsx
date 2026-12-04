// Lámina lam-arcada-struthers-cubital (prototipo: FIG). Textos en i18n: laminas.lam-arcada-struthers-cubital.
import { Hueso, HuesoE, Musculo, Ligamento, LigamentoCanto, Nervio, Compresion, Texto, Rotulo } from './piezas';

export const ID = 'lam-arcada-struthers-cubital';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M150,0 L196,0 L194,180 C210,190 212,214 194,222 L150,222 C134,214 138,190 152,180Z" />
      <HuesoE cx={174} cy={206} rx={32} ry={18} />
      <Musculo f="V" tenue d="M40,0 L148,0 L150,180 L60,186Z" />
      <Musculo f="V" tenue d="M198,0 L300,0 L292,180 L200,186Z" />
      <LigamentoCanto d="M174,0 L174,184" w={4} />
      <Nervio d="M110,0 C140,30 165,50 186,70 C200,96 210,140 206,180 C204,200 200,214 196,230" />
      <Ligamento d="M178,108 L262,96 L264,110 L180,122Z" />
      <Compresion cx={206} cy={114} rx={20} ry={18} />
      <Texto k="braquial" x={96} y={60} />
      <Texto k="triceps" x={250} y={40} />
      <Rotulo k="septo" x={150} y={22} ax={174} ay={34} a="end" />
      <Rotulo k="arcada" x={356} y={152} ax={262} ay={104} a="end" />
      <Rotulo k="epicondiloMedial" x={130} y={214} ax={146} ay={208} a="end" />
      <Rotulo k="nCubital" x={100} y={110} ax={150} ay={42} a="end" />
    </>
  );
}
