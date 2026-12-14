/* Clockwork workshop. One piece of tier n represents 2^(n-1) ducks.
   A completed pair of towers is launched into the night sky for renown. */
const FactoryToys=(()=>{
'use strict';
const names=['小黄鸭','蒸汽火车','飞鱼艇','铁皮小喵','热气球','风帆号','旋转木马','登月火箭','玻璃花园','袖珍星系','飞翼时钟','许愿塔'];
const skills=[
 {name:'三线齐发',icon:'burst',unlock:1,color:'#7bd5ff',time:8,desc:'每次出珠，同时向三扇上门各发一组弹珠。',tip:'所有上门同时出珠'},
 {name:'黄金引力',icon:'gold',unlock:3,color:'#ffdd62',time:10,desc:'全场变金，弹珠被吸向倍率最高的收集槽。',tip:'全部金珠，吸向高倍槽'},
 {name:'棱镜风暴',icon:'diamond',unlock:6,color:'#ff99ec',time:8,desc:'上下的加法门和乘法门数字全部翻倍。',tip:'所有门数值翻倍'},
 {name:'时光回响',icon:'clock',unlock:9,color:'#85f6c2',time:9,desc:'弹珠首次落袋后，从对面的下门再落一次。',tip:'二次落袋，再过一次门'}
];
const bench=[{level:1,price:12},{level:3,price:46},{level:5,price:176},{level:7,price:665},{level:9,price:2450}];
const defaults=()=>({slots:[0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0],best:1,joins:0,charge:100,skill:0,left:0,
   used:0,wishes:0,opened:false,auto:false,bought:0,orders:0,pulse:0});
const pad=i=>i===5||i===6||i===9||i===10;
const capacity=v=>v.best>=10?300:v.best>=6?200:100;
function load(t){
 const v=defaults();if(!t||!Array.isArray(t.slots)||t.slots.length!==16)return v;
 const n=(v,max=1e9)=>Number.isFinite(v)?Math.min(Math.max(0,v),max):0;
 v.slots=t.slots.map(a=>Math.floor(n(a,12)));
 for(const k of ['joins','used','wishes','bought','orders'])v[k]=Math.floor(n(t[k]));
 v.opened=t.opened===true;v.best=Math.max(1,...v.slots,Math.floor(n(t.best,12)));
 v.auto=t.auto===true&&v.best>=8;
 v.charge=n(t.charge,capacity(v));v.skill=Math.floor(n(t.skill,3));
 if(skills[v.skill].unlock>v.best)v.skill=0;
 v.left=n(t.left,skills[v.skill].time);
 return v;
}
function plant(v,i){
 const lv=v.slots[i];if(!lv)return 0;
 return .20*Math.pow(1.7,lv-1)*(pad(i)?2:1);
}
function refresh(g){
 const v=g.s.toys;
 const sum=v.slots.reduce((n,lv,i)=>n+plant(v,i),0);
 g.gears=1.15+Math.sqrt(sum)*.97;
 g.toyBonus=1+(v.best-1)*.06+v.wishes*.25;
 g.worth*=g.toyBonus;g.capacity=capacity(v);
}
function charge(g,n){
 const v=g.s.toys;
 v.charge=Math.min(g.capacity,v.charge+n);
}
const offers=v=>bench.filter(b=>b.level===1||v.best>b.level);
function purchase(g,j,count=1){
 const v=g.s.toys,t=g.s.village,stock=offers(v)[j];
 if(!stock)return 0;
 let n=0,free=v.slots.indexOf(0),last=-1;
 while(free>=0&&n<count&&t.wood>=stock.price){
   v.slots[free]=stock.level;last=free;
   t.wood-=stock.price;t.spent+=stock.price;v.bought++;n++;
   free=v.slots.indexOf(0);
 }
 if(n){g.refresh();g.send('toyBuy',{count:n,last})}
 return n;
}
function move(g,a,b){
 const v=g.s.toys;
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>=16||b<0||b>=16||a===b||!v.slots[a])return false;
 const first=v.slots[a],next=v.slots[b];
 if(first!==next){
   v.slots[a]=next;v.slots[b]=first;g.refresh();g.send('toyMove',{a,b});return true;
 }
 v.slots[a]=0;v.joins++;
 if(first===12){
   v.slots[b]=0;v.wishes++;g.addFish(80);charge(g,300);
   g.refresh();g.motion();g.send('wish',{total:v.wishes});return true;
 }
 const high=v.best<first+1;
 v.slots[b]=first+1;v.best=Math.max(v.best,first+1);
 g.refresh();g.motion();charge(g,high?100:3+first);
 if(high)g.addFish(1+Math.floor(first/3));
 g.send('merge',{b,high,level:first+1});return true;
}
function pair(v){
 let at={};
 // Prefer to keep the combined result in a powered socket.
 for(let i=0;i<16;i++){
   const n=v.slots[i];if(!n)continue;
   if(at[n]!==undefined)return pad(i)?[at[n],i]:[i,at[n]];
   at[n]=i;
 }
 return null;
}
function choose(g,i){
 const v=g.s.toys;
 if(v.left>0||!skills[i]||v.best<skills[i].unlock)return false;
 v.skill=i;return true;
}
function use(g){
 const v=g.s.toys;
 if(v.left>0||v.charge<100||g.warm)return false;
 v.charge-=100;v.left=skills[v.skill].time;v.used++;
 if(v.skill===1)for(const b of g.balls)b.gold=true;
 g.motion();g.send('powerOn',{k:v.skill});return true;
}
function tick(g,dt){
 const v=g.s.toys;
 if(v.left>0)v.left=Math.max(0,v.left-dt);
 else{
   charge(g,g.gears*dt);
   if(v.auto&&v.charge>=100)use(g);
 }
}
function extra(g,first=g.balls[g.balls.length-1]){
 const v=g.s.toys;
 if(v.left<=0)return;
 if(v.skill===0){
   // The aimed ball is already on the board. Centre the volley on each
   // physical opening even when the player is moving between gates.

   const here=g.nearestGate(first.x);
   first.x=g.gates[here].x+(first.x-g.s.aim);
   for(let j=0;j<3;j++){
     if(j!==here)g.balls.push({...first,x:g.gates[j].x+(g.random()-.5)*7,dx:(g.random()-.5)*18});
   }
 }else if(v.skill===1)first.gold=true;
}
function motion(g){
 const v=g.s.toys;
 if(v.left<=0)return;
 if(v.skill===2)for(const gate of g.gates){gate.num*=2;gate.kind=3}
 if(v.skill===1){
   let best=0;
   for(let x=1;x<9;x++)if(g.bins[x]>g.bins[best])best=x;
   g.magnet=62+best*52;
 }
}
function echo(g,b,i){
 const v=g.s.toys;
 if(v.left<=0||v.skill!==3||b.echo)return;
 const door=g.gates[i<=2?5:i<=5?4:3];
 // Coalesce excess echoes in the same launch lane when the cabinet is full.
 if(g.balls.length>=750){
   const slot=g.balls.find(p=>p.echo&&p.goldRoute===b.goldRoute&&p.prism===b.prism&&p.gold===b.gold&&p.mark===b.mark&&p.traits===b.traits&&p.spark===b.spark&&p.struck===b.struck&&p.star===b.star&&p.bonus===b.bonus&&p.devices===b.devices&&p.doors===(b.doors?1:0)&&p.row===1&&Math.abs(p.x-door.x)<22&&p.extra===b.extra);
   if(slot){slot.n+=b.n;return}
 }
 g.balls.push({...b,x:door.x+(g.random()-.5)*18,y:220,dx:0,dy:104,age:0,row:1,echo:true,doors:b.doors?1:0});
}
return {defaults,names,skills,bench,pad,capacity,plant,load,refresh,charge,offers,purchase,move,pair,choose,use,tick,extra,motion,echo};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryToys;
