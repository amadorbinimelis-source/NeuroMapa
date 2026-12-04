// Lámina lam-wartenberg (prototipo: FIG). Textos en i18n: laminas.lam-wartenberg.
import { Hueso, Musculo, Tendon, Nervio, Compresion, Cota, Texto, Rotulo } from './piezas';

export const ID = 'lam-wartenberg';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M10,162 L330,150 L348,172 L10,186Z" />
      <Nervio d="M0,104 C80,106 120,104 150,102" w={3.5} profundo />
      <Musculo f="H" d="M0,60 L140,70 L140,96 L0,100Z" />
      <Musculo f="H" d="M0,108 L140,110 L140,134 L0,140Z" />
      <Tendon d="M140,83 L330,146" />
      <Tendon d="M140,122 L350,112" />
      <Nervio d="M150,102 C200,96 260,86 350,70" w={3.5} />
      <Nervio d="M300,78 L350,92" w={2} />
      <rect className="iob" x="250" y="30" width="34" height="170" rx="6" opacity=".55" />
      <Compresion cx={150} cy={102} rx={18} ry={14} />
      <Texto k="braquiorradial" x={70} y={86} />
      <Texto k="ecrl" x={70} y={130} />
      <Rotulo k="ramaSuperficial" x={356} y={52} ax={330} ay={74} a="end" />
      <Rotulo k="estiloides" x={356} y={200} ax={336} ay={166} a="end" />
      <Texto k="reloj" x={267} y={22} />
      <Cota d="M150,210 L330,210 M150,204 L150,216 M330,204 L330,216" />
      <Texto k="distancia" x={240} y={226} />
    </>
  );
}
