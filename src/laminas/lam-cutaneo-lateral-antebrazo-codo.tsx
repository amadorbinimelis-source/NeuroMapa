// Lámina lam-cutaneo-lateral-antebrazo-codo (prototipo: FIG). Textos en i18n: laminas.lam-cutaneo-lateral-antebrazo-codo.
import { Nervio, Vena, Compresion, Fascia, Rotulo } from './piezas';
import { CodoAnterior, Biceps } from './bases';

export const ID = 'lam-cutaneo-lateral-antebrazo-codo';

export default function Dibujo() {
  return (
    <>
      <CodoAnterior />
      <Biceps />
      <Vena d="M58,0 C78,60 92,120 80,230" w={5} />
      <Fascia d="M30,90 L330,90" />
      <Nervio d="M118,0 C128,32 150,56 166,80 C160,104 136,140 108,230" w={4} />
      <Compresion cx={165} cy={84} rx={16} ry={13} />
      <Rotulo k="tendonBiceps" x={230} y={56} ax={176} ay={68} a="start" />
      <Rotulo k="fascia" x={356} y={84} a="end" />
      <Rotulo k="nCutaneoLateral" x={122} y={178} ax={125} ay={168} a="end" />
      <Rotulo k="venaCefalica" x={92} y={22} ax={68} ay={28} a="start" />
    </>
  );
}
