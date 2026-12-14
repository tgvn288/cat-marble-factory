/* Three seven-star constellations. Nodes can be freely reallocated and all
   of their effects can be turned off without affecting purchased research. */
const FactorySky=(()=>{
'use strict';
const names=['赤狐座','鲸尾座','发条座'];
const charts=[
 [
  ['晨星','coin','每级让金币收益乘以 1.3。',1,5],
  ['满袋','star','每级让正中收集槽倍率增加 2。',1,4],
  ['星尘','gold','金珠价值倍率每级加 3。',1,5],
  ['长昼','sun','每级让右上门高倍率期延长 1 秒。',2,4],
  ['焰尾','power','狂热期间额外金币倍率每级加 1。',3,3],
  ['共鸣','bell','每响一次铃铛，当前狂热延长或提前 1 秒。',2,1],
  ['九曜','starbit','每次发射有 12% 几率送出一颗彩星珠。','4',1,'彩星珠经过的门额外 +2，收益再乘 4。']
 ],
 [
  ['迎风','speed','每级让自动和手动出珠速度增加 8%。',1,4],
  ['浪花','split','每级让上方加法门额外送 3 颗弹珠。',1,4],
  ['双潮','burst','每级让首次出珠的数量增加 1。',2,4],
  ['鲸落','shell','每级让最左与最右收集槽的倍率加 5。',1,4],
  ['引潮','diamond','每级让中央下门的倍率增加 1。',2,3],
  ['浮光','shard','过两扇门的弹珠额外获得 50% 金币。',3,1],
  ['海啸','fan','每 30 秒掀起持续 6 秒的潮汐。',4,1,'潮汐期间所有槽位倍率翻倍。']
 ],
 [
  ['精密齿轮','clock','无人加速时，每级提升 20% 出珠速度。',1,5],
  ['铃声追踪','bell','可开启自动追铃，鼠标拖动优先。',1,1],
  ['空中快递','gift','自动收礼物。每次收礼再送 1 条鱼干。',2,1],
  ['采购清单','auto','自动采购每秒额外购买 2 项。',2,3],
  ['值班主任','book','自动提交已完成委托。随时可在此关闭。',2,1],
  ['离线车间','moon','每级增加 10% 离线比例和 1 小时上限。',2,5],
  ['智能导航','pin','空闲时可自动瞄准单次出珠量最多的上门。',4,1,'金标班优先跟随日班目标和海班换门。']
 ]
].map((list,k)=>list.map(([name,icon,desc,cost,cap,extra=''],i)=>({name,icon:icon==='moon'?'clock':icon,desc,cost:Number(cost),cap,extra,
 req:[[],[0],[0],[1],[2],[1,2],[3,4,5]][i],id:k*7+i})));
const nodes=charts.flat();
const defaults=()=>({levels:Array(21).fill(0),stars:0,total:0,done:[0,0,0],prefs:[true,true,true,true],priority:0,regroup:0,tracks:0});
function load(raw,state){
 const v=defaults();
 const n=(x,max=1e6)=>Number.isFinite(x)?Math.min(max,Math.max(0,Math.floor(x))):0;
 if(!raw){
   v.stars=v.total=state.cycle*7+state.cleared;
   if(state.cycle)v.done[0]=1;
   if(state.nightSeen===5&&state.line!==1)v.done[1]=1;
   if(state.seaSeen===5&&state.line!==2)v.done[2]=1;
   if(state.cleared===6)v.done[state.line]++;
   return v;
 }
 v.prefs=v.prefs.map((p,i)=>raw.prefs?.[i]!==false);
 v.priority=n(raw.priority,3);v.total=n(raw.total);v.stars=v.total;
 v.done=v.done.map((d,i)=>Math.max(n(raw.done?.[i]),i===0&&state.cycle>0||i===state.line&&state.cleared===6||i!==state.line&&[state.seen,state.nightSeen,state.seaSeen][i]===5?1:0));v.tracks=n(raw.tracks,10000);
 nodes.forEach((e,i)=>{
   if(!unlocked(v,i))return;
   v.levels[i]=Math.min(n(raw.levels?.[i],e.cap),Math.floor(v.stars/e.cost));
   v.stars-=v.levels[i]*e.cost;
 });
 return v;
}
const have=(g,k)=>g.s.sky.levels[k];
function unlocked(v,k){
 const item=nodes[k];return !!item&&item.req.every(n=>v.levels[Math.floor(k/7)*7+n]>0);
}
function add(g,n){g.s.sky.stars+=n;g.s.sky.total+=n}
function buy(g,k){
 const v=g.s.sky,e=nodes[k];
 if(!e||!unlocked(v,k)||e.cost>v.stars||v.levels[k]>=e.cap)return false;
 v.stars-=e.cost;v.levels[k]++;
 g.refresh();g.motion();g.send('constellation',{k});return true;
}
function reset(g,tab){
 const v=g.s.sky;
 if(!charts[tab])return;
 for(const n of charts[tab]){v.stars+=n.cost*v.levels[n.id];v.levels[n.id]=0}
 g.refresh();g.motion();
}
function refresh(g){
 const s=g.s,a=s.sky.levels;
 g.worth*=1.3**a[0];g.goldMultiplier+=a[2]*3;
 g.baseCount+=a[9];
 g.sideBonus+=a[10]*5;
 g.feverFactor+=a[4];
 g.speedBase*=1+.08*a[7];g.idleFactor*=1+.20*a[14];
 g.offlineRatio=.5+a[19]*.1;g.offlineLimit=7200+3600*a[19];
}
function follow(g){
 const v=g.s.sky,k=v.levels;
 if(g.boost||g.s.isles.flight||g.s.rail.trip||g.s.hatch.active||g.s.diner.active||g.manual)return;
 const target=g.s.bellGate;
 if(k[15]&&target>=0&&v.prefs[0]){
   g.aimAt(g.gates[target].x);g.tracking=target;return;
 }
 if(k[20]&&v.prefs[3]&&g.s.lock<0){
   const s=g.s;
   const D=typeof FactoryDraft!=='undefined'?FactoryDraft:require('./draft');
   if(s.draft.grade&&s.line!==1&&D.pending(s)){
     const d=s.draft;
     let j=s.line===0?D.goldGate(s):(d.previousGate+1)%3;
     if(s.line===2&&d.grade>=4)for(let k=0;k<2&&(d.chain&(1<<j));k++)j=(j+1)%3;
     g.aimAt(g.gates[j].x);g.tracking=j;return;
   }
   const val=gate=>gate.mult?gate.num*g.baseCount:g.baseCount+gate.num;
   const a=g.gates,b=val(a[0])>=val(a[1])?a[0]:a[1],best=val(b)>=val(a[2])?b:a[2];
   g.aimAt(best.x);g.tracking=g.gates.indexOf(best);
 }
}
function motion(g){
 const a=g.s.sky.levels;
 g.gates[1].num+=3*a[8];
 g.gates[4].num+=a[11];
 if(!a[13]){g.tide=false;return}
 g.tide=g.s.stageTime%30>=24;
 if(g.tide)for(let i=0;i<9;i++)g.bins[i]*=2;
}
function bell(g){
 if(!have(g,5))return;
 if(g.s.fever>0)g.s.fever=Math.min(g.heatTime,g.s.fever+1);
 else if((g.s.charge+=.08)>=1)g.triggerHeat();
}
const strategies=['最低价','价值优先','出珠优先','金珠优先'];
const weight=[[1,1,1,1,1],[7,1,1,1,1],[1,5,4,2,1],[1,1,1,1,9]];
const bonusStars=v=>4+Math.min(4,Math.floor(v.tracks/3));
const price=v=>Math.round(18*1.6**Math.min(24,v.tracks));
function ascend(g){
 const v=g.s.sky,p=price(v);
 if(g.s.fish<p||v.tracks>=25)return false;
 g.s.fish-=p;v.tracks++;add(g,1);return true;
}
return {names,charts,nodes,defaults,load,have,add,unlocked,buy,reset,refresh,follow,motion,bell,strategies,weight,bonusStars,price,ascend};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactorySky;
