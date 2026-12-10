// Prueba server.mjs contra una copia de dist/ con un concepto de ejemplo.
// Uso: npm run build && npm test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(raiz, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('Falta dist/. Corre primero: npm run build');
  process.exit(1);
}

const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'conceptos-test-'));
fs.cpSync(dist, copia, { recursive: true });
fs.mkdirSync(path.join(copia, 'ejemplo'));
fs.writeFileSync(path.join(copia, 'ejemplo', 'index.html'), '<!doctype html><title>x</title>');
process.env.DIST_DIR = copia;

const { crearServidor } = await import('../server.mjs');
const servidor = crearServidor();
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;
const pedir = (ruta, opciones = {}) => fetch(base + ruta, { redirect: 'manual', ...opciones });

let fallas = 0;
async function prueba(nombre, fn) {
  try {
    await fn();
    console.log(`ok   ${nombre}`);
  } catch (err) {
    fallas++;
    console.log(`FALLA ${nombre}\n     ${err.message}`);
  }
}

await prueba('la portada responde 200 y se puede indexar', async () => {
  const r = await pedir('/');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('x-robots-tag'), null);
  assert.match(r.headers.get('content-type'), /text\/html/);
});

await prueba('un concepto lleva X-Robots-Tag: noindex', async () => {
  const r = await pedir('/ejemplo');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('x-robots-tag'), 'noindex');
});

await prueba('una ruta inexistente da 404 con noindex y la página propia', async () => {
  const r = await pedir('/no-existe');
  assert.equal(r.status, 404);
  assert.equal(r.headers.get('x-robots-tag'), 'noindex');
  assert.match(await r.text(), /Esta página no existe/);
});

await prueba('la barra final redirige a la dirección sin barra', async () => {
  const r = await pedir('/ejemplo/?a=1');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), '/ejemplo?a=1');
});

await prueba('"//otro-sitio.com/" no redirige a otro sitio', async () => {
  const r = await pedir('//otro-sitio.com/');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), '/otro-sitio.com');
});

await prueba('no se puede leer fuera de dist/', async () => {
  for (const ruta of ['/..%2fserver.mjs', '/%2e%2e/package.json', '/fonts/..%2f..%2fserver.mjs']) {
    const r = await pedir(ruta);
    assert.equal(r.status, 404, ruta);
  }
});

await prueba('el sitio no recibe datos: POST da 405', async () => {
  const r = await pedir('/', { method: 'POST', body: 'rut=1' });
  assert.equal(r.status, 405);
});

await prueba('encabezados de seguridad, con form-action \'none\'', async () => {
  const r = await pedir('/');
  assert.match(r.headers.get('content-security-policy'), /form-action 'none'/);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
});

await prueba('la política de seguridad permite el script de la portada y nada más', async () => {
  const csp = (await pedir('/')).headers.get('content-security-policy');
  const html = fs.readFileSync(path.join(copia, 'index.html'), 'utf8');
  const crypto = await import('node:crypto');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter(([, a, c]) => !/src=/.test(a) && c.trim());
  for (const [, , cuerpo] of scripts) {
    const huella = crypto.createHash('sha256').update(cuerpo).digest('base64');
    assert.ok(csp.includes(`'sha256-${huella}'`), 'falta la huella de un script en línea');
  }
  assert.doesNotMatch(csp, /unsafe-inline'[^;]*;?\s*$|script-src[^;]*unsafe-inline/);
});

await prueba('comprime con Brotli el HTML', async () => {
  // fetch descomprime solo; se pide sin descomprimir con http crudo.
  const http = await import('node:http');
  const enc = await new Promise((ok, mal) => {
    http.get(base + '/', { headers: { 'accept-encoding': 'br, gzip' } }, (res) => {
      res.resume();
      ok(res.headers['content-encoding']);
    }).on('error', mal);
  });
  assert.equal(enc, 'br');
});

await prueba('las fuentes no se comprimen y se guardan en caché', async () => {
  const r = await pedir('/fonts/satoshi-400.woff2', { headers: { 'accept-encoding': 'br' } });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-encoding'), null);
  assert.match(r.headers.get('cache-control'), /max-age=\d{6,}/);
});

await prueba('robots.txt no bloquea nada', async () => {
  const r = await pedir('/robots.txt');
  assert.equal(r.status, 200);
  assert.doesNotMatch(await r.text(), /^Disallow:\s*\/\S*/m);
});

servidor.close();
fs.rmSync(copia, { recursive: true, force: true });
console.log(fallas ? `\n${fallas} prueba(s) fallaron` : '\nTodas las pruebas pasaron');
process.exit(fallas ? 1 : 0);
