// Lámina lam-interoseo-anterior (prototipo: FIG). Textos en i18n: laminas.lam-interoseo-anterior.
import { Hueso, Musculo, Nervio, Compresion, Membrana, Texto, Rotulo } from './piezas';

export const ID = 'lam-interoseo-anterior';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M50,0 L76,0 L90,230 L64,230Z" />
      <Hueso d="M270,0 L296,0 L282,230 L256,230Z" />
      <Membrana d="M80,20 L270,20 L262,230 L88,230Z" />
      <Musculo f="V" d="M80,60 C100,58 120,64 130,80 L124,230 L92,230Z" />
      <Musculo f="V" d="M262,40 C240,40 220,50 210,70 L214,230 L258,230Z" />
      <Nervio d="M192,50 C176,72 164,96 162,130 L162,220" w={3} />
      {/* Gantzer: posterior al n. mediano en todos los estudios; con el NIA la relación varía (P1.5). */}
      <Musculo f="E" d="M222,70 C196,90 176,112 146,150 L154,160 C182,124 202,102 230,84Z" />
      <Nervio d="M172,84 C167,96 163,112 162,130" w={3} profundo />
      <Nervio d="M196,0 C194,50 192,110 190,230" />
      <Compresion cx={170} cy={104} rx={20} ry={18} />
      <Texto k="flp" x={110} y={130} />
      <Texto k="fcp" x={236} y={130} />
      <Rotulo k="gantzer" x={356} y={74} ax={224} ay={80} a="end" />
      <Rotulo k="nInteroseoAnterior" x={150} y={194} ax={162} ay={196} a="end" />
      <Rotulo k="nMediano" x={204} y={15} ax={196} ay={8} a="start" />
    </>
  );
}
