// Concepto Fonasa, formato mesa: cómo se dibuja cada papel y cada objeto del
// bono. Son funciones puras que devuelven HTML: Astro las usa para pintar el
// primer estado en el servidor y el script de la ventanilla las usa después.
// Todo el texto sale de src/data (nada lo escribe la persona), y igual se escapa.
import { PASOS, PERSONAS, PREST, PROFS, VIGENCIA_DIAS, montos, pesos, prof, type Profesional } from '../../data/mesa/bono';
import type { Bono, Compra } from './estado';

export const esc = (s: string | number) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/* ---------- fechas ---------- */

const desdeISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
const dmy = (f: Date) => `${String(f.getDate()).padStart(2, '0')}-${String(f.getMonth() + 1).padStart(2, '0')}-${f.getFullYear()}`;
export const fechaCorta = (iso: string) => dmy(desdeISO(iso));

export function vigencia(b: Bono, hoy: string) {
  const quedan = VIGENCIA_DIAS - Math.round((desdeISO(hoy).getTime() - desdeISO(b.fecha).getTime()) / 864e5);
  const hasta = desdeISO(b.fecha);
  hasta.setDate(hasta.getDate() + VIGENCIA_DIAS);
  const base = { quedan, hasta: dmy(hasta) };
  if (b.devuelto) return { ...base, txt: 'Devuelto', corto: 'Devuelto', cls: 'dev' };
  if (quedan > 1) return { ...base, txt: `Le quedan ${quedan} días`, corto: `${quedan} días`, cls: quedan <= 7 ? 'pronto' : 'ok' };
  if (quedan === 1) return { ...base, txt: 'Le queda 1 día', corto: '1 día', cls: 'pronto' };
  if (quedan === 0) return { ...base, txt: 'Vence hoy', corto: 'Vence hoy', cls: 'pronto' };
  return { ...base, txt: 'Vencido. Puede pedir la devolución', corto: 'Vencido', cls: 'vencido' };
}

/* ---------- piezas ---------- */

interface OpChip {
  sub?: string;
  on?: boolean;
  /** Es algo que usted dice: va entre comillas. */
  voz?: boolean;
}
export const chip = (a: string, v: string | number, txt: string, o: OpChip = {}) =>
  `<button type="button" class="mz-chip${o.voz ? ' voz' : ''}" data-a="${a}" data-v="${esc(v)}"${o.on === undefined ? '' : ` aria-pressed="${o.on}"`}>${esc(txt)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`;

/** Pestaña del papel: entregar va hacia la ventanilla; llevar, hacia su carpeta. */
export function pestana(tipo: 'entregar' | 'llevar', texto: string, oficina = false) {
  const arriba = (tipo === 'entregar') !== oficina;
  return `<button type="button" class="mz-pestana ${arriba ? 'arriba' : 'abajo'}" data-a="${tipo}"><span aria-hidden="true">${arriba ? '↑' : '↓'}</span> ${esc(texto)}</button>`;
}

const fila = (dt: string, dd: string, fuerte = false) =>
  `<div class="mz-fila${fuerte ? ' fuerte' : ''}"><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`;

/** Fila que se puede tocar para cambiarla. dd ya viene escapado. */
const filaBtn = (k: string, dt: string, dd: string | null, activa: boolean) =>
  `<div class="mz-fila"><dt>${esc(dt)}</dt><dd><button type="button" class="mz-enlace${activa ? ' activa' : ''}" data-a="editar" data-v="${k}">${
    dd || '<span class="mz-vacio">Falta</span>'
  }<span class="mz-sr">. Cambiar</span></button></dd></div>`;

const profYLugar = (p: Profesional) => `${esc(p.nombre)}<br><small>${esc(p.centro)}</small>`;

/* ---------- pasos del bono ---------- */

export function pasos(c: Compra) {
  return PASOS.map((p, i) => {
    const n = i + 1;
    const hecho = c.paso > n || !!c.pagado;
    const ahora = c.paso === n && !c.pagado;
    return `<li style="--ph:${p.h}"${ahora ? ' aria-current="step"' : ''}${hecho ? ' class="hecho"' : ''}><span class="mz-sr">Paso ${n} de 3: </span><span class="mz-paso-forma" aria-hidden="true">${
      hecho ? '✓' : `<svg width="14" height="14" viewBox="0 0 14 14" fill="hsl(${p.h} 65% 38%)">${p.forma}</svg>`
    }</span><span class="mz-paso-n" aria-hidden="true">${n}.</span> <span class="mz-paso-txt">${esc(p.nombre)}</span><span class="mz-sr">${hecho ? ', listo' : ahora ? ', luz ' + p.luz : ''}</span></li>`;
  }).join('');
}

/* ---------- papel del bono ---------- */

export function papelBorrador(c: Compra, hoy: string, listo: boolean) {
  const pr = c.prof ? prof(c.prof) : null;
  const ed = c.editando;
  return `<article class="mz-papel mz-movible" aria-labelledby="papel-bono">
    <div class="mz-papel-cab"><h2 id="papel-bono">Bono de atención de salud</h2><span class="mz-sello borrador">Borrador</span></div>
    <dl>
      ${fila('Fecha de emisión', fechaCorta(hoy))}
      ${fila('Grupo de ingreso', 'B')}
      ${filaBtn('quien', 'Para quién', c.quien && esc(PERSONAS[c.quien].nombre), ed === 'quien')}
      ${filaBtn('prest', 'Prestación', c.prest && esc(PREST[c.prest].nombre), ed === 'prest')}
      ${filaBtn('prof', 'Profesional y lugar', pr && profYLugar(pr), ed === 'entrada')}
    </dl>
    <p class="mz-mini">El código y los montos los pone la ventanilla. Usted no necesita saber el código.</p>
    ${listo ? pestana('entregar', 'Toque aquí o arrastre hacia la ventanilla para entregar') : ''}
  </article>`;
}

export function papelValores(c: Compra) {
  const pr = prof(c.prof!);
  const p = PREST[c.prest!];
  const m = montos(c.prest!, pr.nivel);
  const ed = c.editando;
  return `<article class="mz-papel mz-movible mz-llegando" aria-labelledby="papel-bono">
    <div class="mz-papel-cab"><h2 id="papel-bono">Bono de atención de salud</h2><span class="mz-sello ok">Revisado</span></div>
    <dl>
      ${filaBtn('quien', 'Para quién', esc(PERSONAS[c.quien!].nombre), ed === 'quien')}
      ${filaBtn('prest', 'Prestación', esc(p.nombre), ed === 'prest')}
      ${fila('Código', p.cod ?? 'De ejemplo')}
      ${filaBtn('prof', 'Profesional y lugar', profYLugar(pr), ed === 'entrada')}
      ${fila('Nivel del prestador', `${pr.nivel} de 3`)}
      ${fila('Valor total', pesos(m.total))}
      ${fila('Fonasa pone', pesos(m.fonasa), true)}
      ${fila('Usted paga', pesos(m.usted), true)}
    </dl>
    <p class="mz-mini">El nivel cambia el precio. Nivel 1 es el más barato y nivel 3 el más caro.</p>
  </article>`;
}

/** El bono ya pagado (o su copia), con los campos y el orden del bono real. */
export function bonoPapel(b: Bono, hoy: string, { copia = false, clase = '', oficina = false } = {}) {
  const pr = prof(b.prof);
  const p = PREST[b.prest];
  const m = montos(b.prest, pr.nivel);
  const per = PERSONAS[b.quien];
  const v = vigencia(b, hoy);
  const id = `bono-${b.folio}`;
  return `<article class="mz-papel mz-movible mz-bono ${clase}" data-pdf="${esc(`bono-${b.folio}${copia ? '-copia' : ''}`)}" aria-labelledby="${id}">
    <div class="mz-marca-agua" aria-hidden="true">DEMOSTRACIÓN<br>NO VÁLIDO</div>
    <div class="mz-papel-cab"><h2 id="${id}">Bono de atención de salud<span class="mz-sr"> ${esc(b.folio)}</span></h2><span class="mz-sello ${copia ? 'copia' : 'ok'}">${copia ? 'Copia' : 'Pagado'}</span></div>
    <dl>
      ${fila('N° de folio', esc(b.folio))}
      ${fila('Fecha de emisión', fechaCorta(b.fecha))}
      ${fila('Persona beneficiaria', esc(per.nombre))}
      ${fila('Edad', String(per.edad))}
      ${fila('Grupo de ingreso', 'B')}
    </dl>
    <div class="mz-tabla" role="region" aria-label="Detalle del bono ${esc(b.folio)}" tabindex="0"><table>
      <thead><tr><th>Código</th><th>Descripción</th><th class="num">Valor total</th><th class="num">Fonasa pone</th><th class="num">Usted paga</th></tr></thead>
      <tbody><tr><td>${esc(p.cod ?? 'Ejemplo')}</td><td>${esc(p.nombre)}</td><td class="num">${pesos(m.total)}</td><td class="num">${pesos(m.fonasa)}</td><td class="num"><b>${pesos(m.usted)}</b></td></tr></tbody>
    </table></div>
    <dl>
      ${fila('Profesional o institución', `${esc(pr.nombre)}<br><small>${esc(pr.centro)}, ${esc(pr.comuna)}</small>`)}
      ${fila('Nivel', String(pr.nivel))}
      ${fila('Fecha de atención', '__ / __ / ____')}
      ${fila('Vigente hasta', `${v.hasta}<br><span class="mz-vig ${v.cls}">${esc(v.txt)}</span>`)}
    </dl>
    <p class="mz-mini">"Fonasa pone" es la bonificación y "usted paga" es el valor a pagar. La fecha de atención y las firmas se completan en la consulta.</p>
    <div class="mz-firmas" aria-hidden="true"><span>Firma persona beneficiaria</span><span>Firma profesional o institución</span></div>
    ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevarlo en PDF', oficina)}
  </article>`;
}

/* ---------- chanchito ---------- */

export function chancho(prest: Compra['prest'], nivel: 1 | 2 | 3) {
  const m = montos(prest!, nivel);
  const pf = Math.round((100 * m.fonasa) / m.total);
  const mx = Math.max(m.fonasa, m.usted);
  const pila = (cx: number, v: number, fill: string) => {
    const n = Math.max(1, Math.round((7 * v) / mx));
    let o = '';
    for (let i = 0; i < n; i++) o += `<rect x="${cx - 17}" y="${150 - (i + 1) * 8}" width="34" height="9" rx="4.5" fill="${fill}" stroke="#5b2a36" stroke-width="1.2"/>`;
    return o;
  };
  return `<div class="mz-chancho"><svg viewBox="0 0 240 196" role="img" aria-label="Chanchito con ${pesos(m.total)}. Adentro, la pila de Fonasa tiene ${pesos(m.fonasa)}, el ${pf} por ciento, y la suya ${pesos(m.usted)}, el ${100 - pf} por ciento.">
    <defs><clipPath id="mz-panza"><ellipse cx="112" cy="110" rx="78" ry="52"/></clipPath>
    <pattern id="mz-rayas" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#9cc0ea"/><rect width="3" height="6" fill="#2f6bb0"/></pattern></defs>
    <ellipse cx="114" cy="186" rx="82" ry="7" fill="#000" opacity=".16"/>
    <g transform="rotate(-4 120 20)"><line x1="113" y1="36" x2="113" y2="58" stroke="#5a4320" stroke-width="1.5"/><rect x="58" y="6" width="114" height="30" rx="6" fill="#fffdf7" stroke="#5a4320" stroke-width="1.5"/><circle cx="68" cy="21" r="3" fill="#c9a57a"/><text x="118" y="27" text-anchor="middle" font-size="15" font-weight="700" fill="#1d232c" font-family="system-ui,sans-serif">Total ${pesos(m.total)}</text></g>
    <rect x="60" y="148" width="18" height="32" rx="8" fill="#e98ea2" stroke="#7d3546" stroke-width="2.5"/><rect x="86" y="152" width="18" height="28" rx="8" fill="#d97890" stroke="#7d3546" stroke-width="2.5"/>
    <rect x="128" y="152" width="18" height="28" rx="8" fill="#d97890" stroke="#7d3546" stroke-width="2.5"/><rect x="152" y="148" width="18" height="32" rx="8" fill="#e98ea2" stroke="#7d3546" stroke-width="2.5"/>
    <path d="M36 104c-16 0-18-16-7-17 8-1 8 9 1 9" fill="none" stroke="#7d3546" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="112" cy="110" rx="78" ry="52" fill="#f8c6d1"/>
    <g clip-path="url(#mz-panza)">${pila(94, m.fonasa, 'url(#mz-rayas)')}${pila(134, m.usted, '#e9a92b')}<ellipse cx="88" cy="84" rx="34" ry="14" fill="#fff" opacity=".35"/></g>
    <ellipse cx="112" cy="110" rx="78" ry="52" fill="none" stroke="#7d3546" stroke-width="3"/>
    <path d="M150 64l16-24 12 30z" fill="#f2a9b9" stroke="#7d3546" stroke-width="3" stroke-linejoin="round"/>
    <rect x="99" y="56" width="30" height="7" rx="3.5" fill="#7d3546"/>
    <circle cx="164" cy="94" r="4.5" fill="#3a1d24"/><circle cx="165.5" cy="92.5" r="1.4" fill="#fff"/>
    <circle cx="170" cy="118" r="7" fill="#f08aa0" opacity=".55"/>
    <rect x="182" y="96" width="26" height="30" rx="12" fill="#f2a9b9" stroke="#7d3546" stroke-width="3"/>
    <ellipse cx="191" cy="111" rx="2.6" ry="4.5" fill="#7d3546"/><ellipse cx="200" cy="111" rx="2.6" ry="4.5" fill="#7d3546"/>
  </svg>
  <div class="mz-etiqueta" aria-hidden="true"><span><i class="sw-fonasa"></i>Fonasa pone ${pesos(m.fonasa)} (${pf}%)</span><span><i class="sw-usted"></i>Usted pone ${pesos(m.usted)} (${100 - pf}%)</span></div></div>`;
}

/* ---------- lector y tarjeta ---------- */

const teclas = `<span class="mz-teclas" aria-hidden="true">${'<i></i>'.repeat(9)}</span>`;

/** Con monto: el lector se enciende y se toca para pagar. Sin monto: muestra un texto. */
export function lector(monto: number | null, texto = 'Sin cobros') {
  if (monto !== null)
    return `<button type="button" class="mz-lector activo" id="lector" data-a="pagar"><span class="mz-pantalla"><span class="mz-sr">Lector de tarjeta. </span>Usted paga<br>${pesos(monto)}<br>Acerque tarjeta<span class="mz-sr">. Pago de demostración con la tarjeta de ejemplo</span></span>${teclas}</button>`;
  return `<div class="mz-lector" id="lector"><span class="mz-pantalla"><span class="mz-sr">Lector de tarjeta: </span>${esc(texto)}</span>${teclas}</div>`;
}

export const tarjeta = () =>
  `<div class="mz-tarjeta" id="tarjeta" aria-hidden="true"><span>Tarjeta de ejemplo</span><small>Demostración</small></div>`;

/* ---------- mazo de profesionales ---------- */

export function cara(seed: number) {
  const piel = ['#f1c9a5', '#e0ac83', '#c68d63', '#9a6643'][seed % 4];
  const pelo = ['#2b1d16', '#5a3a22', '#8b8b8b', '#b9853e', '#1b1b1b'][seed % 5];
  const ropa = ['#3a6aa6', '#3f8f5a', '#7a4f9a', '#b0563a', '#2f7f86'][seed % 5];
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${seed % 3 === 1 ? `<rect x="15" y="16" width="34" height="34" rx="12" fill="${pelo}"/>` : ''}<path d="M10 64Q12 46 32 45Q52 46 54 64Z" fill="${ropa}"/><circle cx="32" cy="28" r="13" fill="${piel}"/><path d="M19 27Q19 13 32 13Q45 13 45 27Q42 19 32 19Q23 19 19 27Z" fill="${pelo}"/><circle cx="27.5" cy="29" r="1.5" fill="#222"/><circle cx="36.5" cy="29" r="1.5" fill="#222"/><path d="M28 34Q32 37 36 34" stroke="#222" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
}

/** Profesionales de la prestación elegida, filtrados por comuna. */
export function delMazo(c: Compra) {
  const todos = PROFS.filter((p) => p.prest === c.prest);
  const comunas = [...new Set(todos.map((p) => p.comuna))];
  const comuna = c.comuna && comunas.includes(c.comuna) ? c.comuna : null;
  const lista = todos.filter((p) => !comuna || p.comuna === comuna);
  const n = lista.length;
  const i = ((c.idx % n) + n) % n;
  return { lista, comunas, comuna, n, i, arriba: lista[i] };
}

export function mazo(c: Compra) {
  const { comunas, comuna, n, i, arriba } = delMazo(c);
  const tarjetaProf = (p: Profesional) => {
    const m = montos(p.prest, p.nivel);
    return `<article class="mz-prof" id="prof-top" aria-labelledby="prof-nombre" aria-describedby="prof-cuenta">
      <div class="mz-cara">${cara(p.cara)}</div>
      <h3 id="prof-nombre">${esc(p.nombre)}</h3>
      <p>${esc(PREST[p.prest].esp)}</p><p>${esc(p.centro)}, ${esc(p.comuna)}</p>
      <div class="mz-precio"><span><small>Usted paga</small><br><b>${pesos(m.usted)}</b></span><span class="mz-nivel">Nivel ${p.nivel} · Fonasa pone ${pesos(m.fonasa)}</span></div>
    </article>`;
  };
  // Las de atrás casi no se ven: van como reverso, sin contenido (más liviano).
  const atras = [1, 2].filter((k) => n > k);
  const enMesa = c.mesa.includes(arriba.id);
  let h = `<div class="mz-filtro" role="group" aria-label="Red en convenio, por comuna"><span aria-hidden="true">Red en convenio, por comuna:</span>${chip('comuna', '', 'Todas', { on: !comuna })}${comunas
    .map((co) => chip('comuna', co, co, { on: comuna === co }))
    .join('')}</div>
  <div class="mz-mazo">${atras
    .reverse()
    .map((k) => `<div class="mz-prof ${k === 1 ? 'atras' : 'atras2'}" aria-hidden="true"></div>`)
    .join('')}${tarjetaProf(arriba)}</div>
  <div class="mz-mazo-ctrl"><span class="mz-mazo-cuenta" id="prof-cuenta">Tarjeta ${i + 1} de ${n}<span aria-hidden="true"> · deslice para pasar</span></span>
    <button type="button" class="mz-btn s f" data-a="mazo" data-v="-1" aria-label="Tarjeta anterior">‹</button>
    <button type="button" class="mz-btn s f" data-a="mazo" data-v="1" aria-label="Tarjeta siguiente">›</button>
    <button type="button" class="mz-btn s" data-a="dejar" data-v="${arriba.id}"${enMesa || c.mesa.length >= 3 ? ' disabled' : ''}>${enMesa ? 'Ya está en la mesa' : 'Dejar en la mesa'}</button>
    <button type="button" class="mz-btn p" data-a="prof" data-v="${arriba.id}">Elegir</button></div>`;
  if (c.mesa.length) {
    const ms = c.mesa.map(prof);
    const min = Math.min(...ms.map((p) => montos(p.prest, p.nivel).usted));
    h += `<div class="mz-comparar"><h3>En su mesa para comparar</h3><ul>${ms
      .map((p, k) => {
        const m = montos(p.prest, p.nivel);
        return `<li class="mz-mini-prof" style="--rot:${[-1.5, 1, -0.5][k]}deg"><div class="mz-cara">${cara(p.cara)}</div>${
          ms.length > 1 && m.usted === min ? '<span class="mz-tag">La más barata</span>' : ''
        }<span>${esc(p.nombre)}</span><span>${esc(p.centro)}</span><span>Nivel ${p.nivel}</span><span>Usted paga <b>${pesos(m.usted)}</b></span><button type="button" class="mz-btn p" data-a="prof" data-v="${p.id}">Elegir<span class="mz-sr"> a ${esc(p.nombre)}</span></button><button type="button" class="mz-btn s" data-a="quitar" data-v="${p.id}">Quitar<span class="mz-sr"> a ${esc(p.nombre)}</span></button></li>`;
      })
      .join('')}</ul></div>`;
  }
  return h;
}

/* ---------- pila de bonos (copia y devolución) ---------- */

export function pila(bonos: Bono[], hoy: string, accion: string, { elegido = '', soloVigentes = false, comprar = '' } = {}) {
  const l = bonos.filter((b) => b.folio !== elegido);
  if (!l.length)
    return elegido ? '' : `<p class="mz-vacia">Todavía no tiene bonos. Compre uno en la ventanilla <a href="${esc(comprar)}">Comprar bono</a>.</p>`;
  return `<ul class="mz-pila" aria-label="Pila de bonos">${l
    .map((b, k) => {
      const m = montos(b.prest, prof(b.prof).nivel);
      const v = vigencia(b, hoy);
      const off = soloVigentes && b.devuelto;
      return `<li><button type="button" class="mz-hoja" style="--rot:${[-1.2, 0.8, -0.4, 1.1, -0.9][k % 5]}deg;--d:${k * 90}ms" data-a="${accion}" data-v="${esc(b.folio)}"${off ? ' disabled' : ''}><b>Bono ${esc(b.folio)} · ${pesos(m.usted)}</b><small>${esc(PREST[b.prest].esp)} · ${esc(PERSONAS[b.quien].corto)} · ${fechaCorta(b.fecha)}</small><em class="mz-vig ${v.cls}"><span class="mz-sr">. </span>${esc(v.corto)}</em></button></li>`;
    })
    .join('')}</ul>`;
}

/** Solicitud de devolución: borrador para entregar, o recibida para llevarse. */
export function solicitudDev(b: Bono, ok: boolean, oficina = false) {
  const m = montos(b.prest, prof(b.prof).nivel);
  // Recibida, el comprobante que se lleva es el cheque (fase 5): la solicitud queda en la mesa.
  return `<article class="mz-papel${ok ? '' : ' mz-movible'}" aria-labelledby="papel-dev">
    <div class="mz-papel-cab"><h2 id="papel-dev">Solicitud de devolución</h2><span class="mz-sello ${ok ? 'ok' : 'borrador'}">${ok ? 'Recibida' : 'Borrador'}</span></div>
    <dl>
      ${fila('Bono', esc(b.folio))}
      ${fila('Persona beneficiaria', esc(PERSONAS[b.quien].nombre))}
      ${fila('Prestación', esc(PREST[b.prest].nombre))}
      ${fila('Comprado el', fechaCorta(b.fecha))}
      ${fila('Se le devuelve', pesos(m.usted), true)}
    </dl>
    <p class="mz-mini">Demostración. En el sitio real se pide una cuenta para el depósito. Aquí no se pide nada.</p>
    ${ok ? '' : pestana('entregar', 'Toque aquí o arrastre hacia la ventanilla para entregar', oficina)}
  </article>`;
}

/* ---------- fase 5: timbre de certificado, cheque y lector que devuelve ---------- */

/**
 * Timbre redondo que se estampa al llegar un certificado: dice
 * "Demostración" y la fecha. No imita el sello de Fonasa. `data-linea` lo
 * pasa al PDF.
 */
export function timbreRedondo(hoy: string) {
  const f = fechaCorta(hoy);
  return `<div class="mz-timbre-redondo" role="img" aria-label="Timbre de demostración, ${esc(f)}" data-linea="Timbre: demostración, no válido, ${esc(f)}">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="mz-arco" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="60" cy="60" r="35" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <text font-size="11" font-weight="700" fill="currentColor"><textPath href="#mz-arco" textLength="276" lengthAdjust="spacing">DEMOSTRACIÓN · NO VÁLIDO · DEMOSTRACIÓN · NO VÁLIDO ·</textPath></text>
      <text x="60" y="55" text-anchor="middle" font-size="9" font-weight="700" letter-spacing="1" fill="currentColor">CONCEPTO</text>
      <text x="60" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${esc(f)}</text>
    </svg>
  </div>`;
}

/** Pie de un certificado: la nota chica a la izquierda y el timbre a la derecha. */
export const pieCertificado = (hoy: string, nota = 'Datos de ejemplo.') =>
  `<div class="mz-pie-cert"><p class="mz-mini">${esc(nota)}</p>${timbreRedondo(hoy)}</div>`;

const UNI = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

function hastaMil(n: number) {
  if (n === 100) return 'cien';
  const r = n % 100;
  const resto = r < 30 ? UNI[r] : DEC[Math.floor(r / 10)] + (r % 10 ? ' y ' + UNI[r % 10] : '');
  return [CEN[Math.floor(n / 100)], resto].filter(Boolean).join(' ');
}
// "uno" antes de "mil", "millones" o "pesos" se dice "un" (y "veintiuno", "veintiún").
const apocope = (s: string) => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');

/** Monto en palabras, como en un cheque: 7440 → "Siete mil cuatrocientos cuarenta pesos". */
export function enPalabras(n: number) {
  if (!n) return 'Cero pesos';
  const mill = Math.floor(n / 1e6);
  const miles = Math.floor(n / 1e3) % 1e3;
  const resto = n % 1e3;
  const partes: string[] = [];
  if (mill) partes.push(mill === 1 ? 'un millón' : apocope(hastaMil(mill)) + ' millones');
  if (miles) partes.push(miles === 1 ? 'mil' : apocope(hastaMil(miles)) + ' mil');
  if (resto) partes.push(apocope(hastaMil(resto)));
  const s = partes.join(' ') + (mill && !miles && !resto ? ' de pesos' : ' pesos');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** El lector, cuando la plata vuelve: lo dice en voz alta (role="status"). */
export const lectorDevuelve = (monto: number) =>
  `<div class="mz-fila-lector"><div class="mz-lector devuelve" id="lector"><span class="mz-pantalla" role="status"><span class="mz-sr">Lector de tarjeta: </span>Le devolvemos<br>${pesos(monto)}</span>${teclas}</div></div>`;

/** Cheque de demostración que cae por la ranura y se lleva a la carpeta. */
export function cheque(monto: number, folio: string, hoy: string, oficina = false) {
  return `<article class="mz-papel mz-cheque mz-movible mz-cae" aria-labelledby="papel-cheque" data-pdf="${esc(`cheque-${folio}`)}">
    <div class="mz-papel-cab"><h2 id="papel-cheque">Cheque de demostración</h2><span class="mz-sello ok">No cobrable</span></div>
    <dl>
      ${fila('Páguese a', esc(PERSONAS.ana.nombre))}
      ${fila('La suma de', pesos(monto), true)}
      ${fila('En palabras', esc(enPalabras(monto)))}
      ${fila('Fecha', fechaCorta(hoy))}
      ${fila('Folio', esc(folio))}
    </dl>
    <p class="mz-cheque-linea" aria-hidden="true">0000 1234 · DEMOSTRACIÓN</p>
    <p class="mz-mini">No es un cheque real y el monto es de ejemplo. En el sitio real la devolución se deposita en su cuenta.</p>
    ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevar el cheque', oficina)}
  </article>`;
}

/** Lo que se le devuelve por un bono: lo que pagó usted. */
export const devuelveBono = (b: Bono) => montos(b.prest, prof(b.prof).nivel).usted;
