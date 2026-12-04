// Lámina lam-axilar-rama-anterior-transdeltoidea (prototipo: FIG). Textos en i18n: laminas.lam-axilar-rama-anterior-transdeltoidea.
import { Hueso, Musculo, Nervio, Compresion, Cota, PlanoSeparado, Abordaje, Texto, Rotulo } from './piezas';

export const ID = 'lam-axilar-rama-anterior-transdeltoidea';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M70,18 L280,18 C292,22 292,34 280,38 L70,38Z" />
      <PlanoSeparado d="M150,38 L210,38 L206,230 L154,230Z" />
      <Musculo f="V" d="M78,38 L282,38 C288,100 250,170 180,214 C120,170 76,100 78,38Z" />
      {/* Por la cara profunda del deltoides: discontinua (05 · Láminas). */}
      <Nervio d="M52,118 C110,110 170,108 232,114 C262,118 282,126 300,134" profundo />
      <Nervio d="M110,112 L104,84" w={2} profundo />
      <Nervio d="M150,109 L150,80" w={2} profundo />
      <Nervio d="M220,113 L226,84" w={2} profundo />
      <Abordaje d="M180,40 L180,168" />
      <Cota d="M318,38 L318,114 M312,38 L324,38 M312,114 L324,114" />
      <Texto k="distancia" x={312} y={80} a="end" />
      <Compresion cx={180} cy={112} rx={16} ry={14} />
      <Rotulo k="acromion" x={356} y={15} ax={286} ay={26} a="end" />
      <Rotulo k="deltoides" x={110} y={204} ax={140} ay={170} a="end" />
      <Rotulo k="ramaAnterior" x={8} y={156} ax={60} ay={120} a="start" />
      <Rotulo k="separacion" x={190} y={196} ax={180} ay={166} a="start" />
    </>
  );
}
