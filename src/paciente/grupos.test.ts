import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import es from '../i18n/es.json';
import { GRUPOS_MUSCULOS } from './grupos';

describe('grupos de músculos del paciente virtual', () => {
  it('cada músculo de data/ está en exactamente un grupo, y ninguno sobra', () => {
    const todos = GRUPOS_MUSCULOS.flatMap((g) => g.musculos);
    expect(new Set(todos).size).toBe(todos.length);
    expect([...todos].sort()).toEqual(grafo.musculos.map((m) => m.id).sort());
  });
  it('cada grupo tiene su texto', () => {
    const grupos = (es as unknown as { paciente: { grupos: Record<string, string> } }).paciente.grupos;
    for (const g of GRUPOS_MUSCULOS) expect(grupos[g.clave], g.clave).toBeTruthy();
  });
});
