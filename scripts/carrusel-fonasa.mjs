// Genera las 8 láminas del carrusel de Fonasa (1080×1350, PNG) en
// docs/instagram/fonasa/. Uso, después de `npm run build`:
//
//   node scripts/carrusel-fonasa.mjs
//
// 1. Saca la captura del concepto (/fonasa) desde dist/, en tamaño de celular,
//    para la lámina 7: docs/instagram/fonasa/recursos/concepto-fonasa.png.
// 2. Convierte cada <section class="lamina"> de laminas.html en lamina-N.png.
//
// Necesita Playwright con Chromium (no es dependencia del sitio, para no
// sumarlo al build de Railway).
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { crearServidor } from '../server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const raiz = fileURLToPath(new URL('..', import.meta.url));
const carpeta = path.join(raiz, 'docs/instagram/fonasa');
if (!fs.existsSync(path.join(raiz, 'dist/fonasa/index.html'))) {
  console.error('Falta dist/: corre primero `npm run build`.');
  process.exit(1);
}

const servidor = crearServidor();
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;
const navegador = await chromium.launch();

try {
  // 1. Captura del concepto, como se ve en un celular, con la franja arriba.
  const cel = await navegador.newContext({
    viewport: { width: 390, height: 690 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const p = await cel.newPage();
  await p.goto(`${base}/fonasa`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const franja = document.querySelector('.franja').getBoundingClientRect().height;
    const maqueta = document.querySelector('#maqueta').getBoundingClientRect().top + scrollY;
    scrollTo(0, maqueta - franja - 12);
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(carpeta, 'recursos/concepto-fonasa.png') });
  await cel.close();

  // 2. Láminas.
  const ctx = await navegador.newContext({ viewport: { width: 1160, height: 1430 }, deviceScaleFactor: 1 });
  const hoja = await ctx.newPage();
  await hoja.goto(pathToFileURL(path.join(carpeta, 'laminas.html')).href, { waitUntil: 'load' });
  await hoja.evaluate(() => document.fonts.ready);
  const faltan = await hoja.evaluate(() =>
    ['500 20px Chillax', '400 20px Satoshi', '400 20px "JetBrains Mono"'].filter((f) => !document.fonts.check(f)),
  );
  if (faltan.length) throw new Error(`No cargaron las fuentes: ${faltan.join(', ')}`);
  const laminas = await hoja.locator('section.lamina').all();
  for (const [i, l] of laminas.entries()) {
    const salida = path.join(carpeta, `lamina-${i + 1}.png`);
    await l.screenshot({ path: salida });
    console.log('ok', path.relative(raiz, salida));
  }
  await ctx.close();
} finally {
  await navegador.close();
  servidor.close();
}
