// Concepto Fonasa, formato mesa: las 52 comunas de la Región Metropolitana.
// 37 salen en el plano de Santiago (plano.ts); las otras 15, solo en la lista.
// Archivo liviano: lo usa el navegador. El dibujo está aparte, en plano.ts.

export type Zona = 'norte' | 'centro' | 'poniente' | 'oriente' | 'suroriente' | 'sur';

/** Sectores del plano: nombre que muestra el globo y tono del color. */
export const ZONAS: Record<Zona, { nombre: string; h: number }> = {
  norte: { nombre: 'Sector norte', h: 24 },
  centro: { nombre: 'Centro', h: 352 },
  poniente: { nombre: 'Sector poniente', h: 44 },
  oriente: { nombre: 'Sector oriente', h: 282 },
  suroriente: { nombre: 'Sector suroriente', h: 212 },
  sur: { nombre: 'Sector sur', h: 128 },
};

export const EN_PLANO = [
  'Cerrillos', 'Cerro Navia', 'Conchalí', 'El Bosque', 'Estación Central', 'Huechuraba', 'Independencia',
  'La Cisterna', 'La Florida', 'La Granja', 'La Pintana', 'La Reina', 'Las Condes', 'Lo Barnechea',
  'Lo Espejo', 'Lo Prado', 'Macul', 'Maipú', 'Ñuñoa', 'Padre Hurtado', 'Pedro Aguirre Cerda', 'Peñalolén',
  'Pirque', 'Providencia', 'Pudahuel', 'Puente Alto', 'Quilicura', 'Quinta Normal', 'Recoleta', 'Renca',
  'San Bernardo', 'San Joaquín', 'San José de Maipo', 'San Miguel', 'San Ramón', 'Santiago', 'Vitacura',
];

export const FUERA_DEL_PLANO = [
  'Alhué', 'Buin', 'Calera de Tango', 'Colina', 'Curacaví', 'El Monte', 'Isla de Maipo', 'Lampa',
  'María Pinto', 'Melipilla', 'Paine', 'Peñaflor', 'San Pedro', 'Talagante', 'Tiltil',
];

/** Las 52, en orden alfabético: son las respuestas de la pregunta "comuna" con plano. */
export const COMUNAS_RM = [...EN_PLANO, ...FUERA_DEL_PLANO].sort((a, b) => a.localeCompare(b, 'es'));
