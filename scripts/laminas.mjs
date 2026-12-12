// Convierte cada <section class="lamina"> de <carpeta>/laminas.html en
// <carpeta>/lamina-N.png (1080×1350). Uso:
//
//   node scripts/laminas.mjs docs/instagram/dicarch
//
// Sirve para carruseles que no necesitan capturas del sitio. Necesita
// Playwright con Chromium (no es dependencia del sitio).
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const carpeta = path.resolve(process.argv[2] ?? '');
const html = path.join(carpeta, 'laminas.html');
if (!process.argv[2] || !fs.existsSync(html)) {
  console.error('Uso: node scripts/laminas.mjs <carpeta con laminas.html>');
  process.exit(1);
}

const navegador = await chromium.launch();
try {
  const p = await navegador.newPage({ viewport: { width: 1200, height: 1400 } });
  await p.goto(pathToFileURL(html).href);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForLoadState('networkidle');
  const laminas = await p.$$('section.lamina');
  for (const [i, l] of laminas.entries()) {
    await l.screenshot({ path: path.join(carpeta, `lamina-${i + 1}.png`) });
  }
  console.log(`${laminas.length} láminas en ${path.relative(process.cwd(), carpeta)}`);
} finally {
  await navegador.close();
}
