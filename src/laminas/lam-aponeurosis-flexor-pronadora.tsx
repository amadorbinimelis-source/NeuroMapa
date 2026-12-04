// Lámina lam-aponeurosis-flexor-pronadora (prototipo: FIG). Textos en i18n: laminas.lam-aponeurosis-flexor-pronadora.
import { Hueso, HuesoE, Musculo, Ligamento, Nervio, Compresion, Cota, Texto, Rotulo } from './piezas';

export const ID = 'lam-aponeurosis-flexor-pronadora';

export default function Dibujo() {
  return (
    <>
      <HuesoE cx={40} cy={92} rx={26} ry={22} />
      <Hueso d="M60,140 L350,150 L350,168 L60,160Z" />
      <Musculo f="H" d="M60,112 L350,120 L350,148 L60,140Z" />
      <Nervio d="M0,96 C40,100 80,110 140,118 C200,124 280,126 360,128" />
      <Musculo f="H" tenue d="M50,70 C150,66 260,80 350,96 L350,114 C260,104 150,96 60,100Z" />
      <Ligamento d="M150,82 L170,82 L172,140 L152,140Z" />
      <Compresion cx={161} cy={120} rx={18} ry={18} />
      <Cota d="M40,200 L160,200 M40,194 L40,206 M160,194 L160,206" />
      <Texto k="distancia" x={100} y={220} />
      <Rotulo k="aponeurosis" x={356} y={36} ax={166} ay={84} a="end" />
      <Texto k="fcu" x={280} y={94} />
      <Texto k="fcp" x={280} y={142} />
      <Rotulo k="epicondiloMedial" x={14} y={136} ax={40} ay={112} a="start" />
      <Rotulo k="nCubital" x={356} y={186} ax={330} ay={128} a="end" />
    </>
  );
}
