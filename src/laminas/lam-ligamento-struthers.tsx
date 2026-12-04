// Lámina lam-ligamento-struthers (prototipo: FIG). Textos en i18n: laminas.lam-ligamento-struthers.
import { Hueso, Ligamento, Nervio, Arteria, Compresion, Rotulo } from './piezas';

export const ID = 'lam-ligamento-struthers';

export default function Dibujo() {
  return (
    <>
      <Hueso d="M146,0 L192,0 C194,70 202,128 226,156 C234,164 230,178 218,178 L203,176 C193,186 160,186 150,176 L135,178 C123,178 120,164 128,156 C146,128 150,70 146,0Z" />
      <Hueso d="M194,70 L238,94 L234,102 L196,90Z" />
      <Arteria d="M262,0 C258,60 250,104 240,140 C232,170 214,200 196,230" w={4} />
      <Nervio d="M274,0 C270,60 262,104 252,140 C244,170 226,204 212,230" />
      <Ligamento d="M236,98 C250,124 246,150 230,160 L224,156 C238,145 242,126 230,102Z" />
      <Compresion cx={244} cy={128} rx={22} ry={26} />
      <Rotulo k="proceso" x={134} y={64} ax={212} ay={84} a="end" />
      <Rotulo k="ligamento" x={356} y={104} ax={248} ay={118} a="end" />
      <Rotulo k="epicondiloMedial" x={130} y={214} ax={206} ay={176} a="end" />
      <Rotulo k="nMedianoArteria" x={356} y={18} ax={272} ay={12} a="end" />
    </>
  );
}
