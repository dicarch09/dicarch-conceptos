// La mesa en escritorio (fase 6), en ventanas de 1280×720, 1440×900 y
// 1920×1080, claro y oscuro:
// - el lugar se arma como en el prototipo: cuarto, muro con placa, cartel,
//   ventanillas y puerta, y la mesa a lo ancho (ventanilla | papel | carpeta);
// - nada se sale del muro ni hacia el lado, y lo de la mesa se ve sin bajar;
// - la luz del lugar llega a cada superficie;
// - el papel se lleva a la carpeta arrastrándolo hacia el lado o tocándolo;
// - la credencial de la mesa abre la billetera sobre ella;
// - con "reducir movimiento", el mouse no mueve nada;
// - axe-core (WCAG 2.2 AA) y respuesta a cada toque ≤ 100 ms con la CPU 4×.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { conCredencial, lanzar, rutas, servidor } from './comun.mjs';

const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const ETIQUETAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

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
const url = (fin) => {
  const r = lista.find((x) => x.endsWith(fin));
  if (!r) throw new Error(`No está la ruta ${fin}`);
  return r;
};
const PAGINAS = ['/fonasa', url('/bonos/comprar'), '/fonasa/sala/empleador', url('/coberturas/ges'), url('/atencion/sucursales')];
const VENTANAS = [
  [1280, 720],
  [1440, 900],
  [1920, 1080],
];

async function bajar(p, accion, donde) {
  const espera = p.waitForEvent('download', { timeout: 5000 }).catch(() => null);
  await accion();
  const d = await espera;
  revisar(!!d, `${donde}: no se descargó el PDF`);
  return d ? d.suggestedFilename() : '';
}

/* ---- forma del lugar en cada ventana ---- */
for (const [w, h] of VENTANAS) {
  for (const esquema of ['light', 'dark']) {
    const axe = w === 1440;
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, colorScheme: esquema, bypassCSP: axe });
    await conCredencial(ctx);
    const p = await ctx.newPage();
    const errores = [];
    p.on('pageerror', (e) => errores.push(String(e)));
    p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    for (const ruta of PAGINAS) {
      const donde = `${ruta} [${w}×${h} ${esquema === 'light' ? 'claro' : 'oscuro'}]`;
      await p.goto(base + ruta, { waitUntil: 'networkidle' });
      await p.waitForTimeout(250);
      const r = await p.evaluate(() => {
        const caja = (s) => document.querySelector(s)?.getBoundingClientRect();
        const muro = caja('.mz-muro');
        const dentro = (b) => !!b && b.width > 0 && b.left >= muro.left - 1 && b.right <= muro.right + 1 && b.bottom <= muro.bottom + 1;
        const ventanillas = [...document.querySelectorAll('.mz-panel.activo .mz-cubiculo')].map((e) => e.getBoundingClientRect());
        const visible = (s) => {
          const b = caja(s);
          return !!b && b.width > 0 && b.top >= 0 && b.bottom <= innerHeight;
        };
        return {
          cuarto: getComputedStyle(document.querySelector('.mz-cuarto')).display !== 'none',
          lateral: document.documentElement.scrollWidth - innerWidth,
          placa: dentro(caja('.mz-placa')),
          cartel: dentro(caja('.mz-dir')),
          puerta: dentro(caja('.mz-vano')),
          // La fila de ventanillas puede correrse con las flechas: basta que se vea su alto entero.
          ventanillas: ventanillas.every((b) => b.bottom <= muro.bottom + 1 && b.top >= muro.top),
          dialogo: visible('.mz-mesa .mz-dialogo:not(.mz-cerradura *) > p') || visible('#dialogo-c'),
          carpeta: visible('#carpeta') || !!document.querySelector('.mz-mesa.cerrada'),
          papelArriba: (caja('#cont')?.top ?? 0) < innerHeight - 120,
          luz: !!document.querySelector('.mz-muro').style.getPropertyValue('--lx') && !!document.querySelector('#mesa').style.getPropertyValue('--mlx'),
          tresColumnas: getComputedStyle(document.querySelector('#mesa')).gridTemplateColumns.split(' ').length === 3,
        };
      });
      revisar(r.cuarto && r.tresColumnas, `${donde}: no se arma la mesa de escritorio`);
      revisar(r.lateral <= 0, `${donde}: se desplaza ${r.lateral}px hacia el lado`);
      revisar(r.placa && r.cartel && r.puerta, `${donde}: placa, cartel o puerta se salen del muro (${JSON.stringify(r)})`);
      revisar(r.ventanillas, `${donde}: las ventanillas se cortan al pie del muro`);
      revisar(r.dialogo && r.carpeta && r.papelArriba, `${donde}: lo de la mesa no se ve sin bajar (${JSON.stringify(r)})`);
      revisar(r.luz, `${donde}: la luz del lugar no llega al muro o a la mesa`);
      if (axe) {
        if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
        const a = await p.evaluate((t) => window.axe.run(document, { runOnly: { type: 'tag', values: t } }), ETIQUETAS);
        for (const x of a.violations) {
          const nodos = x.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '')).join(' · ');
          revisar(false, `${donde}: ${x.id} (${x.impact}): ${x.help}. En: ${nodos}`);
        }
        pruebas++;
      }
    }
    revisar(errores.length === 0, `[${w}×${h}] errores: ${errores.join(' | ')}`);
    await ctx.close();
  }
}

/* ---- usar la mesa: cartel, papel a la carpeta, credencial ---- */
{
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await conCredencial(ctx);
  const p = await ctx.newPage();
  const donde = (s) => `[uso 1440×900] ${s}`;
  await p.goto(base + '/fonasa/sala/beneficiario', { waitUntil: 'networkidle' });
  // El cartel: flechas del teclado en las cuatro direcciones.
  await p.focus('.mz-tab[aria-selected=true]');
  await p.keyboard.press('ArrowDown');
  const segunda = await p.evaluate(() => document.activeElement?.id);
  await p.keyboard.press('ArrowUp');
  const primera = await p.evaluate(() => document.activeElement?.id);
  revisar(segunda !== primera && primera === (await p.$eval('.mz-tab', (e) => e.id)), donde('las flechas arriba y abajo no recorren el cartel'));
  await p.click('.mz-tab.der');
  revisar(await p.$eval('.mz-tab.der', (e) => e.getAttribute('aria-selected') === 'true'), donde('tocar el cartel no elige la categoría'));

  // Arrastrar el papel hacia el lado, hasta la carpeta.
  await p.goto(base + url('/atencion/sucursales'), { waitUntil: 'networkidle' });
  await p.click('#cont .mz-cm[aria-label="Ñuñoa"]');
  await p.waitForTimeout(700);
  const pe = await (await p.$('#cont .mz-pestana[data-a=llevar]')).boundingBox();
  const ca = await (await p.$('#carpeta')).boundingBox();
  const espera = p.waitForEvent('download', { timeout: 5000 }).catch(() => null);
  await p.mouse.move(pe.x + pe.width / 2, pe.y + pe.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(pe.x + pe.width / 2 + ((ca.x + ca.width / 2 - pe.x - pe.width / 2) * i) / 10, pe.y + pe.height / 2 + ((ca.y + ca.height / 2 - pe.y - pe.height / 2) * i) / 10);
  await p.mouse.up();
  const d = await espera;
  revisar(d?.suggestedFilename() === 'sucursales.pdf', donde(`arrastrar a la carpeta no lleva el papel (${d?.suggestedFilename()})`));
  // Y tocando la pestaña: el papel vuela a la carpeta.
  await p.waitForTimeout(600);
  revisar((await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('tocar'))) === 'sucursales.pdf', donde('tocar la pestaña no lleva el papel'));

  // La credencial de la mesa abre la billetera sobre ella.
  await p.click('#cred-mesa');
  await p.waitForSelector('#cred-panel .mz-billetera', { timeout: 3000 }).catch(() => {});
  const [cm, pn] = await Promise.all([p.$eval('#cred-mesa', (e) => e.getBoundingClientRect().toJSON()), p.$eval('#cred-panel', (e) => e.getBoundingClientRect().toJSON())]);
  revisar(pn.height > 50 && pn.bottom <= cm.top + 1 && pn.top >= 0, donde(`la billetera no se abre sobre la credencial (${JSON.stringify({ cm, pn })})`));
  await p.keyboard.press('Escape');

  // El mouse corre apenas el muro y la mesa (justo después de un toque la escena
  // se queda quieta un momento, para que la respuesta llegue primero).
  await p.waitForTimeout(800);
  await p.mouse.move(100, 400);
  await p.mouse.move(1300, 500, { steps: 4 });
  await p.waitForTimeout(100);
  revisar(!!(await p.$eval('.mz-muro', (e) => e.style.translate)), donde('el mouse no da profundidad'));
  await ctx.close();
}

/* ---- reducir movimiento: el mouse no mueve nada ---- */
{
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(base + '/fonasa', { waitUntil: 'networkidle' });
  await p.mouse.move(100, 400);
  await p.mouse.move(1300, 500, { steps: 4 });
  await p.waitForTimeout(100);
  const r = await p.evaluate(() => ({ px: document.querySelector('.mz-muro').style.getPropertyValue('--px'), tr: getComputedStyle(document.querySelector('.mz-muro')).translate }));
  revisar(!r.px && r.tr === 'none', `[reducir movimiento] el muro se mueve con el mouse (${JSON.stringify(r)})`);
  await ctx.close();
}

/* ---- respuesta a cada toque con la CPU 4 veces más lenta ---- */
let peor = 0;
{
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await conCredencial(ctx);
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__toques = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__toques.push([e.name, e.duration]))).observe({ type: 'event', durationThreshold: 16 });
  });
  const cdp = await ctx.newCDPSession(p);
  const medir = async () => {
    await p.waitForTimeout(300);
    const t = await p.evaluate(() => window.__toques);
    peor = Math.max(peor, ...t.map(([, d]) => d), 0);
    return t;
  };
  await p.goto(base + '/fonasa/sala/beneficiario', { waitUntil: 'networkidle' });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => (window.__toques = [])); // solo cuentan los toques, no la carga de la página
  for (const t of await p.$$('.mz-tab')) await t.click();
  await medir();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await p.goto(base + url('/atencion/sucursales'), { waitUntil: 'networkidle' });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => (window.__toques = [])); // solo cuentan los toques, no la carga de la página
  await p.click('#cont .mz-cm[aria-label="Ñuñoa"]');
  await p.waitForTimeout(800);
  await p.click('#cont .mz-pestana[data-a=llevar]');
  await p.waitForTimeout(1500);
  await medir();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await p.goto(base + url('/bonos/comprar'), { waitUntil: 'networkidle' });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => (window.__toques = [])); // solo cuentan los toques, no la carga de la página
  await p.click('#resp .mz-chip');
  await p.waitForTimeout(800);
  const t = await medir();
  revisar(peor <= 100, `un toque en escritorio tardó ${Math.round(peor)} ms en responder: ${JSON.stringify(t)}`);
  await ctx.close();
}

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} falla(s) en escritorio` : `Escritorio: ${pruebas} revisiones sin fallas (toque más lento: ${Math.round(peor)} ms con la CPU 4 veces más lenta)`);
process.exit(fallas ? 1 : 0);
