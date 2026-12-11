// Prueba lo que se mueve en la mesa: pestañas del directorio con teclado,
// flechas de las ventanillas, la carpeta (tocar y arrastrar) con su PDF, y
// cómo queda todo sin JavaScript. Mide además cuánto tarda en responder un
// toque (presupuesto: 100 ms).
import { conCredencial, lanzar, rutas, servidor, VISTAS } from './comun.mjs';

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
const lista = rutas();
// Ventanillas que dejan un papel listo al llegar (el bono y los moldes tienen
// sus propias pruebas: bono.mjs y molde.mjs).
const ventanilla = lista.find((r) => r.endsWith('/sala/beneficiario/mi-fonasa/mis-cargas'));
const oficina = lista.find((r) => r.endsWith('/sala/empleador/deudas/boletin-laboral'));

async function pagina(ruta, opciones = {}) {
  const ctx = await nav.newContext({ ...VISTAS.cel, acceptDownloads: true, ...opciones });
  await conCredencial(ctx);
  const p = await ctx.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(String(e)));
  // Tiempos de respuesta de cada toque o tecla (Event Timing).
  await p.addInitScript(() => {
    window.__toques = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__toques.push(e.duration))).observe({
      type: 'event',
      durationThreshold: 16,
    });
  });
  await p.goto(base + ruta, { waitUntil: 'networkidle' });
  return { ctx, p, errores };
}

// 1. Pestañas del directorio con teclado.
{
  const { ctx, p, errores } = await pagina('/fonasa/sala/beneficiario');
  const sel = () => p.$$eval('.mz-tab', (ts) => ts.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
  const visibles = () => p.$$eval('.mz-panel', (ps) => ps.filter((x) => x.offsetParent).length);
  await p.focus('.mz-tab[aria-selected="true"]');
  await p.keyboard.press('ArrowRight');
  revisar((await sel()) === 1, 'flecha derecha no pasa a la segunda pestaña');
  revisar(await p.evaluate(() => document.activeElement?.id === document.querySelectorAll('.mz-tab')[1].id), 'el foco no sigue a la pestaña');
  await p.keyboard.press('End');
  const n = await p.$$eval('.mz-tab', (ts) => ts.length);
  revisar((await sel()) === n - 1, 'Fin no va a la última pestaña');
  await p.keyboard.press('Home');
  revisar((await sel()) === 0, 'Inicio no va a la primera pestaña');
  await p.keyboard.press('ArrowLeft');
  revisar((await sel()) === n - 1, 'flecha izquierda desde la primera no da la vuelta');
  revisar((await visibles()) === 1, 'se ve más de un panel a la vez');
  await p.click('.mz-tab >> nth=1');
  revisar((await sel()) === 1, 'tocar una pestaña no la elige');
  revisar(errores.length === 0, `errores en las pestañas: ${errores.join(' | ')}`);
  await ctx.close();
}

// 2. Flechas a los lados de las ventanillas, cuando no caben.
{
  const { ctx, p } = await pagina('/fonasa/sala/beneficiario');
  const panel = '.mz-panel.activo';
  const der = `${panel} .mz-flecha.der`;
  if (await p.isVisible(der)) {
    revisar(await p.isDisabled(`${panel} .mz-flecha.izq`), 'la flecha izquierda debería partir apagada');
    const antes = await p.$eval(`${panel} .mz-cubiculos`, (u) => u.scrollLeft);
    await p.click(der);
    await p.waitForTimeout(600);
    const despues = await p.$eval(`${panel} .mz-cubiculos`, (u) => u.scrollLeft);
    revisar(despues > antes, 'la flecha derecha no mueve las ventanillas');
  } else {
    revisar(
      await p.$eval(`${panel} .mz-cubiculos`, (u) => u.scrollWidth <= u.clientWidth + 4),
      'las ventanillas no caben y no hay flechas',
    );
  }
  await ctx.close();
}

// 3. Carpeta: tocar la pestaña del papel arma un PDF de demostración.
async function llevarA(ruta, como) {
  const { ctx, p, errores } = await pagina(ruta);
  const nombre = await p.getAttribute('#cont [data-pdf]', 'data-pdf');
  const bajada = p.waitForEvent('download', { timeout: 5000 }).catch(() => null);
  if (como === 'toque') await p.click('#cont .mz-pestana');
  else {
    // Arrastre hacia la carpeta.
    const pe = await p.$('#cont .mz-pestana');
    await pe.scrollIntoViewIfNeeded();
    const a = await pe.boundingBox();
    const c = await (await p.$('#carpeta')).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    for (let i = 1; i <= 8; i++) {
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + ((c.y + c.height / 2 - a.y - a.height / 2) * i) / 8);
    }
    await p.mouse.up();
  }
  const d = await bajada;
  const donde = `${ruta} [${como}]`;
  revisar(!!d, `${donde}: la carpeta no entregó el PDF`);
  if (d) {
    revisar(d.suggestedFilename() === `${nombre}.pdf`, `${donde}: el PDF se llama ${d.suggestedFilename()}`);
    const chunks = [];
    for await (const c of await d.createReadStream()) chunks.push(c);
    const txt = Buffer.concat(chunks).toString('latin1');
    revisar(txt.startsWith('%PDF-1.4') && txt.trimEnd().endsWith('%%EOF'), `${donde}: el archivo no es un PDF`);
    revisar(txt.includes('DEMOSTRACI\xd3N - NO V\xc1LIDO'), `${donde}: el PDF no dice que es de demostración`);
    revisar(txt.includes('Concepto no oficial de Dicarch'), `${donde}: el PDF no dice que es un concepto no oficial`);
    await p.waitForSelector('#carpeta-cuenta:not([hidden])', { timeout: 2000 }).catch(() => {});
    revisar((await p.textContent('#carpeta-cuenta')) === '1', `${donde}: la carpeta no cuenta el papel`);
    revisar((await p.textContent('#toast')).includes(`${nombre}.pdf`), `${donde}: no avisa lo que guardó`);
  }
  revisar(errores.length === 0, `${donde}: errores: ${errores.join(' | ')}`);
  await ctx.close();
}
await llevarA(ventanilla, 'toque');
await llevarA(ventanilla, 'arrastre');
await llevarA(oficina, 'arrastre'); // en las oficinas la carpeta queda arriba

// 4. Sin JavaScript: se leen todas las categorías y no aparece la carpeta.
{
  const { ctx, p } = await pagina('/fonasa/sala/beneficiario', { javaScriptEnabled: false });
  const r = await p.evaluate(() => ({
    paneles: [...document.querySelectorAll('.mz-panel')].filter((x) => x.offsetParent).length,
    total: document.querySelectorAll('.mz-panel').length,
    carpeta: !!document.querySelector('#carpeta')?.offsetParent,
    tabs: !!document.querySelector('.mz-dir')?.offsetParent,
  }));
  revisar(r.paneles === r.total, 'sin JS no se ven todas las categorías');
  revisar(!r.carpeta, 'sin JS se ve una carpeta que no funciona');
  revisar(!r.tabs, 'sin JS se ven pestañas que no funcionan');
  await ctx.close();
}

// 5. Respuesta a los toques (presupuesto: 100 ms), con la CPU 4 veces más lenta.
let peor = 0;
{
  const { ctx, p } = await pagina('/fonasa/sala/beneficiario');
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const n = await p.$$eval('.mz-tab', (ts) => ts.length);
  for (let i = 0; i < n; i++) await p.click(`.mz-tab >> nth=${i}`);
  await p.click('.mz-tema');
  await p.waitForTimeout(300);
  peor = Math.max(0, ...(await p.evaluate(() => window.__toques)));
  revisar(peor <= 100, `un toque tardó ${Math.round(peor)} ms en responder`);
  await ctx.close();
}

await nav.close();
await cerrar();
console.log(
  fallas
    ? `\n${fallas} falla(s) en la mesa`
    : `Mesa: ${pruebas} revisiones sin fallas (toque más lento: ${Math.round(peor)} ms con la CPU 4 veces más lenta)`,
);
process.exit(fallas ? 1 : 0);
