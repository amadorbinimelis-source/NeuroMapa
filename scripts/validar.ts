/**
 * npm run validar → revisa todos los JSON de data/.
 *
 * Fase 0: comprueba que cada archivo es JSON válido y que no hay IDs repetidos.
 * Fase 1 (P1.1): se añaden los esquemas Zod de cada entidad y el resto de comprobaciones
 * de 02_modelo_de_datos.md · Validación (referencias rotas, pos fuera de rango, textos sin «es», cifras sin fuente).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Resultado = { archivos: string[]; ids: number; errores: string[] };

function listarJson(dir: string): string[] {
  let salida: string[] = [];
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) salida = salida.concat(listarJson(ruta));
    else if (nombre.endsWith('.json')) salida.push(ruta);
  }
  return salida.sort();
}

/** Recorre cualquier estructura y devuelve todos los valores de «id» que encuentra. */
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

export function validarDatos(dirDatos: string): Resultado {
  const archivos = listarJson(dirDatos);
  const errores: string[] = [];
  const vistos = new Map<string, string>();

  for (const archivo of archivos) {
    const nombre = relative(dirDatos, archivo);
    let contenido: unknown;
    try {
      contenido = JSON.parse(readFileSync(archivo, 'utf8'));
    } catch (e) {
      errores.push(`${nombre}: no es un JSON válido (${(e as Error).message})`);
      continue;
    }
    for (const id of recogerIds(contenido)) {
      const previo = vistos.get(id);
      if (previo) errores.push(`ID duplicado «${id}» en ${nombre} (ya estaba en ${previo})`);
      else vistos.set(id, nombre);
    }
  }
  return { archivos: archivos.map((a) => relative(dirDatos, a)), ids: vistos.size, errores };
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
