// Lámina lam-tunel-radial (prototipo: FIG). Textos en i18n: laminas.lam-tunel-radial.
import { Compresion } from './piezas';
import { TunelRadial, TunelRadialRotulos } from './bases';

export const ID = 'lam-tunel-radial';
/** Más alta que el resto para la leyenda numerada. */
export const ALTO = 340;

export default function Dibujo() {
  return (
    <>
      <TunelRadial />
      <Compresion cx={126} cy={140} rx={46} ry={64} />
      <TunelRadialRotulos />
    </>
  );
}
