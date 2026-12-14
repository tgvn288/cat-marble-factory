/* A 9 by 6 workshop. A route visits its own stations in order, may
   turn at any free cell, and may not cross a route of another colour.
   Only complete drawings can become an operating line. */
const FactoryBelts=(()=>{
'use strict';
const solutions=[
 [[18,19,20,21,22,23,24,25,26]],
 [[0,1,2,11,20,21,22,13,4,5,6,7,16,25,26]],
 [[9,10,11,12,3,4,5,6,15,24,25,26],[36,37,38,39,30,31,32,33,42,51,52,53]],
 [[53,52,51,50,49,48,47,46,45,36],[37,38,39,40,41,42,43,44,35,34,25,26,17]],
 [[14,15,24,23,32,33,34,43,42,41,50,51,52,53],[44,35,26,17,8,7,6,5,4,3,2,1,0]],
 [[0,9,18,27,36,45,46,47,48,49,50,51,52,53,44],[28,37,38,29,20,19,10,11,2,3,4,5,6,7,8,17,26]],
 [[45,36,27,18,9,0,1,2,3,4,5,6,7,8],[17,26,35,44,53,52,43,42,41,40,31,22,13,12,21,30,29,38]],
 [[8,17,16,7,6,5,4,3,2,1,0,9,18,27,28],[15,14,13,12,11,10,19,20,21,22,23,32,31,30,29,38,37,36,45]],
 [[7,6,5,4,3,2,1,0,9,18,27,36],[8,17,26,35,44,53,52,51,50,49,48],[43,42,41,40,39,38,37,28,29,20,19,10]],
 [[0,9,10,19,18,27,36,45,46,47,48,49,50,51,52,53],[44,43,42,41,40,39,38,37,28,29,20],[1,2,11,12,21,30,31,32,23,24]],
 [[53,44,35,26,17,8,7,6,5,4,3],[16,15,14,23,24,25,34,43,52,51,50,49],[45,36,27,18,9,10,1,2,11,12,21,30,39,40,31,32]],
 [[0,1,2,3,4,5,6,7,16,17,26,35,44],[53,52,51,50,49,48,47,46,45,36,37,38,39],[27,28,29,30,21,12,13,14,23,22,31,32,41,42,43]],
 [[0,9,18,27,36,45,46,47,48,49,50,51],[37,28,19,20,29,38,39,30,21,22,31,40,41,32],[10,11,2,3,4,5,6,7,16,17,26,35,44,53]],
 [[45,36,27,18,9,10,11,2,3,4,5,6],[53,52,51,50,41,42,33,32,31,40,49,48,39,38,47,46,37],[24,15,14,23,22,13,12,21,30,29,28,19,20]],
 [[7,8,17,16,25,26,35,34,43,52,51,50,49],[39,40,41,32,33,24,15,6,5,14,13,4,3],[23,22,31,30,21,12,11,2,1,10,9,18,19,28,37,36,45]],
 [[0,9,10,1,2,11,12,3,4,13,14,15,6],[45,46,37,36,27,18,19,28,29,20,21,22,31,30],[7,8,17,16,25,34,33,24,23,32,41,40,39,38,47,48]],
 [[0,9,18,27,36,37,46,47,48,49,50,51,52,53,44,43],[35,34,33,42,41,32,31,40,39,30,21,20,29,28,19],[17,26,25,24,15,14,23,22,13,4,3,2,1,10]],
 [[45,46,37,36,27,28,19,18,9,10,1,0],[2,3,4,5,6,15,16,7,8,17,26,25,34,35,44,43],[20,11,12,21,22,13,14,23,24,33,32,31,30,29,38,47,48]],
 [[31,22,21,30,29,20,11,10,1,2],[0,9,18,19,28,27,36,45,46,37,38,39],[8,17,16,7,6,15,24,23,14,13,12],[48,49,40,41,50,51,52,53,44,43]],
 [[53,44,35,26,17,16,7,6],[52,43,34,25,24,15,14,5,4,13,12,3,2],[29,20,21,30,31,22,23,32,33,42,51,50,49],[1,0,9,10,19,18,27,28,37,46]],
 [[0,9,10,1,2,11,12,3,4,13,22,21],[15,6,5,14,23,24,33,32,31,30,39],[45,36,37,46,47,38,29,20,19,18,27,28],[16,7,8,17,26,25,34,35,44,43,42]],
 [[8,17,26,35,44,43,52,51,42,41,50,49],[34,33,32,31,40,39,48,47,38,37,46],[36,27,18,9,10,19,28,29,30,21,22,13,14],[0,1,2,11,12,3,4,5,6,15,16]],
 [[53,52,43,42,41,50,49,40,31,32],[36,45,46,37,28,27,18,19,20,29,30,21,22],[23,14,13,12,3,2,11,10,1,0,9],[44,35,34,33,24,25,26,17,8,7,6,5,4]],
 [[9,0,1,10,19,18,27,36,45,46,37],[49,48,47,38,39,30,21,20,11,2,3,4,5],[52,53,44,43,34,35,26,25,24,33,42,41],[40,31,32,23,22,13,14,15,6,7,16,17,8]]
];
const roomNames=['橘子包装间','海盐工场','灯芯印刷街','云端总仓'];
const names=['直达木箱','第一次拐弯','一分为二','花园便当','信箱街口','交班铃声','相邻码头','海边早市','珍珠满箱','长风绕行','海浪卷卷','船长订单','纸鹤列车','星月饼干','红灯口令','两个隧道','花火绽放','绕城快件','空中快线','银河寄件','云朵寿司','天空花园','倒影回廊','第十九席'];
const parts=[['柠檬珠','#ffe06b','citrus'],['薄荷珠','#70f3cf','leaf'],['樱花珠','#ff8395','blossom'],['星云珠','#baa1ff','starbit']];
const operations=['抛光','烤印','扎带','装箱'];
const upgrades=[
 ['蒸汽皮带','speed','每级出货速度 +35%',[18,85,305,900,2400,5500]],
 ['夹层木箱','lumber','每级每箱木材 +1',[50,190,500,1560,4820]],
 ['工头分红','coin','每级全厂金币 +15%',[100,240,585,1560,3550,8600]]
];
const W=9,H=6;
const x=i=>i%W,y=i=>Math.floor(i/W);
const dist=(i,j)=>Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j));
const pathEnds=a=>[a[0],a[a.length-1]];
const flows=solutions.map((list,k)=>{
 const plan=list.map((a,c)=>{
   const n=a.length;
   const p=k===0?[4]:k<5?[Math.floor(.5*n)]:k<14?[Math.floor(n*.31),Math.floor(n*.69)]:[Math.floor(n*.25),Math.floor(n*.5),Math.floor(n*.76)];
   const stops=[a[0],...p.map(i=>a[i]),a[n-1]];
   return {c,stops,input:a[0],output:a[n-1]};
 });
 const map=Array(W*H).fill(null);
 plan.forEach((r,c)=>r.stops.forEach((i,j)=>map[i]={c,j,last:j===r.stops.length-1}));
 const spare=map.map((_,i)=>i).filter(i=>!list.some(a=>a.includes(i)));
 const blocks=spare.filter((_,i)=>k>0&&((i+k*13)%5<(k<6?1:k<14?2:3)));
 const target=list.reduce((v,a)=>v+a.length,0);
 return {plan,map,blocks,target,name:names[k],index:k};
});
const blank=k=>flows[k].plan.map(r=>[r.input]);
const defaults=()=>({index:0,best:Array(24).fill(0),paths:solutions.map((_,k)=>blank(k)),levels:[0,0,0],boxes:0,carry:0,show:false,record:0,turns:0,auto:false,build:0});
const count=v=>v.best.filter(Boolean).length;
const stars=v=>v.best.reduce((m,n,i)=>!n?m:m+1+Number(n<=flows[i].target+3)+Number(n<=flows[i].target),0);
const ready=(v,k)=>Number.isInteger(k)&&!!flows[k]&&(k===0||v.best[k-1]>0);
const atEnd=(f,c,a)=>a[a.length-1]===f.plan[c].output;
const used=paths=>paths.reduce((v,a)=>v+a.length,0);
function next(f,c,a){
 let j=1;for(let i=1;i<a.length;i++)if(f.map[a[i]])j++;
 return j;
}
function legal(f,paths,c,i){
 const a=paths[c],b=f.map[i];
 if(!Number.isInteger(i)||i<0||i>=W*H||!a||atEnd(f,c,a)||f.blocks.includes(i)||dist(i,a[a.length-1])!==1)return false;
 if(paths.some(row=>row.includes(i)))return false;
 return !b||b.c===c&&b.j===next(f,c,a);
}
function stats(v,k=v.index){
 const f=flows[k],a=v.paths[k];
 const done=a.filter((p,i)=>atEnd(f,i,p)).length,total=used(a);
 const full=done===a.length;
 const medal=full?1+Number(total<=f.target+3)+Number(total<=f.target):0;
 return {done,total,full,medal};
}
function load(src){
 const v=defaults();if(!src)return v;
 const val=(x,m=1e9)=>Number.isFinite(x)?Math.max(0,Math.min(m,x)):0;
 for(let k=0;k<24;k++){
   const f=flows[k],a=v.paths[k],b=src.paths?.[k];if(!ready(v,k))break;
   const score=val(src.best?.[k],54);
   if(score>=f.plan.reduce((m,r)=>m+r.stops.length,0))v.best[k]=Math.floor(score);
   if(!Array.isArray(b)||b.length!==a.length)continue;
   for(let j=0;j<a.length;j++){
     if(!Array.isArray(b[j])||b[j][0]!==a[j][0])continue;
     for(const i of b[j].slice(1,54)){
       if(!legal(f,a,j,i))break;
       a[j].push(i);
     }
   }
 }
 v.index=Math.min(23,count(v),Math.floor(val(src.index,23)));v.show=!!src.show;v.auto=src.auto===true&&count(v)>=1&&count(v)<24;v.build=val(src.build,60);
 v.boxes=Math.floor(val(src.boxes,1e14));v.carry=val(src.carry,.999999);
 v.record=Math.floor(val(src.record,1e10));v.turns=Math.floor(val(src.turns,1e10));
 v.levels=upgrades.map((e,i)=>Math.floor(val(src.levels?.[i],e[3].length)));
 return v;
}
function refresh(g){
 const v=g.s.belts,n=count(v),medals=stars(v);
 g.beltSpeed=(n*.34+medals*.125)*(1+.35*v.levels[0])/60;
 g.beltWorth=1+.045*medals+.15*v.levels[2];
 g.worth*=g.beltWorth;
}
const buildTime=i=>18+2*i;
function construct(g,dt){
 const v=g.s.belts;if(!v.auto)return;
 v.build+=dt;
 let k=count(v);
 while(k<24&&v.build>=buildTime(k)){
   v.build-=buildTime(k);
   v.paths[k]=copy(solutions[k]);v.best[k]=flows[k].target;v.record++;
   g.addFish(5+Math.floor(k/6));
   if(k%6===5||k>=18){g.s.sky.total++;g.s.sky.stars++}
   if(g.bench&&v.index===k){g.bench.history=[];g.bench.drawing=false;g.bench.warning='工头已完成这条线';g.bench.hint=[]}
   k++;g.refresh();
   if(k===24){v.build=0;v.auto=false;g.send('fullPack',{})}
 }
}
function tick(g,dt){
 if(g.s.belts.auto)construct(g,dt);
 if(!g.beltSpeed)return;
 const s=g.s,t=s.village,v=s.belts;
 v.carry+=dt*g.beltSpeed;
 if(v.carry<1)return;
 const n=Math.floor(v.carry),base=v.boxes;v.boxes+=n;v.carry-=n;
 const batches=Math.floor(v.boxes/5)-Math.floor(base/5);
 const wood=(1+v.levels[1])*n;
 t.wood=Math.min(1e9,t.wood+wood);t.earned=Math.min(1e9,t.earned+wood);
 if(batches)g.addFish(batches);
}
function improve(g,i){
 const v=g.s.belts,w=g.s.village,cost=upgrades[i]?.[3][v.levels[i]];
 if(!cost||w.wood<cost||!count(v))return false;
 w.wood-=cost;w.spent+=cost;v.levels[i]++;g.refresh();return true;
}
function select(g,k){
 const v=g.s.belts;
 if(!ready(v,k))return false;
 v.index=k;v.show=true;
 g.bench={c:0,history:[],drawing:false,warning:'',hint:[],snapshot:null,fx:0};
 return true;
}
const copy=a=>a.map(r=>r.slice());
function push(b,p){b.history.push(copy(p));if(b.history.length>48)b.history.shift()}
function apply(g){
 const v=g.s.belts,k=v.index,b=g.bench;
 const n=stats(v,k),old=stars(v),before=v.best[k];
 if(!n.full)return false;
 if(!before||before>n.total)v.best[k]=n.total;
 const plus=stars(v)-old,fish=(before?0:2+Math.floor(k/6))+plus;
 if(fish)g.addFish(fish);
 let dust=0;
 if(!before&&k%6===5||n.medal===3&&plus&&k>=18){g.s.sky.total++;g.s.sky.stars++;dust=1}
 if(!before){v.record++;v.build=0;if(count(v)===24)v.auto=false;g.refresh()}
 else if(plus)g.refresh();
 b.fx=1.7;b.receipt={...n,fish,dust,plus,first:!before};
 g.send('boxed',b.receipt);return true;
}
function begin(g,i,erase=false){
 const v=g.s.belts,k=v.index,f=flows[k],b=g.bench,a=v.paths[k];
 if(!b||!Number.isInteger(i)||i<0||i>=54)return false;
 b.warning='';b.hint=[];b.receipt=null;
 const c=a.findIndex(p=>p.includes(i));
 if(erase){
   if(c<0||i===a[c][0])return false;
   push(b,a);a[c].length=a[c].indexOf(i);b.c=c;b.drawing=false;v.turns++;return true;
 }
 if(c>=0)b.c=c;
 else if(f.map[i]?.j===0)b.c=f.map[i].c;
 b.snapshot=copy(a);b.drawing=true;
 if(c>=0){a[c].length=a[c].indexOf(i)+1;return true}
 else if(!move(g,i)){b.drawing=false;b.snapshot=null;return false}
 return true;
}
function move(g,i){
 const v=g.s.belts,k=v.index,f=flows[k],b=g.bench;
 if(!b?.drawing||!Number.isInteger(i)||i<0||i>=54)return false;
 const a=v.paths[k],c=b.c,p=a[c],last=p[p.length-1];
 if(i===last)return true;
 if(p.includes(i)){
   if(i===p[p.length-2]||i===p[0]){p.length=p.indexOf(i)+1;b.warning='';return true}
   return false;
 }
 let n=dist(i,last);
 if(n>1&&(x(i)===x(last)||y(i)===y(last))){
   const step=(i-last)/n;
   for(let j=1;j<n;j++)if(!move(g,last+step*j))return false;
 }
 if(!legal(f,a,c,i)){
   const slot=f.map[i];
   b.warning=slot&&slot.c!==c?'这里是另一种颜色的设备':slot?'先经过 '+next(f,c,p)+' 号设备':f.blocks.includes(i)?'前方有货架，要绕路':a.some(a=>a.includes(i))?'输送带不能交叉':'横向或竖向铺设';
   return false;
 }
 b.warning='';b.hint=[];p.push(i);return true;
}
function end(g){
 const b=g.bench;if(!b||!b.drawing)return;
 const v=g.s.belts,k=v.index;
 const a=v.paths[k],c=b.c;
 b.drawing=false;
 if(b.snapshot&&JSON.stringify(b.snapshot)!==JSON.stringify(a)){
   push(b,b.snapshot);v.turns++;
   if(atEnd(flows[k],c,a[c])){
     const id=a.findIndex((p,i)=>!atEnd(flows[k],i,p));b.warning='';
     if(id<0)apply(g);else{b.c=id;g.send('lineDone',{c})}
   }
 }
 b.snapshot=null;
}
function reset(g,undo=false){
 const v=g.s.belts,b=g.bench,k=v.index;
 if(!b)return;
 b.drawing=false;b.warning='';b.hint=[];b.receipt=null;
 if(undo){
   if(!b.history.length)return;
   const h=b.history.pop();
   v.paths[k]=copy(h);
 }else{push(b,v.paths[k]);v.paths[k]=blank(k)}
 b.c=Math.max(0,v.paths[k].findIndex((p,j)=>!atEnd(flows[k],j,p)));
}
function automate(g){
 const v=g.s.belts,b=g.bench,k=v.index;
 if(!b||!ready(v,k))return;
 const a=v.paths[k];
 if(stats(v,k).full&&used(a)<=flows[k].target)return;
 push(b,a);v.paths[k]=copy(solutions[k]);b.warning='';b.hint=[];b.drawing=false;
 apply(g);
}
function hint(g){
 const v=g.s.belts,k=v.index,a=v.paths[k],f=flows[k],b=g.bench;
 if(!b)return;
 const c=atEnd(f,b.c,a[b.c])?a.findIndex((r,j)=>!atEnd(f,j,r)):b.c;
 if(c<0){b.warning='全部接通，可以选下一张图纸';return}
 const answer=solutions[k][c],p=a[c];
 let q=0;while(q<p.length&&p[q]===answer[q])q++;
 b.c=c;b.hint=answer.slice(Math.max(0,q-1),q+5);
 b.warning=q<p.length?'从亮起的路线继续，回退多余的格子':'沿着闪烁路线拖动试试';
}
return {W,H,x,y,dist,roomNames,names,parts,operations,upgrades,flows,blank,defaults,count,stars,stats,ready,atEnd,legal,next,load,refresh,tick,improve,select,begin,move,end,reset,hint,automate,buildTime};
})();
if(typeof module!=='undefined')module.exports=FactoryBelts;
