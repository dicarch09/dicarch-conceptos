// Mide cada página con Lighthouse: celular simulado y red lenta (la
// configuración móvil por defecto de Lighthouse). Falla si una página se pasa
// del presupuesto de CLAUDE.md. Reporta el JavaScript transferido y sin
// comprimir. Son mediciones locales, para controlar cambios: las cifras que se
// publican salen de PageSpeed Insights, con fecha.
//
//   node tests/lighthouse.mjs            (lugares de Fonasa, ventanillas de muestra, las del bono, un folleto y un certificado)
//   node tests/lighthouse.mjs /fonasa    (una sola)
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { esLugar, rutaChromium, rutas, servidor } from './comun.mjs';

const KB = 1024;
// Bloqueo: umbral "bueno" de Lighthouse. Es una aproximación de laboratorio;
// la respuesta a un toque (≤ 100 ms) se mide en las pruebas de Playwright.
const LIMITE = { js: 100 * KB, total: 500 * KB, cls: 0.1, tbt: 200 };

const pedidas = process.argv.slice(2);
const todas = rutas();
const lista = pedidas.length
  ? pedidas
  : [...todas.filter(esLugar), todas.find((r) => r.startsWith('/fonasa/atencion/')), todas.find((r) => r.startsWith('/fonasa/sala/empleador/')), ...todas.filter((r) => /\/bonos\/(comprar|copia|devolucion)$/.test(r)), todas.find((r) => r.endsWith('/cuotas-del-prestamo')), todas.find((r) => r.endsWith('/atencion/totem')), todas.find((r) => r.endsWith('/coberturas/ges')), todas.find((r) => r.endsWith('/certificados/afiliacion'))].filter(Boolean);
const { base, cerrar } = await servidor();
const chrome = await chromeLauncher.launch({
  chromePath: rutaChromium(),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
});

const kb = (n) => `${(n / KB).toFixed(1)} KB`;
let fallas = 0;
const filas = [];

for (const ruta of lista) {
  const { lhr } = await lighthouse(base + ruta, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance'] });
  const a = lhr.audits;
  const items = a['network-requests'].details.items;
  const js = items.filter((i) => i.resourceType === 'Script');
  const fila = {
    ruta,
    puntaje: Math.round(lhr.categories.performance.score * 100),
    lcp: a['largest-contentful-paint'].numericValue / 1000,
    cls: a['cumulative-layout-shift'].numericValue,
    tbt: a['total-blocking-time'].numericValue,
    jsTransferido: js.reduce((s, i) => s + (i.transferSize || 0), 0),
    jsSinComprimir: js.reduce((s, i) => s + (i.resourceSize || 0), 0),
    total: a['total-byte-weight'].numericValue,
  };
  filas.push(fila);
  const mal = [];
  if (fila.jsTransferido > LIMITE.js) mal.push(`JS ${kb(fila.jsTransferido)} > 100 KB`);
  if (fila.total > LIMITE.total) mal.push(`peso ${kb(fila.total)} > 500 KB`);
  if (fila.cls >= LIMITE.cls) mal.push(`se mueve ${fila.cls.toFixed(3)}`);
  if (fila.tbt > LIMITE.tbt) mal.push(`bloqueo ${Math.round(fila.tbt)} ms > 200 ms`);
  if (mal.length) {
    fallas++;
    console.log(`FALLA ${ruta}: ${mal.join(', ')}`);
  }
}

await chrome.kill();
await cerrar();

console.log('\nruta | puntaje | LCP | CLS | bloqueo | JS transferido | JS sin comprimir | peso total');
for (const f of filas) {
  console.log(`${f.ruta} | ${f.puntaje} | ${f.lcp.toFixed(1)} s | ${f.cls.toFixed(3)} | ${Math.round(f.tbt)} ms | ${kb(f.jsTransferido)} | ${kb(f.jsSinComprimir)} | ${kb(f.total)}`);
}
console.log(`\nLighthouse local, celular simulado y red lenta, ${new Date().toISOString().slice(0, 10)}.`);
console.log('El JS de la tabla es el que viaja en archivos aparte. El que va dentro del HTML lo cuenta `npm run presupuesto`.');
console.log(fallas ? `${fallas} página(s) se pasan del presupuesto` : 'Todas las páginas dentro del presupuesto');
process.exit(fallas ? 1 : 0);
