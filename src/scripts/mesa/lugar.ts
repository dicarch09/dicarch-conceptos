// Concepto Fonasa, formato mesa: lo que se mueve en cada página.
// - Directorio: pestañas con teclado (flechas, Inicio, Fin) y flechas a los
//   lados cuando las ventanillas no caben.
// - Carpeta: el papel con pestaña se lleva tocando o arrastrando; se arma un
//   PDF en el teléfono. La cuenta vive solo en esta pestaña del navegador.
// - Puertas: al entrar a una sala la escena se acerca; al salir, se aleja.
// - Escritorio (fase 6): la luz del lugar nace en la ranura y alumbra cada
//   superficie; el muro y la mesa se corren apenas con el mouse; el papel se
//   arrastra o vuela hacia la carpeta, que está a la derecha.
// Todo es opcional: sin JavaScript la página se lee entera.

import { leerIdent, type Ident } from './ident';

export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const RM = matchMedia('(prefers-reduced-motion: reduce)');
export const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Escritorio: la mesa a lo ancho (mismo corte que mesa.css). */
export const ANCHO = matchMedia('(min-width: 64rem) and (min-height: 36rem)');

/* ---------- directorio ---------- */

const tabs = $$<HTMLButtonElement>('.mz-tab');

function elegir(tab: HTMLButtonElement, enfocar = false) {
  for (const t of tabs) {
    const si = t === tab;
    t.setAttribute('aria-selected', String(si));
    t.tabIndex = si ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls')!);
    panel?.classList.toggle('activo', si);
    // Las ventanillas de la categoría nueva entran en orden (escritorio).
    panel?.classList.toggle('mz-recien', si && !RM.matches);
  }
  if (enfocar) tab.focus();
  const panel = document.getElementById(tab.getAttribute('aria-controls')!);
  const ul = panel && $<HTMLUListElement>('.mz-cubiculos', panel);
  if (ul) {
    ul.scrollLeft = 0;
    requestAnimationFrame(() => flechas(ul));
  }
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => elegir(tab));
  tab.addEventListener('keydown', (e) => {
    const n = tabs.length;
    const j =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? (i + 1) % n
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? (i - 1 + n) % n
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : -1;
    if (j < 0) return;
    e.preventDefault();
    elegir(tabs[j], true);
  });
});

/** Muestra las flechas solo si las ventanillas no caben, y apaga la del borde. */
function flechas(ul: HTMLElement) {
  const wrap = ul.parentElement!;
  const izq = $<HTMLButtonElement>('.mz-flecha.izq', wrap)!;
  const der = $<HTMLButtonElement>('.mz-flecha.der', wrap)!;
  const sobra = ul.scrollWidth - ul.clientWidth > 4;
  wrap.classList.toggle('mz-con-flechas', sobra);
  izq.hidden = der.hidden = !sobra;
  izq.disabled = ul.scrollLeft <= 2;
  der.disabled = ul.scrollLeft >= ul.scrollWidth - ul.clientWidth - 2;
}

for (const ul of $$('.mz-cubiculos')) {
  const wrap = ul.parentElement!;
  ul.addEventListener('scroll', () => flechas(ul), { passive: true });
  for (const lado of ['izq', 'der'] as const) {
    $(`.mz-flecha.${lado}`, wrap)?.addEventListener('click', () =>
      ul.scrollBy({ left: (lado === 'izq' ? -1 : 1) * Math.max(120, ul.clientWidth * 0.8), behavior: RM.matches ? 'auto' : 'smooth' }),
    );
  }
  // La ventanilla abierta queda al centro de su fila (sin mover la página).
  const actual = $('[aria-current="page"]', ul);
  if (actual) {
    const li = actual.parentElement!;
    ul.scrollLeft = li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2;
  }
  flechas(ul);
}
addEventListener('resize', () => $$('.mz-cubiculos').forEach(flechas));

/* ---------- carpeta y pestañas ---------- */
// Los papeles cambian mientras se usa una ventanilla, así que los toques y
// arrastres se escuchan en la mesa (#mesa) y no en cada pestaña.

const carpeta = $<HTMLButtonElement>('#carpeta');
const cuenta = $('#carpeta-cuenta');
const toast = $('#toast');
const cont = $('#cont');
const mesa = $('#mesa');
const globo = $('#globo');
const enOficina = !!$('.mz-mesa.mz-oficina');
let ocupado = false;

/** Mientras algo se mueve, la mesa no acepta otro toque. */
export const estaOcupado = () => ocupado;
export const ocupar = (si: boolean) => void (ocupado = si);

/** Lo que dicen desde la ventanilla (región aria-live). */
export const decir = (t: string) => void (globo && (globo.textContent = t));

function leerCuenta() {
  try {
    return Number(sessionStorage.getItem('mz-carpeta')) || 0;
  } catch {
    return 0;
  }
}
function pintarCuenta(n: number) {
  if (!cuenta) return;
  cuenta.hidden = n === 0;
  cuenta.textContent = String(n);
  // El nombre del botón es su texto visible; la cuenta se agrega al final.
  const sr = $('#carpeta-sr');
  if (sr) sr.textContent = n ? `. Lleva ${n === 1 ? 'un papel' : `${n} papeles`}` : '';
}

let tToast: ReturnType<typeof setTimeout> | undefined;
export function avisar(texto: string) {
  if (!toast) return;
  toast.textContent = texto;
  toast.classList.add('si');
  clearTimeout(tToast);
  tToast = setTimeout(() => toast.classList.remove('si'), 3500);
}

const papel = () => $<HTMLElement>('#cont [data-pdf]');

/** Pone al día el texto de la carpeta según haya o no un papel para llevar. */
export function refrescarCarpeta() {
  const txt = $('#carpeta-txt');
  if (txt) txt.textContent = papel() ? 'Toque o arrastre el papel hasta aquí para llevarlo en PDF' : 'Aquí se guardan en PDF los papeles que se lleva';
}

/** Lleva el foco a lo primero que se pueda contestar o tocar, sin perderlo nunca. */
export function enfocarSiguiente(sel = '#resp .mz-chip, #cont .mz-pestana, #cont .mz-hoja:not([disabled]), #lector[data-a], #cont [data-a=prof]') {
  requestAnimationFrame(() => {
    // Los selectores se prueban en orden: el primero que exista se lleva el foco.
    let e: HTMLElement | null = null;
    for (const s of sel.split(/\s*,\s*/)) if ((e = $<HTMLElement>(s))) break;
    e ??= $<HTMLElement>('#dialogo');
    e?.focus({ preventScroll: true });
    if (e) {
      const r = e.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) e.scrollIntoView({ block: 'center', behavior: RM.matches ? 'auto' : 'smooth' });
    }
  });
}

async function llevar() {
  const p = papel();
  if (!p || ocupado || !carpeta) return;
  ocupado = true;
  const nombre = p.dataset.pdf!;
  carpeta.classList.add('lista');
  if (!RM.matches) {
    // En escritorio vuela hasta la carpeta (a la derecha); en el celular, baja.
    if (ANCHO.matches) {
      const a = p.getBoundingClientRect();
      const b = carpeta.getBoundingClientRect();
      p.style.setProperty('--vx', `${Math.round(b.left + b.width / 2 - (a.left + a.width / 2))}px`);
      p.style.setProperty('--vy', `${Math.round(b.top + b.height / 2 - (a.top + a.height / 2))}px`);
    }
    p.classList.add('mz-baja');
    await espera(450);
  }
  try {
    const { pdfDesde } = await import('./pdf');
    pdfDesde(p, nombre);
    const n = leerCuenta() + 1;
    try {
      sessionStorage.setItem('mz-carpeta', String(n));
    } catch {}
    pintarCuenta(n);
    avisar(`Guardado en su carpeta: ${nombre}.pdf`);
  } catch {
    avisar('No se pudo generar el PDF. Por favor, inténtelo nuevamente.');
  }
  carpeta.classList.remove('lista');
  p.classList.remove('mz-baja');
  p.style.transform = p.style.zIndex = '';
  ocupado = false;
}

/**
 * Entrega el papel: sube hacia la ranura (baja en las oficinas) y avisa a la
 * ventanilla con el evento "mz:" + la acción de la pestaña (mz:entregar, o
 * mz:entrar para la llave de ClaveÚnica).
 */
async function entregar(pe: HTMLElement) {
  const p = pe.closest<HTMLElement>('.mz-movible');
  if (!p || ocupado) return;
  ocupado = true;
  if (pe.dataset.a === 'entregar') decir('Permítame revisar…');
  if (!RM.matches) {
    p.classList.add('mz-sube');
    await espera(800);
  }
  ocupado = false;
  document.dispatchEvent(new CustomEvent(`mz:${pe.dataset.a}`, { detail: p }));
}

pintarCuenta(leerCuenta());
refrescarCarpeta();
carpeta?.addEventListener('click', () => {
  if (papel()) return void llevar();
  const n = leerCuenta();
  avisar(n ? `Su carpeta tiene ${n === 1 ? 'un papel' : `${n} papeles`} de esta visita.` : 'Su carpeta está vacía. Aquí se guardan los papeles que se lleva.');
});

/** Arrastre con Pointer Events. Cada arrastre tiene un toque equivalente. */
export function arrastrar(
  el: HTMLElement,
  e: PointerEvent,
  mover: (dx: number, dy: number, ev: PointerEvent) => void,
  soltar: (dx: number, dy: number, movio: boolean, ev: PointerEvent) => void,
) {
  if (e.button > 0 || ocupado) return;
  const x0 = e.clientX;
  const y0 = e.clientY;
  let dx = 0;
  let dy = 0;
  let movio = false;
  try {
    el.setPointerCapture(e.pointerId);
  } catch {}
  const mv = (ev: PointerEvent) => {
    dx = ev.clientX - x0;
    dy = ev.clientY - y0;
    if (Math.abs(dx) + Math.abs(dy) > 8) movio = true;
    if (movio) mover(dx, dy, ev);
  };
  const up = (ev: PointerEvent) => {
    el.removeEventListener('pointermove', mv);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    // Un arrastre no cuenta como toque.
    if (movio) el.addEventListener('click', (x) => (x.stopPropagation(), x.preventDefault()), { capture: true, once: true });
    soltar(dx, dy, movio, ev);
  };
  el.addEventListener('pointermove', mv);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

export const sobre = (ev: PointerEvent, el: Element) => {
  const r = el.getBoundingClientRect();
  return ev.clientX > r.left - 20 && ev.clientX < r.right + 20 && ev.clientY > r.top - 30 && ev.clientY < r.bottom + 20;
};

/** Pago de demostración: la tarjeta de ejemplo se arrastra hasta el lector. */
export function conectarTarjeta(alPagar: () => void) {
  cont?.addEventListener('pointerdown', (e) => {
    const tar = (e.target as Element).closest<HTMLElement>('#tarjeta');
    const lec = $('#lector');
    if (!tar || !lec) return;
    arrastrar(
      tar,
      e,
      (dx, dy) => {
        tar.style.transform = `translate(${dx}px,${dy}px) rotate(-6deg)`;
        tar.style.zIndex = '5';
      },
      (_dx, _dy, movio, ev) => {
        if (!movio) return;
        if (sobre(ev, lec)) alPagar();
        else tar.style.transform = tar.style.zIndex = '';
      },
    );
  });
}

// Pestañas de los papeles de la mesa (y de la llave, cuando la sala está cerrada).
const pestanaDe = (e: Event) => (e.target as Element).closest<HTMLElement>('.mz-cont .mz-pestana');
mesa?.addEventListener('click', (e) => {
  const pe = pestanaDe(e);
  if (!pe) return;
  if (pe.dataset.a === 'llevar') void llevar();
  else void entregar(pe);
});

/**
 * El papel se arrastra tomándolo de cualquier parte, no solo de la pestaña:
 * en una prueba con una persona mayor, tomarlo del texto seleccionaba el
 * texto y lo arrastraba a él en vez de la hoja, y no sabía cómo soltarlo.
 * Con el dedo sigue siendo solo la pestaña, porque en el celular el resto de
 * la hoja tiene que dejar desplazar la página.
 */
function hojaTomada(e: PointerEvent): { pe: HTMLElement; mov: HTMLElement } | null {
  const pe = pestanaDe(e);
  if (pe) {
    const mov = pe.closest<HTMLElement>('.mz-movible');
    return mov ? { pe, mov } : null;
  }
  if (e.pointerType === 'touch') return null;
  const t = e.target as Element;
  // Lo que dentro del papel se toca por sí mismo (TOCABLE, más abajo) no arrastra.
  if (t.closest(TOCABLE)) return null;
  const mov = t.closest<HTMLElement>('.mz-cont .mz-movible');
  const suya = mov && [...mov.querySelectorAll<HTMLElement>('.mz-pestana')].find((p) => p.closest('.mz-movible') === mov);
  return mov && suya ? { pe: suya, mov } : null;
}

mesa?.addEventListener('pointerdown', (e) => {
  const tomada = hojaTomada(e);
  if (!tomada || !carpeta) return;
  const { pe, mov } = tomada;
  // Tomada del cuerpo: que no empiece a seleccionar texto, y que el puntero lo
  // capture la hoja, así un toque simple sobre ella no cuenta como tocar la pestaña.
  const delCuerpo = e.target !== pe && !pe.contains(e.target as Node);
  if (delCuerpo) e.preventDefault();
  const lleva = pe.dataset.a === 'llevar';
  // Hacia dónde va: la carpeta queda abajo y la ventanilla arriba; en las oficinas, al revés.
  const hacia = (lleva ? 1 : -1) * (enOficina ? -1 : 1);
  arrastrar(
    delCuerpo ? mov : pe,
    e,
    (dx, dy, ev) => {
      // En escritorio la carpeta está al lado: el papel sigue al puntero.
      const libre = lleva && ANCHO.matches;
      const yy = libre ? dy : hacia > 0 ? Math.max(0, dy) : Math.min(0, dy);
      mov.style.transform = `translate(${libre ? dx : dx * 0.3}px,${yy}px) rotate(${dx * 0.02}deg)`;
      mov.style.zIndex = '10';
      if (lleva) carpeta.classList.toggle('lista', libre ? dx > 140 || sobre(ev, carpeta) : dy * hacia > 60 || sobre(ev, carpeta));
    },
    (dx, dy, movio, ev) => {
      if (!movio) return;
      carpeta.classList.remove('lista');
      const llega = lleva && ANCHO.matches ? dx > 160 || sobre(ev, carpeta) : dy * hacia > 90 || (lleva && sobre(ev, carpeta));
      if (llega) return void (lleva ? llevar() : entregar(pe));
      mov.style.transform = mov.style.zIndex = '';
    },
  );
});

/* ---------- llegar a una ventanilla ---------- */

// Si llegó tocando una ventanilla de esta misma oficina, el foco va a lo que le
// dicen (sin saltar la página, salvo que no se vea).
try {
  const de = document.referrer ? new URL(document.referrer) : null;
  const dialogo = $('#dialogo');
  if (de && de.origin === location.origin && de.pathname.startsWith('/fonasa') && $('.mz-mesa.con-tramite') && dialogo) {
    dialogo.focus({ preventScroll: true });
    const r = dialogo.getBoundingClientRect();
    if (r.bottom > innerHeight) $('#mesa')?.scrollIntoView({ block: 'start' });
  }
} catch {}

/* ---------- puertas: entrar se acerca, salir se aleja ---------- */

// Chrome y Edge: la transición entre páginas sabe de qué sala viene.
const sala = (p: string) => (p.startsWith('/fonasa/sala/') ? p.split('/')[3] : p.startsWith('/fonasa') ? 'hall' : '');
addEventListener('pagereveal', (e: Event) => {
  const vt = (e as Event & { viewTransition?: { types?: Set<string> } }).viewTransition;
  const nav = (window as unknown as { navigation?: { activation?: { from?: { url?: string } } } }).navigation;
  const desde = nav?.activation?.from?.url;
  if (!vt?.types || !desde) return;
  const a = sala(new URL(desde).pathname);
  const b = sala(location.pathname);
  if (!a || a === b) return;
  vt.types.add(b === 'hall' ? 'sale' : 'entra');
});

/* ---------- puerta del hall: con la credencial lista, lleva directo a su sala ---------- */

const puerta = $<HTMLAnchorElement>('.mz-puerta[data-puerta=entra]');
const abrirPuerta = (i: Ident | null) => void (puerta && i && (puerta.href = `/fonasa/sala/${i.rol}`));
abrirPuerta(leerIdent());
document.addEventListener('mz:ident', (e) => abrirPuerta((e as CustomEvent<Ident>).detail));

/* ---------- escritorio: la luz del lugar y la profundidad ---------- */

// Cada superficie (muro, paredes, piso, mostrador y mesa) pinta su parte del
// mismo círculo de luz, que nace en la ranura: así la luz no se corta en los
// bordes. Se mide al cargar y al cambiar el tamaño de la ventana.
function alumbrar() {
  const escena = $('.mz-escena');
  const ranura = $('.mz-ranura');
  if (!ANCHO.matches || !escena || !ranura || !mesa) return;
  const r = ranura.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const medidas = $$('.mz-lit').map((el) => [el, el.getBoundingClientRect()] as const);
  const mb = mesa.getBoundingClientRect();
  const alto = $('.mz-mostrador')?.offsetHeight ?? 0;
  escena.style.setProperty('--lr', `${Math.round(escena.offsetWidth * 0.62)}px`);
  for (const [el, b] of medidas) {
    el.style.setProperty('--lx', `${Math.round(x - b.left)}px`);
    el.style.setProperty('--ly', `${Math.round(y - b.top)}px`);
  }
  // La mesa misma se pinta en ::before, que empieza bajo el mostrador (o arriba, en las oficinas).
  mesa.style.setProperty('--mlx', `${Math.round(x - mb.left)}px`);
  mesa.style.setProperty('--mly', `${Math.round(y - mb.top - (enOficina ? 0 : alto))}px`);
}
alumbrar();
let tLuz: ReturnType<typeof setTimeout> | undefined;
addEventListener('resize', () => {
  clearTimeout(tLuz);
  tLuz = setTimeout(alumbrar, 120);
});
ANCHO.addEventListener('change', alumbrar);

// Profundidad: el muro y la mesa se corren unos pocos píxeles con el mouse, en
// sentidos contrarios; por la puerta, el otro lugar se corre más.
// Se escribe "translate" directo en cada pieza (y no una variable CSS): así el
// navegador no recalcula los estilos de todo lo que hay dentro de la mesa, y el
// movimiento lo hace la tarjeta de video (mesa.css deja la transición).
const escena = $('.mz-escena');
/** Pieza y cuántos píxeles se corre en x e y por cada extremo de la pantalla. */
const piezas = (
  [
    ['.mz-muro', -5, 0],
    ['#mesa', 5, 3],
    ['.mz-vista', -12, -5],
  ] as const
).flatMap(([s, kx, ky]) => $$(s).map((e) => [e, kx, ky] as const));
let cuadro = 0;
// Correr la mesa le cuesta al navegador: mientras se apunta a algo que se puede
// tocar, y justo después de tocar, la escena se queda quieta para que la
// respuesta al toque llegue primero.
const TOCABLE = 'a,button,input,select,textarea,summary,label,[role=tab],[tabindex],[data-a]';
let quietaHasta = 0;
escena?.addEventListener('pointerdown', () => void (quietaHasta = performance.now() + 700), { capture: true });
escena?.addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'mouse' || RM.matches || !ANCHO.matches || cuadro) return;
  if (performance.now() < quietaHasta || (ev.target as Element).closest?.(TOCABLE)) return;
  cuadro = requestAnimationFrame(() => {
    cuadro = 0;
    const px = (ev.clientX / innerWidth) * 2 - 1;
    const py = (ev.clientY / innerHeight) * 2 - 1;
    for (const [e, kx, ky] of piezas) e.style.translate = `${(px * kx).toFixed(1)}px ${(py * ky).toFixed(1)}px`;
  });
});
// Al pasar a la vista de celular, las piezas vuelven a su lugar.
ANCHO.addEventListener('change', () => {
  if (!ANCHO.matches) for (const [e] of piezas) e.style.translate = '';
});

// Cuando cambian las respuestas, entran de nuevo (todas juntas: una sola animación).
for (const resp of $$('#resp, #resp-c'))
  new MutationObserver(() => {
    if (RM.matches || !ANCHO.matches || !resp.childElementCount) return;
    resp.animate([{ opacity: 0, transform: 'translateY(.4rem)' }, { opacity: 1, transform: 'none' }], {
      duration: 350,
      delay: 100,
      easing: 'cubic-bezier(.2,.8,.2,1)',
      fill: 'backwards',
    });
  }).observe(resp, { childList: true });

// Al cruzar la puerta, sus hojas se corren antes de que la cámara entre.
for (const p of $$<HTMLAnchorElement>('.mz-puerta')) p.addEventListener('click', () => p.classList.add('abierta'));

/* ---------- lo que conviene tocar ahora ---------- */
// En una prueba con una persona con poca práctica, se quedó detenida sin saber
// qué tocar para seguir. Lo siguiente que conviene tocar lleva data-sugerido y
// el CSS lo enciende. Se prueba en orden; el primero que se vea gana.
// Con varias respuestas a la vista, se sugiere la primera solo si son cosas
// que uno dice ("Sí, de acuerdo" / "Deseo corregir…"); si son opciones a
// elegir (para quién, qué comuna), no se sugiere ninguna: elegir es de ella.
const SUGERIBLES = ['#resp-c .mz-chip', '#llave .mz-pestana', '#resp .mz-chip', '#lector[data-a]', '#cont .mz-pestana'];
const seVe = (e: HTMLElement) => (e.checkVisibility ? e.checkVisibility() : e.offsetParent !== null);
let sugerido: HTMLElement | null = null;
let pedido = 0;

function sugerir() {
  pedido = 0;
  let nuevo: HTMLElement | null = null;
  for (const sel of SUGERIBLES) {
    const vis = [...document.querySelectorAll<HTMLElement>(sel)].filter(seVe);
    if (!vis.length) continue;
    if (sel.endsWith('.mz-chip') && vis.length > 1 && !vis.every((c) => c.classList.contains('voz'))) break;
    nuevo = vis[0] ?? null;
    break;
  }
  if (nuevo === sugerido) return;
  sugerido?.removeAttribute('data-sugerido');
  nuevo?.setAttribute('data-sugerido', '');
  sugerido = nuevo;
}
const pedirSugerencia = () => void (pedido ||= requestAnimationFrame(sugerir));
if (mesa) {
  new MutationObserver(pedirSugerencia).observe(mesa, { childList: true, subtree: true });
  // La llave se ve u oculta según si ya entró: eso vive en atributos de <html>.
  new MutationObserver(pedirSugerencia).observe(document.documentElement, { attributes: true });
  pedirSugerencia();
}
