// Lámina lam-axilar-luxacion-anterior (prototipo: FIG). Textos en i18n: laminas.lam-axilar-luxacion-anterior.
import { Nervio, Compresion, Rotulo } from './piezas';
import { HombroLuxado, HombroLuxadoRotulos } from './bases';

export const ID = 'lam-axilar-luxacion-anterior';

export default function Dibujo() {
  return (
    <>
      <HombroLuxado />
      <Nervio d="M340,0 C318,60 286,150 252,186 C230,208 196,212 168,198" />
      <Compresion cx={222} cy={196} rx={16} ry={14} />
      <HombroLuxadoRotulos />
      <Rotulo k="nAxilar" x={300} y={218} ax={252} ay={190} a="middle" />
    </>
  );
}
