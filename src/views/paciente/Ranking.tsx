/**
 * Panel del paciente virtual: «¿Qué exploro ahora?» y el ranking de localizaciones compatibles.
 * Todo sale de localizar(), agrupar() y siguienteTest().
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Hallazgo, I18n } from '../../../schema/index';
import { grafo } from '../../data/grafo';
import { NERVIOS_CON_PESTANA } from '../../dibujo/diagrama';
import type { Esperado, Resultado } from '../../engine/localizar';
import type { Sugerencia } from '../../engine/siguienteTest';
import { MarcaRevision } from '../../components/Chip/Chip';
import { useTr } from '../atlas/analisis';
import { useAtlas } from '../atlas/estado';
import { useRaices } from '../raices/estado';
import { usePaciente } from './estado';
import { useLocalizacion } from './localizacion';

const condicion = (id: string) => grafo.condiciones.find((c) => c.id === id)!;

/** Nombre de cualquier objetivo: músculo, zona, reflejo o test. */
function useNombreObjetivo() {
  const tr = useTr();
  return (id: string) => {
    const x = [grafo.musculos, grafo.zonas, grafo.reflejos, grafo.tests].flat().find((y) => y.id === id) as { nombre: I18n } | undefined;
    return x ? tr(x.nombre) : id;
  };
}

function ListaHallazgos({ titulo, hs, clase, extra }: { titulo: string; hs: Hallazgo[]; clase: string; extra?: Hallazgo[] }) {
  const { t } = useTranslation();
  const nombre = useNombreObjetivo();
  const todos = [...hs.map((h) => ({ h, medio: false })), ...(extra ?? []).map((h) => ({ h, medio: true }))];
  if (!todos.length) return null;
  return (
    <div className={`hl ${clase}`}>
      <h5>
        {titulo} ({todos.length})
      </h5>
      <ul>
        {todos.map(({ h, medio }) => (
          <li key={h.objetivo}>
            {nombre(h.objetivo)} · {t(`paciente.estado.${h.valor}`)}
            {medio && <small> {t('paciente.ranking.posible')}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Abre la condición en el Atlas (nervio con pestaña) o en Raíces (raíz y plexo). */
function useAbrir() {
  const cambiarNervio = useAtlas((s) => s.cambiarNervio);
  const elegirLesion = useRaices((s) => s.elegirLesion);
  return (id: string): (() => void) | null => {
    const l = condicion(id).lugar;
    if ('segmento' in l) {
      const n = grafo.segmento.get(l.segmento)?.nervio ?? '';
      if (!(NERVIOS_CON_PESTANA as readonly string[]).includes(n)) return null;
      return () => {
        cambiarNervio(n, { tipo: 'condicion', id });
        window.location.hash = '/atlas';
      };
    }
    return () => {
      elegirLesion(id);
      window.location.hash = '/raices';
    };
  };
}

function Tarjeta({ r, posicion }: { r: Resultado; posicion: number }) {
  const { t, i18n } = useTranslation();
  const tr = useTr();
  const abrir = useAbrir()(r.condicion);
  const c = condicion(r.condicion);
  const l = c.lugar;
  const destino = 'segmento' in l ? 'atlas' : 'raices';
  return (
    <details className="tarjeta-loc" open={posicion === 1}>
      <summary>
        <span className="pos">{posicion}</span>
        <span className="nom">
          {tr(c.nombre)} <MarcaRevision meta={c.meta} />
        </span>
        <span className="pts">{t('paciente.ranking.puntos', { n: new Intl.NumberFormat(i18n.resolvedLanguage).format(r.puntos) })}</span>
      </summary>
      <ListaHallazgos titulo={t('paciente.ranking.explica')} hs={[...r.explica, ...r.concuerda]} extra={r.explicaPosible} clase="ex" />
      <ListaHallazgos titulo={t('paciente.ranking.contradice')} hs={r.contradice} clase="co" />
      <ListaHallazgos titulo={t('paciente.ranking.sinEvaluar')} hs={r.sinEvaluar} clase="se" />
      {r.pendientes > 0 && <p className="pend">{t('paciente.ranking.pendientes', { n: r.pendientes })}</p>}
      {abrir && (
        <button className="boton-ancho" onClick={abrir}>
          {t(`paciente.ranking.ver.${destino}`)}
        </button>
      )}
    </details>
  );
}

function TextoSugerencia({ s }: { s: Sugerencia }) {
  const { t } = useTranslation();
  const tr = useTr();
  const nombre = useNombreObjetivo();
  const irA = usePaciente((x) => x.irA);
  const nombreCorto = (id: string) => {
    const c = condicion(id);
    return tr(c.nombreCorto ?? c.nombre);
  };
  const ESTADO: Record<Esperado, string> = { alterado: 'esperaAlterado', posible: 'esperaPosible', normal: 'esperaNormal' };
  const objetivo = s.tipo === 'test' ? s.test : s.objetivo;
  const prueba = s.tipo === 'hallazgo' && s.prueba ? grafo.tests.find((x) => x.id === s.prueba) : null;
  return (
    <div className="sugerencia">
      <b>{nombre(objetivo)}</b>
      {prueba && <small> · {tr(prueba.nombre)}</small>}
      {s.tipo === 'hallazgo' ? (
        <ul>
          {s.predicciones.map((p) => (
            <li key={p.condicion}>
              {nombreCorto(p.condicion)}: {t(`paciente.siguiente.${ESTADO[p.esperado]}`)}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t('paciente.siguiente.test', { apoya: nombreCorto(s.apoya), frente: nombreCorto(s.frente) })}</p>
      )}
      <button className="boton-ancho" onClick={() => irA(objetivo)}>
        {t('paciente.siguiente.ir')}
      </button>
    </div>
  );
}

export function PanelRanking() {
  const { t } = useTranslation();
  const tr = useTr();
  const { hallazgos, grupos, sugerencia, ranking } = useLocalizacion();
  const nuevoCaso = usePaciente((s) => s.nuevoCaso);
  const [verSugerencia, setVerSugerencia] = useState(false);
  const [mostrar, setMostrar] = useState(6);

  if (!hallazgos.length) return <p className="lead">{t('paciente.ranking.vacio')}</p>;
  // Posición de la primera localización de cada grupo.
  const inicio = grupos.map((_, i) => 1 + grupos.slice(0, i).reduce((n, g) => n + g.length, 0));
  return (
    <div className="panel">
      <button className="boton-principal" onClick={() => setVerSugerencia((v) => !v)} aria-expanded={verSugerencia} disabled={!sugerencia}>
        {t('paciente.siguiente.boton')}
      </button>
      {verSugerencia && sugerencia && <TextoSugerencia s={sugerencia} />}
      {!sugerencia && ranking.length > 0 && <p className="nota-peso">{t('paciente.siguiente.nada')}</p>}

      <div className="sec">
        <h4>{t('paciente.ranking.titulo', { n: ranking.length })}</h4>
        {ranking.length === 0 && <p className="lead">{t('paciente.ranking.ninguna')}</p>}
        {grupos.slice(0, mostrar).map((g, gi) => {
          if (g.length === 1) return <Tarjeta key={g[0].condicion} r={g[0]} posicion={inicio[gi]} />;
          const primero = condicion(g[0].condicion);
          const nervio = grafo.nervios.find((n) => n.id === grafo.segmento.get((primero.lugar as { segmento: string }).segmento)?.nervio)!;
          const desde = inicio[gi];
          return (
            <div key={g[0].condicion} className="nivel-compatible">
              <h5>{t('paciente.ranking.nivel', { nervio: tr(nervio.nombre), n: g.length })}</h5>
              {g.map((r, i) => (
                <Tarjeta key={r.condicion} r={r} posicion={desde + i} />
              ))}
            </div>
          );
        })}
        {grupos.length > mostrar && (
          <button className="boton-ancho" onClick={() => setMostrar((m) => m + 6)}>
            {t('paciente.ranking.mas')}
          </button>
        )}
      </div>
      <button className="boton-ancho boton-secundario" onClick={nuevoCaso}>
        {t('paciente.nuevoCaso')}
      </button>
      <p className="pie-atlas">{t('paciente.pie')}</p>
    </div>
  );
}

export function TituloPaciente() {
  const { t } = useTranslation();
  const tr = useTr();
  const { ranking, hallazgos } = useLocalizacion();
  if (!ranking.length) return <span>{t(hallazgos.length ? 'paciente.ranking.ninguna' : 'vistas.paciente')}</span>;
  const c = condicion(ranking[0].condicion);
  return <span>{t('paciente.ranking.primera', { nombre: tr(c.nombreCorto ?? c.nombre) })}</span>;
}
