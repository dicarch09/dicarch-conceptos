# Concepto Fonasa en formato mesa

Brief del dueño (11 de diciembre de 2026), salido de una conversación aparte con Claude. Abajo va tal cual. Antes, los ajustes que se acordaron al pasarlo a este repositorio.

## Ajustes acordados

- **Repositorio:** vive en `dicarch-conceptos` (conceptos.dicarch.com), que ya es Astro estático. Responde la primera pregunta abierta.
- **Rutas:** regla 4 de `CLAUDE.md`, todo bajo `/fonasa` y sin barra final. Hall: `/fonasa`. Salas: `/fonasa/sala/beneficiario`, `/fonasa/sala/prestador`, `/fonasa/sala/empleador`. Ventanillas de sala: `/fonasa/sala/<rol>/<categoría>/<trámite>`, por ejemplo `/fonasa/sala/beneficiario/bonos/comprar`. Ventanillas y folletos del hall: `/fonasa/<categoría>/<trámite>`, por ejemplo `/fonasa/atencion/sucursales`. Puerta con llave: `/fonasa/entrar`. Las direcciones salen de `src/data/mesa/rutas.ts`.
- **Reemplaza al Fonasa anterior desde la fase 0.** El concepto anterior (portada, bono en 5 pasos, trámites por tema, fichas, asistente, sucursales) queda en el historial de git (PR #7 a #10).
- **Franja:** enlaza a `https://www.fonasa.gob.cl/`.
- **Carrusel de Instagram:** espera a que la mesa esté lista. `scripts/carrusel-fonasa.mjs` y las láminas actuales muestran el concepto anterior; se rehacen al final.
- **JavaScript inicial:** `npm run presupuesto` mide lo transferido (Brotli), que es lo que bloquea. `npm run medir` (Lighthouse) reporta además lo sin comprimir.
- **Capa WebGL decorativa:** queda fuera. Se puede proponer después de la fase 6.
- **Bloqueo en Lighthouse:** se usa el umbral "bueno" de Lighthouse (200 ms) como control de laboratorio. La respuesta a un toque (≤ 100 ms) se mide en las pruebas de Playwright de cada fase.
- **Franja y pie:** siguen siendo los de Dicarch, con sus fuentes. Dentro del concepto, letra del sistema.
- **Prueba en el notebook de referencia (Celeron 3955U):** la hace el dueño.

## Hecho por fase

- **Fase 0:** base, colores claro y oscuro, salas con su dirección y pruebas (PR #11).
- **Fase 1, el lugar:** hall, puertas, directorio con pestañas (teclado: flechas, Inicio y Fin), ventanillas con flechas a los lados, mesa con ranura y diálogo, carpeta que arma el PDF en el teléfono (tocando o arrastrando la pestaña del papel), y una página por cada una de las 50 ventanillas y folletos. Cada ventanilla deja por ahora un papel de muestra que dice en qué fase se arma. La mesa invertida de las salas de prestadores y empleadores (oficina) quedó hecha en esta fase. Al cruzar una puerta, la escena se acerca o se aleja (Chrome y Edge; sin movimiento si se pide reducirlo). Sin JavaScript se leen todas las categorías y no aparecen carpeta ni pestañas.

- **Fase 2, el bono:** "Comprar bono" en tres pasos con nombre, forma y luz (azul, verde y amarilla), que tiñe el diálogo y la ranura. Paso 1: el papel llega con fecha, grupo y "Para quién" puestos; con hora se elige profesional, cotizando sale el mazo (filtro por comuna, deslizar o flechas para pasar, hasta tres en la mesa para comparar, con "La más barata"). Paso 2: el papel vuelve con código, nivel y montos, más el chanchito con las dos pilas; cada línea del papel se toca para corregirla. Paso 3: lector encendido y tarjeta de ejemplo (se arrastra o se toca el lector); se imprime el bono con folio, vigencia y marca de demostración, y se lleva en PDF. El botón atrás del navegador vuelve un paso, mientras no se haya pagado. "Copia de bono" y "Devolución de bono" usan la pila, con los días que le quedan a cada bono; el bono recién comprado aparece en la pila y uno devuelto ya no se puede devolver. Todo queda en esta pestaña del navegador (`sessionStorage`). Datos en `src/data/mesa/bono.ts`; el servidor pinta el primer momento con las mismas funciones que usa el navegador (`src/scripts/mesa/vista-bono.ts`). Los PDF van con nombres sin tildes, porque algunos navegadores cambian por "download" los nombres con ciertas letras con tilde.
  - Queda para la fase 4: el aviso de tramo A en la credencial (con tramo A no se compra bono).
  - No está y se puede sumar: tocar un papel para leerlo en grande, como en el prototipo.

- **Fase 3, los moldes:** las 38 ventanillas de molde del catálogo (`src/data/mesa/tramites.ts`) y las cuatro de flujo propio. Solicitud: el papel llega con lo que se sabe (nombre, prestador o empleador), las preguntas se contestan con botones, cada respuesta se toca en el papel para cambiarla, se entrega con la pestaña o con "Sí, todo bien" y vuelve como comprobante con folio y el timbre "Ingresada". Consulta: responde en un papel, con timbres de avance cuando el trámite tiene pasos (GES, licencia, pagos al prestador, boletín laboral, mora presunta). Pago: el monto a la vista, lector y tarjeta como en el bono, y comprobante. Talonario: los cupones del préstamo; al pagar, el cupón del mes se corta y la cuota pagada se recuerda en la pestaña del navegador. Certificado: papel vigente con marca de demostración. En el hall, las ventanillas públicas no saben quién es la persona. Flujo propio: certificado de afiliación (para mí o para Tomás), de cotizaciones (6, 12 o 24 meses), cargas y afiliarse (con el folleto de cómo se afilia otra persona). El servidor pinta el primer momento con las mismas funciones del navegador (`src/scripts/mesa/vista-molde.ts`); la tarjeta que se arrastra al lector quedó compartida con el bono (`conectarTarjeta` en `lugar.ts`).
  - Siguieron con papel de muestra hasta su fase: el tótem (fase 4) y los folletos (fase 5).

- **Fase 4, la credencial:** las salas y sus ventanillas piden la llave de ClaveÚnica la primera vez, como en el prototipo: si alguien llega directo (por ejemplo, desde un enlace a "Comprar bono"), la mesa muestra la llave en vez de la ventanilla; se entrega tocando o arrastrando la pestaña, aparece el aviso de que en el sitio real se abriría ClaveÚnica fuera de aquí (sin campos y sin dibujar su pantalla), "Ya entré" arma la credencial frente a la persona y la mesa sigue en la ventanilla que había pedido. La entrada se recuerda en la pestaña del navegador (`sessionStorage`, clave aparte del resto) y `Concepto.astro` la lee antes del primer pintado, así la página no salta entre la llave y la ventanilla. Sin JavaScript se ve la ventanilla. La credencial de la cabecera dice "Sin identificar" o la del lugar; al tocarla se abre la billetera (popover del navegador: Esc o tocar afuera la cierra) con las tres credenciales apiladas: la de adelante con el resumen del año (bonos, lo que pagó usted y lo que puso Fonasa, con barra), y las de atrás pasan adelante y abren su sala. La beneficiaria puede probar el tramo A: la credencial lo dice y "Comprar bono" avisa que con tramo A se atiende en la red pública y no paga (queda hecho lo que la fase 2 dejó para aquí). La puerta del hall pasa a "Ir a su sala" y lleva directo a ella. En las oficinas, la llave se entrega hacia abajo. El tótem del hall pregunta qué viene a hacer (siete opciones), entrega un número y la lista de ventanillas que lo atienden, aunque estén en salas distintas; el número se recuerda al volver. `/fonasa/entrar` es la puerta con llave: después de entrar ofrece las tres salas.
  - Las credenciales de atrás de la billetera son enlaces (abren otra página), no botones como decía el brief: un enlace es lo correcto para un lector de pantalla cuando se cambia de página.

- **Fase 5, objetos nuevos:** los certificados (los de molde, el de afiliación y el de cotizaciones) llevan al pie un timbre redondo que dice "Demostración · No válido · Concepto" y la fecha; no imita el sello de Fonasa, cae con un golpe al llegar y en el PDF queda como una línea ("Timbre: demostración, no válido, fecha"). Las devoluciones (devolución de bono, lo pagado de más y lo pagado a una Isapre) dicen el monto: la solicitud recibida se queda en la mesa, el lector anuncia "Le devolvemos $X" (`role="status"`) y por la ranura cae un cheque de demostración con el monto en números y en palabras, que es lo que se lleva a la carpeta (`cheque-CH-folio.pdf`). El cheque dice que no es real y que en el sitio real la devolución se deposita en la cuenta; los montos de molde son de ejemplo. Los folletos del hall (GES, Ricarte Soto, Bonos PAD y lista de espera) ya no son papel de muestra: traen sus partes, no piden ClaveÚnica y se llevan en PDF. Con "reducir movimiento", el timbre y el cheque aparecen quietos. Prueba nueva: `tests/objetos.mjs`.

- **Fase 6, escritorio (cierre):** desde 64rem de ancho y 36rem de alto, y solo con JavaScript, la mesa se arma como el prototipo aprobado (`docs/referencia/fonasa-escritorio-v1.html`): todo cabe en la ventana. Al fondo, el muro de la sala con la placa colgante de hospital (banda de color del lugar, borde curvo, sin blanco sobrante), el directorio como cartel colgante de dos columnas con flechas (flechas del teclado en las cuatro direcciones), la fila de ventanillas y la puerta grande con hojas de vidrio por las que se ve el otro lugar con su luz. Adelante, la mesa a lo ancho: ventanilla (lo que le dicen y sus respuestas en columna) | pasos y papel | carpeta alta y la credencial sobre la mesa, que abre la billetera encima de ella (en escritorio la cabecera no muestra la credencial). Una sola luz, la del lugar (fría en el hall, cálida en la sala de beneficiarios, azul en las oficinas), nace en la ranura y alumbra muro, paredes, piso y mesa sin cortes: `lugar.ts` mide una vez dónde queda la ranura y se lo pasa a cada superficie. Lo elegido (categoría, ventanilla, ranura) va del color de la luz con letras negras. El papel se arrastra hacia el lado hasta la carpeta, o vuela a ella al tocar la pestaña. Al cruzar la puerta la cámara entra por ella (View Transitions entre páginas) y el lugar nuevo aparece. El muro y la mesa se corren unos píxeles con el mouse. Con "reducir movimiento" nada de eso se mueve: solo cambia de página. En el celular y sin JavaScript todo sigue como antes. Prueba nueva: `tests/escritorio.mjs` (1280×720, 1440×900 y 1920×1080, claro y oscuro; nada se sale del muro, lo de la mesa se ve sin bajar, la luz llega, arrastre, billetera, reducir movimiento, axe y toques ≤ 100 ms con la CPU 4 veces más lenta).
  - Para que el toque quede bajo 100 ms en escritorio: el cuarto y la madera van en capas propias, la profundidad del mouse no se hereda (`@property` con `inherits: false`) y las respuestas entran juntas con una sola animación en vez de una por botón.
  - Queda pendiente la prueba manual en el notebook de referencia (Celeron 3955U): no se puede hacer desde aquí.

## Herramientas (fase 0)

- `npm run verificar`: build, presupuesto, reglas y servidor.
- `npm run pruebas:instalar`: instala Playwright, axe-core y Lighthouse en `tests/` (aparte, para no sumarlos al build de Railway).
- `npm run probar`: recorrido en celular y escritorio, claro y oscuro, reducir movimiento, sin JS y letra al 200 %; las pruebas de la mesa (pestañas, flechas, carpeta y PDF, sin JS y respuesta a un toque con la CPU 4 veces más lenta); el recorrido del bono (con hora, cotizando, copia y devolución, con axe-core en cada momento, en claro y oscuro, y la respuesta a cada toque); el de los moldes (una de cada tipo en cada sala, el talonario y las cuatro de flujo propio, con los mismos controles); el de la credencial y el tótem (llave tocando y arrastrando, billetera, tramo A, oficina, puerta, tótem y sin JS); y axe-core con WCAG 2.2 AA. Todas las vistas van sobre una muestra (los lugares y la primera ventanilla de cada categoría); el resto de las ventanillas se revisa en celular.
- `npm run medir`: Lighthouse con celular simulado y red lenta, en los lugares, dos ventanillas de molde, las tres del bono, el talonario y el tótem. Falla si una página se pasa del presupuesto. `node tests/lighthouse.mjs <ruta>` mide otra.
- `.github/workflows/verificar.yml`: corre todo lo anterior en cada PR y en cada cambio a `main`.

---

# Prompt: concepto Fonasa en formato mesa

Documento para Claude Code. Construye desde cero el concepto no oficial de Fonasa de Dicarch con el formato "skeuomorfismo espacial web". Trabaja por fases y detente al final de cada una para mostrar el resultado y las mediciones.

Referencia de comportamiento: `docs/referencia/fonasa-mesa-v8.html`, un prototipo de un solo archivo. Copia de ahí el comportamiento, los textos, el orden de las pantallas y los datos de los trámites. No copies su arquitectura: es un solo archivo, redibuja la mesa entera con `innerHTML` y no tiene URLs.

## La idea

En una frase: un sitio de Fonasa que se recorre como una oficina, donde una ventanilla te pasa el papel ya lleno, lo revisas en tu mesa y lo entregas o te lo llevas.

En un párrafo: la persona entra a un hall con un tótem, ventanillas comunes y folletos. Al entrar con ClaveÚnica se arma su credencial y se abre su sala (beneficiario, prestador o empleador). Cada sala tiene un directorio de categorías y una fila de ventanillas. Al elegir una, desde la ranura del mesón le hablan y le pasan un papel con lo que ya se sabe de ella. Ella contesta, revisa, entrega el papel hacia la ventanilla y se lleva el comprobante a su carpeta, que lo guarda como PDF. Los objetos son los que la gente conoce de una sucursal: el bono en papel, el lector de tarjeta, el número del tótem, el talonario de cuotas, el chanchito, los timbres. La página sigue liviana y funciona igual sin animaciones, con teclado y con lector de pantalla.

## Reglas que no se rompen

- Cada página lleva una franja visible: "Concepto no oficial de Dicarch. No tiene relación con Fonasa", con enlace a `https://www.fonasa.gob.cl/`.
- Ningún formulario real. No se pide ni se envía RUT, clave, ClaveÚnica ni datos personales. No hay elementos `<form>`. Si aparece un campo, va desactivado y dice que es demostración. Las elecciones se hacen con botones.
- Identidad inspirada, nunca copiada. Colores de la misma familia que Fonasa sin ser los exactos. Sin logo oficial, sin barra ni escudo de Gobierno, sin la firma ni el sello del bono real. Modo claro y oscuro.
- ClaveÚnica no se imita. Su pantalla de ingreso no se dibuja. Se muestra como una llave que se entrega y un aviso de que en el sitio real se abre la página oficial.
- Solo cifras medidas, con fecha y "en una simulación de teléfono móvil". Nunca "X veces más rápido".
- Se critica el sitio, nunca a las personas que trabajan en Fonasa.
- Personas, profesionales, centros, folios y montos son de ejemplo y lo dicen. Única excepción: la consulta de medicina general en nivel 3 usa los montos de un bono real de julio de 2024 ($14.270 total, $6.830 Fonasa, $7.440 usted).
- Presupuesto: JavaScript inicial ≤ 100 KB, ruta crítica ≤ 150 KB, carga completa ≤ 500 KB, respuesta a un toque ≤ 100 ms, la página no se mueve al cargar, WCAG 2.2 AA. Tiene que andar en un celular barato con datos móviles.

## Principios del formato

1. **Todo lo que está en pantalla representa algo.**
   Sí: el lector de tarjeta se enciende solo cuando hay algo que pagar.
   No: una foto grande de fondo, como la portada actual.
2. **El objeto cambia lo que puedes hacer, no solo cómo se ve.**
   Sí: el cupón del talonario se corta al pagar y se guarda en la carpeta.
   No: un papel con filas que dice "En revisión" sin nada más.
3. **Hacia la ventanilla se entrega, a su carpeta se guarda.**
   Sí: cada papel tiene una pestaña; se arrastra o se toca. En las salas de oficina la ventanilla queda abajo y la carpeta arriba, y la flecha cambia sola.
   No: un botón "Enviar" y otro "Descargar".
4. **El papel llega medio lleno.**
   Sí: el nombre, el tramo y la fecha vienen puestos; el código de prestación lo pone la ventanilla.
   No: pedirle a la persona el código de prestación, como hoy.
5. **El texto acompaña al objeto.**
   Sí: cada paso tiene color, forma y nombre; todo arrastre tiene un toque equivalente; lo que dice la ventanilla va en una región `aria-live`.
   No: que algo se entienda solo por una animación o solo por un color.
6. **El lugar se siente sin pesar.**
   Sí: profundidad y luz con CSS (`transform`, `opacity`), objetos en SVG en línea.
   No: una escena WebGL o una librería 3D para lo principal.

## Metáforas

Elegidas:
- **Hall con tótem.** En la sucursal uno saca número antes de saber a qué ventanilla ir. El tótem pregunta qué viene a hacer y entrega un número con la lista de ventanillas que lo atienden, aunque estén en salas distintas.
- **Puertas.** Separan el hall de las salas. La del hall dice "Salir al hall"; desde el hall, "Abrir su sala" (con cerradura si no ha entrado) o "Ir a su sala".
- **Ventanillas chicas (cubículos).** Una por trámite, del tamaño de una tarjeta. La elegida se enciende.
- **Folletos.** Lo que se lee y no se tramita (GES, Ricarte Soto, Bonos PAD, lista de espera SAP). Separa los artículos de los trámites, que hoy se mezclan.
- **Mesa con ranura.** No se dibuja a la persona que atiende. Se nota que hay alguien porque los papeles entran y salen por la ranura y de ahí salen los diálogos.
- **Papel, pestaña y carpeta.** La carpeta guarda en PDF real.
- **Credencial y billetera.** Se arma frente a la persona al volver de ClaveÚnica. Cada rol es una credencial.
- **Lector de tarjeta y tarjeta de ejemplo.** Pago de demostración.
- **Chanchito.** Muestra el total del bono y, adentro, dos pilas de monedas: la de Fonasa (rayada) y la suya (lisa), con alturas proporcionales.
- **Mazo de tarjetas de profesionales.** Para cotizar. Se dejan hasta tres en la mesa para comparar.
- **Pila de bonos.** En copia y devolución, cada bono con los días que le quedan.
- **Timbres.** Seguimiento de consultas y solicitudes.
- **Talonario de cupones.** Cuotas de préstamos.

Descartadas:
- **Persona dibujada al otro lado.** Ocupaba mucho espacio. Se reemplazó por la ranura y los diálogos.
- **Sala de espera con asientos.** La gente entra a la web justamente para no esperar.
- **Huella digital.** Existe en el bono electrónico de la consulta, no en la web.
- **Imitar la pantalla de ClaveÚnica.** Serviría como plantilla para robar claves.
- **Estética de Papers Please.** Se tomó el papeleo que va y viene, no su tono oscuro.
- **Chanchito sobre un recuadro blanco.** Tiene que estar parado en la mesa.

## Estructura

- **Hall.** Directorio con Atención (tótem, sucursales, Fonasa en terreno, agendar visita, consultas y reclamos) y Coberturas (cuatro folletos). Sin ClaveÚnica se usan: tótem, sucursales, Fonasa en terreno y folletos.
- **Sala de beneficiarios.** Bonos, Certificados, Mi Fonasa, Cotizaciones, Deudas y préstamos, Seguimiento.
- **Sala de prestadores.** Convenio, Pagos, Bonos, Certificados. Mesa color oficina, invertida.
- **Sala de empleadores.** Pagar y declarar, Deudas, Correcciones. Mesa color oficina, invertida.
- **Moldes de ventanilla.** Solicitud (preguntas, entregar, comprobante con timbre "Ingresada"), consulta (timbres de avance), pago (lector), certificado (con timbre, se lleva en PDF). Los trámites con flujo propio son comprar bono, copia, devolución, certificado de afiliación, certificado de cotizaciones, cargas y afiliarse.
- **Pares unidos.** Una sola ventanilla con una pregunta: condonación GES o no GES, devolución por exceso individual o masiva, convenio como persona natural o jurídica, cuenta o forma de pago, cotizar y comprar bono.
- **Datos.** El catálogo completo, con preguntas, textos e íconos, está en el prototipo (arreglo `TRAM`, llamadas `G(...)`, `FOLLETOS`, `INTENTS`). Pásalo a `src/data/` con tipos.

Rutas sugeridas: `/` (hall), `/sala/beneficiario/`, `/sala/prestador/`, `/sala/empleador/`, y una por ventanilla, por ejemplo `/sala/beneficiario/bonos/comprar/`. El botón atrás del navegador tiene que funcionar. (Ver "Ajustes acordados": van bajo `/fonasa`.)

## Mapa del antes y el después: compra de bono

```mermaid
flowchart TD
  subgraph Antes["Sitio actual"]
    A1[Iniciar sesión con ClaveÚnica] --> A2[Comprar bono]
    A2 --> A3[Elegir persona beneficiaria]
    A3 --> A4["Comprar bono prestaciones de salud + Comprar"]:::critico
    A4 --> A5[Buscar médico por RUT o código de prestación]:::critico
    A5 --> A6[Lista de 910 resultados sin precio]:::critico
    A6 --> A7[Revisar bono: primera vez que ve el precio]:::critico
    A7 --> A8[Elegir medio de pago] --> A9[Pagar y recibir por correo y SMS]
  end
  subgraph Despues["Concepto"]
    B0[Entrar con ClaveÚnica una vez: se arma la credencial] --> B1
    B1["1 Qué y dónde, luz azul: prestación con palabras, hora o cotizar con precio"] --> B2
    B2["2 Cuánto paga cada uno, luz verde: Fonasa pone, usted paga"] --> B3
    B3["3 Pagar y llevarse el bono, luz amarilla: 30 días de vigencia y PDF"]
  end
  classDef critico stroke-dasharray:5 3,stroke:#c0392b
```

Puntos críticos que se arreglan: los dos botones extra de "comprar" desaparecen; el código de prestación deja de pedirse; la lista de 910 se reemplaza por "ya tengo hora" o "estoy cotizando" con precio visible; el precio se explica con el nivel del prestador y el chanchito.

## Mapa del antes y el después: portada

```mermaid
flowchart TD
  subgraph Antes["Portada actual"]
    H[Encabezado: logo, Mi Fonasa, accesibilidad, lupa]:::critico
    F[Foto grande con segundo buscador]:::critico
    L["Revisa aquí tus trámites: 8 botones iguales"]:::critico
    L --> L1[Trámites y artículos mezclados, con siglas]
    L --> L3[Ver todos los trámites: 58 enlaces en orden alfabético del verbo]:::critico
    H --> MF[Mi Fonasa: recién ahí se compra el bono]:::critico
  end
  subgraph Despues["Concepto"]
    HA[Hall: tótem, atención, folletos] --> PU[Puerta: abrir su sala con ClaveÚnica]
    PU --> CR[Credencial en la esquina, billetera con roles]
    CR --> SA[Sala con directorio por lo que quiere hacer]
    SA --> VE[Ventanilla: el papel llega medio lleno]
    VE --> ME[Mesa: hacia la ventanilla se entrega, a su carpeta se guarda]
  end
  classDef critico stroke-dasharray:5 3,stroke:#c0392b
```

## El bono en tres pasos

Cada paso tiene un nombre, una forma y un color de luz. La luz entra por la ranura y tiñe el diálogo. El color nunca va solo.

| Paso | Nombre | Forma y luz | Qué se ve | Qué se dice |
|---|---|---|---|---|
| 1 | Qué y dónde | Círculo, azul | Papel borrador con fecha, grupo de ingreso y "Para quién" ya puestos. Faltan prestación y profesional. Si cotiza: mazo de tarjetas con precio, filtro por comuna y hasta tres en la mesa. | "Le paso el papel del bono, ya va con sus datos. ¿Qué le pidió el médico?" |
| 2 | Cuánto paga cada uno | Cuadrado, verde | El papel vuelve con código, nivel del prestador, valor total, "Fonasa pone" y "Usted paga". El chanchito en la mesa. | "Fonasa pone $6.830 y usted pondría $7.440. En total son $14.270. ¿Está de acuerdo?" |
| 3 | Pagar y llevarse el bono | Triángulo, amarillo | Lector encendido y tarjeta de ejemplo. Al pagar se imprime el bono con folio, vigencia, días que le quedan, fecha de atención en blanco y líneas de firma, marcado como demostración. | "Listo, aquí tiene su bono. Tiene 30 días para usarlo. También le llega por correo y por mensaje. En la consulta avise que lo compró por la web." |

El bono copia los campos y el orden del bono real, no su cara: sin logo, sin firma del director, con marca de agua "Demostración, no válido". Con tramo A, la credencial avisa que no se compra bono y que la atención es en la red pública.

## Nuevo en esta versión (no está en el prototipo)

1. **Billetera apilada.** Las tres credenciales se ven una sobre otra, un poco desplazadas, como en una billetera abierta. Al tocar una de atrás, pasa adelante y abre su sala. Teclado: cada credencial es un botón con nombre.
2. **Timbre en certificados.** Al llegar un certificado se estampa un timbre redondo que dice "Demostración" y la fecha. No imita el sello de Fonasa.
3. **La plata que vuelve.** En devolución de bono, devolución de lo pagado de más y recuperación de lo pagado a una Isapre, al recibirse la solicitud:
   - el lector muestra "Le devolvemos $X";
   - un cheque de demostración cae por la ranura hacia la mesa;
   - el cheque se lleva a la carpeta como comprobante.

   Sin animación, el cheque aparece en su lugar y el texto del lector lo anuncia en `aria-live`.
4. **Escritorio.** Desde 64rem: a la izquierda la placa del lugar, la puerta, el directorio y las ventanillas; a la derecha la mesa. En celular sigue vertical.

## Técnica

**Build.** Astro en modo estático (`output: 'static'`), sin framework de interfaz. TypeScript vanilla en `<script>` por página, que Astro empaqueta y divide. Una página por ruta, generada desde `src/data/`. Alternativa aceptable: Vite con un script propio que genere las páginas.

**Estructura del repo** (sigue el AGENTS.md de Dicarch):
- `docs/`: este prompt y notas.
- `src/data/`: trámites, folletos, intenciones del tótem, profesionales de ejemplo.
- `src/components/`: mesa, papel, pestaña, carpeta, lector, chanchito, timbres, talonario, credencial, tótem.
- `src/pages/`: rutas.
- `public/`: estáticos.
- `tests/`.

**Qué se hace con qué:**
- CSS: perspectiva, sombras, luz por paso, profundidad de puertas, animaciones (solo `transform` y `opacity`), modo oscuro con variables, salas de oficina invertidas con `order`.
- SVG en línea: chanchito, llave, íconos, caras dibujadas de los profesionales.
- JavaScript: estado de la demostración, respuestas, arrastre con Pointer Events, pago de demostración, PDF.
- PDF: generador propio de pocas líneas (texto, Helvetica, WinAnsi), como el del prototipo. Sin librerías.
- Sin fuentes externas: `system-ui`.
- Ninguna librería 3D.

**Estado entre páginas.** La demostración (si entró, credencial activa, bonos, cuotas pagadas) se guarda en `sessionStorage` con `try/catch`. Si falla, la página funciona igual desde cero.

**Qué carga después.** El código de cada sala y de cada molde se carga solo en sus rutas. El generador de PDF se carga al primer uso de la carpeta. Opcional y apagado por defecto: una capa WebGL decorativa (luz de la ranura) que solo carga después de la primera interacción, nunca con "reducir movimiento" ni en equipos con poca memoria.

**Profundidad entre hall y sala.** Usa View Transitions entre documentos (`@view-transition`) como mejora progresiva. Sin soporte, se navega normal.

**Sin animación** (`prefers-reduced-motion`): todo aparece en su lugar. El papel llega sin volar, el cupón aparece cortado, el timbre aparece puesto, el cheque aparece en la mesa. La proporción del chanchito y los montos siguen visibles.

**Accesibilidad:**
- Todo arrastre tiene un toque equivalente (WCAG 2.5.7).
- Objetivos de al menos 24 × 24 px (2.5.8); los botones principales, 44 px.
- El directorio usa `tablist` con flechas.
- Lo que dice la ventanilla va en `aria-live="polite"`.
- Al cambiar de estado, el foco va a la siguiente respuesta o a la pestaña del papel, nunca se pierde.
- Funciona con letra al 200 % sin desplazamiento lateral.
- Contraste AA medido en claro y oscuro, incluida la luz sobre el diálogo.

## Medición y pruebas

- Lighthouse CI con celular simulado y red lenta en cada cambio. El presupuesto bloquea el build si se pasa. Medir el JavaScript inicial transferido y sin comprimir, y reportar los dos.
- Playwright: recorrer el bono completo (hora y cotizar), un trámite de cada molde en cada sala, tótem a ventanilla con entrada por ClaveÚnica, llevar a la carpeta con descarga real, modo oscuro, reducir movimiento, letra al 200 %. Sin errores de consola.
- axe-core en cada ruta.
- Prueba manual en el notebook de referencia de Dicarch (Celeron 3955U, 4 GB de RAM).
- Toda cifra que se publique va con fecha y "en una simulación de teléfono móvil".

## Guía de voz

Reglas:
1. **De usted y en voz alta.** Frases cortas, como en el mesón. Si no lo diría un ejecutivo, no va.
   Con la cortesía de un ejecutivo: "por favor", "desea", "puede", "le informaré". Nada tan directo como "dígame", "le paso", "¿me lo pasa?", "listo" o "sin problema": en la prueba con personas del 13 de diciembre de 2026 se notó que ese tono le resta credibilidad. Sin palabras difíciles: formal no es rebuscado.
2. **Preguntar en vez de mandar.** "¿Para quién es el bono?" en vez de "Seleccione beneficiario".
3. **La plata con números.** "Fonasa pone $6.830" dice más que "bonificación". El término oficial puede ir al lado, nunca solo.
4. **Nada de marcas de IA.** Sin listas de tres, frases en espejo, dos puntos para anunciar, guiones largos, punto y coma, "sin vueltas", "a la vista", "rápido y sencillo".
5. **Una idea por frase.** Lo que el objeto ya muestra no se repite en el texto.

Ejemplos:

| Antes | Después |
|---|---|
| "Ingrese código o nombre de la prestación" (sitio actual) | "¿Qué atención le indicó su médico?" |
| "Se han encontrado 910 registro(s)" (sitio actual) | "Aquí tiene las tarjetas de quienes realizan esa atención. Deje en la mesa las que desee comparar." |
| "Valor bonificación 6.830 · Valor a pagar 7.440" (bono real) | "De un total de $14.270, Fonasa cubre $6.830 y a usted le corresponde pagar $7.440. ¿Está de acuerdo?" |
| "Con eso le armo su credencial: su nombre, su tramo y su carga." | "Muchas gracias. Ahora prepararé su credencial." |
| "Compra tu bono de forma rápida, simple y segura." | "Aquí tiene su bono, con 30 días de vigencia." |

Los textos del prototipo ya pasaron esta guía. Todo texto nuevo pasa por ella antes de entrar.

## Fases

Al final de cada fase: detenerse, mostrar capturas en celular y escritorio, claro y oscuro, y las mediciones.

0. **Base.** Astro, estructura, franja, variables de color, Lighthouse CI con el presupuesto, Playwright y axe-core.
1. **Lugar.** Hall, puertas, directorio, ventanillas con flechas laterales, mesa, ranura, diálogo, carpeta con PDF. Rutas.
2. **Bono.** Los tres pasos completos con luz, mazo, chanchito, lector y bono final. Copia y devolución con la pila de bonos.
3. **Moldes.** Solicitud, consulta con timbres, pago, pago con talonario, certificado. Todo el catálogo desde `src/data/`.
4. **Credencial.** Llave de ClaveÚnica, credencial que se arma, billetera apilada, salas de oficina invertidas, tótem con número.
5. **Objetos nuevos.** Timbre en certificados, cheque y lector en las devoluciones, folletos.
6. **Cierre.** Escritorio, reducir movimiento, letra al 200 %, contraste, prueba en el equipo de referencia, cifras con fecha.
7. **Plano de Santiago.** En "Sucursales" y "Fonasa en terreno" la comuna se elige en un plano de las 37 comunas del Gran Santiago (`src/data/mesa/plano.ts`, el mismo dibujo que `docs/referencia/santiago-comunas.svg`; prototipo en `docs/referencia/fonasa-mapa-v1.html`). Al pasar el mouse o llegar con las flechas, la comuna se levanta con su sombra y su nombre; al tocarla se marca con la luz del lugar y el papel cambia en el cuadro siguiente. Las 52 comunas de la región también están en una lista, que en el celular sirve para las comunas chicas. El dibujo es una simplificación de Dicarch, no un mapa oficial: lo arma el servidor y no viaja en el JavaScript. "Agendar una visita" sigue con sus botones.
8. **Prueba con personas (13 dic 2026).** El dueño probó el concepto con una persona con poca práctica en computación. Tres cambios:
   - **La hoja se toma de cualquier parte.** Antes solo de la pestaña: tomarla del texto seleccionaba el texto y arrastraba eso, y no sabía cómo soltarlo. Ahora, con mouse, la hoja entera se arrastra y su texto no se selecciona; un toque suelto sobre ella no hace nada. Con el dedo sigue siendo la pestaña, porque el resto de la hoja tiene que dejar desplazar la página.
   - **Tono de ejecutivo.** Diálogos y papeles reescritos según la regla 1 de la guía de voz.
   - **Qué tocar para seguir.** Se quedó detenida en la llave de ClaveÚnica: la pestaña parecía un título y "Ya entré" una casilla para escribir. Lo que conviene tocar ahora lleva `data-sugerido` (`lugar.ts`) y se enciende en ámbar y late suave: la pestaña del papel (con su flecha moviéndose hacia donde va), la respuesta única o la primera de las que uno dice, y el lector de pago. Si hay opciones para elegir (para quién, qué comuna), no se sugiere ninguna. Las pestañas dicen "Toque aquí o arrastre…" y la respuesta es "Ya ingresé". Con "reducir movimiento" queda encendido sin latir.

## Preguntas abiertas

- ~~¿El concepto vive en su propio repositorio o dentro del de dicarch.com?~~ En `dicarch-conceptos`.
- ~~El límite de 100 KB de JavaScript inicial, ¿se mide transferido o sin comprimir?~~ Transferido; se reportan los dos.
- Las ventanillas de molde tienen preguntas genéricas sacadas del nombre del trámite. ¿Se investiga trámite por trámite antes de publicar?
- Bonos PAD: que sea para los tramos B, C y D está deducido, no confirmado.
- Exámenes con orden médica: el bono del concepto solo cubre consultas.
- ~~¿Se activa la capa WebGL decorativa o se deja fuera?~~ Fuera por ahora.
- Falta una prueba con personas que compran bonos: si nombran los pasos por color y si entienden el chanchito. La primera prueba (fase 8) mostró que la pestaña no se encontraba sola; repetirla con el cambio.
- Para Instagram: ¿capturas, video corto del recorrido o ambos?
