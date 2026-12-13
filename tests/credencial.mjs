// Recorre la credencial y el tótem (fase 4) como lo haría una persona:
// - llega directo a "Comprar bono" sin haber entrado: la mesa pide la llave,
//   la entrega (tocando y, en otra vuelta, arrastrando), pasa por el aviso de
//   ClaveÚnica, se arma la credencial y sigue en la ventanilla que pidió;
// - la puerta del hall pasa a "Ir a su sala" y lleva directo a su sala;
// - la billetera: tres credenciales, el resumen del año, el tramo A (que
//   cambia "Comprar bono") y una credencial de atrás que abre su sala;
// - en una oficina, la llave se entrega hacia abajo;
// - la puerta con llave (/fonasa/entrar);
// - el tótem: número, ventanillas de varias salas y que lo recuerde al volver.
// Sin JavaScript, una sala muestra su ventanilla y no la llave. Revisa el
// foco, que no haya errores y axe-core (WCAG 2.2 AA) en cada momento, en
// claro y oscuro. Con "reducir movimiento", el mismo recorrido sin esperas.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { lanzar, rutas, servidor, VISTAS } from './comun.mjs';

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
  if (!r) throw new Error(`No existe la página ${fin}`);
  return r;
};
const COMPRAR = url('/sala/beneficiario/bonos/comprar');
const CERT = url('/sala/beneficiario/certificados/afiliacion');
const TOTEM = url('/fonasa/atencion/totem');
const EMPLEADOR = url('/fonasa/sala/empleador');

const foco = (p) =>
  p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(document.activeElement?.textContent?.trim().slice(0, 40) ?? '')))));
const visible = (p, sel) => p.isVisible(sel).catch(() => false);

async function arrastrarHacia(p, sel, dy) {
  const pe = await p.$(sel);
  await pe.scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  const a = await pe.boundingBox();
  const [x, y] = [a.x + a.width / 2, a.y + a.height / 2];
  await p.mouse.move(x, y);
  await p.mouse.down();
  for (let i = 1; i <= 8; i++) await p.mouse.move(x, y + (dy * i) / 8);
  await p.mouse.up();
}

async function recorrido(nombre, opciones, { axe = false, arrastrar = false } = {}) {
  const ctx = await nav.newContext({ ...VISTAS.cel, bypassCSP: axe, ...opciones });
  const p = await ctx.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  const donde = (s) => `[${nombre}] ${s}`;
  const accesible = async (momento) => {
    if (!axe) return;
    await p.waitForTimeout(950);
    await p.evaluate(() => scrollTo(0, 0));
    if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
    const r = await p.evaluate((t) => window.axe.run(document, { runOnly: { type: 'tag', values: t } }), ETIQUETAS);
    for (const x of r.violations) {
      const nodos = x.nodes.slice(0, 3).map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '')).join(' · ');
      revisar(false, donde(`${momento}: ${x.id} (${x.impact}): ${x.help}. En: ${nodos}`));
    }
    pruebas++;
  };
  const ir = (u) => p.goto(base + u, { waitUntil: 'networkidle' });

  /* ---- llega directo a una ventanilla de sala sin haber entrado ---- */
  await ir(TOTEM.replace('/atencion/totem', ''));
  revisar((await p.textContent('.mz-puerta')).includes('Abrir su sala'), donde('el hall no ofrece abrir la sala'));
  revisar((await p.textContent('#cred')).includes('Sin identificar'), donde('la credencial no dice "Sin identificar"'));
  await ir(COMPRAR);
  revisar(await visible(p, '#llave'), donde('sin entrar, la mesa no pide la llave'));
  revisar(!(await visible(p, '#cont')) && !(await visible(p, '#globo')), donde('sin entrar, se ve la ventanilla'));
  revisar((await p.textContent('#globo-c')).startsWith('Antes de comenzar, necesito verificar su identidad'), donde('no pide saber quién es'));
  revisar(await visible(p, '#llave .mz-pestana.arriba[data-a=entrar]'), donde('la llave no se entrega hacia arriba'));
  await accesible('llave');
  if (arrastrar) await arrastrarHacia(p, '#llave .mz-pestana', -160);
  else await p.click('#llave .mz-pestana');
  await p.waitForSelector('#resp-c [data-a=volvio]', { timeout: 4000 }).catch(() => {});
  revisar((await p.textContent('#globo-c')).includes('Su clave se ingresa allá, nunca aquí'), donde('no avisa que la clave se escribe en ClaveÚnica'));
  revisar((await p.textContent('#cont-c')).includes('fuera de este sitio'), donde('no muestra que está fuera del sitio'));
  revisar(!(await p.$('#cont-c input, #cont-c form')), donde('el aviso de ClaveÚnica tiene campos'));
  revisar((await foco(p)).includes('Ya ingresé'), donde('el foco no va a "Ya ingresé"'));
  await accesible('fuera, en ClaveÚnica');
  await p.click('#resp-c [data-a=volvio]');
  revisar(await visible(p, '.mz-formando .mz-carta'), donde('la credencial no se arma frente a la persona'));
  await p.waitForFunction(() => document.documentElement.dataset.ident === '1', null, { timeout: 5000 }).catch(() => {});
  const g = await p.textContent('#globo');
  revisar(g.startsWith('Su credencial ya está lista, arriba a la derecha') && g.includes('¿Qué atención le indicó su médico?'), donde(`al volver: ${g}`));
  revisar(await visible(p, '#papel-bono'), donde('al volver no aparece la ventanilla que pidió'));
  revisar(!(await visible(p, '#llave')), donde('al volver sigue la llave'));
  revisar((await foco(p)).startsWith('Consulta medicina general'), donde('el foco no va a la primera respuesta'));
  revisar((await p.textContent('#cred')).includes('Tramo B'), donde('la credencial no dice el tramo'));
  await accesible('ventanilla, después de entrar');

  /* ---- otra ventanilla de la sala: ya no pide la llave ---- */
  await ir(CERT);
  revisar(!(await visible(p, '#llave')) && (await visible(p, '#resp [data-a=cert]')), donde('otra ventanilla vuelve a pedir la llave'));

  /* ---- la puerta del hall lleva a su sala ---- */
  await ir(TOTEM.replace('/atencion/totem', ''));
  revisar((await p.textContent('.mz-puerta')).includes('Ir a su sala'), donde('la puerta no dice "Ir a su sala"'));
  revisar((await p.getAttribute('.mz-puerta', 'href')) === '/fonasa/sala/beneficiario', donde('la puerta no lleva a su sala'));

  /* ---- billetera ---- */
  await ir(COMPRAR);
  await p.click('#cred');
  await p.waitForSelector('#cred-panel .mz-billetera', { timeout: 3000 }).catch(() => {});
  revisar(await p.evaluate(() => document.querySelector('#cred-panel').matches(':popover-open')), donde('la credencial no abre la billetera'));
  revisar((await p.$$eval('#cred-panel .mz-carta-atras', (l) => l.length)) === 2, donde('la billetera no trae las otras dos credenciales'));
  revisar((await p.textContent('#cred-panel')).includes('Bonos comprados'), donde('la billetera no trae el resumen del año'));
  // axe no siempre mide el contraste sobre fondos translúcidos: el botón va con la tinta del papel.
  revisar(
    await p.$eval('#cred-panel [data-a=tramo]', (b) => getComputedStyle(b).color === getComputedStyle(b.closest('.mz-cred-hoja')).color),
    donde('el botón del tramo no usa la tinta del papel'),
  );
  const [bc, pc] = await Promise.all([p.$eval('#cred', (e) => e.getBoundingClientRect().toJSON()), p.$eval('#cred-panel', (e) => e.getBoundingClientRect().toJSON())]);
  revisar(Math.abs(bc.right - pc.right) < 2 && pc.top >= bc.bottom && pc.top - bc.bottom < 20, donde('la billetera no se abre bajo la credencial'));
  await accesible('billetera');
  await p.click('#cred-panel [data-a=tramo]');
  await p.waitForTimeout(200);
  revisar((await p.textContent('#globo')).startsWith('En el tramo A no necesita bono'), donde('con tramo A, "Comprar bono" no avisa'));
  revisar((await p.textContent('#cred')).includes('Tramo A'), donde('la credencial no pasa a tramo A'));
  revisar((await p.$eval('#pasos', (o) => o.hidden)), donde('con tramo A siguen los pasos del bono'));
  await p.keyboard.press('Escape');
  revisar(!(await p.evaluate(() => document.querySelector('#cred-panel').matches(':popover-open'))), donde('Esc no cierra la billetera'));
  await accesible('tramo A');
  await p.click('#resp [data-a=tramo]');
  await p.waitForTimeout(200);
  revisar((await p.textContent('#globo')).includes('¿Qué atención le indicó su médico?'), donde('volver a tramo B no vuelve al bono'));
  revisar((await p.textContent('#cred')).includes('Tramo B'), donde('la credencial no vuelve a tramo B'));
  // Una credencial de atrás pasa adelante y abre su sala.
  await p.click('#cred');
  await p.waitForSelector('#cred-panel .mz-carta-atras.empleador');
  await Promise.all([p.waitForURL(`**${EMPLEADOR}`, { timeout: 4000 }).catch(() => {}), p.click('#cred-panel .mz-carta-atras.empleador')]);
  revisar(p.url().endsWith(EMPLEADOR), donde('la credencial de empleador no abre su sala'));
  await p.waitForLoadState('networkidle');
  revisar((await p.textContent('#cred')).includes('Empleador'), donde('en la sala de empleadores la credencial no es la de empleador'));
  revisar(!(await visible(p, '#llave')), donde('la sala de empleadores pide la llave otra vez'));
  await accesible('sala de empleadores, con credencial');

  revisar(errores.length === 0, donde(`errores: ${errores.join(' | ')}`));
  await ctx.close();

  /* ---- oficina: la llave va hacia abajo ---- */
  {
    const c2 = await nav.newContext({ ...VISTAS.cel, ...opciones });
    const q = await c2.newPage();
    await q.goto(base + EMPLEADOR, { waitUntil: 'networkidle' });
    revisar(await visible(q, '#llave .mz-pestana.abajo[data-a=entrar]'), donde('en la oficina, la llave no se entrega hacia abajo'));
    revisar((await q.textContent('#globo-c')).startsWith('Para abrir su sala'), donde('la sala no pide la llave para abrirse'));
    await q.click('#llave .mz-pestana');
    await q.click('#resp-c [data-a=volvio]');
    await q.waitForFunction(() => document.documentElement.dataset.ident === '1', null, { timeout: 5000 }).catch(() => {});
    revisar((await q.textContent('#globo')).includes('una de beneficiaria y otra de prestador'), donde('la oficina no nombra las otras credenciales'));
    await c2.close();
  }

  /* ---- la puerta con llave ---- */
  {
    const c3 = await nav.newContext({ ...VISTAS.cel, ...opciones });
    const q = await c3.newPage();
    await q.goto(base + '/fonasa/entrar', { waitUntil: 'networkidle' });
    revisar((await q.textContent('#globo-c')).startsWith('Para abrir su sala'), donde('la puerta no pide la llave'));
    await q.click('#llave .mz-pestana');
    await q.click('#resp-c [data-a=volvio]');
    await q.waitForFunction(() => document.documentElement.dataset.ident === '1', null, { timeout: 5000 }).catch(() => {});
    revisar((await q.$$eval('#resp a.mz-chip', (l) => l.length)) === 3, donde('después de entrar, la puerta no ofrece las tres salas'));
    await c3.close();
  }
}

await recorrido('cel claro', { colorScheme: 'light' }, { axe: true });
await recorrido('cel oscuro', { colorScheme: 'dark' }, { axe: true, arrastrar: true });
await recorrido('reducir movimiento', { reducedMotion: 'reduce' });

/* ---- tótem ---- */
for (const [nombre, opciones, axe] of [
  ['cel claro', { colorScheme: 'light' }, true],
  ['cel oscuro', { colorScheme: 'dark' }, true],
]) {
  const ctx = await nav.newContext({ ...VISTAS.cel, bypassCSP: axe, ...opciones });
  const p = await ctx.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(String(e)));
  const donde = (s) => `[tótem, ${nombre}] ${s}`;
  const accesible = async (momento) => {
    await p.waitForTimeout(950);
    await p.evaluate(() => scrollTo(0, 0));
    if (!(await p.evaluate(() => !!window.axe))) await p.addScriptTag({ content: AXE });
    const r = await p.evaluate((t) => window.axe.run(document, { runOnly: { type: 'tag', values: t } }), ETIQUETAS);
    for (const x of r.violations) revisar(false, donde(`${momento}: ${x.id}: ${x.help}. En: ${x.nodes[0].target.join(' ')}`));
    pruebas++;
  };
  await p.goto(base + TOTEM, { waitUntil: 'networkidle' });
  revisar((await p.textContent('#globo')).startsWith('Por favor, saque su número en el tótem'), donde('no pide sacar número'));
  revisar((await p.$$eval('#cont .mz-op', (l) => l.length)) === 7, donde('el tótem no tiene 7 opciones'));
  await accesible('opciones');
  await p.click('#cont [data-a=numero][data-v="2"]');
  const num = await p.textContent('#ticket-num');
  revisar(/^Su número\s*C-\d{2}$/.test(num.trim()), donde(`número: ${num}`));
  revisar((await p.textContent('#globo')).startsWith('Con ese número lo pueden atender'), donde('no dice dónde lo atienden'));
  const ir = await p.$$eval('#cont .mz-ir', (l) => l.map((a) => a.textContent));
  revisar(ir.some((t) => t.includes('Sala de beneficiarios')) && ir.some((t) => t.includes('Sala de empleadores')), donde('el número no lleva a ventanillas de varias salas'));
  revisar((await foco(p)).startsWith('Pagar cotizaciones'), donde('el foco no va a la primera ventanilla del número'));
  await accesible('número');
  await p.goto(base + TOTEM, { waitUntil: 'networkidle' });
  revisar((await p.textContent('#ticket-num')) === num, donde('al volver no recuerda el número'));
  await p.click('#cont [data-a=otronum]');
  revisar(!(await p.$('#ticket-num')) && (await foco(p)).includes('Comprar o usar un bono'), donde('sacar otro número no vuelve a las opciones'));
  await p.click(`#cont .mz-op >> nth=0`);
  await Promise.all([p.waitForURL(`**${COMPRAR}`), p.click('#cont .mz-ir >> nth=0')]);
  revisar(await visible(p, '#llave'), donde('desde el número, una ventanilla de sala no pide la llave'));
  revisar(errores.length === 0, donde(`errores: ${errores.join(' | ')}`));
  await ctx.close();
}

/* ---- sin JavaScript: la sala muestra su ventanilla ---- */
{
  const ctx = await nav.newContext({ ...VISTAS.cel, javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto(base + COMPRAR, { waitUntil: 'networkidle' });
  revisar(!(await visible(p, '#llave')) && (await visible(p, '#papel-bono')), 'sin JS, la sala no muestra su ventanilla');
  revisar(!(await visible(p, '#cred')), 'sin JS se ve la credencial, que no haría nada');
  await ctx.close();
}

// Respuesta a cada toque (presupuesto: 100 ms), con la CPU 4 veces más lenta.
let peor = 0;
{
  const ctx = await nav.newContext({ ...VISTAS.cel });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__toques = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__toques.push(e.duration))).observe({ type: 'event', durationThreshold: 16 });
  });
  const cdp = await ctx.newCDPSession(p);
  await p.goto(base + COMPRAR, { waitUntil: 'networkidle' });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.click('#llave .mz-pestana');
  await p.waitForSelector('#resp-c [data-a=volvio]');
  await p.click('#resp-c [data-a=volvio]');
  await p.waitForFunction(() => document.documentElement.dataset.ident === '1', null, { timeout: 8000 });
  await p.waitForTimeout(300);
  await p.click('#cred');
  await p.waitForSelector('#cred-panel .mz-billetera');
  await p.click('#cred-panel [data-a=tramo]');
  await p.waitForTimeout(300);
  peor = Math.max(0, ...(await p.evaluate(() => window.__toques)));
  await p.goto(base + TOTEM, { waitUntil: 'networkidle' });
  await p.click('#cont [data-a=numero][data-v="0"]');
  await p.waitForTimeout(300);
  peor = Math.max(peor, ...(await p.evaluate(() => window.__toques)));
  revisar(peor <= 100, `un toque de la credencial o el tótem tardó ${Math.round(peor)} ms en responder`);
  await ctx.close();
}

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} falla(s) en la credencial y el tótem` : `Credencial y tótem: ${pruebas} revisiones sin fallas (toque más lento: ${Math.round(peor)} ms con la CPU 4 veces más lenta)`);
process.exit(fallas ? 1 : 0);
