/**
 * Lo común a todas las láminas que no es dibujo: contexto, tipo, caja y claves de traducción.
 */
import { createContext, type ComponentType } from 'react';

/** Contexto de una lámina en pantalla: su ID, la función de traducción y si se muestran rótulos. */
export type ContextoLamina = { id: string; t: (clave: string) => string; rotulos: boolean };
export const LaminaCtx = createContext<ContextoLamina>({ id: '', t: (k) => k, rotulos: true });

export type Caja = [number, number, number, number];

/** Caja del prototipo (viewBox 0 0 360 230). Algunas láminas son más altas para la leyenda. */
export const CAJA_POR_DEFECTO: Caja = [0, 0, 360, 230];

export type DefLamina = { id: string; caja: Caja; Dibujo: ComponentType };

/** Módulo de una lámina: `export const ID`, `export const ALTO` (opcional) y el dibujo por defecto. */
export type ModuloLamina = { ID: string; ALTO?: number; default: ComponentType };

export const deModulo = (m: ModuloLamina): DefLamina => ({ id: m.ID, caja: [0, 0, 360, m.ALTO ?? 230], Dibujo: m.default });

/** Clave i18n de un rótulo: propio de la lámina o común a varias. */
export const claveRotulo = (id: string, k?: string, c?: string) => (c ? `laminas.comun.${c}` : `laminas.${id}.r.${k}`);

/** Vista y lado, más el pie si lo hay. */
export function textoPie(id: string, t: (k: string) => string, existe: (k: string) => boolean) {
  return { vista: t(`laminas.${id}.vista`), pie: existe(`laminas.${id}.pie`) ? t(`laminas.${id}.pie`) : null };
}
