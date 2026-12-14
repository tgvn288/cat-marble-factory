// Use a fixed stream to lay out interlocking self-avoiding routes. The 
// solution is only used for hints. The player can take any correct path.
const fs=require('node:fs'),path=require('node:path');
let seed=21943817;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const choose=a=>a[Math.floor(rnd()*a.length)];
const W=9,H=6;
const near=(k,i)=>Math.abs(k%W-i%W)+Math.abs(Math.floor(k/W)-Math.floor(i/W));
const rooms=Array.from({length:W*H},(_,i)=>i);
const neighbors=rooms.map(i=>rooms.filter(j=>near(i,j)===1));
const blocks=k=>k%3===0?2:1;
const floors=[
 [[18,19,20,21,22,23,24,25,26]],
 [[0,1,2,11,20,21,22,13,4,5,6,7,16,25,26]],
 [[9,10,11,12,3,4,5,6,15,24,25,26],[36,37,38,39,30,31,32,33,42,51,52,53]]
];
const target=k=>[[9],[15],[12,12],[10,13],[14,13],[15,17],[14,18],[15,19],[12,11,12],[16,11,10],[11,12,16],[13,13,15],[12,14,14],[12,17,14],[13,13,17],[13,14,16],[16,15,14],[13,16,17],[10,12,11,10],[8,13,13,10],[12,11,12,11],[12,11,13,11],[10,13,12,13],[11,13,12,14]][k];
function design(k){
 const needs=target(k);let best=null,top=-Infinity,done=0;
 for(let attempt=0;attempt<140000;attempt++){
   const used=new Set(),parts=[];let turns=0;
   for(let n=0;n<needs.length;n++){
     const size=needs[n],cells=rooms.filter(i=>!used.has(i));
     if(!cells.length)break;
     const ends=cells.filter(i=>neighbors[i].filter(a=>!used.has(a)).length<3);
     const a=[choose(ends.length&&rnd()<.56?ends:cells)];used.add(a[0]);
     while(a.length<size){
       const i=a.at(-1),options=neighbors[i].filter(j=>!used.has(j));
       if(!options.length)break;
       const calc=j=>neighbors[j].filter(b=>!used.has(b)).length;
       const priority=options.filter(j=>calc(j)&&(calc(j)===1||calc(j)===2));
       const b=choose(priority.length&&rnd()<.6?priority:options);
       if(a.length>1&&i-a.at(-2)!==b-i)turns++;
       a.push(b);used.add(b);
     }
     if(a.length<Math.max(7,size-2)||near(a[0],a.at(-1))<3)break;
     parts.push(a);
   }
   if(parts.length!==needs.length)continue;
   const total=parts.reduce((s,a)=>s+a.length,0),sum=parts.reduce((s,a)=>s+near(a[0],a.at(-1)),0);
   const residual=rooms.filter(i=>!used.has(i)),isolated=residual.filter(i=>!neighbors[i].some(j=>!used.has(j))).length;
   const focus=k<=12?.34:.7;
   const score=total*2+sum*(k<10?1.42:.7)-Math.abs(turns-total*focus)*1.2-isolated;
   if(score>top){best=parts;top=score}
   if(++done>125)break;
 }
 if(!best)throw Error('empty '+k);
 return best;
}
while(floors.length<24)floors.push(design(floors.length));
fs.writeFileSync(path.join(__dirname,'routes.json'),JSON.stringify(floors));
console.log(floors.map(f=>f.map(a=>a.length).join('+')).join(' · '));
