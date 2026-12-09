# Sitios del Estado: qué molesta y cómo lo resolvería Dicarch

Investigación del 9 de diciembre de 2026. Versión editable: https://claude.ai/artifact/5gsziZnGaM6hFEMtyC477H

**Lo que más molesta de los sitios del Estado no es la velocidad, sino no saber qué pasa ni qué hacer cuando algo falla.** Ahí Dicarch puede mostrar su valor con conceptos de diseño.

- **Velocidad:** solo Fonasa (8,4 s) y el SII (5,0 s) superan los 2,5 s recomendados.
- **Caídas:** cinco de los seis sitios tuvieron caídas reportadas en prensa entre 2024 y 2026.
- **Información:** hay lenguaje técnico, guías en PDF, instrucciones que se contradicen y pagos sin comprobante claro.

> Los hechos de prensa salen de resúmenes de búsqueda. La red del entorno no permitió abrir las notas originales, así que **hay que revisar cada nota antes de citarla en una publicación**.

## Mediciones (9 dic 2026, PageSpeed vía Binker, simulación de teléfono móvil, una medición por portada)

| Sitio | Tarda (s) | Puntaje | Peso (MB) | Problema principal medido |
|---|---|---|---|---|
| Fonasa | 8,4 | 57 | 2,9 | 1,7 MB que se descargan de nuevo en cada visita; fotos 506 KB más pesadas de lo necesario |
| SII | 5,0 | 57 | 1,5 | La página se mueve mientras carga (0,43; lo bueno es menos de 0,1) |
| DEMRE | 1,8 | 95 | 1,1 | El texto queda invisible hasta 1,2 s mientras cargan las tipografías |
| ClaveÚnica | 1,7 | 94 | 1,8 | 382 KB de código que la portada no usa |
| ChileAtiende | 1,5 | 99 | 1,0 | Sin problemas graves |
| Registro Civil | sin medir | — | — | No mostró contenido durante la medición |

## SII

**Lo que se reclama**
- **Lentitud en la Operación Renta 2025:** el SII reconoció lentitud el 30 de abril de 2025, entre las 12:34 y las 12:44, y condonó multas e intereses hasta el 9 de mayo ([Chócale](https://chocale.cl/2025/05/sii-condonara-multas-e-intereses-a-quienes-declaren-impuestos-atrasados-por-caidas-en-su-sistema/)).
- **Caídas, bloqueos e inconsistencias:** el Colegio de Contadores los denunció en 2025 ([Cámara](https://www.camara.cl/cms/?p=86730)). En septiembre de 2024 hubo una caída masiva ([Pauta](https://www.pauta.cl/dato-en-pauta/2024/09/24/usuarios-reportan-masiva-caida-del-sitio-web-del-servicio-de-impuestos-internos.html)).
- **Difícil de entender:** en una encuesta antigua del propio SII, la gente dijo que el sistema era difícil de entender, que no sabía cómo hacer el trámite y que le costaba obtener la clave ([SII](https://www.sii.cl/sobre_el_sii/problemas_destacados_encuenta.html)).
- **También hay mejoras:** los reclamos web de abril bajaron de 1.473 (2024) a 1.148 (2025), y la satisfacción neta subió de 65,1 a 73,4 ([Cámara](https://www.camara.cl/cms/?p=86730)).

**Lo medido:** tarda 5,0 s. La página se mueve 0,43, más de 4 veces el límite. El texto queda invisible hasta 0,7 s. Las guías paso a paso son PDF ([ejemplo](https://www.sii.cl/servicios_online/guia_bhe_sin_datos_del_receptor.pdf)).

**Propuesta Dicarch**
1. **Portada por tareas:** "¿Qué necesitas hacer?" con las tareas más buscadas: declarar renta, emitir una boleta de honorarios, ver mi situación tributaria, iniciar actividades y recuperar la clave.
2. **Que no se mueva:** espacio reservado para fotos y avisos.
3. **Lenguaje simple:** cada término técnico, explicado al lado.
4. **Guías en la página,** en pasos numerados, no en PDF.
5. **Aviso de estado visible** cuando el sitio está lento, que diga si habrá plazo extra.

## Fonasa

**Lo que se reclama**
- **Falla nacional del 15 de mayo de 2025:** Mi Fonasa y las sucursales quedaron sin sistema ([CNN Chile](https://www.cnnchile.com/pais/fonasa-reporta-falla-critica-y-alerta-sobre-suspension-prolongada-de-sus-servicios-digitales/), [Pauta](https://www.pauta.cl/actualidad/2025/05/15/fonasa-no-tendra-sistema-durante-todo-este-jueves-sucursales-y-sitio-web-estan-caidos.html)). Los medios tuvieron que explicar qué hacer con los bonos ([24 Horas](https://www.24horas.cl/actualidad/nacional/caida-sistema-fonasa-explica-que-hacer-usuarios-bonos)).
- **Problemas para iniciar sesión** ([Reclamos.cl](https://www.reclamos.cl/fonasa/reclamo/2024/jun/fonasa-pagina-web-con-problemas-al-logearse)).
- **Todo depende de ClaveÚnica:** Mi Fonasa se usa con RUT y ClaveÚnica para certificados, bonos y sucursales ([BioBioChile](https://www.biobiochile.cl/noticias/servicios/toma-nota/2025/08/06/mi-fonasa-que-tramites-en-linea-te-permite-hacer-la-sucursal-virtual.shtml)).

**Lo medido:**
- Tarda 8,4 s y pesa 2,9 MB.
- Las fotos podrían pesar 506 KB menos.
- Descarga 467 KB de código que la portada no usa.
- El servidor podría responder hasta 1,6 s antes.
- Archivos que frenan la primera vista: hasta 1,8 s.
- Quien vuelve a entrar descarga de nuevo 1,7 MB.

**Propuesta Dicarch**
1. **Portada de menos de 1 MB.**
2. **Accesos directos:** comprar un bono, certificado de afiliación, saber mi tramo y buscar sucursal.
3. **Plan B a la vista cuando el sistema falla:** ir a una sucursal o llamar al 600 360 3000.
4. **Información pública sin iniciar sesión:** tramos, precios y horarios.

## Registro Civil

**Lo que se reclama**
- **Intermitencias en marzo de 2025:** no se podía renovar el carnet ni obtener certificados ([The Clinic](https://www.theclinic.cl/2025/03/06/persisten-los-problemas-en-el-registro-civil-usuarios-reportan-fallas-e-intermitencia-en-el-sitio-que-dificultan-acceder-a-tramites-esenciales/)).
- **Caída en diciembre de 2024:** falló la renovación en línea de la cédula ([Emol](https://www.emol.com/noticias/Nacional/2024/12/20/1152000/registro-civil-sistema-caido-intermitencia.html)).
- **Pagar y quedar sin nada:** en julio de 2026, un usuario pagó y la página se cayó; otros reclaman certificados pagados que no llegaron ([Reclamos.cl](https://www.reclamos.cl/registro-civil/reclamo/2026/jul/registro-civil-deficiente-sitio-web)).
- **No queda claro qué es gratis:** la prensa publica listas de certificados gratuitos ([24 Horas](https://www.24horas.cl/te-sirve/registro-civil/registro-civil-14-certificados-gratuitos-pedir-online), [Meganoticias](https://www.meganoticias.cl/dato-util/489981-certificados-gratis-registro-civil-vdsia-25-06-2025.html)).

**Propuesta Dicarch**
1. **"Gratis" o el precio, a la vista** antes de pedir el certificado.
2. **Comprobante que no se pierde:** número de operación en pantalla y por correo, y cómo recuperar el certificado si la página se corta.
3. **"Mis solicitudes":** en proceso, listo o con problema.
4. **Aviso de estado del servicio en la portada.**

## ChileAtiende

Es la portada más rápida (1,5 s, puntaje 99) y sirve de ejemplo positivo.

- No hay opiniones públicas recientes de usuarios.
- La OCDE advierte que la presencia web fragmentada de cada institución debilita a ChileAtiende ([OCDE](https://www.oecd.org/en/publications/digital-government-in-chile-improving-public-service-design-and-delivery_b94582e8-en/full-report/assessments-and-recommendations_5c36517e.html)).
- Las fichas de reclamos del SII y de Fonasa repiten información y mandan al sitio de cada institución ([ficha SII](https://www.chileatiende.gob.cl/fichas/3250-consultas-reclamos-felicitaciones-o-sugerencias-al-sii), [ficha Fonasa](https://www.chileatiende.gob.cl/fichas/9795-consultas-reclamos-y-sugerencias-a-fonasa-oirs)).

**Uso:**
- una publicación "así se hace";
- un concepto de ficha con un botón grande "Hacer el trámite", que lleve directo al paso exacto.

## ClaveÚnica

**Lo que se reclama**
- **Caída del 25 de mayo de 2026:** error 504 al entrar a Fonasa; también afectó el registro del cupón de gas ([Meganoticias](https://www.meganoticias.cl/nacional/522888-se-cae-que-pasa-con-clave-unica-caida-problemas-tramites-online-registro-civil-fonasa-25-05-2026.html), [T13](https://www.t13.cl/noticia/nacional/reportan-problemas-para-ingresar-realizar-tramites-clave-unica-25-5-2026)).
- **Bloqueados sin salida:** personas que no pueden recuperar la clave porque el correo o el teléfono registrado ya no existe ([Reclamos.cl](https://www.reclamos.cl/registro-civil/reclamo/2025/oct/registro-civil-clave-nica)).
- **Guías que se contradicen** sobre si se puede desbloquear en línea ([24 Horas](https://www.24horas.cl/te-sirve/registro-civil/registro-civil-como-recuperar-la-clave-unica-si-la-bloquee) vs. [Atención Chilena](https://atencionchilena.cl/?p=1947)).

**Lo medido:** tarda 1,7 s y descarga 382 KB de código que no usa.

**Propuesta Dicarch**
1. **Recuperación con preguntas simples:** "¿Tienes acceso a tu correo o teléfono registrado?" Si es sí, en línea; si es no, en el Registro Civil con el carnet vigente.
2. **Errores que digan qué hacer:** "El sitio de Fonasa no responde. Tu ClaveÚnica está bien; intenta en unos minutos".
3. **Página de estado de los servicios.**

## DEMRE

**Lo que se reclama**
- **Caída del 27 de noviembre de 2026,** el día de los locales de la PAES: apareció "Servicio en mantención" y no se podía descargar la tarjeta de identificación ([El Dínamo](https://eldinamo.cl/pais/2026/11/27/el-dia-en-que-se-informarian-los-locales-para-rendir-la-paes-reportan-caida-del-sitio-del-demre), [Emol](https://www.emol.com/noticias/Nacional/2026/11/27/1218370/demre-caida-sitio-local-paes.html)).
- **Mensaje erróneo en enero de 2026** a postulantes de pedagogía ([The Clinic](https://www.theclinic.cl/2026/01/07/sin-duda-puede-haber-afectado-negativamente-tras-error-en-postulaciones-a-pedagogia-educacion-aclara-que-estudiantes-pueden-modificar-preferencias-hasta-manana/), [Emol](https://www.emol.com/noticias/Nacional/2026/01/07/1187844/mensaje-erroneo-demre-carrera-pedagogia.html)).

**Lo medido:**
- Tarda 1,8 s, puntaje 95.
- El texto queda invisible hasta 1,2 s.
- Archivos que frenan la primera vista: hasta 1,3 s.

**Propuesta Dicarch**
1. **Página mínima para los días de alta demanda:** "Ingresa tu RUT y ve tu local". En el concepto, ese campo va desactivado.
2. **Fila virtual con un mensaje claro,** en vez de "Servicio en mantención".
3. **Plan B publicado con anticipación,** con la mesa de ayuda.
4. **Cada aviso dice qué hacer y hasta cuándo.**

**Para Instagram:** no decir que el DEMRE es lento. El tema es "rápido no es lo mismo que aguantar a todos al mismo tiempo".

## Problemas comunes

| Problema | SII | Fonasa | Registro Civil | ChileAtiende | ClaveÚnica | DEMRE |
|---|---|---|---|---|---|---|
| Portada lenta (> 2,5 s) | Sí | Sí | Sin medir | No | No | No |
| Caídas reportadas en prensa | Sí | Sí | Sí | No | Sí | Sí |
| Sin aviso claro cuando falla | Sí | Sí | Sí | — | Sí | Sí |
| Lenguaje o pasos difíciles | Sí | — | Sí | — | Sí | Sí |
| Información repetida o repartida | — | — | — | Sí | — | — |

"—" significa que no se encontró evidencia.

## Principios de diseño Dicarch

1. **Primero lo que la persona viene a hacer:** portada por tareas.
2. **Decir qué pasa y qué hacer,** en cada error y en cada caída.
3. **Liviano:** menos de 1 MB, 2,5 s o menos, sin movimiento al cargar.
4. **Lenguaje de persona, no de oficina.**
5. **Nada se pierde:** todo pago o solicitud deja comprobante y estado.
6. **Accesible:** WCAG 2.2 AA. La [norma técnica de sitios del Estado](https://www.bcn.cl/leychile/navegar?i=1078308) también pide accesibilidad.

Referencia: [kit de diseño de Gobierno Digital](https://www.hacienda.cl/subsecretaria/noticias/subsecretaria-berner-encabezo-lanzamiento-de-kit-para-estandarizar-diseno-de). Se pueden seguir sus criterios de usabilidad, pero sin copiar su identidad visual.
