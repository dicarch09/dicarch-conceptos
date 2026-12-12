// Un concepto por institución. El orden es el del calendario de Instagram
// (docs/instagram/calendario.md). `publicado: false` muestra la tarjeta como
// "Próximamente" y sin enlace; se cambia a `true` en la fase de cada concepto.

export interface Concepto {
  /** Ruta: conceptos.dicarch.com/<slug> */
  slug: string;
  /** Nombre corto, para títulos y tarjetas. */
  nombre: string;
  /** Cómo se nombra en la franja: "No tiene relación con <institucion>". */
  institucion: string;
  /** Sitio oficial, para el enlace de la franja. */
  sitioReal: string;
  /** Qué propone el concepto, en una frase. */
  propuesta: string;
  /** Dato medido del sitio real para la tarjeta (ver mediciones.ts). Opcional. */
  medido?: string;
  publicado: boolean;
}

export const conceptos: Concepto[] = [
  {
    slug: 'fonasa',
    nombre: 'Fonasa',
    institucion: 'Fonasa',
    sitioReal: 'https://www.fonasa.gob.cl/',
    propuesta: 'Una oficina en la pantalla: cada trámite tiene su ventanilla y el papel llega listo para llevarlo en PDF.',
    medido: 'Medido: 8,4 s · 2,9 MB',
    publicado: true,
  },
  {
    slug: 'sii',
    nombre: 'SII',
    institucion: 'el Servicio de Impuestos Internos (SII)',
    sitioReal: 'https://www.sii.cl',
    propuesta: 'Una portada por tareas que no se mueve al cargar y guías paso a paso en la página.',
    medido: 'Medido: se mueve 0,43',
    publicado: false,
  },
  {
    slug: 'demre',
    nombre: 'DEMRE',
    institucion: 'el DEMRE',
    sitioReal: 'https://demre.cl',
    propuesta: 'Una página mínima para los días de alta demanda, con avisos que dicen qué hacer.',
    publicado: false,
  },
  {
    slug: 'claveunica',
    nombre: 'ClaveÚnica',
    institucion: 'ClaveÚnica',
    sitioReal: 'https://claveunica.gob.cl',
    propuesta: 'Recuperar la clave con preguntas simples y errores que explican qué pasó.',
    publicado: false,
  },
  {
    slug: 'registro-civil',
    nombre: 'Registro Civil',
    institucion: 'el Registro Civil',
    sitioReal: 'https://www.registrocivil.cl',
    propuesta: 'El precio o "gratis" a la vista y un comprobante que no se pierde.',
    publicado: false,
  },
];

