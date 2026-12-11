// Concepto Fonasa, formato mesa: la credencial y la billetera (fase 4).
// Funciones puras que devuelven HTML: las usan el servidor, la llave de
// ClaveÚnica (entrada.ts) y el panel de la credencial (panel-cred.ts).
// Los colores son de la familia de Fonasa, no los exactos, y la credencial
// dice "Concepto": no imita ningún carnet real.
import { ROLES, SALAS, type RolId } from '../../data/mesa/salas';
import type { Tramo } from './ident';

export const urlSala = (rol: RolId) => `/fonasa/sala/${rol}`;

/** Letra chica de la credencial en la cabecera y su texto. */
export const mini = (rol: RolId, tramo: Tramo) => ({
  letra: rol === 'beneficiario' ? tramo : rol === 'prestador' ? 'P' : 'E',
  texto: rol === 'beneficiario' ? `Tramo ${tramo}` : ROLES[rol].nombre,
});

/** La credencial de un rol. `nivel` del título: h2 en la mesa, h3 en el panel. */
export function carta(rol: RolId, tramo: Tramo, { nivel = 3, clase = '' } = {}) {
  const r = ROLES[rol];
  const sello = rol === 'beneficiario' ? `<small>Tramo</small>${tramo}` : rol === 'prestador' ? '<small>Nivel</small>2' : '<small>Trab.</small>6';
  const pie =
    rol === 'beneficiario'
      ? `Titular · 1 carga<br>${tramo === 'A' ? 'Red pública, sin bono' : 'Compra bonos de libre elección'}`
      : rol === 'prestador'
        ? 'Convenio de libre elección<br>Datos de ejemplo'
        : 'Empleador<br>Datos de ejemplo';
  return `<div class="mz-carta ${rol} ${clase}">
    <div class="mz-carta-cab" aria-hidden="true"><span>Credencial · ${r.nombre}</span><span>Concepto</span></div>
    <div class="mz-carta-chip" aria-hidden="true"></div>
    <h${nivel} class="mz-carta-nombre"><span class="mz-sr">Credencial de ${r.nombre.toLowerCase()}: </span>${r.quien}</h${nivel}>
    <div class="mz-carta-pie"><span>${pie}</span><span class="mz-tramo-sello">${sello}</span></div>
  </div>`;
}

/** La credencial antes de entrar. */
export const cartaVacia = (nivel = 3) => `<div class="mz-carta vacia">
    <div class="mz-carta-cab" aria-hidden="true"><span>Credencial</span><span>Concepto</span></div>
    <div class="mz-carta-chip" aria-hidden="true"></div>
    <h${nivel} class="mz-carta-nombre">Sin identificar</h${nivel}>
    <div class="mz-carta-pie"><span>Se arma sola cuando entre con ClaveÚnica, una sola vez.</span></div>
  </div>`;

/**
 * Billetera abierta: las tres credenciales, una sobre otra. La de adelante es
 * la del rol actual; las de atrás asoman arriba y, al tocarlas, pasan
 * adelante y abren su sala.
 */
export function billetera(actual: RolId, tramo: Tramo, nivel = 3) {
  const atras = (Object.keys(ROLES) as RolId[]).filter((r) => r !== actual);
  return `<div class="mz-billetera">${atras
    .map(
      (r, i) =>
        `<a class="mz-carta-atras ${r}" style="--i:${atras.length - i}" href="${urlSala(r)}" data-rol="${r}"><span class="mz-carta-cab"><span>Credencial · ${ROLES[r].nombre}<span class="mz-sr">, ${ROLES[r].quien}.</span></span><span>Abrir su sala<span class="mz-sr">: ${SALAS[r].nombre.toLowerCase()}</span> <span aria-hidden="true">→</span></span></span></a>`,
    )
    .join('')}${carta(actual, tramo, { nivel })}</div>`;
}
