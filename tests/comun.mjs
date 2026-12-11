// Utilidades de las pruebas: levanta server.mjs sobre dist/ y lista las páginas.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { crearServidor } from '../server.mjs';

export const raiz = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(raiz, 'dist');

/** Rutas de dist/ (sin barra final). Por defecto, solo las del concepto Fonasa. */
export function rutas(filtro = (r) => r === '/fonasa' || r.startsWith('/fonasa/')) {
  if (!fs.existsSync(path.join(dist, 'index.html'))) {
    console.error('Falta dist/: corre primero `npm run build`.');
    process.exit(1);
  }
  const lista = [];
  const recorrer = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) recorrer(p);
      else if (e.name === 'index.html') lista.push('/' + path.relative(dist, dir).split(path.sep).join('/'));
    }
  };
  recorrer(dist);
  return lista.map((r) => (r === '/' ? r : r.replace(/\/$/, ''))).filter(filtro).sort();
}

export async function servidor() {
  const s = crearServidor();
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  return { base: `http://127.0.0.1:${s.address().port}`, cerrar: () => new Promise((ok) => s.close(ok)) };
}

/** Chromium de Playwright. En este entorno puede venir de CHROMIUM_PATH. */
export const lanzar = () =>
  chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

export const rutaChromium = () => process.env.CHROMIUM_PATH || chromium.executablePath();

export const VISTAS = {
  cel: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  pc: { viewport: { width: 1366, height: 800 }, deviceScaleFactor: 1 },
};
