import base64,json
from pathlib import Path
assets={f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in sorted(Path('art').glob('*.webp'))}
js='const art='+json.dumps(assets)+';\n'+Path('ham.js').read_text(encoding='utf8')
Path('kinkuma-christmas-0.2.html').write_text(Path('game.html').read_text(encoding='utf8').replace('ENGINE',js),encoding='utf8')
web='const art='+json.dumps({k:'art/'+k for k in assets})+';\n'+Path('ham.js').read_text(encoding='utf8')
Path('index.html').write_text(Path('game.html').read_text(encoding='utf8').replace('ENGINE',web),encoding='utf8')
