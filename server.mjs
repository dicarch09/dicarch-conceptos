// Servidor de producción de conceptos.dicarch.com (Railway). Sin dependencias.
// Sirve dist/ (salida estática de Astro) con:
//   - compresión Brotli/gzip y caché por tipo de archivo (como server.mjs de Binker);
//   - "X-Robots-Tag: noindex" en toda página que no sea la portada (regla 5);
//   - encabezados de seguridad, incluido "form-action 'none'": ningún formulario
//     puede enviar datos a ninguna parte (regla 2);
//   - 404 propia y solo GET/HEAD: el sitio no recibe nada.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL(process.env.DIST_DIR || './dist', import.meta.url));
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};
// Formatos de texto. woff2 e imágenes ya vienen comprimidos.
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml', '.webmanifest']);

// Solo la portada se indexa. Todo lo demás en HTML lleva noindex.
const INDEXABLES = new Set(['/', '/index.html']);

// Huellas (sha256) de los <script> escritos dentro del HTML de dist/. La
// política de seguridad permite exactamente esos y ningún otro script en línea.
function huellasDeScripts(dir) {
  const huellas = new Set();
  const recorrer = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) recorrer(p);
      else if (e.name.endsWith('.html')) {
        const html = fs.readFileSync(p, 'utf8');
        for (const [, atributos, cuerpo] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
          if (/\bsrc=/.test(atributos) || !cuerpo.trim()) continue;
          huellas.add(`'sha256-${crypto.createHash('sha256').update(cuerpo).digest('base64')}'`);
        }
      }
    }
  };
  if (fs.existsSync(dir)) recorrer(dir);
  return [...huellas];
}

const SECURITY_HEADERS = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "img-src 'self' data:",
    // Astro deja el CSS dentro del HTML.
    "style-src 'self' 'unsafe-inline'",
    ["script-src 'self'", ...huellasDeScripts(DIST)].join(' '),
    "font-src 'self'",
    "connect-src 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "object-src 'none'",
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

const compCache = new Map();

function resolver(pathname) {
  let limpio;
  try {
    limpio = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (limpio.includes('\0')) return null;
  const destino = path.normalize(path.join(DIST, limpio));
  // Nada fuera de dist/.
  if (destino !== DIST && !destino.startsWith(DIST + path.sep)) return null;
  return destino;
}

function negociar(accept = '') {
  if (/\bbr\b/.test(accept)) return 'br';
  if (/\bgzip\b/.test(accept)) return 'gzip';
  return null;
}

function comprimir(buf, enc) {
  return enc === 'br'
    ? zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } })
    : zlib.gzipSync(buf, { level: 9 });
}

async function buscarArchivo(pathname) {
  const destino = resolver(pathname);
  if (!destino) return null;
  // /fonasa -> dist/fonasa/index.html ; /x.css -> dist/x.css
  for (const candidato of [destino, path.join(destino, 'index.html')]) {
    const stat = await fs.promises.stat(candidato).catch(() => null);
    if (stat?.isFile()) return { archivo: candidato, stat };
  }
  return null;
}

async function enviar(req, res, { archivo, stat }, status, pathname) {
  const ext = path.extname(archivo).toLowerCase();
  const esHTML = ext === '.html';
  const inmutable = pathname.startsWith('/_astro/');

  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
  res.statusCode = status;
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader(
    'Cache-Control',
    esHTML ? 'public, max-age=0, must-revalidate'
      : inmutable ? 'public, max-age=31536000, immutable'
      : ext === '.woff2' ? 'public, max-age=2592000'
      : 'public, max-age=3600',
  );
  if (esHTML && (status !== 200 || !INDEXABLES.has(pathname))) {
    res.setHeader('X-Robots-Tag', 'noindex');
  }

  const enc = COMPRESSIBLE.has(ext) ? negociar(req.headers['accept-encoding']) : null;
  let cuerpo;
  if (enc) {
    const clave = `${archivo}:${enc}:${stat.mtimeMs}`;
    cuerpo = compCache.get(clave);
    if (!cuerpo) {
      cuerpo = comprimir(await fs.promises.readFile(archivo), enc);
      compCache.set(clave, cuerpo);
    }
    res.setHeader('Content-Encoding', enc);
  } else {
    cuerpo = await fs.promises.readFile(archivo);
  }
  res.setHeader('Content-Length', cuerpo.length);
  res.end(req.method === 'HEAD' ? undefined : cuerpo);
}

export function crearServidor() {
  return http.createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Este sitio no recibe datos.');
        return;
      }
      // Se antepone el origen: así "//algo" se lee como ruta y no como dominio.
      const { pathname } = new URL('http://x' + req.url);

      // /fonasa/ -> /fonasa (una sola dirección por página). Se quitan también
      // las barras iniciales repetidas: "//otro-sitio.com/" no debe llevar a
      // otro sitio.
      if (pathname.length > 1 && pathname.endsWith('/')) {
        const sinBarra = '/' + pathname.replace(/^\/+|\/+$/g, '');
        const i = req.url.indexOf('?');
        res.writeHead(301, { Location: sinBarra + (i === -1 ? '' : req.url.slice(i)) });
        res.end();
        return;
      }

      const encontrado = await buscarArchivo(pathname);
      if (encontrado) return await enviar(req, res, encontrado, 200, pathname);

      const pagina404 = await buscarArchivo('/404.html');
      if (pagina404) return await enviar(req, res, pagina404, 404, pathname);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' });
      res.end('No encontrado');
    } catch (err) {
      console.error('[servidor] error', err);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Error interno');
    }
  });
}

// Solo escucha si se ejecuta directo (los tests lo importan).
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  crearServidor().listen(PORT, HOST, () => {
    console.log(`Dicarch Conceptos en http://${HOST}:${PORT}`);
  });
}
