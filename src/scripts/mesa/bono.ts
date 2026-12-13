// Concepto Fonasa, formato mesa: las ventanillas del bono (fase 2).
//   comprar     el bono en tres pasos, con luz azul, verde y amarilla
//   copia       la pila de bonos: se toca uno y llega la copia
//   devolucion  la pila de bonos: se elige uno y se entrega la solicitud
// Se carga solo en esas tres páginas. Lo que se compra o devuelve queda en
// esta pestaña del navegador (estado.ts) y no sale del teléfono.
import { $, RM, arrastrar, avisar, conectarTarjeta, decir, enfocarSiguiente, espera, estaOcupado, ocupar, refrescarCarpeta } from './lugar';
import { guardar, hoyISO, leer, nuevaCompra, type Compra } from './estado';
import { guardarIdent, leerIdent, tramoActual } from './ident';
import { falta, montoAPagar, vistaComprar, vistaCopia, vistaDevolucion, type Devolucion, type Vista } from './vista-bono';
import type { PersonaId, PrestId } from '../../data/mesa/bono';

const raiz = $('[data-ventanilla]');
const tipo = raiz?.dataset.ventanilla as 'comprar' | 'copia' | 'devolucion' | undefined;
const urlComprar = raiz?.dataset.comprar ?? '';
const mesa = $('#mesa');
const cont = $('#cont');
const resp = $('#resp');
const pasosEl = $('#pasos');
const hoy = hoyISO();

const E = leer();
let copia: string | null = null;
let dev: Devolucion | null = null;
let lectorTexto: string | undefined;

function vista(): Vista {
  if (tipo === 'copia') return vistaCopia(E, hoy, copia, urlComprar);
  if (tipo === 'devolucion') return vistaDevolucion(E, hoy, dev, urlComprar);
  return vistaComprar(E, hoy, lectorTexto, tramoActual());
}

/** Pinta la mesa. `hablar`: además cambia lo que dicen desde la ventanilla. */
function pintar(hablar = true) {
  if (!cont || !resp || !mesa) return;
  const v = vista();
  cont.innerHTML = v.cont;
  resp.innerHTML = v.resp;
  if (pasosEl) {
    pasosEl.hidden = !v.pasos;
    if (v.pasos) pasosEl.innerHTML = v.pasos;
  }
  mesa.style.setProperty('--h', String(v.luz.h));
  mesa.style.setProperty('--luz', String(v.luz.intensidad));
  if (hablar) decir(v.dice);
  refrescarCarpeta();
  guardar(E);
}

/* ---------- comprar: pasos e historial ---------- */

const c = (): Compra => E.compra;

// El botón atrás del navegador vuelve un paso (mientras no se haya pagado).
let empujados = 0;
function avanzar(paso: Compra['paso']) {
  c().paso = paso;
  c().editando = null;
  history.pushState({ mzPaso: paso }, '');
  empujados++;
}
addEventListener('popstate', (ev) => {
  if (tipo !== 'comprar') return;
  const paso = (ev.state?.mzPaso as Compra['paso']) ?? 1;
  empujados = Math.max(0, empujados - 1);
  if (c().pagado || paso >= c().paso) return;
  c().paso = paso;
  c().editando = null;
  lectorTexto = undefined;
  pintar();
  enfocarSiguiente();
});

async function pagar() {
  if (estaOcupado() || montoAPagar(c()) === null) return;
  ocupar(true);
  lectorTexto = 'Procesando…';
  pintar();
  await espera(RM.matches ? 300 : 1000);
  const folio = 'D-' + (41000 + Math.floor(Math.random() * 8999));
  E.bonos.push({ folio, fecha: hoy, quien: c().quien!, prest: c().prest!, prof: c().prof!, devuelto: false });
  c().pagado = folio;
  lectorTexto = undefined;
  ocupar(false);
  // Pagar no se deshace con el botón atrás.
  history.replaceState({ mzPaso: 3 }, '');
  pintar();
  enfocarSiguiente('#cont .mz-pestana');
}

type Accion = (v: string) => void;
const A: Record<string, Accion> = {
  editar(v) {
    const k = v === 'prof' ? 'entrada' : (v as Compra['editando']);
    c().editando = k;
    if (c().paso === 2 && v === 'prof') c().paso = 1;
    pintar();
    enfocarSiguiente('#resp .mz-chip');
  },
  quien(v) {
    c().quien = v as PersonaId;
    c().editando = null;
    pintar();
    enfocarSiguiente();
  },
  prest(v) {
    const k = v as PrestId;
    if (c().prest !== k) {
      Object.assign(c(), { prest: k, prof: null, mesa: [], idx: 0, comuna: null });
      if (c().paso === 2) c().paso = 1;
    }
    c().editando = null;
    pintar();
    enfocarSiguiente();
  },
  entrada(v) {
    Object.assign(c(), { entrada: v, prof: null, idx: 0, editando: null });
    pintar();
    enfocarSiguiente();
  },
  prof(v) {
    c().prof = +v;
    c().editando = null;
    pintar();
    enfocarSiguiente();
  },
  mazo(v) {
    c().idx += +v;
    pintar(false);
    enfocarSiguiente(`#cont [data-a=mazo][data-v="${v}"]`);
  },
  dejar(v) {
    if (!c().mesa.includes(+v) && c().mesa.length < 3) {
      c().mesa.push(+v);
      avisar('Tarjeta en la mesa.');
    }
    c().idx++;
    pintar(false);
    enfocarSiguiente('#cont [data-a=dejar]:not([disabled]), #cont [data-a=prof]');
  },
  quitar(v) {
    c().mesa = c().mesa.filter((x) => x !== +v);
    pintar(false);
    enfocarSiguiente('#cont .mz-comparar [data-a=prof], #cont [data-a=dejar]');
  },
  comuna(v) {
    c().comuna = v || null;
    c().idx = 0;
    pintar(false);
    enfocarSiguiente(`#cont .mz-filtro [data-v="${v}"]`);
  },
  aceptar() {
    avanzar(3);
    pintar();
    enfocarSiguiente('#lector[data-a]');
  },
  corregir() {
    c().editando = 'prest';
    pintar(false);
    decir('Por supuesto. Toque en el papel la línea que desea cambiar o indíqueme la prestación.');
    enfocarSiguiente('#resp .mz-chip');
  },
  volver2() {
    if (empujados) return history.back();
    c().paso = 2;
    history.replaceState({ mzPaso: 2 }, '');
    pintar();
    enfocarSiguiente('#resp .mz-chip');
  },
  pagar: () => void pagar(),
  otro() {
    E.compra = nuevaCompra();
    history.replaceState({ mzPaso: 1 }, '');
    pintar();
    enfocarSiguiente();
  },
  // "Aquí tiene" / "Sí, todo bien": lo mismo que tocar la pestaña de entregar.
  entregar() {
    $<HTMLButtonElement>('#cont .mz-pestana[data-a=entregar]')?.click();
  },
  // Con tramo A: volver a tramo B desde la ventanilla.
  tramo() {
    const i = leerIdent();
    if (i) guardarIdent({ ...i, tramo: 'B' });
  },
  copiar(v) {
    copia = v;
    pintar();
    enfocarSiguiente('#cont .mz-pestana');
  },
  devolver(v) {
    dev = { folio: v, ok: false };
    pintar();
    enfocarSiguiente('#resp .mz-chip');
  },
  otradev() {
    dev = null;
    pintar();
    enfocarSiguiente();
  },
};

mesa?.addEventListener('click', (e) => {
  const t = (e.target as Element).closest<HTMLButtonElement>('[data-a]');
  // Las pestañas de los papeles las maneja lugar.ts.
  if (!t || t.disabled || t.classList.contains('mz-pestana') || t.id === 'carpeta' || estaOcupado()) return;
  A[t.dataset.a!]?.(t.dataset.v ?? '');
});

// El papel llegó a la ventanilla.
document.addEventListener('mz:entregar', () => {
  if (tipo === 'comprar' && c().paso === 1 && !falta(c())) {
    avanzar(2);
    pintar();
    enfocarSiguiente('#resp .mz-chip');
  } else if (tipo === 'devolucion' && dev && !dev.ok) {
    E.bonos.find((b) => b.folio === dev!.folio)!.devuelto = true;
    dev.ok = true;
    pintar();
    enfocarSiguiente('#cont .mz-pestana');
  }
});

// Arrastres propios del bono: pasar tarjetas del mazo y la tarjeta al lector.
cont?.addEventListener('pointerdown', (e) => {
  const el = e.target as Element;
  const top = el.closest<HTMLElement>('#prof-top');
  if (top) {
    arrastrar(
      top,
      e,
      (dx) => void (top.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`),
      (dx, _dy, movio) => {
        if (!movio) return;
        if (Math.abs(dx) > 70) A.mazo(dx < 0 ? '1' : '-1');
        else top.style.transform = '';
      },
    );
  }
});
conectarTarjeta(() => void pagar());

// La credencial cambió de tramo (aquí o en el panel de la cabecera).
let tramoVisto = tramoActual();
document.addEventListener('mz:ident', () => {
  if (tipo !== 'comprar' || tramoActual() === tramoVisto) return;
  tramoVisto = tramoActual();
  pintar();
  enfocarSiguiente();
});

/* ---------- inicio ---------- */

if (tipo === 'comprar') {
  // Si volvió a la página, sigue donde iba. Un bono ya pagado deja la mesa lista para otro.
  if (c().pagado) E.compra = nuevaCompra();
  lectorTexto = undefined;
  history.replaceState({ mzPaso: c().paso }, '');
}
// Repinta con la fecha de hoy y lo que ya hizo en esta visita (sin mover el foco).
pintar();

// Mientras la página está quieta, arma una vez el mazo y los papeles sin
// mostrarlos: así el primer toque que los necesita no paga ese costo.
if (tipo === 'comprar') {
  const ensayo = () => {
    const prueba = { ...nuevaCompra(), prest: 'mg' as const, entrada: 'cotizar' as const };
    const t = document.createElement('template');
    t.innerHTML = vistaComprar({ ...E, compra: prueba }, hoy).cont;
  };
  ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(ensayo);
}
