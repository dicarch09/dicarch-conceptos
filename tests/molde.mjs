// Recorre las ventanillas de molde (fase 3) como lo haría una persona:
// - consulta en el hall (sin nombre), con la comuna en el papel;
// - solicitud con dos preguntas: cambiar una respuesta, entregar con "Sí,
//   todo bien" y llevarse el comprobante con su timbre;
// - pago tocando el lector; talonario pagado arrastrando la tarjeta, que corta
//   el cupón y recuerda la cuota al volver;
// - consulta con timbres de avance y certificado con pregunta;
// - en las oficinas (prestador y empleador), las pestañas al revés;
// - las de flujo propio: certificado de afiliación, de cotizaciones, cargas y
//   afiliarse.
// Revisa lo que dicen desde la ventanilla, el foco, los PDF y que no haya
// errores. Pasa axe-core (WCAG 2.2 AA) en cada momento, en claro y oscuro.
// Con "reducir movimiento", el mismo recorrido sin esperas.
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
const url = (fin) => {
  const r = lista.find((x) => x.endsWith(fin));
  if (!r) throw new Error(`No existe la página ${fin}`);
  return r;
};
const U = {
  sucursales: url('/fonasa/atencion/sucursales'),
  terreno: url('/fonasa/atencion/en-terreno'),
  agendar: url('/fonasa/atencion/agendar-visita'),
  pagar: url('/sala/beneficiario/cotizaciones/pagar'),
  cuotas: url('/sala/beneficiario/deudas-y-prestamos/cuotas-del-prestamo'),
  ges: url('/sala/beneficiario/seguimiento/garantia-ges'),
  honorarios: url('/sala/prestador/certificados/honorarios'),
  convenio: url('/sala/prestador/convenio/libre-eleccion'),
  cuotasEmp: url('/sala/empleador/pagar-y-declarar/cuotas-de-prestamos'),
  certificado: url('/sala/beneficiario/certificados/afiliacion'),
  cotizaciones: url('/sala/beneficiario/certificados/cotizaciones'),
  cargas: url('/sala/beneficiario/mi-fonasa/mis-cargas'),
  afiliarse: url('/sala/beneficiario/mi-fonasa/afiliarse'),
};

const globo = (p) => p.textContent('#globo');
const esperaGlobo = (p, txt, timeout = 4000) =>
  p.waitForFunction((t) => document.querySelector('#globo')?.textContent?.includes(t), txt, { timeout }).catch(() => {});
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

async function arrastrarA(p, desde, hasta) {
  await p.waitForTimeout(800); // que la página termine de acercar lo enfocado
  await p.$eval(hasta, (e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForTimeout(200);
  const a = await (await p.$(desde)).boundingBox();
  const b = await (await p.$(hasta)).boundingBox();
  const [x0, y0, x1, y1] = [a.x + a.width / 2, a.y + a.height / 2, b.x + b.width / 2, b.y + b.height / 2];
  await p.mouse.move(x0, y0);
  await p.mouse.down();
  for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8);
  await p.mouse.up();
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
    await p.waitForTimeout(950); // que termine de llegar el papel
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
  const papel = () => p.textContent('#cont');

  /* ---- consulta en el hall: sin nombre, con la comuna ---- */
  await ir(U.sucursales);
  revisar((await globo(p)).includes('¿Qué comuna le acomoda más?'), donde('sucursales: no pregunta la comuna'));
  revisar(!(await papel()).includes('Ana Rojas'), donde('sucursales: el hall no debería saber quién es'));
  await accesible('sucursales, pregunta');
  // El plano de Santiago: 37 comunas que se levantan con su nombre y se eligen tocándolas.
  revisar((await p.locator('#cont .mz-plano-svg .mz-cm').count()) === 37, donde('sucursales: el plano no trae las 37 comunas'));
  revisar((await p.locator('#resp .mz-lista-com .mz-chip').count()) === 52, donde('sucursales: la lista no trae las 52 comunas'));
  await p.$eval('#cont .mz-plano-svg', (e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForTimeout(150); // al desplazarse, la comuna levantada baja: que pase antes de mover el mouse
  const flo = await p.locator('#cont .mz-cm[aria-label="La Florida"]').boundingBox();
  await p.mouse.move(flo.x + flo.width * 0.45, flo.y + flo.height * 0.4);
  await p.waitForTimeout(250);
  const alza = await p.evaluate(() => ({
    copia: document.querySelectorAll('#cont .mz-cm.alza').length,
    tip: document.querySelector('.mz-plano-tip:not([hidden])')?.textContent ?? '',
    anima: document.getAnimations().some((a) => a.animationName === 'mz-alza'),
  }));
  revisar(alza.copia === 1 && alza.tip.startsWith('La Florida'), donde(`sucursales: la comuna no se levanta con su nombre (${JSON.stringify(alza)})`));
  revisar(!opciones.reducedMotion || !alza.anima, donde('sucursales: la comuna se anima con "reducir movimiento"'));
  await p.mouse.move(2, 2);
  await p.focus('#cont .mz-cm[aria-label="Santiago"]');
  await p.keyboard.press('ArrowRight');
  const vecina = await p.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  revisar(vecina === 'Ñuñoa' || vecina === 'Providencia', donde(`sucursales: la flecha derecha desde Santiago lleva a ${vecina}`));
  await p.click('#cont .mz-cm[aria-label="Ñuñoa"]');
  await esperaGlobo(p, 'Aquí tiene'); // el papel cambia en el cuadro siguiente al toque
  revisar((await globo(p)).startsWith('Esta es la sucursal más cercana'), donde('sucursales: no responde'));
  revisar((await papel()).includes('Sucursal de ejemplo en Ñuñoa'), donde('sucursales: la comuna no llega al papel'));
  revisar((await foco(p)).includes('carpeta'), donde('sucursales: el foco no va a la pestaña'));
  await accesible('sucursales, papel');
  const su = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('sucursales'));
  revisar(su.nombre === 'sucursales.pdf', donde(`el PDF de sucursales se llama ${su.nombre}`));
  // "Cambiar" vuelve al plano (el mismo dibujo); la lista sirve para las comunas fuera de él.
  await p.click('#cont [data-a=gedit]');
  await p.waitForTimeout(150);
  revisar((await p.locator('#cont .mz-plano-svg .mz-cm').count()) === 37, donde('sucursales: "Cambiar" no vuelve al plano'));
  revisar((await p.evaluate(() => document.activeElement?.classList.contains('mz-cm'))) === true, donde('sucursales: al cambiar, el foco no va al plano'));
  await p.click('#resp .mz-lista-com summary');
  await p.click('#resp .mz-chip:text-is("Colina")');
  revisar((await papel()).includes('Sucursal de ejemplo en Colina'), donde('sucursales: la lista no elige la comuna'));
  /* ---- Fonasa en terreno: el mismo plano, con el teclado ---- */
  await ir(U.terreno);
  revisar((await globo(p)).includes('¿En qué comuna vive?'), donde('terreno: no pregunta la comuna'));
  await p.focus('#cont .mz-cm[aria-label="Maipú"]');
  await p.keyboard.press('Enter');
  await esperaGlobo(p, 'Le dejo la próxima visita');
  revisar((await papel()).includes('Plaza de Maipú'), donde('terreno: Enter no elige la comuna del plano'));

  /* ---- solicitud con dos preguntas, en el hall ---- */
  await ir(U.agendar);
  revisar((await globo(p)).includes('¿Para qué trámite desea la hora?'), donde('agendar: no pregunta el trámite'));
  await p.click('#resp [data-a=gres][data-v="para:1"]');
  revisar((await globo(p)) === '¿En qué comuna?', donde(`agendar: segunda pregunta: ${await globo(p)}`));
  revisar((await foco(p)).startsWith('Ñuñoa'), donde('agendar: el foco no va a la respuesta siguiente'));
  await p.click('#resp [data-a=gres][data-v="comuna:3"]');
  revisar((await globo(p)).includes('revise sus datos'), donde('agendar: no pide revisar'));
  revisar(await p.isVisible('#cont .mz-pestana.arriba[data-a=entregar]'), donde('agendar: la pestaña de entregar no va hacia la ventanilla'));
  await accesible('agendar, borrador');
  // Cambiar una respuesta tocándola en el papel.
  await p.click('#cont [data-a=gedit][data-v=para]');
  revisar((await globo(p)).includes('¿Para qué trámite'), donde('agendar: cambiar no vuelve a preguntar'));
  revisar(!(await p.$('#cont .mz-pestana')), donde('agendar: con una respuesta pendiente no se debería poder entregar'));
  await p.click('#resp [data-a=gres][data-v="para:2"]');
  revisar((await papel()).includes('Cotizaciones') && (await papel()).includes('Providencia'), donde('agendar: el papel no tiene las respuestas'));
  await p.click('#resp [data-a=entregar]');
  await esperaGlobo(p, 'su hora quedó tomada');
  revisar((await globo(p)).startsWith('Su hora quedó reservada'), donde(`agendar: ${await globo(p)}`));
  revisar((await p.textContent('#cont .mz-sello')).includes('Recibida'), donde('agendar: no queda recibida'));
  revisar((await p.$$eval('#cont .mz-timbre.hoy', (l) => l.length)) === 1, donde('agendar: no está el timbre de hoy'));
  await accesible('agendar, recibida');
  const folio = await p.$eval('#cont [data-pdf]', (e) => e.dataset.pdf.replace('agendar-visita-', ''));
  revisar(/^S-\d{5}$/.test(folio), donde(`agendar: folio ${folio}`));
  const ag = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('agendar'));
  revisar(ag.nombre === `agendar-visita-${folio}.pdf`, donde(`el comprobante se llama ${ag.nombre}`));
  revisar(ag.txt.includes('Providencia') && ag.txt.includes(folio), donde('el comprobante no trae sus datos'));

  /* ---- pago tocando el lector ---- */
  await ir(U.pagar);
  revisar((await papel()).includes('Ana Rojas Soto'), donde('pagar: el papel no trae el nombre'));
  await p.click('#resp [data-a=gres][data-v="mes:0"]');
  revisar((await globo(p)).includes('acerque su tarjeta'), donde('pagar: no pide la tarjeta'));
  await foco(p);
  revisar(await p.evaluate(() => document.activeElement?.id === 'lector'), donde('pagar: el foco no va al lector'));
  revisar((await p.textContent('#lector')).includes('$42.000'), donde('pagar: el lector no muestra el monto'));
  await accesible('pagar, lector');
  await p.click('#lector');
  await esperaGlobo(p, 'quedó pagado');
  revisar((await globo(p)).startsWith('El pago quedó registrado. Puede guardar'), donde(`pagar: ${await globo(p)}`));
  await accesible('pagar, comprobante');
  const pg = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('pagar'));
  revisar(/^pagar-P-\d{5}\.pdf$/.test(pg.nombre), donde(`el comprobante de pago se llama ${pg.nombre}`));
  revisar(pg.txt.includes('42.000') && pg.txt.includes('El mes pasado'), donde('el comprobante de pago no trae sus datos'));

  /* ---- talonario: arrastrar la tarjeta corta el cupón ---- */
  await ir(U.cuotas);
  revisar((await globo(p)).includes('Corresponde pagar la cuota 3'), donde(`cuotas: ${await globo(p)}`));
  revisar((await p.$$eval('#cont .mz-cup.pagada', (l) => l.length)) === 2, donde('cuotas: no hay 2 pagadas'));
  await accesible('cuotas, talonario');
  await arrastrarA(p, '#tarjeta', '#lector');
  await esperaGlobo(p, 'cupón cortado');
  revisar((await globo(p)).startsWith('El pago quedó registrado. Aquí tiene el cupón'), donde(`cuotas: ${await globo(p)}`));
  revisar((await p.$$eval('#cont .mz-cup.pagada', (l) => l.length)) === 3, donde('cuotas: no quedan 3 pagadas'));
  revisar((await papel()).includes('cuota 3 de 12'), donde('cuotas: el cupón no dice qué cuota es'));
  await accesible('cuotas, cupón');
  await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('cupón'));
  await ir(U.cuotas);
  revisar((await globo(p)).includes('Corresponde pagar la cuota 4'), donde('cuotas: al volver no recuerda la cuota pagada'));

  /* ---- consulta con timbres ---- */
  await ir(U.ges);
  revisar((await globo(p)).startsWith('Su garantía está dentro del plazo'), donde('GES: no responde'));
  revisar(
    (await p.$$eval('#cont .mz-timbre', (l) => l.map((t) => t.className.replace('mz-timbre', '').trim()).join(','))) === 'hecho,hoy,',
    donde('GES: los timbres no van en el paso 2'),
  );
  await accesible('GES, timbres');

  /* ---- oficinas: pestañas al revés ---- */
  await ir(U.honorarios);
  await p.click('#resp [data-a=gres][data-v="anio:0"]');
  revisar((await papel()).includes('Consulta Plaza Quillay SpA'), donde('honorarios: el papel no trae al prestador'));
  revisar(await p.isVisible('#cont .mz-pestana.arriba[data-a=llevar]'), donde('honorarios: en la oficina, llevar no va hacia arriba'));
  await accesible('honorarios');
  const ho = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('honorarios'));
  revisar(ho.nombre === 'honorarios.pdf', donde(`el certificado de honorarios se llama ${ho.nombre}`));

  await ir(U.convenio);
  await p.click('#resp [data-a=gres][data-v="que:0"]');
  await p.click('#resp [data-a=gres][data-v="como:1"]');
  revisar(await p.isVisible('#cont .mz-pestana.abajo[data-a=entregar]'), donde('convenio: en la oficina, entregar no va hacia abajo'));
  await p.click('#cont .mz-pestana[data-a=entregar]');
  await esperaGlobo(p, 'Recibido');
  revisar((await p.textContent('#cont .mz-sello')).includes('Recibida'), donde('convenio: no queda recibida'));
  await accesible('convenio, recibida');

  await ir(U.cuotasEmp);
  revisar((await globo(p)).includes('Corresponde pagar la cuota 6'), donde(`cuotas del empleador: ${await globo(p)}`));
  revisar((await papel()).includes('5 de 12'), donde('cuotas del empleador: no hay 5 pagadas'));

  /* ---- flujos propios ---- */
  await ir(U.certificado);
  revisar((await globo(p)) === '¿Para quién es el certificado?', donde('certificado: no pregunta para quién'));
  await accesible('certificado, pregunta');
  await p.click('#resp [data-a=cert][data-v=tomas]');
  revisar((await globo(p)).startsWith('Aquí tiene su certificado. Está vigente'), donde('certificado: no responde'));
  revisar((await papel()).includes('Tomás Rojas Pérez') && (await papel()).includes('C-71096'), donde('certificado: no es el de Tomás'));
  await accesible('certificado de Tomás');
  const ce = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('certificado'));
  revisar(ce.nombre === 'certificado-tomas.pdf', donde(`el certificado se llama ${ce.nombre}`));
  await p.click('#cont [data-a=otrocert]');
  revisar((await foco(p)).startsWith('Para mí'), donde('certificado: pedirlo para otra persona no vuelve a preguntar'));

  await ir(U.cotizaciones);
  await p.click('#resp [data-a=cot][data-v="12"]');
  revisar((await p.$$eval('#cont tbody tr', (l) => l.length)) === 12, donde('cotizaciones: no son 12 meses'));
  revisar((await globo(p)).includes('las cargas no cotizan'), donde('cotizaciones: no responde'));
  await accesible('cotizaciones, 12 meses');
  const co = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('cotizaciones'));
  revisar(co.nombre === 'certificado-cotizaciones-12-meses.pdf', donde(`el de cotizaciones se llama ${co.nombre}`));
  await p.click('#cont [data-a=otrocot]');
  revisar(!!(await p.$('#resp [data-a=cot]')), donde('cotizaciones: cambiar el período no vuelve a preguntar'));

  await ir(U.cargas);
  revisar((await globo(p)).startsWith('Usted tiene una carga inscrita: Tomás'), donde('cargas: no responde'));
  await accesible('cargas');

  await ir(U.afiliarse);
  revisar((await globo(p)).startsWith('Según su credencial, usted ya pertenece a Fonasa'), donde('afiliarse: no responde'));
  revisar((await p.$$eval('#cont .mz-triptico section', (l) => l.length)) === 4, donde('afiliarse: el folleto no tiene 4 partes'));
  await accesible('afiliarse');
  const af = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('afiliarse'));
  revisar(af.nombre === 'folleto-afiliarse.pdf', donde(`el folleto se llama ${af.nombre}`));

  revisar(errores.length === 0, donde(`errores: ${errores.join(' | ')}`));
  await ctx.close();
}

await recorrido('cel claro', { colorScheme: 'light' }, { axe: true });
await recorrido('cel oscuro', { colorScheme: 'dark' }, { axe: true });
await recorrido('reducir movimiento', { reducedMotion: 'reduce' });

// Respuesta a cada toque (presupuesto: 100 ms), con la CPU 4 veces más lenta.
let peor = 0;
{
  const ctx = await nav.newContext({ ...VISTAS.cel });
  await conCredencial(ctx);
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__toques = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__toques.push(e.duration))).observe({ type: 'event', durationThreshold: 16 });
  });
  const cdp = await ctx.newCDPSession(p);
  await p.goto(base + U.agendar, { waitUntil: 'networkidle' });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.click('#resp [data-a=gres][data-v="para:0"]');
  await p.click('#resp [data-a=gres][data-v="comuna:0"]');
  await p.click('#resp [data-a=entregar]');
  await p.waitForSelector('#cont .mz-sello.ok', { timeout: 6000 });
  peor = Math.max(0, ...(await p.evaluate(() => window.__toques)));
  await p.goto(base + U.cotizaciones, { waitUntil: 'networkidle' });
  await p.click('#resp [data-a=cot][data-v="24"]');
  await p.click('#cont [data-a=otrocot]');
  await p.waitForTimeout(300);
  peor = Math.max(peor, ...(await p.evaluate(() => window.__toques)));
  revisar(peor <= 100, `un toque de las ventanillas de molde tardó ${Math.round(peor)} ms en responder`);
  await ctx.close();
}

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} falla(s) en los moldes` : `Moldes: ${pruebas} revisiones sin fallas (toque más lento: ${Math.round(peor)} ms con la CPU 4 veces más lenta)`);
process.exit(fallas ? 1 : 0);
