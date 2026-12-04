/**
 * Estado del paciente virtual (Zustand): lo marcado se guarda en el dispositivo hasta «Caso nuevo».
 */
import { create } from 'zustand';
import type { Hallazgo } from '../../../schema/index';
import { guardar, leer } from '../../almacen';
import { grafo } from '../../data/grafo';
import type { AlturaHoja } from '../../components/Panel/HojaInferior';

export type Pestana = 'fuerza' | 'sensibilidad' | 'reflejos' | 'tests';

/** Tipo de hallazgo según el prefijo del objetivo. */
export const tipoDe = (objetivo: string): Hallazgo['tipo'] =>
  objetivo.startsWith('m-') ? 'fuerza' : objetivo.startsWith('z-') ? 'sensibilidad' : objetivo.startsWith('rf-') ? 'reflejo' : 'test';
export const pestanaDe = (objetivo: string): Pestana => {
  const t = tipoDe(objetivo);
  return t === 'reflejo' ? 'reflejos' : t === 'test' ? 'tests' : t;
};

const VALIDOS: Record<Hallazgo['tipo'], string[]> = {
  fuerza: ['debil', 'normal'],
  sensibilidad: ['alterada', 'normal'],
  reflejo: ['disminuido', 'normal'],
  test: ['positivo', 'negativo'],
};
const existe = (id: string) => [grafo.musculos, grafo.zonas, grafo.reflejos, grafo.tests].some((l) => l.some((x) => x.id === id));

function cargar(): Record<string, string> {
  try {
    const d = JSON.parse(leer('paciente.hallazgos') ?? '{}') as Record<string, string>;
    return Object.fromEntries(Object.entries(d).filter(([k, v]) => existe(k) && VALIDOS[tipoDe(k)].includes(v)));
  } catch {
    return {};
  }
}

type EstadoPaciente = {
  /** objetivo → valor marcado. */
  marcados: Record<string, string>;
  pestana: Pestana;
  hoja: AlturaHoja;
  /** Fila a resaltar tras «¿Qué exploro ahora?». */
  destacado: string | null;
  marcar: (objetivo: string, valor: string | null) => void;
  nuevoCaso: () => void;
  cambiarPestana: (p: Pestana) => void;
  cambiarHoja: (h: AlturaHoja) => void;
  irA: (objetivo: string) => void;
};

export const usePaciente = create<EstadoPaciente>((set, get) => ({
  marcados: cargar(),
  pestana: 'fuerza',
  hoja: 'baja',
  destacado: null,
  marcar: (objetivo, valor) => {
    const marcados = { ...get().marcados };
    if (valor === null) delete marcados[objetivo];
    else marcados[objetivo] = valor;
    guardar('paciente.hallazgos', JSON.stringify(marcados));
    set({ marcados, destacado: null });
  },
  nuevoCaso: () => {
    guardar('paciente.hallazgos', '{}');
    set({ marcados: {}, destacado: null, hoja: 'baja' });
  },
  cambiarPestana: (pestana) => set({ pestana }),
  cambiarHoja: (hoja) => set({ hoja }),
  irA: (objetivo) => set({ pestana: pestanaDe(objetivo), destacado: objetivo, hoja: 'baja' }),
}));

/** Lo marcado como lista de hallazgos para el motor. */
export const comoHallazgos = (marcados: Record<string, string>): Hallazgo[] =>
  Object.entries(marcados).map(([objetivo, valor]) => ({ tipo: tipoDe(objetivo), objetivo, valor }) as Hallazgo);
