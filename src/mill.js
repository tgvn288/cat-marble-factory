// The park owns its inventory. Only a confirmed investment can spend a
// currency earned in another activity. Recipes and quotes never roll RNG.
const FactoryMill=(()=>{
'use strict';
const Q=typeof FactoryQuest!=='undefined'?FactoryQuest:require('./quest');
const O=typeof FactoryMillOrders!=='undefined'?FactoryMillOrders:require('./mill-orders');
const goods=['赤铁矿','云棉','萤砂','百炼钢','云织布','彩晶墨','精密发条','星纹卷','星核'];
const buildings=['红锈矿场','云棉农圃','萤砂水车','百炼钢炉','云织机房','彩晶墨坊','发条工厂','星纹绣坊','星核高塔'];
const recipes=[[],[],[],[[0,2]],[[1,2]],[[2,2]],[[3,2],[5,1]],[[4,2],[5,1]],[[6,1],[7,1],[5,1]]];
const base=[1.5,1.2,1.2,.42,.42,.42,.1,.1,.04];
const unit=[3,3,3,10,10,10,55,55,200];
const amounts=[0,5,20,50,100,250,500,1000,5000,10000];
const plans=[
 ['均衡开工',[5,2,3,4,0,1,6,7,8]],['装备优先',[3,4,0,1,6,7,5,2,8]],
 ['印卡优先',[5,2,4,1,7,3,0,6,8]],['精密优先',[5,2,6,7,8,3,4,0,1]]
];
const projects=[
 ['节拍器','speed','九座车间的基础效率 +10%',0,8,1],
 ['立体仓库','parcel','各仓库扩容 55%，可继续叠加',1,10,1],
 ['镀星弹珠','gold','主厂每隔数发送一颗高倍金星珠',3,4,2],
 ['护航车厢','train','补给站行车速度 +6%，新牌局邮票 +3',4,4,2],
 ['彩墨电池','post','快递每单开局装配 +1，充能提速 4%',5,5,2],
 ['破甲轴承','pulse','所有弹珠对巨像伤害 +8%',6,2,3],
 ['星灵暖巢','heart','远征过首关，每分钟产 60 星露、1 灵晶',7,2,3],
 ['黄金总装','factory','主厂金币 ×1.12，园区销售收入 +8%',8,1,5]
];
// One-off external deposits supply working capital. Each price is static
// and visible before confirmation, never taken by an auto-manager.
const deposits=[
 ['鱼干','fish',8,75,s=>s,'fish'],['厂券','factory',6000,95,s=>s.industry,'capital'],
 ['印箔','foil',3,120,s=>s.cards,'foil'],['车票','ticket',12,105,s=>s.supply,'ticket'],
 ['星铁','mine',35,75,s=>s.quest,'ore'],['碎晶','geode',80,150,s=>s.titan,'bank']
];
const sum=a=>a.reduce((r,x)=>r+x,0),zeros=n=>Array(n).fill(0),valid=(k,n=9)=>Number.isInteger(k)&&k>=0&&k<n;
const num=(n,m=1e15)=>Number.isFinite(n)?Math.max(0,Math.min(n,m)):0;
const int=(n,m)=>Math.floor(num(n,m));
function defaults(){
 return {version:1,known:false,plan:null,lv:[1,1,1,1,1,1,0,0,0],stock:[10,10,8,4,4,3,0,0,0],part:zeros(9),made:zeros(9),paused:zeros(9),
   keep:[0,0,0,1,1,1,1,1,0],crew:[0,0,1,1,1,0,0,0,0],cash:80,earned:80,seconds:0,carry:0,spill:0,crafted:0,lastGear:0,parcels:0,ink:0,
   steam:28,boost:0,auto:false,bursts:0,source:zeros(5),previous:zeros(5),prints:zeros(8),deck:[],research:zeros(projects.length),
   traded:zeros(deposits.length),orders:O.defaults(),beads:0,shines:0,dew:0,shards:0,blueprints:zeros(36)};
}
const open=(v,i)=>valid(i)&&v.lv[i]>0;
const cardSlots=v=>1+Math.floor(v.prints.filter(Boolean).length/4);
const total=v=>sum(v.lv);
const rank=v=>Math.min(30,Math.floor((total(v)-6)/10));
const crewCap=v=>3+rank(v)+v.lv.slice(6).filter(Boolean).length;
const free=v=>Math.max(0,crewCap(v)-sum(v.crew));
const capacity=(v,i)=>Math.floor((240+Math.max(0,v.lv[i]-1)**2*8)*(1+.55*v.research[1]));
const manualReserve=(v,i)=>Math.min(Math.floor(capacity(v,i)*.8),amounts[v.keep[i]]||0);
const reserve=(v,i)=>Math.max(manualReserve(v,i),v.plan?.cost[i]||0);
const bought=v=>v.research.reduce((a,b)=>a+b,0);
const next=v=>v.lv.findIndex(l=>l===0);
const chargeSources=s=>[s.stats.balls,s.quest.kills,s.cards.played,sum(s.supply.sent),s.titan.kills];
const chamber=v=>v.research[2]?Math.max(6,28-2*v.research[2]):0;
const boost=v=>1+.04*rank(v)+.025*v.prints.filter(Boolean).length+.02*v.blueprints.filter(Boolean).length;
const salary=v=>.6+.06*total(v);
function load(raw,s){
 const v=defaults();
 if(!raw||raw.version!==1){v.previous=chargeSources(s);return v}
 v.known=raw.known===true;v.auto=raw.auto===true;
 for(const k of ['seconds','spill','crafted','lastGear','parcels','ink','bursts','shines'])v[k]=int(raw[k]);
 for(const k of ['cash','earned'])v[k]=num(raw[k]);
 v.earned=Math.max(v.cash,v.earned);
 v.carry=num(raw.carry,.999999999);v.steam=num(raw.steam,100);v.boost=int(raw.boost,15);
 v.dew=num(raw.dew,1);v.shards=num(raw.shards,1);v.beads=int(raw.beads,28);
 v.lv=v.lv.map((_,i)=>Math.max(i<6?1:0,int(raw.lv?.[i],100)));
 if(!v.lv[6])v.lv[7]=0;if(!v.lv[7])v.lv[8]=0;
 v.research=v.research.map((_,i)=>int(raw.research?.[i],10));
 let budget=crewCap(v);
 for(let i=0;i<9;i++){
   const on=open(v,i);
   v.stock[i]=on?int(raw.stock?.[i],capacity(v,i)):0;
   v.part[i]=on?num(raw.part?.[i],1):0;
   v.made[i]=int(raw.made?.[i]);v.keep[i]=int(raw.keep?.[i],amounts.length-1);
   v.crew[i]=on?int(raw.crew?.[i],Math.min(6,budget)):0;budget-=v.crew[i];
   v.paused[i]=on&&raw.paused?.[i]?1:0;
 }
 v.source=v.source.map((_,i)=>num(raw.source?.[i]));
 v.previous=chargeSources(s).map((n,i)=>num(raw.previous?.[i]??n,n));
 v.blueprints=v.blueprints.map((_,i)=>int(raw.blueprints?.[i],6));
 v.prints=v.prints.map((_,i)=>int(raw.prints?.[i],3));
 v.traded=v.traded.map((_,i)=>int(raw.traded?.[i]));
 if(Array.isArray(raw.deck))v.deck=[...new Set(raw.deck.filter(i=>valid(i,8)&&v.prints[i]))].slice(0,cardSlots(v));
 s.mill=v;
 v.orders=O.load(raw.orders,s);
 if(raw.plan){
   const rebuilt=prepare(s,raw.plan.type,raw.plan.target);
   if(rebuilt&&raw.plan.step===rebuilt.step)v.plan=rebuilt;
 }
 return v;
}
function enter(s){
 const v=s.mill;
 if(!v.known){v.known=true;v.previous=chargeSources(s)}
}
function credit(v,n){
 if(!Number.isFinite(n)||n<=0)return;
 v.earned=Math.min(1e15,v.earned+n);v.cash=Math.min(1e15,v.cash+n);
}
function fail(g,reason){g.millError=reason;return false}
function okay(g,refresh=false){
 g.millError='';
 if(refresh){g.refresh();g.motion()}
 return true;
}
function refresh(g){
 const v=g.s.mill;
 g.parkBonus=boost(v)*1.12**v.research[7]*O.bonus(v.orders);
 g.worth*=g.parkBonus;
 g.millDamage=1+.08*v.research[5];
}
function fire(g,b){
 const v=g.s.mill,period=chamber(v);
 if(!period||g.warm||++v.beads<period)return;
 v.beads=0;v.shines++;b.gold=b.star=true;b.mill=true;
 b.n*=2+Math.floor(v.research[2]/4);
}
const speed=(v,i,hot=v.boost>0)=>!open(v,i)||v.paused[i]?0: 
 base[i]*(1+.16*(v.lv[i]-1))*1.18**Math.floor(v.lv[i]/10)*(1+.35*v.crew[i])*(1+.1*v.research[0])*(hot?2:1);
const missing=(v,i)=>recipes[i].find(([id,n])=>v.stock[id]<reserve(v,id)+n)?.[0]??-1;
function mode(v,i,gap=missing(v,i)){
 if(!open(v,i))return '待建';
 if(v.paused[i])return '停工';
 if(v.stock[i]>=capacity(v,i)&&gap<0)return '满仓转售';
 const id=gap;
 return id<0?'生产':'缺'+goods[id];
}
function steam(g){
 const v=g.s.mill;
 if(v.boost>0)return fail(g,'蒸汽增压正在运行');
 if(v.steam<25)return fail(g,'需要 25 点蒸汽。主厂和其他玩法都能供能');
 v.steam-=25;v.boost=15;v.bursts++;
 return okay(g);
}
function gather(s){
 const v=s.mill,now=chargeSources(s);
 for(let i=0;i<5;i++){
   const d=Math.max(0,now[i]-v.previous[i]);v.previous[i]=now[i];
   if(!d)continue;
   const n=i===0?Math.min(1.2,Math.log2(d+1)*.12):Math.min(100,d*[0,1.2,1.6,9,12][i]);
   v.source[i]+=n;v.steam=Math.min(100,v.steam+n);
 }
}
function tick(g,dt,away=false){
 const s=g.s,v=s.mill;
 if(!v.known||g.warm||!Number.isFinite(dt)||dt<=0)return;
 v.carry+=dt;
 if(v.carry<1-1e-8)return;
 const steps=Math.floor(v.carry+1e-8);
 v.carry=Math.max(0,v.carry-steps);
 const startCash=v.earned,startCount=O.total(v.orders),made=away?sum(v.made):0;
 // One catch-up batch has fixed buildings, workers and reserves. The actual
 // production and order sequence is still resolved second by second.
 const many=steps>1,basePay=salary(v),f=1+.08*v.research[7];
 const pace=many?v.lv.map((_,i)=>speed(v,i,false)):null;
 const caps=many?v.lv.map((_,i)=>capacity(v,i)):null;
 const hold=many?v.lv.map((_,i)=>reserve(v,i)):null;
 const bills=many?[null,null,null]:null;
 gather(s);
 for(let step=0;step<steps;step++){

   if(!v.boost&&v.auto&&v.steam>=25)steam(g);
   v.seconds++;
   let revenue=basePay;

   for(let i=0;i<9;i++){
     if(!v.lv[i]||v.paused[i])continue;
     const power=v.part[i]+(many?pace[i]*(v.boost>0?2:1):speed(v,i)),whole=Math.floor(power+1e-8);
     let n=whole;
     for(const [id,c] of recipes[i])n=Math.min(n,Math.floor(Math.max(0,v.stock[id]-(many?hold[id]:reserve(v,id)))/c));
     // A blocked machine can finish one current batch, never bank unlimited time.
     v.part[i]=n<whole?1:Math.max(0,power-whole);
     if(!n)continue;
     for(const [id,c] of recipes[i])v.stock[id]-=c*n;
     const excess=Math.max(0,v.stock[i]+n-(many?caps[i]:capacity(v,i)));
     v.stock[i]+=n-excess;v.made[i]+=n;v.spill+=excess;
     revenue+=(.035*n+.12*excess)*unit[i]*f;
   }
   if(v.boost>0)v.boost--;
   credit(v,revenue);
   if(v.research[6]&&s.quest.cleared&&s.quest.spirits){
     v.dew+=v.research[6];v.shards+=v.research[6]/60;
     for(const k of ['dew','shards']){
       const n=Math.floor(v[k]+1e-8);s.quest.spirits[k]+=n;v[k]=Math.max(0,v[k]-n);
     }
   }
   O.tick(g,1,credit,away,bills);
 }
 if(away)return {made:sum(v.made)-made,cash:Math.floor(v.earned-startCash),orders:O.total(v.orders)-startCount};
}
function upgradeQuote(v,i,count=1){
 const no=reason=>({can:false,reason,price:0,n:0});
 if(!valid(i))return no('请先选择一座车间');
 if(!v.lv[i]&&next(v)!==i)return no('先建造'+buildings[next(v)]);
 if(v.lv[i]>=100)return no('已经满级');
 let price=0,n=0;
 const limit=v.lv[i]?Math.max(1,int(count,100)):1;
 for(let lv=v.lv[i];lv<100&&n<limit;lv++){
   const cost=lv?Math.ceil([17,17,17,28,28,28,66,80,148][i]*1.129**(lv-1)):[180,340,850][i-6];
   if(price+cost>v.cash){
     if(!n)return {can:false,n:0,price:cost,reason:'还差 '+Math.ceil(cost-v.cash)+' 园币'};
     break;
   }
   n++;price+=cost;
 }
 return {n,can:n>0,price,reason:''};
}
function upgrade(g,i,count=1){
 const v=g.s.mill,q=upgradeQuote(v,i,count);
 if(!q.can)return fail(g,q.reason);
 v.cash-=q.price;v.lv[i]+=q.n;
 return okay(g,true);
}
function assign(g,i,delta){
 const v=g.s.mill;
 if(!open(v,i)||Math.abs(delta)!==1)return fail(g,'请先建成车间');
 if(delta>0&&free(v)<1)return fail(g,'暂无空闲猫工，先从其他车间调出一位');
 if(v.crew[i]+delta<0||v.crew[i]+delta>6)return fail(g,'每座车间最多额外安排六位猫工');
 v.crew[i]+=delta;
 return okay(g);
}
// Weighted assignments stay distinct when every station can hire one worker.
// A plan only dispatches to open, active sites. Output remains player-owned.
function distribution(v,k){
 const result=zeros(9),order=plans[k]?.[1].filter(i=>open(v,i)&&!v.paused[i])||[];
 const weights=k===0?[1,1,1,1,1,1,1,1,1]:k===1?[6,5,2,9,8,3,4,4,1]:
   k===2?[1,5,8,1,6,10,2,4,1]:[3,3,6,4,4,7,6,6,5];
 let left=crewCap(v);
 while(left>0){
   let best=-1,priority=0;
   for(const i of order){
     const w=weights[i]/(result[i]+1);
     if(result[i]<6&&w>priority){best=i;priority=w}
   }
   if(best<0)break;
   result[best]++;left--;
 }
 return result;
}
function arrange(g,k){
 const v=g.s.mill;
 if(!valid(k,plans.length))return fail(g,'请选择排班方案');
 const target=distribution(v,k);
 if(!sum(target))return fail(g,'所有车间已停工，先恢复一座再排班');
 v.crew=target;
 return okay(g);
}
function adjust(g,i,key,d=1){
 const v=g.s.mill;
 if(!open(v,i))return fail(g,'请先建造车间');
 if(key==='pause')v.paused[i]^=1;
 else if(key==='reserve')v.keep[i]=Math.max(0,Math.min(amounts.length-1,v.keep[i]+Math.sign(d)));
 else return false;
 return okay(g);
}
function quote(v,cost,reason=''){
 if(!reason)for(let i=0;i<9;i++){
   if(!cost[i])continue;
   if(!open(v,i)){reason='先建造'+buildings[i];break}
   if(cost[i]>v.stock[i]){reason=goods[i]+' 还差 '+(cost[i]-v.stock[i]);break}
 }
 return {cost,can:!reason,reason};
}
function pay(v,cost){for(let i=0;i<9;i++)v.stock[i]-=cost[i]}
// Repeating a known blueprint makes one guaranteed trait possible. This
// choice belongs to the pinned recipe and never uses expedition rerolls.
function tailor(s,z,recipe){
 const v=s.mill,known=v.blueprints[z.set*6+z.slot]>0;
 const mod=recipe?.mod??-1;
 const custom=valid(mod,Q.mods.length),bad=mod!==-1&&!custom;
 const stamp=custom&&z.grade>=2&&z.level>=10?(z.grade>=3&&z.level>=18?2:1):0;
 const why=bad?'词条无效':custom&&!known?'先完成这张图纸，再指定词条':'';
 return {known,mod,stamp,custom,why};
}
function gearQuote(s,recipe){
 const z=Q.manufactureInfo(s.quest,recipe),cost=zeros(9);
 if(!valid(z.grade,6)||!valid(z.slot,6)||!valid(z.set,6))return {...z,cost};
 const r=z.grade,l=Math.max(0,int(z.level,60)-1),heavy=[0,2,5].includes(z.slot);
 const n=[2,5,12,24,50,90][r]+Math.ceil(l*(1+r*.2));
 cost[3]=heavy?n:Math.ceil(n*.6);cost[4]=heavy?Math.ceil(n*.6):n;
 if(r===1)cost[5]=2+Math.floor(l/2);
 if(r>=2){cost[6]=[0,0,2,5,12,26][r]+Math.floor(l/5);cost[7]=Math.ceil(cost[6]*(heavy?.6:1))}
 if(r>=4)cost[8]=(r===4?3:9)+Math.floor(l/10);
 const art=tailor(s,z,recipe);
 if(art.custom){
   cost[7]+=3+r*2+art.stamp*5;
   if(art.stamp)cost[6]+=art.stamp*6;
 }
 return {...z,...art,...quote(s.mill,cost,z.reason||art.why)};
}
function forge(g,recipe){
 const s=g.s,v=s.mill,z=gearQuote(s,recipe);
 if(!z.can){fail(g,z.reason);return 0}
 const id=Q.manufacture(g,recipe,z.custom?{mod:z.mod,stamp:z.stamp}:null);
 if(!id){fail(g,g.qError||'背包已满');return 0}
 pay(v,z.cost);v.lastGear=id;v.crafted++;
 const j=recipe.set*6+recipe.slot;
 v.blueprints[j]=Math.max(v.blueprints[j],1+recipe.grade);
 if(v.plan?.type==='forge'&&(v.plan.target.mod??-1)===z.mod&&['set','slot','grade','level'].every(k=>v.plan.target[k]===recipe[k]))v.plan=null;
 Q.item(s.quest,id).lock=true;
 okay(g,true);
 return id;
}
function delivery(g,n,boss=false){
 const v=g.s.mill;
 if(!v.known||!n)return;
 const qty=Math.min(15,n+(boss?3:0)),fit=Math.min(qty,capacity(v,5)-v.stock[5]);
 v.stock[5]+=fit;v.ink+=fit;v.parcels++;
 const cash=qty*4+(qty-fit)*2;
 credit(v,cash);
 g.s.cards.run.cargo={ink:fit,cash};
}
const printNeed=i=>3+i*2;
function blocker(s,job=s.mill.plan){
 if(job?.type==='press'&&job.step===2){
   const missing=printNeed(job.target)-s.cards.studies[7];
   if(missing>0)return '再送达装配牌 ×'+missing;
 }
 if(job?.type==='forge'&&s.quest.items.length>=Q.capacity)return '远征背包已满';
 return '';
}
function printQuote(s,i){
 const v=s.mill,cost=zeros(9);
 if(!valid(i,8))return quote(v,cost,'请选择卡牌');
 const k=v.prints[i];
 if(k>=3)return quote(v,cost,'已完成烫金');
 if(k===2){
   cost[5]=36+6*i;cost[7]=10+2*i;cost[8]=3+i;
   const need=printNeed(i),diff=need-s.cards.studies[7];
   const requirement=diff>0?'装配牌还需打出 '+diff+' 张并成功送达':'';
   return {...quote(v,cost,requirement),requirement,need};
 }
 cost[5]=[2,5,7,8,10,14,18,22][i]*(1+2*k);
 cost[4]=[1,3,4,6,8,9,11,14][i]*(1+k);
 if(k||i>=4)cost[i===7&&k?8:i>=5?7:6]=1+i+3*k;
 return quote(v,cost);
}
function print(g,i){
 const v=g.s.mill,q=printQuote(g.s,i);
 if(!q.can)return fail(g,q.reason);
 if(v.plan?.type==='press'&&v.plan.target===i)v.plan=null;
 pay(v,q.cost);v.prints[i]++;g.s.cards.seen[56+i]=true;
 return okay(g,true);
}
function equipCard(g,i){
 const v=g.s.mill;
 if(!valid(i,8)||!v.prints[i])return fail(g,'先用彩晶墨印出这张牌');
 if(v.deck.includes(i))v.deck.splice(v.deck.indexOf(i),1);
 else if(v.deck.length>=cardSlots(v))return fail(g,'请先卸下一张。印出 4 种和 8 种可扩充卡槽');
 else v.deck.push(i);
 return okay(g);
}
function researchQuote(v,i){
 const cost=zeros(9),d=projects[i];
 if(!valid(i,projects.length)||!d)return quote(v,cost,'未选择研究');
 const k=v.research[i];
 if(k>=10)return quote(v,cost,'已满级');
 cost[d[3]]=Math.ceil(d[4]*(1+.7*k+.18*k*k));
 const cash=Math.ceil(75*d[5]*1.75**k);
 const q=quote(v,cost);
 if(q.can&&cash>v.cash){q.can=false;q.reason='还差 '+Math.ceil(cash-v.cash)+' 园币'}
 return {...q,cash};
}
function research(g,i){
 const v=g.s.mill,q=researchQuote(v,i);
 if(!q.can)return fail(g,q.reason);
 if(v.plan?.type==='lab'&&v.plan.target===i)v.plan=null;
 pay(v,q.cost);v.cash-=q.cash;v.research[i]++;
 return okay(g,true);
}
// A pinned recipe reserves one copy, not a stream of future orders.
// The cost and display name are always derived from validated game data.
function prepare(s,type,target){
 const v=s.mill;
 if(type==='forge'&&target&&typeof target==='object'){
   const {set,slot,grade,level}=target,recipe={set,slot,grade,level};
   if(!Number.isInteger(level))return null;
   if(target.mod!=null&&target.mod!==-1)recipe.mod=target.mod;
   const q=gearQuote(s,recipe);
   if(q.why||!valid(set,6)||!valid(slot,6)||!valid(grade,6)||grade>q.maxGrade||!valid(level-1,q.maxLevel))return null;
   return {type,target:recipe,step:0,name:Q.ranks[grade]+' '+q.name+' Lv.'+level+(q.custom?' '+Q.mods[q.mod].name:''),cost:q.cost,cash:0};
 }
 if(type==='press'&&valid(target,8)&&v.prints[target]<3){
   const step=v.prints[target],C=typeof FactoryCards!=='undefined'?FactoryCards:require('./cards');
   return {type,target,step,name:['印制','强化','烫金'][step]+' · '+C.pool[56+target].name,cost:printQuote(s,target).cost,cash:0};
 }
 if(type==='lab'&&valid(target,projects.length)&&v.research[target]<10){
   const step=v.research[target],q=researchQuote(v,target);
   return {type,target,step,name:projects[target][0]+' Lv.'+(step+1),cost:q.cost,cash:q.cash};
 }
 return null;
}
function track(g,type,target){
 const v=g.s.mill;
 if(type===null){v.plan=null;return okay(g)}
 const q=prepare(g.s,type,target);
 if(!q)return fail(g,'这份配方已完成，或尚未满足远征条件');
 v.plan=q;
 return okay(g);
}
const remaining=(v,plan=v.plan)=>plan?plan.cost.map((n,i)=>Math.max(0,n-v.stock[i])):zeros(9);
const ready=(v,plan=v.plan)=>!!plan&&v.cash>=plan.cash&&plan.cost.every((n,i)=>n<=v.stock[i]);
// Average production over the coming ten seconds at today's staffing.
// Simulate stocks and shared inputs without random rewards or side effects.
function forecast(v,seconds=10){
 const t=Math.max(1,Math.min(60,int(seconds,60))),stock=v.stock.slice(),part=v.part.slice();
 const rate=zeros(9),drain=zeros(9),need=zeros(9),gap=Array(9).fill(-1),stash=goods.map((_,i)=>reserve(v,i));
 const before=stock.slice();
 for(let tick=0;tick<t;tick++){
   for(let i=0;i<9;i++){
     if(v.paused[i]||!v.lv[i])continue;
     const power=part[i]+speed(v,i,tick<v.boost),whole=Math.floor(power+1e-8);
     let n=whole;
     for(const [j,c] of recipes[i]){
       const supply=Math.floor(Math.max(0,stock[j]-stash[j])/c);
       if(supply<n)gap[i]=j;
       n=Math.min(n,supply);
       need[j]+=c*speed(v,i,tick<v.boost);
     }
     part[i]=n<whole?1:Math.max(0,power-whole);
     for(const [j,c] of recipes[i]){stock[j]-=c*n;drain[j]+=c*n}
     stock[i]=Math.min(capacity(v,i),stock[i]+n);
     rate[i]+=n;
   }
 }
 return rate.map((r,i)=>({gap:gap[i],rate:r/t,drain:drain[i]/t,need:need[i]/t,net:(stock[i]-before[i])/t,stock:stock[i]}));
}
function exchangeQuote(s,i,n=1){
 const r=deposits[i];
 if(!valid(i,deposits.length)||![1,10,100].includes(n))return {can:false,reason:'请先选择入资方式'};
 const need=r[2]*n,held=r[4](s)[r[5]],cash=r[3]*n;
 if(s.mill.cash+cash>1e15)return {need,held,cash,can:false,reason:'园币仓库已满'};
 return {need,held,cash,can:held>=need,reason:held<need?r[0]+'不足':''};
}
function exchange(g,i,n=1){
 const s=g.s,v=s.mill,q=exchangeQuote(s,i,n);
 if(!q.can)return fail(g,q.reason);
 const r=deposits[i];
 r[4](s)[r[5]]-=q.need;v.traded[i]+=n;credit(v,q.cash);
 return okay(g);
}
return {goods,buildings,recipes,base,unit,plans,projects,deposits,amounts,defaults,load,open,next,cardSlots,total,rank,crewCap,free,capacity,reserve,manualReserve,prepare,track,ready,blocker,remaining,forecast,distribution,bought,chamber,boost,salary,enter,credit,refresh,fire,speed,missing,mode,steam,tick,upgradeQuote,upgrade,assign,arrange,adjust,gearQuote,forge,delivery,printQuote,print,equipCard,researchQuote,research,exchangeQuote,exchange};
})();
if(typeof module!=='undefined')module.exports=FactoryMill;
