// Lámina lam-guyon-zona-1 (prototipo: FIG). Textos en i18n: laminas.lam-guyon-zona-1.
import { Compresion, ZonaGris, NumZona } from './piezas';
import { Guyon, GuyonRotulos } from './bases';

export const ID = 'lam-guyon-zona-1';

export default function Dibujo() {
  return (
    <>
      <Guyon />
      <Compresion cx={244} cy={62} rx={18} ry={30} />
      <ZonaGris cx={222} cy={124} rx={16} ry={12} n="II" />
      <ZonaGris cx={244} cy={160} rx={12} ry={22} n="III" />
      <GuyonRotulos />
      <NumZona n="I" x={270} y={66} />
    </>
  );
}
