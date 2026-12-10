"""Arma cada prototipo como un solo HTML (CSS, JS y fuentes adentro).
Uso: python3 prototipos/fuente/armar.py"""
import base64, pathlib, re

aqui = pathlib.Path(__file__).parent
raiz = aqui.parent.parent
fuentes = {
    'Chillax': ('chillax-500.woff2', 500),
    'Satoshi': ('satoshi-400.woff2', 400),
    'JetBrains Mono': ('jetbrains-mono-400.woff2', 400),
}
ff = ''
for fam, (arch, peso) in fuentes.items():
    b64 = base64.b64encode((raiz / 'public/fonts' / arch).read_bytes()).decode()
    ff += f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b64}) format("woff2");font-weight:{peso};font-display:optional}}\n'

PREV = {
 'fonasa': '''<div class="mini" aria-hidden="true"><p class="m-sello">Concepto no oficial</p><p class="m-t">¿Qué necesitas hacer?</p>
   <p class="m-alerta">Si el sistema falla: ve a una sucursal o llama al 600 360 3000.</p>
   <div class="m-grid"><span>Comprar un bono</span><span>Certificado de afiliación</span><span>Saber mi tramo</span><span>Buscar sucursal</span></div></div>''',
 'sii': '''<div class="mini" aria-hidden="true"><p class="m-sello">Concepto no oficial</p><p class="m-t">¿Qué necesitas hacer?</p>
   <p class="m-ok">Servicio normal. Si se pone lento, aquí te avisamos.</p>
   <div class="m-lista"><span>Declarar renta</span><span>Boleta de honorarios</span><span>Mi situación tributaria</span><span>Recuperar mi clave</span></div></div>''',
 'demre': '''<div class="mini" aria-hidden="true"><p class="m-sello">Concepto no oficial</p><p class="m-t">Hoy se publican los locales</p>
   <p class="m-ok">Hay mucha gente entrando. Te guardamos el lugar.</p>
   <p>Tu lugar en la fila</p><div class="m-barra"><i></i></div><p>Faltan unos 3 minutos</p>
   <p class="m-alerta" style="margin-top:8px">Plan B: mesa de ayuda, publicada desde ayer.</p></div>''',
 'claveunica': '''<div class="mini" aria-hidden="true"><p class="m-sello">Concepto no oficial</p><p class="m-t">Recuperar tu clave</p>
   <p>¿Tienes acceso a tu correo o teléfono registrado?</p><div class="m-chips"><span>Sí</span><span>No</span></div>
   <div class="m-paso"><b>1</b>Si es sí: en línea, en 2 minutos.</div><div class="m-paso"><b>2</b>Si es no: Registro Civil con tu carnet.</div>
   <p class="m-alerta" style="margin-top:8px">Fonasa no responde. Tu clave está bien.</p></div>''',
 'registro-civil': '''<div class="mini" aria-hidden="true"><p class="m-sello">Concepto no oficial</p><p class="m-t">Certificados</p>
   <div class="m-fila">Nacimiento <b>Gratis</b></div><div class="m-fila">Matrimonio <b>Gratis</b></div><div class="m-fila">Antecedentes <b>Gratis</b></div>
   <p class="m-recibo">Comprobante N.º 0000-0000<br>Si la página se corta, te llega por correo.</p></div>''',
}

css_comun = (aqui / 'comun.css').read_text()
js = (aqui / 'comun.js').read_text()

for cuerpo in sorted(aqui.glob('proto-*.html')):
    texto = cuerpo.read_text()
    titulo = re.search(r'<!--titulo:(.*?)-->', texto).group(1)
    css = (aqui / (cuerpo.stem + '.css')).read_text()
    for k, v in PREV.items():
        texto = texto.replace(f'%%{k}%%', v)
    html = f'''<!doctype html>
<html lang="es-CL"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title><meta name="robots" content="noindex"><meta name="color-scheme" content="dark">
<style>{ff}{css_comun}{css}</style><script>{js}</script></head>
<body>{texto}</body></html>'''
    salida = aqui.parent / (cuerpo.stem.replace('proto-', 'portada-') + '.html')
    salida.write_text(html)
    print(salida.name, f'{len(html.encode())/1024:.1f} KB')
