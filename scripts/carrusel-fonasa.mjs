// OJO (11 dic 2026): este script captura rutas del concepto anterior, que se
// reemplazó por el formato mesa (docs/fonasa-mesa.md). Hay que actualizarlo
// antes de volver a generar el carrusel.
//
// Genera las láminas del carrusel de Fonasa (1080×1350, PNG) en
// docs/instagram/fonasa/. Uso, después de `npm run build`:
//
//   node scripts/carrusel-fonasa.mjs
//
// 1. Saca capturas del concepto desde dist/, en tamaño de celular, y las
//    guarda en docs/instagram/fonasa/recursos/concepto-*.png:
//    portada, trámites por tema, asistente, sucursales, letra A++ y modo oscuro.
// 2. Convierte cada <section class="lamina"> de laminas.html en lamina-N.png.
//
// Las capturas del sitio real (recursos/fonasa-real-*.webp) las mandó el dueño:
// la red del entorno no abre fonasa.cl. La del "antes y después" de PC sale de
// public/capturas/ (`npm run capturas`).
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
  // 1. Capturas del concepto, como se ven en un celular, con la franja arriba.
  // El reloj queda fijo un martes a las 11:00 (hora de Chile) para que la
  // sucursal de ejemplo salga "Abierta ahora" siempre igual.
  const capturas = [
    { nombre: 'concepto-fonasa', ruta: '/fonasa' },
    { nombre: 'concepto-tramites', ruta: '/fonasa/tramites' },
    { nombre: 'concepto-asistente', ruta: '/fonasa/asistente' },
    { nombre: 'concepto-sucursales', ruta: '/fonasa/sucursales/metropolitana/santiago' },
    { nombre: 'concepto-letra', ruta: '/fonasa/tramite/licencia', letra: '2', bajar: '.tr-volver' },
    { nombre: 'concepto-oscuro', ruta: '/fonasa', tema: 'oscuro' },
  ];
  for (const c of capturas) {
    const cel = await navegador.newContext({
      viewport: { width: 390, height: 690 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
      colorScheme: 'light',
      timezoneId: 'America/Santiago',
    });
    await cel.addInitScript(({ tema, letra }) => {
      localStorage.setItem('tema', tema);
      if (letra) localStorage.setItem('letra', letra);
    }, { tema: c.tema ?? 'claro', letra: c.letra });
    const p = await cel.newPage();
    await p.clock.setFixedTime(new Date('2026-12-15T11:00:00-03:00'));
    await p.goto(`${base}${c.ruta}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    // Con letra A++ la cabecera llena la pantalla: se baja hasta el contenido.
    if (c.bajar) await p.evaluate((sel) => window.scrollTo(0, document.querySelector(sel).getBoundingClientRect().top + scrollY - document.querySelector('.franja').offsetHeight - 12), c.bajar);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(carpeta, `recursos/${c.nombre}.png`) });
    await cel.close();
  }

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
