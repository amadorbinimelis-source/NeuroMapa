// Lámina lam-mediano-brazo (prototipo: FIG). Textos en i18n: laminas.lam-mediano-brazo.
import { Hueso, Musculo, Nervio, Arteria, Compresion, Flecha, Piel, Texto, Rotulo } from './piezas';

export const ID = 'lam-mediano-brazo';

export default function Dibujo() {
  return (
    <>
      <Piel d="M10,74 C120,62 240,62 350,78 L350,170 C240,182 120,182 10,166Z" />
      <Hueso d="M10,122 C120,118 240,118 350,126 L350,146 C240,140 120,140 10,144Z" />
      <Musculo f="H" tenue d="M10,74 C120,62 240,62 350,78 L350,96 C240,91 120,91 10,98Z" />
      {/* Paquete en el surco bicipital medial, bajo la piel y apoyado en el húmero (P1.5). */}
      <Arteria d="M10,104 C120,102 240,102 350,108" w={4} />
      <Nervio d="M10,112 C120,110 240,110 350,116" />
      <ellipse className="iob" cx="180" cy="32" rx="70" ry="24" />
      <Flecha d="M150,58 L150,92" />
      <Flecha d="M210,58 L210,92" />
      <Compresion cx={180} cy={110} rx={40} ry={13} />
      <Texto k="presion" x={180} y={36} />
      <Rotulo k="arteriaBraquial" x={70} y={206} ax={70} ay={104} a="middle" />
      <Rotulo k="nMediano" x={290} y={206} ax={290} ay={113} a="middle" />
      <Rotulo k="humero" x={180} y={168} ax={180} ay={140} a="middle" />
    </>
  );
}
