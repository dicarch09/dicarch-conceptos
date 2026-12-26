// Genera el carrusel de Fonasa en formato mesa (1080×1350, PNG) en
// docs/instagram/fonasa/. Uso, después de `npm run build`:
//
//   node scripts/carrusel-fonasa.mjs
//
// 1. Saca capturas del concepto desde dist/ y las guarda en
//    docs/instagram/fonasa/recursos/mesa-*.webp: el hall, el cartel de las
//    ventanillas, el plano de Santiago con una comuna levantada, el papel en la
//    mesa con la carpeta, la sala del beneficiario y el celular claro y oscuro.
// 2. Convierte cada <section class="lamina"> de laminas.html en lamina-N.png
//    (scripts/laminas.mjs).
//
// Las capturas del sitio real (recursos/fonasa-real-*.webp) las mandó el dueño
// el 10 de diciembre de 2026: la red del entorno no abre www.fonasa.gob.cl.
// El "antes y después" sale de src/assets/capturas/ (`npm run capturas`).
//
// Necesita Playwright con Chromium y Pillow (python3) para pasar a WebP; no son
// dependencias del sitio, para no sumarlas al build de Railway.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { crearServidor } from '../server.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const raiz = fileURLToPath(new URL('..', import.meta.url));
const carpeta = path.join(raiz, 'docs/instagram/fonasa');
const recursos = path.join(carpeta, 'recursos');
if (!fs.existsSync(path.join(raiz, 'dist/fonasa/index.html'))) {
  console.error('Falta dist/: corre primero `npm run build`.');
  process.exit(1);
}

const servidor = crearServidor();
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;
const navegador = await chromium.launch();
const tmp = fs.mkdtempSync(path.join(fs.realpathSync('/tmp'), 'carrusel-'));

/** Guarda una captura PNG como WebP en recursos/. */
const webp = (png, nombre) =>
  execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=88)', png, path.join(recursos, `${nombre}.webp`)]);

const credencial = (ctx) =>
  ctx.addInitScript(() => {
    try {
      sessionStorage.setItem('mz-ident', JSON.stringify({ rol: 'beneficiario', tramo: 'B' }));
    } catch {}
  });

async function escritorio({ ruta, nombre, cred = false, antes, elemento }) {
  const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  if (cred) await credencial(ctx);
  const p = await ctx.newPage();
  await p.goto(base + ruta, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (antes) await antes(p);
  await p.waitForTimeout(400);
  const png = path.join(tmp, `${nombre}.png`);
  if (elemento) await (await p.$(elemento)).screenshot({ path: png });
  else await p.screenshot({ path: png });
  webp(png, nombre);
  await ctx.close();
}

async function celular({ ruta, nombre, tema }) {
  const ctx = await navegador.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce', colorScheme: tema === 'oscuro' ? 'dark' : 'light' });
  const p = await ctx.newPage();
  await p.goto(base + ruta, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const png = path.join(tmp, `${nombre}.png`);
  await p.screenshot({ path: png });
  webp(png, nombre);
  await ctx.close();
}

try {
  await escritorio({ ruta: '/fonasa', nombre: 'mesa-hall' });
  await escritorio({ ruta: '/fonasa', nombre: 'mesa-ventanillas', elemento: '.mz-muro' });
  await escritorio({
    ruta: '/fonasa/atencion/sucursales',
    nombre: 'mesa-plano',
    elemento: '.mz-plano',
    // El mouse sobre Ñuñoa: la comuna se levanta y dice su nombre.
    antes: async (p) => {
      const c = await p.$('#cont .mz-cm[aria-label="Ñuñoa"]');
      await c.scrollIntoViewIfNeeded();
      await p.waitForTimeout(200);
      await c.hover();
    },
  });
  await escritorio({
    ruta: '/fonasa/atencion/sucursales',
    nombre: 'mesa-papel',
    elemento: '#mesa',
    antes: async (p) => {
      await p.click('#cont .mz-cm[aria-label="Ñuñoa"]');
      await p.waitForSelector('#cont [data-pdf]');
      await p.mouse.move(0, 0);
    },
  });
  await escritorio({ ruta: '/fonasa/sala/beneficiario', nombre: 'mesa-sala', cred: true });
  await celular({ ruta: '/fonasa', nombre: 'mesa-cel-claro', tema: 'claro' });
  await celular({ ruta: '/fonasa', nombre: 'mesa-cel-oscuro', tema: 'oscuro' });
} finally {
  await navegador.close();
  servidor.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}

execFileSync(process.execPath, [path.join(raiz, 'scripts/laminas.mjs'), carpeta], { stdio: 'inherit' });
