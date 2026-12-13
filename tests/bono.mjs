// Recorre las ventanillas del bono como lo haría una persona (fase 2):
// - comprar con hora: prestación, profesional, entregar, revisar montos,
//   volver con el botón atrás, aceptar, pagar arrastrando la tarjeta y
//   llevarse el bono en PDF;
// - comprar cotizando: mazo, filtro por comuna, deslizar, dejar en la mesa,
//   comparar y elegir; corregir desde el paso 2;
// - copia y devolución con la pila, incluido el bono recién comprado (la
//   devolución deja un cheque de demostración, fase 5).
// Revisa lo que dicen desde la ventanilla, la luz de cada paso, el foco y que
// no haya errores. Pasa axe-core (WCAG 2.2 AA) en cada momento de la mesa, en
// claro y oscuro. Con "reducir movimiento", el mismo recorrido sin esperas.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { conCredencial, lanzar, rutas, servidor, VISTAS } from './comun.mjs';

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
const url = (fin) => lista.find((r) => r.startsWith('/fonasa/sala/beneficiario/') && r.endsWith(fin));
const COMPRAR = url('/comprar');
const COPIA = url('/copia');
const DEVOLUCION = url('/devolucion');

const globo = (p) => p.textContent('#globo');
const luz = (p) => p.$eval('#mesa', (m) => m.style.getPropertyValue('--h'));
const pasoActual = (p) => p.$eval('#pasos', (ol) => [...ol.children].findIndex((li) => li.getAttribute('aria-current') === 'step') + 1);
// El foco se mueve en el cuadro siguiente (requestAnimationFrame).
const foco = (p) =>
  p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(document.activeElement?.textContent?.trim().slice(0, 40) ?? '')))));

async function bajar(p, accion, donde) {
  const espera = p.waitForEvent('download', { timeout: 5000 }).catch(() => null);
  await accion();
  const d = await espera;
  revisar(!!d, `${donde}: no se descargó el PDF`);
  if (!d) return { nombre: '', txt: '' };
  const chunks = [];
  for await (const c of await d.createReadStream()) chunks.push(c);
  return { nombre: d.suggestedFilename(), txt: Buffer.concat(chunks).toString('latin1') };
}

async function recorrido(nombre, opciones, { axe = false } = {}) {
  // bypassCSP: la política del sitio no deja correr axe inyectado.
  const ctx = await nav.newContext({ ...VISTAS.cel, acceptDownloads: true, bypassCSP: axe, ...opciones });
  await conCredencial(ctx);
  const p = await ctx.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  const donde = (s) => `[${nombre}] ${s}`;
  const accesible = async (momento) => {
    if (!axe) return;
    await p.waitForTimeout(950); // que termine de llegar el papel (sin animación, el color final)
    // Arriba de todo: si no, axe cuenta como tapado lo que quedó bajo la franja fija.
    await p.evaluate(() => scrollTo(0, 0));
    if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
    const r = await p.evaluate((t) => window.axe.run(document, { runOnly: { type: 'tag', values: t } }), ETIQUETAS);
    for (const x of r.violations) {
      const nodos = x.nodes.slice(0, 3).map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "")).join(" · ");
      revisar(false, donde(`${momento}: ${x.id} (${x.impact}): ${x.help}. En: ${nodos}`));
    }
    pruebas++;
  };

  /* ---- comprar con hora ---- */
  await p.goto(base + COMPRAR, { waitUntil: 'networkidle' });
  revisar((await globo(p)).includes('¿Qué atención le indicó su médico?'), donde('no pregunta qué pidió el médico'));
  revisar((await pasoActual(p)) === 1 && (await luz(p)) === '212', donde('el paso 1 no está encendido en azul'));
  revisar((await p.textContent('#papel-bono')).includes('Bono de atención de salud'), donde('no está el papel del bono'));
  await p.click('#resp [data-a=prest][data-v=mg]');
  revisar((await globo(p)).includes('¿Ya tiene una hora reservada'), donde('no pregunta si tiene hora'));
  revisar((await foco(p)).startsWith('Sí, ya tengo hora'), donde('el foco no va a la respuesta siguiente'));
  await p.click('#resp [data-a=entrada][data-v=hora]');
  revisar((await globo(p)).includes('¿Con qué profesional tiene su hora?'), donde('no pregunta con quién'));
  await p.click('#resp [data-a=prof][data-v="1"]');
  revisar((await globo(p)).includes('entrégueme el bono'), donde('no pide el papel'));
  revisar(await p.isVisible('#cont .mz-pestana[data-a=entregar]'), donde('el papel no tiene pestaña para entregar'));
  await p.click('#resp [data-a=entregar]');
  await p.waitForFunction(() => document.querySelector('#globo')?.textContent?.includes('Fonasa cubre'), null, { timeout: 4000 });
  const g2 = await globo(p);
  revisar(g2.includes('De un total de $14.270, Fonasa cubre $6.830 y a usted le corresponde pagar $7.440.'), donde(`montos del paso 2: ${g2}`));
  revisar((await pasoActual(p)) === 2 && (await luz(p)) === '150', donde('el paso 2 no está encendido en verde'));
  revisar(!!(await p.$('.mz-chancho svg[role=img]')), donde('no está el chanchito'));
  await accesible('paso 2');

  // El botón atrás vuelve al paso 1 y no pierde lo contestado.
  await p.goBack();
  await p.waitForFunction(() => document.querySelector('#globo')?.textContent?.includes('entrégueme el bono'), null, { timeout: 3000 }).catch(() => {});
  revisar((await pasoActual(p)) === 1, donde('atrás no vuelve al paso 1'));
  revisar(p.url().endsWith(COMPRAR), donde('atrás salió de la ventanilla'));
  await p.click('#cont .mz-pestana[data-a=entregar]');
  await p.waitForSelector('[data-a=aceptar]', { timeout: 4000 });
  await p.click('[data-a=aceptar]');
  revisar((await pasoActual(p)) === 3 && (await luz(p)) === '42', donde('el paso 3 no está encendido en amarillo'));
  revisar((await globo(p)).includes('acerque su tarjeta'), donde('no pide la tarjeta'));
  await foco(p);
  revisar(await p.evaluate(() => document.activeElement?.id === 'lector'), donde('el foco no va al lector'));
  revisar((await p.textContent('#lector')).includes('$7.440'), donde('el lector no muestra lo que usted paga'));
  await accesible('paso 3');

  // Pagar arrastrando la tarjeta al lector. Primero se deja quieto el lector a
  // la vista (sin desplazamiento suave), para medir donde de verdad está.
  await p.waitForTimeout(800);
  await p.$eval('#lector', (e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForTimeout(200);
  const t = await (await p.$('#tarjeta')).boundingBox();
  const l = await (await p.$('#lector')).boundingBox();
  await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 8; i++) await p.mouse.move(t.x + t.width / 2 + ((l.x + l.width / 2 - t.x - t.width / 2) * i) / 8, t.y + t.height / 2 + ((l.y + l.height / 2 - t.y - t.height / 2) * i) / 8);
  await p.mouse.up();
  await p.waitForSelector('#cont .mz-bono', { timeout: 4000 }).catch(() => {});
  revisar((await globo(p)).startsWith('Aquí tiene su bono, con 30 días de vigencia'), donde('no entrega el bono'));
  revisar(await p.$$eval('#pasos li.hecho', (l) => l.length === 3), donde('los tres pasos no quedan listos'));
  await accesible('bono pagado');
  const folio = (await p.getAttribute('#cont .mz-bono', 'data-pdf')).replace('bono-', '');
  const bono = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('bono'));
  revisar(bono.nombre === `bono-${folio}.pdf`, donde(`el PDF del bono se llama ${bono.nombre}`));
  revisar(bono.txt.includes('Consulta medicina general') && bono.txt.includes('7.440') && bono.txt.includes('DEMOSTRACI\xd3N'), donde('el PDF del bono no trae sus datos'));
  // Volver a la página no repite el cobro: la mesa queda lista para otro bono.
  await p.goto(base + COMPRAR, { waitUntil: 'networkidle' });
  revisar((await pasoActual(p)) === 1, donde('al volver, la mesa no queda lista para otro bono'));

  /* ---- copia: el bono recién comprado está en la pila ---- */
  await p.goto(base + COPIA, { waitUntil: 'networkidle' });
  revisar(await p.isVisible(`#cont [data-a=copiar][data-v="${folio}"]`), donde('el bono comprado no está en la pila'));
  await p.click(`#cont [data-a=copiar][data-v="${folio}"]`);
  revisar((await globo(p)).startsWith('Aquí tiene la copia. Le quedan 30 días para usarlo.'), donde(`copia: ${await globo(p)}`));
  await accesible('copia');
  // Las hojas de la pila van rotadas y axe no siempre mide su contraste: tinta del papel.
  revisar(
    await p.evaluate(() => getComputedStyle(document.querySelector('.mz-hoja')).color === getComputedStyle(document.querySelector('.mz-papel h2')).color),
    donde('las hojas de la pila no usan la tinta del papel'),
  );
  const cp = await bajar(p, () => p.click('#cont .mz-pestana'), donde('copia'));
  revisar(cp.nombre === `bono-${folio}-copia.pdf`, donde(`la copia se llama ${cp.nombre}`));

  /* ---- devolución ---- */
  await p.goto(base + DEVOLUCION, { waitUntil: 'networkidle' });
  await p.click(`#cont [data-a=devolver][data-v="${folio}"]`);
  revisar((await globo(p)).includes('¿Está todo correcto en la solicitud?'), donde('no pide revisar la solicitud'));
  await accesible('devolución, borrador');
  await p.click('#resp [data-a=entregar]');
  await p.waitForFunction(() => document.querySelector('#globo')?.textContent?.startsWith('Recibido'), null, { timeout: 4000 }).catch(() => {});
  revisar((await p.textContent('#cont .mz-sello')).includes('Recibida'), donde('la solicitud no queda recibida'));
  // Fase 5: el lector dice cuánto vuelve y cae un cheque de demostración.
  revisar((await p.textContent('#lector [role=status]')).includes('Le devolvemos'), donde('el lector no dice lo que se devuelve'));
  revisar(await p.isVisible('#cont .mz-cheque'), donde('no cae el cheque'));
  revisar((await p.$$('#cont .mz-pestana')).length === 1, donde('la solicitud recibida no debería llevarse: se lleva el cheque'));
  await accesible('devolución, recibida');
  const dv = await bajar(p, () => p.click('#cont .mz-cheque .mz-pestana'), donde('devolución'));
  revisar(dv.nombre === `cheque-CH-${folio.replace(/\D/g, '')}.pdf`, donde(`el cheque se llama ${dv.nombre}`));
  await p.goto(base + DEVOLUCION, { waitUntil: 'networkidle' });
  revisar(await p.isDisabled(`#cont [data-a=devolver][data-v="${folio}"]`), donde('un bono devuelto se puede devolver otra vez'));

  /* ---- comprar cotizando ---- */
  await p.goto(base + COMPRAR, { waitUntil: 'networkidle' });
  await p.click('#resp [data-a=prest][data-v=mg]');
  await p.click('#resp [data-a=entrada][data-v=cotizar]');
  revisar((await globo(p)).includes('Aquí tiene las tarjetas'), donde('no pasa las tarjetas'));
  const cuenta = () => p.textContent('#prof-cuenta');
  revisar((await cuenta()).startsWith('Tarjeta 1 de 3'), donde('el mazo no tiene 3 tarjetas'));
  // Deslizar la tarjeta de arriba la pasa.
  await p.waitForTimeout(800);
  const top = await (await p.$('#prof-top')).boundingBox();
  await p.mouse.move(top.x + top.width / 2, top.y + top.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 6; i++) await p.mouse.move(top.x + top.width / 2 - i * 25, top.y + top.height / 2);
  await p.mouse.up();
  revisar((await cuenta()).startsWith('Tarjeta 2 de 3'), donde('deslizar no pasa la tarjeta'));
  await p.click('#cont [data-a=dejar]');
  await p.click('#cont [data-a=dejar]');
  revisar(await p.$$eval('.mz-comparar li', (l) => l.length === 2), donde('no quedan dos tarjetas en la mesa'));
  revisar((await p.textContent('.mz-comparar')).includes('La más barata'), donde('no marca la más barata'));
  await accesible('mazo y mesa para comparar');
  await p.click('#cont .mz-filtro [data-v="Ñuñoa"]');
  revisar((await cuenta()).startsWith('Tarjeta 1 de 1'), donde('el filtro por comuna no filtra'));
  await p.click('#cont .mz-comparar [data-a=prof] >> nth=0');
  revisar((await globo(p)).includes('entrégueme el bono'), donde('elegir desde la mesa no completa el papel'));
  await p.click('#resp [data-a=entregar]');
  await p.waitForSelector('[data-a=corregir]', { timeout: 4000 });
  // Corregir la prestación desde el paso 2 vuelve al paso 1.
  await p.click('[data-a=corregir]');
  await p.click('#resp [data-a=prest][data-v=oft]');
  revisar((await pasoActual(p)) === 1 && (await globo(p)).includes('Aquí tiene las tarjetas'), donde('cambiar la prestación no vuelve a elegir profesional'));

  revisar(errores.length === 0, donde(`errores: ${errores.join(' | ')}`));
  await ctx.close();
}

await recorrido('cel claro', { colorScheme: 'light' }, { axe: true });
await recorrido('cel oscuro', { colorScheme: 'dark' }, { axe: true });
await recorrido('reducir movimiento', { reducedMotion: 'reduce' });

// Respuesta a cada toque del bono (presupuesto: 100 ms), con la CPU 4 veces más lenta.
let peor = 0;
{
  const ctx = await nav.newContext({ ...VISTAS.cel });
  await conCredencial(ctx);
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__toques = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__toques.push(e.duration))).observe({ type: 'event', durationThreshold: 16 });
  });
  await p.goto(base + COMPRAR, { waitUntil: 'networkidle' });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.click('#resp [data-a=prest][data-v=mg]');
  await p.click('#resp [data-a=entrada][data-v=cotizar]');
  await p.click('#cont [data-a=mazo][data-v="1"]');
  await p.click('#cont [data-a=dejar]');
  await p.click('#cont .mz-comparar [data-a=prof]');
  await p.click('#resp [data-a=entregar]');
  await p.waitForSelector('[data-a=aceptar]', { timeout: 6000 });
  await p.click('[data-a=aceptar]');
  await p.waitForTimeout(300);
  peor = Math.max(0, ...(await p.evaluate(() => window.__toques)));
  revisar(peor <= 100, `un toque del bono tardó ${Math.round(peor)} ms en responder`);
  await ctx.close();
}

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} falla(s) en el bono` : `Bono: ${pruebas} revisiones sin fallas (toque más lento: ${Math.round(peor)} ms con la CPU 4 veces más lenta)`);
process.exit(fallas ? 1 : 0);
