/** Utilidades compartidas de la vista Raíces y plexo. */
import { grafo } from '../../data/grafo';
import { nivelRaiz } from '../../components/Panel/useChips';
import { useTr } from '../atlas/analisis';

/** Lesiones de raíz y plexo, en el orden de data/. */
export const LESIONES_RAIZ_PLEXO = grafo.condiciones.filter((c) => !('segmento' in c.lugar));

/** Nombre de cualquier nodo del diagrama. */
export function useNombreNodo() {
  const tr = useTr();
  return (id: string) => {
    if (id.startsWith('r-')) return nivelRaiz(id);
    const p = grafo.plexo.find((x) => x.id === id);
    if (p) return tr(p.nombre);
    const n = grafo.nervios.find((x) => x.id === id);
    return n ? tr(n.nombre) : id;
  };
}

