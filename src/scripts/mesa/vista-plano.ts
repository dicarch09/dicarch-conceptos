// Concepto Fonasa, formato mesa: el plano de Santiago en el papel. Lo arma el
// servidor (el dibujo pesa y no hace falta en el JavaScript). Cada comuna es
// una respuesta, igual que un botón de la ventanilla: data-a="gres".
import { ZONAS } from '../../data/mesa/comunas';
import { PLANO } from '../../data/mesa/plano';
import type { Pregunta } from '../../data/mesa/tramites';
import { esc } from './papeles';

export function planoSvg(p: Pregunta) {
  const caminos = PLANO.map((c) => {
    const i = p.ops.indexOf(c.n);
    if (i < 0) throw new Error(`La comuna ${c.n} del plano no está entre las respuestas`);
    return `<path id="c-${c.id}" class="mz-cm mz-z-${c.z} mz-t${c.t}" role="button" tabindex="${c.id === 'santiago' ? 0 : -1}" aria-label="${esc(c.n)}" data-a="gres" data-v="${esc(p.k)}:${i}" data-x="${c.x}" data-y="${c.y}" data-z="${esc(ZONAS[c.z].nombre)}" d="${c.d}"/>`;
  }).join('');
  // Encima va otra capa, vacía: ahí se dibuja la comuna levantada, con su sombra,
  // sin que el navegador tenga que volver a pintar todo el plano.
  return `<div class="mz-plano-marco"><svg class="mz-plano-svg" viewBox="2 4 456 456" role="group" aria-label="Plano de Santiago" aria-describedby="plano-ayuda">${caminos}</svg><svg class="mz-plano-encima" viewBox="2 4 456 456" aria-hidden="true" focusable="false"></svg></div><p class="mz-sr" id="plano-ayuda">Toque su comuna. Con el teclado, las flechas pasan a la comuna vecina en esa dirección y Enter la elige.</p>`;
}

/** Pone el dibujo en el hueco que deja vista-molde.ts. */
export const conPlano = (html: string, p: Pregunta) => html.replace('<div class="mz-plano-caja"></div>', `<div class="mz-plano-caja">${planoSvg(p)}</div>`);
