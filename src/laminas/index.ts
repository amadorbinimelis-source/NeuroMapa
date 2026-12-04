/**
 * Registro de láminas: un archivo por lámina (`lam-*.tsx`), cuyo nombre es su ID.
 * Las condiciones las referencian con el campo `lamina` (02_modelo_de_datos.md).
 */
import { deModulo, type DefLamina, type ModuloLamina } from './contexto';

const modulos = import.meta.glob<ModuloLamina>('./lam-*.tsx', { eager: true });

/** Láminas por ID. */
export const LAMINAS: ReadonlyMap<string, DefLamina> = new Map(Object.values(modulos).map((m) => [m.ID, deModulo(m)]));

/** Archivo de cada lámina (para comprobar que el nombre coincide con el ID). */
export const ARCHIVOS_LAMINAS: Record<string, string> = Object.fromEntries(
  Object.entries(modulos).map(([ruta, m]) => [m.ID, ruta.replace('./', '').replace('.tsx', '')]),
);
