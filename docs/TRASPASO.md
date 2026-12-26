# Traspaso: Dicarch Conceptos

Fecha: 9 de diciembre de 2026.

## 1. De dónde viene esto

Dicarch es la empresa del dueño. Ofrece mejorar la velocidad y el diseño de sitios web. Tiene otros dos proyectos:

- **Binker** (`binker.dicarch.com`, repo `dicarch09/binker`). Es un auditor gratuito de velocidad web que usa PageSpeed Insights y CrUX. Está en Railway, construido con Astro.
- **dicarch.com** (repo `dicarch09/dicarch-website`). Es el sitio principal. Ya tiene una tarjeta destacada para Binker.

**Campaña de prospección (pausada).** Entre el 10 y el 11 de noviembre de 2026 se contactaron 10 tiendas de mascotas WooCommerce por WhatsApp, con informes privados de Binker. Ninguna respondió. Las causas probables:

- era temporada Cyber/Black Friday/Navidad;
- Dicarch no tenía presencia visible que diera confianza;
- no se envió el seguimiento.

Se decidió:

1. **Construir credibilidad en Instagram** con rediseños conceptuales de sitios del Estado, además de mediciones de comercio sin nombre y un caso real con permiso.
2. **Retomar la prospección desde el 12 de enero de 2027.** Hay que volver a medir y regenerar los informes de Binker, que vencieron el 9 de diciembre de 2026.

Este repositorio es el punto 1: `conceptos.dicarch.com`, un sitio con todos los conceptos, enlazado desde Instagram y desde dicarch.com.

## 2. Decisiones ya tomadas

- **Subdominio:** `conceptos.dicarch.com`, en un repositorio propio (este). Hosting en **Railway**, como Binker. Netlify no se usa.
- **Estructura de rutas:** `/` es la portada con una tarjeta por concepto. Cada concepto va en `/fonasa`, `/sii`, `/claveunica`, `/demre`, `/registro-civil`.
- **Antes y después en la portada (formato fijo para todos los conceptos):** en cada tarjeta de concepto publicado, la captura del sitio oficial (antes) cambia a nuestro concepto (después) al pasar el mouse; en el celular se turnan solos. Sin velos de color: la captura se desvanece hacia el texto. En la tarjeta grande ocupa toda la tarjeta y se borra hacia la izquierda, con el texto en la zona limpia; en las tarjetas chicas y en el celular va debajo del texto y se borra hacia arriba. La etiqueta dice solo "Antes · sitio oficial de <institución>" y "Después · concepto de Dicarch", sin instrucciones como "pasa el mouse". El antes sale de la captura del dueño en `docs/instagram/<slug>/recursos/<slug>-real-pc.webp` (el logo oficial solo aparece ahí, regla 3). Al cambiar un concepto o publicar uno nuevo: `npm run build && npm run capturas`, y subir `src/assets/capturas/<slug>-antes.webp` y `-despues.webp`. Al construir, Astro las copia a `/_astro/` con su huella en el nombre y el servidor las guarda un año (`immutable`).
- **Fonasa en formato mesa (publicado el 12 de diciembre de 2026, fases 0 a 7):** el concepto se rehace desde cero como una oficina: hall con tótem, salas por rol, ventanillas y una mesa donde se revisa el papel. Brief, ajustes acordados y fases en `docs/fonasa-mesa.md`; prototipo de referencia en `docs/referencia/fonasa-mesa-v8.html`. Rutas: `/fonasa` (hall), `/fonasa/<categoría>/<trámite>` (ventanillas del hall), `/fonasa/entrar`, `/fonasa/sala/<rol>` y `/fonasa/sala/<rol>/<categoría>/<trámite>`. Lo hecho en cada fase está en ese mismo documento. El concepto anterior (bono en 5 pasos, trámites por tema, fichas, asistente, sucursales) quedó en el historial de git. La tarjeta de la portada, su captura del después y la vista previa del teléfono ya muestran la mesa (12 de diciembre de 2026). El carrusel de Instagram se rehízo con la mesa el 12 de diciembre de 2026 (`docs/instagram/carrusel-fonasa.md`).
- **Reglas de seguridad y honestidad:** ver `CLAUDE.md`. Son obligatorias.
- **Estilo visual:**
  - La portada de conceptos usa el estilo de Dicarch, tomado de dicarch.com (repo `dicarch09/dicarch-website`).
  - Cada concepto toma una identidad **inspirada** en su institución, para que se reconozca a simple vista, con modo claro y oscuro (ver regla 3 de `CLAUDE.md`). Se decidió el 10 de diciembre de 2026.
  - Sin logos oficiales ni la identidad del Gobierno de Chile. Sí se pueden seguir los criterios de usabilidad del kit de diseño de Gobierno Digital.
  - Para tomar los colores, el dueño manda capturas desde su equipo: la red del entorno no abre los sitios del Estado.
- **Orden de los conceptos:** según el calendario de Instagram (`docs/instagram/calendario.md`). Fonasa va primero.

## 3. Fases propuestas (detenerse al final de cada una)

| Fase | Qué incluye | Qué hace el dueño |
|---|---|---|
| 0 | **Sitio base.** Astro estático. Portada con tarjetas. Diseño común con franja "Concepto no oficial". `noindex` en conceptos (meta y encabezado). Página 404. Dockerfile y servidor para Railway, con compresión, como `server.mjs` de Binker. README con pasos de despliegue. | Crear el servicio en Railway desde este repo, agregar el dominio `conceptos.dicarch.com` y el registro DNS. |
| 1 | **Concepto Fonasa** (detalle en `docs/investigacion-sitios-estado.md`): portada por tareas, bajo 1 MB, accesos directos (bono, certificado de afiliación, tramo, sucursal), "plan B" visible cuando el sistema falla, información pública sin iniciar sesión. Después de desplegarlo, medirlo con Binker. | Revisar en el celular. |
| 2 | **Imágenes para el carrusel de Fonasa**: lámina 7 (el concepto) y, si se pide, las demás. Capturas con Playwright a 1080×1350. | Publicar en Instagram. |
| 3 | **Concepto SII**: portada por tareas, sin movimiento al cargar, guías paso a paso en la página (no PDF), aviso de estado del servicio. | Revisar. |
| 4 | **Tarjeta "Conceptos" en dicarch.com** (repo `dicarch09/dicarch-website`). | Fusionar el PR. |
| 5+ | ClaveÚnica, DEMRE y Registro Civil, uno por fase. | Revisar. |

## 4. Cómo medir con Binker

Desde una copia del repo `dicarch09/binker`:

```bash
printf '%s\n' www.fonasa.cl www.sii.cl > dominios.txt
NODE_USE_ENV_PROXY=1 node scripts/batch-audit.mjs dominios.txt \
  --api https://binker.dicarch.com --sin-tienda --pausa 80 \
  --salida resultado.csv --mediciones mediciones/
```

- Se hace una medición por portada, con 80 s de pausa entre sitios.
- La red del entorno de nube **no permite** abrir directamente sitios del Estado ni de prensa (sii.cl, emol.com, etc.). La medición funciona porque la hace `binker.dicarch.com`.
- Para ver un sitio real, pedirle al dueño capturas desde su celular.

## 5. Datos disponibles

- `docs/mediciones/2026-12-09/`: mediciones de las portadas (CSV y JSON).

  | Sitio | Tarda en mostrarse | Puntaje | Peso total |
  |---|---|---|---|
  | Fonasa | 8,4 s | 57 | 2,9 MB |
  | SII | 5,0 s | 57 | 1,5 MB (se mueve al cargar: 0,43) |
  | DEMRE | 1,8 s | 95 | 1,1 MB |
  | ClaveÚnica | 1,7 s | 94 | 1,8 MB |
  | ChileAtiende | 1,5 s | 99 | 1,0 MB |

  El Registro Civil no se pudo medir: no mostró contenido.
- `docs/investigacion-sitios-estado.md`: opiniones, problemas y propuestas por sitio, con fuentes. También está como Claude Doc en https://claude.ai/artifact/5gsziZnGaM6hFEMtyC477H.
- `docs/instagram/carrusel-fonasa.md`: guion de las 12 láminas y el texto de la publicación.
- `docs/instagram/calendario.md`: calendario de publicaciones.

## 6. Pendientes fuera de este repo

- **Prospección de Binker:** retomar el 12 de enero de 2027. Hay que:
  - volver a medir las tiendas;
  - regenerar los informes;
  - enviar el único seguimiento a las 10 tiendas contactadas;
  - contactar Medvet y Animal Lovers;
  - sumar unos 30 dominios nuevos.

  Las reglas están en el repo de Binker: nada de envíos automáticos, máximo 10 contactos al día y un solo seguimiento.
- **Caso real:** conseguir una tienda que acepte arreglo gratis o a costo, a cambio de publicar el antes y el después.
