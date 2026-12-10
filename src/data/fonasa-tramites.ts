// Trámites del concepto Fonasa, tomados de las capturas de fonasa.cl que mandó
// el dueño el 10 de diciembre de 2026 (Beneficiarios, Prestadores, Empleadores).
// `nombre`: nombre simple propuesto. `oficial`: nombre en fonasa.cl.
// `que`: resumen en una frase, a confirmar con fonasa.cl.
// `canales`, `acceso`, `quien`, `necesitas` y `pasos` solo están donde la
// captura los mostraba. `real: true`: la ficha resume el texto real de
// fonasa.cl (las capturas de las fichas llegaron el mismo día).

export type Perfil = 'personas' | 'prestadores' | 'empleadores';
export type Canal = 'linea' | 'sucursal' | 'telefono';
export interface Tramite {
  id: string; perfil: Perfil; tema: string; nombre: string; oficial: string; que: string;
  sigla?: string; top?: boolean; real?: boolean; demo?: string; demoTexto?: string;
  /** Dato útil extra de fonasa.cl. */ extra?: string;
  /** Lo que ganas con el trámite (lista de fonasa.cl). */ beneficios?: string[];
  canales?: Canal[]; acceso?: string[] | null; quien?: string; necesitas?: string[]; pasos?: string[];
}
export interface Tema { id: string; titulo: string; sub: string; icono: string }
export interface Respuesta { t: string; ir?: string; a?: string[] }

export const PERFILES: { id: Perfil; titulo: string; sub: string; icono: string }[] = [
  { id: 'personas', titulo: 'Me atiendo en Fonasa', sub: 'Personas y sus familias', icono: 'persona' },
  { id: 'prestadores', titulo: 'Atiendo pacientes', sub: 'Médicos, clínicas y centros', icono: 'estetoscopio' },
  { id: 'empleadores', titulo: 'Tengo trabajadores', sub: 'Empleadores', icono: 'maletin' },
];

export const TEMAS: Record<Perfil, Tema[]> = {
  personas: [
    { id: 'medico', titulo: 'Voy al médico', sub: 'Bonos, precios y dónde atenderte', icono: 'bono' },
    { id: 'papeles', titulo: 'Necesito un certificado', sub: 'Afiliación y cotizaciones', icono: 'doc' },
    { id: 'familia', titulo: 'Mi afiliación y mi familia', sub: 'Afiliarme, cargas y cotizaciones', icono: 'familia' },
    { id: 'ges', titulo: 'Enfermedad GES o licencia', sub: 'Garantías, deudas GES y licencias', icono: 'corazon' },
    { id: 'plata', titulo: 'Devoluciones y préstamos', sub: 'Plata que te devuelven o que debes', icono: 'plata' },
    { id: 'ayuda', titulo: 'Ayuda en persona', sub: 'Sucursales, visitas y reclamos', icono: 'pin' },
  ],
  prestadores: [
    { id: 'pagos', titulo: 'Pagos que te hace Fonasa', sub: 'Cuenta, cartola y bonos', icono: 'plata' },
    { id: 'convenio', titulo: 'Convenio con Fonasa', sub: 'Inscribirte, actualizar o renunciar', icono: 'doc' },
    { id: 'certificados', titulo: 'Certificados', sub: 'Previsional y de honorarios', icono: 'doc' },
    { id: 'ayuda', titulo: 'Ayuda', sub: 'Sucursales y reclamos', icono: 'pin' },
  ],
  empleadores: [
    { id: 'cotizaciones', titulo: 'Cotizaciones de tus trabajadores', sub: 'Pagar, regularizar y aclarar', icono: 'plata' },
    { id: 'deudas', titulo: 'Deudas y multas', sub: 'Boletín laboral, condonación y préstamos', icono: 'doc' },
    { id: 'devoluciones', titulo: 'Devoluciones', sub: 'Cotizaciones pagadas de más', icono: 'bono' },
    { id: 'ayuda', titulo: 'Ayuda', sub: 'Sucursales y reclamos', icono: 'pin' },
  ],
};

export const T: Tramite[] = [
  // --- Personas ---
  { id: 'bono-mle', perfil: 'personas', tema: 'medico', top: true, real: true, nombre: 'Comprar un bono para el médico', sigla: 'MLE', demo: '/fonasa/bono', oficial: 'Comprar bono consulta médica MLE (Modalidad Libre Elección)', que: 'Con el bono te atiendes con un médico o centro particular que tiene convenio con Fonasa.', canales: ['linea', 'sucursal'], acceso: ['ClaveÚnica'] },
  { id: 'valor-bono', perfil: 'personas', tema: 'medico', nombre: '¿Cuánto me va a costar el bono?', sigla: 'MLE', oficial: 'Conoce el valor de tu bono en la MLE', que: 'Ves el precio antes de comprar, según el médico o centro.' },
  { id: 'tipos-bono', perfil: 'personas', tema: 'medico', nombre: 'Tipos de bonos', oficial: 'Cotiza tu bono / Tipos de bonos', que: 'Qué bono sirve para cada atención.' },
  { id: 'pad', perfil: 'personas', tema: 'medico', real: true, nombre: 'Cirugía o tratamiento a precio conocido', sigla: 'Bono PAD', oficial: 'Compra tu Bono PAD (Pago Asociado a Diagnóstico)', que: 'Un bono para resolver un problema de salud completo, a un precio conocido antes, con un médico o clínica en convenio.', canales: ['linea', 'sucursal'], acceso: ['ClaveÚnica', 'RUT'],
    necesitas: ['Que tu problema de salud esté en la lista de problemas cubiertos por el PAD.', 'Elegir un médico o clínica en convenio.'],
    extra: 'Si necesitas ayuda para pagarlo, puedes pedir un préstamo médico. Ese préstamo se pide solo en una sucursal.' },
  { id: 'red', perfil: 'personas', tema: 'medico', nombre: 'Dónde me puedo atender', oficial: 'Red de prestadores', que: 'Médicos, clínicas y centros con convenio.' },

  { id: 'cert-afiliacion', perfil: 'personas', tema: 'papeles', top: true, real: true, nombre: 'Certificado de afiliación', oficial: 'Certificado de afiliación a Fonasa', que: 'Papel que dice que estás en Fonasa. Si estás en una Isapre, te dan uno de "No afiliación".', canales: ['linea', 'sucursal'], acceso: ['ClaveÚnica'],
    quien: 'Cualquier persona. Si lo pide otra persona por ti, necesita un poder notarial.',
    necesitas: ['En línea: tu ClaveÚnica, en Mi Fonasa.', 'En una sucursal: tu cédula de identidad, o tu pasaporte si tienes RUT provisorio.', 'Si vas en nombre de otra persona: un poder notarial.'],
    extra: 'Si eres extranjero y tienes RUT provisorio, hay un trámite propio: "Certificado si tienes RUT provisorio".' },
  { id: 'cert-cotizaciones', perfil: 'personas', tema: 'papeles', nombre: 'Certificado de cotizaciones', oficial: 'Emitir certificados de cotizaciones', que: 'Papel con las cotizaciones de salud pagadas a tu nombre.' },
  { id: 'cert-rut-provisorio', perfil: 'personas', tema: 'papeles', nombre: 'Certificado si tienes RUT provisorio', oficial: 'Emitir certificados para RUT provisorio', que: 'Certificados para personas que aún no tienen RUT definitivo.' },

  { id: 'afiliate', perfil: 'personas', tema: 'familia', real: true, nombre: 'Afiliarme a Fonasa', oficial: 'Afíliate a Fonasa', que: 'Pides entrar a Fonasa. También sirve para actualizar tus datos.', canales: ['linea', 'sucursal'], acceso: ['ClaveÚnica', 'RUT'],
    quien: 'Trabajadores dependientes e independientes, personas jubiladas y personas sin recursos. Tus cargas legales (cónyuge, hijos u otras que cumplan los requisitos) también quedan cubiertas.',
    necesitas: ['En línea: tu ClaveÚnica.', 'En una sucursal: tu cédula de identidad, o tu pasaporte si tienes RUT provisorio.'],
    pasos: ['Entra a Mi Fonasa con tu ClaveÚnica, o ve a una sucursal.', 'Pide la afiliación.', 'Tú y tus cargas quedan con acceso a la red pública y privada en convenio.'] },
  { id: 'cargas', perfil: 'personas', tema: 'familia', real: true, nombre: 'Agregar a mi familia (cargas)', oficial: 'Cargas afiliadas', que: 'Si cotizas en Fonasa, puedes sumar una carga para que también tenga cobertura.', canales: ['linea'], acceso: ['ClaveÚnica', 'RUT'],
    quien: 'La persona titular que cotiza en Fonasa.',
    beneficios: ['Comprar bonos para atenderse con médicos y centros particulares en convenio.', 'Comprar un Bono PAD (precio conocido).', 'Pedir préstamos médicos.', 'Atenderse con copago cero en la red pública.', 'Hacerse el Examen de Medicina Preventiva (EMP) en la red pública.', 'Tener la cobertura AUGE/GES.'] },
  { id: 'pagar-cotiz-p', perfil: 'personas', tema: 'familia', nombre: 'Pagar mis cotizaciones', oficial: 'Pagar cotizaciones', que: 'Para quienes pagan su propia cotización de salud.' },
  { id: 'mal-enteradas-p', perfil: 'personas', tema: 'familia', nombre: 'Revisar cotizaciones mal pagadas', sigla: 'mal enteradas', oficial: 'Cotizaciones mal enteradas en Fonasa', que: 'Cuando tus cotizaciones se pagaron mal.' },

  { id: 'ges-estado', perfil: 'personas', tema: 'ges', real: true, nombre: '¿Cuándo me tienen que atender?', sigla: 'garantía GES', oficial: 'Consultar estado de garantía de oportunidad AUGE/GES', que: 'Revisa tu problema de salud GES: dónde te corresponde atenderte y la fecha máxima para que te atiendan.', canales: ['linea'], acceso: ['ClaveÚnica'],
    quien: 'Cualquier persona a la que le hayan notificado un problema de salud GES.' },
  { id: 'ges-deuda', perfil: 'personas', tema: 'ges', nombre: 'Ver y pagar mi deuda GES', oficial: 'Consultar y pagar deuda GES', que: 'Lo que debes por atenciones GES y cómo pagarlo.' },
  { id: 'ges-condonacion', perfil: 'personas', tema: 'ges', nombre: 'Pedir que me perdonen una deuda GES', sigla: 'condonación', oficial: 'Condonación de deuda de Atención Institucional GES', que: 'Solicitud para que se anule una deuda GES de la red pública.' },
  { id: 'licencia', perfil: 'personas', tema: 'ges', top: true, real: true, nombre: '¿En qué va mi licencia médica?', oficial: 'Consultar estado de licencia médica', que: 'Revisa si la COMPIN aprobó, rechazó o tiene pendiente tu licencia, y cuándo y quién te paga el subsidio.', canales: ['linea'], acceso: ['ClaveÚnica', 'RUT'],
    quien: 'Las personas afiliadas a Fonasa.',
    extra: 'El subsidio lo paga BancoEstado o una Caja de Compensación (CCAF). La consulta te dice cuál y en qué fecha.' },

  { id: 'devolucion-bono', perfil: 'personas', tema: 'plata', real: true, nombre: 'Devolver un bono que no usé', oficial: 'Devolución de bono de atención de salud', que: 'Si compraste un bono y no lo usaste, te devuelven lo que pagaste.', canales: ['linea', 'sucursal'], acceso: ['RUT'],
    quien: 'Quien compró el bono y no lo usó.',
    extra: 'Tienes 5 años desde que se emitió el bono para pedir la devolución. Se devuelve lo que pagaste, con débito o en efectivo.' },
  { id: 'protesis', perfil: 'personas', tema: 'plata', nombre: 'Reembolso de prótesis y órtesis', oficial: 'Reembolso de Prótesis y Órtesis', que: 'Te devuelven parte de lo que pagaste por una prótesis u órtesis.' },
  { id: 'prestamos-p', perfil: 'personas', tema: 'plata', nombre: 'Pagar un préstamo médico', oficial: 'Consultar y descarga cupones para el pago de préstamos médicos', que: 'Descarga los cupones para pagar un préstamo de salud.' },

  { id: 'sucursales-p', demo: '/fonasa/sucursales', demoTexto: 'Ver sucursales', perfil: 'personas', tema: 'ayuda', top: true, real: true, nombre: 'Buscar una sucursal', oficial: 'Sucursales', que: 'Fonasa tiene sucursales en todas las regiones del país.', canales: ['linea', 'sucursal'] },
  { id: 'agenda', perfil: 'personas', tema: 'ayuda', nombre: 'Pedir hora en una sucursal', oficial: 'Agenda tu visita', que: 'Reserva una hora para que te atiendan sin esperar.' },
  { id: 'terreno', perfil: 'personas', tema: 'ayuda', nombre: 'Fonasa en mi comuna', oficial: 'Fonasa en terreno', que: 'Cuándo pasa Fonasa por tu barrio o comuna.' },
  { id: 'reclamos-p', perfil: 'personas', tema: 'ayuda', nombre: 'Hacer un reclamo o una consulta', oficial: 'Consultas, sugerencias, denuncias, felicitaciones y reclamos', que: 'Escríbele a Fonasa: reclamos, consultas, sugerencias o felicitaciones.' },

  // --- Prestadores ---
  { id: 'cuenta-bancaria', perfil: 'prestadores', tema: 'pagos', real: true, nombre: 'Cambiar la cuenta donde recibo los pagos', oficial: 'Actualizar cuenta bancaria para pagos', que: 'Para prestadores privados en convenio MLE, de primera o segunda categoría.', canales: ['linea', 'sucursal'], acceso: ['ClaveÚnica'],
    quien: 'Prestadores privados en convenio Modalidad Libre Elección (MLE), de primera o segunda categoría tributaria.',
    necesitas: ['El Mandato de Pago Fonasa, llenado con letra imprenta y firmado por ti o tu representante legal.', 'Tu cédula de identidad escaneada (sociedades: rol y RUT del representante legal).', 'Una cuenta a nombre del mismo RUT del prestador: corriente, vista, cuenta RUT o chequera electrónica.'],
    pasos: ['Llena y firma el Mandato de Pago.', 'Escanéalo junto a tu cédula.', 'Envíalo al correo de pagos a prestadores que indica fonasa.cl, o hazlo en línea con ClaveÚnica.'] },
  { id: 'modalidad-pago', perfil: 'prestadores', tema: 'pagos', nombre: 'Cambiar cómo me paga Fonasa', oficial: 'Cambio en la modalidad de pago', que: 'Modifica la forma en que recibes los pagos.' },
  { id: 'consulta-pago', perfil: 'prestadores', tema: 'pagos', nombre: '¿Cuándo me pagan?', oficial: 'Consulta pago prestadores', que: 'Revisa el estado de tus pagos.' },
  { id: 'cartola', perfil: 'prestadores', tema: 'pagos', nombre: 'Cartola de pagos', sigla: 'MLE', oficial: 'Obtener cartola de pagos, prestadores Modalidad Libre Elección', que: 'Detalle de lo que Fonasa te ha pagado.' },
  { id: 'liquidar', perfil: 'prestadores', tema: 'pagos', nombre: 'Cobrar los bonos que atendí', sigla: 'liquidar', oficial: 'Liquidar bonos de atención de salud Fonasa', que: 'Presentas los bonos para que Fonasa te los pague.' },
  { id: 'rechazados', perfil: 'prestadores', tema: 'pagos', nombre: 'Revisar bonos rechazados', oficial: 'Solicitar revisión de bonos de atención de salud rechazados', que: 'Pides que revisen un bono que no te pagaron.' },
  { id: 'convenio-natural', perfil: 'prestadores', tema: 'convenio', nombre: 'Convenio como persona', oficial: 'Solicitar Inscripción, Actualización o Renuncia a Convenio Libre Elección para prestadores naturales', que: 'Inscribirte, actualizar o renunciar al convenio MLE como persona natural.' },
  { id: 'convenio-juridico', perfil: 'prestadores', tema: 'convenio', nombre: 'Convenio como empresa', oficial: 'Solicitar Inscripción, Actualización o Renuncia a Convenio Libre Elección, Prestador Jurídico', que: 'Lo mismo, para clínicas, centros y sociedades.' },
  { id: 'emision-electronica', perfil: 'prestadores', tema: 'convenio', nombre: 'Emitir bonos electrónicos', oficial: 'Solicitar convenio para emisión electrónica de bonos', que: 'Convenio para vender bonos en tu consulta.' },
  { id: 'cert-previsional', perfil: 'prestadores', tema: 'certificados', nombre: 'Certificado previsional', oficial: 'Certificado previsional para servicios de salud', que: 'Certificado previsional para prestadores.' },
  { id: 'cert-honorarios', perfil: 'prestadores', tema: 'certificados', nombre: 'Certificado de honorarios', sigla: 'MLE', oficial: 'Obtener certificado de honorarios, prestadores Modalidad Libre Elección', que: 'Resumen de honorarios pagados por Fonasa.' },
  { id: 'reclamos-pr', perfil: 'prestadores', tema: 'ayuda', nombre: 'Hacer un reclamo o una consulta', oficial: 'Consultas, sugerencias, denuncias, felicitaciones y reclamos', que: 'Escríbele a Fonasa.' },
  { id: 'sucursales-pr', demo: '/fonasa/sucursales', demoTexto: 'Ver sucursales', perfil: 'prestadores', tema: 'ayuda', nombre: 'Buscar una sucursal', oficial: 'Sucursales', que: 'Direcciones y horarios.' },

  // --- Empleadores ---
  { id: 'pagar-cotiz-e', perfil: 'empleadores', tema: 'cotizaciones', nombre: 'Pagar cotizaciones', oficial: 'Pagar cotizaciones', que: 'Paga las cotizaciones de salud de tus trabajadores.' },
  { id: 'regularizar', perfil: 'empleadores', tema: 'cotizaciones', nombre: 'Ponerme al día con cotizaciones', sigla: 'regularización', oficial: 'Solicitar regularización de cotizaciones', que: 'Corrige cotizaciones pendientes o mal declaradas.' },
  { id: 'mora', perfil: 'empleadores', tema: 'cotizaciones', nombre: 'Aclarar una deuda presunta', sigla: 'mora presunta', oficial: 'Mora presunta', que: 'Cuando aparecen cotizaciones que Fonasa presume impagas.' },
  { id: 'mal-enteradas-e', perfil: 'empleadores', tema: 'cotizaciones', nombre: 'Revisar cotizaciones mal pagadas', sigla: 'mal enteradas', oficial: 'Cotizaciones mal enteradas en Fonasa', que: 'Cuando se pagaron mal.' },
  { id: 'boletin', perfil: 'empleadores', tema: 'deudas', nombre: '¿Aparezco en el boletín laboral?', oficial: 'Consultar deuda publicada en boletín laboral vigente', que: 'Revisa si tienes deuda publicada.' },
  { id: 'condonacion-multas', perfil: 'empleadores', tema: 'deudas', real: true, nombre: 'Pedir que me perdonen intereses', sigla: 'condonación', oficial: 'Condonación de multas e intereses', que: 'Fonasa puede, excepcionalmente, eximirte de los intereses de una deuda de cotizaciones declaradas y no pagadas (DNP).', canales: ['linea', 'sucursal', 'telefono'], acceso: null,
    quien: 'Empleadores con deuda de cotizaciones declaradas y no pagadas (DNP).',
    necesitas: ['Saber qué deuda tienes (puedes revisarla en "¿Aparezco en el boletín laboral?").'],
    pasos: ['Elige cómo hacerlo: en línea, en una sucursal o llamando al 600 360 3000.', 'Pide la condonación de intereses.', 'Fonasa revisa tu caso: es una medida excepcional.'] },
  { id: 'prestamos-e', perfil: 'empleadores', tema: 'deudas', nombre: 'Cupones de préstamos médicos', oficial: 'Consultar y descarga cupones para el pago de préstamos médicos', que: 'Descarga cupones para pagar préstamos médicos.' },
  { id: 'exceso-individual', perfil: 'empleadores', tema: 'devoluciones', nombre: 'Devolución por pago de más (un trabajador)', oficial: 'Solicitar a Fonasa devolución cotizaciones de salud pagada en exceso (proceso individual)', que: 'Pide la devolución de cotizaciones pagadas de más.' },
  { id: 'exceso-masivo', perfil: 'empleadores', tema: 'devoluciones', nombre: 'Devolución por pago de más (varios trabajadores)', oficial: 'Solicitar a Fonasa devolución cotizaciones de salud pagada en exceso (proceso masivo)', que: 'Lo mismo, para muchos trabajadores a la vez.' },
  { id: 'isapre', perfil: 'empleadores', tema: 'devoluciones', nombre: 'Recuperar cotizaciones pagadas a una Isapre', oficial: 'Solicitar recuperación de cotizaciones mal pagadas en una Isapre', que: 'Cuando se pagó a una Isapre lo que correspondía a Fonasa.' },
  { id: 'reclamos-e', perfil: 'empleadores', tema: 'ayuda', nombre: 'Hacer un reclamo o una consulta', oficial: 'Consultas, sugerencias, denuncias, felicitaciones y reclamos', que: 'Escríbele a Fonasa.' },
  { id: 'sucursales-e', demo: '/fonasa/sucursales', demoTexto: 'Ver sucursales', perfil: 'empleadores', tema: 'ayuda', nombre: 'Buscar una sucursal', oficial: 'Sucursales', que: 'Direcciones y horarios.' },
];

// Asistente "No sé qué trámite necesito" (personas). Cada respuesta lleva a
// otra pregunta o a trámites.
export const ASISTENTE: Record<string, { p: string; r: Respuesta[] }> = {
  inicio: { p: '¿Qué necesitas hoy?', r: [
    { t: 'Ir al médico o hacerme un examen', ir: 'medico' },
    { t: 'Me van a operar', a: ['pad', 'red'] },
    { t: 'Un certificado o un papel', ir: 'papel' },
    { t: 'Tengo una enfermedad GES o estoy con licencia', ir: 'ges' },
    { t: 'Plata: una devolución, un reembolso o una deuda', ir: 'plata' },
    { t: 'Afiliarme o sumar a mi familia', a: ['afiliate', 'cargas'] },
    { t: 'Hablar con una persona', a: ['sucursales-p', 'agenda', 'terreno', 'reclamos-p'] },
  ] },
  medico: { p: '¿Qué quieres saber?', r: [
    { t: 'Quiero comprar el bono', a: ['bono-mle'] },
    { t: 'Cuánto me va a costar', a: ['valor-bono', 'tipos-bono'] },
    { t: 'Dónde me puedo atender', a: ['red'] },
  ] },
  papel: { p: '¿Qué papel necesitas?', r: [
    { t: 'Uno que diga que estoy en Fonasa', a: ['cert-afiliacion'] },
    { t: 'Uno con mis cotizaciones pagadas', a: ['cert-cotizaciones'] },
    { t: 'Tengo RUT provisorio', a: ['cert-rut-provisorio'] },
  ] },
  ges: { p: '¿Qué te pasa?', r: [
    { t: 'Quiero saber cuándo me atienden por GES', a: ['ges-estado'] },
    { t: 'Tengo una deuda GES', a: ['ges-deuda', 'ges-condonacion'] },
    { t: 'Quiero saber en qué va mi licencia', a: ['licencia'] },
  ] },
  plata: { p: '¿Qué pasó?', r: [
    { t: 'Compré un bono y no lo usé', a: ['devolucion-bono'] },
    { t: 'Pagué una prótesis u órtesis', a: ['protesis'] },
    { t: 'Tengo que pagar un préstamo médico', a: ['prestamos-p'] },
    { t: 'Tengo una deuda GES', a: ['ges-deuda', 'ges-condonacion'] },
  ] },
};

export const porId = (id: string) => {
  const t = T.find((x) => x.id === id);
  if (!t) throw new Error(`Trámite desconocido: ${id}`);
  return t;
};
export const temaDe = (t: Tramite) => TEMAS[t.perfil].find((x) => x.id === t.tema)!;
// Dirección de cada pantalla.
export const url = {
  perfil: (p: Perfil) => (p === 'personas' ? '/fonasa/tramites' : `/fonasa/tramites/${p}`),
  tema: (p: Perfil, tema: string) => `/fonasa/tramites/${p}/${tema}`,
  ficha: (id: string) => `/fonasa/tramite/${id}`,
  asistente: (paso = 'inicio') => (paso === 'inicio' ? '/fonasa/asistente' : `/fonasa/asistente/${paso}`),
};
