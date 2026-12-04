/**
 * El SVG de una lámina. Función pura de (lámina, traducción): la usan la app, la página de muestra y los tests.
 */
import type { CSSProperties } from 'react';
import { LaminaCtx, type Caja, type DefLamina } from './contexto';

type T = (clave: string) => string;

export function DibujoLamina({
  def,
  t,
  rotulos = true,
  titulo,
  caja,
  estilo,
}: {
  def: DefLamina;
  t: T;
  rotulos?: boolean;
  titulo?: string;
  caja?: Caja;
  estilo?: CSSProperties;
}) {
  const { Dibujo } = def;
  return (
    <svg
      className="lamina-svg"
      viewBox={(caja ?? def.caja).join(' ')}
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      style={estilo}
      data-lamina={def.id}
    >
      <LaminaCtx.Provider value={{ id: def.id, t, rotulos }}>
        <Dibujo />
      </LaminaCtx.Provider>
    </svg>
  );
}
