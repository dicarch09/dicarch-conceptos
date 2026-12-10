# Dicarch Conceptos

Rediseños conceptuales de sitios del Estado de Chile, hechos por Dicarch. Se publican en `conceptos.dicarch.com`.

**Son conceptos no oficiales.** No tienen relación con las instituciones, no reciben datos y no reemplazan a los sitios reales.

- Reglas del proyecto: [`CLAUDE.md`](CLAUDE.md)
- Contexto y plan: [`docs/TRASPASO.md`](docs/TRASPASO.md)
- Investigación: [`docs/investigacion-sitios-estado.md`](docs/investigacion-sitios-estado.md)

## Cómo está hecho

- **Astro estático.** Estilo de dicarch.com (colores y fuentes de Dicarch), nunca los de las instituciones. La portada es el prototipo A, "Espacio" (ver `prototipos/`).
- **Animaciones livianas:** la entrada y el fondo son solo CSS. Un script de menos de 1 KB, dentro del HTML, revela las secciones al bajar y hace correr las cifras. Sin JavaScript, o con "reducir movimiento" activado, todo se ve completo y quieto.
- **`server.mjs`**: servidor sin dependencias para Railway. Comprime con Brotli/gzip, pone la caché, agrega `X-Robots-Tag: noindex` a toda página que no sea la portada, usa la 404 propia y solo acepta GET/HEAD. Su política de seguridad incluye `form-action 'none'`: ningún formulario puede enviar datos. Al arrancar calcula la huella de cada script escrito dentro del HTML y solo permite esos.
- **`src/data/conceptos.ts`**: la lista de conceptos y su orden. `publicado: false` muestra la tarjeta como "Próximamente".
- **`src/data/mediciones.ts`**: las cifras de la portada, con su fecha. Al volver a medir, se cambian ahí (y los `medido` de `conceptos.ts`).
- **`src/components/VistaPrevia.astro`**: el dibujo de cada concepto en las tarjetas. Es decorativo: no tiene campos ni datos.
- **`src/layouts/Concepto.astro`**: diseño de cada concepto, con la franja "Concepto no oficial de Dicarch" y `noindex`.
- `robots.txt` no bloquea nada (así Google ve el `noindex`). `sitemap.xml` solo trae la portada.

## Agregar un concepto

1. Crea `src/pages/<slug>.astro`:

   ```astro
   ---
   import Concepto from '../layouts/Concepto.astro';
   ---
   <Concepto slug="fonasa" description="Concepto no oficial de Dicarch para Fonasa.">
     ...
   </Concepto>
   ```

2. En `src/data/conceptos.ts`, cambia `publicado` a `true`.
3. Corre `npm run verificar`.

## Comandos

```bash
npm install
npm run dev          # desarrollo en http://localhost:4321
npm run verificar    # construye y corre presupuesto, reglas y pruebas
npm start            # sirve dist/ como en producción (puerto 8080)
```

- `npm run presupuesto`: revisa cada página contra los límites de `CLAUDE.md` (JS ≤ 100 KB, ruta crítica ≤ 150 KB, carga completa ≤ 500 KB, medido comprimido).
- `npm run reglas`: revisa las reglas que se pueden comprobar solas: franja con enlace al sitio real, `noindex`, ningún `<form>` y campos solo desactivados con la palabra "demostración" a la vista.
- `npm test`: prueba el servidor (noindex, 404, redirecciones, seguridad, compresión).

El `Dockerfile` corre el presupuesto y las reglas al construir: **si una página se pasa o rompe una regla, Railway no la publica.**

## Despliegue en Railway

Producción en Railway, nunca Netlify. `railway.json` le dice a Railway que use el `Dockerfile` y revise que `/` responda.

1. En Railway: **New Project → Deploy from GitHub repo → `dicarch09/dicarch-conceptos`**. No hace falta agregar variables.
2. En el servicio: **Settings → Networking → Custom Domain** y escribe `conceptos.dicarch.com`. Si pregunta el puerto, usa `8080`.
3. Railway muestra los registros DNS que hay que crear. Cópialos tal cual en el DNS de `dicarch.com` (donde creaste el de `binker`):
   - un **CNAME** con nombre `conceptos` y el valor que entrega Railway (termina en `.up.railway.app`);
   - si también muestra un **TXT** de verificación, agrégalo igual.
4. Espera a que Railway marque el dominio como listo. El certificado HTTPS lo pone Railway solo.

Para revisar que quedó bien:

```bash
curl -sI https://conceptos.dicarch.com/ | grep -i -E "^HTTP|content-security"
```

```bash
curl -sI https://conceptos.dicarch.com/no-existe | grep -i -E "^HTTP|x-robots-tag"
```

La primera debe responder `200`; la segunda, `404` con `x-robots-tag: noindex`.
