// Lámina lam-mediano-digital (prototipo: FIG). Textos en i18n: laminas.lam-mediano-digital.
import { Hueso, Nervio, Arteria, Compresion, Flecha, Piel, Texto, Rotulo } from './piezas';

export const ID = 'lam-mediano-digital';

export default function Dibujo() {
  return (
    <>
      <Piel d="M140,0 L220,0 L224,180 C224,214 136,214 136,180Z" />
      <Hueso d="M162,0 L198,0 L196,70 L164,70Z" />
      <Hueso d="M164,76 L196,76 L194,130 L166,130Z" />
      <Hueso d="M166,136 L194,136 C194,170 166,170 166,136Z" />
      {/* La arteria va dorsal al nervio: se dibuja debajo y algo más periférica (P1.5). */}
      <Arteria d="M148,0 L150,190" w={2} />
      <Arteria d="M212,0 L210,190" w={2} />
      <Nervio d="M155,0 L156,192" w={3} />
      <Nervio d="M205,0 L204,192" w={3} />
      <circle className="iob" cx="306" cy="110" r="66" />
      <Flecha d="M248,110 L222,110" />
      <Compresion cx={205} cy={110} rx={12} ry={24} />
      <Texto k="presion" x={306} y={114} />
      <Rotulo k="nDigital" x={130} y={60} ax={155} ay={60} a="end" />
      <Rotulo k="arteriaDigital" x={130} y={150} ax={149} ay={150} a="end" />
    </>
  );
}
