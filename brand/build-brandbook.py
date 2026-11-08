# Genera brand/brandbook.html a partir de la plantilla (incrusta SVG, fotos petites i lletres)
import base64, re, subprocess, os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
t = open(os.path.join(here, 'brandbook.template.html')).read()
svgs = {'tija': 'simbol-tija', 'inv': 'simbol-invers', 'mono': 'simbol-mono', 'fav': 'favicon'}
def svg(m):
    s = open(os.path.join(root, 'src/assets/img/logo', svgs[m.group(1)] + '.svg')).read()
    return re.sub(r'role="img" aria-label="[^"]*"', 'aria-hidden="true"', s)
def svguri(m):
    data = open(os.path.join(root, 'src/assets/img/logo', svgs[m.group(1)] + '.svg'), 'rb').read()
    return 'data:image/svg+xml;base64,' + base64.b64encode(data).decode()
t = re.sub(r'\{\{SVGURI:(\w+)\}\}', svguri, t)
t = re.sub(r'\{\{SVG:(\w+)\}\}', svg, t)
def img(m):
    n = m.group(1); folder = 'consulta' if n.startswith('consulta') else 'photos'
    src = os.path.join(root, 'src/assets/img', folder, n + '-800.webp')
    data = subprocess.run(['convert', src, '-resize', '420x', '-quality', '70', 'jpg:-'], capture_output=True).stdout
    return f'<div class="frame"><img alt="" src="data:image/jpeg;base64,{base64.b64encode(data).decode()}"></div>'
t = re.sub(r'\{\{IMG:([\w-]+)\}\}', img, t)
def font(m):
    data = open(os.path.join(root, 'src/assets/fonts', m.group(1) + '.woff2'), 'rb').read()
    return 'data:font/woff2;base64,' + base64.b64encode(data).decode()
t = re.sub(r'\{\{FONT:([\w-]+)\}\}', font, t)
open(os.path.join(here, 'brandbook.html'), 'w').write(t)
print('brandbook.html', len(t) // 1024, 'KB')
