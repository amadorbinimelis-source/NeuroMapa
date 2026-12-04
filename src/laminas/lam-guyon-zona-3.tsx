// Lámina lam-guyon-zona-3 (prototipo: FIG). Textos en i18n: laminas.lam-guyon-zona-3.
import { Compresion, ZonaGris, NumZona } from './piezas';
import { Guyon, GuyonRotulos } from './bases';

export const ID = 'lam-guyon-zona-3';

export default function Dibujo() {
  return (
    <>
      <Guyon />
      <ZonaGris cx={244} cy={62} rx={14} ry={24} n="I" />
      <ZonaGris cx={214} cy={116} rx={16} ry={12} n="II" />
      <Compresion cx={244} cy={160} rx={14} ry={30} />
      <GuyonRotulos />
      <NumZona n="III" x={274} y={168} />
    </>
  );
}
