// Saca la captura real de cada concepto publicado para la ventanita de la
// portada (src/components/VistaPrevia.astro): la parte de arriba de la página,
// como se ve en un celular, en modo claro. Así la portada muestra lo que la
// persona va a encontrar de verdad.
// Uso: npm run build && npm run capturas
// Guarda public/capturas/<slug>.webp. Necesita Python con Pillow para el webp.
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearServidor } from '../server.mjs';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

// Los conceptos publicados, leídos de src/data/conceptos.ts sin compilarlo.
const datos = fs.readFileSync(path.join(raiz, 'src/data/conceptos.ts'), 'utf8');
const publicados = [...datos.matchAll(/slug: '([^']+)'[\s\S]*?publicado: (true|false)/g)]
  .filter((m) => m[2] === 'true')
  .map((m) => m[1]);

// Mismo formato que la "pantalla" de la ventanita (ver .m-captura en global.css).
const ANCHO = 390;
const ALTO = 464;
const ESCALA = 1.25;

const servidor = crearServidor().listen(0);
await new Promise((r) => servidor.once('listening', r));
const base = `http://localhost:${servidor.address().port}`;
const salida = path.join(raiz, 'public/capturas');
fs.mkdirSync(salida, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'capturas-'));

const navegador = await chromium.launch();
try {
  for (const slug of publicados) {
    const contexto = await navegador.newContext({ viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: ESCALA, colorScheme: 'light', reducedMotion: 'reduce' });
    const pagina = await contexto.newPage();
    await pagina.goto(`${base}/${slug}`, { waitUntil: 'networkidle' });
    const png = path.join(tmp, `${slug}.png`);
    await pagina.screenshot({ path: png });
    await contexto.close();
    const webp = path.join(salida, `${slug}.webp`);
    const r = spawnSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], "WEBP", quality=78, method=6)', png, webp], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('No se pudo convertir a webp (¿falta Pillow?)');
    console.log(`ok  /capturas/${slug}.webp  ${(fs.statSync(webp).size / 1024).toFixed(1)} KB`);
  }
} finally {
  await navegador.close();
  servidor.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
