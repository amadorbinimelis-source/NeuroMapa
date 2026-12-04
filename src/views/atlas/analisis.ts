/**
 * Lo que el Atlas necesita calcular para pintar la selección actual. Todo sale del motor y del grafo.
 */
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Condicion, I18n, Nervio, Segmento } from '../../../schema/index';
import { grafo, type Grafo } from '../../data/grafo';
import { candidatas } from '../../engine/candidatas';
import { efectos, tramosAfectados, type Efectos } from '../../engine/efectos';
import { MEDIDAS } from '../../dibujo/diagrama';
import { rangoRaices } from '../../dibujo/disenoDiagrama';
import { useAtlas, type Seleccion } from './estado';

/** Texto en el idioma activo; si falta la traducción, en castellano. */
export function useTr() {
  const { i18n } = useTranslation();
  const l = (i18n.resolvedLanguage ?? 'es') as keyof I18n;
  return useCallback((t: I18n) => t[l] || t.es, [l]);
}

/** «Cordón lateral + Cordón medial · C6–T1». */
export function origenDe(n: Nervio, tr: (t: I18n) => string, g: Grafo = grafo): string {
  const partes = n.origen.map((id) => {
    const pl = g.plexo.find((p) => p.id === id);
    if (pl) return tr(pl.nombre);
    return g.raices.find((r) => r.id === id)?.nivel ?? id;
  });
  return `${partes.join(' + ')} · ${rangoRaices(n.raices, g)}`;
}

/** Tramo de una línea: segmento, desde qué pos y hasta qué pos. */
export type Tramo = { segmento: string; desde: number; hasta: number };

/** Camino desde un punto hacia proximal, hasta el origen del nervio. */
export function rutaHasta(segmento: string, pos: number, g: Grafo = grafo): Tramo[] {
  const r: Tramo[] = [];
  let seg: string | null = segmento;
  let hasta = pos;
  while (seg) {
    const s: Segmento | undefined = g.segmento.get(seg)?.segmento;
    if (!s) break;
    r.push({ segmento: seg, desde: s.padre ? s.desde : MEDIDAS.inicioY, hasta });
    hasta = s.origenPos ?? s.desde;
    seg = s.padre;
  }
  return r;
}

/** Nervio al que pertenece un segmento. */
export const nervioDeSegmento = (s: string) => grafo.segmento.get(s)?.nervio ?? null;

/** Puntos (segmento, pos) de un músculo o territorio. */
export function puntosDe(sel: Seleccion): { segmento: string; pos: number }[] {
  if (!sel) return [];
  if (sel.tipo === 'musculo') return grafo.musculos.find((m) => m.id === sel.id)?.inervacion ?? [];
  if (sel.tipo === 'territorio') {
    const t = grafo.territorios.find((x) => x.id === sel.id);
    return t ? [t] : [];
  }
  return [];
}

export type Analisis = {
  nervio: Nervio;
  condicion: Condicion | null;
  efectos: Efectos | null;
  /** Segmento → pos desde la que está afectado. */
  afectado: Map<string, number> | null;
  /** Ruta azul desde el objeto seleccionado hasta el origen. */
  ruta: Tramo[] | null;
  candidatas: Condicion[];
};

export function useAnalisis(): Analisis {
  const nervioId = useAtlas((s) => s.nervio);
  const sel = useAtlas((s) => s.seleccion);
  return useMemo(() => {
    const nervio = grafo.nervios.find((n) => n.id === nervioId)!;
    const r: Analisis = { nervio, condicion: null, efectos: null, afectado: null, ruta: null, candidatas: [] };
    if (sel?.tipo === 'condicion') {
      const c = grafo.condiciones.find((x) => x.id === sel.id) ?? null;
      if (c && 'segmento' in c.lugar && nervioDeSegmento(c.lugar.segmento) === nervioId) {
        r.condicion = c;
        r.efectos = efectos(c, grafo);
        r.afectado = tramosAfectados(c.lugar, grafo);
      }
    }
    if (sel?.tipo === 'musculo' || sel?.tipo === 'territorio') {
      const propios = puntosDe(sel).filter((p) => nervioDeSegmento(p.segmento) === nervioId);
      if (propios.length) r.ruta = propios.flatMap((p) => rutaHasta(p.segmento, p.pos));
      r.candidatas = candidatas(sel.id, grafo);
    }
    if (sel?.tipo === 'zona') r.candidatas = candidatas(sel.id, grafo);
    return r;
  }, [nervioId, sel]);
}
