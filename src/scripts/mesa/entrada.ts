// Concepto Fonasa, formato mesa: la llave de ClaveÚnica (fase 4).
//   llave     se entrega hacia la ventanilla (toque o arrastre)
//   afuera    aviso de que en el sitio real se abriría ClaveÚnica, fuera de aquí
//   formando  "Ya ingresé": la credencial se arma frente a la persona
//   lista     se guarda la entrada y aparece la ventanilla que había pedido
// No se dibuja la pantalla de ClaveÚnica, no hay campos y no se pide ni se
// envía nada. Textos del prototipo (contCarnet, ident, volvio).
import type { RolId } from '../../data/mesa/salas';
import { $, RM, decir, enfocarSiguiente, espera, estaOcupado, ocupar } from './lugar';
import { guardarIdent } from './ident';
import { carta } from './vista-cred';

const cont = $('#cont-c');
const resp = $('#resp-c');
const globo = $('#globo-c');
const sala = $('.mz')?.dataset.sala ?? 'hall';
const rol: RolId = sala === 'hall' ? 'beneficiario' : (sala as RolId);
const decirC = (t: string) => void (globo && (globo.textContent = t));
let afuera = false;

document.addEventListener('mz:entrar', () => {
  if (!cont || !resp || afuera) return;
  afuera = true;
  cont.innerHTML = `<div class="mz-afuera">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l4 4-4 4M14 12H3"/></svg>
      <h2>Usted está en ClaveÚnica, fuera de este sitio</h2>
      <p>En el sitio real, aquí se abre la página oficial de ClaveÚnica. Usted escribe su RUN y su clave allá, nunca acá, y vuelve con su sesión iniciada.</p>
      <p>Este concepto no abre nada ni pide datos. Para continuar, toque "Ya ingresé".</p>
    </div>`;
  resp.innerHTML = '<button type="button" class="mz-chip voz" data-a="volvio">Ya ingresé</button>';
  decirC('Lo derivaré a ClaveÚnica, el sistema del Estado. Su clave se ingresa allá, nunca aquí.');
  enfocarSiguiente('#resp-c .mz-chip');
});

resp?.addEventListener('click', async (e) => {
  if (!(e.target as Element).closest('[data-a=volvio]') || !cont || estaOcupado()) return;
  ocupar(true);
  resp.innerHTML = '';
  decirC('Muchas gracias. Ahora prepararé su credencial.');
  cont.innerHTML = `<div class="mz-formando">${carta(rol, 'B', { nivel: 2 })}</div>`;
  $<HTMLElement>('#dialogo-c')?.focus({ preventScroll: true });
  await espera(RM.matches ? 300 : 2600);
  ocupar(false);
  // Lo que ya le decían desde la ventanilla sigue después del aviso.
  const antes = $('#globo')?.textContent ?? '';
  guardarIdent({ rol, tramo: 'B' });
  decir(
    `Su credencial ya está lista, arriba a la derecha. Su billetera incluye también ${
      rol === 'beneficiario' ? 'una de prestador y otra de empleador' : rol === 'prestador' ? 'una de beneficiaria y otra de empleador' : 'una de beneficiaria y otra de prestador'
    }, para que pueda conocer cada sala. ${antes}`,
  );
  document.dispatchEvent(new CustomEvent('mz:credencial-lista'));
  enfocarSiguiente();
});
