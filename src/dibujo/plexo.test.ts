import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import es from '../i18n/es.json';
import { NERVIOS_FUERA_DEL_DIAGRAMA, ORDEN_NERVIOS, RAICES_DIBUJADAS, Y_PLEXO } from './plexo';
import { disenoPlexo } from './disenoPlexo';

describe('dibujo del plexo ↔ datos', () => {
  it('cada elemento del plexo y cada raíz dibujada tiene posición, y no sobra ninguna', () => {
    const esperados = [...RAICES_DIBUJADAS, ...grafo.plexo.map((p) => p.id)].sort();
    expect(Object.keys(Y_PLEXO).sort()).toEqual(esperados);
    for (const r of RAICES_DIBUJADAS) expect(grafo.raices.some((x) => x.id === r), r).toBe(true);
  });

  it('cada nervio de data/ está en el diagrama o fuera de él a propósito, y no se cita ninguno inexistente', () => {
    const dibujados = [...ORDEN_NERVIOS, ...NERVIOS_FUERA_DEL_DIAGRAMA].sort();
    expect(dibujados).toEqual(grafo.nervios.map((n) => n.id).sort());
  });

  it('cada conexión de los datos se dibuja: «de» del plexo y «origen» de los nervios', () => {
    const { lineas } = disenoPlexo(grafo);
    const hay = new Set(lineas.map((l) => `${l.de}>${l.a}`));
    for (const p of grafo.plexo) for (const de of p.de) expect(hay.has(`${de}>${p.id}`), `${de}>${p.id}`).toBe(true);
    for (const id of ORDEN_NERVIOS) {
      for (const de of grafo.nervios.find((n) => n.id === id)!.origen) expect(hay.has(`${de}>${id}`), `${de}>${id}`).toBe(true);
    }
  });

  it('ningún nodo se sale del lienzo y cada elemento del plexo tiene rótulo corto en es', () => {
    for (const n of disenoPlexo(grafo).nodos) expect(Number.isFinite(n.y), n.id).toBe(true);
    const cortos = (es as unknown as { raices: { corto: Record<string, string> } }).raices.corto;
    for (const p of grafo.plexo) expect(cortos[p.id], p.id).toBeTruthy();
  });
});
