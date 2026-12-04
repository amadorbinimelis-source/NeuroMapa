// Lámina lam-mediano-brazo (prototipo: FIG). Textos en i18n: laminas.lam-mediano-brazo.
import { Hueso, Musculo, Nervio, Arteria, Compresion, Flecha, Piel, Texto, Rotulo } from './piezas';

export const ID = 'lam-mediano-brazo';

export default function Dibujo() {
  return (
    <>
      <Piel d="M10,74 C120,62 240,62 350,78 L350,170 C240,182 120,182 10,166Z" />
      <Hueso d="M10,104 C120,100 240,100 350,108 L350,128 C240,122 120,122 10,126Z" />
      <Musculo f="H" tenue d="M10,74 C120,62 240,62 350,78 L350,100 C240,95 120,95 10,102Z" />
      <Arteria d="M10,142 C120,146 240,148 350,142" w={4} />
      <Nervio d="M10,152 C120,156 240,156 350,150" />
      <ellipse className="iob" cx="180" cy="32" rx="70" ry="24" />
      <Flecha d="M150,58 L150,96" />
      <Flecha d="M210,58 L210,96" />
      <Compresion cx={180} cy={152} rx={40} ry={14} />
      <Texto k="presion" x={180} y={36} />
      <Rotulo k="arteriaBraquial" x={70} y={206} ax={70} ay={146} a="middle" />
      <Rotulo k="nMediano" x={280} y={206} ax={280} ay={154} a="middle" />
      <Rotulo k="humero" x={350} y={98} ax={320} ay={114} a="end" />
    </>
  );
}
