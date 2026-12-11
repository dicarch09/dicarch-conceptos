// Concepto Fonasa, formato mesa: lo que se mueve en cada página.
// - Directorio: pestañas con teclado (flechas, Inicio, Fin) y flechas a los
//   lados cuando las ventanillas no caben.
// - Carpeta: el papel con pestaña se lleva tocando o arrastrando; se arma un
//   PDF en el teléfono. La cuenta vive solo en esta pestaña del navegador.
// - Puertas: al entrar a una sala la escena se acerca; al salir, se aleja.
// Todo es opcional: sin JavaScript la página se lee entera.

import { leerIdent, type Ident } from './ident';

export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const RM = matchMedia('(prefers-reduced-motion: reduce)');
export const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ---------- directorio ---------- */

const tabs = $$<HTMLButtonElement>('.mz-tab');

function elegir(tab: HTMLButtonElement, enfocar = false) {
  for (const t of tabs) {
    const si = t === tab;
    t.setAttribute('aria-selected', String(si));
    t.tabIndex = si ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls')!);
    panel?.classList.toggle('activo', si);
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
      e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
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
    avisar('No se pudo armar el PDF. Pruebe de nuevo.');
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
  if (pe.dataset.a === 'entregar') decir('Déjeme revisar…');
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

mesa?.addEventListener('pointerdown', (e) => {
  const pe = pestanaDe(e);
  const mov = pe?.closest<HTMLElement>('.mz-movible');
  if (!pe || !mov || !carpeta) return;
  const lleva = pe.dataset.a === 'llevar';
  // Hacia dónde va: la carpeta queda abajo y la ventanilla arriba; en las oficinas, al revés.
  const hacia = (lleva ? 1 : -1) * (enOficina ? -1 : 1);
  arrastrar(
    pe,
    e,
    (dx, dy, ev) => {
      const yy = hacia > 0 ? Math.max(0, dy) : Math.min(0, dy);
      mov.style.transform = `translate(${dx * 0.3}px,${yy}px) rotate(${dx * 0.02}deg)`;
      mov.style.zIndex = '10';
      if (lleva) carpeta.classList.toggle('lista', dy * hacia > 60 || sobre(ev, carpeta));
    },
    (_dx, dy, movio, ev) => {
      if (!movio) return;
      carpeta.classList.remove('lista');
      if (dy * hacia > 90 || (lleva && sobre(ev, carpeta))) return void (lleva ? llevar() : entregar(pe));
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
