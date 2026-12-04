/**
 * Contenido del panel de la vista Raíces y plexo: recorrido (raíz, elemento o nervio), lesión y comparación.
 * Todo se lee del grafo y del motor.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Condicion } from '../../../schema/index';
import { grafo } from '../../data/grafo';
import { efectos, raicesDePlexo } from '../../engine/efectos';
import { comparar, type EstadoHallazgo, type FilaComparacion } from '../../engine/comparar';
import { NERVIOS_CON_PESTANA } from '../../dibujo/diagrama';
import { rangoRaices } from '../../dibujo/disenoDiagrama';
import { RAICES_DIBUJADAS } from '../../dibujo/plexo';
import { Chip, MarcaRevision } from '../../components/Chip/Chip';
import { BloqueEfectos, Encabezado, Seccion } from '../../components/Panel/BloqueEfectos';
import { nivelRaiz, useChips } from '../../components/Panel/useChips';
import { MapaDermatomas } from '../../components/Plexo/MapaDermatomas';
import { origenDe, useTr } from '../atlas/analisis';
import { useAtlas } from '../atlas/estado';
import { LESIONES_RAIZ_PLEXO, useNombreNodo } from './comun';
import { useRaices } from './estado';

const nervioDeSegmento = (s: string) => grafo.segmento.get(s)?.nervio ?? '';
const condicion = (id: string) => grafo.condiciones.find((c) => c.id === id);
/** Abre un músculo o territorio en el Atlas, si su nervio tiene pestaña. */
function useAbrirEnAtlas() {
  const cambiarNervio = useAtlas((s) => s.cambiarNervio);
  const conPestana = (n: string) => (NERVIOS_CON_PESTANA as readonly string[]).includes(n);
  const ir = (nervio: string, sel: Parameters<typeof cambiarNervio>[1]) => {
    cambiarNervio(nervio, sel);
    window.location.hash = '/atlas';
  };
  return {
    nervio: (id: string) => (conPestana(id) ? () => ir(id, null) : undefined),
    musculo: (id: string) => {
      const n = grafo.musculos.find((m) => m.id === id)!.inervacion.map((p) => nervioDeSegmento(p.segmento)).find(conPestana);
      if (n) ir(n, { tipo: 'musculo', id });
    },
    territorio: (id: string) => {
      const n = nervioDeSegmento(grafo.territorios.find((t) => t.id === id)!.segmento);
      if (conPestana(n)) ir(n, { tipo: 'territorio', id });
    },
  };
}

/** Fila de botones C5–T1 para elegir raíz con el pulgar. */
function SelectorRaiz() {
  const { t } = useTranslation();
  const { nodo, elegirNodo } = useRaices();
  return (
    <div className="seg selector-raiz" role="group" aria-label={t('raices.aria.elegirRaiz')}>
      {RAICES_DIBUJADAS.map((r) => (
        <button key={r} aria-pressed={nodo === r} onClick={() => elegirNodo(r)}>
          {nivelRaiz(r)}
        </button>
      ))}
    </div>
  );
}

function ChipsLesiones({ lesiones }: { lesiones: Condicion[] }) {
  const tr = useTr();
  const elegirLesion = useRaices((s) => s.elegirLesion);
  if (!lesiones.length) return null;
  return (
    <div className="chips">
      {lesiones.map((c) => (
        <Chip key={c.id} texto={tr(c.nombre)} interfase meta={c.meta} alTocar={() => elegirLesion(c.id)} />
      ))}
    </div>
  );
}

// ── Recorrido ───────────────────────────────────────────────────────────

function PanelRaiz({ id }: { id: string }) {
  const { t } = useTranslation();
  const tr = useTr();
  const abrir = useAbrirEnAtlas();
  const chip = useChips({ musculo: abrir.musculo });
  const raiz = grafo.raices.find((r) => r.id === id)!;
  const nombre = useNombreNodo();

  // Músculos con esta raíz, agrupados por cada nervio que los inerva (inervación doble: en los dos).
  const porNervio = new Map<string, { id: string; secundaria: boolean }[]>();
  let total = 0;
  for (const m of grafo.musculos) {
    const r = m.raices.find((x) => x.raiz === id);
    if (!r) continue;
    total++;
    for (const n of new Set(m.inervacion.map((p) => nervioDeSegmento(p.segmento)))) {
      porNervio.set(n, [...(porNervio.get(n) ?? []), { id: m.id, secundaria: r.peso === 'secundaria' }]);
    }
  }
  const recorrido = grafo.plexo.filter((p) => p.tipo !== 'division' && raicesDePlexo(p.id, grafo).has(id));
  const lesiones = LESIONES_RAIZ_PLEXO.filter((c) => 'raiz' in c.lugar && c.lugar.raiz === id);

  return (
    <>
      <Encabezado antetitulo={t('raices.tipos.raiz')} titulo={raiz.nivel} meta={raiz.meta} />
      <dl className="kv">
        <dt>{t('raices.panel.recorrido')}</dt>
        <dd>{recorrido.map((p) => tr(p.nombre)).join(' · ')}</dd>
      </dl>
      <Seccion titulo={t('raices.panel.musculosPorNervio', { n: total })}>
        <div className="por-nervio">
          {[...porNervio].map(([n, ms]) => (
            <div key={n} className="grupo-nervio">
              <h5>{nombre(n)}</h5>
              <div className="chips">
                {ms.map((m) => (
                  <span key={m.id} className={m.secundaria ? 'con-sec' : undefined}>
                    {chip.musculo(m.id, 'route')}
                    {m.secundaria && <small className="sec">{t('raices.panel.secundaria')}</small>}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="nota-peso">{t('raices.panel.notaSecundaria')}</p>
      </Seccion>
      <Seccion titulo={t('raices.panel.dermatoma')}>
        <div className="chips">{chip.dermatoma(raiz.dermatoma, 'route')}</div>
        <MapaDermatomas dermatomas={[raiz.dermatoma]} />
      </Seccion>
      <Seccion titulo={t('raices.panel.reflejos')}>
        <div className="chips">
          {raiz.reflejos.length ? raiz.reflejos.map((r) => chip.reflejo(r, 'route')) : <Chip texto={t('raices.panel.sinReflejo')} estado="spare" />}
        </div>
      </Seccion>
      <Seccion titulo={t('raices.panel.lesionesAqui')}>{lesiones.length ? <ChipsLesiones lesiones={lesiones} /> : null}</Seccion>
      <div className="perla">
        <b>{t('atlas.panel.paraDiferenciar')} · </b>
        {t('raices.panel.perlaRaiz')}
      </div>
    </>
  );
}

/** Raíces de un elemento del plexo, en orden C5 → T1. */
const raicesOrdenadas = (id: string) => {
  const s = raicesDePlexo(id, grafo);
  return grafo.raices.map((r) => r.id).filter((r) => s.has(r));
};

function PanelElemento({ id }: { id: string }) {
  const { t } = useTranslation();
  const tr = useTr();
  const nombre = useNombreNodo();
  const elegirNodo = useRaices((s) => s.elegirNodo);
  const p = grafo.plexo.find((x) => x.id === id)!;
  const sigue = grafo.plexo.filter((x) => x.de.includes(id));
  const salen = grafo.nervios.filter((n) => n.origen.includes(id));
  const lesiones = LESIONES_RAIZ_PLEXO.filter((c) => 'plexo' in c.lugar && c.lugar.plexo === id);
  const enlaces = (ids: string[]) => (
    <div className="chips">
      {ids.map((x) => (
        <Chip key={x} texto={nombre(x)} alTocar={() => elegirNodo(x)} />
      ))}
    </div>
  );
  return (
    <>
      <Encabezado antetitulo={t(`raices.tipos.${p.tipo}`)} titulo={tr(p.nombre)} meta={p.meta} />
      <dl className="kv">
        <dt>{t('raices.panel.raices')}</dt>
        <dd>{rangoRaices(raicesOrdenadas(id), grafo)}</dd>
      </dl>
      <Seccion titulo={t('raices.panel.vieneDe')}>{enlaces(p.de)}</Seccion>
      <Seccion titulo={t('raices.panel.sigueEn')}>{sigue.length ? enlaces(sigue.map((x) => x.id)) : null}</Seccion>
      <Seccion titulo={t('raices.panel.salen')}>{salen.length ? enlaces(salen.map((x) => x.id)) : null}</Seccion>
      <Seccion titulo={t('raices.panel.lesionesAqui')}>{lesiones.length ? <ChipsLesiones lesiones={lesiones} /> : null}</Seccion>
    </>
  );
}

function PanelNervio({ id }: { id: string }) {
  const { t } = useTranslation();
  const tr = useTr();
  const abrir = useAbrirEnAtlas();
  const chip = useChips({ musculo: abrir.musculo });
  const n = grafo.nervios.find((x) => x.id === id)!;
  const segmentos = new Set(n.segmentos.map((s) => s.id));
  const musculos = grafo.musculos.filter((m) => m.inervacion.some((p) => segmentos.has(p.segmento)));
  const irAtlas = abrir.nervio(id);
  return (
    <>
      <Encabezado antetitulo={`${t('raices.tipos.nervio')} · ${origenDe(n, tr)}`} titulo={tr(n.nombre)} meta={n.meta} />
      <p className="lead">{tr(n.descripcion)}</p>
      <Seccion titulo={t('raices.panel.musculos', { n: musculos.length })}>
        {musculos.length ? <div className="chips">{musculos.map((m) => chip.musculo(m.id, ''))}</div> : null}
      </Seccion>
      {irAtlas && (
        <button className="boton-ancho" onClick={irAtlas}>
          {t('raices.panel.abrirAtlas')}
        </button>
      )}
    </>
  );
}

export function PanelRecorrido() {
  const nodo = useRaices((s) => s.nodo);
  return (
    <>
      <SelectorRaiz />
      {nodo.startsWith('r-') ? <PanelRaiz id={nodo} /> : nodo.startsWith('pl-') ? <PanelElemento id={nodo} /> : <PanelNervio id={nodo} />}
    </>
  );
}

// ── Lesión ──────────────────────────────────────────────────────────────

export function PanelLesion() {
  const { t } = useTranslation();
  const tr = useTr();
  const abrir = useAbrirEnAtlas();
  const { lesion, elegirLesion, elegirPar } = useRaices();
  const nombre = useNombreNodo();
  const c = lesion ? condicion(lesion) : undefined;
  const e = useMemo(() => (c ? efectos(c, grafo) : null), [c]);

  let cuerpo: React.ReactNode = <p className="lead">{t('raices.panel.eligeLesion')}</p>;
  if (c && e) {
    const l = c.lugar;
    const ante = 'raiz' in l ? t('raices.panel.lesionRaiz') : t('raices.panel.lesionPlexo');
    const donde = 'raiz' in l ? nombre(l.raiz) : 'plexo' in l ? nombre(l.plexo) : '';
    cuerpo = (
      <>
        <Encabezado antetitulo={`${ante} · ${donde}`} titulo={tr(c.nombre)} meta={c.meta} />
        <BloqueEfectos condicion={c} efectos={e} alTocarMusculo={abrir.musculo} alTocarTerritorio={abrir.territorio} />
        {c.diferencialCon.length > 0 && (
          <button className="boton-ancho" onClick={() => elegirPar(c.id, c.diferencialCon[0])}>
            {t('raices.panel.compararCon')}
          </button>
        )}
      </>
    );
  }
  return (
    <>
      {cuerpo}
      <div className="sec">
        <h4>{t('raices.panel.lesiones')}</h4>
        <div className="lista-interfases">
          {LESIONES_RAIZ_PLEXO.map((x) => (
            <button key={x.id} className={'li' + (x.id === lesion ? ' on' : '')} onClick={() => elegirLesion(x.id === lesion ? null : x.id)}>
              <span className="d" />
              <span className="t">{tr(x.nombre)}</span>
              <span className="lv">{'raiz' in x.lugar ? nombre(x.lugar.raiz) : ''}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

// ── Comparar ────────────────────────────────────────────────────────────

function SelectorCondicion({ valor, alCambiar, etiqueta }: { valor: string; alCambiar: (id: string) => void; etiqueta: string }) {
  const { t } = useTranslation();
  const tr = useTr();
  const nombre = useNombreNodo();
  const grupos = new Map<string, Condicion[]>([[t('raices.comparar.grupoRaizPlexo'), LESIONES_RAIZ_PLEXO]]);
  for (const c of grafo.condiciones) {
    if (!('segmento' in c.lugar)) continue;
    const g = nombre(nervioDeSegmento(c.lugar.segmento));
    grupos.set(g, [...(grupos.get(g) ?? []), c]);
  }
  return (
    <label className="selector-condicion">
      <span>{etiqueta}</span>
      <select value={valor} onChange={(e) => alCambiar(e.target.value)}>
        {[...grupos].map(([g, cs]) => (
          <optgroup key={g} label={g}>
            {cs.map((c) => (
              <option key={c.id} value={c.id}>
                {tr(c.nombre)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

const CLASE_ESTADO: Record<EstadoHallazgo, string> = { afectado: 'aff', enRiesgo: 'risk', normal: 'spare' };

function Estado({ e }: { e: EstadoHallazgo }) {
  const { t } = useTranslation();
  return <span className={`estado ${CLASE_ESTADO[e]}`}>{t(`raices.comparar.estado.${e}`)}</span>;
}

function TablaComparacion({ filas }: { filas: FilaComparacion[] }) {
  const { t } = useTranslation();
  const tr = useTr();
  if (!filas.length) return <p className="lead">{t('raices.comparar.nada')}</p>;
  return (
    <table className="comparacion">
      <thead>
        <tr>
          <th />
          <th>{t('raices.comparar.a')}</th>
          <th>{t('raices.comparar.b')}</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((f) => {
          const ent = f.tipo === 'musculo' ? grafo.musculos.find((m) => m.id === f.id)! : grafo.reflejos.find((r) => r.id === f.id)!;
          const prueba = f.prueba ? grafo.tests.find((x) => x.id === f.prueba) : null;
          return (
            <tr key={f.id}>
              <th scope="row">
                {tr(ent.nombre)}
                {!('accion' in ent) && <small className="tipo"> · {t('atlas.panel.reflejo')}</small>}
                {ent.meta.revision !== 'validado' && <span className="punto-revision" aria-label={t(`atlas.revision.${ent.meta.revision}`)} />}
                {prueba && <small className="prueba">{t('raices.comparar.prueba', { test: tr(prueba.nombre) })}</small>}
              </th>
              <td>
                <Estado e={f.a} />
              </td>
              <td>
                <Estado e={f.b} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function PanelComparar() {
  const { t } = useTranslation();
  const tr = useTr();
  const { parA, parB, elegirPar } = useRaices();
  const chip = useChips();
  const a = condicion(parA)!;
  const b = condicion(parB)!;
  const r = useMemo(() => comparar(a, b, grafo), [a, b]);
  const sensibilidad = (ids: string[]) =>
    ids.length ? <div className="chips">{ids.map((id) => chip.sensitivo(id, 'aff'))}</div> : <Chip texto={t('raices.comparar.sinSensitivo')} estado="spare" />;

  return (
    <>
      <div className="par">
        <SelectorCondicion etiqueta={t('raices.comparar.elegirA')} valor={parA} alCambiar={(x) => elegirPar(x, parB)} />
        <button className="boton-icono intercambiar" onClick={() => elegirPar(parB, parA)} aria-label={t('raices.comparar.intercambiar')} title={t('raices.comparar.intercambiar')}>
          ⇅
        </button>
        <SelectorCondicion etiqueta={t('raices.comparar.elegirB')} valor={parB} alCambiar={(x) => elegirPar(parA, x)} />
      </div>
      {a.diferencialCon.length > 0 && (
        <Seccion titulo={t('raices.comparar.sugeridos')}>
          <div className="chips">
            {a.diferencialCon.map((id) => {
              const c = condicion(id)!;
              return <Chip key={id} texto={tr(c.nombreCorto ?? c.nombre)} interfase meta={c.meta} estado={id === parB ? 'risk' : ''} alTocar={() => elegirPar(parA, id)} />;
            })}
          </div>
        </Seccion>
      )}
      <h2 className="panel-titulo comparar-titulo">
        <span className="etq-a">A</span> {tr(a.nombre)} <MarcaRevision meta={a.meta} />
        <br />
        <span className="etq-b">B</span> {tr(b.nombre)} <MarcaRevision meta={b.meta} />
      </h2>
      <Seccion titulo={t('raices.comparar.diferencian', { n: r.diferencian.length })}>
        <TablaComparacion filas={r.diferencian} />
      </Seccion>
      <Seccion titulo={t('raices.comparar.comparten', { n: r.comparten.length })}>
        <TablaComparacion filas={r.comparten} />
      </Seccion>
      <Seccion titulo={t('raices.comparar.sensibilidad')}>
        <div className="sens-ab">
          <div>
            <span className="etq-a">A</span>
            {sensibilidad(r.sensibilidad.a)}
          </div>
          <div>
            <span className="etq-b">B</span>
            {sensibilidad(r.sensibilidad.b)}
          </div>
        </div>
      </Seccion>
      <div className="perla">{t('raices.comparar.nota')}</div>
    </>
  );
}

/** Título corto para el tirador de la hoja. */
export function TituloRaices() {
  const { t } = useTranslation();
  const tr = useTr();
  const nombre = useNombreNodo();
  const { modo, nodo, lesion, parA, parB } = useRaices();
  let texto = t('raices.panel.titulo');
  if (modo === 'recorrido') texto = nombre(nodo);
  else if (modo === 'lesion' && lesion) {
    const c = condicion(lesion);
    if (c) texto = tr(c.nombreCorto ?? c.nombre);
  } else if (modo === 'comparar') {
    const a = condicion(parA)!;
    const b = condicion(parB)!;
    texto = t('raices.comparar.frente', { a: tr(a.nombreCorto ?? a.nombre), b: tr(b.nombreCorto ?? b.nombre) });
  }
  return <span>{texto}</span>;
}
