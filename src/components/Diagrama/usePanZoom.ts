/**
 * Desplazamiento (arrastrar), zoom (pellizco, rueda y botones) y toques sobre un SVG.
 * Un toque sin movimiento se entrega a `alTocar` con el elemento tocado.
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { Caja } from '../../dibujo/disenoDiagrama';
import { CARRIL_X } from '../../dibujo/diagrama';

type Vista = { x: number; y: number; w: number; h: number };

const ANCHO_MIN = 180;
const ANCHO_MAX = 3200;
/** Ancho máximo (unidades del SVG) del encuadre inicial en el móvil y punto en el que se centra. */
const ANCHO_LEGIBLE = 760;
const CENTRO_NERVIO = (CARRIL_X.centro + CARRIL_X.lateral) / 2;

export function usePanZoom(
  svg: React.RefObject<SVGSVGElement | null>,
  caja: Caja,
  alTocar: (destino: Element | null) => void,
) {
  const vista = useRef<Vista>({ x: 0, y: 0, w: 1200, h: 1000 });
  const tocar = useRef(alTocar);
  useLayoutEffect(() => {
    tocar.current = alTocar;
  });

  const aplicar = useCallback(() => {
    const v = vista.current;
    svg.current?.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
  }, [svg]);

  /**
   * Encuadra el dibujo. En pantallas estrechas empieza por arriba y, salvo con `todo`, limita el ancho
   * visible para que los rótulos se lean sin hacer zoom (centrado en el nervio; el resto se ve arrastrando).
   */
  const encuadrar = useCallback((todo = false) => {
    const el = svg.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const m = 16;
    const w = caja.ancho + m * 2;
    const h = caja.alto + m * 2;
    if (r.width < 700) {
      const wv = todo ? w : Math.min(w, ANCHO_LEGIBLE);
      const cx = Math.min(Math.max(CENTRO_NERVIO, caja.x - m + wv / 2), caja.x - m + w - wv / 2);
      vista.current = { x: cx - wv / 2, y: caja.y - m, w: wv, h: (wv * r.height) / r.width };
    } else {
      vista.current = { x: caja.x - m, y: caja.y - m, w, h };
    }
    aplicar();
  }, [svg, caja, aplicar]);

  const escala = useCallback(() => {
    const r = svg.current!.getBoundingClientRect();
    const v = vista.current;
    const s = Math.min(r.width / v.w, r.height / v.h);
    return { r, s, ox: (r.width - v.w * s) / 2, oy: (r.height - v.h * s) / 2 };
  }, [svg]);

  const zoomEn = useCallback(
    (f: number, cx: number, cy: number) => {
      const v = vista.current;
      const nw = v.w * f;
      if (nw < ANCHO_MIN || nw > ANCHO_MAX) return;
      const { r, s, ox, oy } = escala();
      const px = v.x + (cx - r.left - ox) / s;
      const py = v.y + (cy - r.top - oy) / s;
      vista.current = { x: px - (px - v.x) * f, y: py - (py - v.y) * f, w: nw, h: v.h * f };
      aplicar();
    },
    [aplicar, escala],
  );

  const zoomCentro = useCallback(
    (f: number) => {
      const r = svg.current?.getBoundingClientRect();
      if (r) zoomEn(f, r.left + r.width / 2, r.top + r.height / 2);
    },
    [svg, zoomEn],
  );

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const punteros = new Map<number, { x: number; y: number }>();
    let destino: Element | null = null;
    let movido = 0;
    let pellizco: number | null = null;

    const rueda = (e: WheelEvent) => {
      e.preventDefault();
      zoomEn(Math.exp(e.deltaY * 0.0015), e.clientX, e.clientY);
    };
    const abajo = (e: PointerEvent) => {
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (punteros.size === 1) {
        destino = e.target as Element;
        movido = 0;
      }
      el.setPointerCapture(e.pointerId);
      if (punteros.size === 2) {
        const [a, b] = [...punteros.values()];
        pellizco = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const mover = (e: PointerEvent) => {
      const p = punteros.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (punteros.size === 1) {
        movido += Math.abs(dx) + Math.abs(dy);
        if (movido > 6) {
          el.classList.add('arrastrando');
          const { s } = escala();
          vista.current.x -= dx / s;
          vista.current.y -= dy / s;
          aplicar();
        }
      }
      p.x = e.clientX;
      p.y = e.clientY;
      if (punteros.size === 2) {
        movido = 99;
        const [a, b] = [...punteros.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pellizco) zoomEn(pellizco / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
        pellizco = d;
      }
    };
    const arriba = (e: PointerEvent) => {
      if (!punteros.has(e.pointerId)) return;
      punteros.delete(e.pointerId);
      if (punteros.size < 2) pellizco = null;
      if (punteros.size === 0) {
        el.classList.remove('arrastrando');
        if (movido <= 6) tocar.current(destino);
        destino = null;
      }
    };
    const cancelar = (e: PointerEvent) => {
      punteros.delete(e.pointerId);
      movido = 99;
      el.classList.remove('arrastrando');
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        tocar.current(e.target as Element);
      }
    };
    el.addEventListener('wheel', rueda, { passive: false });
    el.addEventListener('pointerdown', abajo);
    el.addEventListener('pointermove', mover);
    el.addEventListener('pointerup', arriba);
    el.addEventListener('pointercancel', cancelar);
    el.addEventListener('keydown', tecla);
    return () => {
      el.removeEventListener('wheel', rueda);
      el.removeEventListener('pointerdown', abajo);
      el.removeEventListener('pointermove', mover);
      el.removeEventListener('pointerup', arriba);
      el.removeEventListener('pointercancel', cancelar);
      el.removeEventListener('keydown', tecla);
    };
  }, [svg, zoomEn, aplicar, escala]);

  // Encuadra al cambiar el dibujo y cuando cambia el tamaño del hueco.
  useEffect(() => {
    encuadrar(false);
    const el = svg.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => encuadrar(false), 120);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, [svg, encuadrar]);

  return { encuadrarTodo: () => encuadrar(true), acercar: () => zoomCentro(0.8), alejar: () => zoomCentro(1.25) };
}
