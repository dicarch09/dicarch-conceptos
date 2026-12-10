// Mediciones de las portadas reales, tal como están en
// docs/mediciones/2026-12-09/resumen.csv. Regla 6 de CLAUDE.md: solo cifras
// medidas, con su fecha y "en una simulación de teléfono móvil".
// Al volver a medir, cambia la fecha y los valores aquí (y los `medido` de
// conceptos.ts).

export const medicion = {
  fecha: '9 de diciembre de 2026',
  herramienta: 'PageSpeed Insights',
  /** Tiempo hasta mostrar el contenido principal (LCP), en segundos. */
  sitios: [
    { nombre: 'Fonasa', segundos: 8.4 },
    { nombre: 'SII', segundos: 5.0 },
    { nombre: 'DEMRE', segundos: 1.8 },
    { nombre: 'ClaveÚnica', segundos: 1.7 },
  ],
  recomendado: 2.5,
  sinMedir: 'El Registro Civil no mostró contenido durante la medición.',
};

/** Mediciones de las maquetas ya publicadas (docs/mediciones/<fecha>/). */
export const maquetas = {
  fonasa: { fecha: '10 de diciembre de 2026', herramienta: 'PageSpeed Insights (vía Binker)', segundos: 0.8, puntaje: 100, pesoKB: 33, cls: 0 },
};

/** 8.4 -> "8,4" */
export const coma = (n: number, decimales = 1) =>
  n.toLocaleString('es-CL', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
