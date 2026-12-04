// Lámina lam-musculocutaneo-coracobraquial (prototipo: FIG). Textos en i18n: laminas.lam-musculocutaneo-coracobraquial.
import { Hueso, HuesoE, Musculo, Nervio, Compresion, Rotulo } from './piezas';

export const ID = 'lam-musculocutaneo-coracobraquial';

export default function Dibujo() {
  return (
    <>
      <HuesoE cx={85} cy={18} rx={30} />
      <Hueso d="M60,20 L98,20 L94,230 L58,230Z" />
      <Hueso d="M250,10 C220,4 180,10 160,25 C165,35 180,34 195,30 C215,28 235,30 250,36Z" />
      <Nervio d="M180,85 C165,105 150,125 140,140" profundo />
      <Musculo f="D" d="M165,28 C190,40 200,80 170,130 C150,160 120,175 98,180 L96,160 C120,150 140,130 150,100 C160,70 160,45 165,28Z" />
      <Nervio d="M320,40 C260,56 210,70 182,86" />
      <Nervio d="M140,140 C128,160 118,190 112,230" />
      <Nervio d="M208,72 C198,64 190,58 182,54" w={2.5} />
      <Compresion cx={180} cy={88} rx={16} ry={14} />
      <Rotulo k="apofisisCoracoides" x={356} y={18} ax={240} ay={22} a="end" />
      <Rotulo k="coracobraquial" x={200} y={158} ax={160} ay={122} a="start" />
      <Rotulo k="nMusculocutaneo" x={356} y={60} ax={300} ay={46} a="end" />
      <Rotulo k="ramaCoracobraquial" x={356} y={118} ax={196} ay={62} a="end" />
      <Rotulo k="humero" x={100} y={222} ax={90} ay={212} a="start" />
    </>
  );
}
