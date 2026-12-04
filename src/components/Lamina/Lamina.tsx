/**
 * Láminas en pantalla: en el panel clínico (con pie y botón de ampliar), como miniatura en la lista de
 * interfases y ampliadas a pantalla completa con zoom por pellizco.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { LAMINAS } from '../../laminas';
import { DibujoLamina } from '../../laminas/DibujoLamina';
import { CAJA_POR_DEFECTO, textoPie, type DefLamina } from '../../laminas/contexto';
import '../../styles/laminas.css';

/** Lámina del panel clínico. Al tocarla se amplía a pantalla completa. */
export function Lamina({ id }: { id: string }) {
  const { t, i18n } = useTranslation();
  const [ampliada, setAmpliada] = useState(false);
  const def = LAMINAS.get(id);
  if (!def) return null;
  const { vista, pie } = textoPie(id, t, (k) => i18n.exists(k));
  const titulo = pie ? `${vista}. ${pie}` : vista;
  return (
    <figure className="ifig">
      <button className="ifig-boton" onClick={() => setAmpliada(true)} aria-label={`${t('lamina.ampliar')}: ${titulo}`}>
        <DibujoLamina def={def} t={t} titulo={titulo} />
      </button>
      <figcaption>
        <span className="ifig-texto">
          <b>{vista}</b>
          {pie && <> · {pie}</>}
        </span>
        <span className="ifig-ampliar" aria-hidden="true">
          ⤢
        </span>
      </figcaption>
      {ampliada && <LaminaAmpliada def={def} titulo={titulo} vista={vista} pie={pie} alCerrar={() => setAmpliada(false)} />}
    </figure>
  );
}

/** Miniatura sin rótulos para las filas de la lista de interfases (solo la zona del dibujo). */
export function MiniaturaLamina({ id }: { id: string | null }) {
  const { t } = useTranslation();
  const def = id ? LAMINAS.get(id) : undefined;
  return <span className="th">{def && <DibujoLamina def={def} t={t} rotulos={false} caja={CAJA_POR_DEFECTO} />}</span>;
}

const ESCALA_MAX = 5;

/**
 * Vista ampliada: pellizco o doble toque para acercar, arrastre para moverse. Se cierra con el botón ✕
 * (abajo a la derecha, al alcance del pulgar), deslizando hacia abajo, con «atrás» del móvil o con Escape.
 */
function LaminaAmpliada({
  def,
  titulo,
  vista,
  pie,
  alCerrar,
}: {
  def: DefLamina;
  titulo: string;
  vista: string;
  pie: string | null;
  alCerrar: () => void;
}) {
  const { t } = useTranslation();
  const lienzo = useRef<HTMLDivElement>(null);
  const cerrarBtn = useRef<HTMLButtonElement>(null);
  const [v, setV] = useState({ s: 1, x: 0, y: 0 });
  const [bajada, setBajada] = useState(0);
  const vRef = useRef(v);
  /** Cambia el encuadre (estado para pintar, ref para los gestos en curso). */
  const encuadre = (nv: { s: number; x: number; y: number }) => {
    vRef.current = nv;
    setV(nv);
  };
  const punteros = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef<{ dist: number; inicioY: number; movido: number; ultimoToque: number }>({
    dist: 0,
    inicioY: 0,
    movido: 0,
    ultimoToque: 0,
  });
  const alCerrarRef = useRef(alCerrar);
  useEffect(() => {
    alCerrarRef.current = alCerrar;
  }, [alCerrar]);

  // «Atrás» del móvil cierra la lámina: se añade una entrada al historial al abrir.
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    history.pushState({ laminaAmpliada: true }, '');
    const atras = () => alCerrarRef.current();
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && history.back();
    addEventListener('popstate', atras);
    addEventListener('keydown', tecla);
    cerrarBtn.current?.focus();
    return () => {
      removeEventListener('popstate', atras);
      removeEventListener('keydown', tecla);
      previo?.focus?.();
    };
  }, []);
  const cerrar = () => history.back();

  /** Limita el desplazamiento para que la lámina no se salga de la pantalla. */
  const limitar = (s: number, x: number, y: number) => {
    const r = lienzo.current!.getBoundingClientRect();
    return {
      s,
      x: Math.min(0, Math.max(r.width * (1 - s), x)),
      y: Math.min(0, Math.max(r.height * (1 - s), y)),
    };
  };
  /** Acerca o aleja alrededor de un punto de la pantalla. */
  const zoomEn = (nueva: number, cx: number, cy: number) => {
    const r = lienzo.current!.getBoundingClientRect();
    const { s, x, y } = vRef.current;
    const s2 = Math.min(ESCALA_MAX, Math.max(1, nueva));
    const px = cx - r.left;
    const py = cy - r.top;
    encuadre(limitar(s2, px - ((px - x) * s2) / s, py - ((py - y) * s2) / s));
  };

  const abajo = (e: React.PointerEvent) => {
    lienzo.current!.setPointerCapture(e.pointerId);
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (punteros.current.size === 1) {
      g.inicioY = e.clientY;
      g.movido = 0;
    } else if (punteros.current.size === 2) {
      const [a, b] = [...punteros.current.values()];
      g.dist = Math.hypot(a.x - b.x, a.y - b.y);
      g.movido = 99;
      setBajada(0);
    }
  };
  const mover = (e: React.PointerEvent) => {
    const p = punteros.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    const g = gesto.current;
    if (punteros.current.size === 2) {
      const [a, b] = [...punteros.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (g.dist) zoomEn((vRef.current.s * d) / g.dist, (a.x + b.x) / 2, (a.y + b.y) / 2);
      g.dist = d;
      return;
    }
    g.movido += Math.abs(dx) + Math.abs(dy);
    const { s, x, y } = vRef.current;
    if (s > 1) encuadre(limitar(s, x + dx, y + dy));
    else setBajada(Math.max(0, e.clientY - g.inicioY)); // sin zoom, arrastrar hacia abajo prepara el cierre
  };
  const arriba = (e: React.PointerEvent) => {
    if (!punteros.current.delete(e.pointerId)) return;
    const g = gesto.current;
    if (punteros.current.size === 1) g.dist = 0;
    if (punteros.current.size > 0) return;
    if (bajada > 110) {
      cerrar();
      return;
    }
    setBajada(0);
    if (g.movido < 8) {
      // Doble toque: alterna entre 1× y 2,5×.
      const ahora = e.timeStamp;
      if (ahora - g.ultimoToque < 320) {
        if (vRef.current.s > 1) encuadre({ s: 1, x: 0, y: 0 });
        else zoomEn(2.5, e.clientX, e.clientY);
        g.ultimoToque = 0;
      } else g.ultimoToque = ahora;
    }
  };

  return createPortal(
    <div
      className="lamina-ampliada"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      style={{ '--bajada': `${bajada}px`, opacity: 1 - Math.min(bajada, 300) / 500 } as CSSProperties}
    >
      <div className="amp-cabecera">
        <b>{vista}</b>
        {pie && <span> · {pie}</span>}
      </div>
      <div
        ref={lienzo}
        className="amp-lienzo"
        onPointerDown={abajo}
        onPointerMove={mover}
        onPointerUp={arriba}
        onPointerCancel={arriba}
        onWheel={(e) => zoomEn(vRef.current.s * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY)}
      >
        <div className="amp-contenido" style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.s})` }}>
          <DibujoLamina def={def} t={t} titulo={titulo} />
        </div>
      </div>
      <div className="amp-pie">
        <span className="amp-pista">{t('lamina.pista')}</span>
        {v.s > 1 && (
          <button className="amp-boton" onClick={() => encuadre({ s: 1, x: 0, y: 0 })} aria-label={t('lamina.encuadrar')}>
            ⤢
          </button>
        )}
        <button ref={cerrarBtn} className="amp-boton amp-cerrar" onClick={cerrar} aria-label={t('lamina.cerrar')}>
          ✕
        </button>
      </div>
    </div>,
    document.body,
  );
}
