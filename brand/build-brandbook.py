# Genera brand/brandbook.html a partir de la plantilla (incrusta SVG i fotos petites)
import base64, re, subprocess, os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
t = open(os.path.join(here, 'brandbook.template.html')).read()
svgs = {'tija': 'simbol-tija', 'inv': 'simbol-invers', 'mono': 'simbol-mono', 'fav': 'favicon'}
count = {}
def svg(m):
    k = m.group(1); count[k] = count.get(k, 0) + 1
    s = open(os.path.join(root, 'src/assets/img/logo', svgs[k] + '.svg')).read()
    uid = f'{k}{count[k]}'
    return s.replace('id="f"', f'id="f{uid}"').replace('href="#f"', f'href="#f{uid}"').replace('id="c"', f'id="c{uid}"').replace('url(#c)', f'url(#c{uid})')
t = re.sub(r'\{\{SVG:(\w+)\}\}', svg, t)
def img(m):
    n = m.group(1); folder = 'consulta' if n.startswith('consulta') else 'photos'
    src = os.path.join(root, 'src/assets/img', folder, n + '-800.webp')
    data = subprocess.run(['convert', src, '-resize', '420x', '-quality', '70', 'jpg:-'], capture_output=True).stdout
    return f'<img alt="" loading="lazy" src="data:image/jpeg;base64,{base64.b64encode(data).decode()}">'
t = re.sub(r'\{\{IMG:([\w-]+)\}\}', img, t)
open(os.path.join(here, 'brandbook.html'), 'w').write(t)
print('brandbook.html', len(t) // 1024, 'KB')
