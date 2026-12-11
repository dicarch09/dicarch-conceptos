// Concepto Fonasa, formato mesa: los lugares de la oficina.
// Fuente: docs/referencia/fonasa-mesa-v8.html (CATS, SALA_NOM, ROLES).
// Las personas y empresas son de ejemplo.

export type SalaId = 'hall' | 'beneficiario' | 'prestador' | 'empleador';
export type RolId = Exclude<SalaId, 'hall'>;

export interface Categoria {
  id: string;
  /** Parte de la dirección. */
  slug: string;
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
      { id: 'atencion', slug: 'atencion', nombre: 'Atención' },
      { id: 'cob', slug: 'coberturas', nombre: 'Coberturas' },
    ],
    oficina: false,
  },
  beneficiario: {
    id: 'beneficiario',
    nombre: 'Sala de beneficiarios',
    bajada: sub('beneficiario'),
    categorias: [
      { id: 'bonos', slug: 'bonos', nombre: 'Bonos' },
      { id: 'cert', slug: 'certificados', nombre: 'Certificados' },
      { id: 'mi', slug: 'mi-fonasa', nombre: 'Mi Fonasa' },
      { id: 'cotiz', slug: 'cotizaciones', nombre: 'Cotizaciones' },
      { id: 'deudas', slug: 'deudas-y-prestamos', nombre: 'Deudas y préstamos' },
      { id: 'seg', slug: 'seguimiento', nombre: 'Seguimiento' },
    ],
    oficina: false,
  },
  prestador: {
    id: 'prestador',
    nombre: 'Sala de prestadores',
    bajada: sub('prestador'),
    categorias: [
      { id: 'pconv', slug: 'convenio', nombre: 'Convenio' },
      { id: 'ppagos', slug: 'pagos', nombre: 'Pagos' },
      { id: 'pbonos', slug: 'bonos', nombre: 'Bonos' },
      { id: 'pcert', slug: 'certificados', nombre: 'Certificados' },
    ],
    oficina: true,
  },
  empleador: {
    id: 'empleador',
    nombre: 'Sala de empleadores',
    bajada: sub('empleador'),
    categorias: [
      { id: 'epagar', slug: 'pagar-y-declarar', nombre: 'Pagar y declarar' },
      { id: 'edeudas', slug: 'deudas', nombre: 'Deudas' },
      { id: 'ecorr', slug: 'correcciones', nombre: 'Correcciones' },
    ],
    oficina: true,
  },
};

export const ROLES_LISTA = Object.values(ROLES);
