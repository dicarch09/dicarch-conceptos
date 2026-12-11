// Concepto Fonasa, formato mesa: lo que la demostración recuerda mientras la
// pestaña del navegador sigue abierta (sessionStorage). Nada sale del
// teléfono. Si el navegador no deja guardar, todo parte de cero y funciona igual.
import { BONOS_INICIALES, type Nivel, type PersonaId, type PrestId } from '../../data/mesa/bono';

export interface Bono {
  folio: string;
  /** Fecha de compra, AAAA-MM-DD. */
  fecha: string;
  quien: PersonaId;
  prest: PrestId;
  prof: number;
  devuelto: boolean;
}

/** Compra en curso en la ventanilla "Comprar bono". */
export interface Compra {
  paso: 1 | 2 | 3;
  quien: PersonaId | null;
  prest: PrestId | null;
  entrada: 'hora' | 'cotizar' | null;
  prof: number | null;
  /** Tarjeta de arriba del mazo. */
  idx: number;
  /** Tarjetas dejadas en la mesa para comparar (hasta tres). */
  mesa: number[];
  comuna: string | null;
  /** Línea del papel que se está cambiando. */
  editando: 'quien' | 'prest' | 'entrada' | null;
  /** Folio del bono, cuando ya se pagó. */
  pagado: string | null;
}

export interface Estado {
  bonos: Bono[];
  compra: Compra;
  /** Cuotas ya pagadas de cada talonario (por id de ventanilla). */
  cuotas: Record<string, number>;
}

const CLAVE = 'mz-estado';

export const hoyISO = (dias = 0) => {
  const f = new Date();
  f.setHours(12, 0, 0, 0);
  f.setDate(f.getDate() + dias);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
};

export const nuevaCompra = (): Compra => ({
  paso: 1,
  quien: 'ana',
  prest: null,
  entrada: null,
  prof: null,
  idx: 0,
  mesa: [],
  comuna: null,
  editando: null,
  pagado: null,
});

export const estadoInicial = (): Estado => ({
  bonos: BONOS_INICIALES.map((b) => ({ ...b, fecha: hoyISO(-b.hace), devuelto: false })),
  compra: nuevaCompra(),
  // De ejemplo: la beneficiaria lleva 2 cuotas pagadas y la panadería 5.
  cuotas: { cupones: 2, cuponesemp: 5 },
});

export function leer(): Estado {
  try {
    const e = JSON.parse(sessionStorage.getItem(CLAVE) || 'null');
    // Lo que falte (por ejemplo, de una visita anterior a esta versión) parte de cero.
    if (e && Array.isArray(e.bonos) && e.compra) return { ...estadoInicial(), ...e };
  } catch {}
  return estadoInicial();
}

export function guardar(e: Estado) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(e));
  } catch {}
}

export type { Nivel };
