import { useTranslation } from 'react-i18next';
import type { Meta } from '../../../schema/index';

export type EstadoChip = 'aff' | 'risk' | 'spare' | 'route' | '';

/** Etiqueta «Borrador» / «Revisado» de un dato que todavía no está validado. */
export function MarcaRevision({ meta }: { meta: Meta | undefined }) {
  const { t } = useTranslation();
  if (!meta || meta.revision === 'validado') return null;
  return (
    <span className={`marca-revision ${meta.revision}`} title={t('atlas.revision.aviso')}>
      {t(`atlas.revision.${meta.revision}`)}
    </span>
  );
}

/** Chip de un músculo, territorio, reflejo o condición. Con `alTocar` es un botón. */
export function Chip({
  texto,
  detalle,
  estado = '',
  sensitivo = false,
  interfase = false,
  meta,
  alTocar,
}: {
  texto: string;
  detalle?: string | null;
  estado?: EstadoChip;
  sensitivo?: boolean;
  interfase?: boolean;
  meta?: Meta;
  alTocar?: () => void;
}) {
  const { t } = useTranslation();
  const sinValidar = !!meta && meta.revision !== 'validado';
  const clase = ['chip', estado, sensitivo ? 's' : '', interfase ? 'i' : ''].filter(Boolean).join(' ');
  const contenido = (
    <>
      {texto}
      {detalle && <small>{detalle}</small>}
      {sinValidar && <span className="punto-revision" title={t(`atlas.revision.${meta!.revision}`)} aria-label={t(`atlas.revision.${meta!.revision}`)} />}
    </>
  );
  return alTocar ? (
    <button className={clase} onClick={alTocar}>
      {contenido}
    </button>
  ) : (
    <span className={clase}>{contenido}</span>
  );
}
