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
| 7. Cómo lo haría yo | Fotos en formato liviano. Cargar solo el código que se usa. Mostrar primero lo importante: los trámites más buscados. | Captura de `conceptos.dicarch.com/fonasa` con el sello "Concepto no oficial" |
| 8. Cierre | ¿Tu tienda online también tarda en cargar? Mídela gratis en **binker.dicarch.com** | Logo de Dicarch |

## Texto de la publicación

> Medí la portada de Fonasa: 8,4 segundos en una simulación de teléfono móvil. Te explico por qué pasa y cómo se podría arreglar. 👇
>
> Concepto no oficial. No tiene relación con Fonasa. Medición independiente del [fecha] con PageSpeed Insights; los resultados pueden variar entre mediciones.
>
> Ve el concepto completo en conceptos.dicarch.com/fonasa

## Imágenes

Las 8 láminas están en `docs/instagram/fonasa/lamina-1.png` a `lamina-8.png` (1080×1350, listas para Instagram).

- El diseño de las láminas está en `docs/instagram/fonasa/laminas.html`.
- Para regenerarlas, después de cambiar cifras o textos: `npm run build && npm run carrusel`.
- **El día que se publique:** volver a medir Fonasa, ClaveÚnica y ChileAtiende y cambiar en `laminas.html` todo lo marcado con `data-dato`: cifras y fecha.
- Las capturas del sitio real (láminas 1 y 4) son del 10 de diciembre de 2026, tomadas por el dueño desde su PC: la red del entorno no abre fonasa.cl. Están en `docs/instagram/fonasa/recursos/`. Ahí sí se ve el logo oficial, porque es la captura del "antes".
- La lámina 7 muestra el concepto en modo claro.
