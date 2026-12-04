// Lámina lam-musculocutaneo-axila (prototipo: FIG). Textos en i18n: laminas.lam-musculocutaneo-axila.
import { Nervio, Compresion, Rotulo } from './piezas';
import { HombroLuxado, HombroLuxadoRotulos } from './bases';

export const ID = 'lam-musculocutaneo-axila';

export default function Dibujo() {
  return (
    <>
      <HombroLuxado />
      <Nervio d="M340,0 C312,28 270,66 246,104 C232,126 226,150 214,196 L206,230" />
      <Compresion cx={230} cy={140} rx={15} />
      <HombroLuxadoRotulos />
      <Rotulo k="nMusculocutaneo" x={352} y={206} ax={214} ay={194} a="end" />
    </>
  );
}
