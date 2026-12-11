// Concepto Fonasa, formato mesa: si la persona ya entró con la llave de
// ClaveÚnica (de demostración), con qué credencial y con qué tramo. Va aparte
// del resto del estado (estado.ts) para que ninguna ventanilla lo pise.
// Concepto.astro lee la misma clave antes del primer pintado y marca
// <html data-ident>, así la mesa no salta entre la llave y la ventanilla.
import type { RolId } from '../../data/mesa/salas';

export type Tramo = 'A' | 'B';
export interface Ident {
  rol: RolId;
  tramo: Tramo;
}

const CLAVE = 'mz-ident';

export function leerIdent(): Ident | null {
  try {
    const i = JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null');
    return i && i.rol ? { rol: i.rol, tramo: i.tramo === 'A' ? 'A' : 'B' } : null;
  } catch {
    return null;
  }
}

/** Guarda la entrada. `avisar`: además lo cuenta a la página (evento mz:ident). */
export function guardarIdent(i: Ident, avisar = true) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(i));
  } catch {}
  document.documentElement.dataset.ident = '1';
  if (avisar) document.dispatchEvent(new CustomEvent('mz:ident', { detail: i }));
}

export const tramoActual = (): Tramo => leerIdent()?.tramo ?? 'B';
