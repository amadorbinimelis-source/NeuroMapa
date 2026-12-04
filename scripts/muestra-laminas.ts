/**
 * npm run muestra → genera muestras/laminas.html: una página autónoma (sin red) con las 32 láminas en
 * es, ca y en, a ancho de móvil, para revisarlas. También la usa scripts/comprobar-laminas.ts.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (r: string) => readFileSync(join(raiz, r), 'utf8');
const IDIOMAS = ['es', 'ca', 'en'] as const;

type Def = { id: string; caja: number[]; Dibujo: () => unknown };
type Arbol = { [k: string]: string | Arbol };

const textos = Object.fromEntries(IDIOMAS.map((l) => [l, JSON.parse(leer(`src/i18n/${l}.json`)) as Arbol]));
const buscar = (o: Arbol, clave: string) =>
  clave.split('.').reduce<string | Arbol | undefined>((x, p) => (x && typeof x === 'object' ? x[p] : undefined), o);
const tDe = (l: string) => (clave: string) => {
  const v = buscar(textos[l], clave);
  return typeof v === 'string' ? v : `⟦${clave}⟧`;
};
const existe = (l: string) => (clave: string) => typeof buscar(textos[l], clave) === 'string';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

type Condicion = { id: string; nombre: Record<string, string>; lamina: string | null; lugar: { segmento?: string; pos?: number } };

async function main() {
  // Las láminas se importan por ruta (no con import.meta.glob, que es de Vite).
  const carpeta = join(raiz, 'src/laminas');
  const archivos = readdirSync(carpeta).filter((f) => /^lam-.*\.tsx$/.test(f));
  const { deModulo, textoPie } = (await import(pathToFileURL(join(carpeta, 'contexto.ts')).href)) as {
    deModulo: (m: unknown) => Def;
    textoPie: (id: string, t: (k: string) => string, e: (k: string) => boolean) => { vista: string; pie: string | null };
  };
  const defs = new Map<string, Def>();
  for (const f of archivos) {
    const d = deModulo(await import(pathToFileURL(join(carpeta, f)).href));
    defs.set(d.id, d);
  }
  const { DibujoLamina } = (await import(pathToFileURL(join(carpeta, 'DibujoLamina.tsx')).href)) as {
    DibujoLamina: (p: object) => unknown;
  };
  const { DefinicionesLaminas } = (await import(pathToFileURL(join(carpeta, 'piezas.tsx')).href)) as {
    DefinicionesLaminas: () => unknown;
  };

  const condiciones = JSON.parse(leer('data/condiciones/miembro-superior.json')) as Condicion[];
  const orden = condiciones.filter((c) => c.lamina && defs.has(c.lamina));

  const fuente = readFileSync(join(raiz, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')).toString('base64');
  const fuenteExt = readFileSync(join(raiz, 'node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2')).toString('base64');
  const css = leer('src/styles/laminas.css');

  const svg = (def: Def, l: string, rotulos = true, caja?: number[]) =>
    renderToStaticMarkup(h(DibujoLamina as never, { def, t: tDe(l), rotulos, caja, titulo: rotulos ? def.id : undefined }));

  const secciones = IDIOMAS.map((l) => {
    const figuras = orden
      .map((c, i) => {
        const def = defs.get(c.lamina!)!;
        const { vista, pie } = textoPie(def.id, tDe(l), existe(l));
        return `<article class="ficha" id="${l}-${def.id}">
  <h2><span class="n">${i + 1}</span> ${esc(c.nombre[l] ?? c.nombre.es)}</h2>
  <p class="id">${def.id} · ${c.lugar.segmento ?? ''} · pos ${c.lugar.pos ?? ''}</p>
  <figure class="ifig">${svg(def, l)}<figcaption><span class="ifig-texto"><b>${esc(vista)}</b>${pie ? ` · ${esc(pie)}` : ''}</span></figcaption></figure>
  <div class="fila-mini"><span class="th">${svg(def, l, false, [0, 0, 360, 230])}</span><span>Miniatura (lista de interfases)</span></div>
</article>`;
      })
      .join('\n');
    return `<section class="idioma" data-idioma="${l}"${l === 'es' ? '' : ' hidden'}>${figuras}</section>`;
  });

  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NeuroMapa · Láminas (muestra para revisión)</title>
<style>
@font-face{font-family:'Inter Variable';font-weight:100 900;src:url(data:font/woff2;base64,${fuente}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Inter Variable';font-weight:100 900;src:url(data:font/woff2;base64,${fuenteExt}) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
:root{--line:#e3e6ec;--tactil:44px;--route:#0284c7;color-scheme:light}
body{margin:0;background:#f4f5f7;color:#141821;font:15px/1.45 'Inter Variable',system-ui,sans-serif}
header{position:sticky;top:0;z-index:2;background:#f4f5f7ee;backdrop-filter:blur(8px);border-bottom:1px solid #e3e6ec;padding:10px 14px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
header h1{font-size:16px;margin:0;flex:1 1 220px}
header p{margin:0;font-size:12.5px;color:#5d6576;flex-basis:100%}
.seg{display:flex;background:#fff;border:1px solid #e3e6ec;border-radius:10px;padding:3px}
.seg button{border:0;background:none;padding:8px 14px;min-height:40px;border-radius:8px;font:600 14px inherit;cursor:pointer;color:#5d6576}
.seg button[aria-pressed=true]{background:#141821;color:#fff}
.idioma{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,390px));gap:18px;padding:16px 14px 40px;justify-content:center}
.ficha{background:#fff;border:1px solid #e3e6ec;border-radius:16px;padding:12px}
.ficha h2{font-size:15px;margin:0;line-height:1.25}
.ficha .n{display:inline-block;min-width:22px;color:#5d6576;font-weight:600}
.ficha .id{font:12px ui-monospace,monospace;color:#8d96a8;margin:2px 0 8px}
.fila-mini{display:flex;align-items:center;gap:10px;font-size:12px;color:#5d6576}
${css}
</style></head><body>
${renderToStaticMarkup(h(DefinicionesLaminas as never))}
<header><h1>NeuroMapa · 32 láminas</h1>
<div class="seg" role="group" aria-label="Idioma">${IDIOMAS.map((l) => `<button data-l="${l}" aria-pressed="${l === 'es'}">${l.toUpperCase()}</button>`).join('')}</div>
<p>Muestra para revisión (P1.5). Cada tarjeta tiene el ancho de un móvil (≈ 360–390 px). En la app, al tocar la lámina se abre a pantalla completa con zoom.</p></header>
${secciones.join('\n')}
<script>
document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.querySelectorAll('.idioma').forEach(s=>s.hidden=s.dataset.idioma!==b.dataset.l);
 document.documentElement.lang=b.dataset.l;});
</script>
</body></html>`;

  mkdirSync(join(raiz, 'muestras'), { recursive: true });
  writeFileSync(join(raiz, 'muestras/laminas.html'), html);
  console.log(`muestras/laminas.html · ${orden.length} láminas × ${IDIOMAS.length} idiomas`);
}

void main();
