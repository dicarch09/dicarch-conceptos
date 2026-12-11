// Recorre cada página del concepto en celular y escritorio, claro y oscuro,
// con "reducir movimiento", con letra al 200 % y sin JavaScript.
// Revisa: sin errores de consola, un solo h1, franja visible, sin
// desplazamiento lateral y objetivos táctiles de al menos 24 px.
// Todas las vistas en la muestra (comun.mjs); el resto, en celular claro.
import { lanzar, muestra, rutas, servidor, VISTAS } from './comun.mjs';

const { base, cerrar } = await servidor();
const nav = await lanzar();
let fallas = 0;
const falla = (msg) => {
  fallas++;
  console.log('FALLA', msg);
};

async function revisar(ruta, nombre, opciones, { letra200 = false } = {}) {
  const ctx = await nav.newContext(opciones);
  const p = await ctx.newPage();
  const errores = [];
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  p.on('pageerror', (e) => errores.push(String(e)));
  await p.goto(base + ruta, { waitUntil: 'networkidle' });
  if (letra200) await p.addStyleTag({ content: 'html{font-size:200%!important}' });
  await p.waitForTimeout(150);
  const r = await p.evaluate(() => {
    const franja = document.querySelector('.franja');
    const chicos = [...document.querySelectorAll('main a, main button')]
      .filter((e) => e.offsetParent && !e.closest('p, li'))
      .map((e) => [e.textContent.trim().slice(0, 30), e.getBoundingClientRect()])
      .filter(([, b]) => b.width < 24 || b.height < 24)
      .map(([t]) => t);
    return {
      h1: document.querySelectorAll('h1').length,
      lateral: document.documentElement.scrollWidth - innerWidth,
      franja: !!franja && franja.getBoundingClientRect().height > 0,
      chicos,
    };
  });
  const donde = `${ruta} [${nombre}]`;
  if (errores.length) falla(`${donde}: errores de consola: ${errores.join(' | ')}`);
  if (r.h1 !== 1) falla(`${donde}: tiene ${r.h1} h1`);
  if (r.lateral > 0) falla(`${donde}: se desplaza ${r.lateral}px hacia el lado`);
  if (!r.franja) falla(`${donde}: no se ve la franja`);
  if (r.chicos.length) falla(`${donde}: objetivos de menos de 24 px: ${r.chicos.join(', ')}`);
  await ctx.close();
}

const lista = rutas();
const enMuestra = new Set(muestra(lista));
for (const ruta of lista) {
  if (!enMuestra.has(ruta)) {
    await revisar(ruta, 'cel claro', { ...VISTAS.cel, colorScheme: 'light' });
    continue;
  }
  for (const [v, vista] of Object.entries(VISTAS)) {
    for (const esquema of ['light', 'dark']) {
      await revisar(ruta, `${v} ${esquema}`, { ...vista, colorScheme: esquema });
    }
    await revisar(ruta, `${v} reducir movimiento`, { ...vista, reducedMotion: 'reduce' });
    await revisar(ruta, `${v} sin JS`, { ...vista, javaScriptEnabled: false });
  }
  await revisar(ruta, 'cel letra 200 %', VISTAS.cel, { letra200: true });
}

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} falla(s) en el recorrido` : `Recorrido: ${lista.length} páginas sin fallas`);
process.exit(fallas ? 1 : 0);
