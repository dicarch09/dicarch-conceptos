// Sucursales del concepto Fonasa. TODO ES DE EJEMPLO: nombres, direcciones y
// horarios inventados para mostrar el diseño. Las regiones y comunas son
// reales. Fonasa tiene sucursales en todas las regiones (fonasa.cl, captura
// del 10 de diciembre de 2026); la maqueta solo trae ejemplos de tres.

// Servicios agrupados en palabras simples. Salen de la lista "Servicios
// disponibles" de una sucursal en fonasa.cl (misma captura).
export const SERVICIOS = {
  afiliacion: 'Afiliación y cargas',
  bonos: 'Bonos',
  certificados: 'Certificados',
  devoluciones: 'Devoluciones y reembolsos',
  prestamos: 'Préstamos médicos',
  ges: 'Deudas GES y Ley de Urgencia',
  cotizaciones: 'Pago de cotizaciones',
  huella: 'Registro de huella',
} as const;
export type Servicio = keyof typeof SERVICIOS;

export interface Sucursal {
  id: string;
  nombre: string;
  direccion: string;
  /** Días (1 = lunes … 7 = domingo) y horas, para "Abierta ahora". */
  dias: number[];
  abre: string;
  cierra: string;
  servicios: Servicio[];
  /** Ventanilla dentro de un hospital o clínica. */
  externa?: boolean;
}
export interface Comuna { id: string; nombre: string; sucursales: Sucursal[] }
export interface Region { id: string; nombre: string; comunas: Comuna[] }

const TODO: Servicio[] = ['afiliacion', 'bonos', 'certificados', 'devoluciones', 'prestamos', 'ges', 'cotizaciones', 'huella'];
const BASICO: Servicio[] = ['bonos', 'certificados', 'afiliacion'];
const LV = [1, 2, 3, 4, 5];

export const REGIONES: Region[] = [
  {
    id: 'metropolitana',
    nombre: 'Región Metropolitana',
    comunas: [
      { id: 'santiago', nombre: 'Santiago', sucursales: [
        { id: 'stgo-centro', nombre: 'Sucursal Ejemplo Santiago Centro', direccion: 'Calle de Ejemplo 1200, Santiago', dias: LV, abre: '08:30', cierra: '14:00', servicios: TODO },
        { id: 'stgo-hospital', nombre: 'Punto de atención Ejemplo en Hospital', direccion: 'Avenida de Ejemplo 999, Santiago', dias: LV, abre: '09:00', cierra: '13:00', servicios: BASICO, externa: true },
      ] },
      { id: 'puente-alto', nombre: 'Puente Alto', sucursales: [
        { id: 'pte-alto', nombre: 'Sucursal Ejemplo Puente Alto', direccion: 'Avenida de Ejemplo 450, Puente Alto', dias: LV, abre: '08:30', cierra: '14:00', servicios: TODO },
      ] },
      { id: 'maipu', nombre: 'Maipú', sucursales: [
        { id: 'maipu', nombre: 'Sucursal Ejemplo Maipú', direccion: 'Pasaje de Ejemplo 77, Maipú', dias: LV, abre: '08:30', cierra: '14:00', servicios: ['afiliacion', 'bonos', 'certificados', 'devoluciones', 'cotizaciones'] },
      ] },
      { id: 'la-florida', nombre: 'La Florida', sucursales: [
        { id: 'florida', nombre: 'Sucursal Ejemplo La Florida', direccion: 'Avenida de Ejemplo 3100, La Florida', dias: [1, 2, 3, 4, 5, 6], abre: '09:00', cierra: '14:00', servicios: TODO },
      ] },
      { id: 'quinta-normal', nombre: 'Quinta Normal', sucursales: [
        { id: 'q-normal', nombre: 'Sucursal Ejemplo Quinta Normal', direccion: 'Calle de Ejemplo 2020, Quinta Normal', dias: LV, abre: '08:30', cierra: '14:00', servicios: ['afiliacion', 'bonos', 'certificados', 'prestamos', 'ges'] },
      ] },
    ],
  },
  {
    id: 'valparaiso',
    nombre: 'Región de Valparaíso',
    comunas: [
      { id: 'valparaiso', nombre: 'Valparaíso', sucursales: [
        { id: 'valpo', nombre: 'Sucursal Ejemplo Valparaíso', direccion: 'Calle de Ejemplo 345, Valparaíso', dias: LV, abre: '08:30', cierra: '14:00', servicios: TODO },
      ] },
      { id: 'vina-del-mar', nombre: 'Viña del Mar', sucursales: [
        { id: 'vina', nombre: 'Sucursal Ejemplo Viña del Mar', direccion: 'Avenida de Ejemplo 800, Viña del Mar', dias: LV, abre: '08:30', cierra: '14:00', servicios: TODO },
        { id: 'vina-clinica', nombre: 'Punto de atención Ejemplo en Clínica', direccion: 'Calle de Ejemplo 15, Viña del Mar', dias: LV, abre: '09:00', cierra: '13:00', servicios: BASICO, externa: true },
      ] },
    ],
  },
  {
    id: 'biobio',
    nombre: 'Región del Biobío',
    comunas: [
      { id: 'concepcion', nombre: 'Concepción', sucursales: [
        { id: 'conce', nombre: 'Sucursal Ejemplo Concepción', direccion: 'Calle de Ejemplo 650, Concepción', dias: LV, abre: '08:30', cierra: '14:00', servicios: TODO },
      ] },
      { id: 'los-angeles', nombre: 'Los Ángeles', sucursales: [
        { id: 'los-angeles', nombre: 'Sucursal Ejemplo Los Ángeles', direccion: 'Avenida de Ejemplo 210, Los Ángeles', dias: LV, abre: '08:30', cierra: '14:00', servicios: ['afiliacion', 'bonos', 'certificados', 'devoluciones', 'prestamos'] },
      ] },
    ],
  },
];

const NOMBRE_DIA = ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const hora = (h: string) => h.replace(/^0/, '').replace(':00', '');
/** "Lunes a viernes, de 8:30 a 14 horas". */
export function horario(s: Sucursal) {
  const d = s.dias;
  const dias = d.length > 1 ? `${NOMBRE_DIA[d[0]]} a ${NOMBRE_DIA[d[d.length - 1]]}` : NOMBRE_DIA[d[0]];
  return `${dias[0].toUpperCase()}${dias.slice(1)}, de ${hora(s.abre)} a ${hora(s.cierra)} horas`;
}
export const cuantas = (r: Region) => r.comunas.reduce((n, c) => n + c.sucursales.length, 0);
export const urlSuc = {
  inicio: '/fonasa/sucursales',
  region: (r: string) => `/fonasa/sucursales/${r}`,
  comuna: (r: string, c: string) => `/fonasa/sucursales/${r}/${c}`,
};
