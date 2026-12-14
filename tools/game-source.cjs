// One canonical graph for desktop, offline export and headless renders.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),meta=require('../game.modules.json');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const files=['logic','core','screens','entry'].flatMap(group=>meta[group]);
const paths=files.map(k=>'src/'+k+'.js');
const images=fs.readdirSync(path.join(root,'art')).filter(x=>x.endsWith('.png')).sort();
const sources=paths.map(read);
const variables=sources.map((s,i)=>{
 const name=s.match(/^\s*const\s+(Factory[A-Z]\w*)\s*=/m)?.[1];
 if(!name)throw Error('Missing exported Factory name in '+paths[i]);
 return name;
});
function modules(){
 // Browser globals are lexical constants. Executing the graph in one shared
 // scope catches accidental module re-ordering and works without a DOM.
 const code=['"use strict";',...sources,';return {'+variables.join(',')+'};'].join('\n');
 return new vm.Script('(function(){\n'+code+'\n})',{filename:'game.modules.js'}).runInThisContext()();
}
function validate(){
 for(const list of [files,variables,images]){
   if(new Set(list).size!==list.length)throw Error('Duplicate module or asset ID');
 }
 const extra=fs.readdirSync(path.join(root,'src')).filter(k=>k.endsWith('.js')&&!files.includes(k.slice(0,-3)));
 if(extra.length)throw Error('Unlisted scripts in src: '+extra.join(', '));
 if(!files.every(k=>/^[a-z0-9-]+$/.test(k)))throw Error('Invalid module filename');
 const lib=modules(),F=lib.FactoryGame,Q=lib.FactoryQuest,badges=lib.FactoryBadges,card=lib.FactoryCards;
 const assert=require('node:assert/strict');
 const dims=new Map(images.map(file=>{
   const head=fs.readFileSync(path.join(root,'art',file)).subarray(0,24);
   assert.equal(head.subarray(1,4).toString(),'PNG',file);
   return [file.slice(0,-4),[head.readUInt32BE(16),head.readUInt32BE(20)]];
 }));
 const size=(name,w,h)=>assert.deepEqual(dims.get(name),[w,h],'Incorrect or missing sheet '+name);
 const icons=JSON.parse(read('art/icons.json'));
 assert.equal(new Set(icons).size,icons.length,'Duplicate icon');
 assert.equal(badges.goals.length,badges.groups.length*8);
 const state=F.defaults();
 for(const [name,,icon,,get] of badges.goals){
   assert(icons.includes(icon),name);
   assert(Number.isFinite(get(state))||typeof get(state)==='boolean',name);
 }
 for(let i=1;i<badges.themes.length;i++){
   assert(badges.themes[i-1][1]<badges.themes[i][1]);
   for(const sheet of ['frame','panel','cart'])size(sheet+i,...dims.get(sheet));
 }
 assert(badges.themes.at(-1)[1]<=badges.goals.length);
 for(const [i,line] of F.lines.entries())for(let j=0;j<line.length;j++)size(['deck','night','sea'][i]+j,468,337);
 for(const i of Q.maps.keys())size('qland'+i,400,144);
 size('qhero',48*6,Q.heroes.length*48*2);
 size('qevent',160*6,80*4);
 size('qspirit',288,1728);
 size('qspiritface',288,288);
 size('qspiritfx',576,1152);
 size('qspiritaura',288,384);
 size('qspiriticon',192,32);
 size('qeventicons',32*6,32*6);
 size('freightlands',368,60*lib.FactorySupply.routes.length);
 size('freight',160,44*4);
 size('titans',112*6,100*lib.FactoryTitan.bosses.length);
 size('titanland',240,124*lib.FactoryTitan.regions.length);
 size('titancores',32*lib.FactoryTitan.regions.length,64);
 size('titanrunes',36*5,36*Math.ceil(lib.FactoryTitan.cards.length/5));
 assert.equal(lib.FactorySongs.tracks.length,lib.FactorySongs.titles.length);
 size('postcontract',128*4,72*3);
 size('postcontracticons',32*6,32*3);
 size('qmob',96*6,Q.mobs.length*96);
 size('qitem',32*Q.slots.length,32*Q.sets.length);
 size('qwear',48*Q.slots.length,48*Q.sets.length);
 size('qtech',32*6,32*Math.ceil(Q.heroes.length*2/6));
 size('qbadgecards',112*6,64*Math.ceil(Q.cards.length/6));
 size('qfx',64*6,(Q.heroes.length+Q.maps.length+4)*64);
 size('icons',26*icons.length,26);
 size('postal',128*8,78*7);
 size('millcards',128*(card.pool.length-56),78);
 size('millgoods',32*6,32*2);
 size('millworks',96*8,70*9);
 size('millriver',486,339*3);
 const roundTrip=lib.FactoryApp.parse(JSON.stringify(state));
 assert.equal(roundTrip.quest.team.length,3);
 assert.equal(roundTrip.badges.marks.length,badges.goals.length);
 console.log('Checked',files.length,'game modules,',images.length,'images,',badges.goals.length,'achievements.');
 return lib;
}
module.exports={meta,read,root,files,sources,images,variables,modules,validate};
if(require.main===module)validate();
