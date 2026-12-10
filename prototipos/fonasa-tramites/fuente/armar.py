"""Arma cada prototipo de trámites de Fonasa como un solo HTML.
Uso: python3 prototipos/fonasa-tramites/fuente/armar.py"""
import pathlib, re

aqui = pathlib.Path(__file__).parent
raiz = aqui.parent.parent.parent
# Colores del concepto (claro y oscuro), los mismos que usa el sitio.
fonasa = (raiz / 'src/styles/fonasa.css').read_text()
tokens = fonasa[:fonasa.index('html{scroll-padding-top')]
css = tokens + (aqui / 'comun.css').read_text()
FONO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>'
js = (aqui / 'datos.js').read_text() + '\n' + (aqui / 'comun.js').read_text()

for cuerpo in sorted(aqui.glob('proto-*.html')):
    html = cuerpo.read_text()
    titulo = re.search(r"const TITULO = '([^']+)'", html).group(1)
    pagina = f'''<!doctype html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<title>Prototipo {titulo} · Trámites Fonasa · Dicarch</title>
<style>{css}</style>
</head>
<body>
<p class="franja"><span class="shell" style="display:block"><strong>Prototipo no oficial de Dicarch.</strong> No tiene relación con Fonasa. Prototipo {titulo}.</span></p>
<header class="cab"><div class="shell">
  <a class="marca" href="#/">Fonasa <span>prototipo</span></a>
  <div class="herr">
    <div class="letra" role="group" aria-label="Tamaño de la letra">
      <button type="button" class="a1" data-letra-btn="0" aria-label="Letra normal">A</button>
      <button type="button" class="a2" data-letra-btn="1" aria-label="Letra grande">A+</button>
      <button type="button" class="a3" data-letra-btn="2" aria-label="Letra muy grande">A++</button>
    </div>
    <button type="button" class="tema"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg></button>
  </div>
</div></header>
<script>{js}</script>
{html}
<div class="ayuda-fija"><div class="shell">
  <span>¿Necesitas ayuda?</span>
  <span class="fono">{FONO}Llama al 600 360 3000</span>
</div></div>
<script>controles(); rutas(pintar);</script>
</body>
</html>
'''
    salida = aqui.parent / (cuerpo.stem.replace('proto-', 'fonasa-') + '.html')
    salida.write_text(pagina)
    print('ok', salida.relative_to(raiz))
