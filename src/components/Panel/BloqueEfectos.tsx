/**
 * Piezas comunes del panel clínico (Atlas y Raíces): encabezado, sección y el bloque de efectos de una lesión
 * (afectado, en riesgo, sensitivo, reflejos, preservado, clínica, exploración y diferencial). Todo sale de efectos().
 */
import { useTranslation } from 'react-i18next';
import type { Condicion, Meta } from '../../../schema/index';
import { grafo } from '../../data/grafo';
import type { Efectos } from '../../engine/efectos';
import { useTr } from '../../views/atlas/analisis';
import { Chip, MarcaRevision, type EstadoChip } from '../Chip/Chip';
import { useChips } from './useChips';

export function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div className="sec">
      <h4>{titulo}</h4>
      {children}
    </div>
  );
}

export function Encabezado({ antetitulo, titulo, meta }: { antetitulo: string; titulo: string; meta?: Meta }) {
  return (
    <>
      <div className="antetitulo">{antetitulo}</div>
      <h2 className="panel-titulo">
        {titulo} <MarcaRevision meta={meta} />
      </h2>
    </>
  );
}

const lista = (xs: string[]) =>
  xs.length ? (
    <ul className="cl">
      {xs.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  ) : null;

/** Efectos de una lesión, debajo de su encabezado. */
export function BloqueEfectos({
  condicion: c,
  efectos,
  alTocarMusculo,
  alTocarTerritorio,
}: {
  condicion: Condicion;
  efectos: Efectos;
  alTocarMusculo?: (id: string) => void;
  alTocarTerritorio?: (id: string) => void;
}) {
  const { t } = useTranslation();
  const tr = useTr();
  const chip = useChips({ musculo: alTocarMusculo, territorio: alTocarTerritorio });
  const grupo = (ids: string[], f: (id: string, e: EstadoChip) => React.ReactNode, e: EstadoChip) => ids.map((id) => f(id, e));

  const sensitivo = [
    ...grupo(efectos.territorios.afectados, chip.territorio, 'aff'),
    ...grupo(efectos.dermatomas.afectados, chip.dermatoma, 'aff'),
    ...grupo(efectos.territorios.enRiesgo, chip.territorio, 'risk'),
    ...grupo(efectos.dermatomas.enRiesgo, chip.dermatoma, 'risk'),
  ];
  const r = efectos.reflejos;
  const reflejos = [...grupo(r.afectados, chip.reflejo, 'aff'), ...grupo(r.enRiesgo, chip.reflejo, 'risk'), ...grupo(r.preservados, chip.reflejo, 'spare')];
  // Los dermatomas preservados no se listan: serían todos los demás.
  const preservado = [...grupo(efectos.musculos.preservados, chip.musculo, 'spare'), ...grupo(efectos.territorios.preservados, chip.territorio, 'spare')];
  const conChips = (xs: React.ReactNode[]) => (xs.length ? <div className="chips">{xs}</div> : null);

  return (
    <>
      <p className="lead">{tr(c.etiologia)}</p>
      <Seccion titulo={t('atlas.panel.motorAfectado')}>{conChips(grupo(efectos.musculos.afectados, chip.musculo, 'aff'))}</Seccion>
      <Seccion titulo={t(c.enRiesgoSinDeficit ? 'atlas.panel.enRiesgoSinDeficit' : 'atlas.panel.aMenudoPreservado')}>
        {conChips(grupo(efectos.musculos.enRiesgo, chip.musculo, 'risk'))}
      </Seccion>
      <Seccion titulo={t('atlas.panel.sensitivoAfectado')}>
        {conChips(sensitivo) ?? (
          <div className="chips">
            <Chip texto={t('atlas.panel.sinDeficitSensitivo')} estado="spare" />
          </div>
        )}
      </Seccion>
      <Seccion titulo={t('atlas.panel.reflejos')}>{conChips(reflejos)}</Seccion>
      <Seccion titulo={t('atlas.panel.preservado')}>{conChips(preservado)}</Seccion>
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
}
