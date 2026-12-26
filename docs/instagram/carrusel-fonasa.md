# Carrusel: Fonasa en una mesa

Guion aprobado por el dueño el 12 de diciembre de 2026. El 13 de diciembre pidió que la portada mostrara primero que es Fonasa (antes que la cifra) y una lámina sobre el esqueumorfismo. Cifras medidas ese mismo día con PageSpeed Insights vía binker.dicarch.com (`docs/mediciones/2026-12-12/`). **Si se publica otro día, hay que volver a medir** y cambiar en `fonasa/laminas.html` todo lo marcado con `data-dato`.

| Lámina | Texto | Imagen |
|---|---|---|
| 1 | **Rediseñé Fonasa.** Hoy su portada tarda 8,4 segundos en una simulación de teléfono móvil. Así se vería como una oficina de verdad. | Captura del sitio real (PC, 10 dic 2026, con su logo: es el "antes") con un cronómetro, y encima el hall del concepto |
| 2 | ¿Es mucho? Lo recomendado son 2,5 s o menos. Y se puede: ChileAtiende tarda 2,3 s. | Barras |
| 3 | ¿Por qué tarda? La portada pesa casi 3 MB (2,9 MB; ChileAtiende 0,9 MB), y quien vuelve a entrar descarga de nuevo 1,7 MB que el celular podría haber guardado. | Bloques de peso |
| 4 | ¿Y si Fonasa fuera una oficina de verdad? Entras al hall y te preguntan qué vienes a hacer. | El hall |
| 5 | Cada trámite tiene su ventanilla, ordenadas por categoría, como en una oficina. | Cartel y ventanillas |
| 6 | ¿Buscas una sucursal? Tocas tu comuna en el plano de Santiago. | Plano con Ñuñoa levantada |
| 7 | El papel llega listo a tu mesa, y lo guardas en tu carpeta como PDF. | Papel y carpeta |
| 8 | Lo tuyo, en tu sala. Entras con tu credencial, de demostración: aquí no se pide ningún dato. | Sala de beneficiarios |
| 9 | Esqueumorfismo: cosas que ya sabes usar. Que lo digital se parezca a lo de verdad; no tienes que aprender la página, ya sabes moverte en una oficina. Ventanilla → un trámite, papel → la respuesta, carpeta → tus documentos, plano → las sucursales, credencial → tu sesión. Todo dibujado con código, sin fotos: por eso pesa poco. | Lista de equivalencias |
| 10 | Antes y después. | `src/assets/capturas/fonasa-antes.webp` y `-despues.webp` |
| 11 | También en el celular. La maqueta: 0,9 s y 53 KB, en una simulación de teléfono móvil (12 dic 2026), sin compararla con el sitio real. | Celular claro y oscuro |
| 12 | Ve el concepto completo en conceptos.dicarch.com/fonasa. ¿Tu página también tarda? Mídela gratis en binker.dicarch.com. | Logo |

Todas las láminas del concepto llevan "Concepto no oficial de Dicarch. No tiene relación con Fonasa".

## Texto de la publicación

> Rediseñé Fonasa como una oficina de verdad: ventanillas, una mesa, tu carpeta y un plano de Santiago. Se llama esqueumorfismo: que lo digital se parezca a cosas que ya sabes usar. Hoy su portada tarda 8,4 segundos en una simulación de teléfono móvil 👇
>
> Concepto no oficial. No tiene relación con Fonasa. Medición independiente del 12 de diciembre de 2026 con PageSpeed Insights; los resultados pueden variar entre mediciones.
>
> Ve el concepto completo en conceptos.dicarch.com/fonasa

## Cómo se generan

- `npm run build && npm run carrusel`: saca las capturas del concepto (`fonasa/recursos/mesa-*.webp`) y convierte `fonasa/laminas.html` en `fonasa/lamina-1.png` a `lamina-11.png`.
- Las capturas del sitio real (`fonasa/recursos/fonasa-real-*.webp`) las mandó el dueño el 10 de diciembre de 2026: la red del entorno no abre www.fonasa.gob.cl. Ahí sí se ve el logo oficial, porque es el "antes".
- La lámina 10 usa las capturas de la portada de conceptos: si el concepto cambia, primero `npm run capturas`.
