// Piezas comunes a los dos prototipos: íconos, ficha de trámite, rutas con
// "#" (el botón Volver del navegador funciona), tamaño de letra y modo oscuro.

const ICONOS = {
  persona: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  estetoscopio: '<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2a5 5 0 0 0 10 0v-2"/><circle cx="21" cy="12" r="2"/>',
  maletin: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  bono: '<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3zM14 4v16"/>',
  doc: '<path d="M6 2h8l4 4v16H6zM14 2v4h4M9 12h6M9 16h6"/>',
  familia: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 21v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1M14 21v-1a4 4 0 0 1 4-4h0a4 4 0 0 1 4 4v1"/>',
  corazon: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>',
  plata: '<circle cx="12" cy="12" r="9"/><path d="M15 9h-4a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9M12 7v2M12 15v2"/>',
  pin: '<path d="M12 22s7-7.2 7-12a7 7 0 0 0-14 0c0 4.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  linea: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  sucursal: '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>',
  telefono: '<path d="M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  flecha: '<path d="M9 6l6 6-6 6"/>',
  volver: '<path d="M15 6l-6 6 6 6"/>',
  pregunta: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.5"/>',
  lupa: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
};
const ico = (n, c = 'ico') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n] || ''}</svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const porId = (id) => T.find((t) => t.id === id);
const CANAL = { linea: 'En línea', sucursal: 'En una sucursal', telefono: 'Por teléfono: 600 360 3000' };

// Nombre simple + sigla entre paréntesis, para que la persona reconozca ambos.
const nombre = (t) => esc(t.nombre) + (t.sigla ? ` <span class="sigla">(${esc(t.sigla)})</span>` : '');

function filaTramite(t, href) {
  return `<li><a class="fila" href="${href}">
    <span class="fila-t">${nombre(t)}</span>
    <span class="fila-s">${esc(t.que)}</span>
    ${ico('flecha', 'ico flecha')}</a></li>`;
}

function ficha(t, volverHref, volverTexto) {
  const perfil = PERFILES.find((p) => p.id === t.perfil);
  const tema = TEMAS[t.perfil].find((x) => x.id === t.tema);
  const canales = t.canales
    ? t.canales.map((c) => `<li>${ico(c)}<span>${CANAL[c]}</span></li>`).join('')
    : '<li class="falta">Por confirmar con fonasa.cl</li>';
  const acceso = t.acceso ? `<p><strong>Para entrar en línea:</strong> ${t.acceso.join(' o ')}.</p>` : '';
  const lista = (xs) => xs.map((x) => `<li>${esc(x)}</li>`).join('');
  const ejemplo = '<span class="ejemplo">Texto de ejemplo para el prototipo</span>';
  return `
  <article class="ficha">
    <p class="miga"><a href="${volverHref}">${ico('volver')}${esc(volverTexto)}</a></p>
    <p class="tag">${esc(perfil.titulo)} · ${esc(tema.titulo)}</p>
    <h1 tabindex="-1">${nombre(t)}</h1>
    <p class="oficial">En fonasa.cl se llama: “${esc(t.oficial)}”</p>
    ${t.real ? '' : '<p class="aviso-proto">Esta ficha usa textos de ejemplo. Solo las fichas “Afiliarme a Fonasa”, “Cambiar la cuenta donde recibo los pagos” y “Pedir que me perdonen intereses” resumen el texto real.</p>'}
    <section><h2>Qué es</h2><p>${esc(t.que)}</p></section>
    <section><h2>Quién lo puede hacer</h2><p>${t.quien ? esc(t.quien) : ejemplo}</p></section>
    <section><h2>Qué necesitas</h2>${t.necesitas ? `<ul class="puntos">${lista(t.necesitas)}</ul>` : `<p>${ejemplo}</p>`}</section>
    <section><h2>Dónde lo haces</h2><ul class="canales">${canales}</ul>${acceso}</section>
    <section><h2>Paso a paso</h2>${t.pasos ? `<ol class="pasos">${lista(t.pasos)}</ol>` : `<p>${ejemplo}</p>`}</section>
    <p class="accion"><button type="button" class="boton" disabled>Hacer el trámite</button><span class="nota">Demostración: en el prototipo no se hace el trámite.</span></p>
    <aside class="planb">${ico('telefono')}<p><strong>¿No pudiste?</strong> Llama al 600 360 3000 o ve a una sucursal. Lleva tu carnet.</p></aside>
  </article>`;
}

// Tamaño de letra (A, A+, A++) y modo oscuro, con memoria.
function controles() {
  const raiz = document.documentElement;
  const tam = localStorage.getItem('proto-letra') || '0';
  raiz.dataset.letra = tam;
  document.querySelectorAll('[data-letra-btn]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.letraBtn === tam));
    b.addEventListener('click', () => {
      raiz.dataset.letra = b.dataset.letraBtn;
      localStorage.setItem('proto-letra', b.dataset.letraBtn);
      document.querySelectorAll('[data-letra-btn]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });
  const t = localStorage.getItem('proto-tema');
  if (t) raiz.dataset.tema = t;
  const btn = document.querySelector('.tema');
  const oscuro = () => (raiz.dataset.tema || (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro')) === 'oscuro';
  const rot = () => btn.setAttribute('aria-label', oscuro() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  rot();
  btn.addEventListener('click', () => { raiz.dataset.tema = oscuro() ? 'claro' : 'oscuro'; localStorage.setItem('proto-tema', raiz.dataset.tema); rot(); });
}

// Rutas con "#": cada pantalla es una dirección, así Volver funciona.
function rutas(pintar) {
  const vista = document.getElementById('vista');
  const ir = () => {
    const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    vista.innerHTML = pintar(partes);
    vista.classList.remove('entra'); void vista.offsetWidth; vista.classList.add('entra');
    const h = vista.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    scrollTo(0, 0);
  };
  addEventListener('hashchange', ir);
  ir();
}
