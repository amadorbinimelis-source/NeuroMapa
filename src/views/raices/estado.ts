/**
 * Estado de la vista Raíces y plexo (Zustand). Se guardan en el dispositivo el modo, el nodo, la lesión y el par.
 */
import { create } from 'zustand';
import { guardar, leer } from '../../almacen';
import { grafo } from '../../data/grafo';
import type { AlturaHoja } from '../../components/Panel/HojaInferior';

export type ModoRaices = 'recorrido' | 'lesion' | 'comparar';

type EstadoRaices = {
  modo: ModoRaices;
  /** Raíz, elemento del plexo o nervio seleccionado en «Recorrido». */
  nodo: string;
  lesion: string | null;
  parA: string;
  parB: string;
  hoja: AlturaHoja;
  cambiarModo: (m: ModoRaices) => void;
  elegirNodo: (id: string) => void;
  elegirLesion: (id: string | null) => void;
  elegirPar: (a: string, b: string) => void;
  cambiarHoja: (h: AlturaHoja) => void;
};

const existe = (id: string | null) =>
  !!id && (grafo.condiciones.some((c) => c.id === id) || grafo.raices.some((r) => r.id === id) || grafo.plexo.some((p) => p.id === id) || grafo.nervios.some((n) => n.id === id));
const leido = (clave: string, defecto: string) => {
  const v = leer(clave);
  return existe(v) ? v! : defecto;
};
const modoGuardado = leer('raices.modo');

/** La hoja sube a media altura cuando se elige algo y estaba abajo. */
const subir = (h: AlturaHoja): AlturaHoja => (h === 'baja' ? 'media' : h);

export const useRaices = create<EstadoRaices>((set, get) => ({
  modo: modoGuardado === 'lesion' || modoGuardado === 'comparar' ? modoGuardado : 'recorrido',
  nodo: leido('raices.nodo', 'r-c6'),
  lesion: leer('raices.lesion') && existe(leer('raices.lesion')) ? leer('raices.lesion') : null,
  parA: leido('raices.parA', 'i-radiculopatia-c6'),
  parB: leido('raices.parB', 'i-tunel-carpiano'),
  hoja: 'baja',
  cambiarModo: (modo) => {
    guardar('raices.modo', modo);
    set({ modo });
  },
  elegirNodo: (nodo) => {
    guardar('raices.modo', 'recorrido');
    guardar('raices.nodo', nodo);
    set({ modo: 'recorrido', nodo, hoja: subir(get().hoja) });
  },
  elegirLesion: (lesion) => {
    guardar('raices.modo', 'lesion');
    guardar('raices.lesion', lesion ?? '');
    set({ modo: 'lesion', lesion, hoja: lesion ? subir(get().hoja) : get().hoja });
  },
  elegirPar: (parA, parB) => {
    guardar('raices.modo', 'comparar');
    guardar('raices.parA', parA);
    guardar('raices.parB', parB);
    set({ modo: 'comparar', parA, parB, hoja: subir(get().hoja) });
  },
  cambiarHoja: (hoja) => set({ hoja }),
}));
