// Lámina lam-supinador-borde-distal (prototipo: FIG). Textos en i18n: laminas.lam-supinador-borde-distal.
import { Compresion } from './piezas';
import { TunelRadial, TunelRadialRotulos } from './bases';

export const ID = 'lam-supinador-borde-distal';
/** Más alta que el resto para la leyenda numerada. */
export const ALTO = 340;

export default function Dibujo() {
  return (
    <>
      <TunelRadial />
      <Compresion cx={110} cy={198} rx={20} ry={12} />
      <TunelRadialRotulos />
    </>
  );
}
