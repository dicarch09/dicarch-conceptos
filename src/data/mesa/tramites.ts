// Concepto Fonasa, formato mesa: el catálogo de ventanillas, folletos y el tótem.
// Generado desde docs/referencia/fonasa-mesa-v8.html (TRAM, G(...), FOLLETOS,
// INTENTS). Las personas, montos y folios son de ejemplo.
import type { SalaId } from './salas';
import { COMUNAS_RM } from './comunas';

/** Pregunta de una ventanilla de molde, que se contesta con botones. */
export interface Pregunta {
  k: string;
  /** Nombre corto de la fila en el papel. */
  l: string;
  /** Lo que se pregunta desde la ventanilla. */
  q: string;
  ops: string[];
  /** Se contesta tocando el plano de Santiago (o la lista de las 52 comunas). */
  mapa?: boolean;
}

/** Ventanilla de molde: solicitud, consulta, pago o certificado (fase 3). */
export interface Molde {
  tipo: 'sol' | 'con' | 'pago' | 'cert';
  preg?: Pregunta[];
  /** Filas del papel: [nombre, valor]. {k} se reemplaza por la respuesta. */
  campos?: [string, string][];
  /** Lo que dicen desde la ventanilla al terminar (consulta y certificado). */
  dice?: string;
  /** Lo que dicen al recibir una solicitud. */
  cierre?: string;
  /** Línea que va antes de la primera pregunta. */
  intro?: string;
  /** Pasos de una consulta, para los timbres. */
  seg?: string[];
  /** Paso en que va la consulta (desde 0). */
  at?: number;
  concepto?: string;
  monto?: number;
  /** Pago en cuotas: cantidad de cupones del talonario. */
  talonario?: number;
}

export interface Tramite {
  id: string;
  /** Parte final de la dirección. */
  slug: string;
  sala: SalaId;
  cat: string;
  nombre: string;
  /** Se puede usar sin ClaveÚnica. */
  publico?: boolean;
  /** Folletos: lo que se lee y no se tramita. tono: color de la franja (hsl). */
  folleto?: { tono: number; bajada: string };
  /** Trazo SVG del ícono (24×24). */
  icono?: string;
  molde?: Molde;
}

export interface Folleto {
  titulo: string;
  pdf: string;
  secciones: [string, string][];
}

export interface Intencion {
  letra: string;
  nombre: string;
  ids: string[];
}

export const TRAMITES: Tramite[] = [
  {
    "id": "totem",
    "slug": "totem",
    "sala": "hall",
    "cat": "atencion",
    "nombre": "Tótem: saque número",
    "publico": true,
    "icono": "M8 3h8v18H8zM10 7h4M10 11h4M11 16h2"
  },
  {
    "id": "comprar",
    "slug": "comprar",
    "sala": "beneficiario",
    "cat": "bonos",
    "nombre": "Comprar bono",
    "icono": "M5 3h10l4 4v14H5zM15 3v4h4M9 12h6M9 16h4"
  },
  {
    "id": "copia",
    "slug": "copia",
    "sala": "beneficiario",
    "cat": "bonos",
    "nombre": "Copia de bono",
    "icono": "M8 7V3h8l4 4v11h-4M4 7h8l4 4v10H4zM12 7v4h4"
  },
  {
    "id": "devolucion",
    "slug": "devolucion",
    "sala": "beneficiario",
    "cat": "bonos",
    "nombre": "Devolución de bono",
    "icono": "M9 7H4V2M4 7a8 8 0 1 1-1 6"
  },
  {
    "id": "certificado",
    "slug": "afiliacion",
    "sala": "beneficiario",
    "cat": "cert",
    "nombre": "Certificado de afiliación",
    "icono": "M5 3h14v12H5zM9 8h6M9 11h4M10 15v6l2-1.5 2 1.5v-6"
  },
  {
    "id": "cotizaciones",
    "slug": "cotizaciones",
    "sala": "beneficiario",
    "cat": "cert",
    "nombre": "Certificado de cotizaciones",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"
  },
  {
    "id": "cargas",
    "slug": "mis-cargas",
    "sala": "beneficiario",
    "cat": "mi",
    "nombre": "Mis cargas",
    "icono": "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M17 10a2.5 2.5 0 1 0 0-5M16 14c3 0 6 1.5 6 5"
  },
  {
    "id": "afiliarse",
    "slug": "afiliarse",
    "sala": "beneficiario",
    "cat": "mi",
    "nombre": "Afiliarse a Fonasa",
    "icono": "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M19 8v6M16 11h6"
  },
  {
    "id": "ges",
    "slug": "ges",
    "sala": "hall",
    "cat": "cob",
    "nombre": "GES",
    "publico": true,
    "folleto": {
      "tono": 200,
      "bajada": "Garantías explícitas"
    }
  },
  {
    "id": "ricarte",
    "slug": "ricarte-soto",
    "sala": "hall",
    "cat": "cob",
    "nombre": "Ley Ricarte Soto",
    "publico": true,
    "folleto": {
      "tono": 280,
      "bajada": "Alto costo"
    }
  },
  {
    "id": "pad",
    "slug": "bonos-pad",
    "sala": "hall",
    "cat": "cob",
    "nombre": "Bonos PAD",
    "publico": true,
    "folleto": {
      "tono": 30,
      "bajada": "Precio fijo"
    }
  },
  {
    "id": "sap",
    "slug": "lista-de-espera",
    "sala": "hall",
    "cat": "cob",
    "nombre": "Lista de espera",
    "publico": true,
    "folleto": {
      "tono": 170,
      "bajada": "SAP"
    }
  },
  {
    "id": "sucursales",
    "slug": "sucursales",
    "sala": "hall",
    "cat": "atencion",
    "nombre": "Sucursales",
    "publico": true,
    "icono": "M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11zM12 7.5v4",
    "molde": {
      "tipo": "con",
      "preg": [
        {
          "k": "comuna",
          "l": "Comuna",
          "q": "¿Qué comuna le acomoda más? Puede tocarla en el plano.",
          "mapa": true,
          "ops": COMUNAS_RM
        }
      ],
      "campos": [
        [
          "Sucursal",
          "Sucursal de ejemplo en {comuna}"
        ],
        [
          "Horario",
          "Lunes a viernes, horario de ejemplo"
        ],
        [
          "Qué llevar",
          "Su cédula de identidad"
        ]
      ],
      "dice": "Esta es la sucursal más cercana. Si asiste en persona, recuerde llevar su cédula de identidad."
    }
  },
  {
    "id": "terreno",
    "slug": "en-terreno",
    "sala": "hall",
    "cat": "atencion",
    "nombre": "Fonasa en terreno",
    "publico": true,
    "icono": "M3 7h11v9H3zM14 10h4l3 3v3h-7",
    "molde": {
      "tipo": "con",
      "preg": [
        {
          "k": "comuna",
          "l": "Comuna",
          "q": "¿En qué comuna vive? Puede tocarla en el plano.",
          "mapa": true,
          "ops": COMUNAS_RM
        }
      ],
      "campos": [
        [
          "Próxima visita",
          "Plaza de {comuna}, fecha de ejemplo"
        ],
        [
          "Qué hacen",
          "Trámites de Fonasa sin ir a una sucursal"
        ]
      ],
      "dice": "Fonasa en terreno visita su comuna. Aquí tiene la fecha de la próxima visita."
    }
  },
  {
    "id": "agendar",
    "slug": "agendar-visita",
    "sala": "hall",
    "cat": "atencion",
    "nombre": "Agendar una visita",
    "icono": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "para",
          "l": "Trámite",
          "q": "¿Para qué trámite desea la hora?",
          "ops": [
            "Bonos",
            "Certificados",
            "Cotizaciones",
            "Otro"
          ]
        },
        {
          "k": "comuna",
          "l": "Sucursal",
          "q": "¿En qué comuna?",
          "ops": [
            "Ñuñoa",
            "La Florida",
            "Maipú",
            "Providencia"
          ]
        }
      ],
      "campos": [
        [
          "Hora",
          "Martes a las 10:30 (ejemplo)"
        ]
      ],
      "cierre": "Su hora quedó reservada. Puede guardar el comprobante en su carpeta."
    }
  },
  {
    "id": "reclamos",
    "slug": "consultas-y-reclamos",
    "sala": "hall",
    "cat": "atencion",
    "nombre": "Consultas y reclamos",
    "icono": "M4 5h16v11H8l-4 4z",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "tipo",
          "l": "Tipo",
          "q": "¿Qué desea hacer?",
          "ops": [
            "Hacer una consulta",
            "Dar una sugerencia",
            "Hacer un reclamo",
            "Hacer una denuncia",
            "Felicitar"
          ]
        }
      ],
      "campos": [
        [
          "Mensaje",
          "En el sitio real aquí escribe su mensaje. En el concepto no se escribe nada."
        ]
      ]
    }
  },
  {
    "id": "valorizar",
    "slug": "valorizar-programa",
    "sala": "beneficiario",
    "cat": "bonos",
    "nombre": "Valorizar programa médico",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "donde",
          "l": "Lugar",
          "q": "¿Dónde le dieron el programa de atención?",
          "ops": [
            "Hospital",
            "Clínica",
            "Centro médico"
          ]
        }
      ],
      "campos": [
        [
          "Programa",
          "Programa de atención de ejemplo"
        ]
      ],
      "cierre": "Recibido. Le informaremos el monto que le corresponde pagar, y podrá pagarlo con este folio."
    }
  },
  {
    "id": "protesis",
    "slug": "protesis-y-ortesis",
    "sala": "beneficiario",
    "cat": "bonos",
    "nombre": "Reembolso de prótesis y órtesis",
    "icono": "M9 7H4V2M4 7a8 8 0 1 1-1 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "que",
          "l": "Compró",
          "q": "¿Qué compró?",
          "ops": [
            "Una prótesis",
            "Una órtesis"
          ]
        }
      ],
      "campos": [
        [
          "Boleta",
          "Boleta de ejemplo"
        ],
        [
          "Indicación médica",
          "De ejemplo"
        ]
      ]
    }
  },
  {
    "id": "rutprov",
    "slug": "rut-provisorio",
    "sala": "beneficiario",
    "cat": "cert",
    "nombre": "Certificado con RUT provisorio",
    "icono": "M5 3h14v12H5zM9 8h6M10 15v6l2-1.5 2 1.5v-6",
    "molde": {
      "tipo": "cert",
      "campos": [
        [
          "RUT provisorio",
          "De ejemplo"
        ],
        [
          "Estado",
          "Afiliada vigente"
        ]
      ],
      "dice": "Aquí tiene su certificado con RUT provisorio."
    }
  },
  {
    "id": "aps",
    "slug": "atencion-primaria",
    "sala": "beneficiario",
    "cat": "mi",
    "nombre": "Inscribirse en atención primaria",
    "icono": "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M19 8v6M16 11h6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "cesfam",
          "l": "Consultorio",
          "q": "¿En qué consultorio desea inscribirse?",
          "ops": [
            "Cesfam de ejemplo, Ñuñoa",
            "Cesfam de ejemplo, La Florida",
            "Cesfam de ejemplo, Maipú"
          ]
        }
      ],
      "cierre": "Su solicitud quedó ingresada. El consultorio le confirmará la inscripción."
    }
  },
  {
    "id": "traspaso",
    "slug": "traspaso-rut-provisorio",
    "sala": "beneficiario",
    "cat": "mi",
    "nombre": "Traspasar desde RUT provisorio",
    "icono": "M9 7H4V2M4 7a8 8 0 1 1-1 6",
    "molde": {
      "tipo": "sol",
      "campos": [
        [
          "RUT provisorio",
          "De ejemplo"
        ],
        [
          "RUT definitivo",
          "De ejemplo"
        ]
      ]
    }
  },
  {
    "id": "pagar",
    "slug": "pagar",
    "sala": "beneficiario",
    "cat": "cotiz",
    "nombre": "Pagar cotizaciones",
    "icono": "M3 7h18v10H3zM3 11h18M7 15h3",
    "molde": {
      "tipo": "pago",
      "preg": [
        {
          "k": "mes",
          "l": "Mes",
          "q": "¿Qué mes desea pagar?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ],
      "concepto": "Cotización de salud, 7% de su ingreso",
      "monto": 42000
    }
  },
  {
    "id": "malent",
    "slug": "mal-enteradas",
    "sala": "beneficiario",
    "cat": "cotiz",
    "nombre": "Cotizaciones mal enteradas",
    "icono": "M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM15 15l6 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "mes",
          "l": "Mes",
          "q": "¿De qué mes es la cotización que no aparece?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ],
      "campos": [
        [
          "Problema",
          "La cotización no aparece en Fonasa"
        ]
      ]
    }
  },
  {
    "id": "regul",
    "slug": "regularizar",
    "sala": "beneficiario",
    "cat": "cotiz",
    "nombre": "Regularizar cotizaciones",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "mes",
          "l": "Mes",
          "q": "¿Qué mes desea regularizar?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ]
    }
  },
  {
    "id": "isapre",
    "slug": "isapre",
    "sala": "beneficiario",
    "cat": "cotiz",
    "nombre": "Recuperar lo pagado a una Isapre",
    "icono": "M9 7H4V2M4 7a8 8 0 1 1-1 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "mes",
          "l": "Desde",
          "q": "¿Desde qué mes se pagó mal?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ],
      "campos": [
        [
          "Isapre",
          "Isapre de ejemplo"
        ]
      ]
    }
  },
  {
    "id": "exceso",
    "slug": "pagado-de-mas",
    "sala": "beneficiario",
    "cat": "cotiz",
    "nombre": "Devolución de lo pagado de más",
    "icono": "M9 7H4V2M4 7a8 8 0 1 1-1 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "modo",
          "l": "Forma",
          "q": "¿La pide solo para usted o para varias personas juntas?",
          "ops": [
            "Solo la mía",
            "Varias juntas"
          ]
        }
      ],
      "campos": [
        [
          "Período",
          "De ejemplo"
        ]
      ]
    }
  },
  {
    "id": "prestamo",
    "slug": "prestamo-medico",
    "sala": "beneficiario",
    "cat": "deudas",
    "nombre": "Préstamo médico",
    "icono": "M3 7h18v10H3zM3 11h18M7 15h3",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "para",
          "l": "Para",
          "q": "¿Para qué necesita el préstamo?",
          "ops": [
            "Una cirugía",
            "Un tratamiento",
            "Otra atención"
          ]
        }
      ]
    }
  },
  {
    "id": "cupones",
    "slug": "cuotas-del-prestamo",
    "sala": "beneficiario",
    "cat": "deudas",
    "nombre": "Cuotas del préstamo médico",
    "icono": "M3 7h18v10H3zM3 11h18M7 15h3",
    "molde": {
      "tipo": "pago",
      "talonario": 12,
      "concepto": "Cuota del préstamo médico (ejemplo)",
      "monto": 18500
    }
  },
  {
    "id": "deudages",
    "slug": "deuda-ges",
    "sala": "beneficiario",
    "cat": "deudas",
    "nombre": "Pagar deuda GES",
    "icono": "M3 7h18v10H3zM3 11h18M7 15h3",
    "molde": {
      "tipo": "pago",
      "concepto": "Deuda de una atención GES (ejemplo)",
      "monto": 25000
    }
  },
  {
    "id": "condon",
    "slug": "condonacion",
    "sala": "beneficiario",
    "cat": "deudas",
    "nombre": "Condonación de deuda",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "tipo",
          "l": "Atención",
          "q": "¿De qué atención es la deuda?",
          "ops": [
            "Atención GES",
            "Atención no GES"
          ]
        }
      ],
      "campos": [
        [
          "Deuda",
          "De ejemplo"
        ]
      ]
    }
  },
  {
    "id": "garantia",
    "slug": "garantia-ges",
    "sala": "beneficiario",
    "cat": "seg",
    "nombre": "Estado de garantía GES",
    "icono": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
    "molde": {
      "tipo": "con",
      "seg": [
        "Ingresada",
        "En plazo",
        "Atendida"
      ],
      "at": 1,
      "campos": [
        [
          "Problema de salud",
          "De ejemplo"
        ],
        [
          "Le quedan",
          "12 días (ejemplo)"
        ]
      ],
      "dice": "Su garantía está dentro del plazo. Si hubiera un atraso, puede solicitar a Fonasa un segundo prestador."
    }
  },
  {
    "id": "licencia",
    "slug": "licencia-medica",
    "sala": "beneficiario",
    "cat": "seg",
    "nombre": "Estado de licencia médica",
    "icono": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
    "molde": {
      "tipo": "con",
      "seg": [
        "Recibida",
        "En revisión",
        "Resuelta"
      ],
      "at": 1,
      "campos": [
        [
          "Licencia",
          "N° de ejemplo"
        ]
      ],
      "dice": "Su licencia está en revisión."
    }
  },
  {
    "id": "inscripcion",
    "slug": "libre-eleccion",
    "sala": "prestador",
    "cat": "pconv",
    "nombre": "Convenio de libre elección",
    "icono": "M5 3h14v12H5zM9 8h6M10 15v6l2-1.5 2 1.5v-6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "que",
          "l": "Necesita",
          "q": "¿Qué necesita hacer con el convenio?",
          "ops": [
            "Inscribirme",
            "Actualizar mis datos",
            "Renunciar"
          ]
        },
        {
          "k": "como",
          "l": "Como",
          "q": "¿Como persona natural o jurídica?",
          "ops": [
            "Persona natural",
            "Persona jurídica"
          ]
        }
      ]
    }
  },
  {
    "id": "emision",
    "slug": "emision-de-bonos",
    "sala": "prestador",
    "cat": "pconv",
    "nombre": "Emisión electrónica de bonos",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    "molde": {
      "tipo": "sol",
      "campos": [
        [
          "Convenio",
          "Emisión electrónica de bonos"
        ],
        [
          "Lugar de atención",
          "De ejemplo"
        ]
      ]
    }
  },
  {
    "id": "cuenta",
    "slug": "cuenta-y-forma-de-pago",
    "sala": "prestador",
    "cat": "ppagos",
    "nombre": "Cuenta y forma de pago",
    "icono": "M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18M12 3l9 5H3z",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "que",
          "l": "Cambia",
          "q": "¿Qué desea cambiar?",
          "ops": [
            "La cuenta bancaria",
            "La modalidad de pago"
          ]
        }
      ],
      "campos": [
        [
          "Regla",
          "La cuenta tiene que estar a nombre del mismo RUT del prestador"
        ]
      ]
    }
  },
  {
    "id": "consultapago",
    "slug": "consultar-pagos",
    "sala": "prestador",
    "cat": "ppagos",
    "nombre": "Consultar pagos",
    "icono": "M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM15 15l6 6",
    "molde": {
      "tipo": "con",
      "seg": [
        "Liquidados",
        "En proceso",
        "Pagado"
      ],
      "at": 2,
      "campos": [
        [
          "Último pago",
          "05-12-2026 (ejemplo)"
        ],
        [
          "Bonos incluidos",
          "14 (ejemplo)"
        ]
      ],
      "dice": "Su último pago ya fue realizado. Aquí tiene el detalle."
    }
  },
  {
    "id": "cartola",
    "slug": "cartola",
    "sala": "prestador",
    "cat": "ppagos",
    "nombre": "Cartola de pagos",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    "molde": {
      "tipo": "cert",
      "preg": [
        {
          "k": "anio",
          "l": "Año",
          "q": "¿De qué año la necesita?",
          "ops": [
            "2025",
            "2026"
          ]
        }
      ],
      "campos": [
        [
          "Pagos",
          "Detalle de ejemplo"
        ]
      ]
    }
  },
  {
    "id": "liquidar",
    "slug": "liquidar-bonos",
    "sala": "prestador",
    "cat": "pbonos",
    "nombre": "Liquidar bonos",
    "icono": "M3 7h18v10H3zM3 11h18M7 15h3",
    "molde": {
      "tipo": "sol",
      "campos": [
        [
          "Bonos atendidos",
          "14 (ejemplo)"
        ],
        [
          "Período",
          "Noviembre de 2026 (ejemplo)"
        ]
      ]
    }
  },
  {
    "id": "rechazados",
    "slug": "bonos-rechazados",
    "sala": "prestador",
    "cat": "pbonos",
    "nombre": "Revisar bonos rechazados",
    "icono": "M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM15 15l6 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "bono",
          "l": "Bono",
          "q": "¿Qué bono desea que revisemos?",
          "ops": [
            "Bono D-51002",
            "Bono D-51017",
            "Bono D-51040"
          ]
        }
      ],
      "campos": [
        [
          "Motivo del rechazo",
          "De ejemplo"
        ]
      ]
    }
  },
  {
    "id": "previsional",
    "slug": "previsional",
    "sala": "prestador",
    "cat": "pcert",
    "nombre": "Certificado previsional",
    "icono": "M5 3h14v12H5zM9 8h6M10 15v6l2-1.5 2 1.5v-6",
    "molde": {
      "tipo": "cert",
      "campos": [
        [
          "Estado",
          "Al día (ejemplo)"
        ]
      ],
      "dice": "Aquí tiene su certificado previsional."
    }
  },
  {
    "id": "honorarios",
    "slug": "honorarios",
    "sala": "prestador",
    "cat": "pcert",
    "nombre": "Certificado de honorarios",
    "icono": "M5 3h14v12H5zM9 8h6M10 15v6l2-1.5 2 1.5v-6",
    "molde": {
      "tipo": "cert",
      "preg": [
        {
          "k": "anio",
          "l": "Año",
          "q": "¿De qué año lo necesita?",
          "ops": [
            "2025",
            "2026"
          ]
        }
      ],
      "campos": [
        [
          "Honorarios",
          "Monto de ejemplo"
        ]
      ]
    }
  },
  {
    "id": "pagarcotemp",
    "slug": "pagar",
    "sala": "empleador",
    "cat": "epagar",
    "nombre": "Pagar cotizaciones",
    "icono": "M3 7h18v10H3zM3 11h18M7 15h3",
    "molde": {
      "tipo": "pago",
      "preg": [
        {
          "k": "mes",
          "l": "Mes",
          "q": "¿Qué mes desea pagar?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ],
      "concepto": "Cotizaciones de salud de sus 6 trabajadores (ejemplo)",
      "monto": 252000
    }
  },
  {
    "id": "cuponesemp",
    "slug": "cuotas-de-prestamos",
    "sala": "empleador",
    "cat": "epagar",
    "nombre": "Cuotas de préstamos médicos",
    "icono": "M3 7h18v10H3zM3 11h18M7 15h3",
    "molde": {
      "tipo": "pago",
      "talonario": 12,
      "concepto": "Cuota del préstamo médico de un trabajador (ejemplo)",
      "monto": 18500
    }
  },
  {
    "id": "boletin",
    "slug": "boletin-laboral",
    "sala": "empleador",
    "cat": "edeudas",
    "nombre": "Deuda en el boletín laboral",
    "icono": "M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM15 15l6 6",
    "molde": {
      "tipo": "con",
      "seg": [
        "Revisado",
        "Sin deuda"
      ],
      "at": 1,
      "campos": [
        [
          "Deuda publicada",
          "No tiene (ejemplo)"
        ]
      ],
      "dice": "No tiene deudas publicadas en el boletín laboral."
    }
  },
  {
    "id": "mora",
    "slug": "mora-presunta",
    "sala": "empleador",
    "cat": "edeudas",
    "nombre": "Mora presunta",
    "icono": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
    "molde": {
      "tipo": "con",
      "seg": [
        "Detectada",
        "Aviso enviado",
        "Aclarada"
      ],
      "at": 1,
      "campos": [
        [
          "Mora presunta",
          "Un mes de ejemplo"
        ],
        [
          "Qué hacer",
          "Pagarlo o aclarar por qué no corresponde"
        ]
      ],
      "dice": "Registra un mes con mora presunta. Puede pagarlo o aclararlo."
    }
  },
  {
    "id": "multas",
    "slug": "multas-e-intereses",
    "sala": "empleador",
    "cat": "edeudas",
    "nombre": "Condonación de multas e intereses",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    "molde": {
      "tipo": "sol",
      "intro": "Esta condonación Fonasa la da de forma excepcional.",
      "preg": [
        {
          "k": "que",
          "l": "Pide",
          "q": "¿Qué deuda desea que se condone?",
          "ops": [
            "Las multas",
            "Los intereses",
            "Las dos cosas"
          ]
        }
      ]
    }
  },
  {
    "id": "malentemp",
    "slug": "mal-enteradas",
    "sala": "empleador",
    "cat": "ecorr",
    "nombre": "Cotizaciones mal enteradas",
    "icono": "M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM15 15l6 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "mes",
          "l": "Mes",
          "q": "¿De qué mes?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ]
    }
  },
  {
    "id": "regulemp",
    "slug": "regularizar",
    "sala": "empleador",
    "cat": "ecorr",
    "nombre": "Regularizar cotizaciones",
    "icono": "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "mes",
          "l": "Mes",
          "q": "¿Qué mes desea regularizar?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ]
    }
  },
  {
    "id": "isapreemp",
    "slug": "isapre",
    "sala": "empleador",
    "cat": "ecorr",
    "nombre": "Recuperar lo pagado a una Isapre",
    "icono": "M9 7H4V2M4 7a8 8 0 1 1-1 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "mes",
          "l": "Desde",
          "q": "¿Desde qué mes se pagó mal?",
          "ops": [
            "el mes pasado",
            "hace dos meses",
            "hace tres meses"
          ]
        }
      ],
      "campos": [
        [
          "Isapre",
          "Isapre de ejemplo"
        ]
      ]
    }
  },
  {
    "id": "excesoemp",
    "slug": "pagado-de-mas",
    "sala": "empleador",
    "cat": "ecorr",
    "nombre": "Devolución de lo pagado de más",
    "icono": "M9 7H4V2M4 7a8 8 0 1 1-1 6",
    "molde": {
      "tipo": "sol",
      "preg": [
        {
          "k": "modo",
          "l": "Forma",
          "q": "¿Para un trabajador o para varios?",
          "ops": [
            "Un trabajador",
            "Varios trabajadores"
          ]
        }
      ]
    }
  }
];

export const FOLLETOS: Record<string, Folleto> = {
  "ges": {
    "titulo": "GES · Garantías Explícitas en Salud",
    "pdf": "folleto-ges",
    "secciones": [
      [
        "Qué es",
        "Una ley que le asegura atención en 90 problemas de salud. Si el suyo está en la lista, Fonasa tiene que atenderlo a tiempo, con calidad y con un límite a lo que usted paga."
      ],
      [
        "Las garantías",
        "Acceso, oportunidad, calidad y protección financiera. La de oportunidad fija un plazo máximo para atenderlo."
      ],
      [
        "Cómo se usa",
        "La puerta de entrada es su consultorio o la urgencia. Si se atiende fuera de la red GES de Fonasa, pierde la garantía. En la red pública no paga, por el Copago Cero."
      ],
      [
        "Si se atrasa",
        "Si no lo atienden en el plazo, puede pedirle a Fonasa un segundo prestador."
      ]
    ]
  },
  "ricarte": {
    "titulo": "Ley Ricarte Soto · tratamientos de alto costo",
    "pdf": "folleto-ricarte-soto",
    "secciones": [
      [
        "Qué es",
        "Paga el 100% de medicamentos, dispositivos y alimentos de alto costo para una lista de enfermedades que fija el Ministerio de Salud."
      ],
      [
        "Quién puede",
        "Todas las personas de Fonasa, de las Isapres y de las cajas de las Fuerzas Armadas y de Orden, sin importar cuánto ganen."
      ],
      [
        "Cómo se usa",
        "Su médico tratante postula el caso. Si lo aprueban, le avisan, y desde ese aviso empieza a recibir el tratamiento."
      ],
      [
        "Lo que no cubre",
        "Lo que no está en la lista del Ministerio de Salud."
      ]
    ]
  },
  "pad": {
    "titulo": "Bonos PAD · Pago Asociado a Diagnóstico",
    "pdf": "folleto-bonos-pad",
    "secciones": [
      [
        "Qué es",
        "Un paquete con lo necesario para una cirugía o un tratamiento, a un precio fijo que usted conoce antes."
      ],
      [
        "Quién puede",
        "Las personas de los tramos B, C y D, porque es parte de la libre elección."
      ],
      [
        "Cómo se usa",
        "Con la indicación de su médico, en un prestador que tenga convenio con Fonasa para ese paquete."
      ]
    ]
  },
  "sap": {
    "titulo": "Lista de espera · Sistema de Acceso Priorizado (SAP)",
    "pdf": "folleto-sap",
    "secciones": [
      [
        "Qué es",
        "Ayuda a acortar la espera de cirugías que no son GES ni Ricarte Soto. Cada año el Ministerio de Salud decide cuáles entran."
      ],
      [
        "Dos caminos",
        "Por la lista priorizada, Fonasa lo deriva a una clínica en convenio y usted no paga. Por libre elección, usted decide entrar y paga un copago que depende de su tramo."
      ],
      [
        "Quién puede",
        "Las personas de Fonasa. Los cupos dependen del presupuesto de cada año."
      ]
    ]
  }
};

export const INTENCIONES: Intencion[] = [
  {
    "letra": "A",
    "nombre": "Comprar o usar un bono",
    "ids": [
      "comprar",
      "copia",
      "devolucion",
      "valorizar",
      "protesis"
    ]
  },
  {
    "letra": "B",
    "nombre": "Pedir un certificado",
    "ids": [
      "certificado",
      "cotizaciones",
      "rutprov",
      "cartola",
      "previsional",
      "honorarios"
    ]
  },
  {
    "letra": "C",
    "nombre": "Pagar algo",
    "ids": [
      "pagar",
      "cupones",
      "deudages",
      "pagarcotemp",
      "cuponesemp"
    ]
  },
  {
    "letra": "D",
    "nombre": "Recuperar plata",
    "ids": [
      "devolucion",
      "exceso",
      "isapre",
      "protesis",
      "consultapago"
    ]
  },
  {
    "letra": "E",
    "nombre": "Saber cómo va algo",
    "ids": [
      "garantia",
      "licencia",
      "consultapago",
      "boletin"
    ]
  },
  {
    "letra": "F",
    "nombre": "Afiliarme o inscribir a alguien",
    "ids": [
      "afiliarse",
      "cargas",
      "aps",
      "traspaso",
      "inscripcion"
    ]
  },
  {
    "letra": "G",
    "nombre": "Ir a una sucursal o reclamar",
    "ids": [
      "sucursales",
      "agendar",
      "terreno",
      "reclamos"
    ]
  }
];
