/**
 * Diagrama interactivo del plexo braquial: raíces → troncos → divisiones → cordones → nervios.
 * Líneas en SVG y nodos como botones HTML (objetivo táctil de 44 px, rótulos que se parten en dos líneas).
 * Las conexiones salen del grafo; las posiciones, de src/dibujo/plexo.ts.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { grafo } from '../../data/grafo';
import { COLUMNAS, CABECERA_Y, LIENZO_PLEXO } from '../../dibujo/plexo';
import { disenoPlexo, type Nodo } from '../../dibujo/disenoPlexo';
import { rangoRaices } from '../../dibujo/disenoDiagrama';
import { useTr } from '../../views/atlas/analisis';
import { marcaLinea, type Resaltado } from '../../views/raices/resaltado';

const { ancho: W, alto: H } = LIENZO_PLEXO;
const pctX = (x: number) => `${(x / W) * 100}%`;
const pctY = (y: number) => `${(y / H) * 100}%`;

export function DiagramaPlexo({
  resaltado,
  seleccionado,
  marcas,
  alTocar,
}: {
  resaltado: Resaltado;
  seleccionado: string | null;
  /** Etiquetas «A» / «B» del modo Comparar. */
  marcas?: Map<string, string>;
  alTocar: (id: string) => void;
}) {
  const { t } = useTranslation();
  const tr = useTr();
  const { nodos, lineas } = useMemo(() => disenoPlexo(grafo), []);
  const hayResaltado = resaltado.size > 0;

  const nombre = (n: Nodo) => {
    if (n.tipo === 'raiz') return grafo.raices.find((r) => r.id === n.id)!.nivel;
    if (n.tipo === 'nervio') {
      const nv = grafo.nervios.find((x) => x.id === n.id)!;
      return tr(nv.segmentos.find((s) => !s.padre)!.nombre);
    }
    return tr(grafo.plexo.find((p) => p.id === n.id)!.nombre);
  };
  const clase = (n: Nodo) =>
    ['pn', `pn-${n.tipo}`, resaltado.get(n.id) ?? (hayResaltado ? 'dim' : ''), seleccionado === n.id ? 'sel' : ''].filter(Boolean).join(' ');

  const cabeceras: [keyof typeof COLUMNAS, string][] = [
    ['raiz', 'raices'],
    ['tronco', 'troncos'],
    ['division', 'divisiones'],
    ['cordon', 'cordones'],
    ['nervio', 'nervios'],
  ];

  return (
    <div className="plexo" role="group" aria-label={t('raices.aria.diagrama')}>
      <svg className="plexo-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {lineas.map((l) => {
          const m = marcaLinea(l.de, l.a, resaltado);
          return <path key={`${l.de}>${l.a}`} d={l.d} className={'pl ' + (m ?? (hayResaltado ? 'dim' : ''))} />;
        })}
      </svg>
      {cabeceras.map(([col, clave]) => (
        <span key={col} className={'plexo-col' + (col === 'nervio' ? ' izq' : '')} style={{ left: pctX(COLUMNAS[col]), top: pctY(CABECERA_Y) }}>
          {t(`raices.columnas.${clave}`)}
        </span>
      ))}
      {nodos.map((n) => {
        const marca = marcas?.get(n.id);
        const texto = nombre(n);
        const estilo = { left: pctX(n.x), top: pctY(n.y) };
        if (n.tipo === 'nervio') {
          const nv = grafo.nervios.find((x) => x.id === n.id)!;
          return (
            <button key={n.id} className={clase(n)} style={estilo} onClick={() => alTocar(n.id)} aria-pressed={seleccionado === n.id}>
              <i className="pn-punto" />
              <span className="pn-texto">
                {texto} <small>{rangoRaices(nv.raices, grafo)}</small>
              </span>
              {marca && <b className="pn-marca">{marca}</b>}
            </button>
          );
        }
        return (
          <button
            key={n.id}
            className={clase(n)}
            style={estilo}
            onClick={() => alTocar(n.id)}
            aria-pressed={seleccionado === n.id}
            aria-label={texto}
            title={texto}
          >
            <span className="pn-caja">{n.tipo === 'raiz' ? texto : t(`raices.corto.${n.id}`)}</span>
            {marca && <b className="pn-marca">{marca}</b>}
          </button>
        );
      })}
    </div>
  );
}
