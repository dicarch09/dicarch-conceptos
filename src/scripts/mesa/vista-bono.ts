// Concepto Fonasa, formato mesa: qué se dice, qué se contesta y qué hay en la
// mesa en cada momento de las ventanillas del bono. Funciones puras: el
// servidor pinta con ellas el primer estado y el navegador, los siguientes.
// Textos del prototipo (lineaBono, respuestas, contComprar, contCopia y
// contDevolucion), que ya pasaron la guía de voz.
import { PASOS, PREST, PROFS, montos, pesos, prof } from '../../data/mesa/bono';
import type { Tramo } from './ident';
import type { Compra, Estado } from './estado';
import * as P from './papeles';

export interface Vista {
  dice: string;
  resp: string;
  cont: string;
  /** Pasos del bono (solo en "Comprar bono"). */
  pasos?: string;
  /** Luz de la ranura. */
  luz: { h: number; intensidad: number };
}

const LUZ_TRAMITE = { h: 40, intensidad: 0.3 };

/* ---------- comprar bono ---------- */

export type Falta = 'quien' | 'prest' | 'entrada' | 'prof' | null;

export function falta(c: Compra): Falta {
  if (c.editando) return c.editando;
  if (!c.quien) return 'quien';
  if (!c.prest) return 'prest';
  if (!c.entrada) return 'entrada';
  if (!c.prof) return 'prof';
  return null;
}

function lineaComprar(c: Compra) {
  const f = falta(c);
  if (c.paso === 1) {
    if (f === 'quien') return '¿Para quién es el bono?';
    if (f === 'prest') return 'Aquí tiene el bono, ya completado con sus datos. ¿Qué atención le indicó su médico?';
    if (f === 'entrada') return '¿Ya tiene una hora reservada o desea comparar precios?';
    if (f === 'prof')
      return c.entrada === 'hora' ? '¿Con qué profesional tiene su hora?' : 'Aquí tiene las tarjetas de quienes realizan esa atención. Deje en la mesa las que desee comparar.';
    return 'Cuando esté listo, entrégueme el bono y le informaré el valor.';
  }
  const m = montos(c.prest!, prof(c.prof!).nivel);
  if (c.paso === 2)
    return c.editando
      ? 'Por supuesto. ¿Qué dato desea cambiar?'
      : `De un total de ${pesos(m.total)}, Fonasa cubre ${pesos(m.fonasa)} y a usted le corresponde pagar ${pesos(m.usted)}. ¿Está de acuerdo?`;
  if (!c.pagado) return 'Cuando lo desee, acerque su tarjeta al lector.';
  return 'Aquí tiene su bono, con 30 días de vigencia. También lo recibirá por correo y por mensaje de texto. En la consulta, indique que lo compró por la web.';
}

function opciones(c: Compra, f: Falta) {
  if (f === 'quien')
    return P.chip('quien', 'ana', 'Para mí', { sub: 'Ana, titular', on: c.quien === 'ana' }) + P.chip('quien', 'tomas', 'Para Tomás', { sub: 'Mi carga, 7 años', on: c.quien === 'tomas' });
  if (f === 'prest') return Object.entries(PREST).map(([k, p]) => P.chip('prest', k, p.nombre, { on: c.prest === k })).join('');
  if (f === 'entrada')
    return P.chip('entrada', 'hora', 'Sí, ya tengo hora', { on: c.entrada === 'hora' }) + P.chip('entrada', 'cotizar', 'No, estoy cotizando', { on: c.entrada === 'cotizar' });
  if (f === 'prof' && c.entrada === 'hora')
    return (
      PROFS.filter((p) => p.prest === c.prest)
        .map((p) => P.chip('prof', p.id, p.nombre, { sub: `${p.centro}, ${p.comuna}`, on: c.prof === p.id }))
        .join('') + P.chip('entrada', 'cotizar', 'No aparece; prefiero cotizar')
    );
  return '';
}

/** Monto que el lector cobra en el paso 3, si todavía no se paga. */
export const montoAPagar = (c: Compra) => (c.paso === 3 && !c.pagado ? montos(c.prest!, prof(c.prof!).nivel).usted : null);

export function vistaComprar(e: Estado, hoy: string, lectorTexto?: string, tramo: Tramo = 'B'): Vista {
  // Con tramo A no se compran bonos: la credencial lo avisa antes de perder tiempo.
  if (tramo === 'A')
    return {
      dice: 'En el tramo A no necesita bono: se atiende en la red pública sin costo.',
      resp: P.chip('tramo', '', 'Volver a tramo B'),
      cont: `<article class="mz-papel" aria-labelledby="papel-tramo"><div class="mz-papel-cab"><h2 id="papel-tramo">Su tramo es A</h2></div>
        <p>Con tramo A no se compran bonos de libre elección. Su atención es en la red pública, en el consultorio o el hospital, y ahí no paga.</p>
        <p class="mz-mini">La credencial lo avisa antes de que usted pierda tiempo.</p></article>`,
      luz: LUZ_TRAMITE,
    };
  const c = e.compra;
  const f = falta(c);
  let resp = '';
  let cont = '';
  if (c.paso === 1) {
    resp = f ? opciones(c, f) : P.chip('entregar', '', 'Aquí tiene', { voz: true });
    cont = P.papelBorrador(c, hoy, !f) + (f === 'prof' && c.entrada === 'cotizar' ? P.mazo(c) : '');
  } else if (c.paso === 2) {
    resp = c.editando
      ? opciones(c, c.editando)
      : P.chip('aceptar', '', 'Sí, de acuerdo', { voz: true }) + P.chip('corregir', '', 'Deseo corregir un dato', { voz: true });
    cont = P.papelValores(c) + (c.editando ? '' : P.chancho(c.prest, prof(c.prof!).nivel));
  } else if (!c.pagado) {
    resp = P.chip('volver2', '', 'Espere, quiero revisar', { voz: true });
    const monto = lectorTexto ? null : montoAPagar(c);
    cont = `<div class="mz-fila-lector">${P.tarjeta()}${P.lector(monto, lectorTexto)}</div>
      <p class="mz-nota">Arrastre la tarjeta al lector o toque el lector. Es un pago de demostración, así que no se cobra nada ni se pide ningún dato.</p>`;
  } else {
    resp = P.chip('otro', '', 'Quiero comprar otro', { voz: true });
    const b = e.bonos.find((x) => x.folio === c.pagado)!;
    cont = P.bonoPapel(b, hoy, { clase: 'mz-imprimiendo' });
  }
  return {
    dice: lectorTexto === 'Procesando…' ? 'Un momento, por favor…' : lineaComprar(c),
    resp,
    cont,
    pasos: P.pasos(c),
    luz: { h: PASOS[c.paso - 1].h, intensidad: 0.55 },
  };
}

/* ---------- copia de bono ---------- */

export function vistaCopia(e: Estado, hoy: string, folio: string | null, urlComprar: string): Vista {
  if (!folio) {
    return {
      dice: e.bonos.length ? 'Aquí están sus bonos, cada uno con los días de vigencia que le quedan. ¿De cuál necesita una copia?' : 'Por ahora no registra bonos.',
      resp: '',
      cont: P.pila(e.bonos, hoy, 'copiar', { comprar: urlComprar }),
      luz: LUZ_TRAMITE,
    };
  }
  const b = e.bonos.find((x) => x.folio === folio)!;
  const v = P.vigencia(b, hoy);
  const cuando = !b.devuelto && v.quedan > 0 ? `${v.txt} para usarlo.` : `${v.txt}.`;
  return {
    dice: `Aquí tiene la copia. ${cuando} Si la necesita en PDF, puede guardarla en su carpeta.`,
    resp: '',
    cont:
      P.bonoPapel(b, hoy, { copia: true, clase: 'mz-llegando' }) +
      `<p class="mz-nota">Para ver otra copia, toque otro bono de la pila.</p>` +
      P.pila(e.bonos, hoy, 'copiar', { elegido: folio }),
    luz: LUZ_TRAMITE,
  };
}

/* ---------- devolución de bono ---------- */

export interface Devolucion {
  folio: string;
  ok: boolean;
}

export function vistaDevolucion(e: Estado, hoy: string, dev: Devolucion | null, urlComprar: string): Vista {
  if (!dev) {
    return {
      dice: e.bonos.length ? '¿Qué bono no alcanzó a utilizar? Tiene un plazo de cinco años para solicitar la devolución.' : 'Por ahora no registra bonos.',
      resp: '',
      cont: P.pila(e.bonos, hoy, 'devolver', { soloVigentes: true, comprar: urlComprar }),
      luz: LUZ_TRAMITE,
    };
  }
  const b = e.bonos.find((x) => x.folio === dev.folio)!;
  const vuelve = P.devuelveBono(b);
  return {
    dice: dev.ok
      ? `Recibido. Se le devuelven ${pesos(vuelve)}. Aquí tiene un cheque de demostración para su carpeta.`
      : 'Por favor, revise sus datos. ¿Está todo correcto en la solicitud?',
    resp: dev.ok ? '' : P.chip('entregar', '', 'Sí, está correcto', { voz: true }) + P.chip('otradev', '', 'Prefiero otro bono', { voz: true }),
    // Fase 5: al recibirse, el lector dice cuánto vuelve y un cheque cae por la ranura.
    cont: dev.ok
      ? P.solicitudDev(b, true) + P.lectorDevuelve(vuelve) + P.cheque(vuelve, `CH-${b.folio.replace(/\D/g, '')}`, hoy)
      : P.solicitudDev(b, false) + P.pila(e.bonos, hoy, 'devolver', { elegido: dev.folio, soloVigentes: true }),
    luz: LUZ_TRAMITE,
  };
}

