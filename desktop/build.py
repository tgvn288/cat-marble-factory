"""Build either edition from the shared sources. Default builds the portable EXE and its ZIP."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse, hashlib, json, os, shutil, subprocess, sys

desktop=Path(__file__).resolve().parent
game=desktop.parent
options=argparse.ArgumentParser(description=__doc__)
options.add_argument('--dev',action='store_true',help='Build a file-based host and three replaceable paks')
options.add_argument('--data-only',action='store_true',help='Update dev paks only')
options.add_argument('--html',action='store_true',help='Also update the offline HTML')
options.add_argument('--stage',action='store_true',help='Prepare the single EXE in desktop/build/single only')
args=options.parse_args()
def run(*cmd):
    subprocess.run([str(c) for c in cmd],cwd=game,check=True)

def publish(src,dst):
    if dst.is_file() and dst.read_bytes()==src.read_bytes():return
    tmp=dst.with_suffix('.publishing')
    shutil.copyfile(src,tmp)
    try:os.replace(tmp,dst)
    except PermissionError as e:
        raise SystemExit('Please close the existing game before replacing its executable. The staged binary is ready.') from e

if args.html:run('node',game/'build.cjs')
run(sys.executable,desktop/'tools'/'guide.py')
run(sys.executable,desktop/'tools'/'pack.py')
if args.data_only:sys.exit(0)
if args.dev:
    run(sys.executable,desktop/'tools'/'host.py')
    sys.exit(0)
run(sys.executable,desktop/'tools'/'host.py','--single')
if args.stage:sys.exit(0)
release=game/'Windows版'
release.mkdir(exist_ok=True)
meta=json.loads((game/'game.modules.json').read_text(encoding='utf-8'))
name=meta['name']+'.exe'
file=desktop/'build'/'single'/name
guide=desktop/'快速开始.txt'
manual=desktop/'build'/'游戏说明.html'
license_file=game/'LICENSE'
runtime=desktop/'build'/'Windows版'/'Runtime'
archive=game/(meta['name']+'-Windows-x64.zip')
temp=archive.with_suffix('.building')
digest=hashlib.sha256(file.read_bytes()).hexdigest()
with ZipFile(temp,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    z.write(file,name)
    z.write(guide,guide.name)
    z.write(manual,manual.name)
    z.write(license_file,'LICENSE.txt')
    z.write(runtime/'LICENSE.txt','WebView2/LICENSE.txt')
    z.write(runtime/'NOTICE.txt','WebView2/NOTICE.txt')
with ZipFile(temp) as z:
    assert z.testzip() is None
    assert hashlib.sha256(z.read(name)).hexdigest()==digest
publish(file,release/name)
publish(guide,release/guide.name)
publish(manual,release/manual.name)
publish(license_file,release/'LICENSE.txt')
os.replace(temp,archive)
print('Windows x64',meta['version'],'- EXE',file.stat().st_size,'bytes - ZIP',archive.stat().st_size,'bytes - SHA256',digest)
