/**
 * Estado del Atlas (Zustand): nervio activo, selección, capa del mapa corporal, vista y altura del panel.
 * Se guardan en el dispositivo el nervio y la capa.
 */
import { create } from 'zustand';
import { guardar, leer } from '../../almacen';
import { NERVIOS_CON_PESTANA } from '../../dibujo/diagrama';
import type { AlturaHoja } from '../../components/Panel/HojaInferior';

export type Seleccion =
  | { tipo: 'condicion' | 'musculo' | 'territorio' | 'zona' | 'dermatoma'; id: string }
  | null;
export type Capa = 'nervio' | 'dermatomas';
export type VistaAtlas = 'diagrama' | 'mapa';
export type { AlturaHoja };

type EstadoAtlas = {
  nervio: string;
  seleccion: Seleccion;
  capa: Capa;
  vista: VistaAtlas;
  hoja: AlturaHoja;
  pistaVista: boolean;
  cambiarNervio: (id: string, seleccion?: Seleccion) => void;
  /** Selecciona; si ya estaba seleccionado, lo quita. */
  seleccionar: (s: Seleccion) => void;
  cambiarCapa: (c: Capa) => void;
  cambiarVista: (v: VistaAtlas) => void;
  cambiarHoja: (h: AlturaHoja) => void;
};

const nervioGuardado = leer('atlas.nervio');
const capaGuardada = leer('atlas.capa');

export const useAtlas = create<EstadoAtlas>((set, get) => ({
  nervio: (NERVIOS_CON_PESTANA as readonly string[]).includes(nervioGuardado ?? '') ? nervioGuardado! : 'n-mediano',
  seleccion: null,
  capa: capaGuardada === 'dermatomas' ? 'dermatomas' : 'nervio',
  vista: 'diagrama',
  hoja: 'baja',
  pistaVista: false,
  cambiarNervio: (id, seleccion = null) => {
    guardar('atlas.nervio', id);
    set({ nervio: id, seleccion, hoja: seleccion && get().hoja === 'baja' ? 'media' : get().hoja });
  },
  seleccionar: (s) => {
    const actual = get().seleccion;
    const igual = !!s && !!actual && actual.tipo === s.tipo && actual.id === s.id;
    set({
      seleccion: igual ? null : s,
      pistaVista: true,
      hoja: !igual && s && get().hoja === 'baja' ? 'media' : get().hoja,
    });
  },
  cambiarCapa: (c) => {
    guardar('atlas.capa', c);
    set({ capa: c });
  },
  // Al cambiar de vista, el panel baja para dejar ver el mapa.
  cambiarVista: (v) => set({ vista: v, hoja: 'baja' }),
  cambiarHoja: (h) => set({ hoja: h }),
}));
