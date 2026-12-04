// Lámina lam-cubital-gancho-ganchoso (prototipo: FIG). Textos en i18n: laminas.lam-cubital-gancho-ganchoso.
import { Nervio, Compresion, Fractura, Rotulo } from './piezas';
import { Guyon, GuyonRotulos } from './bases';

export const ID = 'lam-cubital-gancho-ganchoso';

export default function Dibujo() {
  return (
    <>
      <Guyon />
      <Nervio d="M226,106 C240,114 252,122 262,132" w={2.2} />
      <Fractura d="M186,98 L194,92 L190,104 L200,98" />
      <Compresion cx={178} cy={142} rx={22} ry={14} />
      <GuyonRotulos />
      <Rotulo k="ramasHipotenares" x={356} y={136} ax={262} ay={132} a="end" />
    </>
  );
}
