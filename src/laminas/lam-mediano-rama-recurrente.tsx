// Lámina lam-mediano-rama-recurrente (prototipo: FIG). Textos en i18n: laminas.lam-mediano-rama-recurrente.
import { Musculo, Ligamento, Nervio, NervioVariante, Compresion, Piel, Rotulo } from './piezas';

export const ID = 'lam-mediano-rama-recurrente';

export default function Dibujo() {
  return (
    <>
      <Piel d="M70,0 L290,0 L300,150 C302,190 280,230 280,230 L80,230 C60,190 40,160 30,120Z" />
      <Musculo f="D" d="M40,90 C60,70 110,80 130,120 C140,160 110,200 70,196 C40,190 26,140 40,90Z" />
      <Nervio d="M180,30 L180,84" profundo />
      <Ligamento d="M110,30 L250,30 L250,84 L110,84Z" />
      <Nervio d="M180,0 L180,30" />
      <Nervio d="M180,84 C180,120 180,160 176,230" />
      <Nervio d="M180,120 C200,150 230,190 250,230" w={3} />
      <Nervio d="M180,110 C160,150 140,190 130,230" w={3} />
      <Nervio d="M172,92 C150,100 130,92 118,82 C106,72 96,80 92,100" w={3} />
      <NervioVariante d="M176,60 C160,62 140,64 120,70" />
      <Compresion cx={146} cy={94} rx={20} ry={14} />
      <Rotulo k="retinaculo" x={256} y={50} ax={248} ay={56} a="start" />
      <Rotulo k="ramaRecurrente" x={96} y={44} ax={118} ay={80} a="end" />
      <Rotulo k="tenar" x={8} y={220} ax={60} ay={186} a="start" />
      <Rotulo k="digitales" x={256} y={170} ax={224} ay={180} a="start" />
    </>
  );
}
