/** Chips de músculos, territorios, dermatomas y reflejos con el estilo del Atlas (Atlas y Raíces). */
import { useTranslation } from 'react-i18next';
import { grafo } from '../../data/grafo';
import { rangoRaices } from '../../dibujo/disenoDiagrama';
import { useTr } from '../../views/atlas/analisis';
import { Chip, type EstadoChip } from '../Chip/Chip';

/** Nivel de una raíz («C6») a partir de su ID. */
export const nivelRaiz = (id: string) => grafo.raices.find((r) => r.id === id)?.nivel ?? id;

/** Chips de músculos, territorios, dermatomas y reflejos con el estilo del Atlas. */
export function useChips(acciones: { musculo?: (id: string) => void; territorio?: (id: string) => void } = {}) {
  const { t } = useTranslation();
  const tr = useTr();
  const musculo = (id: string, estado: EstadoChip) => {
    const m = grafo.musculos.find((x) => x.id === id)!;
    return (
      <Chip
        key={id}
        texto={tr(m.nombre)}
        detalle={rangoRaices(m.raices.map((r) => r.raiz), grafo)}
        estado={estado}
        meta={m.meta}
        alTocar={acciones.musculo && (() => acciones.musculo!(id))}
      />
    );
  };
  const territorio = (id: string, estado: EstadoChip) => {
    const x = grafo.territorios.find((y) => y.id === id)!;
    return (
      <Chip key={id} texto={tr(x.nombre)} estado={estado} sensitivo meta={x.meta} alTocar={acciones.territorio && (() => acciones.territorio!(id))} />
    );
  };
  const dermatoma = (id: string, estado: EstadoChip) => {
    const d = grafo.dermatomas.find((x) => x.id === id)!;
    return <Chip key={id} texto={t('raices.dermatoma', { raiz: nivelRaiz(d.raiz) })} estado={estado} sensitivo meta={d.meta} />;
  };
  const reflejo = (id: string, estado: EstadoChip) => {
    const r = grafo.reflejos.find((x) => x.id === id)!;
    return <Chip key={id} texto={tr(r.nombre)} detalle={rangoRaices(r.raices, grafo)} estado={estado} meta={r.meta} />;
  };
  /** Territorio (ct-) o dermatoma (d-). */
  const sensitivo = (id: string, estado: EstadoChip) => (id.startsWith('d-') ? dermatoma(id, estado) : territorio(id, estado));
  return { musculo, territorio, dermatoma, reflejo, sensitivo };
}

