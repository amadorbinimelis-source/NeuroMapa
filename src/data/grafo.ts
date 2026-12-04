/**
 * Carga de data/ y acceso al grafo con índices por ID (03_arquitectura.md · src/data).
 * Los datos ya están comprobados por `npm run validar`; aquí solo se indexan.
 */
import type {
  Condicion, Dermatoma, Musculo, Nervio, Plexo, Raiz, Reflejo, Segmento, Territorio, Test, Zona,
} from '../../schema/index';

export type DatosGrafo = {
  nervios: Nervio[];
  musculos: Musculo[];
  territorios: Territorio[];
  reflejos: Reflejo[];
  zonas: Zona[];
  condiciones: Condicion[];
  raices: Raiz[];
  plexo: Plexo[];
  dermatomas: Dermatoma[];
  tests: Test[];
};

export type Grafo = DatosGrafo & {
  /** Segmento por ID, con el ID de su nervio. */
  segmento: Map<string, { segmento: Segmento; nervio: string }>;
  /** Ramas que salen de cada segmento. */
  ramas: Map<string, Segmento[]>;
};

/** Construye los índices a partir de las listas de entidades. */
export function crearGrafo(datos: DatosGrafo): Grafo {
  const segmento = new Map<string, { segmento: Segmento; nervio: string }>();
  const ramas = new Map<string, Segmento[]>();
  for (const n of datos.nervios) {
    for (const s of n.segmentos) {
      segmento.set(s.id, { segmento: s, nervio: n.id });
      if (s.padre) ramas.set(s.padre, [...(ramas.get(s.padre) ?? []), s]);
    }
  }
  return { ...datos, segmento, ramas };
}

// Lectura de los JSON de data/ (Vite y Vitest los incluyen al compilar).
const archivos = import.meta.glob<unknown>('/data/**/*.json', { eager: true, import: 'default' });

const lista = <T>(ruta: string): T[] => (archivos[ruta] as T[] | undefined) ?? [];
const deCarpeta = <T>(carpeta: string): T[] =>
  Object.keys(archivos)
    .filter((r) => r.startsWith(`/data/${carpeta}/`))
    .sort()
    .flatMap((r) => (Array.isArray(archivos[r]) ? (archivos[r] as T[]) : [archivos[r] as T]));

/** Grafo con todos los datos de data/. */
export const grafo: Grafo = crearGrafo({
  nervios: deCarpeta<Nervio>('nervios'),
  musculos: lista<Musculo>('/data/musculos.json'),
  territorios: lista<Territorio>('/data/territorios.json'),
  reflejos: lista<Reflejo>('/data/reflejos.json'),
  zonas: lista<Zona>('/data/zonas.json'),
  condiciones: deCarpeta<Condicion>('condiciones'),
  raices: lista<Raiz>('/data/raices.json'),
  plexo: lista<Plexo>('/data/plexo.json'),
  dermatomas: lista<Dermatoma>('/data/dermatomas.json'),
  tests: lista<Test>('/data/tests.json'),
});
