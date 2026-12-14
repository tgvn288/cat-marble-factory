"""Compile the .pak data from the source module manifest, without a browser build."""
from io import BytesIO
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from pathlib import Path
from html import escape
import json, re, subprocess

desktop=Path(__file__).resolve().parents[1]
game=desktop.parent
dest=desktop/'build'/'Windows版'/'Data'
dest.mkdir(parents=True,exist_ok=True)
assets=desktop/'assets'
meta=json.loads((game/'game.modules.json').read_text(encoding='utf-8'))
modules=sum([meta[k] for k in ['logic','core','screens','entry']],[])
assert len(set(modules))==len(modules) and all(re.fullmatch('[a-z0-9_-]+',k) for k in modules)
art=sorted((game/'art').glob('*.png'))+[assets/'concourse.png']
names={p.stem for p in art}
assert len(names)==len(art)
for k in ('town','cats','qhero','qmob','qbadge','qitem','qbadgecards','qfx','qwear','concourse','logo','icons','favicon'):
    assert k in names,k
for i in range(12):assert 'qland'+str(i) in names
scripts={f'scripts/{name}.js':(game/'src'/f'{name}.js').read_bytes() for name in modules}
for k in ['title','guide','boot']:scripts['scripts/'+k+'.js']=(assets/(k+'.js')).read_bytes()
# The scripts share a single lexical scope, so duplicate or unfinished declarations fail the build.
subprocess.run(['node',str(game/'tools'/'game-source.cjs')],check=True)
bundle=b'\n;\n'.join(scripts.values())
subprocess.run(['node','-e',"new (require('vm').Script)(require('fs').readFileSync(0,'utf8'))"],input=bundle,check=True)
# Load the save reader and foyer first. Screen modules share the lexical scope
# and load once after the title has rendered.
late={'scripts/'+k+'.js' for k in meta['screens']+['audio','arcade','view']}
scripts={'scripts/game.js':b'\n;\n'.join(b for k,b in scripts.items() if k not in late),
         'scripts/screens.js':b'\n;\n'.join(b for k,b in scripts.items() if k in late)}
links='<script defer src="scripts/game.js"></script>'
content=f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-src 'none'">
<link rel="icon" type="image/png" href="assets/favicon.png">
<link rel="preload" href="assets/art.json" as="fetch" crossorigin="anonymous">
<link rel="preload" href="assets/concourse.png" as="image">
<link rel="preload" href="assets/qhero.png" as="image">
<link rel="preload" href="assets/qwear.png" as="image">
<link rel="stylesheet" href="theme.css">
<title>{escape(meta['name'])}</title>
{links}
</head>
<body>
<canvas id="cabinet" width="{meta['width']}" height="{meta['height']}" role="application" tabindex="0" aria-label="猫猫弹珠厂。回车进入工厂，F2 远征，Tab 快递，F3 补给站，F4 巨像，F5 工业园。"></canvas>
<input type="file" id="restore" hidden>
<dialog id="manual" aria-label="猫猫弹珠厂图文说明">
<header>
<input type="search" aria-label="搜索图文说明" placeholder="搜索图文说明　Ctrl + F" maxlength="60">
<output aria-live="polite"></output>
<button type="button" data-book="prev" disabled>上一处</button>
<button type="button" data-book="next" disabled>下一处</button>
<button type="button" data-book="close">返回游戏　Esc</button>
</header>
<div class="book"></div>
</dialog>
<div id="start" role="status">正在打开工厂…</div>
</body></html>"""
icons=json.loads((game/'art'/'icons.json').read_text(encoding='utf-8'))
batches={key:[] for key in meta['images']}
for name in sorted(names-{'favicon'}):
    group=next(k for k,v in meta['images'].items() if re.match(v,name))
    batches[group].append(name)
catalog=dict(version=meta['version'],images=batches,icons=icons)
groups={'Factory':{'play.html':content.encode(),'theme.css':(assets/'theme.css').read_bytes()+b'\n'+(assets/'guide.css').read_bytes(),
                   'assets/art.json':json.dumps(catalog,ensure_ascii=False).encode(),**scripts},
        'Studio':{},'Expedition':{}}
for p in art:
    group='Expedition' if p.stem.startswith('q') else 'Studio'
    groups[group]['assets/'+p.name]=p.read_bytes()
for group,files in groups.items():
    output=BytesIO()
    with ZipFile(output,'w') as archive:
        for name,data in files.items():
            chunk=ZipInfo(name,date_time=(2026,1,1,0,0,0))
            archive.writestr(chunk,data,compress_type=ZIP_DEFLATED,compresslevel=7)
    data=output.getvalue()
    path=dest/(group+'.pak')
    if not path.exists() or path.read_bytes()!=data:
        tmp=path.with_suffix('.building')
        tmp.write_bytes(data)
        tmp.replace(path)
    print(group,len(files),'files',len(data),'bytes')
print('Game',meta['version'],'/',len(modules),'modules and',len(names)-1,'sheets.')
