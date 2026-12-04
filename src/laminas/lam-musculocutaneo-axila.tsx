// Lámina lam-musculocutaneo-axila (prototipo: FIG). Textos en i18n: laminas.lam-musculocutaneo-axila.
import { Nervio, Compresion, Rotulo } from './piezas';
import { HombroLuxado, HombroLuxadoRotulos } from './bases';

export const ID = 'lam-musculocutaneo-axila';

export default function Dibujo() {
  return (
    <>
      <HombroLuxado />
      <Nervio d="M342,0 C330,50 312,96 298,124 C284,152 262,176 238,200 L214,230" />
      <Compresion cx={292} cy={134} rx={15} />
      <HombroLuxadoRotulos />
      <Rotulo k="nMusculocutaneo" x={190} y={212} ax={232} ay={206} a="end" />
    </>
  );
}
