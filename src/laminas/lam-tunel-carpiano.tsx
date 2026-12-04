// Lámina lam-tunel-carpiano (prototipo: FIG). Textos en i18n: laminas.lam-tunel-carpiano.
import { Hueso, HuesoE, Ligamento, Compresion, Piel, NervioCorte, ArteriaCorte, TendonCorte, Texto, Rotulo } from './piezas';

export const ID = 'lam-tunel-carpiano';

export default function Dibujo() {
  return (
    <>
      <Piel d="M14,96 C110,58 250,58 350,82 L350,110 C250,92 110,94 14,124Z" />
      <HuesoE cx={64} cy={120} rx={16} ry={14} />
      <HuesoE cx={76} cy={148} rx={26} ry={22} />
      <HuesoE cx={120} cy={174} rx={22} ry={20} />
      <HuesoE cx={170} cy={182} rx={28} ry={24} />
      <HuesoE cx={226} cy={172} rx={28} ry={22} />
      <Hueso d="M236,154 L252,114 L264,118 L254,158Z" />
      <HuesoE cx={300} cy={150} rx={20} ry={18} />
      <TendonCorte cx={100} cy={140} />
      <TendonCorte cx={140} cy={124} />
      <TendonCorte cx={166} cy={120} />
      <TendonCorte cx={194} cy={122} />
      <TendonCorte cx={152} cy={144} />
      <TendonCorte cx={146} cy={162} />
      <TendonCorte cx={174} cy={158} />
      <TendonCorte cx={200} cy={154} />
      <TendonCorte cx={222} cy={140} />
      <NervioCorte cx={120} cy={122} rx={14} ry={9} />
      <NervioCorte cx={118} cy={86} rx={4.5} />
      <ArteriaCorte cx={284} cy={106} r={5} />
      <NervioCorte cx={302} cy={110} rx={8} ry={6} />
      <Ligamento d="M66,108 C110,84 210,82 262,108 L260,122 C210,98 112,100 70,124Z" />
      <Ligamento d="M268,98 C290,88 320,90 340,102 L338,110 C318,98 292,98 270,106Z" />
      <Compresion cx={120} cy={122} rx={22} ry={16} />
      <Rotulo k="ligamento" x={200} y={44} ax={236} ay={96} a="start" />
      <Rotulo k="ramaPalmar" x={100} y={22} ax={118} ay={82} a="start" />
      <Rotulo k="nMediano" x={4} y={52} ax={108} ay={120} a="start" />
      <Rotulo k="tendones" x={356} y={198} ax={224} ay={146} a="end" />
      <Rotulo k="guyon" x={356} y={20} ax={300} ay={104} a="end" />
      <Texto k="radial" x={8} y={222} a="start" />
      <Texto k="cubital" x={352} y={222} a="end" />
    </>
  );
}
