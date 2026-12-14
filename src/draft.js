// A run on the main table has seven choices. Optional drafting never
// stops automatic travel. Gold routes earn more slots for the next shift.
const FactoryDraft=(()=>{
'use strict';
const suits=['连发','镀金','狂热','丰收'];
const inks=['#75eaff','#ffe480','#ff9a9d','#a5fc92'];
const powers=[
 ['双生纸鹤','burst','每发多出 2 颗，过门照常分裂。',0],
 ['左岸风车','fan','左上乘法门倍率 +3。',5],
 ['三色棱光','diamond','三个下门的倍率各加 2。',2],
 ['瀑布列车','train','每 8 发额外向两侧出珠。',3],
 ['流星投递','post','每第 5 发变成星珠，入袋 ×4。',17],
 ['飞快发条','speed','手动、自动出珠速度都加快 25%。',25],
 ['琥珀糖','gold','金珠概率提高 12 个百分点。',8],
 ['深海金库','treasure','金珠价值倍率 +8。',11],
 ['橘子浮标','citrus','正中槽倍率 +8，中央下门倍率 +2。',42],
 ['星光礼盒','gift','飞行礼物自动领取，额外送 2 鱼干。',34],
 ['灯塔守望','beacon','金珠穿过两道门后，金币再 ×2。',15],
 ['镀金加法','coin','中间加法门 +16，经过就变成金珠。',9],
 ['发热邮包','parcel','每次落袋提供的热量翻倍。',4],
 ['午后长假','clock','狂热期间金币收益倍率 +2。',29],
 ['蒸汽节拍','power','狂热期间出珠速度再 ×1.45。',26],
 ['熔炉之心','sun','狂热开始时立刻出现 3 秒金珠雨。',38],
 ['阳光门牌','bell','右上高倍率提前 4 秒，峰值倍率 +6。',33],
 ['滚烫果酱','candy','狂热时额外多发 5 颗。',46],
 ['果园账本','book','所有弹珠收益 ×1.55，包括离线。',40],
 ['金色林地','leaf','自动与离线出珠速度提高 45%。',47],
 ['糖果转盘','egg','最左和最右收集槽倍率 +12。',37],
 ['绿洲工坊','bowl','分厂每秒赚取的厂券翻倍。',41],
 ['贴花星星','star','撞过特殊弹簧的弹珠再赚 90%。',23],
 ['群岛邮戳','island','每次车间达标时再拿 4 鱼干与 1 星砂。',55]
];
const pairs=['两张时每次出珠量再 +3','两张时每颗金珠再赚 60%','两张时狂热持续时间再 +4 秒','两张时所有金币额外 +40%'];
const triples=['三张时所有下门再 +2','三张时所有星珠也变成金珠','三张时狂热期间全槽位翻倍','三张时每种已选牌色再送 15% 金币'];
const fours=['每 4 发一组双倍连发和星珠','镀金加成再加 6，金珠过双门再 ×2','狂热时每 3 发一组虹光珠','同一轮集满 4 色，自动出珠 ×2'];
const sixes=['每发均为星珠，三扇上门各 +3','每发均为金珠，金珠价值再 ×2','狂热倍率再 +4，落袋充能翻倍','每个收集槽再 +8，厂券收入 ×3'];
const routes=[
 ['逐光日班','sun','瞄准金标上门','下门每 3 阶 +1'],
 ['鎏金夜班','gold','金珠或星珠过上门','每阶金珠倍率 +1'],
 ['接力海班','shell','轮换上门，避免重复','每阶自动收入 +6%']
];
const grades=12;
const defaults=()=>({stack:[],held:0,choices:[],redealt:0,offers:0,seed:0,auto:false,focus:0,passed:-1,inherited:false,found:Array(24).fill(false),first:false,startBalls:0,record:0,shots:0,
 medals:[0,0,0],grade:0,charge:0,chain:0,previousGate:-1,carry:0,heirs:[]});
const total=v=>v.medals[0]+v.medals[1]+v.medals[2];
const slots=v=>1+Number(total(v)>=1)+Number(total(v)>=6);
const rerolls=v=>1+Number(total(v)>=3)+Number(total(v)>=15);
const next=(v,line)=>Math.min(grades,v.medals[line]+1);
const target=grade=>grade?Math.ceil(2.5**grade):1;
const goal=(stage,grade)=>grade?Math.floor(((50+10*stage)*grade+Math.floor(15*grade**1.6))*(1+.19*Math.max(0,grade-3)**2)):0;
const required=s=>goal(s.stage,s.draft.grade);
const pending=s=>s.draft.grade>0&&s.stage===s.cleared&&s.draft.charge<required(s);
const boost=v=>1+.1*total(v)+.25*Math.min(...v.medals);
const goldGate=s=>s.line===0?(s.stage+Math.floor(s.stageTime/(s.draft.grade>=7?4:6)))%3:-1;
const favored=(s,i)=>s.line===0?goldGate(s)===i:s.line===2&&i!==s.draft.previousGate;
const stars=grade=>grade?3+grade:0;
const rhythm=['连续命中金标门 5 次','连续 5 组金珠或星珠过门','集齐左中右三扇上门'];
const countChain=s=>s.line===2?Number(!!(s.draft.chain&1))+Number(!!(s.draft.chain&2))+Number(!!(s.draft.chain&4)):s.draft.chain;
const extraGoal=s=>s.line===2?3:5;
const extraPoints=grade=>grade>=12?30:grade>=8?20:grade>=4?10:0;
function chain(v,line,hit,i){
 if(v.grade<4)return 0;
 v.chain=line===2?v.chain|(1<<i):hit?v.chain+1:0;
 if(v.chain<(line===2?7:5))return 0;
 v.chain=0;
 return extraPoints(v.grade);
}
function start(v,grade){
 v.grade=grade;v.charge=v.chain=0;v.previousGate=-1;
}
function gate(g,b,i){
 const s=g.s,v=s.draft;
 if(!pending(s)||s.isles.flight||s.titan.on||s.rail.trip||s.diner.active||s.hatch.active||s.cards.run?.phase==='play'&&!s.cards.run.sleep||s.tour.trip&&!s.tour.trip.sleep)return;
 const hit=s.line===1?b.gold||b.star:favored(s,i);
 v.previousGate=i;
 if(hit)b.goldRoute=2;
 const bonus=chain(v,s.line,hit,i);
 if(bonus)b.goldRoute=4;
 const amount=(hit?5:1)+bonus;
 v.charge=Math.min(required(s),v.charge+amount);
 if(v.charge===required(s))g.send('goldReady',{stage:s.stage});
}
function finish(s){
 const v=s.draft,grade=v.grade;
 v.charge=v.chain=0;v.previousGate=-1;
 if(s.cleared!==6||!grade)return 0;
 v.grade=0;
 if(v.medals[s.line]>=grade)return 0;
 v.medals[s.line]=grade;
 return grade;
}
function cancel(g){
 const s=g.s;
 if(!s.draft.grade||s.cleared===6)return false;
 start(s.draft,0);g.earn(0);return true;
}
function progress(v){
 const n=total(v);
 return n<1?'下一枚金标解锁第 2 个传承位':n<3?'3 枚金标后每组可重抽 2 次':n<6?'6 枚金标解锁第 3 个传承位':n<15?'15 枚金标后每组可重抽 3 次':n<36?'三班同阶，每阶另加 25% 金币':'三班金标已集齐';
}
function inheritance(v){
 const selected=v.heirs.filter(i=>v.stack.includes(i));
 for(let i=v.stack.length-1;i>=0&&selected.length<slots(v);i--)if(!selected.includes(v.stack[i]))selected.push(v.stack[i]);
 return selected.slice(0,slots(v));
}
const have=(s,i)=>s.draft.stack.includes(i);
const valid=i=>Number.isInteger(i)&&i>=0&&i<powers.length;
const suit=i=>Math.floor(i/6);
const count=(v,i)=>v.stack.reduce((n,j)=>n+Number(suit(j)===i),0);
function draw(s){
 const v=s.draft;
 if(!v.held||v.choices.length)return;
 let pick=v.seed||s.seed||733;
 function next(l){pick^=pick<<13;pick^=pick>>>17;pick^=pick<<5;pick=pick>>>0||833;return l[Math.floor(l.length*pick/4294967296)]}
 let ids=powers.map((_,k)=>k).filter(k=>!v.stack.includes(k));
 if(v.previous?.length&&ids.length>=6)ids=ids.filter(k=>!v.previous.includes(k));
 for(let j=0;j<3;j++){
   const pool=j===0&&v.focus?ids.filter(k=>suit(k)===v.focus-1):j===1?ids.filter(k=>count(v,suit(k))>0):ids;
   const p=next(pool.length?pool:ids);v.choices.push(p);ids.splice(ids.indexOf(p),1);
 }
 v.seed=pick;delete v.previous;
}
function load(raw,s){
 const v=defaults();s.draft=v;
 const num=(x,m)=>Number.isFinite(x)?Math.max(0,Math.min(m,Math.floor(x))):0;
 if(raw){
   v.auto=raw.auto===true;v.focus=num(raw.focus,4);
   v.shots=num(raw.shots,120);v.inherited=raw.inherited===true;v.record=num(raw.record,1e7);
   v.medals=v.medals.map((_,i)=>num(raw.medals?.[i],grades));
   const grade=num(raw.grade,grades);
   if(grade&&s.cycle>0&&s.cleared<6&&v.medals[s.line]<grades&&grade===next(v,s.line)){
     v.grade=grade;v.charge=num(raw.charge,goal(s.cleared,grade));
     if(grade>=4)v.chain=num(raw.chain,s.line===2?6:4);
     v.previousGate=[0,1,2].includes(raw.previousGate)?raw.previousGate:-1;
   }
   v.passed=valid(raw.passed)?raw.passed:-1;
   v.stack=Array.isArray(raw.stack)?[...new Set(raw.stack.filter(valid))].slice(0,7+slots(v)):[];
   v.carry=Math.min(v.stack.length,num(raw.carry??Number(v.inherited),slots(v)));
   v.inherited=v.carry>0;
   if(!v.stack.includes(v.passed))v.passed=-1;
   v.heirs=Array.isArray(raw.heirs)?[...new Set(raw.heirs.filter(i=>v.stack.includes(i)))].slice(0,slots(v)):v.passed>=0?[v.passed]:[];
   v.passed=v.heirs[0]??-1;
   v.found=v.found.map((_,j)=>raw.found?.[j]===true||v.stack.includes(j));
   v.first=raw.first===true;
   v.startBalls=num(raw.startBalls,s.stats.balls);
   v.redealt=num(raw.redealt,rerolls(v));v.seed=num(raw.seed,4294967295);
   if(Array.isArray(raw.choices)){
     const a=[...new Set(raw.choices.filter(i=>valid(i)&&!v.stack.includes(i)))];
     if(a.length===3)v.choices=a;
   }
 }
 if(!raw)v.first=s.stats.balls>=350;
 v.offers=s.cleared+Number(v.first);
 v.held=Math.max(0,v.offers-v.stack.length+v.carry);
 if(!v.held)v.choices=[];else draw(s);
 return v;
}
function choose(g,j,auto=false){
 const v=g.s.draft,i=v.choices[j];
 if(!v.held||!valid(i)||v.stack.includes(i))return false;
 v.stack.push(i);v.found[i]=true;v.record++;v.held--;v.choices=[];v.redealt=0;
 draw(g.s);g.refresh();g.motion();
 g.send('draftCard',{i,auto});return true;
}
function delegate(g){
 const v=g.s.draft;
 while(v.auto&&v.held&&v.choices.length){
   const x=v.choices.map(i=>(suit(i)+1===v.focus?9:0)+([0,1,2,3,4,5,6][count(v,suit(i))]||0)*1.2+(!v.found[i]?.6:0));
   if(!choose(g,x.indexOf(Math.max(...x)),true))break;
 }
}
function offer(g,first=false){
 const s=g.s,v=s.draft;
 if(first){if(v.first||s.stats.balls-v.startBalls<350)return;v.first=true}
 const n=s.cleared+Number(v.first);if(n<=v.offers)return;
 v.held+=n-v.offers;v.offers=n;draw(s);
 if(v.auto)delegate(g);else g.send('draftReady',{first});
}
function redraw(g){
 const v=g.s.draft;
 if(!v.held||v.redealt>=rerolls(v))return false;
 v.previous=v.choices;v.choices=[];v.redealt++;draw(g.s);return true;
}
function pass(g,i){
 const v=g.s.draft;
 if(!v.stack.includes(i))return false;
 if(v.heirs.includes(i))v.heirs.splice(v.heirs.indexOf(i),1);
 else{
   if(v.heirs.length>=slots(v))v.heirs.shift();
   v.heirs.push(i);
 }
 v.passed=v.heirs[0]??-1;return true;
}
function restart(s){
 const v=s.draft;
 v.stack=inheritance(v);
 v.carry=v.stack.length;v.inherited=!!v.carry;v.heirs=v.stack.slice();v.passed=v.stack[0]??-1;
 v.first=false;v.startBalls=s.stats.balls;v.held=0;v.redealt=0;v.offers=0;v.choices=[];v.shots=0;
}
function refresh(g){
 const s=g.s,v=s.draft,k=g.match=[0,1,2,3].map(i=>count(v,i));
 const set=g.edicts=powers.map((_,i)=>have(s,i));
 g.worth*=boost(v);
 g.goldMultiplier+=v.medals[1];
 g.idleFactor*=1+v.medals[2]*.06;
 if(set[0])g.baseCount+=2;if(k[0]>=2)g.baseCount+=3;
 if(set[5])g.speedBase*=1.25;
 if(set[6])g.luck=Math.min(1,g.luck+.12);
 if(set[7])g.goldMultiplier+=8;
 if(set[13])g.feverFactor+=2;
 if(set[18])g.worth*=1.55;
 if(set[19])g.idleFactor*=1.45;
 if(set[20])g.sideBonus+=12;
 if(set[21])g.branchRate*=2;
 if(k[3]>=2)g.worth*=1.4;
 if(k[3]>=3)g.worth*=1+.15*k.filter(Boolean).length;
 if(k[1]>=4)g.goldMultiplier+=6;
 if(k[1]>=6){g.luck=1;g.goldMultiplier*=2}
 if(k[2]>=6){g.feverFactor+=4;g.heatDivisor*=.5}
 if(k[3]>=4&&k.every(Boolean))g.idleFactor*=2;
 if(k[3]>=6)g.branchRate*=3;
}
function motion(g){
 const m=g.gates,a=g.edicts;
 if(a[1])m[0].num+=3;
 if(a[8])m[4].num+=2;
 if(a[11])m[1].num+=16;
 if(a[16]&&g.s.stageTime%18>=g.hotStart)m[2].num+=6;
 for(let j=3;j<6;j++)m[j].num+=(a[2]?2:0)+(g.match[0]>=3?2:0)+Math.floor(g.s.draft.medals[0]/3);
 if(g.match[0]>=6)for(let j=0;j<3;j++)m[j].num+=3;
 if(g.match[2]>=3&&g.s.fever)for(let i=0;i<9;i++)g.bins[i]*=2;
}
function fire(g,b){
 if(g.warm)return;
 const s=g.s,v=s.draft,d=g.edicts;
 v.shots=v.shots%120+1;
 if(d[4]&&v.shots%5===0)b.star=true;
 if(g.match[0]>=4&&v.shots%4===0){b.n*=2;b.star=true}
 if(g.match[0]>=6)b.star=true;
 if(g.match[2]>=4&&s.fever&&v.shots%3===0)b.prism=true;
 if(g.match[1]>=3&&b.star)b.gold=true;
 if(d[17]&&s.fever)b.n+=5;
}
function split(g,b){
 if(g.warm||!g.edicts[3]||g.s.draft.shots%8||g.s.toys.left>0&&g.s.toys.skill===0)return;
 const here=g.nearestGate(b.x);
 for(let j=0;j<3;j++)if(j!==here)g.balls.push({...b,dispatch:false,x:g.gates[j].x,dx:(g.random()-.5)*8});
}
function pay(g,b){
 return (b.goldRoute||1)*(g.match[1]>=4&&b.doors>=2&&b.gold?2:1)*(g.edicts[10]&&b.doors>=2&&b.gold?2:1)*(b.gold&&g.match[1]>=2?1.6:1)*(b.mark&&g.edicts[22]?1.9:1);
}
return {suits,inks,powers,pairs,triples,fours,sixes,defaults,load,offer,suit,count,have,draw,choose,delegate,redraw,pass,restart,refresh,motion,fire,split,pay,
 routes,grades,next,target,goal,required,pending,boost,total,slots,rerolls,inheritance,progress,stars,start,gate,finish,cancel,favored,goldGate,rhythm,countChain,extraGoal,extraPoints};
})();
if(typeof module!=='undefined')module.exports=FactoryDraft;
