// Lámina lam-axilar-luxacion-anterior (prototipo: FIG). Textos en i18n: laminas.lam-axilar-luxacion-anterior.
import { Nervio, Compresion, Rotulo } from './piezas';
import { HombroLuxado, HombroLuxadoRotulos } from './bases';

export const ID = 'lam-axilar-luxacion-anterior';

export default function Dibujo() {
  return (
    <>
      <HombroLuxado />
      <Nervio d="M350,0 C350,80 340,170 318,198 C308,210 296,216 284,218" />
      {/* Por detrás del cuello quirúrgico. */}
      <Nervio d="M284,218 C266,220 246,218 228,212" profundo />
      <Compresion cx={312} cy={196} rx={16} ry={14} />
      <HombroLuxadoRotulos />
      <Rotulo k="nAxilar" x={190} y={214} ax={232} ay={212} a="end" />
    </>
  );
}
