/**
 * npm run validar → revisa todos los JSON de data/ (02_modelo_de_datos.md · Validación).
 *
 * 1. Cada archivo se lee como JSON y cada entidad se comprueba con su esquema Zod (schema/):
 *    campos, tipos, prefijo del ID, textos sin «es», pos sin nivel, músculo sin raíces/inervación,
 *    territorio sin raíces…
 * 2. Después se comprueba el grafo entero: IDs duplicados, referencias rotas, pos fuera del tramo
 *    de su segmento, ramas mal colgadas y cifras diagnósticas sin fuente.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { z } from 'zod';
import {
  Caso, Condicion, Dermatoma, Fuente, Musculo, Nervio, Plexo, Raiz, Reflejo, Territorio, Test, Zona,
  type Segmento,
} from '../schema/index';

export type Resultado = { archivos: string[]; ids: number; errores: string[] };

/** Qué esquema corresponde a cada archivo de data/ y si contiene una lista o una sola entidad. */
const ARCHIVOS = {
  fuentes: { esquema: Fuente, lista: true },
  raices: { esquema: Raiz, lista: true },
  plexo: { esquema: Plexo, lista: true },
  musculos: { esquema: Musculo, lista: true },
  territorios: { esquema: Territorio, lista: true },
  dermatomas: { esquema: Dermatoma, lista: true },
  zonas: { esquema: Zona, lista: true },
  reflejos: { esquema: Reflejo, lista: true },
  tests: { esquema: Test, lista: true },
  nervios: { esquema: Nervio, lista: false },
  condiciones: { esquema: Condicion, lista: true },
  casos: { esquema: Caso, lista: true },
} as const;

type Coleccion = keyof typeof ARCHIVOS;
type Grafo = { [K in Coleccion]: z.infer<(typeof ARCHIVOS)[K]['esquema']>[] };

/** data/musculos.json → «musculos»; data/nervios/x.json → «nervios»; otro → null. */
function coleccionDe(nombreRelativo: string): Coleccion | null {
  const partes = nombreRelativo.split(sep).join('/').split('/');
  if (partes.length === 1) {
    const base = partes[0].replace(/\.json$/, '');
    if (base in ARCHIVOS && !['nervios', 'condiciones', 'casos'].includes(base)) return base as Coleccion;
  } else if (partes.length === 2 && ['nervios', 'condiciones', 'casos'].includes(partes[0])) {
    return partes[0] as Coleccion;
  }
  return null;
}

function listarJson(dir: string): string[] {
  let salida: string[] = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida = salida.concat(listarJson(ruta));
    else if (nombre.endsWith('.json')) salida.push(ruta);
  }
  return salida.sort();
}

/** Recorre cualquier estructura y devuelve todos los valores de «id» que encuentra (entidades y segmentos). */
function recogerIds(valor: unknown, ids: string[] = []): string[] {
  if (Array.isArray(valor)) valor.forEach((v) => recogerIds(v, ids));
  else if (valor && typeof valor === 'object') {
    for (const [clave, v] of Object.entries(valor)) {
      if (clave === 'id' && typeof v === 'string') ids.push(v);
      else recogerIds(v, ids);
    }
  }
  return ids;
}

const ruta = (path: PropertyKey[]) =>
  path.reduce<string>((acc, p) => (typeof p === 'number' ? `${acc}[${p}]` : acc ? `${acc}.${String(p)}` : String(p)), '');

export function validarDatos(dirDatos: string): Resultado {
  const archivos = listarJson(dirDatos);
  const errores: string[] = [];
  const dondeEsta = new Map<string, string>(); // id → archivo
  const grafo = Object.fromEntries(Object.keys(ARCHIVOS).map((k) => [k, []])) as unknown as Grafo;

  // ── 1. Lectura, IDs duplicados y esquemas ──────────────────────────────
  for (const archivo of archivos) {
    const nombre = relative(dirDatos, archivo).split(sep).join('/');
    let contenido: unknown;
    try {
      contenido = JSON.parse(readFileSync(archivo, 'utf8'));
    } catch (e) {
      errores.push(`${nombre}: no es un JSON válido (${(e as Error).message})`);
      continue;
    }

    for (const id of recogerIds(contenido)) {
      const previo = dondeEsta.get(id);
      if (previo) errores.push(`ID duplicado «${id}» en ${nombre} (ya estaba en ${previo})`);
      else dondeEsta.set(id, nombre);
    }

    const coleccion = coleccionDe(nombre);
    if (!coleccion) {
      errores.push(`${nombre}: archivo no reconocido (ver 03_arquitectura.md · Estructura de carpetas)`);
      continue;
    }
    const { esquema, lista } = ARCHIVOS[coleccion];
    if (lista && !Array.isArray(contenido)) {
      errores.push(`${nombre}: debe ser una lista [ … ]`);
      continue;
    }
    if (!lista && (Array.isArray(contenido) || typeof contenido !== 'object' || contenido === null)) {
      errores.push(`${nombre}: debe ser un solo objeto { … } (un nervio por archivo)`);
      continue;
    }

    const entidades = lista ? (contenido as unknown[]) : [contenido];
    entidades.forEach((entidad, i) => {
      const r = esquema.safeParse(entidad);
      if (r.success) {
        (grafo[coleccion] as unknown[]).push(r.data);
        return;
      }
      const id = (entidad as { id?: unknown })?.id;
      const quien = typeof id === 'string' ? id : lista ? `elemento ${i}` : 'nervio';
      for (const issue of r.error.issues) {
        const campo = ruta(issue.path);
        errores.push(`${nombre} › ${quien}${campo ? ' › ' + campo : ''}: ${issue.message}`);
      }
    });
  }

  // ── 2. Comprobaciones del grafo ────────────────────────────────────────
  errores.push(...comprobarGrafo(grafo, dondeEsta));

  return { archivos: archivos.map((a) => relative(dirDatos, a)), ids: dondeEsta.size, errores };
}

function comprobarGrafo(g: Grafo, dondeEsta: Map<string, string>): string[] {
  const errores: string[] = [];
  const en = (id: string) => dondeEsta.get(id) ?? '?';

  // Índice de segmentos: id → segmento y nervio al que pertenece.
  const segmentos = new Map<string, { seg: Segmento; nervio: string }>();
  for (const n of g.nervios) for (const s of n.segmentos) segmentos.set(s.id, { seg: s, nervio: n.id });

  /** Referencia a otro ID: tiene que existir en algún archivo de data/. */
  const ref = (desde: string, campo: string, destino: string | null | undefined) => {
    if (destino == null) return;
    if (!dondeEsta.has(destino)) errores.push(`${en(desde)} › ${desde} › ${campo}: «${destino}» no existe`);
  };
  const refs = (desde: string, campo: string, destinos: readonly string[]) =>
    destinos.forEach((d, i) => ref(desde, `${campo}[${i}]`, d));

  /** Una pos tiene que caer dentro del tramo desde–hasta de su segmento. */
  const posEnTramo = (desde: string, campo: string, segmento: string, pos: number) => {
    const s = segmentos.get(segmento)?.seg;
    if (s && (pos < s.desde || pos > s.hasta)) {
      errores.push(`${en(desde)} › ${desde} › ${campo}: pos ${pos} fuera del tramo ${s.desde}–${s.hasta} de ${segmento}`);
    }
  };

  /** Cada cifra diagnóstica tiene que llevar fuente. */
  const CIFRAS = ['sensibilidad', 'especificidad', 'LRpos', 'LRneg'] as const;

  // Todas las entidades con meta: sus fuentes deben existir.
  for (const lista of [g.raices, g.plexo, g.nervios, g.musculos, g.territorios, g.dermatomas, g.reflejos, g.tests, g.condiciones, g.casos]) {
    for (const e of lista) refs(e.id, 'meta.fuentes', e.meta.fuentes);
  }

  for (const r of g.raices) {
    refs(r.id, 'reflejos', r.reflejos);
    ref(r.id, 'dermatoma', r.dermatoma);
  }

  for (const p of g.plexo) refs(p.id, 'de', p.de);

  for (const n of g.nervios) {
    refs(n.id, 'origen', n.origen);
    refs(n.id, 'raices', n.raices);

    const principales = n.segmentos.filter((s) => s.padre === null);
    if (principales.length !== 1) {
      errores.push(`${en(n.id)} › ${n.id}: debe tener exactamente un segmento principal (padre: null); tiene ${principales.length}`);
    }

    for (const s of n.segmentos) {
      const campo = `segmentos › ${s.id}`;
      if (s.padre === null) {
        if (s.origenPos !== undefined) errores.push(`${en(n.id)} › ${n.id} › ${campo}: el segmento principal no lleva origenPos`);
        continue;
      }
      const padre = segmentos.get(s.padre);
      if (!padre) {
        errores.push(`${en(n.id)} › ${n.id} › ${campo} › padre: «${s.padre}» no existe`);
        continue;
      }
      if (padre.nervio !== n.id) {
        errores.push(`${en(n.id)} › ${n.id} › ${campo} › padre: «${s.padre}» es de otro nervio (${padre.nervio})`);
        continue;
      }
      if (s.origenPos === undefined) {
        errores.push(`${en(n.id)} › ${n.id} › ${campo}: una rama necesita origenPos`);
        continue;
      }
      if (s.origenPos !== s.desde) {
        errores.push(`${en(n.id)} › ${n.id} › ${campo}: origenPos (${s.origenPos}) debe ser igual a desde (${s.desde})`);
      }
      if (s.origenPos < padre.seg.desde || s.origenPos > padre.seg.hasta) {
        errores.push(
          `${en(n.id)} › ${n.id} › ${campo}: origenPos ${s.origenPos} fuera del tramo ${padre.seg.desde}–${padre.seg.hasta} de su padre ${s.padre}`,
        );
      }
    }

    // Ciclos: subiendo por «padre» hay que llegar al principal en menos pasos que segmentos haya.
    for (const s of n.segmentos) {
      let actual: Segmento | undefined = s;
      let pasos = 0;
      while (actual && actual.padre !== null && pasos <= n.segmentos.length) {
        actual = segmentos.get(actual.padre)?.seg;
        pasos++;
      }
      if (pasos > n.segmentos.length) {
        errores.push(`${en(n.id)} › ${n.id} › segmentos › ${s.id}: las ramas forman un ciclo`);
        break;
      }
    }
  }

  for (const m of g.musculos) {
    m.raices.forEach((r, i) => ref(m.id, `raices[${i}].raiz`, r.raiz));
    m.inervacion.forEach((p, i) => {
      ref(m.id, `inervacion[${i}].segmento`, p.segmento);
      posEnTramo(m.id, `inervacion[${i}]`, p.segmento, p.pos);
    });
    ref(m.id, 'pruebaFuerza', m.pruebaFuerza);
  }

  for (const t of g.territorios) {
    ref(t.id, 'segmento', t.segmento);
    posEnTramo(t.id, 'pos', t.segmento, t.pos);
    refs(t.id, 'raices', t.raices);
    refs(t.id, 'zonas', t.zonas);
  }

  for (const d of g.dermatomas) {
    ref(d.id, 'raiz', d.raiz);
    refs(d.id, 'zonas', d.zonas);
  }

  for (const rf of g.reflejos) {
    refs(rf.id, 'raices', rf.raices);
    ref(rf.id, 'nervio', rf.nervio);
    refs(rf.id, 'musculos', rf.musculos);
    // Cada músculo del reflejo debe estar inervado por el nervio del reflejo.
    rf.musculos.forEach((id, i) => {
      const m = g.musculos.find((x) => x.id === id);
      const conocidos = m?.inervacion.every((p) => segmentos.has(p.segmento)); // si no, ya hay otro error
      if (m && conocidos && !m.inervacion.some((p) => segmentos.get(p.segmento)?.nervio === rf.nervio)) {
        errores.push(`${en(rf.id)} › ${rf.id} › musculos[${i}]: «${id}» no está inervado por ${rf.nervio}`);
      }
    });
  }

  for (const c of g.condiciones) {
    const l = c.lugar;
    if ('segmento' in l) {
      ref(c.id, 'lugar.segmento', l.segmento);
      posEnTramo(c.id, 'lugar', l.segmento, l.pos);
    } else if ('raiz' in l) ref(c.id, 'lugar.raiz', l.raiz);
    else ref(c.id, 'lugar.plexo', l.plexo);

    refs(c.id, 'preservaFrecuente', c.preservaFrecuente);
    refs(c.id, 'diferencialCon', c.diferencialCon);
    // «lamina» no se busca en data/: las láminas son componentes de src/laminas/.

    c.hallazgosClave.forEach((h, i) => {
      const campo = `hallazgosClave[${i}] (${h.test})`;
      ref(c.id, `${campo}.test`, h.test);
      ref(c.id, `${campo}.fuente`, h.fuente);
      const conCifra = CIFRAS.filter((k) => h[k] !== null);
      if (conCifra.length && h.fuente === null) {
        errores.push(`${en(c.id)} › ${c.id} › ${campo}: cifra sin fuente (${conCifra.join(', ')}). Pon la fuente o deja la cifra en null`);
      }
    });
  }

  for (const caso of g.casos) {
    caso.hallazgos.forEach((h, i) => ref(caso.id, `hallazgos[${i}].objetivo`, h.objetivo));
    ref(caso.id, 'respuesta', caso.respuesta);
  }

  return errores;
}

// Ejecución desde la terminal
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(fileURLToPath(new URL('../data', import.meta.url)));
  const { archivos, ids, errores } = validarDatos(dir);
  console.log(`Validación de data/: ${archivos.length} archivos, ${ids} IDs.`);
  if (errores.length) {
    console.error(`✗ ${errores.length} error(es):`);
    errores.forEach((e) => console.error('  - ' + e));
    process.exit(1);
  }
  console.log('✓ Sin errores.');
}
