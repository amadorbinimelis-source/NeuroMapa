// Lámina lam-arcada-fcs (prototipo: FIG). Textos en i18n: laminas.lam-arcada-fcs.
import { Hueso, Musculo, LigamentoCanto, Nervio, Compresion, Rotulo } from './piezas';

export const ID = 'lam-arcada-fcs';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M60,0 L86,0 L96,230 L70,230Z" />
      <Hueso d="M262,0 L288,0 L272,230 L248,230Z" />
      <Nervio d="M164,96 C162,140 160,190 160,230" profundo />
      <Musculo f="V" d="M90,38 C130,56 150,82 160,96 C172,82 196,56 256,42 L258,70 C218,80 192,108 184,140 L184,230 L140,230 L140,140 C132,108 112,84 88,70Z" />
      <LigamentoCanto d="M118,72 C138,88 168,96 214,76" w={6} />
      <Nervio d="M170,0 C168,40 166,70 164,92" />
      <Compresion cx={165} cy={88} rx={22} ry={14} />
      <Rotulo k="arcada" x={356} y={104} ax={208} ay={80} a="end" />
      <Rotulo k="fcs" x={130} y={176} ax={150} ay={170} a="end" />
      <Rotulo k="nMediano" x={180} y={16} ax={170} ay={6} a="start" />
    </>
  );
}
