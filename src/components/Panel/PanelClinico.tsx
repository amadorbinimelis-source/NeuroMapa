/**
 * Contenido del panel clínico según lo seleccionado: nervio, interfase (lesión simulada), músculo, territorio,
 * zona de referencia o dermatoma. Todo se lee del grafo y del motor.
 */
import { useTranslation } from 'react-i18next';
import type { Meta, Segmento } from '../../../schema/index';
import { grafo } from '../../data/grafo';
import type { Reparto } from '../../engine/efectos';
import { rangoRaices } from '../../dibujo/disenoDiagrama';
import { nervioDeSegmento, origenDe, useAnalisis, useTr } from '../../views/atlas/analisis';
import { useAtlas } from '../../views/atlas/estado';
import { Chip, MarcaRevision, type EstadoChip } from '../Chip/Chip';
import { Lamina, MiniaturaLamina } from '../Lamina/Lamina';

const musculo = (id: string) => grafo.musculos.find((m) => m.id === id)!;
const territorio = (id: string) => grafo.territorios.find((t) => t.id === id)!;

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div className="sec">
      <h4>{titulo}</h4>
      {children}
    </div>
  );
}

function Encabezado({ antetitulo, titulo, meta }: { antetitulo: string; titulo: string; meta?: Meta }) {
  return (
    <>
      <div className="antetitulo">{antetitulo}</div>
      <h2 className="panel-titulo">
        {titulo} <MarcaRevision meta={meta} />
      </h2>
    </>
  );
}

/** Título corto para el tirador de la hoja. */
export function TituloPanel() {
  const tr = useTr();
  const { nervio } = useAnalisis();
  const sel = useAtlas((s) => s.seleccion);
  let texto = tr(nervio.nombre);
  if (sel?.tipo === 'condicion') {
    const c = grafo.condiciones.find((x) => x.id === sel.id);
    if (c) texto = tr(c.nombreCorto ?? c.nombre);
  } else if (sel?.tipo === 'musculo') texto = tr(musculo(sel.id).nombre);
  else if (sel?.tipo === 'territorio') texto = tr(territorio(sel.id).nombre);
  else if (sel?.tipo === 'zona') texto = tr(grafo.zonas.find((z) => z.id === sel.id)!.nombre);
  else if (sel?.tipo === 'dermatoma') {
    const d = grafo.dermatomas.find((x) => x.id === sel.id)!;
    texto = grafo.raices.find((r) => r.id === d.raiz)?.nivel ?? d.raiz;
  }
  return <span>{texto}</span>;
}

export function PanelClinico() {
  const { t } = useTranslation();
  const tr = useTr();
  const { nervio, condicion, efectos, candidatas } = useAnalisis();
  const sel = useAtlas((s) => s.seleccion);
  const seleccionar = useAtlas((s) => s.seleccionar);

  const nivel = (n: string) => t(`atlas.niveles.${n}`);
  const segmentosDelNervio = new Set(nervio.segmentos.map((s) => s.id));
  const condicionesDelNervio = grafo.condiciones
    .filter((c) => 'segmento' in c.lugar && segmentosDelNervio.has(c.lugar.segmento))
    .sort((a, b) => ('pos' in a.lugar ? a.lugar.pos : 0) - ('pos' in b.lugar ? b.lugar.pos : 0));

  const chipMusculo = (id: string, estado: EstadoChip) => {
    const m = musculo(id);
    return (
      <Chip
        key={id}
        texto={tr(m.nombre)}
        detalle={rangoRaices(m.raices.map((r) => r.raiz), grafo)}
        estado={estado}
        meta={m.meta}
        alTocar={() => seleccionar({ tipo: 'musculo', id })}
      />
    );
  };
  const chipTerritorio = (id: string, estado: EstadoChip) => {
    const x = territorio(id);
    return (
      <Chip key={id} texto={tr(x.nombre)} estado={estado} sensitivo meta={x.meta} alTocar={() => seleccionar({ tipo: 'territorio', id })} />
    );
  };
  const chipReflejo = (id: string, estado: EstadoChip) => {
    const r = grafo.reflejos.find((x) => x.id === id)!;
    return <Chip key={id} texto={tr(r.nombre)} detalle={rangoRaices(r.raices, grafo)} estado={estado} meta={r.meta} />;
  };
  const chips = (ids: string[], f: (id: string, e: EstadoChip) => React.ReactNode, e: EstadoChip) =>
    ids.length ? <div className="chips">{ids.map((id) => f(id, e))}</div> : null;
  const lista = (xs: string[]) =>
    xs.length ? (
      <ul className="cl">
        {xs.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    ) : null;

  let cuerpo: React.ReactNode;

  if (condicion && efectos) {
    const c = condicion;
    const l = c.lugar as { segmento: string; pos: number; nivel: string };
    const repartoReflejos: Reparto = efectos.reflejos;
    cuerpo = (
      <>
        {c.lamina && <Lamina key={c.lamina} id={c.lamina} />}
        <Encabezado
          antetitulo={`${t('atlas.panel.interfase')} · ${nivel(l.nivel)} · ${tr(nervio.nombre)}`}
          titulo={tr(c.nombre)}
          meta={c.meta}
        />
        <p className="lead">{tr(c.etiologia)}</p>
        <Seccion titulo={t('atlas.panel.motorAfectado')}>{chips(efectos.musculos.afectados, chipMusculo, 'aff')}</Seccion>
        <Seccion titulo={t(c.enRiesgoSinDeficit ? 'atlas.panel.enRiesgoSinDeficit' : 'atlas.panel.aMenudoPreservado')}>
          {chips(efectos.musculos.enRiesgo, chipMusculo, 'risk')}
        </Seccion>
        <Seccion titulo={t('atlas.panel.sensitivoAfectado')}>
          {chips(efectos.territorios.afectados, chipTerritorio, 'aff') ?? (
            <div className="chips">
              <Chip texto={t('atlas.panel.sinDeficitSensitivo')} estado="spare" />
            </div>
          )}
        </Seccion>
        <Seccion titulo={t('atlas.panel.reflejos')}>
          {repartoReflejos.afectados.length + repartoReflejos.enRiesgo.length + repartoReflejos.preservados.length > 0 && (
            <div className="chips">
              {repartoReflejos.afectados.map((id) => chipReflejo(id, 'aff'))}
              {repartoReflejos.enRiesgo.map((id) => chipReflejo(id, 'risk'))}
              {repartoReflejos.preservados.map((id) => chipReflejo(id, 'spare'))}
            </div>
          )}
        </Seccion>
        <Seccion titulo={t('atlas.panel.preservado')}>
          {efectos.musculos.preservados.length + efectos.territorios.preservados.length > 0 && (
            <div className="chips">
              {efectos.musculos.preservados.map((id) => chipMusculo(id, 'spare'))}
              {efectos.territorios.preservados.map((id) => chipTerritorio(id, 'spare'))}
            </div>
          )}
        </Seccion>
        <Seccion titulo={t('atlas.panel.clinica')}>{lista(c.clinica.map(tr))}</Seccion>
        <Seccion titulo={t('atlas.panel.exploracion')}>
          {lista(c.hallazgosClave.map((h) => grafo.tests.find((x) => x.id === h.test)).filter((x) => !!x).map((x) => tr(x.nombre)))}
        </Seccion>
        <div className="perla">
          <b>{t('atlas.panel.diferencial')} · </b>
          {tr(c.perla)}
        </div>
      </>
    );
  } else if (sel && (sel.tipo === 'musculo' || sel.tipo === 'territorio')) {
    const esMusculo = sel.tipo === 'musculo';
    const m = esMusculo ? musculo(sel.id) : null;
    const ter = esMusculo ? null : territorio(sel.id);
    const punto = m ? m.inervacion.find((p) => segmentosDelNervio.has(p.segmento)) ?? m.inervacion[0] : ter!;
    const ramas: string[] = [];
    let seg: string | null = punto.segmento;
    while (seg) {
      const s: Segmento = grafo.segmento.get(seg)!.segmento;
      if (s.padre) ramas.unshift(tr(s.nombre));
      seg = s.padre;
    }
    const ruta = [origenDe(nervio, tr), tr(nervio.nombre), ...ramas, tr((m ?? ter)!.nombre)];
    const reflejos = m ? grafo.reflejos.filter((r) => r.musculos.includes(m.id)) : [];
    const raices = m ? m.raices : ter!.raices.map((r) => ({ raiz: r, peso: null }));
    cuerpo = (
      <>
        <Encabezado
          antetitulo={`${t(esMusculo ? 'atlas.panel.musculo' : 'atlas.panel.territorio')} · ${tr(nervio.nombre)}`}
          titulo={tr((m ?? ter)!.nombre)}
          meta={(m ?? ter)!.meta}
        />
        <dl className="kv">
          <dt>{t('atlas.panel.raices')}</dt>
          <dd>
            {raices.map((r, i) => {
              const n = grafo.raices.find((x) => x.id === r.raiz)?.nivel ?? r.raiz;
              return (
                <span key={r.raiz}>
                  {i > 0 && ' · '}
                  {r.peso === 'principal' ? <b>{n}</b> : n}
                </span>
              );
            })}
            {m && <small className="nota-peso"> {t('atlas.panel.notaPeso')}</small>}
          </dd>
          {m && (
            <>
              <dt>{t('atlas.panel.accion')}</dt>
              <dd>{tr(m.accion)}</dd>
            </>
          )}
          {ter && (
            <>
              <dt>{t('atlas.panel.zonas')}</dt>
              <dd>{ter.zonas.map((z) => tr(grafo.zonas.find((x) => x.id === z)!.nombre)).join(' · ')}</dd>
            </>
          )}
          {reflejos.length > 0 && (
            <>
              <dt>{t('atlas.panel.reflejo')}</dt>
              <dd>{reflejos.map((r) => tr(r.nombre)).join(' · ')}</dd>
            </>
          )}
          <dt>{t('atlas.panel.ruta')}</dt>
          <dd>{ruta.join(' → ')}</dd>
        </dl>
        <Seccion titulo={t('atlas.panel.candidatas', { n: candidatas.length })}>
          {candidatas.length ? (
            <div className="chips">
              {candidatas.map((c) => (
                <Chip key={c.id} texto={tr(c.nombre)} interfase meta={c.meta} alTocar={() => seleccionar({ tipo: 'condicion', id: c.id })} />
              ))}
            </div>
          ) : (
            <p className="lead">{t('atlas.panel.ningunaCandidata')}</p>
          )}
        </Seccion>
        <div className="perla">
          <b>{t('atlas.panel.paraDiferenciar')} · </b>
          {m
            ? t('atlas.panel.perlaMusculo', { raices: rangoRaices(m.raices.map((r) => r.raiz), grafo) })
            : t('atlas.panel.perlaTerritorio')}
        </div>
      </>
    );
  } else if (sel?.tipo === 'zona') {
    const z = grafo.zonas.find((x) => x.id === sel.id)!;
    const ts = grafo.territorios.filter((x) => x.zonas.includes(z.id));
    cuerpo = (
      <>
        <Encabezado antetitulo={t('atlas.panel.referencia')} titulo={tr(z.nombre)} />
        {ts.map((x) => {
          const n = grafo.nervios.find((nv) => nv.id === nervioDeSegmento(x.segmento))!;
          return (
            <div key={x.id} className="referencia">
              <h3>
                {tr(n.nombre)} <MarcaRevision meta={n.meta} />
              </h3>
              <dl className="kv">
                <dt>{t('atlas.panel.origen')}</dt>
                <dd>{origenDe(n, tr)}</dd>
              </dl>
              <p className="lead">{tr(n.descripcion)}</p>
              <div className="perla">
                <b>{t('atlas.panel.variantes')} · </b>
                {tr(n.variantes)}
              </div>
            </div>
          );
        })}
        <Seccion titulo={t('atlas.panel.candidatas', { n: candidatas.length })}>
          {candidatas.length === 0 && <p className="lead">{t('atlas.panel.ningunaCandidata')}</p>}
        </Seccion>
      </>
    );
  } else if (sel?.tipo === 'dermatoma') {
    const d = grafo.dermatomas.find((x) => x.id === sel.id)!;
    const raiz = grafo.raices.find((r) => r.id === d.raiz)?.nivel ?? d.raiz;
    const vistas = [...new Set(d.zonas.map((z) => grafo.zonas.find((x) => x.id === z)!.vista))];
    cuerpo = (
      <>
        <Encabezado antetitulo={t('atlas.panel.dermatoma')} titulo={raiz} meta={d.meta} />
        <dl className="kv">
          <dt>{t('atlas.panel.vistas')}</dt>
          <dd>{vistas.map((v) => t(`atlas.mapa.${v}`)).join(' · ')}</dd>
        </dl>
        <div className="perla">
          <b>{t('atlas.panel.paraDiferenciar')} · </b>
          {t('atlas.panel.perlaDermatoma')}
        </div>
      </>
    );
  } else {
    const nMusculos = grafo.musculos.filter((m) => m.inervacion.some((p) => segmentosDelNervio.has(p.segmento))).length;
    cuerpo = (
      <>
        <Encabezado antetitulo={origenDe(nervio, tr)} titulo={tr(nervio.nombre)} meta={nervio.meta} />
        <p className="lead">{tr(nervio.descripcion)}</p>
        <dl className="kv">
          <dt>{t('atlas.panel.signoClave')}</dt>
          <dd>{tr(nervio.signoClave)}</dd>
          <dt>{t('atlas.panel.musculos')}</dt>
          <dd>{nMusculos}</dd>
          <dt>{t('atlas.panel.interfases')}</dt>
          <dd>{condicionesDelNervio.length}</dd>
        </dl>
        <div className="perla">
          <b>{t('atlas.panel.variantes')} · </b>
          {tr(nervio.variantes)}
        </div>
        <Leyenda />
      </>
    );
  }

  return (
    <div className="panel">
      {cuerpo}
      <div className="sec">
        <h4>{t('atlas.panel.interfasesNervio')}</h4>
        <div className="lista-interfases">
          {condicionesDelNervio.map((c) => {
            const activa = condicion?.id === c.id;
            return (
              <button
                key={c.id}
                className={'li' + (activa ? ' on' : '')}
                onClick={() => seleccionar({ tipo: 'condicion', id: c.id })}
              >
                <span className="d" />
                <MiniaturaLamina id={c.lamina} />
                <span className="t">{tr(c.nombre)}</span>
                <span className="lv">{'nivel' in c.lugar ? nivel(c.lugar.nivel) : ''}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="pie-atlas">{t('atlas.panel.pie')}</p>
    </div>
  );
}

/** Leyenda de colores del mapa del nervio. */
function Leyenda() {
  const { t } = useTranslation();
  return (
    <div className="sec">
      <h4>{t('atlas.leyenda.titulo')}</h4>
      <div className="leyenda">
        <span><i className="lg-n" />{t('atlas.leyenda.motor')}</span>
        <span><i className="lg-s" />{t('atlas.leyenda.sensitivo')}</span>
        <span><i className="lg-i" />{t('atlas.leyenda.interfase')}</span>
        <span><i className="lg-a" />{t('atlas.leyenda.afectado')}</span>
        <span><i className="lg-k" />{t('atlas.leyenda.riesgo')}</span>
        <span><i className="lg-r" />{t('atlas.leyenda.ruta')}</span>
      </div>
    </div>
  );
}
