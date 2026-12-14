const FactorySupply=(()=>{
'use strict';
// Route columns: destination, seal threshold, crates, preferred freight (-1 = mixed),
// seconds, freight scrip, primary prize, postcard, dispatcher.
const routes=[
 ['晨风小站',0,1,0,25,3,{pay:4,fish:2},'热牛奶还冒着泡，第一车弹珠已经滚进站了。',0],
 ['松果营地',0,1,1,28,4,{coin:60,ore:5},'在松针底下垫一张毯子，星铁就不会叮当响。',1],
 ['白鸽邮巷',0,1,2,34,5,{foil:1,fish:1},'小邮差送来一沓寄给「会开火车的小猫」的信。',3],
 ['灯笼市集',4,1,0,36,6,{pay:9,fish:4},'晚市最抢手的货物，是能照亮小巷的金珠。',7],
 ['琥珀温泉',9,1,1,43,7,{food:10,crystal:2},'山脚下煮好了温泉鱼饼。泡过脚，明天再走吧。',4],
 ['白帆印坊',16,2,2,55,10,{foil:2,sky:1},'风干的蓝墨水里，有一点点海盐的味道。',14],
 ['红砖风炉',27,2,0,58,11,{pay:16,sky:2},'猫师傅把炉火看了整夜，新齿轮终于转起来了。',2],
 ['蓝晶矿谷',42,2,1,65,12,{ore:18,crystal:3,gem:1},'矿谷里会回声。喊一句到站，整座山都会回答。',8],
 ['星灯剧场',61,2,2,72,14,{foil:3,fish:8},'今晚的票根能折成一只会发光的小猫。',11],
 ['樱雪河口',86,2,-1,68,15,{badge:3,food:15,sky:2},'雪落在水里，像樱花提前开了一季。',13],
 ['暮云天桥',120,3,-1,82,19,{gem:2,coin:280,foil:2},'从天桥往下看，鱼形的云在山间游来游去。',16],
 ['极光终港',165,3,-1,95,24,{crystal:6,sky:3,foil:4,pay:25},'海风把汽笛声吹回了家。留盏灯，等你下一趟。',17]
];
// Each active activity can fill the entire train. Preferred crates only grant a bonus.
const goods=['弹珠箱','露营箱','信件箱'],icons=['split','crown','post'],units=[1200,10,7],marks=[1,6,20,50,100];
const names={pay:'秒产',fish:'鱼干',coin:'冒险币',ore:'星铁',food:'鱼饼',crystal:'焰晶',badge:'星章',foil:'印箔',sky:'星砂',gem:'宝石',ticket:'车票'};
const upgrades=[
 ['轻轨轮组','speed','行程速度每级增加 10%',8,5,1.52],
 ['猫爪货仓','parcel','每种箱子的仓位 +20',6,4,1.65],
 ['打包小队','factory','自动装箱速度每级 +30%',10,7,1.56],
 ['满载礼盒','gift','到站物资数量每级 +10%',10,10,1.63],
 ['鸣笛汽缸','bell','每次鸣笛多赶 2 秒路程',6,6,1.68],
 ['金色车票','ticket','每次到站多领 1 张车票',5,14,2],
 ['快递车厢','post','每局快递的初始邮票 +4',6,18,1.86],
 ['星铁铆钉','mine','每趟多带回 2 星铁和 1 鱼饼',8,13,1.72]
];
const clamp=(x,m=1e12)=>Number.isFinite(x)?Math.max(0,Math.min(x,m)):0;
const int=(x,m)=>Math.floor(clamp(x,m)),sum=a=>a.reduce((u,k)=>u+k,0);
const zeros=n=>Array(n).fill(0);
const defaults=()=>({version:1,known:false,route:0,pinned:false,auto:1,extra:0,ticket:0,earned:0,up:zeros(upgrades.length),
 stock:[4,4,4],meter:[0,0,0],last:[0,0,0],sent:zeros(routes.length),trip:null,cd:0,whistles:0,
 seed:41310,history:[],ledger:{},carry:{}});
const capacity=v=>20+v.up[1]*20, pace=v=>(1+.3*v.up[2])/105, speed=(v,s=null)=>(1+v.up[0]*.10)*(1+.06*(s?.mill?.research?.[3]||0));
const whistleTime=v=>7+v.up[4]*2;
const total=v=>sum(v.sent),level=n=>n>=100?5:n>=50?4:n>=20?3:n>=6?2:n>=1?1:0,seals=v=>sum(v.sent.map(level));
const bonus=v=>1+.04*seals(v),unlocked=v=>{const n=total(v);return routes.reduce((a,r)=>a+(r[1]<=n),0)};
const count=s=>[s.stats.balls,s.quest.kills,s.cards.played];
const cost=(v,i)=>{const u=upgrades[i];return u&&v.up[i]<u[3]?Math.round(u[4]*Math.pow(u[5],v.up[i])):0};
function load(src,s){
 const v=defaults();
 if(!src||src.version!==1){
   // Welcome returning players with crates, never auto-start a new feature on old saves.
   v.last=count(s);v.last.forEach((n,i)=>v.stock[i]+=Math.min(8,Math.floor(n/units[i])));
   return v;
 }
 v.known=src.known===true;v.pinned=src.pinned===true;v.auto=int(src.auto,3);v.extra=int(src.extra,3);v.cd=clamp(src.cd,32);v.whistles=int(src.whistles);v.seed=int(src.seed,2147483646)||v.seed;
 v.up=v.up.map((_,i)=>int(src.up?.[i],upgrades[i][3]));
 v.sent=v.sent.map((_,i)=>int(src.sent?.[i],1e9));v.route=int(src.route,unlocked(v)-1);
 v.ticket=int(src.ticket);v.earned=Math.max(v.ticket,int(src.earned));
 v.stock=v.stock.map((n,i)=>int(src.stock?.[i]??n,capacity(v)));
 v.meter=v.meter.map((_,i)=>clamp(src.meter?.[i],.9999999));
 v.last=count(s).map((n,i)=>clamp(src.last?.[i]??n,n));
 const a=src.trip;
 if(a&&Number.isInteger(a.k)&&a.k>=0&&a.k<unlocked(v)&&Array.isArray(a.used)){
   const loads=1+Math.min(Math.max(0,int(a.loads,4)-1),maxExtra(v,a.k));
   const used=goods.map((_,i)=>int(a.used[i],3*loads)),duration=length(v,a.k,loads);
   if(sum(used)===routes[a.k][2]*loads)v.trip={k:a.k,used,loads,left:clamp(a.left,duration),duration};
 }
 function pack(p,dec=false){
   const e={};for(const k of Object.keys(names))if(p?.[k]>0)e[k]=dec?clamp(p[k],.99999999):int(p[k],1e60);
   return e;
 }
 v.ledger=pack(src.ledger);v.carry=pack(src.carry,true);
 if(Array.isArray(src.history))for(const a of src.history.slice(0,6)){
   if(a&&Number.isInteger(a.k)&&routes[a.k])v.history.push({k:a.k,box:pack(a.box),match:a.match===true,seal:int(a.seal,marks.length),loads:Math.max(1,int(a.loads,4)),id:int(a.id),color:int(a.color,5),rank:int(a.rank,7)});
 }
 return v;
}
function refresh(g){g.freightBonus=bonus(g.s.supply);g.worth*=g.freightBonus}
const maxExtra=(v,k)=>Math.max(0,level(v.sent[k])-2);
const loadsFor=(k,used)=>used?Math.max(1,Math.floor(sum(used)/routes[k][2])):1;
const length=(v,k,loads)=>total(v)?Math.ceil(routes[k][4]*(1+.2*(loads-1))):7;
function plan(v,k=v.route){
 const r=routes[k],have=sum(v.stock);
 if(!r||r[1]>total(v)||have<r[2])return null;
 const loads=Math.min(1+Math.min(v.extra,maxExtra(v,k)),Math.floor(have/r[2]));
 const used=[0,0,0];
 for(let n=0;n<r[2]*loads;n++){
   let best=-1,bestScore=0;
   for(let j=0;j<3;j++){
     const avail=v.stock[j]-used[j];
     if(!avail)continue;
     const score=avail+(r[3]===j||r[3]===-1&&used[j]<loads?1000:0);
     if(score>bestScore){best=j;bestScore=score}
   }
   used[best]++;
 }
 return used;
}
const matches=(k,used)=>!!used&&(routes[k][3]===-1?
   Math.max(...used)<=loadsFor(k,used):used[routes[k][3]]===sum(used));
// Automatic dispatch prioritises the next reachable stamp, then preference
// matches. An explicit destination chosen during the ride gets one turn.
function dispatch(v){
 let next=v.route,best=Infinity;
 const n=unlocked(v);
 for(let i=1;i<=n;i++){
   const k=(v.route+i)%n,used=plan(v,k);
   if(!used)continue;
   const goal=marks[level(v.sent[k])],score=(goal?goal-v.sent[k]:1000)+Number(!matches(k,used))*.5;
   if(score<best){best=score;next=k}
 }
 return next;
}
function start(v,automatic=false){
 if(v.trip||!(v.stock[0]||v.stock[1]||v.stock[2]))return false;
 const k=automatic&&v.auto===3&&!v.pinned?dispatch(v):v.route,used=plan(v,k);

 if(!used)return false;
 const loads=loadsFor(k,used),duration=length(v,k,loads);
 v.stock.forEach((_,i)=>v.stock[i]-=used[i]);
 v.pinned=false;v.route=k;v.trip={k,used,loads,left:duration,duration};v.known=true;
 return true;
}
function prize(v,k,used,stage){
 const r=routes[k],match=matches(k,used),loads=loadsFor(k,used),f=(1+v.up[3]*.1)*(match?1.25:1)*loads;
 const district=Math.min(360,stage),late=1+Math.max(0,stage-360)/180;
 const out={ticket:(r[5]+v.up[5]+(match?2:0))*loads};
 for(const [key,n] of Object.entries(r[6])){
   const scale=key==='coin'?(1+district*.16+.003*district**2)*late:
     ['ore','food','crystal','badge'].includes(key)?(1+district*(key==='ore'?.06:.018))*late:1;
   out[key]=n*f*scale;
 }
 if(v.up[7]){
   out.ore=(out.ore||0)+v.up[7]*2*loads;
   out.food=(out.food||0)+v.up[7]*loads;
 }
 return out;
}
function quote(v,k,used,stage,afterCurrent=false){
 const out=prize(v,k,used,stage),trips=v.sent[k]+Number(afterCurrent&&v.trip?.k===k);
 const lv=level(trips+1);
 if(lv>level(trips))out.ticket+=4*lv;
 for(const id in out)out[id]=Math.floor((v.carry[id]||0)+out[id]+1e-7);
 return out;
}
function credit(s,box,color,rank){
 for(const [k,n] of Object.entries(box)){
   if(k==='ticket'||!n)continue;
   if(k==='fish'){s.fish=Math.min(1e8,s.fish+n);s.fishEarned=Math.min(1e8,s.fishEarned+n)}
   else if(k==='foil'){s.cards.foil=Math.min(1e12,s.cards.foil+n);s.cards.earned=Math.min(1e12,s.cards.earned+n)}
   else if(k==='sky'){s.sky.stars+=n;s.sky.total+=n}
   else if(k==='gem')s.quest.gems[color][rank]=Math.min(1e12,s.quest.gems[color][rank]+n);
   else if(k!=='pay')s.quest[k]=Math.min(1e60,s.quest[k]+n);
 }
}
function arrive(g,report){
 const s=g.s,v=s.supply,{k,used,loads}=v.trip,fare=prize(v,k,used,s.quest.cleared),match=matches(k,used);
 const past=level(v.sent[k]);v.sent[k]++;const now=level(v.sent[k]),seal=now>past?now:0;
 if(seal){fare.ticket+=seal*4;report.seals++}
 const box={};
 for(const [id,n] of Object.entries(fare)){
   const gross=(v.carry[id]||0)+n;
   box[id]=Math.floor(gross+1e-7);v.carry[id]=Math.max(0,gross-box[id]);
   v.ledger[id]=(v.ledger[id]||0)+box[id];
   report[id]=(report[id]||0)+box[id];
 }
 v.seed=v.seed*16807%2147483647;
 const color=v.seed%6,rank=Math.min(4,Math.floor(s.quest.cleared/45));
 credit(s,box,color,rank);v.ticket+=box.ticket;v.earned+=box.ticket;
 v.history.unshift({id:total(v),k,box,match,seal,color,rank,loads});v.history.length=Math.min(6,v.history.length);
 v.trip=null;report.count++;
 if(!v.pinned&&v.auto===2&&v.route===k)v.route=(k+1)%unlocked(v);

 if(v.auto)start(v,true);
}
function flush(g,report,away=false){
 if(report.seals){g.refresh();g.motion()}
 if(report.pay)g.earn(report.pay*g.passiveRate());
 if(report.count&&!away)g.send('freight',report);
}
function whistle(g){
 const v=g.s.supply;if(!v.trip||v.cd>0)return false;
 const report={count:0,seals:0};
 v.whistles++;v.cd=32;v.trip.left-=whistleTime(v);
 if(v.trip.left<=0){arrive(g,report);flush(g,report)}
 return true;
}
function buy(g,i){
 const v=g.s.supply,n=cost(v,i);
 if(!Number.isInteger(i)||!n||v.ticket<n)return false;
 v.ticket-=n;v.up[i]++;return true;
}
function stock(v,i,d){
 const p=v.meter[i]+d,w=Math.floor(p+1e-9);
 v.stock[i]=Math.min(capacity(v),v.stock[i]+w);v.meter[i]=Math.max(0,p-w);
}
function collect(s){
 const v=s.supply,current=count(s);
 current.forEach((n,i)=>{
   if(n>v.last[i])stock(v,i,(n-v.last[i])/units[i]);
   v.last[i]=n;
 });
}
function tick(g,dt,away=false){
 const s=g.s,v=s.supply;
 if(!(dt>0&&Number.isFinite(dt)))return;
 // Never run during machine prefill. Batch the high-frequency board counters.
 g.freightClock=(g.freightClock||0)+dt;
 if(g.freightClock>=.25||away){collect(s);g.freightClock=0}
 const rate=pace(v),factor=speed(v,s);
 let rest=Math.min(dt,86400),report;
 v.cd=Math.max(0,v.cd-rest);
 while(rest>1e-8){
   if(!v.trip&&v.auto&&total(v))start(v,true);
   let pass=rest;
   if(v.trip)pass=Math.min(pass,v.trip.left/factor);
   else if(v.auto&&total(v))pass=Math.min(pass,(1-Math.max(...v.meter))/rate);
   for(let i=0;i<3;i++)stock(v,i,rate*pass);
   rest-=pass;
   if(v.trip){
     v.trip.left-=pass*factor;
     if(v.trip.left<=1e-7)arrive(g,report??={count:0,seals:0});
   }else if(v.auto&&total(v))start(v,true);
 }
 if(report)flush(g,report,away);
 return report;
}
return {maxExtra,loadsFor,dispatch,length,routes,goods,icons,units,marks,names,upgrades,defaults,capacity,pace,speed,whistleTime,total,level,seals,bonus,unlocked,cost,load,refresh,plan,matches,start,prize,quote,whistle,buy,collect,tick};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactorySupply;
