// Capturas "antes y después" de la portada (src/components/AntesDespues.astro).
//   antes:   la página oficial. Sale de una captura que manda el dueño, porque
//            desde aquí no se pueden abrir los sitios del Estado. Se guarda en
//            docs/instagram/<slug>/recursos/<slug>-real-pc.webp.
//   después: nuestro concepto, sacado del sitio con el mismo encuadre de PC.
// Uso: npm run build && npm run capturas
// Guarda src/assets/capturas/<slug>-antes.webp y <slug>-despues.webp.
// Necesita Python con Pillow para el webp.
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

// Encuadre de PC, igual para el antes y el después. Salida: 1040 x 580.
const VISTA = { width: 1440, height: 803 };
const SALIDA = [1040, 580];

// Recorta al mismo formato, achica y guarda en webp.
const webp = (entrada, salida) => {
  const py = `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB")
w, h = im.size; W, H = int(sys.argv[3]), int(sys.argv[4])
if w / h > W / H: nw = round(h * W / H); im = im.crop((0, 0, nw, h))
else: nh = round(w * H / W); im = im.crop((0, 0, w, nh))
im.resize((W, H), Image.LANCZOS).save(sys.argv[2], "WEBP", quality=76, method=6)`;
  const r = spawnSync('python3', ['-c', py, entrada, salida, ...SALIDA.map(String)], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('No se pudo convertir a webp (¿falta Pillow?)');
  console.log(`ok  ${path.relative(raiz, salida)}  ${(fs.statSync(salida).size / 1024).toFixed(1)} KB`);
};

const servidor = crearServidor().listen(0);
await new Promise((r) => servidor.once('listening', r));
const base = `http://localhost:${servidor.address().port}`;
const dir = path.join(raiz, 'src/assets/capturas');
fs.mkdirSync(dir, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'capturas-'));

const navegador = await chromium.launch();
try {
  for (const slug of publicados) {
    const antes = path.join(raiz, `docs/instagram/${slug}/recursos/${slug}-real-pc.webp`);
    if (fs.existsSync(antes)) webp(antes, path.join(dir, `${slug}-antes.webp`));
    else console.log(`ojo ${slug}: falta la captura del sitio real (${path.relative(raiz, antes)})`);

    const contexto = await navegador.newContext({ viewport: VISTA, deviceScaleFactor: 1.2, colorScheme: 'light', reducedMotion: 'reduce' });
    const pagina = await contexto.newPage();
    await pagina.goto(`${base}/${slug}`, { waitUntil: 'networkidle' });
    const png = path.join(tmp, `${slug}.png`);
    await pagina.screenshot({ path: png });
    await contexto.close();
    webp(png, path.join(dir, `${slug}-despues.webp`));
  }
} finally {
  await navegador.close();
  servidor.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
