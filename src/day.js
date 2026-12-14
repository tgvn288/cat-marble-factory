/* Six workshop tricks. Each mechanic is driven by the physical marbles
   on this board. Timed challenges keep their own targets and take priority. */
const FactoryDay=(()=>{
'use strict';
const skills=[
 ['晴空接力','sun','依次让弹珠穿过中、右、左三扇上门。','点亮三枚太阳，4 秒内三个下门倍率都加 2。','三扇下门 +2',4],
 ['双叶花园','leaf','让弹珠分别落入左边和右边的三个槽。','两边花盆长满后，5 秒内每次发射数量翻倍。','出珠数量翻倍',5],
 ['顺风货船','carticon','转向有小船的一侧，把外沿两个槽装满。','小船驶向对岸，沿途三格升至 18 倍，持续 7 秒。','追逐 18 倍槽',7],
 ['霓虹头奖','disc','让弹珠落入移动的 12 倍槽，点亮三盏灯。','头奖亮起后，5 秒内下排门全部升至至少 12 倍。','下排门至少 ×12',5],
 ['环月轨道','orbit','投向绕月飞行的卫星，让它捕获 6 颗珠。','放出一阵流星，穿过月环的弹珠变成 4 倍金珠。','月环变四倍金珠',6],
 ['双炉交响','power','交替命中左右上门。中门可以延续节奏。','按顺序命中 6 次，熔炉升温，6 秒内金珠再赚 3 倍。','金珠收益 ×3',6]
];
const defaults=()=>({count:[0,0,0,0,0,0],left:[0,0,0,0,0,0],relay:0,seed:[0,0],side:0,load:0,disco:0,orbit:0,forge:0,wait:0,serial:0,lit:0});
function load(raw){
 const v=defaults();if(!raw)return v;
 const n=(x,m)=>Number.isFinite(x)?Math.min(m,Math.max(0,x)):0;
 for(let i=0;i<6;i++){v.count[i]=Math.floor(n(raw.count?.[i],1e12));v.left[i]=n(raw.left?.[i],skills[i][5])}
 for(let i=0;i<2;i++)v.seed[i]=n(raw.seed?.[i],1);
 for(const [k,m] of Object.entries({relay:2,side:1,load:1,disco:2,orbit:5,forge:5,wait:5,serial:15,lit:1})){
    v[k]=['load','wait','lit'].includes(k)?n(raw[k],m):Math.floor(n(raw[k],m));
 }
 return v;
}
const normal=s=>s.line===0&&!s.diner.active&&!s.rail.trip&&!s.hatch.active&&!s.isles.flight&&(!s.tour.trip||s.tour.trip.sleep)&&!(s.cards.run?.phase==='play'&&!s.cards.run.sleep);
const nextGate=v=>[1,2,0][v.relay];
const current=t=>[0,2,4,6,8,6,4,2][Math.floor(t/3)%8];
const boat=v=>v.side?0:8;
function fire(g,b){
 const s=g.s;
 if(s.stage===1&&s.daylight.left[1])b.n*=2;
}
function start(g){
 const s=g.s,v=s.daylight,k=s.stage;
 if(v.left[k])return;
 v.count[k]++;v.left[k]=skills[k][5];
 if(k===4)v.serial=12;
 g.send('dayBonus',{k,first:v.count[k]===1});
}
function gate(g,hit){
 const s=g.s,k=s.stage,v=s.daylight;
 if(k!==0&&k!==5||v.left[k]||!normal(s))return;
 const i=g.gates.indexOf(hit);
 if(!k&&i===nextGate(v)){
   v.relay++;g.send('dayStep',{x:hit.x,y:169,n:v.relay,kind:k});
   if(v.relay>=3){v.relay=0;start(g)}
 }else if(k===5){
   if(i===1&&v.forge)v.wait=4.5;
   if(i!==(v.forge%2)*2)return;
   v.wait=4.5;v.forge++;g.send('dayStep',{x:hit.x,y:169,n:v.forge,kind:k});
   if(v.forge>=6){v.wait=0;v.forge=0;start(g)}
 }
}
function update(g,dt){
 const s=g.s,v=s.daylight,k=s.stage;
 if(!normal(s))return;
 const old=v.left[k];v.left[k]=Math.max(0,old-dt);
 if(k===2&&old&&!v.left[k])v.side=1-v.side;
 if(k===3)v.lit=Math.max(0,v.lit-dt);
 if(k===5&&v.wait>0&&(v.wait=Math.max(0,v.wait-dt))===0)v.forge=0;
 if(k===4&&v.serial&&v.serial>Math.ceil(v.left[k]*2)){
   const j=v.serial--,x=g.gates[j%3].x;
   g.balls.push({x:x+(g.random()-.5)*21,y:108,dx:(g.random()-.5)*29,dy:86,n:g.baseCount*3,gold:true,mark:false,row:0,age:0,extra:2,moon:true});
 }
}
function motion(g){
 const s=g.s,v=s.daylight,k=s.stage,n=v.left[k];
 if(!normal(s))return;
 if(k===0&&n)for(let i=3;i<=5;i++){g.gates[i].num+=2;g.gates[i].kind=3}
 if(k===2){
   g.shipAt=n?Math.round((1-n/7)*8):0;
   if(v.side===0)g.shipAt=8-g.shipAt;
   for(let i=0;i<9;i++)g.bins[i]=!n||Math.abs(i-g.shipAt)>1?g.baseBins[i]:Math.max(g.baseBins[i],18+((i===0||i===8)?g.sideBonus:0));
 }
 if(k===3&&n)for(let i=3;i<=5;i++){g.gates[i].num=Math.max(g.gates[i].num,12);g.gates[i].kind=3}
 if(k===4){
   const angle=s.stageTime*1.28;
   g.moonX=270+145*Math.cos(angle);g.moonY=207+23*Math.sin(angle);
 }
}
function move(g,b){
 if(b.moon||b.y<151||b.y>268||!normal(g.s))return;
 const v=g.s.daylight;
 if((b.x-g.moonX)**2+(b.y-g.moonY)**2<29**2){
   b.moon=true;
   if(v.left[4]){b.n*=4;b.gold=true}
   else if(!g.warm){
     v.orbit++;
     if(v.orbit>=6){v.orbit=0;start(g)}
   }
 }
}
function land(g,b,i){
 const s=g.s,k=s.stage,v=s.daylight;
 if(!normal(s)||v.left[k])return;
 if(k===1&&(i<3||i>5)){
   const q=Number(i>=6);
   v.seed[q]=Math.min(1,v.seed[q]+b.n/(12*g.baseCount*g.speedBase));
   if(v.seed[0]>=1&&v.seed[1]>=1){v.seed=[0,0];start(g)}
 }else if(k===2&&Math.abs(i-boat(v))<2){
   v.load=Math.min(1,v.load+b.n/(15*g.baseCount*g.speedBase));
   if(v.load>=1){v.load=0;start(g)}
 }else if(k===3&&i===current(s.stageTime)&&!v.lit){
   v.lit=.85;v.disco++;g.send('dayStep',{x:62+52*i,y:350,n:v.disco,kind:k});
   if(v.disco>=3){v.disco=0;start(g)}
 }
}
return {skills,defaults,load,normal,nextGate,current,boat,fire,gate,update,motion,move,land};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryDay;
