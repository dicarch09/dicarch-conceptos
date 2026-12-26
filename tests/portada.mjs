// Pruebas de la portada: lo que se ve al cargar, con y sin JavaScript.
//   node tests/portada.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { lanzar, servidor, VISTAS } from './comun.mjs';

const axe = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const { base, cerrar } = await servidor();
const nav = await lanzar();
let fallas = 0;

async function prueba(nombre, fn) {
  try {
    await fn();
    console.log(`ok   ${nombre}`);
  } catch (err) {
    fallas++;
    console.log(`FALLA ${nombre}\n     ${err.message}`);
  }
}

/** Abre la portada y devuelve la página, ya cargada. */
async function abrir(opciones = {}, antes) {
  const ctx = await nav.newContext({ ...VISTAS.pc, ...opciones });
  const p = await ctx.newPage();
  if (antes) await p.addInitScript(antes);
  await p.goto(base + '/', { waitUntil: 'load' });
  return { p, cerrarCtx: () => ctx.close() };
}

// El encabezado, el hero y el aviso de "no oficial" se leen desde el primer
// pintado: sin opacidad baja ni desplazamiento, ni al principio ni después.
// Lo único que puede animarse son los teléfonos, que son decorativos, y en
// 300 ms o menos.
await prueba('el hero y el aviso se leen desde el primer pintado', async () => {
  const { p, cerrarCtx } = await abrir({}, () => {
    // Se mide en DOMContentLoaded, antes del primer pintado.
    window.__estado = () =>
      [...document.querySelectorAll('.tope, .heroe-texto > *')].map((e) => {
        const cs = getComputedStyle(e);
        return { el: e.className || e.tagName, opacidad: cs.opacity, transform: cs.transform, animaciones: e.getAnimations().length };
      });
    addEventListener('DOMContentLoaded', () => (window.__alCargar = window.__estado()));
  });
  const alCargar = await p.evaluate(() => window.__alCargar);
  await p.waitForTimeout(1500);
  const despues = await p.evaluate(() => window.__estado());
  if (alCargar.length < 6) throw new Error(`faltan piezas del hero: ${alCargar.length}`);
  alCargar.forEach((x, i) => {
    // La bajada tiene opacidad .85 por diseño: lo que importa es que ya parta así.
    if (x.opacidad !== despues[i].opacidad || x.transform !== 'none' || x.animaciones)
      throw new Error(`"${x.el}" parte con opacidad ${x.opacidad} (termina en ${despues[i].opacidad}), transform ${x.transform} y ${x.animaciones} animación(es)`);
  });
  const escena = await p.evaluate(() =>
    document.querySelector('.escena').getAnimations().map((a) => {
      const t = a.effect.getComputedTiming();
      return { nombre: a.animationName, fin: t.delay + t.activeDuration };
    }),
  );
  for (const a of escena) if (a.fin > 300) throw new Error(`la escena anima "${a.nombre}" por ${a.fin} ms (máximo 300)`);
  await cerrarCtx();
});

// Las secciones que aparecen al hacer scroll (.revelar) son una mejora: sin
// JavaScript, o si el script no puede vigilar el scroll, todo se ve.
const revelarVisibles = async (p) => {
  const ocultas = await p.evaluate(() =>
    [...document.querySelectorAll('.revelar')].filter((e) => getComputedStyle(e).opacity !== '1').map((e) => e.className),
  );
  if (ocultas.length) throw new Error(`${ocultas.length} sección(es) ocultas: ${ocultas.slice(0, 3).join(' · ')}`);
};

await prueba('sin JavaScript, todas las secciones se ven', async () => {
  const { p, cerrarCtx } = await abrir({ javaScriptEnabled: false });
  await revelarVisibles(p);
  await cerrarCtx();
});

await prueba('sin IntersectionObserver, todas las secciones se ven', async () => {
  const { p, cerrarCtx } = await abrir({}, () => delete window.IntersectionObserver);
  await p.waitForTimeout(1000);
  await revelarVisibles(p);
  await cerrarCtx();
});

await prueba('si el script falla al vigilar el scroll, todas las secciones se ven', async () => {
  const { p, cerrarCtx } = await abrir({}, () => {
    window.IntersectionObserver = class {
      constructor() {
        throw new Error('falla de prueba');
      }
    };
  });
  await p.waitForTimeout(1000);
  await revelarVisibles(p);
  await cerrarCtx();
});

await prueba('al bajar, las secciones aparecen', async () => {
  const { p, cerrarCtx } = await abrir();
  await p.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 300) {
      scrollTo(0, y);
      await new Promise((ok) => setTimeout(ok, 60));
    }
  });
  await p.waitForTimeout(1500);
  await revelarVisibles(p);
  await cerrarCtx();
});

// Con "reducir movimiento" nada se anima ni se desplaza: ni el fondo, ni los
// teléfonos, ni las secciones, ni las cifras, en escritorio ni en celular.
for (const [v, vista] of Object.entries(VISTAS)) {
  await prueba(`con "reducir movimiento" nada se mueve (${v})`, async () => {
    const { p, cerrarCtx } = await abrir({ ...vista, reducedMotion: 'reduce' });
    const revisar = async (momento) => {
      const mov = await p.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.playState === 'running')
          .map((a) => `${a.animationName || a.transitionProperty} en ${a.effect.target?.className || '?'}`),
      );
      if (mov.length) throw new Error(`${momento}: ${mov.length} animación(es): ${mov.slice(0, 3).join(' · ')}`);
    };
    await revisar('al cargar');
    await revelarVisibles(p);
    const cifras = await p.evaluate(() =>
      [...document.querySelectorAll('[data-contar]')].map((e) => {
        const d = +(e.dataset.dec || 0);
        const fin = (+e.dataset.contar).toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d });
        return [fin, e.textContent.trim()];
      }),
    );
    for (const [fin, texto] of cifras) if (texto !== fin) throw new Error(`la cifra ${fin} muestra "${texto}"`);
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(300);
    await revisar('al bajar');
    await cerrarCtx();
  });
}

// Las capturas del antes y el después llevan su huella en el nombre: si
// cambian, cambia la dirección, así que pueden quedar un año en caché.
await prueba('las capturas tienen nombre con huella y caché de un año', async () => {
  const { p, cerrarCtx } = await abrir();
  const srcs = await p.evaluate(() => [...document.querySelectorAll('.ad img')].map((i) => i.getAttribute('src')));
  if (!srcs.length) throw new Error('no hay capturas en la portada');
  for (const src of srcs) {
    if (!/^\/_astro\/[\w-]+\.[\w-]{8}\.webp$/.test(src)) throw new Error(`"${src}" no lleva huella en el nombre`);
    const cc = (await fetch(base + src)).headers.get('cache-control');
    if (cc !== 'public, max-age=31536000, immutable') throw new Error(`"${src}" se guarda con "${cc}"`);
  }
  await cerrarCtx();
});

// La nebulosa del fondo era el pintado más caro del primer cuadro: su capa
// medía 1,4 veces la pantalla por lado. Basta con 1,1 para cubrir la deriva
// (±4,2 % y zoom de 1,08) y el dibujo se ve igual.
await prueba('la capa de la nebulosa mide 1,1 veces la pantalla o menos', async () => {
  const { p, cerrarCtx } = await abrir();
  const r = await p.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('.fondo'), '::before');
    return { ancho: parseFloat(cs.width) / innerWidth, alto: parseFloat(cs.height) / innerHeight };
  });
  if (r.ancho > 1.101 || r.alto > 1.101) throw new Error(`mide ${r.ancho.toFixed(2)} × ${r.alto.toFixed(2)} la pantalla`);
  await cerrarCtx();
});

// Contraste con la animación activa, como lo mide Lighthouse: al cargar
// (sin scroll) y con todas las secciones ya a la vista. Una sección que
// todavía no aparece no debe contar como texto casi invisible.
for (const [v, vista] of Object.entries(VISTAS)) {
  await prueba(`el contraste se cumple al cargar y al bajar (${v})`, async () => {
    // bypassCSP: la política del sitio no deja correr scripts inyectados.
    const { p, cerrarCtx } = await abrir({ ...vista, bypassCSP: true });
    await p.addScriptTag({ content: axe });
    const contraste = () =>
      p.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: ['color-contrast'] });
        return r.violations.flatMap((x) => x.nodes.map((n) => n.target.join(' ')));
      });
    const alCargar = await contraste();
    if (alCargar.length) throw new Error(`al cargar, ${alCargar.length} falla(s): ${alCargar.slice(0, 3).join(' · ')}`);
    await p.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += 300) {
        scrollTo(0, y);
        await new Promise((ok) => setTimeout(ok, 60));
      }
    });
    await p.waitForTimeout(1500);
    const alBajar = await contraste();
    if (alBajar.length) throw new Error(`al bajar, ${alBajar.length} falla(s): ${alBajar.slice(0, 3).join(' · ')}`);
    await cerrarCtx();
  });
}

await nav.close();
await cerrar();
console.log(fallas ? `\n${fallas} prueba(s) de la portada fallaron` : 'Portada: todo bien');
process.exit(fallas ? 1 : 0);
