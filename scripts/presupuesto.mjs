// Revisa cada página de dist/ contra los presupuestos de CLAUDE.md.
// Mide lo que viaja por la red: texto comprimido con Brotli (como lo sirve
// server.mjs) e imágenes y fuentes tal cual. Falla si una página se pasa.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const KB = 1024;
const LIMITES = { js: 100 * KB, critica: 150 * KB, total: 500 * KB };
const TEXTO = new Set(['.html', '.css', '.js', '.svg', '.json', '.txt', '.xml']);

const peso = (buf, ext) =>
  TEXTO.has(ext) ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length : buf.length;

function paginas(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return paginas(p);
    return e.name.endsWith('.html') ? [p] : [];
  });
}

const kb = (n) => `${(n / KB).toFixed(1)} KB`;
let fallas = 0;

for (const archivo of paginas(dist).sort()) {
  const html = fs.readFileSync(archivo);
  const texto = html.toString();
  const ruta = ('/' + path.relative(dist, archivo).replace(/index\.html$/, '').replace(/\.html$/, '')).replace(/(.)\/$/, '$1');

  let js = 0;
  let critica = peso(html, '.html');
  let total = critica;

  // JS dentro del HTML.
  for (const [, cuerpo] of texto.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) {
    js += peso(Buffer.from(cuerpo), '.js');
  }

  // Recursos propios que la página pide.
  const vistos = new Set();
  for (const m of texto.matchAll(/<(link|script|img|source)\b[^>]*?\b(?:href|src|srcset)="(\/[^"\s]+)[^"]*"[^>]*>/g)) {
    const [etiqueta, tipo, url] = m;
    if (vistos.has(url) || url.startsWith('//')) continue;
    vistos.add(url);
    const destino = path.join(dist, decodeURIComponent(url.split('?')[0]));
    if (!fs.existsSync(destino) || fs.statSync(destino).isDirectory()) continue;
    // El ícono, el canonical y los enlaces normales no se descargan al cargar.
    if (tipo === 'link' && !/rel="(stylesheet|preload|modulepreload)"/.test(etiqueta)) continue;
    const ext = path.extname(destino).toLowerCase();
    const n = peso(fs.readFileSync(destino), ext);
    total += n;
    if (ext === '.js') js += n;
    if (ext === '.css' || ext === '.js' || /rel="(stylesheet|preload|modulepreload)"/.test(etiqueta)) critica += n;
  }
  for (const m of texto.matchAll(/url\((["']?)(\/[^)"']+)\1\)/g)) {
    const destino = path.join(dist, m[2]);
    if (vistos.has(m[2]) || !fs.existsSync(destino)) continue;
    vistos.add(m[2]);
    total += peso(fs.readFileSync(destino), path.extname(destino));
  }

  const malas = [];
  if (js > LIMITES.js) malas.push(`JS ${kb(js)} > ${kb(LIMITES.js)}`);
  if (critica > LIMITES.critica) malas.push(`ruta crítica ${kb(critica)} > ${kb(LIMITES.critica)}`);
  if (total > LIMITES.total) malas.push(`carga completa ${kb(total)} > ${kb(LIMITES.total)}`);
  fallas += malas.length;
  console.log(
    `${malas.length ? 'FALLA' : 'ok   '} ${ruta.padEnd(18)} JS ${kb(js).padStart(9)} · crítica ${kb(critica).padStart(9)} · total ${kb(total).padStart(9)}`,
  );
  for (const m of malas) console.log(`      ${m}`);
}

console.log(`\nLímites: JS ${kb(LIMITES.js)} · ruta crítica ${kb(LIMITES.critica)} · carga completa ${kb(LIMITES.total)}`);
process.exit(fallas ? 1 : 0);
