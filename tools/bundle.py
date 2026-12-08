import base64, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
mime = {'woff2':'font/woff2','jpg':'image/jpeg','png':'image/png','svg':'image/svg+xml','mp3':'audio/mpeg'}
uri = lambda p: f"data:{mime[p.rsplit('.',1)[1]]};base64," + base64.b64encode((root/p).read_bytes()).decode()
css = (root/'css/style.css').read_text()
css = re.sub(r'url\(\.\./(assets/[^)]+)\)', lambda m: f'url({uri(m[1])})', css)
cfg = re.sub(r'"(assets/[^"]+)"', lambda m: f'"{uri(m[1])}"', (root/'js/config.js').read_text())
h = (root/'index.html').read_text()
h = re.sub(r'src="(assets/[^"]+)"', lambda m: f'src="{uri(m[1])}"', h)
h = h.replace('<link rel="stylesheet" href="css/style.css">', f'<style>{css}</style>')
h = h.replace('<script src="js/config.js"></script>', f'<script>{cfg}</script>')
for n in ('strings', 'art'):
    h = h.replace(f'<script src="js/{n}.js"></script>', f"<script>{(root/f'js/{n}.js').read_text()}</script>")
h = h.replace('<script src="js/app.js"></script>', f"<script>{(root/'js/app.js').read_text()}</script>")
pathlib.Path(sys.argv[1]).write_text(h)
