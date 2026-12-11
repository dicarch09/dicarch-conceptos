// Concepto Fonasa, formato mesa: datos del bono (fase 2). Sacados del
// prototipo (docs/referencia/fonasa-mesa-v8.html: PERSONAS, PREST, PROFS,
// PASOS y la pila de bonos). Personas, profesionales, centros y folios son de
// ejemplo. La consulta de medicina general en nivel 3 usa los montos de un
// bono real de julio de 2024; el resto de los montos son de ejemplo.

export type PersonaId = 'ana' | 'tomas';
export type PrestId = 'mg' | 'ped' | 'oft' | 'derm';
export type Nivel = 1 | 2 | 3;

export interface Persona {
  nombre: string;
  corto: string;
  edad: number;
  tipo: string;
}

export interface Prestacion {
  nombre: string;
  esp: string;
  /** Código real, solo cuando se conoce. */
  cod: string | null;
  /** Lo que pone Fonasa (igual en los tres niveles). */
  fonasa: number;
  /** Valor total según el nivel del prestador. */
  total: Record<Nivel, number>;
}

export interface Profesional {
  id: number;
  nombre: string;
  prest: PrestId;
  centro: string;
  comuna: string;
  nivel: Nivel;
  /** Semilla de la cara dibujada. */
  cara: number;
}

export interface Paso {
  nombre: string;
  luz: string;
  /** Tono de la luz (hsl). */
  h: number;
  /** Forma en SVG de 14 × 14: círculo, cuadrado o triángulo. */
  forma: string;
}

export const PERSONAS: Record<PersonaId, Persona> = {
  ana: { nombre: 'Ana Rojas Soto', corto: 'Ana R.', edad: 34, tipo: 'Titular' },
  tomas: { nombre: 'Tomás Rojas Pérez', corto: 'Tomás R.', edad: 7, tipo: 'Carga, hijo' },
};

export const PREST: Record<PrestId, Prestacion> = {
  mg: { nombre: 'Consulta medicina general', esp: 'Medicina general', cod: '0101001', fonasa: 6830, total: { 1: 11380, 2: 12820, 3: 14270 } },
  ped: { nombre: 'Consulta pediatría', esp: 'Pediatría', cod: null, fonasa: 7120, total: { 1: 12100, 2: 13650, 3: 15400 } },
  oft: { nombre: 'Consulta oftalmología', esp: 'Oftalmología', cod: null, fonasa: 7120, total: { 1: 12900, 2: 14300, 3: 16100 } },
  derm: { nombre: 'Consulta dermatología', esp: 'Dermatología', cod: null, fonasa: 7120, total: { 1: 12500, 2: 14100, 3: 15800 } },
};

export const PROFS: Profesional[] = [
  { id: 1, nombre: 'Dra. Carolina Fuentes Ibarra', prest: 'mg', centro: 'Centro Médico Los Aromos', comuna: 'Ñuñoa', nivel: 3, cara: 1 },
  { id: 2, nombre: 'Dr. Matías Contreras Leiva', prest: 'mg', centro: 'Policlínico Las Encinas', comuna: 'La Florida', nivel: 1, cara: 2 },
  { id: 3, nombre: 'Dra. Valentina Muñoz Araya', prest: 'mg', centro: 'Consulta Plaza Quillay', comuna: 'Maipú', nivel: 2, cara: 5 },
  { id: 4, nombre: 'Dr. Felipe Soto Cáceres', prest: 'ped', centro: 'Centro Médico Los Aromos', comuna: 'Ñuñoa', nivel: 3, cara: 4 },
  { id: 5, nombre: 'Dra. Javiera Reyes Torres', prest: 'ped', centro: 'Policlínico Las Encinas', comuna: 'La Florida', nivel: 2, cara: 7 },
  { id: 6, nombre: 'Dr. Andrés Pizarro Vega', prest: 'oft', centro: 'Centro Visión del Valle', comuna: 'Providencia', nivel: 3, cara: 6 },
  { id: 7, nombre: 'Dra. Camila Navarro Rojas', prest: 'oft', centro: 'Consulta Plaza Quillay', comuna: 'Maipú', nivel: 1, cara: 9 },
  { id: 8, nombre: 'Dr. Ignacio Herrera Silva', prest: 'derm', centro: 'Centro Médico Los Aromos', comuna: 'Ñuñoa', nivel: 2, cara: 10 },
  { id: 9, nombre: 'Dra. Fernanda Morales Díaz', prest: 'derm', centro: 'Policlínico Las Encinas', comuna: 'La Florida', nivel: 1, cara: 11 },
];

export const PASOS: Paso[] = [
  { nombre: 'Qué y dónde', luz: 'azul', h: 212, forma: '<circle cx="7" cy="7" r="6"/>' },
  { nombre: 'Cuánto paga cada uno', luz: 'verde', h: 150, forma: '<rect x="1" y="1" width="12" height="12" rx="1"/>' },
  { nombre: 'Pagar y llevarse el bono', luz: 'amarilla', h: 42, forma: '<path d="M7 1L13 13H1Z"/>' },
];

/** Bonos que la persona de ejemplo ya tiene: hace cuántos días los compró. */
export const BONOS_INICIALES = [
  { folio: 'D-27755', hace: 95, quien: 'ana', prest: 'oft', prof: 7 },
  { folio: 'D-29107', hace: 40, quien: 'tomas', prest: 'ped', prof: 5 },
  { folio: 'D-30418', hace: 12, quien: 'ana', prest: 'mg', prof: 2 },
] as const;

/** Días que dura un bono desde que se compra. */
export const VIGENCIA_DIAS = 30;

export const prof = (id: number) => PROFS.find((p) => p.id === id)!;

export const montos = (prest: PrestId, nivel: Nivel) => {
  const p = PREST[prest];
  const t = p.total[nivel];
  return { total: t, fonasa: p.fonasa, usted: t - p.fonasa };
};

export const pesos = (n: number) => '$' + n.toLocaleString('es-CL');
