// Objetos de la mesa (fase 5), recorridos como lo haría una persona:
// - folletos del hall (GES, Ricarte Soto, Bonos PAD, lista de espera): sin
//   ClaveÚnica, con sus partes, y se llevan en PDF;
// - timbre redondo de demostración al pie de los certificados, también en el PDF;
// - devoluciones de molde (lo pagado de más, Isapre): el lector dice cuánto
//   vuelve y cae un cheque de demostración que se lleva a la carpeta.
// Pasa axe-core (WCAG 2.2 AA) en claro y oscuro. Con "reducir movimiento", el
// cheque aparece sin caer y el lector lo anuncia igual.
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
  if (!r) throw new Error(`No está la ruta ${fin}`);
  return r;
};
const FOLLETOS = [
  ['/coberturas/ges', 'folleto-ges.pdf'],
  ['/coberturas/ricarte-soto', 'folleto-ricarte-soto.pdf'],
  ['/coberturas/bonos-pad', 'folleto-bonos-pad.pdf'],
  ['/coberturas/lista-de-espera', 'folleto-sap.pdf'],
];
const CERT = url('/sala/beneficiario/certificados/afiliacion');
const EXCESO = url('/sala/beneficiario/cotizaciones/pagado-de-mas');
const ISAPRE = url('/sala/beneficiario/cotizaciones/isapre');

const globo = (p) => p.textContent('#globo');
const esperaGlobo = (p, txt, timeout = 4000) =>
  p.waitForFunction((t) => document.querySelector('#globo')?.textContent?.includes(t), txt, { timeout }).catch(() => {});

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
    await p.waitForTimeout(1500); // que termine de caer el cheque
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

  /* ---- folletos del hall ---- */
  for (const [fin, pdf] of FOLLETOS) {
    await ir(url(fin));
    revisar((await globo(p)).includes('no necesita ingresar con ClaveÚnica'), donde(`${fin}: ${await globo(p)}`));
    revisar((await p.$$eval('#cont .mz-triptico section', (l) => l.length)) >= 3, donde(`${fin}: el folleto tiene menos de 3 partes`));
    revisar(!(await p.textContent('#cont')).includes('Fase'), donde(`${fin}: todavía es un papel de muestra`));
    if (fin.endsWith('/ges')) await accesible('folleto GES');
    const f = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde(fin));
    revisar(f.nombre === pdf, donde(`${fin}: el folleto se llama ${f.nombre}`));
    const h3 = await p.textContent('#cont .mz-triptico h3');
    revisar(f.txt.includes(h3.trim().slice(0, 6)), donde(`${fin}: el PDF no trae las partes del folleto`));
  }

  /* ---- timbre redondo del certificado ---- */
  await ir(CERT);
  await p.click('#resp [data-a=cert][data-v=tomas]');
  revisar(await p.isVisible('#cont .mz-timbre-redondo'), donde('certificado: no está el timbre'));
  const etiqueta = await p.getAttribute('#cont .mz-timbre-redondo', 'aria-label');
  revisar(/^Timbre de demostración, \d/.test(etiqueta ?? ''), donde(`certificado: el timbre dice "${etiqueta}"`));
  // El timbre va girado: el papel no se corre por dentro al enfocar la pestaña.
  revisar((await p.$eval('#cont .mz-papel', (e) => e.scrollTop)) === 0, donde('certificado: el papel quedó corrido por dentro'));
  await accesible('certificado con timbre');
  const ce = await bajar(p, () => p.click('#cont .mz-pestana[data-a=llevar]'), donde('certificado'));
  revisar(ce.txt.includes('Timbre: demostraci'), donde('certificado: el PDF no menciona el timbre'));

  /* ---- devolución de lo pagado de más: lector y cheque ---- */
  for (const [u, resp, monto] of [
    [EXCESO, 'modo:0', '12.630'],
    [ISAPRE, 'mes:1', '77.000'],
  ]) {
    await ir(u);
    await p.click(`#resp [data-a=gres][data-v="${resp}"]`);
    await p.click('#resp [data-a=entregar]');
    await esperaGlobo(p, 'Se le devuelven');
    revisar((await globo(p)).includes(`Se le devuelven $${monto}`), donde(`${u}: ${await globo(p)}`));
    const lector = await p.textContent('#lector [role=status]');
    revisar(lector.includes('Le devolvemos') && lector.includes(monto), donde(`${u}: el lector dice "${lector}"`));
    await p.waitForSelector('#cont .mz-cheque', { state: 'visible', timeout: 3000 }).catch(() => {});
    revisar(await p.isVisible('#cont .mz-cheque'), donde(`${u}: no cae el cheque`));
    revisar((await p.$$('#cont [data-pdf]')).length === 1, donde(`${u}: debería llevarse solo el cheque`));
    if (u === EXCESO) await accesible('cheque');
    const pdf = await p.getAttribute('#cont .mz-cheque', 'data-pdf');
    revisar(/^cheque-CH-\d+$/.test(pdf ?? ''), donde(`${u}: el cheque es ${pdf}`));
    const ch = await bajar(p, () => p.click('#cont .mz-cheque .mz-pestana'), donde(`${u}, cheque`));
    revisar(ch.nombre === `${pdf}.pdf`, donde(`${u}: el cheque se llama ${ch.nombre}`));
    revisar(ch.txt.includes(monto), donde(`${u}: el PDF del cheque no trae el monto`));
  }

  // Con "reducir movimiento" el cheque no cae: está quieto desde el principio.
  if (opciones.reducedMotion === 'reduce') {
    const anim = await p.$eval('#cont .mz-cheque', (e) => getComputedStyle(e).animationName);
    revisar(anim === 'none', donde(`el cheque se mueve con "reducir movimiento" (${anim})`));
  }

  revisar(errores.length === 0, donde(`errores: ${errores.join(' | ')}`));
  await ctx.close();
}

await recorrido('cel claro', { colorScheme: 'light' }, { axe: true });
await recorrido('cel oscuro', { colorScheme: 'dark' }, { axe: true });
await recorrido('reducir movimiento', { reducedMotion: 'reduce' });

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} falla(s) en los objetos` : `Objetos: ${pruebas} revisiones sin fallas`);
process.exit(fallas ? 1 : 0);
