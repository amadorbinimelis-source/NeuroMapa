// Lámina lam-arcada-frohse (prototipo: FIG). Textos en i18n: laminas.lam-arcada-frohse.
import { Compresion } from './piezas';
import { TunelRadial, TunelRadialRotulos } from './bases';

export const ID = 'lam-arcada-frohse';
/** Más alta que el resto para la leyenda numerada. */
export const ALTO = 340;

export default function Dibujo() {
  return (
    <>
      <TunelRadial />
      <Compresion cx={128} cy={138} rx={24} ry={13} />
      <TunelRadialRotulos />
    </>
  );
}
