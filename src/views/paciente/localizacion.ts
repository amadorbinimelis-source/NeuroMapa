/** Los cálculos del motor para lo marcado en el paciente virtual. */
import { useMemo } from 'react';
import { grafo } from '../../data/grafo';
import { agrupar, localizar } from '../../engine/localizar';
import { siguienteTest } from '../../engine/siguienteTest';
import { comoHallazgos, usePaciente } from './estado';

export function useLocalizacion() {
  const marcados = usePaciente((s) => s.marcados);
  return useMemo(() => {
    const hallazgos = comoHallazgos(marcados);
    const ranking = localizar(hallazgos, grafo);
    return { hallazgos, ranking, grupos: agrupar(ranking, grafo), sugerencia: siguienteTest(ranking, hallazgos, grafo) };
  }, [marcados]);
}
