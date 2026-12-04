import { describe, expect, it } from 'vitest';
import { grafo } from '../data/grafo';
import { NERVIOS_CON_PESTANA, SEGMENTOS, LADO_ROTULO_CONDICION } from './diagrama';
import { FORMAS_DERMATOMA, FORMAS_NERVIO } from './mapaCorporal';
import { bandasDe, disenoDiagrama, rangoRaices, repartirAlturas, xEn } from './disenoDiagrama';

const tr = (t: { es: string }) => t.es;

describe('dibujo ↔ datos', () => {
  it('cada zona de data/zonas.json tiene exactamente una forma, y ninguna forma apunta a una zona inexistente', () => {
    const zonas = grafo.zonas.map((z) => z.id).sort();
    const formas = [...Object.keys(FORMAS_NERVIO), ...Object.keys(FORMAS_DERMATOMA)].sort();
    expect(formas).toEqual(zonas);
  });

  it('las zonas de dermatoma son las de data/dermatomas.json y las de nervio las de data/territorios.json', () => {
    const deDermatoma = new Set(grafo.dermatomas.flatMap((d) => d.zonas));
    expect(Object.keys(FORMAS_DERMATOMA).every((z) => deDermatoma.has(z))).toBe(true);
    const deTerritorio = new Set(grafo.territorios.flatMap((t) => t.zonas));
    expect(Object.keys(FORMAS_NERVIO).filter((z) => !deTerritorio.has(z))).toEqual([]);
  });

  it('los nervios con pestaña existen y cada una de sus ramas tiene carril', () => {
    for (const id of NERVIOS_CON_PESTANA) {
      const n = grafo.nervios.find((x) => x.id === id);
      expect(n, id).toBeDefined();
      const sinCarril = n!.segmentos.filter((s) => s.padre && !SEGMENTOS[s.id]).map((s) => s.id);
      expect(sinCarril, id).toEqual([]);
    }
  });

  it('el dibujo no cita segmentos ni condiciones que no existen', () => {
    for (const s of Object.keys(SEGMENTOS)) expect(grafo.segmento.has(s), s).toBe(true);
    for (const c of Object.keys(LADO_ROTULO_CONDICION)) expect(grafo.condiciones.some((x) => x.id === c), c).toBe(true);
  });

  it('cada condición de segmento sale como ◆ en el mapa de su nervio, con su rótulo corto', () => {
    const marcadores = NERVIOS_CON_PESTANA.flatMap((id) =>
      disenoDiagrama(grafo.nervios.find((n) => n.id === id)!, grafo, tr).marcadores,
    );
    const deSegmento = grafo.condiciones.filter((c) => 'segmento' in c.lugar);
    expect(marcadores.map((m) => m.id).sort()).toEqual(deSegmento.map((c) => c.id).sort());
    expect(marcadores.find((m) => m.id === 'i-tunel-carpiano')?.texto).toBe('Túnel carpiano');
  });
});

describe('cálculos del dibujo', () => {
  it('pastillas: respetan la pos y se separan si están demasiado cerca', () => {
    expect(repartirAlturas([415, 450, 456, 492], 38)).toEqual([415, 453, 491, 529]);
    expect(repartirAlturas([500, 100], 38)).toEqual([500, 100]);
  });

  it('bandas: una por nivel presente, frontera a mitad de camino y sin huecos', () => {
    const b = bandasDe(
      [
        { pos: 60, nivel: 'axila' },
        { pos: 115, nivel: 'axila' },
        { pos: 200, nivel: 'brazo' },
        { pos: 455, nivel: 'codo' },
      ],
      800,
    );
    expect(b).toEqual([
      { nivel: 'axila', desde: 0, hasta: 157.5 },
      { nivel: 'brazo', desde: 157.5, hasta: 327.5 },
      { nivel: 'codo', desde: 327.5, hasta: 800 },
    ]);
  });

  it('rama lateral: sale del tronco en su origenPos y baja por el carril lateral', () => {
    const d = disenoDiagrama(grafo.nervios.find((n) => n.id === 'n-mediano')!, grafo, tr);
    const ain = d.lineas.find((l) => l.segmento === 's-interoseo-anterior')!;
    expect(ain.puntos[0]).toEqual([500, 478]);
    expect(xEn(ain.puntos, 600)).toBe(680);
    const flp = d.pastillas.find((p) => p.id === 'm-flexor-largo-pulgar')!;
    expect(flp.lado).toBe('derecha');
    expect(flp.raices).toBe('C7–C8');
  });

  it('rango de raíces', () => {
    expect(rangoRaices(['r-c6', 'r-c7', 'r-c8', 'r-t1'], grafo)).toBe('C6–T1');
    expect(rangoRaices(['r-c5'], grafo)).toBe('C5');
  });
});
