// Concepto Fonasa, formato mesa: el tótem del hall (fase 4). Pregunta qué
// viene a hacer y entrega un número con las ventanillas que lo atienden,
// aunque estén en salas distintas. Textos del prototipo (contTotem, intent).
import { esc } from './papeles';

export interface Destino {
  nombre: string;
  lugar: string;
  url: string;
  clave: boolean;
}
export interface OpcionTotem {
  letra: string;
  nombre: string;
  ir: Destino[];
}
export interface Ticket {
  /** Índice de la opción elegida. */
  i: number;
  n: number;
}

export function vistaTotem(ops: OpcionTotem[], t: Ticket | null) {
  const pantalla = t
    ? `<p class="mz-totem-ya">Ya sacó su número.</p><button type="button" class="mz-op" data-a="otronum"><b aria-hidden="true">↺</b>Sacar otro número</button>`
    : ops.map((o, i) => `<button type="button" class="mz-op" data-a="numero" data-v="${i}"><b aria-hidden="true">${o.letra}</b>${esc(o.nombre)}</button>`).join('');
  const totem = `<div class="mz-totem"><div class="mz-totem-pantalla"><h2>¿Qué viene a hacer?</h2>${pantalla}</div><div class="mz-totem-pie" aria-hidden="true"></div></div>`;
  if (!t || !ops[t.i]) return { dice: 'Por favor, saque su número en el tótem y le indicaré dónde lo atenderán.', cont: totem };
  const o = ops[t.i];
  return {
    dice: 'Con ese número lo pueden atender en cualquiera de estas ventanillas.',
    cont:
      totem +
      `<section class="mz-ticket mz-imprimiendo" aria-labelledby="ticket-num"><h2 id="ticket-num"><small>Su número</small>${o.letra}-${t.n}</h2>
      <p>${esc(o.nombre)}. Lo pueden atender en:</p>
      <ul>${o.ir
        .map((d) => `<li><a class="mz-ir" href="${d.url}">${esc(d.nombre)}<small>${esc(d.lugar)}${d.clave ? ' · con ClaveÚnica' : ''}</small></a></li>`)
        .join('')}</ul></section>`,
  };
}
