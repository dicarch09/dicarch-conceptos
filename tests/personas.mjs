// Lo que cambió tras la prueba con personas del 13 de diciembre de 2026 (fase 8):
// - con mouse, la hoja se arrastra tomándola de cualquier parte y su texto no
//   se selecciona; un toque suelto sobre ella no se la lleva;
// - lo que conviene tocar para seguir lleva data-sugerido: la llave de
//   ClaveÚnica, luego "Ya ingresé", y la pestaña del papel;
// - con varias opciones para elegir no se sugiere ninguna.
import { lanzar, servidor } from './comun.mjs';

const { base, cerrar } = await servidor();
const nav = await lanzar();
let fallas = 0;
let pruebas = 0;
const revisar = (ok, msg) => {
  pruebas++;
  if (!ok) {
    fallas++;
    console.log('FALLA', msg);
  }
};

const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const p = await ctx.newPage();
const errores = [];
p.on('pageerror', (e) => errores.push(String(e)));
const sugeridos = () => p.evaluate(() => [...document.querySelectorAll('[data-sugerido]')].map((e) => e.textContent.trim()));

// La llave y "Ya ingresé".
await p.goto(base + '/fonasa/entrar', { waitUntil: 'networkidle' });
await p.waitForTimeout(200);
let s = await sugeridos();
revisar(s.length === 1 && s[0].includes('Toque aquí o arrastre la llave'), `la llave no se sugiere: ${JSON.stringify(s)}`);
await p.click('#llave .mz-pestana');
await p.waitForSelector('[data-a=volvio]');
await p.waitForTimeout(200);
s = await sugeridos();
revisar(s.length === 1 && s[0] === 'Ya ingresé', `"Ya ingresé" no se sugiere: ${JSON.stringify(s)}`);

// Opciones para elegir: ninguna sugerida.
await p.click('[data-a=volvio]');
await p.waitForFunction(() => document.querySelector('#globo')?.textContent?.startsWith('Su credencial ya está lista'), null, { timeout: 6000 });
await p.waitForTimeout(200);
s = await sugeridos();
revisar(s.length === 0, `con tres salas para elegir se sugiere algo: ${JSON.stringify(s)}`);

// El folleto: la pestaña se sugiere y la hoja se toma desde el texto.
await p.goto(base + '/fonasa/coberturas/ges', { waitUntil: 'networkidle' });
await p.waitForTimeout(200);
s = await sugeridos();
revisar(s.length === 1 && s[0].includes('Toque aquí o arrastre a su carpeta'), `la pestaña del folleto no se sugiere: ${JSON.stringify(s)}`);
const pos = await p.evaluate(() => {
  const m = document.querySelector('#cont .mz-movible');
  const t = [...m.querySelectorAll('p')].find((e) => e.getBoundingClientRect().height > 0);
  const r = t.getBoundingClientRect();
  const c = document.querySelector('#carpeta').getBoundingClientRect();
  return { x: r.left + 20, y: r.top + r.height / 2, cx: c.left + c.width / 2, cy: c.top + c.height / 2 };
});
await p.mouse.click(pos.x, pos.y);
await p.waitForTimeout(700);
revisar((await p.evaluate(() => sessionStorage.getItem('mz-carpeta'))) === null, 'un toque suelto sobre la hoja se la lleva a la carpeta');
const bajada = p.waitForEvent('download', { timeout: 6000 }).catch(() => null);
await p.mouse.move(pos.x, pos.y);
await p.mouse.down();
for (let k = 1; k <= 15; k++) await p.mouse.move(pos.x + ((pos.cx - pos.x) * k) / 15, pos.y + ((pos.cy - pos.y) * k) / 15);
revisar((await p.evaluate(() => getSelection().toString())) === '', 'arrastrar desde el texto selecciona texto');
await p.mouse.up();
const d = await bajada;
revisar(!!d && d.suggestedFilename() === 'folleto-ges.pdf', 'arrastrar la hoja desde el texto no la guarda en la carpeta');

revisar(errores.length === 0, `errores en la página: ${errores.join(' | ')}`);
await nav.close();
await cerrar();
console.log(fallas ? `Prueba con personas: ${fallas} de ${pruebas} revisiones fallaron` : `Prueba con personas: ${pruebas} revisiones sin fallas`);
process.exit(fallas ? 1 : 0);
