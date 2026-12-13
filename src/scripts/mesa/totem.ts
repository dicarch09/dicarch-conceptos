// Concepto Fonasa, formato mesa: el tótem del hall (fase 4). El número sacado
// se recuerda en esta pestaña del navegador, para volver a verlo.
import { $, RM, decir, enfocarSiguiente, refrescarCarpeta } from './lugar';
import { vistaTotem, type OpcionTotem, type Ticket } from './vista-totem';

const raiz = $('[data-totem]');
const ops: OpcionTotem[] = raiz?.dataset.totem ? JSON.parse(raiz.dataset.totem) : [];
const cont = $('#cont');
const CLAVE = 'mz-ticket';

function leer(): Ticket | null {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null');
  } catch {
    return null;
  }
}
function guardar(t: Ticket | null) {
  try {
    if (t) sessionStorage.setItem(CLAVE, JSON.stringify(t));
    else sessionStorage.removeItem(CLAVE);
  } catch {}
}

function pintar(t: Ticket | null, hablar = true) {
  if (!cont) return;
  const v = vistaTotem(ops, t);
  cont.innerHTML = v.cont;
  if (RM.matches) cont.querySelector('.mz-imprimiendo')?.classList.remove('mz-imprimiendo');
  if (hablar) decir(v.dice);
  refrescarCarpeta();
}

cont?.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-a]');
  if (!b) return;
  if (b.dataset.a === 'numero') {
    const t = { i: +b.dataset.v!, n: 10 + Math.floor(Math.random() * 89) };
    guardar(t);
    pintar(t);
    enfocarSiguiente('#cont .mz-ir');
  } else if (b.dataset.a === 'otronum') {
    guardar(null);
    pintar(null);
    decir('Por favor, saque su número en el tótem.');
    enfocarSiguiente('#cont .mz-op');
  }
});

// Si ya había sacado número, se lo muestra de nuevo (sin imprimirlo otra vez).
const antes = leer();
if (antes) {
  pintar(antes);
  cont?.querySelector('.mz-imprimiendo')?.classList.remove('mz-imprimiendo');
}
