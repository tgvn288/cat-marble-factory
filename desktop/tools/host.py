"""Reproducible local Win64 build, using Microsoft's .NET Framework compiler."""
import hashlib, json, os, re, sys, shutil, subprocess
from pathlib import Path
from PIL import Image, ImageDraw
from zipfile import ZipFile
from sdk import version, sha
here=Path(__file__).resolve().parent.parent
game=here.parent


vendor=here/'vendor'
dest=here/'build'/'Windows版'
onefile='--single' in sys.argv
runtime=dest/'Runtime'
framework=Path(os.environ['WINDIR'])/'Microsoft.NET'/'Framework64'/'v4.0.30319'
for p in [runtime,dest/'Data',here/'assets']:p.mkdir(parents=True,exist_ok=True)
nupkg=vendor/f'Microsoft.Web.WebView2.{version}.nupkg'
if not nupkg.exists() or hashlib.sha256(nupkg.read_bytes()).hexdigest()!=sha:
    raise SystemExit(f'Missing or incorrect {nupkg.name}. Run python desktop/tools/sdk.py from the project root.')
with ZipFile(nupkg) as pkg:
    for filename in ['lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll',
                     'build/native/x64/WebView2Loader.dll','LICENSE.txt','NOTICE.txt']:
        target=runtime/Path(filename).name
        data=pkg.read(filename)
        if not target.exists() or target.read_bytes()!=data:target.write_bytes(data)
shutil.copyfile(game/'LICENSE',runtime/'CatMarbleFactory-LICENSE.txt')
icon=Image.new('RGBA',(64,64))
d=ImageDraw.Draw(icon)
for inset,c in [(0,'#201931'),(2,'#fdab4c'),(4,'#ffdc86'),(6,'#863e4c'),(8,'#302043')]:
    d.rounded_rectangle((inset,inset,63-inset,63-inset),radius=12-inset//2,fill=c)
cat=Image.open(game/'art'/'cats.png').convert('RGBA').crop((0,6*44,44,7*44))
icon.alpha_composite(cat.resize((56,56),Image.Resampling.NEAREST),(3,6))
coin=Image.open(game/'art'/'icons.png').convert('RGBA').crop((0,0,26,26))
icon.alpha_composite(coin.resize((19,19),Image.Resampling.NEAREST),(42,42))
icon.resize((256,256),Image.Resampling.NEAREST).save(here/'assets'/'cat.ico',sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
refs=['System','System.Core','System.Drawing','System.Windows.Forms','System.IO.Compression','System.IO.Compression.FileSystem','System.Web.Extensions']
out=here/'build'/'single' if onefile else dest
out.mkdir(parents=True,exist_ok=True)
exe=out/'猫猫弹珠厂.exe'
num=json.loads((game/'game.modules.json').read_text(encoding='utf-8'))['version']
if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+',num):raise ValueError('Expected major.minor.patch')
info=here/'build'/'BuildInfo.cs'
info.write_text(f'''using System.Reflection;
[assembly: AssemblyVersion("{num}.0")]
[assembly: AssemblyFileVersion("{num}.0")]
namespace CatMarble {{
 internal static class BuildInfo {{
  public const string Bridge="{version}";
  public const string Version="{num}";
 }}
}}''',encoding='utf-8')
manifest=here/'build'/'App.manifest'
manifest.write_text((here/'host.manifest').read_text(encoding='utf-8').replace('version="4.0.0.0"','version="'+num+'.0"'),encoding='utf-8')
command=[str(framework/'csc.exe'),'/nologo','/target:winexe','/platform:x64','/codepage:65001','/optimize+','/win32icon:'+str(here/'assets'/'cat.ico'),'/win32manifest:'+str(manifest),'/out:'+str(exe)]
command.extend('/reference:'+str(framework/(r+'.dll')) for r in refs)
command.extend('/reference:'+str(runtime/('Microsoft.Web.WebView2.'+r+'.dll')) for r in ['Core','WinForms'])
command.append(str(info))
if onefile:
    command.append('/define:SINGLE_FILE')
    for f in ['WebView2Loader.dll','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','LICENSE.txt','NOTICE.txt','CatMarbleFactory-LICENSE.txt']:
        command.append('/resource:'+str(runtime/f)+',Game.'+f)
    for name in ['Factory.pak','Studio.pak','Expedition.pak','Handbook.pak']:
        command.append('/resource:'+str(dest/'Data'/name)+',Game.'+name)
command.extend(str(x) for x in sorted((here/'source').glob('*.cs')))
subprocess.run(command,check=True)
print('Built Windows x64 host. Bytes:',exe.stat().st_size)
