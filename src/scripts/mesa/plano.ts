// Concepto Fonasa, formato mesa: el plano de Santiago se mueve. Se carga solo
// en Sucursales y Fonasa en terreno.
// - Al pasar el mouse (o llegar con el teclado) la comuna se levanta con su
//   sombra y aparece su nombre. Una copia va en la capa de encima (así no se
//   vuelve a pintar todo el plano); debajo queda el hueco.
// - Con las flechas se pasa a la comuna vecina en esa dirección; Enter o
//   Espacio la eligen. Tocarla la elige (lo recibe molde.ts, como un botón).
// - En pantallas táctiles no hay "pasar por encima": la comuna baja sola.
import { $, RM } from './lugar';

const svg = $<SVGSVGElement>('.mz-plano-svg');

if (svg) {
  const comunas = [...svg.querySelectorAll<SVGPathElement>('.mz-cm')];
  const encima = svg.parentElement!.querySelector<SVGSVGElement>('.mz-plano-encima')!;
  const tip = document.createElement('div');
  tip.className = 'mz-plano-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.hidden = true;
  document.body.append(tip);

  let alzada: SVGPathElement | null = null;
  let copia: SVGPathElement | null = null;

  // Las comunas chicas se levantan un poco más, para que se note.
  const escala = new Map<SVGPathElement, string>();
  const escalaDe = (p: SVGPathElement) => {
    if (!escala.has(p)) {
      const b = p.getBBox();
      escala.set(p, (1 + Math.min(0.18, 10 / Math.max(b.width, b.height))).toFixed(3));
    }
    return escala.get(p)!;
  };

  function alzar(p: SVGPathElement | null, foco = false) {
    if (p === alzada) {
      copia?.classList.toggle('foco', foco);
      return;
    }
    alzada?.classList.remove('hueco');
    copia?.remove();
    copia = null;
    alzada = p;
    if (!p) return;
    copia = p.cloneNode(false) as SVGPathElement;
    for (const a of ['id', 'tabindex', 'role', 'aria-label', 'data-a', 'data-v']) copia.removeAttribute(a);
    copia.setAttribute('aria-hidden', 'true');
    copia.classList.add('alza');
    copia.classList.toggle('foco', foco);
    copia.style.setProperty('--s', escalaDe(p));
    encima.append(copia);
    p.classList.add('hueco');
  }

  function mostrarTip(p: SVGPathElement, x: number, y: number) {
    tip.innerHTML = '';
    tip.append(p.getAttribute('aria-label') ?? '');
    const z = document.createElement('small');
    z.textContent = p.dataset.z ?? '';
    tip.append(z);
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
    tip.hidden = false;
  }
  /** El nombre sobre el punto de la comuna (para el teclado). */
  function tipEnComuna(p: SVGPathElement) {
    const m = svg!.getScreenCTM();
    if (!m) return;
    mostrarTip(p, m.a * +p.dataset.x! + m.e, Math.min(m.d * +p.dataset.y! + m.f, copia?.getBoundingClientRect().top ?? Infinity) - 4);
  }
  function soltar() {
    alzar(null);
    tip.hidden = true;
  }
  const conTeclado = () => {
    const a = document.activeElement;
    return a instanceof SVGPathElement && svg!.contains(a) && a.matches(':focus-visible') ? a : null;
  };

  svg.addEventListener('pointermove', (e) => {
    const p = (e.target as Element).closest<SVGPathElement>('.mz-cm');
    if (!p || e.pointerType !== 'mouse') return;
    alzar(p);
    // El nombre va sobre la comuna levantada, sin taparla ni alejarse mucho del puntero.
    const arriba = copia!.getBoundingClientRect().top;
    mostrarTip(p, e.clientX, Math.max(arriba - 4, e.clientY - 70));
  });
  svg.addEventListener('pointerleave', () => {
    const p = conTeclado();
    if (p) {
      alzar(p, true);
      tipEnComuna(p);
    } else soltar();
  });
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const p = (e.target as Element).closest<SVGPathElement>('.mz-cm');
    if (!p) return;
    alzar(p);
    const r = copia!.getBoundingClientRect();
    mostrarTip(p, r.left + r.width / 2, r.top - 4);
  });
  svg.addEventListener('pointercancel', soltar);

  svg.addEventListener('focusin', (e) => {
    const p = (e.target as Element).closest<SVGPathElement>('.mz-cm');
    if (!p) return;
    for (const q of comunas) q.tabIndex = q === p ? 0 : -1;
    if (p.matches(':focus-visible')) {
      alzar(p, true);
      tipEnComuna(p);
    }
  });
  svg.addEventListener('focusout', (e) => {
    if (!svg.contains(e.relatedTarget as Node | null)) soltar();
  });

  // Flechas: la comuna más cercana en esa dirección (por el punto de su nombre).
  const DIR: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  svg.addEventListener('keydown', (e) => {
    const p = (e.target as Element).closest<SVGPathElement>('.mz-cm');
    if (!p) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      p.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return;
    }
    const d = DIR[e.key];
    if (!d) return;
    e.preventDefault();
    const x0 = +p.dataset.x!;
    const y0 = +p.dataset.y!;
    let mejor: SVGPathElement | null = null;
    let nota = Infinity;
    for (const q of comunas) {
      if (q === p) continue;
      const dx = +q.dataset.x! - x0;
      const dy = +q.dataset.y! - y0;
      const avance = dx * d[0] + dy * d[1];
      if (avance <= 4) continue;
      const n = avance + Math.abs(dx * d[1] - dy * d[0]) * 3;
      if (n < nota) {
        nota = n;
        mejor = q;
      }
    }
    mejor?.focus();
  });

  // Al elegir, el plano sale del papel (molde.ts lo guarda para "Cambiar").
  document.addEventListener('mz:plano-sale', soltar);
  addEventListener('scroll', () => tip.hidden || soltar(), { passive: true });
  RM.addEventListener?.('change', soltar);
}
