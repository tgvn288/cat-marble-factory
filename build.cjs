// Offline builder. All artwork is already in art/. Regenerate with
// python tools/pixel_art.py (Pillow) only when the original art is edited.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {read,sources,images:pngFiles,validate,meta}=require('./tools/game-source.cjs');
validate();
const png=file=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'art',file+'.png')).toString('base64');
const images={};
const groups=Object.fromEntries(Object.keys(meta.images).map(k=>[k,[]]));
const patterns=Object.entries(meta.images).map(([k,re])=>[k,new RegExp(re)]);
for(const file of pngFiles){
 if(file.endsWith('.png')&&file!=='favicon.png'){
   const id=file.slice(0,-4);images[id]=png(id);
   groups[patterns.find(([,re])=>re.test(id))[0]].push(id);
 }
}

const code=sources.join('\n');
if(code.match(/<\/script/i))throw Error('Inline script contains a script boundary');
let html=read('src/shell.html').replace('<!doctype html>','<!doctype html>\n<!--\n'+read('LICENSE').trim()+'\n-->');
for(const [name,s] of Object.entries({VERSION:meta.version,CODE:code,ICONS:read('art/icons.json'),ASSETS:JSON.stringify(images),GROUPS:JSON.stringify(groups),FAVICON:png('favicon'),TOWN:images.town})){
 if(!html.includes('%%'+name+'%%'))throw Error('Missing placeholder '+name);
 html=html.replace('%%'+name+'%%',()=>s);
}
if(/%%[A-Z]+%%/.test(html))throw Error('Unresolved placeholder');
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
const target=path.join(__dirname,'猫猫弹珠厂.html');
fs.writeFileSync(target+'.building',html,'utf8');
fs.renameSync(target+'.building',target);
console.log('Built '+target+' · '+Math.ceil(Buffer.byteLength(html)/1024)+' KiB');
