/**
 * Calcula el dibujo del mapa esquemático de un nervio a partir de data/ y de src/dibujo/diagrama.ts.
 * Función pura: no sabe nada de React ni del estado. La vertical es la `pos` del dato (0–1000).
 */
import { NIVELES, type I18n, type Nervio, type Nivel, type Segmento } from '../../schema/index';
import type { Grafo } from '../data/grafo';
import { CARRIL_X, LADO_ROTULO_CONDICION, MEDIDAS, SEGMENTOS, type Lado } from './diagrama';

export type Punto = [x: number, y: number];
/** Mide el ancho de un texto en unidades del SVG. */
export type Medir = (texto: string, tamano: number, peso?: number) => number;
export type Traducir = (t: I18n) => string;

export type LineaDibujo = {
  segmento: string;
  sensitivo: boolean;
  puntos: Punto[];
  rotulo: { x: number; y: number; texto: string } | null;
};
export type PastillaDibujo = {
  id: string;
  tipo: 'musculo' | 'territorio';
  nombre: string;
  raices: string | null;
  lado: Lado;
  x: number; // borde izquierdo
  y: number; // centro vertical
  ancho: number;
  anclaX: number; // punto del nervio del que sale
  anclaY: number;
};
export type MarcadorDibujo = { id: string; x: number; y: number; lado: Lado; texto: string };
export type BandaDibujo = { nivel: Nivel; desde: number; hasta: number };
export type Caja = { x: number; y: number; ancho: number; alto: number };

export type Diseno = {
  lineas: LineaDibujo[];
  origen: Punto;
  pastillas: PastillaDibujo[];
  marcadores: MarcadorDibujo[];
  bandas: BandaDibujo[];
  caja: Caja;
};

/** Estimación del ancho de un texto si no hay navegador (tests). */
export const medirAproximado: Medir = (texto, tamano) => texto.length * tamano * 0.56;

/** «C5–C7» a partir de una lista de raíces (r-c5, r-c6…). */
export function rangoRaices(ids: string[], g: Grafo): string {
  const niveles = ids.map((id) => g.raices.find((r) => r.id === id)?.nivel ?? id.replace(/^r-/, '').toUpperCase());
  if (niveles.length === 0) return '';
  return niveles.length === 1 ? niveles[0] : `${niveles[0]}–${niveles[niveles.length - 1]}`;
}

/** Puntos de la línea de cada segmento del nervio. */
export function lineasDe(nervio: Nervio): Map<string, Punto[]> {
  const lineas = new Map<string, Punto[]>();
  const pendientes = [...nervio.segmentos];
  // Primero los padres, para poder leer su x en el punto de salida.
  while (pendientes.length) {
    const i = pendientes.findIndex((s) => !s.padre || lineas.has(s.padre));
    if (i < 0) break;
    const s = pendientes.splice(i, 1)[0];
    if (!s.padre) {
      lineas.set(s.id, [
        [CARRIL_X.centro, MEDIDAS.inicioY],
        [CARRIL_X.centro, s.hasta],
      ]);
      continue;
    }
    const salida = s.origenPos ?? s.desde;
    const x0 = xEn(lineas.get(s.padre)!, salida);
    const x1 = CARRIL_X[SEGMENTOS[s.id]?.carril ?? 'lateral'];
    lineas.set(
      s.id,
      x0 === x1
        ? [
            [x0, salida],
            [x1, s.hasta],
          ]
        : [
            [x0, salida],
            [x1, salida + MEDIDAS.desvioRama],
            [x1, s.hasta],
          ],
    );
  }
  return lineas;
}

/** x de una línea a la altura y. */
export function xEn(puntos: Punto[], y: number): number {
  if (y <= puntos[0][1]) return puntos[0][0];
  for (let i = 1; i < puntos.length; i++) {
    const [ax, ay] = puntos[i - 1];
    const [bx, by] = puntos[i];
    if (y <= by) return ax + (bx - ax) * ((y - ay) / (by - ay || 1));
  }
  return puntos[puntos.length - 1][0];
}

/** Trozo de una línea entre y0 e y1 (para pintar encima lo afectado o la ruta). */
export function tramo(puntos: Punto[], y0: number, y1: number): Punto[] {
  const r: Punto[] = [[xEn(puntos, y0), y0]];
  for (const p of puntos) if (p[1] > y0 && p[1] < y1) r.push(p);
  r.push([xEn(puntos, y1), y1]);
  return r;
}

/** Trazado SVG con las esquinas redondeadas. */
export function trazado(p: Punto[], radio = 22): string {
  if (p.length < 3) return 'M' + p.map((q) => q.join(',')).join(' L');
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(radio, l1 / 2, l2 / 2);
    const p1 = [b[0] - ((b[0] - a[0]) / l1) * r, b[1] - ((b[1] - a[1]) / l1) * r];
    const p2 = [b[0] + ((c[0] - b[0]) / l2) * r, b[1] + ((c[1] - b[1]) / l2) * r];
    d += ` L${p1[0]},${p1[1]} Q${b[0]},${b[1]} ${p2[0]},${p2[1]}`;
  }
  const z = p[p.length - 1];
  return d + ` L${z[0]},${z[1]}`;
}

const carrilDe = (s: Segmento) => (s.padre ? (SEGMENTOS[s.id]?.carril ?? 'lateral') : 'centro');

/** Coloca las pastillas de un lado de arriba abajo, sin que se solapen. */
export function repartirAlturas(posiciones: number[], hueco: number = MEDIDAS.huecoPastillas): number[] {
  const orden = posiciones.map((p, i) => ({ p, i })).sort((a, b) => a.p - b.p);
  const ys = new Array<number>(posiciones.length);
  let ultima = -Infinity;
  for (const { p, i } of orden) {
    ultima = Math.max(p, ultima + hueco);
    ys[i] = ultima;
  }
  return ys;
}

/**
 * Bandas de nivel (axila, brazo…) calculadas con el `nivel` de los datos del nervio:
 * cada frontera queda a mitad de camino entre el último punto de un nivel y el primero del siguiente.
 */
export function bandasDe(puntos: { pos: number; nivel: Nivel }[], final: number): BandaDibujo[] {
  // Ordenadas por su posición en el nervio, no por la lista de niveles (el axilar va de «axila» a «hombro»).
  const rangos = NIVELES.map((nivel) => {
    const ps = puntos.filter((p) => p.nivel === nivel).map((p) => p.pos);
    return ps.length ? { nivel, min: Math.min(...ps), max: Math.max(...ps) } : null;
  })
    .filter((r) => r !== null)
    .sort((a, b) => a.min - b.min);
  return rangos.map((r, i) => ({
    nivel: r.nivel,
    desde: i === 0 ? 0 : (rangos[i - 1].max + r.min) / 2,
    hasta: i === rangos.length - 1 ? final : (r.max + rangos[i + 1].min) / 2,
  }));
}

export function disenoDiagrama(nervio: Nervio, g: Grafo, tr: Traducir, medir: Medir = medirAproximado): Diseno {
  const lineas = lineasDe(nervio);
  const segs = new Map(nervio.segmentos.map((s) => [s.id, s]));
  const delNervio = (segmento: string) => segs.has(segmento);

  // Líneas y rótulos de rama.
  const lineasDibujo: LineaDibujo[] = nervio.segmentos.map((s) => {
    const pts = lineas.get(s.id)!;
    let rotulo: LineaDibujo['rotulo'] = null;
    if (s.padre) {
      const carril = carrilDe(s);
      const lado = SEGMENTOS[s.id]?.ladoRotulo ?? (carril === 'centro' ? 'derecha' : 'izquierda');
      const y = (pts[pts.length - 2][1] + s.hasta) / 2;
      rotulo = { x: CARRIL_X[carril] + (lado === 'derecha' ? 16 : -16), y, texto: tr(s.nombre) };
    }
    return { segmento: s.id, sensitivo: s.tipo === 'sensitivo', puntos: pts, rotulo };
  });

  // Pastillas: músculos y territorios del nervio.
  type Base = Omit<PastillaDibujo, 'x' | 'y' | 'ancho'>;
  const bases: Base[] = [];
  for (const m of g.musculos) {
    const p = m.inervacion.find((i) => delNervio(i.segmento));
    if (!p) continue;
    const s = segs.get(p.segmento)!;
    bases.push({
      id: m.id,
      tipo: 'musculo',
      nombre: tr(m.nombre),
      raices: rangoRaices(m.raices.map((r) => r.raiz), g),
      lado: carrilDe(s) === 'centro' ? 'izquierda' : 'derecha',
      anclaX: xEn(lineas.get(s.id)!, p.pos),
      anclaY: p.pos,
    });
  }
  for (const t of g.territorios) {
    if (!delNervio(t.segmento)) continue;
    const s = segs.get(t.segmento)!;
    bases.push({
      id: t.id,
      tipo: 'territorio',
      nombre: tr(t.nombre),
      raices: null,
      lado: carrilDe(s) === 'centro' ? 'izquierda' : 'derecha',
      anclaX: xEn(lineas.get(s.id)!, t.pos),
      anclaY: t.pos,
    });
  }
  const pastillas: PastillaDibujo[] = [];
  for (const lado of ['izquierda', 'derecha'] as const) {
    const delLado = bases.filter((b) => b.lado === lado);
    const ys = repartirAlturas(delLado.map((b) => b.anclaY));
    delLado.forEach((b, i) => {
      const ancho =
        14 +
        medir(b.nombre, MEDIDAS.fuentePastilla, 500) +
        (b.raices ? 10 + medir(b.raices, MEDIDAS.fuenteRaices, 500) : 0) +
        14;
      const x = lado === 'izquierda' ? b.anclaX - MEDIDAS.separacionPastilla - ancho : b.anclaX + MEDIDAS.separacionPastilla;
      pastillas.push({ ...b, x, y: ys[i], ancho });
    });
  }

  // Marcadores ◆ de las condiciones de este nervio.
  const marcadores: MarcadorDibujo[] = [];
  for (const c of g.condiciones) {
    const l = c.lugar;
    if (!('segmento' in l) || !delNervio(l.segmento)) continue;
    const s = segs.get(l.segmento)!;
    const lado = LADO_ROTULO_CONDICION[c.id] ?? (carrilDe(s) === 'centro' ? 'derecha' : 'izquierda');
    marcadores.push({ id: c.id, x: xEn(lineas.get(s.id)!, l.pos), y: l.pos, lado, texto: tr(c.nombreCorto ?? c.nombre) });
  }
  marcadores.sort((a, b) => a.y - b.y);

  // Caja que lo contiene todo (para encuadrar y para el ancho de las bandas).
  const xs: number[] = [CARRIL_X.centro - 40, CARRIL_X.lateral + 40];
  const ys: number[] = [MEDIDAS.inicioY - 30];
  for (const p of pastillas) {
    xs.push(p.x, p.x + p.ancho);
    ys.push(p.y + MEDIDAS.altoPastilla);
  }
  for (const m of marcadores) {
    const w = medir(m.texto, MEDIDAS.fuenteRotulo, 600) + 24;
    xs.push(m.lado === 'derecha' ? m.x + w : m.x - w);
  }
  const finalNervio = Math.max(...nervio.segmentos.map((s) => s.hasta));
  ys.push(finalNervio + 30);
  const minX = Math.min(...xs) - 56; // sitio para el nombre de la banda
  const maxX = Math.max(...xs) + 24;
  const caja = { x: minX, y: Math.min(...ys), ancho: maxX - minX, alto: Math.max(...ys) - Math.min(...ys) };

  // Bandas de nivel.
  const puntos: { pos: number; nivel: Nivel }[] = [];
  for (const m of g.musculos) for (const i of m.inervacion) if (delNervio(i.segmento)) puntos.push(i);
  for (const t of g.territorios) if (delNervio(t.segmento)) puntos.push(t);
  for (const c of g.condiciones) if ('segmento' in c.lugar && delNervio(c.lugar.segmento)) puntos.push(c.lugar);
  const bandas = bandasDe(puntos, caja.y + caja.alto);

  return { lineas: lineasDibujo, origen: [CARRIL_X.centro, MEDIDAS.inicioY], pastillas, marcadores, bandas, caja };
}
