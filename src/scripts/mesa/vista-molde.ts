// Concepto Fonasa, formato mesa: las ventanillas de molde (fase 3) y las
// cuatro con flujo propio (certificado de afiliación, de cotizaciones, mis
// cargas y afiliarse). Funciones puras, como vista-bono.ts: el servidor pinta
// el primer momento y el navegador los siguientes. Textos del prototipo
// (lineaGen, contGen, contCertificado, contCotizaciones, contCargas,
// contAfiliarse). Los moldes:
//   sol   solicitud: preguntas, entregar, comprobante con timbre "Ingresada"
//   con   consulta: preguntas (si hay) y papel con timbres de avance
//   pago  pago: preguntas, lector y comprobante; con talonario, el cupón se corta
//   cert  certificado: preguntas (si hay) y papel para llevarse
import { PERSONAS, pesos, type PersonaId } from '../../data/mesa/bono';
import { EN_PLANO, FUERA_DEL_PLANO } from '../../data/mesa/comunas';
import { ROLES } from '../../data/mesa/salas';
import type { Pregunta, Tramite } from '../../data/mesa/tramites';
import type { Estado } from './estado';
import type { Tramo } from './ident';
import { cheque, chip as ficha, esc, fechaCorta, lector, lectorDevuelve, pestana, pieCertificado, tarjeta } from './papeles';
import type { Vista } from './vista-bono';

/** Lo que pasa en una ventanilla mientras se usa (no se guarda al salir). */
export interface Momento {
  /** Respuestas: clave de la pregunta → opción elegida. */
  r: Record<string, string>;
  /** Solicitud entregada. */
  ok: boolean;
  /** Pago hecho. */
  pagado: boolean;
  folio: string | null;
  /** Texto del lector mientras se paga. */
  lector?: string;
  /** Flujos propios: para quién es el certificado, o cuántos meses. */
  elegido?: string;
}

export const nuevoMomento = (): Momento => ({ r: {}, ok: false, pagado: false, folio: null });

/** Ventanillas con flujo propio (no son de molde). */
export const PROPIOS = ['certificado', 'cotizaciones', 'cargas', 'afiliarse'];

const LUZ = { h: 40, intensidad: 0.3 };
const LUZ_OFICINA = { h: 205, intensidad: 0.3 };
const luzDe = (t: Tramite) => (t.sala === 'prestador' || t.sala === 'empleador' ? LUZ_OFICINA : LUZ);
const enOficina = (t: Tramite) => t.sala === 'prestador' || t.sala === 'empleador';

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const chip = (a: string, v: string, txt: string, voz = false) => ficha(a, v, txt, { voz });
const fila = (dt: string, dd: string, fuerte = false) =>
  `<div class="mz-fila${fuerte ? ' fuerte' : ''}"><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`;
const filas = (a: [string, string][], sub: (s: string) => string = (s) => s) => a.map(([l, v]) => fila(l, esc(sub(v)))).join('');
const marca = `<div class="mz-marca-agua" aria-hidden="true">DEMOSTRACIÓN<br>NO VÁLIDO</div>`;
const cab = (id: string, titulo: string, sello: string, clase: string) =>
  `<div class="mz-papel-cab"><h2 id="${id}">${esc(titulo)}</h2><span class="mz-sello ${clase}">${esc(sello)}</span></div>`;

/** Quién pide: el nombre de la beneficiaria, o el prestador o el empleador de ejemplo. */
function identidad(t: Tramite): [string, string][] {
  if (t.sala === 'prestador') return [['Prestador', ROLES.prestador.quien]];
  if (t.sala === 'empleador') return [['Empleador', ROLES.empleador.quien]];
  // En el hall, las ventanillas públicas no necesitan saber quién es.
  return t.publico ? [] : [['Nombre', PERSONAS.ana.nombre]];
}

/**
 * Fase 5: solicitudes en que vuelve plata. Al recibirlas, el lector dice
 * cuánto y cae un cheque de demostración. Montos de ejemplo.
 */
const DEVUELVE: Record<string, (r: Record<string, string>) => number> = {
  // Recuperar lo pagado a una Isapre: un mes de ejemplo por cada mes atrás.
  isapre: (r) => 38500 * (({ 'el mes pasado': 1, 'hace dos meses': 2, 'hace tres meses': 3 } as Record<string, number>)[r.mes] ?? 1),
  // Lo pagado de más: solo la suya o varias personas juntas.
  exceso: (r) => (r.modo === 'Varias juntas' ? 64900 : 12630),
};
export const devuelve = (t: Tramite, m: Momento) => (DEVUELVE[t.id] ? DEVUELVE[t.id](m.r) : null);

const pendiente = (t: Tramite, m: Momento): Pregunta | undefined => (t.molde?.preg ?? []).find((p) => !m.r[p.k]);

/** Filas de las preguntas ya contestadas: se tocan para cambiarlas. */
const filasPreg = (t: Tramite, m: Momento) =>
  (t.molde?.preg ?? [])
    .map((p) =>
      fila(
        p.l,
        m.r[p.k]
          ? `<button type="button" class="mz-enlace" data-a="gedit" data-v="${esc(p.k)}">${esc(mayus(m.r[p.k]))}<span class="mz-sr">. Cambiar</span></button>`
          : '<span class="mz-vacio">Falta</span>',
      ),
    )
    .join('');

/**
 * El plano de Santiago, cuando la comuna se contesta en él. El dibujo no viaja
 * en el JavaScript: lo pone el servidor (vista-plano.ts) y molde.ts lo guarda
 * entre una repintada y otra.
 */
const plano = () => `<article class="mz-papel mz-plano" aria-labelledby="papel-molde">
    ${cab('papel-molde', 'Plano de Santiago', 'Elija su comuna', 'borrador')}
    <div class="mz-plano-caja"></div>
    <p class="mz-mini">Dibujo de Dicarch para orientarse, no es un mapa oficial. Las otras ${FUERA_DEL_PLANO.length} comunas de la región están en la lista.</p>
  </article>`;

/** La lista de las 52 comunas, para quien no la encuentra en el plano o prefiere leer. */
function listaComunas(p: Pregunta) {
  const grupo = (titulo: string, nombres: string[]) =>
    `<p class="mz-lista-t">${titulo}</p><div class="mz-lista-ops">${nombres.map((n) => chip('gres', `${p.k}:${p.ops.indexOf(n)}`, n)).join('')}</div>`;
  return `<details class="mz-lista-com"><summary>Elegir de la lista de comunas</summary>${grupo('En el plano', EN_PLANO)}${grupo('Fuera del plano', FUERA_DEL_PLANO)}</details>`;
}

/** Timbres de avance. `ahora`: el paso actual se estampa hoy. */
export function timbres(seg: string[], at: number) {
  return `<ol class="mz-timbres" aria-label="Avance">${seg
    .map((x, i) => {
      const cls = i < at ? 'hecho' : i === at ? 'hoy' : '';
      const nota = i < at ? 'Listo' : i === at ? 'Hoy' : '';
      return `<li class="mz-timbre ${cls}">${esc(x)}${nota ? `<small>${nota}</small>` : '<span class="mz-sr">, pendiente</span>'}</li>`;
    })
    .join('')}</ol>`;
}

function talonario(n: number, pagadas: number, pagadoHoy: boolean) {
  const cupones = Array.from({ length: n }, (_, i) => {
    const hoy = i === pagadas && !pagadoHoy;
    const cls = i < pagadas ? 'pagada' : hoy ? 'hoy' : '';
    return `<li class="mz-cup ${cls}">${i < pagadas ? 'Pagada' : hoy ? 'Este<br>mes' : `Cuota<br>${i + 1}`}</li>`;
  }).join('');
  return `<section class="mz-talonario" aria-labelledby="tal-titulo"><h2 id="tal-titulo">Talonario del préstamo</h2>
    <ol class="mz-cupones" aria-label="${n} cupones, ${pagadas} pagados">${cupones}</ol>
    <p class="mz-mini">${pagadas} de ${n} cuotas pagadas. Datos de ejemplo.</p></section>`;
}

const filaLector = (monto: number | null, texto: string | undefined, nota: string) =>
  `<div class="mz-fila-lector">${tarjeta()}${lector(texto ? null : monto, texto)}</div><p class="mz-nota">${esc(nota)}</p>`;

/* ---------- molde ---------- */

function lineaMolde(t: Tramite, m: Momento, e: Estado) {
  const g = t.molde!;
  if (m.lector === 'Procesando…') return 'Un momento, por favor…';
  const pend = pendiente(t, m);
  if (pend) return (g.intro && !Object.keys(m.r).length ? g.intro + ' ' : '') + pend.q;
  if (g.tipo === 'sol') {
    if (!m.ok) return 'Por favor, revise sus datos. ¿Está todo correcto?';
    const vuelve = devuelve(t, m);
    if (vuelve) return `Recibido. Se le devuelven ${pesos(vuelve)}. Aquí tiene un cheque de demostración para su carpeta.`;
    return g.cierre || 'Recibido. Su solicitud quedó ingresada con su folio. Puede guardar el comprobante en su carpeta.';
  }
  if (g.tipo === 'pago' && g.talonario) {
    if (m.pagado) return 'El pago quedó registrado. Aquí tiene el cupón; puede guardarlo en su carpeta.';
    const pag = e.cuotas[t.id] ?? 0;
    return pag >= g.talonario ? 'Usted ya pagó todas las cuotas de este préstamo.' : `Corresponde pagar la cuota ${pag + 1}. Cuando lo desee, acerque su tarjeta al lector.`;
  }
  if (g.tipo === 'pago') return m.pagado ? 'El pago quedó registrado. Puede guardar el comprobante en su carpeta.' : 'Cuando lo desee, acerque su tarjeta al lector.';
  return g.dice || 'Aquí tiene su documento. Si lo necesita en PDF, puede guardarlo en su carpeta.';
}

/** Monto que el lector cobra ahora, si hay algo que pagar. */
export function montoMolde(t: Tramite, m: Momento, e: Estado) {
  const g = t.molde;
  if (!g || g.tipo !== 'pago' || m.pagado || m.lector || pendiente(t, m)) return null;
  if (g.talonario && (e.cuotas[t.id] ?? 0) >= g.talonario) return null;
  return g.monto ?? null;
}

function contMolde(t: Tramite, m: Momento, e: Estado, hoy: string) {
  const g = t.molde!;
  const of = enOficina(t);
  const pend = pendiente(t, m);
  const sub = (s: string) => s.replace('{comuna}', m.r.comuna ?? '');
  const id = identidad(t);
  const pdf = `${t.slug}${m.folio ? '-' + m.folio : ''}`;
  const fecha = fila('Fecha', fechaCorta(hoy));

  if (g.tipo === 'sol') {
    const listo = !pend;
    // Si vuelve plata, el comprobante que se lleva es el cheque: la solicitud queda en la mesa.
    const vuelve = m.ok ? devuelve(t, m) : null;
    const lleva = m.ok && !vuelve;
    const papel = `<article class="mz-papel${vuelve ? '' : ' mz-movible'}${lleva ? ' mz-llegando' : ''}" aria-labelledby="papel-molde"${lleva ? ` data-pdf="${esc(pdf)}"` : ''}>
      ${cab('papel-molde', t.nombre, m.ok ? 'Recibida' : 'Borrador', m.ok ? 'ok' : 'borrador')}
      <dl>${filas(id)}${filasPreg(t, m)}${filas(g.campos ?? [], sub)}${fecha}${m.ok ? fila('Folio', esc(m.folio!)) : ''}</dl>
      ${m.ok ? timbres(['Ingresada', 'En revisión', 'Resuelta'], 0) : ''}
      <p class="mz-mini">${m.ok ? 'Quedó ingresada. Demostración: no se envió nada.' : 'Demostración. Nada de esto se envía.'}</p>
      ${lleva ? pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevar el comprobante', of) : m.ok ? '' : listo ? pestana('entregar', 'Toque aquí o arrastre hacia la ventanilla para entregar', of) : ''}
    </article>`;
    return vuelve ? papel + lectorDevuelve(vuelve) + cheque(vuelve, `CH-${m.folio!.replace(/\D/g, '')}`, hoy, of) : papel;
  }

  if (g.tipo === 'pago' && g.talonario) {
    const n = g.talonario;
    const pag = e.cuotas[t.id] ?? 0;
    if (!m.pagado) {
      if (pag >= n) return talonario(n, pag, false);
      return (
        talonario(n, pag, false) +
        filaLector(montoMolde(t, m, e), m.lector, `Pague la cuota ${pag + 1} en el lector y el cupón se corta del talonario. Es un pago de demostración, así que no se cobra nada.`)
      );
    }
    return `${talonario(n, pag, true)}
      <article class="mz-papel mz-movible mz-cupon mz-llegando" aria-labelledby="papel-molde" data-pdf="${esc(pdf)}">${marca}
        ${cab('papel-molde', `Cupón pagado · cuota ${pag} de ${n}`, 'Pagado', 'ok')}
        <dl>${filas(id)}${fila('Concepto', esc(g.concepto!))}${fila('Pagó', pesos(g.monto!), true)}${fila('Folio', esc(m.folio!))}${fecha}</dl>
        ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevar el cupón', of)}
      </article>`;
  }

  if (g.tipo === 'pago') {
    if (pend || !m.pagado) {
      const papel = `<article class="mz-papel" aria-labelledby="papel-molde">${cab('papel-molde', t.nombre, 'Por pagar', 'borrador')}
        <dl>${filas(id)}${filasPreg(t, m)}${pend ? '' : fila('Concepto', esc(g.concepto!)) + fila('Usted paga', pesos(g.monto!), true)}</dl>${pend ? '' : '<p class="mz-mini">Monto de ejemplo.</p>'}</article>`;
      if (pend) return papel;
      return papel + filaLector(montoMolde(t, m, e), m.lector, 'Arrastre la tarjeta al lector o toque el lector. Es un pago de demostración, así que no se cobra nada.');
    }
    return `<article class="mz-papel mz-movible mz-llegando" aria-labelledby="papel-molde" data-pdf="${esc(pdf)}">${marca}
      ${cab('papel-molde', `Comprobante · ${t.nombre}`, 'Pagado', 'ok')}
      <dl>${filas(id)}${filasPreg(t, m)}${fila('Concepto', esc(g.concepto!))}${fila('Pagó', pesos(g.monto!), true)}${fila('Folio', esc(m.folio!))}${fecha}</dl>
      ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevar el comprobante', of)}
    </article>`;
  }

  // Consulta o certificado.
  const sello = g.tipo === 'cert' ? 'Certificado' : 'Consulta';
  if (pend?.mapa) return plano();
  if (pend) return `<article class="mz-papel" aria-labelledby="papel-molde">${cab('papel-molde', t.nombre, sello, 'borrador')}<dl>${filas(id)}${filasPreg(t, m)}</dl></article>`;
  return `<article class="mz-papel mz-movible mz-llegando" aria-labelledby="papel-molde" data-pdf="${esc(t.slug)}">${g.tipo === 'cert' ? marca : ''}
    ${cab('papel-molde', t.nombre, g.tipo === 'cert' ? 'Vigente' : 'Al día', 'ok')}
    ${g.seg ? timbres(g.seg, g.at ?? 0) : ''}
    <dl>${filas(id)}${filasPreg(t, m)}${filas(g.campos ?? [], sub)}${fecha}</dl>
    ${g.tipo === 'cert' ? pieCertificado(hoy) : '<p class="mz-mini">Datos de ejemplo.</p>'}
    ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevarlo en PDF', of)}
  </article>`;
}

function respMolde(t: Tramite, m: Momento) {
  const pend = pendiente(t, m);
  if (pend?.mapa) return listaComunas(pend);
  if (pend) return pend.ops.map((o, i) => chip('gres', `${pend.k}:${i}`, mayus(o))).join('');
  if (t.molde!.tipo === 'sol' && !m.ok) return chip('entregar', '', 'Sí, está correcto', true);
  return '';
}

/* ---------- flujos propios ---------- */

const FOLIO_CERT: Record<PersonaId, string> = { ana: 'C-70411', tomas: 'C-71096' };

// Nombres fijos: formatear 24 fechas con toLocaleDateString hacía lento el toque.
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Los n meses anteriores al de hoy, del más reciente al más antiguo. */
function mesesAtras(hoy: string, n: number) {
  const [y, mo] = hoy.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const k = y * 12 + (mo - 1) - (i + 1);
    return `${MESES[k % 12]} de ${Math.floor(k / 12)}`;
  });
}

function propio(t: Tramite, m: Momento, hoy: string, tramo: Tramo): { dice: string; resp: string; cont: string } {
  const ana = PERSONAS.ana;
  if (t.id === 'certificado') {
    const quien = m.elegido as PersonaId | undefined;
    if (!quien)
      return {
        dice: '¿Para quién es el certificado?',
        resp: chip('cert', 'ana', 'Para mí', true) + chip('cert', 'tomas', 'Para Tomás', true),
        cont: '',
      };
    const per = PERSONAS[quien];
    return {
      dice: 'Aquí tiene su certificado. Está vigente e indica su tramo.',
      resp: '',
      cont: `<article class="mz-papel mz-movible mz-llegando" aria-labelledby="papel-molde" data-pdf="certificado-${quien}">${marca}
        ${cab('papel-molde', 'Certificado de afiliación', 'Vigente', 'ok')}
        <dl>${fila('Nombre', `<button type="button" class="mz-enlace" data-a="otrocert">${esc(per.nombre)}<span class="mz-sr">. Pedirlo para otra persona</span></button>`)}
        ${fila('Calidad', esc(per.tipo))}${fila('Tramo', tramo)}${fila('Estado', 'Afiliado vigente')}${fila('Fecha de emisión', fechaCorta(hoy))}${fila('Folio', FOLIO_CERT[quien])}</dl>
        ${pieCertificado(hoy)}
        ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevarlo en PDF')}
      </article>`,
    };
  }
  if (t.id === 'cotizaciones') {
    const n = Number(m.elegido);
    if (!n)
      return {
        dice: '¿De cuántos meses necesita el certificado?',
        resp: chip('cot', '6', 'Los últimos 6 meses', true) + chip('cot', '12', 'Los últimos 12', true) + chip('cot', '24', 'Los últimos 24', true),
        cont: '',
      };
    return {
      dice: 'Aquí tiene su certificado. Como las cargas no cotizan, incluye solo sus cotizaciones.',
      resp: '',
      cont: `<article class="mz-papel mz-movible mz-llegando" aria-labelledby="papel-molde" data-pdf="certificado-cotizaciones-${n}-meses">${marca}
        ${cab('papel-molde', 'Certificado de cotizaciones', `${n} meses`, 'ok')}
        <dl>${fila('Nombre', esc(ana.nombre))}${fila('Período', `<button type="button" class="mz-enlace" data-a="otrocot">Últimos ${n} meses<span class="mz-sr">. Cambiar</span></button>`)}${fila('Fecha de emisión', fechaCorta(hoy))}</dl>
        <div class="mz-tabla" role="region" aria-label="Meses del certificado" tabindex="0"><table><thead><tr><th>Mes</th><th>Empleador</th><th>Estado</th></tr></thead><tbody>
        ${mesesAtras(hoy, n)
          .map((mes) => `<tr><td>${esc(mayus(mes))}</td><td>Empleador de ejemplo</td><td>Registrada</td></tr>`)
          .join('')}</tbody></table></div>
        ${pieCertificado(hoy, 'Cada cotización es el 7% de su sueldo. En el certificado real aparece el monto de cada mes.')}
        ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevarlo en PDF')}
      </article>`,
    };
  }
  if (t.id === 'cargas') {
    const tomas = PERSONAS.tomas;
    return {
      dice: 'Usted tiene una carga inscrita: Tomás.',
      resp: '',
      cont: `<article class="mz-papel mz-movible mz-llegando" aria-labelledby="papel-molde" data-pdf="cargas">
        ${cab('papel-molde', 'Sus cargas', 'Vigente', 'ok')}
        <dl>${fila(tomas.nombre, `Hijo, ${tomas.edad} años`)}${fila('Estado', 'Vigente')}</dl>
        <p class="mz-mini">Con su carga inscrita, puede comprarle bonos y pedirle certificados en las otras ventanillas. Inscribir una carga nueva no está en este concepto.</p>
        ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevarlo en PDF')}
      </article>`,
    };
  }
  // afiliarse
  return {
    dice: 'Según su credencial, usted ya pertenece a Fonasa. Le dejo la información para afiliar a otra persona, por si la necesita.',
    resp: '',
    cont: `<article class="mz-papel mz-llegando" aria-labelledby="papel-afiliacion">
        ${cab('papel-afiliacion', 'Su afiliación', 'Vigente', 'ok')}
        <dl>${fila('Nombre', esc(ana.nombre))}${fila('Tramo', tramo)}${fila('Carga', 'Tomás, 7 años')}</dl>
        <p class="mz-mini">Usted ya está en Fonasa. Para afiliar a otra persona, ella tiene que entrar con su propia ClaveÚnica.</p>
      </article>
      <article class="mz-papel mz-movible mz-folleto" style="--fh:205" aria-labelledby="papel-molde" data-pdf="folleto-afiliarse">
        ${cab('papel-molde', 'Cómo se afilia otra persona', 'Folleto', 'ok')}
        <div class="mz-triptico">
          <section><h3>Dónde</h3><p>En línea, durante todo el año. También en sucursales de Fonasa y ChileAtiende, o por videoatención.</p></section>
          <section><h3>Cuándo responden</h3><p>La respuesta llega por correo en un máximo de tres días.</p></section>
          <section><h3>Sin ingresos</h3><p>Quien no recibe ingresos lo acredita en el consultorio de su domicilio o en el sitio de Fonasa.</p></section>
          <section><h3>Cargas</h3><p>Sus cargas también quedan cubiertas, en la red pública y en la privada.</p></section>
        </div>
        ${pestana('llevar', 'Toque aquí o arrastre a su carpeta para llevarlo en PDF')}
      </article>`,
  };
}

/* ---------- vista ---------- */

export function vistaMolde(t: Tramite, m: Momento, e: Estado, hoy: string, tramo: Tramo = 'B'): Vista {
  if (PROPIOS.includes(t.id)) return { ...propio(t, m, hoy, tramo), luz: luzDe(t) };
  return { dice: lineaMolde(t, m, e), resp: respMolde(t, m), cont: contMolde(t, m, e, hoy), luz: luzDe(t) };
}

export { pendiente };
