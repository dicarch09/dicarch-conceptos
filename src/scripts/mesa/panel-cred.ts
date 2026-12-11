// Concepto Fonasa, formato mesa: lo que se ve al abrir la credencial de la
// cabecera. Se carga la primera vez que se toca, para no sumar peso a cada
// página. Textos del prototipo (pintarCred).
import { montos, pesos, prof } from '../../data/mesa/bono';
import type { RolId } from '../../data/mesa/salas';
import { leer, hoyISO } from './estado';
import type { Ident } from './ident';
import { esc, vigencia } from './papeles';
import { billetera, cartaVacia } from './vista-cred';

const fila = (dt: string, dd: string) => `<div class="mz-fila"><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`;

function hojaBeneficiaria(i: Ident) {
  const e = leer();
  const hoy = hoyISO();
  const anio = hoy.slice(0, 4);
  const delAnio = e.bonos.filter((b) => b.fecha.startsWith(anio) && !b.devuelto);
  let tu = 0;
  let tf = 0;
  for (const b of delAnio) {
    const m = montos(b.prest, prof(b.prof).nivel);
    tu += m.usted;
    tf += m.fonasa;
  }
  const pf = tu + tf ? Math.round((100 * tf) / (tu + tf)) : 0;
  const porUsar = e.bonos.filter((b) => !b.devuelto && vigencia(b, hoy).quedan >= 0).length;
  return `<h3>Su ${anio}</h3><dl>
      ${fila('Bonos comprados', String(delAnio.length))}${fila('Bonos por usar', String(porUsar))}
      ${fila('Usted ha pagado', pesos(tu))}${fila('Fonasa ha puesto', pesos(tf))}</dl>
      ${
        tu + tf
          ? `<div class="mz-barra" role="img" aria-label="Fonasa puso el ${pf} por ciento y usted el ${100 - pf}"><i class="sw-fonasa" style="width:${pf}%"></i><i class="sw-usted" style="width:${100 - pf}%"></i></div><p class="mz-mini">De cada $100 en consultas, Fonasa puso $${pf}.</p>`
          : ''
      }
      <dl>${fila('Carga', 'Tomás, 7 años')}${fila('Entrada', 'Con ClaveÚnica')}</dl>
      <button type="button" class="mz-chip" data-a="tramo">${i.tramo === 'B' ? 'Probar cómo se ve con tramo A' : 'Volver a tramo B'}</button>`;
}

const HOJAS: Record<Exclude<RolId, 'beneficiario'>, string> = {
  prestador: `<h3>Su mes</h3><dl>${fila('Bonos por liquidar', '14 (ejemplo)')}${fila('Último pago', '5 de diciembre (ejemplo)')}${fila('Nivel del convenio', '2 (ejemplo)')}</dl>`,
  empleador: `<h3>Su mes</h3><dl>${fila('Trabajadores', '6 (ejemplo)')}${fila('Cotizaciones', 'Al día (ejemplo)')}</dl>`,
};

export function panelCred(i: Ident | null) {
  if (!i)
    return `${cartaVacia(2)}<div class="mz-cred-hoja"><p>Para armarla, entre con la llave de ClaveÚnica. Es una demostración: no se pide ni se envía ningún dato.</p><a class="mz-chip" href="/fonasa/entrar">Abrir su sala</a></div>`;
  const hoja = i.rol === 'beneficiario' ? hojaBeneficiaria(i) : HOJAS[i.rol];
  return `<h2 class="mz-sr">Su billetera</h2>${billetera(i.rol, i.tramo)}<div class="mz-cred-hoja">${hoja}<p class="mz-mini">Su billetera trae las tres credenciales, para que pruebe cada sala. Toque una de atrás para abrir su sala.</p></div>`;
}
