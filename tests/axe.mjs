// Revisa la accesibilidad (WCAG 2.2 A y AA) de cada página del concepto con
// axe-core, en claro y oscuro: en celular y escritorio las de la muestra
// (comun.mjs) y en celular el resto.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { lanzar, muestra, rutas, servidor, VISTAS } from './comun.mjs';

const require = createRequire(import.meta.url);
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const ETIQUETAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const { base, cerrar } = await servidor();
const nav = await lanzar();
let fallas = 0;
const lista = rutas();
const enMuestra = new Set(muestra(lista));

for (const ruta of lista) {
  const vistas = enMuestra.has(ruta) ? Object.entries(VISTAS) : [['cel', VISTAS.cel]];
  for (const [v, vista] of vistas) {
    for (const esquema of ['light', 'dark']) {
      // bypassCSP: la política del sitio no deja correr scripts inyectados.
      const ctx = await nav.newContext({ ...vista, colorScheme: esquema, reducedMotion: 'reduce', bypassCSP: true });
      const p = await ctx.newPage();
      await p.goto(base + ruta, { waitUntil: 'networkidle' });
      await p.addScriptTag({ content: axe });
      const r = await p.evaluate((t) => window.axe.run(document, { runOnly: { type: 'tag', values: t } }), ETIQUETAS);
      for (const x of r.violations) {
        fallas++;
        const nodos = x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' · ');
        console.log(`FALLA ${ruta} [${v} ${esquema}] ${x.id} (${x.impact}): ${x.help}. En: ${nodos}`);
      }
      await ctx.close();
    }
  }
}

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} problema(s) de accesibilidad` : `Accesibilidad: ${lista.length} páginas sin problemas (axe-core, WCAG 2.2 AA)`);
process.exit(fallas ? 1 : 0);
