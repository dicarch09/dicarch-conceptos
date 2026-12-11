// Concepto Fonasa, formato mesa: los lugares de la oficina.
// Fuente: docs/referencia/fonasa-mesa-v8.html (CATS, SALA_NOM, ROLES).
// Las personas y empresas son de ejemplo.

export type SalaId = 'hall' | 'beneficiario' | 'prestador' | 'empleador';
export type RolId = Exclude<SalaId, 'hall'>;

export interface Categoria {
  id: string;
  nombre: string;
}

export interface Sala {
  id: SalaId;
  nombre: string;
  /** Línea chica bajo el nombre, en la placa del lugar. */
  bajada: string;
  categorias: Categoria[];
  /** Prestador y empleador: mesa color oficina, invertida (ventanilla abajo, carpeta arriba). */
  oficina: boolean;
}

export interface Rol {
  id: RolId;
  nombre: string;
  /** Titular de ejemplo de la credencial. */
  quien: string;
}

export const ROLES: Record<RolId, Rol> = {
  beneficiario: { id: 'beneficiario', nombre: 'Beneficiaria', quien: 'Ana Rojas Soto' },
  prestador: { id: 'prestador', nombre: 'Prestador', quien: 'Consulta Plaza Quillay SpA' },
  empleador: { id: 'empleador', nombre: 'Empleador', quien: 'Panadería Las Encinas Ltda.' },
};

const sub = (rol: RolId) => `Se abre con su credencial de ${ROLES[rol].nombre.toLowerCase()}`;

export const SALAS: Record<SalaId, Sala> = {
  hall: {
    id: 'hall',
    nombre: 'Hall de entrada',
    bajada: 'Tótem, atención y folletos para todos',
    categorias: [
      { id: 'atencion', nombre: 'Atención' },
      { id: 'cob', nombre: 'Coberturas' },
    ],
    oficina: false,
  },
  beneficiario: {
    id: 'beneficiario',
    nombre: 'Sala de beneficiarios',
    bajada: sub('beneficiario'),
    categorias: [
      { id: 'bonos', nombre: 'Bonos' },
      { id: 'cert', nombre: 'Certificados' },
      { id: 'mi', nombre: 'Mi Fonasa' },
      { id: 'cotiz', nombre: 'Cotizaciones' },
      { id: 'deudas', nombre: 'Deudas y préstamos' },
      { id: 'seg', nombre: 'Seguimiento' },
    ],
    oficina: false,
  },
  prestador: {
    id: 'prestador',
    nombre: 'Sala de prestadores',
    bajada: sub('prestador'),
    categorias: [
      { id: 'pconv', nombre: 'Convenio' },
      { id: 'ppagos', nombre: 'Pagos' },
      { id: 'pbonos', nombre: 'Bonos' },
      { id: 'pcert', nombre: 'Certificados' },
    ],
    oficina: true,
  },
  empleador: {
    id: 'empleador',
    nombre: 'Sala de empleadores',
    bajada: sub('empleador'),
    categorias: [
      { id: 'epagar', nombre: 'Pagar y declarar' },
      { id: 'edeudas', nombre: 'Deudas' },
      { id: 'ecorr', nombre: 'Correcciones' },
    ],
    oficina: true,
  },
};

export const ROLES_LISTA = Object.values(ROLES);

/** Rutas: el hall es /fonasa y cada sala /fonasa/sala/<rol> (sin barra final). */
export const urlSala = (id: SalaId) => (id === 'hall' ? '/fonasa' : `/fonasa/sala/${id}`);
