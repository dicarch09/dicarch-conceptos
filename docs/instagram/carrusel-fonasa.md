# Carrusel 1: Fonasa

Cifras del 9 de diciembre de 2026. **Hay que volver a medir el día que se publique** y actualizar los números.

| Lámina | Texto | Imagen |
|---|---|---|
| 1. Portada | **8,4 segundos.** Eso tardó la portada de Fonasa en mostrar su contenido principal, en una simulación de teléfono móvil. | Captura de la portada desde el celular, con un cronómetro encima |
| 2. ¿Es mucho? | Lo recomendado es 2,5 segundos o menos. Fonasa tarda más del triple. Y se puede: ChileAtiende tarda 1,5 s y ClaveÚnica 1,7 s. | Tres barras comparando tiempos |
| 3. ¿Por qué tarda? | La portada pesa casi 3 MB. ChileAtiende pesa 1 MB. | Comparación de peso |
| 4. Las fotos | Las imágenes podrían pesar 506 KB menos sin que se note la diferencia. | |
| 5. El código | El celular descarga 467 KB de código que la portada no usa. | |
| 6. La espera | Hay archivos que frenan la primera vista: sin ellos, la página podría mostrarse hasta 1,8 s antes. Y quien vuelve a entrar descarga de nuevo 1,7 MB que el celular podría haber guardado. | |
| 7. Antes y después | Antes · sitio oficial de Fonasa. Después · concepto de Dicarch. | Las dos capturas de PC de la portada de conceptos (`public/capturas/fonasa-antes.webp` y `-despues.webp`) |
| 8. Cómo lo haría yo | Mostrar primero lo importante: los trámites más buscados. Un plan B a la vista cuando el sistema falla. Sin fotos pesadas. Cargar solo el código que se usa. | Captura de `conceptos.dicarch.com/fonasa` con el sello "Concepto no oficial" |
| 9. Y por dentro, todo a mano | Trámites ordenados por tema; preguntas simples para quien no sabe qué trámite necesita; sucursales por región y comuna, con horario. | Tres capturas de celular: trámites, asistente y sucursales |
| 10. Que se lea bien | Letra A++ y modo oscuro. La maqueta medida: 0,8 s y 33 KB, en una simulación de teléfono móvil (10 dic 2026), sin compararla con el sitio real. | Dos capturas de celular: ficha con letra A++ y portada en modo oscuro |
| 11. Cierre | ¿Tu tienda online también tarda en cargar? Mídela gratis en **binker.dicarch.com** | Logo de Dicarch |

## Texto de la publicación

> Medí la portada de Fonasa: 8,4 segundos en una simulación de teléfono móvil. Te explico por qué pasa y cómo se podría arreglar. 👇
>
> Concepto no oficial. No tiene relación con Fonasa. Medición independiente del [fecha] con PageSpeed Insights; los resultados pueden variar entre mediciones.
>
> Ve el concepto completo en conceptos.dicarch.com/fonasa

## Imágenes

Las 11 láminas están en `docs/instagram/fonasa/lamina-1.png` a `lamina-11.png` (1080×1350, listas para Instagram).

- El diseño de las láminas está en `docs/instagram/fonasa/laminas.html`.
- Para regenerarlas, después de cambiar cifras o textos: `npm run build && npm run carrusel`.
- **El día que se publique:** volver a medir Fonasa, ClaveÚnica y ChileAtiende y cambiar en `laminas.html` todo lo marcado con `data-dato`: cifras y fecha.
- Las capturas del sitio real (láminas 1 y 4) son del 10 de diciembre de 2026, tomadas por el dueño desde su PC: la red del entorno no abre fonasa.cl. Están en `docs/instagram/fonasa/recursos/`. Ahí sí se ve el logo oficial, porque es la captura del "antes".
- Las capturas del concepto (láminas 8, 9 y 10) las saca el mismo script desde `dist/`; la sucursal de ejemplo sale "Abierta ahora" porque el reloj queda fijo un martes a las 11:00. La lámina 7 usa las capturas de la portada de conceptos: si el concepto cambia, primero `npm run capturas`.
- La lámina 10 trae la medición de la maqueta: si se vuelve a medir, cambiarla también (`data-dato`).
