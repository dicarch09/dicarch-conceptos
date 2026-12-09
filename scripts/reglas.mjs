// Revisa en dist/ las reglas no negociables de CLAUDE.md que se pueden
// comprobar solas. Las demás (logos, colores, cifras, prensa) se revisan a mano.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));

function paginas(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return paginas(p);
    return e.name.endsWith('.html') ? [p] : [];
  });
}

let fallas = 0;
const falla = (ruta, msg) => {
  fallas++;
  console.log(`FALLA ${ruta}: ${msg}`);
};

for (const archivo of paginas(dist).sort()) {
  const html = fs.readFileSync(archivo, 'utf8');
  const rel = path.relative(dist, archivo);
  const ruta = ('/' + rel.replace(/index\.html$/, '').replace(/\.html$/, '')).replace(/(.)\/$/, '$1');
  const esPortada = rel === 'index.html';
  const es404 = rel === '404.html';
  const esConcepto = !esPortada && !es404;
  const noindex = /<meta name="?robots"? content="?noindex/.test(html);

  // Regla 5: noindex en todo menos la portada.
  if (esPortada && noindex) falla(ruta, 'la portada no debe llevar noindex');
  if (!esPortada && !noindex) falla(ruta, 'falta <meta name="robots" content="noindex">');

  // Regla 2: ningún formulario; campos solo desactivados.
  if (/<form\b/i.test(html)) falla(ruta, 'tiene un <form>: los conceptos no llevan formularios funcionales');
  for (const [campo] of html.matchAll(/<(input|textarea|select)\b[^>]*>/gi)) {
    if (!/\bdisabled\b/i.test(campo)) falla(ruta, `campo sin "disabled": ${campo.slice(0, 80)}`);
  }
  if (/<(input|textarea|select)\b/i.test(html) && !/demostración/i.test(html)) {
    falla(ruta, 'tiene campos pero no dice que son una demostración');
  }

  // Regla 1: franja con el aviso y el enlace al sitio real.
  if (esConcepto) {
    if (!/class="franja"/.test(html)) falla(ruta, 'falta la franja "Concepto no oficial"');
    if (!/Concepto no oficial de Dicarch\. No tiene relación con/.test(html.replace(/<[^>]+>/g, ''))) falla(ruta, 'la franja no tiene el texto obligatorio');
    if (!/class="franja"[\s\S]*?<a [^>]*href="https:\/\//.test(html)) falla(ruta, 'la franja no enlaza al sitio real');
  }
}

console.log(fallas ? `\n${fallas} regla(s) no se cumplen` : 'Reglas comprobables: todas se cumplen');
process.exit(fallas ? 1 : 0);
