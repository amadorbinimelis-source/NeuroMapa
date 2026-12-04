/**
 * Piezas de dibujo comunes de las láminas (estilo de atlas, 03_arquitectura.md · Estilo visual).
 * Solo geometría y estilo: los textos se leen de i18n (`laminas.<id>.r.<clave>` o `laminas.comun.<clave>`).
 * Las coordenadas vienen del prototipo (08_prototipo_referencia.html, objeto FIG).
 */
import { useContext } from 'react';
import { claveRotulo, LaminaCtx } from './contexto';

type D = { d: string };
type Fibra = 'V' | 'H' | 'D' | 'E';

export const Hueso = ({ d }: D) => <path className="ib" d={d} />;
export const HuesoE = ({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse className="ib" cx={cx} cy={cy} rx={rx} ry={ry ?? rx} />
);
/** Músculo con fibras: V vertical, H horizontal, D y E oblicuas. `tenue` = plano más superficial, semitransparente. */
export const Musculo = ({ d, f = 'V', tenue }: D & { f?: Fibra; tenue?: boolean }) => (
  <path className={'im' + (tenue ? ' t' : '')} fill={`url(#fb${f})`} d={d} />
);
/** Ligamento o retináculo (azul rayado). */
export const Ligamento = ({ d }: D) => <path className="ilg" d={d} />;
/** Ligamento o septo visto de canto (trazo azul claro). */
export const LigamentoCanto = ({ d, w = 6 }: D & { w?: number }) => <path className="ilgs" strokeWidth={w} d={d} />;
export const Tendon = ({ d, w = 8 }: D & { w?: number }) => <path className="itd" strokeWidth={w} d={d} />;
/** Nervio. `profundo` = pasa por debajo de otra estructura (discontinuo). */
export const Nervio = ({ d, w = 5, profundo }: D & { w?: number; profundo?: boolean }) => (
  <>
    <path className="ino" strokeWidth={w + 3} d={d} {...(profundo ? { strokeDasharray: '7 5', opacity: 0.6 } : {})} />
    <path className="inv" strokeWidth={w} d={d} {...(profundo ? { strokeDasharray: '7 5', opacity: 0.7 } : {})} />
  </>
);
/** Variante anatómica de un nervio (amarillo oscuro discontinuo). */
export const NervioVariante = ({ d }: D) => <path className="ino2" d={d} />;
export const Arteria = ({ d, w = 3.5 }: D & { w?: number }) => <path className="iar" strokeWidth={w} d={d} />;
export const Vena = ({ d, w = 3 }: D & { w?: number }) => <path className="ivn" strokeWidth={w} d={d} />;
/** Punto de compresión (rojo que late). */
export const Compresion = ({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse className="ihot" cx={cx} cy={cy} rx={rx} ry={ry ?? rx} />
);
/** Zona de referencia no seleccionada (gris discontinuo) con su número romano. */
export const ZonaGris = ({ cx, cy, rx, ry, n }: { cx: number; cy: number; rx: number; ry: number; n: string }) => (
  <>
    <ellipse className="ihz" cx={cx} cy={cy} rx={rx} ry={ry} />
    <NumZona n={n} x={cx} y={cy + 4.5} />
  </>
);
export const Flecha = ({ d }: D) => <path className="iaw" d={d} markerEnd="url(#iah)" />;
export const Fractura = ({ d }: D) => <path className="ifx" d={d} />;
/** Objeto externo (muleta, silla, reloj…). */
export const Objeto = ({ d }: D) => <path className="iob" d={d} />;
export const Piel = ({ d }: D) => <path className="isk" d={d} />;
/** Línea de cota (distancias). */
export const Cota = ({ d }: D) => <path className="idim" d={d} />;
/** Fascia vista de canto (azul gris discontinuo). */
export const Fascia = ({ d }: D) => <path className="ifa" d={d} />;
/** Posición normal de un hueso desplazado (contorno discontinuo). */
export const Fantasma = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => <circle className="igh" cx={cx} cy={cy} r={r} />;
/** Plano separado quirúrgicamente (relleno pálido). */
export const PlanoSeparado = ({ d }: D) => <path className="igh2" d={d} />;
/** Línea de corte o abordaje quirúrgico. */
export const Abordaje = ({ d }: D) => <path className="icut" d={d} />;
/** Membrana interósea (rayado). */
export const Membrana = ({ d }: D) => <path className="iim" d={d} />;
/** Surco óseo. */
export const Surco = ({ d }: D) => <path className="igr" d={d} />;
/** Nervio en corte transversal o visto de frente. */
export const NervioCorte = ({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry?: number }) => (
  <ellipse className="inv2" cx={cx} cy={cy} rx={rx} ry={ry ?? rx} />
);
export const ArteriaCorte = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => <circle className="iarc" cx={cx} cy={cy} r={r} />;
export const TendonCorte = ({ cx, cy, r = 9 }: { cx: number; cy: number; r?: number }) => <circle className="itdc" cx={cx} cy={cy} r={r} />;
/** Número romano de una zona (Guyon). No es texto traducible. */
export const NumZona = ({ n, x, y }: { n: string; x: number; y: number }) => {
  const { rotulos } = useContext(LaminaCtx);
  if (!rotulos) return null;
  return (
    <text className="ilb izn" x={x} y={y} textAnchor="middle">
      {n}
    </text>
  );
};

/** Texto suelto traducido, sin línea guía. */
export function Texto({ k, c, x, y, a = 'middle' }: { k?: string; c?: string; x: number; y: number; a?: Ancla }) {
  const { id, t, rotulos } = useContext(LaminaCtx);
  if (!rotulos) return null;
  return <TextoLineas x={x} y={y} a={a} texto={t(claveRotulo(id, k, c))} />;
}

type Ancla = 'start' | 'middle' | 'end';
const anclaSvg = { start: 'start', middle: 'middle', end: 'end' } as const;

/** Texto que admite varias líneas: «\n» en la traducción. La primera línea está en y. */
function TextoLineas({ x, y, a, texto, clase = 'ilb' }: { x: number; y: number; a: Ancla; texto: string; clase?: string }) {
  const lineas = texto.split('\n');
  return (
    <text className={clase} x={x} y={y} textAnchor={anclaSvg[a]} data-rotulo="">
      {lineas.length === 1
        ? texto
        : lineas.map((l, i) => (
            <tspan key={i} x={x} dy={i === 0 ? 0 : '1.15em'}>
              {l}
            </tspan>
          ))}
    </text>
  );
}

/**
 * Rótulo con línea guía hasta la estructura (ax, ay). `a` es la alineación del texto respecto a (x, y).
 * Sin ax/ay, solo texto.
 */
export function Rotulo(p: { k?: string; c?: string; x: number; y: number; ax?: number; ay?: number; a?: Ancla }) {
  const { id, t, rotulos } = useContext(LaminaCtx);
  if (!rotulos) return null;
  const a = p.a ?? 'start';
  const tx = a === 'start' ? p.x + 3 : a === 'end' ? p.x - 3 : p.x;
  return (
    <>
      {p.ax != null && p.ay != null && (
        <>
          <line className="ilk" x1={p.ax} y1={p.ay} x2={p.x} y2={p.y - 4.5} />
          <circle className="ilkd" cx={p.ax} cy={p.ay} r={2} />
        </>
      )}
      <TextoLineas x={tx} y={p.y} a={a} texto={t(claveRotulo(id, p.k, p.c))} />
    </>
  );
}

/** Número en círculo (leyendas numeradas). Se ve también en la miniatura. */
export const Numero = ({ n, x, y }: { n: number; x: number; y: number }) => {
  const { rotulos } = useContext(LaminaCtx);
  if (!rotulos) return null;
  return (
    <>
      <circle className="inum" cx={x} cy={y} r={8.5} />
      <text className="inumt" x={x} y={y + 4}>
        {n}
      </text>
    </>
  );
};

/**
 * Patrones y marcadores compartidos por todas las láminas. Se monta una sola vez en la página
 * (fuera de la vista, pero no con display:none, que en algunos navegadores anula los patrones).
 */
export function DefinicionesLaminas() {
  const fibra = (id: string, giro: number) => (
    <pattern id={id} width="5" height="10" patternUnits="userSpaceOnUse" patternTransform={giro ? `rotate(${giro})` : undefined}>
      <rect width="5" height="10" fill="#b9504d" />
      <line x1="2.5" y1="0" x2="2.5" y2="10" stroke="#d27b76" strokeWidth="1.5" />
    </pattern>
  );
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true" focusable="false">
      <defs>
        {fibra('fbV', 0)}
        {fibra('fbH', 90)}
        {fibra('fbD', 35)}
        {fibra('fbE', -35)}
        <pattern id="lgp" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#e3eaf2" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#c0cedc" strokeWidth="2" />
        </pattern>
        <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="#c9b893" strokeWidth="1.2" />
        </pattern>
        <marker id="iah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0L10,5L0,10Z" fill="#e11d48" />
        </marker>
      </defs>
    </svg>
  );
}
