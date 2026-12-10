# Prototipos de la portada

Tres propuestas de la portada de conceptos.dicarch.com. **Se eligió la A (Espacio)**, que ya está en `src/`. No se publican: no están en `src/` ni en `public/`.

- `portada-a-espacio.html`: estilo de dicarch.com, con teléfonos flotando y tarjetas tipo mosaico.
- `portada-b-editorial.html`: letras grandes, índice tipo revista y cinta de cifras.
- `portada-c-laboratorio.html`: las mediciones al centro, con cronómetro, gráfico de barras y "medido hoy" frente a "meta".

Se abren directo en el navegador. Para regenerarlos después de editar `fuente/`:

```bash
python3 prototipos/fuente/armar.py
```

# Prototipos de trámites de Fonasa (`fonasa-tramites/`)

**Se eligió la A (Por temas)**, que ya está en `src/` como `/fonasa/tramites`.

Dos formas de ordenar los 48 trámites de las capturas de fonasa.cl (Beneficiarios, Prestadores y Empleadores), pensadas para que un adulto mayor no se pierda. Las dos usan la misma ficha, letra agrandable (A, A+, A++), modo claro y oscuro, y el botón Volver del navegador funciona.

- `fonasa-a-temas.html`: **Por temas.** ¿Quién eres? → tema ("Voy al médico", "Necesito un certificado"…) → trámite. Tiene "Lo más usado" y un asistente "No sé qué trámite necesito".
- `fonasa-b-pasos.html`: **Paso a paso.** Una pregunta por pantalla hasta llegar al trámite, con "Tus respuestas" y "Cambiar". Si ya sabes el nombre, índice de la A a la Z.

Solo 3 fichas usan texto real resumido (Afiliarme, Cambiar la cuenta de pagos, Perdonar intereses). El resto dice que es texto de ejemplo. Los nombres simples son propuestas.

Capturas en `fonasa-tramites/capturas/`. Para regenerar después de editar `fonasa-tramites/fuente/`:

```bash
python3 prototipos/fonasa-tramites/fuente/armar.py
```
