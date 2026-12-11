// Concepto Fonasa, formato mesa: las ventanillas de molde (fase 3) y las de
// flujo propio (certificado de afiliación, de cotizaciones, cargas y
// afiliarse). Se carga solo en esas páginas. Lo único que queda guardado al
// salir son las cuotas pagadas de los talonarios (estado.ts), en esta pestaña
// del navegador.
import { $, RM, conectarTarjeta, decir, enfocarSiguiente, espera, estaOcupado, ocupar, refrescarCarpeta } from './lugar';
import { guardar, hoyISO, leer } from './estado';
import { tramoActual } from './ident';
import { montoMolde, nuevoMomento, pendiente, vistaMolde } from './vista-molde';
import type { Tramite } from '../../data/mesa/tramites';

const raiz = $('[data-molde]');
// La ventanilla viene en la página: así el catálogo completo no viaja al teléfono.
const t: Tramite | null = raiz?.dataset.molde ? JSON.parse(raiz.dataset.molde) : null;
const mesa = $('#mesa');
const cont = $('#cont');
const resp = $('#resp');
const hoy = hoyISO();

const E = leer();
const m = nuevoMomento();

function pintar(hablar = true) {
  if (!t || !cont || !resp || !mesa) return;
  const v = vistaMolde(t, m, E, hoy, tramoActual());
  cont.innerHTML = v.cont;
  resp.innerHTML = v.resp;
  if (RM.matches) cont.querySelectorAll('.mz-llegando').forEach((e) => e.classList.remove('mz-llegando'));
  mesa.style.setProperty('--h', String(v.luz.h));
  mesa.style.setProperty('--luz', String(v.luz.intensidad));
  if (hablar) decir(v.dice);
  refrescarCarpeta();
  guardar(E);
}

const folio = (letra: string, base: number) => `${letra}-${base + Math.floor(Math.random() * 9999)}`;

async function pagar() {
  if (!t || estaOcupado() || montoMolde(t, m, E) === null) return;
  ocupar(true);
  m.lector = 'Procesando…';
  pintar();
  // El cupón de este mes se corta del talonario.
  const cup = $('#cont .mz-cup.hoy');
  if (cup && !RM.matches) {
    await espera(500);
    cup.classList.add('cortando');
  }
  await espera(RM.matches ? 300 : 1000);
  if (t.molde?.talonario) E.cuotas[t.id] = (E.cuotas[t.id] ?? 0) + 1;
  m.pagado = true;
  m.folio = folio('P', 70000);
  m.lector = undefined;
  ocupar(false);
  pintar();
  enfocarSiguiente('#cont .mz-pestana');
}

type Accion = (v: string) => void;
const A: Record<string, Accion> = {
  gres(v) {
    const [k, i] = v.split(':');
    const p = t?.molde?.preg?.find((x) => x.k === k);
    if (!p) return;
    m.r[k] = p.ops[+i];
    pintar();
    enfocarSiguiente('#resp .mz-chip, #cont .mz-pestana, #lector[data-a]');
  },
  gedit(k) {
    delete m.r[k];
    m.ok = false;
    pintar();
    enfocarSiguiente('#resp .mz-chip');
  },
  // "Sí, todo bien": lo mismo que tocar la pestaña de entregar.
  entregar() {
    $<HTMLButtonElement>('#cont .mz-pestana[data-a=entregar]')?.click();
  },
  pagar: () => void pagar(),
  cert(v) {
    m.elegido = v;
    pintar();
    enfocarSiguiente('#cont .mz-pestana');
  },
  cot(v) {
    m.elegido = v;
    pintar();
    enfocarSiguiente('#cont .mz-pestana');
  },
  otrocert() {
    m.elegido = undefined;
    pintar();
    enfocarSiguiente('#resp .mz-chip');
  },
  otrocot() {
    m.elegido = undefined;
    pintar();
    enfocarSiguiente('#resp .mz-chip');
  },
};

mesa?.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-a]');
  // Las pestañas de los papeles las maneja lugar.ts.
  if (!b || b.disabled || b.classList.contains('mz-pestana') || b.id === 'carpeta' || estaOcupado()) return;
  A[b.dataset.a!]?.(b.dataset.v ?? '');
});

// La solicitud llegó a la ventanilla.
document.addEventListener('mz:entregar', () => {
  if (!t || t.molde?.tipo !== 'sol' || m.ok || pendiente(t, m)) return;
  m.ok = true;
  m.folio = folio('S', 60000);
  pintar();
  enfocarSiguiente('#cont .mz-pestana');
});

conectarTarjeta(() => void pagar());

// Con otro tramo en la credencial, los papeles que lo dicen se repintan.
let tramoVisto = tramoActual();
document.addEventListener('mz:ident', () => {
  if (tramoActual() === tramoVisto) return;
  tramoVisto = tramoActual();
  pintar(false);
});

// Repinta con la fecha de hoy y las cuotas que ya pagó (sin mover el foco).
pintar();
