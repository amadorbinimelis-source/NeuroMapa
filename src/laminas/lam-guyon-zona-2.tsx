// Lámina lam-guyon-zona-2 (prototipo: FIG). Textos en i18n: laminas.lam-guyon-zona-2.
import { Compresion, ZonaGris, NumZona } from './piezas';
import { Guyon, GuyonRotulos } from './bases';

export const ID = 'lam-guyon-zona-2';

export default function Dibujo() {
  return (
    <>
      <Guyon />
      <ZonaGris cx={244} cy={62} rx={14} ry={24} n="I" />
      <Compresion cx={214} cy={114} rx={22} ry={16} />
      <ZonaGris cx={244} cy={160} rx={12} ry={22} n="III" />
      <GuyonRotulos />
      <NumZona n="II" x={214} y={148} />
    </>
  );
}
