/**
 * Vista Raíces y plexo (P2.2): diagrama interactivo del plexo braquial con tres modos.
 * Recorrido: una raíz (o un elemento, o un nervio) y todo lo que lleva. Lesión: efectos de una lesión de raíz o
 * plexo. Comparar: qué hallazgos separan dos condiciones. Todo sale del grafo y del motor.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { grafo } from '../data/grafo';
import { DiagramaPlexo } from '../components/Plexo/DiagramaPlexo';
import { HojaInferior } from '../components/Panel/HojaInferior';
import { PanelComparar, PanelLesion, PanelRecorrido, TituloRaices } from './raices/Paneles';
import { LESIONES_RAIZ_PLEXO } from './raices/comun';
import { useRaices, type ModoRaices } from './raices/estado';
import { recorridoNodo, resaltadoLesion, type Resaltado } from './raices/resaltado';
import '../styles/atlas.css';
import '../styles/raices.css';

const MODOS: ModoRaices[] = ['recorrido', 'lesion', 'comparar'];
const cond = (id: string | null) => (id ? grafo.condiciones.find((c) => c.id === id) : undefined);

/** Nodo donde se dibuja la etiqueta A/B de una condición. */
function nodoDe(id: string): string | null {
  const c = cond(id);
  if (!c) return null;
  const l = c.lugar;
  if ('raiz' in l) return l.raiz;
  if ('plexo' in l) return l.plexo;
  return grafo.segmento.get(l.segmento)?.nervio ?? null;
}

export default function RaicesPlexo() {
  const { t } = useTranslation();
  const { modo, nodo, lesion, parA, parB, hoja, cambiarModo, cambiarHoja, elegirNodo, elegirLesion } = useRaices();

  const { resaltado, seleccionado, marcas } = useMemo(() => {
    if (modo === 'recorrido') return { resaltado: recorridoNodo(nodo, grafo), seleccionado: nodo, marcas: undefined };
    if (modo === 'lesion') {
      const c = cond(lesion);
      return { resaltado: c ? resaltadoLesion(c, grafo) : (new Map() as Resaltado), seleccionado: c ? nodoDe(c.id) : null, marcas: undefined };
    }
    // Comparar: A en rojo; B en azul donde no coincide con A.
    const r: Resaltado = new Map();
    const a = cond(parA);
    const b = cond(parB);
    if (b) for (const [id] of resaltadoLesion(b, grafo)) r.set(id, 'route');
    if (a) for (const [id] of resaltadoLesion(a, grafo)) r.set(id, 'aff');
    const marcas = new Map<string, string>();
    const nb = nodoDe(parB);
    const na = nodoDe(parA);
    if (nb) marcas.set(nb, 'B');
    if (na) marcas.set(na, na === nb ? 'A·B' : 'A');
    return { resaltado: r, seleccionado: null, marcas };
  }, [modo, nodo, lesion, parA, parB]);

  // En «Lesión», tocar una raíz o un elemento elige la lesión que hay ahí, si la hay; si no, se ve su recorrido.
  const alTocar = (id: string) => {
    if (modo === 'lesion') {
      const aqui = LESIONES_RAIZ_PLEXO.find((c) => ('raiz' in c.lugar && c.lugar.raiz === id) || ('plexo' in c.lugar && c.lugar.plexo === id));
      if (aqui) return elegirLesion(aqui.id);
    }
    elegirNodo(id);
  };

  return (
    <div className="raices-vista">
      <div className="atlas-cabecera">
        <div className="seg seg-modo" role="group" aria-label={t('raices.modos.aria')}>
          {MODOS.map((m) => (
            <button key={m} aria-pressed={modo === m} onClick={() => cambiarModo(m)}>
              {t(`raices.modos.${m}`)}
            </button>
          ))}
        </div>
      </div>

      <section className="tarjeta tarjeta-plexo">
        <DiagramaPlexo resaltado={resaltado} seleccionado={seleccionado} marcas={marcas} alTocar={alTocar} />
        <div className="mapa-leyenda plexo-leyenda">
          {modo === 'comparar' ? (
            <>
              <span><i className="ley-aff" />{t('raices.leyenda.a')}</span>
              <span><i className="ley-route" />{t('raices.leyenda.b')}</span>
            </>
          ) : (
            <>
              <span><i className="ley-route" />{t('raices.leyenda.recorrido')}</span>
              <span><i className="ley-aff" />{t('raices.leyenda.afectado')}</span>
              <span><i className="ley-risk" />{t('raices.leyenda.riesgo')}</span>
            </>
          )}
        </div>
        <p className="pie-atlas plexo-pie">{t('raices.pie')}</p>
      </section>

      <HojaInferior titulo={<TituloRaices />} hoja={hoja} cambiarHoja={cambiarHoja} reinicio={`${modo}|${nodo}|${lesion}|${parA}|${parB}`}>
        <div className="panel">
          {modo === 'recorrido' && <PanelRecorrido />}
          {modo === 'lesion' && <PanelLesion />}
          {modo === 'comparar' && <PanelComparar />}
        </div>
      </HojaInferior>
    </div>
  );
}
