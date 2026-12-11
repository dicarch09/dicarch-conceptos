// Concepto Fonasa, formato mesa: la credencial de la cabecera (fase 4).
// - Muestra la credencial del lugar: en una sala, la de su rol; en el hall,
//   la última que usó.
// - Al tocarla se abre la billetera (popover). Las credenciales de atrás pasan
//   adelante y abren su sala. La beneficiaria puede probar el tramo A.
// El contenido del panel se carga la primera vez que se va a abrir.
import type { RolId } from '../../data/mesa/salas';
import { guardarIdent, leerIdent, type Ident } from './ident';
import { mini } from './vista-cred';

const boton = document.querySelector<HTMLButtonElement>('#cred');
const panel = document.querySelector<HTMLElement>('#cred-panel');
const sala = boton?.dataset.sala;
const RM = matchMedia('(prefers-reduced-motion: reduce)');

// En una sala, la credencial de adelante es la de esa sala.
const al = leerIdent();
if (al && sala && sala !== 'hall' && al.rol !== sala) guardarIdent({ ...al, rol: sala as RolId }, false);

function pintarMini(i: Ident | null) {
  if (!boton || !i) return;
  const m = mini(i.rol, i.tramo);
  boton.querySelector('#cred-letra')!.textContent = m.letra;
  boton.querySelector('#cred-txt')!.textContent = m.texto;
  const c = boton.querySelector('.mz-carta-mini')!;
  c.className = `mz-carta-mini ${i.rol}`;
}
pintarMini(leerIdent());

let modulo: typeof import('./panel-cred') | null = null;
let carga: Promise<unknown> | null = null;
const cargar = () => (carga ??= import('./panel-cred').then((m) => (modulo = m)));
const pintarPanel = () => {
  if (panel && modulo) panel.innerHTML = modulo.panelCred(leerIdent());
};

// Se adelanta la carga en cuanto la persona se acerca al botón.
for (const ev of ['pointerdown', 'focus', 'pointerenter']) boton?.addEventListener(ev, () => void cargar(), { once: true });
panel?.addEventListener('beforetoggle', (e) => {
  if ((e as ToggleEvent).newState !== 'open') return;
  // Se abre justo debajo de la credencial, alineado con su borde derecho.
  if (boton) {
    const r = boton.getBoundingClientRect();
    panel.style.top = `${Math.max(8, r.bottom + 8)}px`;
    panel.style.right = `${Math.max(12, document.documentElement.clientWidth - r.right)}px`;
  }
  if (modulo) pintarPanel();
  else void cargar().then(pintarPanel);
});

panel?.addEventListener('click', (e) => {
  const t = e.target as Element;
  if (t.closest('[data-a=tramo]')) {
    const i = leerIdent();
    if (!i) return;
    guardarIdent({ ...i, tramo: i.tramo === 'B' ? 'A' : 'B' });
    pintarPanel();
    panel.querySelector<HTMLElement>('[data-a=tramo]')?.focus();
    return;
  }
  // Una credencial de atrás pasa adelante y abre su sala.
  const atras = t.closest<HTMLAnchorElement>('.mz-carta-atras');
  if (atras && !RM.matches) {
    e.preventDefault();
    atras.classList.add('pasa');
    setTimeout(() => location.assign(atras.href), 380);
  }
});

document.addEventListener('mz:ident', (e) => {
  pintarMini((e as CustomEvent<Ident>).detail);
});

/** Llama la atención sobre la credencial recién armada. */
export function destacar() {
  if (!boton || RM.matches) return;
  boton.classList.remove('pulso');
  void boton.offsetWidth;
  boton.classList.add('pulso');
}
document.addEventListener('mz:credencial-lista', destacar);
