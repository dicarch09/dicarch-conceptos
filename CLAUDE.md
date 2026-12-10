# Dicarch Conceptos — reglas del proyecto

Sitio `conceptos.dicarch.com`: rediseños conceptuales (no oficiales) de sitios del Estado de Chile, para mostrar el trabajo de Dicarch en Instagram. Contexto completo en `docs/TRASPASO.md`.

## Forma de trabajo
- El dueño trabaja desde el celular (app de Claude y app de GitHub). Respuestas cortas, en español de Chile, con tuteo y sin jerga técnica.
- Trabajar por fases. Al terminar cada una, detenerse y esperar aprobación.
- Nada fuera del alcance de la fase. Las mejoras fuera de alcance se listan, no se hacen.
- Si algo no está claro, preguntar.
- Abrir PR solo cuando el dueño lo pida. Su costumbre es: Claude abre el PR y él lo fusiona desde el celular.
- Producción en **Railway**, nunca Netlify.

## Reglas de los conceptos (no negociables)
1. Cada página lleva una franja fija y visible: "Concepto no oficial de Dicarch. No tiene relación con [institución]", con un enlace al sitio real.
2. **Ningún formulario funcional.** No se piden ni se envían RUT, claves, ClaveÚnica ni datos personales. Si un concepto muestra un campo, va desactivado y dice al lado que es una demostración.
3. **Identidad inspirada, nunca copiada.** El concepto se tiene que reconocer a simple vista como el sitio de la institución, pero rediseñado:
   - colores de la misma familia, no los exactos; el estilo general del sitio, mejorado; el nombre de la institución en texto;
   - modo claro y oscuro;
   - nunca el logo oficial, ni la barra o el escudo de Gobierno de Chile;
   - la franja y el pie siguen siendo de Dicarch, para que se note dónde termina el concepto;
   - el logo oficial solo puede aparecer en una captura del "antes".
4. Ningún subdominio ni ruta que imite un dominio oficial (nada de `sii.dicarch.com`). Las rutas son `conceptos.dicarch.com/<nombre>`.
5. Las páginas de conceptos van con `noindex` (meta `robots` y encabezado `X-Robots-Tag`). La portada de conceptos sí se puede indexar. No bloquear los conceptos en `robots.txt`, porque entonces Google no ve el `noindex`.
6. **Honestidad de cifras.**
   - Solo números medidos, con su fecha y la frase "en una simulación de teléfono móvil" (nunca "en un teléfono").
   - Nunca decir "X veces más rápido que el sitio real": la maqueta no tiene el sistema real detrás.
7. Se critica el sitio, nunca a las personas que trabajan ahí.
8. Los hechos de prensa se verifican en la nota original antes de citarlos.

## Presupuestos web (igual que Binker)
- JS inicial ≤ 100 KB.
- Ruta crítica ≤ 150 KB.
- Carga completa ≤ 500 KB.
- Interacción ≤ 100 ms.
- WCAG 2.2 AA.
- La página no se mueve mientras carga (CLS < 0,1).

## Git
- Commits con el pie que indique la sesión.
- Nunca poner identificadores de modelo en commits ni PR.
- No usar `git reset --hard` ni force-push.
