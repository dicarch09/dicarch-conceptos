// Concepto Fonasa, formato mesa: la credencial de la cabecera (fase 4).
// - Muestra la credencial del lugar: en una sala, la de su rol; en el hall,
//   la última que usó.
// - Al tocarla se abre la billetera (popover). Las credenciales de atrás pasan
//   adelante y abren su sala. La beneficiaria puede probar el tramo A.
// El contenido del panel se carga la primera vez que se va a abrir.
import { ROLES, type RolId } from '../../data/mesa/salas';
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
  // La credencial sobre la mesa (escritorio) dice lo mismo.
  const cm = document.querySelector<HTMLElement>('#cred-mesa');
  if (!cm) return;
  cm.className = `mz-carta-mesa ${i.rol}`;
  cm.querySelector('#cm-rol')!.textContent = ROLES[i.rol].nombre;
  cm.querySelector('#cm-quien')!.textContent = ROLES[i.rol].quien;
  cm.querySelector('#cm-txt')!.textContent = m.texto;
  cm.querySelector('#cm-letra')!.textContent = m.letra;
}
pintarMini(leerIdent());

let modulo: typeof import('./panel-cred') | null = null;
let carga: Promise<unknown> | null = null;
const cargar = () => (carga ??= import('./panel-cred').then((m) => (modulo = m)));
const pintarPanel = () => {
  if (panel && modulo) panel.innerHTML = modulo.panelCred(leerIdent());
};

// Se adelanta la carga en cuanto la persona se acerca al botón.
for (const b of [boton, document.querySelector('#cred-mesa')])
  for (const ev of ['pointerdown', 'focus', 'pointerenter']) b?.addEventListener(ev, () => void cargar(), { once: true });
panel?.addEventListener('beforetoggle', (e) => {
  if ((e as ToggleEvent).newState !== 'open') return;
  // Se abre junto a la credencial que se tocó: bajo la de la cabecera o, en
  // escritorio (la cabecera no la muestra), sobre la que está en la mesa.
  const cm = document.querySelector<HTMLElement>('#cred-mesa');
  const ancho = document.documentElement.clientWidth;
  if (boton?.offsetParent) {
    const r = boton.getBoundingClientRect();
    panel.style.top = `${Math.max(8, r.bottom + 8)}px`;
    panel.style.bottom = panel.style.maxHeight = '';
    panel.style.right = `${Math.max(12, ancho - r.right)}px`;
  } else if (cm?.offsetParent) {
    const r = cm.getBoundingClientRect();
    panel.style.top = 'auto';
    panel.style.bottom = `${Math.max(8, innerHeight - r.top + 8)}px`;
    panel.style.maxHeight = `${Math.max(240, r.top - 16)}px`;
    panel.style.right = `${Math.max(12, ancho - r.right)}px`;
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
  if (RM.matches) return;
  for (const b of [boton, document.querySelector<HTMLElement>('#cred-mesa')]) {
    if (!b?.offsetParent) continue;
    b.classList.remove('pulso');
    void b.offsetWidth;
    b.classList.add('pulso');
  }
}
document.addEventListener('mz:credencial-lista', destacar);
