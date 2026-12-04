// Lámina lam-axilar-fractura-cuello-quirurgico (prototipo: FIG). Textos en i18n: laminas.lam-axilar-fractura-cuello-quirurgico.
import { Hueso, HuesoE, Musculo, Nervio, Compresion, Fractura, Rotulo } from './piezas';

export const ID = 'lam-axilar-fractura-cuello-quirurgico';

export default function Dibujo() {
  return (
    <>
      <HuesoE cx={170} cy={62} rx={50} />
      <Hueso d="M140,92 L204,92 L200,230 L148,230Z" />
      <Hueso d="M206,40 C226,46 230,72 214,92 L200,92Z" />
      <Fractura d="M138,112 L152,120 L164,106 L178,122 L190,108 L206,118" />
      <Nervio d="M40,128 C100,136 150,140 196,134" profundo />
      <Musculo f="V" tenue d="M214,30 C260,40 300,90 296,160 C290,200 250,215 210,220 L206,100Z" />
      <Nervio d="M196,134 C222,130 240,120 258,104 C270,94 282,78 290,60" />
      <Nervio d="M240,120 C256,128 272,134 290,134" w={2.5} />
      <Compresion cx={202} cy={128} rx={18} ry={15} />
      <Rotulo k="fractura" x={118} y={104} ax={150} ay={116} a="end" />
      <Rotulo k="nAxilar" x={10} y={168} ax={70} ay={132} a="start" />
      <Rotulo k="deltoides" x={350} y={196} ax={290} ay={170} a="end" />
    </>
  );
}
