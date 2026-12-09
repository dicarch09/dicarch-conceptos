// @ts-check
import { defineConfig } from 'astro/config';

// Sitio 100 % estático. server.mjs lo sirve en Railway con compresión,
// caché y los encabezados de seguridad y de "noindex".
export default defineConfig({
  output: 'static',
  site: 'https://conceptos.dicarch.com',
  trailingSlash: 'never',
  compressHTML: true,
  build: {
    format: 'directory',
    // CSS dentro del HTML: ninguna petición bloquea la primera vista.
    inlineStylesheets: 'always',
  },
  vite: {
    build: { cssMinify: 'lightningcss' },
  },
});
