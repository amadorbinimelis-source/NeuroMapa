/**
 * Hoja inferior deslizable (bottom sheet) con tres alturas: baja, media y alta.
 * Se arrastra desde el tirador; un toque en el tirador pasa a la altura siguiente.
 * En pantallas anchas el CSS la convierte en un panel lateral fijo.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export type AlturaHoja = 'baja' | 'media' | 'alta';
const ORDEN: AlturaHoja[] = ['baja', 'media', 'alta'];

/**
 * `hoja` y `cambiarHoja` vienen del estado de cada vista (Atlas, Raíces).
 * Cuando cambia `reinicio` (lo seleccionado), el panel vuelve arriba.
 */
export function HojaInferior({
  titulo,
  children,
  hoja,
  cambiarHoja,
  reinicio,
}: {
  titulo: ReactNode;
  children: ReactNode;
  hoja: AlturaHoja;
  cambiarHoja: (h: AlturaHoja) => void;
  reinicio?: unknown;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const cuerpo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cuerpo.current?.scrollTo({ top: 0 });
  }, [reinicio]);
  const arrastre = useRef<{ y: number; alto: number; movido: number } | null>(null);

  const abajo = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    arrastre.current = { y: e.clientY, alto: el.getBoundingClientRect().height, movido: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const mover = (e: React.PointerEvent) => {
    const a = arrastre.current;
    const el = ref.current;
    if (!a || !el) return;
    const dy = e.clientY - a.y;
    a.movido = Math.max(a.movido, Math.abs(dy));
    if (a.movido > 6) {
      el.style.transition = 'none';
      el.style.height = `${Math.max(64, a.alto - dy)}px`;
    }
  };
  const arriba = () => {
    const a = arrastre.current;
    const el = ref.current;
    arrastre.current = null;
    if (!a || !el) return;
    if (a.movido <= 6) {
      cambiarHoja(ORDEN[(ORDEN.indexOf(hoja) + 1) % ORDEN.length]);
      return;
    }
    // Se queda en la altura más cercana.
    const contenedor = el.parentElement?.getBoundingClientRect().height ?? window.innerHeight;
    const alto = el.getBoundingClientRect().height / contenedor;
    const destino: AlturaHoja = alto < 0.3 ? 'baja' : alto < 0.72 ? 'media' : 'alta';
    el.style.transition = '';
    el.style.height = '';
    cambiarHoja(destino);
  };

  return (
    <section ref={ref} className="hoja" data-altura={hoja} aria-label={t('atlas.panel.hoja')}>
      <div
        className="hoja-tirador"
        role="button"
        tabIndex={0}
        aria-label={t('atlas.panel.ajustar')}
        onPointerDown={abajo}
        onPointerMove={mover}
        onPointerUp={arriba}
        onPointerCancel={arriba}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            cambiarHoja(ORDEN[(ORDEN.indexOf(hoja) + 1) % ORDEN.length]);
          }
        }}
      >
        <span className="hoja-asa" />
        <div className="hoja-titulo">{titulo}</div>
      </div>
      <div className="hoja-cuerpo" ref={cuerpo}>{children}</div>
    </section>
  );
}
