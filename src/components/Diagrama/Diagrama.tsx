/**
 * Mapa esquemático del nervio activo. El dibujo sale de disenoDiagrama() (datos + src/dibujo) y el color de
 * cada elemento, del motor: efectos() para una lesión y la ruta/candidatas para un músculo o territorio.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { grafo } from '../../data/grafo';
import { disenoDiagrama, medirAproximado, tramo, trazado, type Medir } from '../../dibujo/disenoDiagrama';
import { MEDIDAS } from '../../dibujo/diagrama';
import { origenDe, useAnalisis, useTr } from '../../views/atlas/analisis';
import { useAtlas, type Seleccion } from '../../views/atlas/estado';
import { usePanZoom } from './usePanZoom';

let lienzo: CanvasRenderingContext2D | null = null;
const medirTexto: Medir = (texto, tamano, peso = 500) => {
  lienzo ??= document.createElement('canvas').getContext('2d');
  if (!lienzo) return texto.length * tamano * 0.56;
  lienzo.font = `${peso} ${tamano}px 'Inter Variable', Inter, system-ui, sans-serif`;
  return lienzo.measureText(texto).width;
};

/** Espera a que la tipografía esté cargada para medir bien los textos. */
function useFuentesListas() {
  const [listas, setListas] = useState(false);
  useEffect(() => {
    let vivo = true;
    const fuente = "500 16px 'Inter Variable'";
    void Promise.all([document.fonts?.load(fuente), document.fonts?.load(fuente.replace('500', '600'))])
      .catch(() => undefined)
      .then(() => vivo && setListas(true));
    return () => {
      vivo = false;
    };
  }, []);
  return listas;
}

export function Diagrama() {
  const { t } = useTranslation();
  const tr = useTr();
  const svg = useRef<SVGSVGElement>(null);
  const fuentes = useFuentesListas();
  const { nervio, condicion, efectos, afectado, ruta, candidatas } = useAnalisis();
  const sel = useAtlas((s) => s.seleccion);
  const seleccionar = useAtlas((s) => s.seleccionar);
  const pistaVista = useAtlas((s) => s.pistaVista);

  // Hasta que carga la tipografía se usa una medida aproximada; después se recalcula con la real.
  const d = useMemo(() => disenoDiagrama(nervio, grafo, tr, fuentes ? medirTexto : medirAproximado), [nervio, tr, fuentes]);

  const alTocar = (el: Element | null) => {
    const destino = el?.closest?.('[data-tipo]') as HTMLElement | SVGElement | null;
    if (!destino) {
      if (sel) seleccionar(sel); // tocar el fondo quita la selección
      return;
    }
    seleccionar({ tipo: destino.dataset.tipo as NonNullable<Seleccion>['tipo'], id: destino.dataset.id! });
  };
  const { encuadrarTodo, acercar, alejar } = usePanZoom(svg, d.caja, alTocar);

  const lineaDe = (seg: string) => d.lineas.find((l) => l.segmento === seg)!.puntos;
  const hayFoco = !!(efectos || ruta);
  const candidataIds = new Set(candidatas.map((c) => c.id));

  const estadoDe = (id: string): string => {
    if (efectos) {
      const r = id.startsWith('m-') ? efectos.musculos : efectos.territorios;
      if (r.afectados.includes(id)) return 'aff';
      if (r.enRiesgo.includes(id)) return 'risk';
      return 'spare';
    }
    if (ruta) return sel?.id === id ? 'route' : 'spare';
    return '';
  };

  const superpuestos: { d: string; clase: string }[] = [];
  if (afectado) {
    for (const [seg, desde] of afectado) {
      const l = d.lineas.find((x) => x.segmento === seg);
      if (!l) continue;
      const fin = l.puntos[l.puntos.length - 1][1];
      if (fin - desde >= 1) superpuestos.push({ d: trazado(tramo(l.puntos, desde, fin)), clase: 'nva' });
    }
  }
  if (ruta) {
    for (const r of ruta) {
      if (r.hasta - r.desde >= 1) superpuestos.push({ d: trazado(tramo(lineaDe(r.segmento), r.desde, r.hasta)), clase: 'nvr' });
    }
  }

  const x0 = d.caja.x;
  const ancho = d.caja.ancho;

  return (
    <div className="diagrama">
      <svg
        ref={svg}
        className="diagrama-svg"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={t('atlas.diagramaAria', { nervio: tr(nervio.nombre) })}
      >
        <defs>
          {/* Región fija: con la región por defecto, una línea recta vertical (ancho 0) desaparece. */}
          <filter id="brillo" filterUnits="userSpaceOnUse" x={-5000} y={-5000} width={12000} height={12000}>
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Bandas de nivel */}
        <g>
          {d.bandas.map((b, i) => {
            const cy = (b.desde + b.hasta) / 2;
            const cx = x0 + 22;
            return (
              <g key={b.nivel}>
                <rect x={x0} y={b.desde} width={ancho} height={b.hasta - b.desde} className={'band' + (i % 2 ? ' alt' : '')} />
                {i > 0 && <line x1={x0} x2={x0 + ancho} y1={b.desde} y2={b.desde} className="bandline" />}
                <text x={cx} y={cy} className="bandlbl" transform={`rotate(-90 ${cx} ${cy})`}>
                  {t(`atlas.niveles.${b.nivel}`).toUpperCase()}
                </text>
              </g>
            );
          })}
        </g>

        {/* Ramas hacia las pastillas */}
        <g>
          {d.pastillas.map((p) => {
            const c = p.lado === 'izquierda' ? -1 : 1;
            const ex = p.lado === 'izquierda' ? p.x + p.ancho : p.x;
            return (
              <path
                key={p.id}
                d={`M${p.anclaX},${p.anclaY} C${p.anclaX + c * 50},${p.anclaY} ${ex - c * 40},${p.y} ${ex},${p.y}`}
                className={`br ${p.tipo === 'territorio' ? 's' : ''} ${estadoDe(p.id)}`}
              />
            );
          })}
        </g>

        {/* Nervio */}
        <g>
          {d.lineas.map((l) => (
            <g key={l.segmento}>
              <path d={trazado(l.puntos)} className={'nvs' + (l.sensitivo ? ' s' : '')} />
              <path d={trazado(l.puntos)} className={'nv' + (l.sensitivo ? ' s' : '') + (hayFoco ? ' dim' : '')} />
            </g>
          ))}
        </g>
        <g>
          {superpuestos.map((s, i) => (
            <g key={i}>
              <path d={s.d} className={s.clase} />
              <path d={s.d} className="nvf" />
            </g>
          ))}
        </g>

        {/* Origen, puntos de salida y rótulos */}
        <circle cx={d.origen[0]} cy={d.origen[1]} r={9} className="orig" />
        <text x={d.origen[0]} y={d.origen[1] - 18} className="origlbl">
          {origenDe(nervio, tr)}
        </text>
        {d.pastillas.map((p) => (
          <circle key={p.id} cx={p.anclaX} cy={p.anclaY} r={4.2} className={`od ${p.tipo === 'territorio' ? 's' : ''} ${estadoDe(p.id)}`} />
        ))}
        {d.lineas.map(
          (l) =>
            l.rotulo && (
              <text
                key={l.segmento}
                x={l.rotulo.x}
                y={l.rotulo.y}
                className="llab"
                textAnchor="middle"
                transform={`rotate(-90 ${l.rotulo.x} ${l.rotulo.y})`}
              >
                {l.rotulo.texto}
              </text>
            ),
        )}

        {/* Pastillas de músculos y territorios */}
        <g>
          {d.pastillas.map((p) => (
            <g
              key={p.id}
              className={`pill ${p.tipo === 'territorio' ? 's' : ''} ${estadoDe(p.id)}`}
              data-tipo={p.tipo === 'musculo' ? 'musculo' : 'territorio'}
              data-id={p.id}
              tabIndex={0}
              role="button"
              aria-label={p.nombre}
            >
              <rect x={p.x - 4} y={p.y - 22} width={p.ancho + 8} height={44} className="pill-hit" />
              <rect x={p.x} y={p.y - MEDIDAS.altoPastilla / 2} width={p.ancho} height={MEDIDAS.altoPastilla} rx={13} />
              <text x={p.x + 14} y={p.y + 5.5} className="pn">
                {p.nombre}
              </text>
              {p.raices && (
                <text x={p.x + p.ancho - 14} y={p.y + 4.5} className="pr" textAnchor="end">
                  {p.raices}
                </text>
              )}
            </g>
          ))}
        </g>

        {/* Interfases ◆ */}
        <g>
          {d.marcadores.map((m) => {
            const elegido = condicion?.id === m.id;
            const candidata = candidataIds.has(m.id);
            return (
              <g
                key={m.id}
                className={'mk' + (elegido ? ' sel' : '') + (candidata ? ' cand' : '')}
                data-tipo="condicion"
                data-id={m.id}
                transform={`translate(${m.x},${m.y})`}
                tabIndex={0}
                role="button"
                aria-label={m.texto}
              >
                {(elegido || candidata) && <circle r={11} className="ring" />}
                <circle r={22} className="hit" />
                <circle r={11} className="mc" />
                <path d="M0,-5.5L5.5,0L0,5.5L-5.5,0Z" className="md" />
                <text
                  x={m.lado === 'derecha' ? 19 : -19}
                  y={5}
                  className="ml"
                  textAnchor={m.lado === 'derecha' ? 'start' : 'end'}
                >
                  {m.texto}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {!pistaVista && <div className="pista">{t('atlas.pista')}</div>}
      <div className="zoom">
        <button className="boton-flotante" onClick={acercar} aria-label={t('atlas.acercar')}>
          +
        </button>
        <button className="boton-flotante" onClick={alejar} aria-label={t('atlas.alejar')}>
          −
        </button>
        <button className="boton-flotante" onClick={encuadrarTodo} aria-label={t('atlas.encuadrar')}>
          ⤢
        </button>
      </div>
    </div>
  );
}
