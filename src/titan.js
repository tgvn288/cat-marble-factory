/* 巨像讨伐. The cabinet remains the sole producer of marbles.
   Every landing contributes to a short volley; no enemy, card or upgrade
   mutates a marble, changes payout, or consumes the cabinet's RNG. */
const FactoryTitan=(()=>{
'use strict';
const regions=[
 ['齿轮林场','木轮迎风转，穿过花圃就是熔炉。','#ffc36c'],
 ['浮灯海岸','破浪出港，飞上琥珀色的云。','#72e5ed'],
 ['极光冰原','雪山后面，雷电在追着蒸汽跑。','#baafff'],
 ['天穹星港','踏过银河，敲响云端的钟。','#ffa7d2']
].map(([name,desc,color])=>({name,desc,color}));
const bosses=[
 ['发条河狸','积木堤坝','收拢木头，恢复 24% 护甲。','破甲时无法修补，追着亮门拆掉木堤。'],
 ['花园蜗牛','藤蔓缠绕','伸出藤蔓，3 秒内普通珠的伤害降低 36%。','星珠、金珠与彩珠照常造成伤害。'],
 ['熔炉公牛','炽热冲顶','冲顶打断连击，并加速下一次弱点换位。','出招前连中弱点 5 次，保住连击。'],
 ['深海灯鱼','熄灯潜游','潜入暗流 3 秒，只有亮门、星珠维持全额伤害。','跟随弱点门，或让流星带路。'],
 ['飞翼小象','旋风踏步','召来逆风，4 秒内未经过两道门的弹珠伤害减半。','锁定上门，给下门多一些机会。'],
 ['琥珀蜂后','蜜蜡封层','结成蜡壳，4 秒内非金珠破甲效率降低 55%。','金珠或铃响时照常破甲，趁狂热猛攻。'],
 ['雪地猛犸','冰川跺脚','降下霜雪，4 秒内连击不再增加。','狂热或响铃可以立即驱散霜雪。'],
 ['蒸汽巨龟','蒸汽回缩','缩回龟壳，缩短当前破甲 1.6 秒，否则修复 35% 护甲。','响铃后蒸汽散去，趁这时多打几下。'],
 ['磁暴飞龙','磁场偏转','立刻切换弱点，4 秒内两侧落袋伤害降低 40%。','中央三槽在磁暴中能多造成 50% 伤害。'],
 ['夜幕孔雀','镜羽开屏','展开镜羽，4 秒内未触发弹簧的普通珠伤害降低 45%。','带有弹簧标记的弹珠会穿透镜羽。'],
 ['星云鲸王','星云引潮','引潮 4 秒，普通落袋伤害降低 40%，特殊珠伤害提高 60%。','有星、金、彩三种珠光都能借力。'],
 ['天穹钟塔','十二时刻','每次钟响依次补甲、减连击、遮蔽暗门。','每敲响一次工厂铜铃，都能压住一次钟声。']
].map(([name,move,desc,tip],id)=>({id,name,region:Math.floor(id/3),move,desc,tip}));
const families=['破甲','追光','星火','回响'];
const colors=['#ffb45e','#73e8ff','#f393e0','#aef18d'];
const resonance=['破甲效率再提高 40%','弱点伤害再提高 35%','所有特殊珠再增伤 40%','每次铃响增加 20 连击'];
// Starting in round two, a charged core can be shattered at half health.
// Qualifying hits count from the opening volley, including split marbles.
// Failing the short window costs only the optional bonus.
const coreNames=['双门齿轮','灯塔航线','极光棱镜','星港钟摆'];
const coreTips=['穿过两门，或在破甲中落袋','命中弱点门','金、星、彩珠，或狂热时落袋','暴击、铃响或 30 连击时落袋'];
const coreShort=['双门或破甲','命中弱点','特殊珠或狂热','暴击、铃响或30连击'];
const coreTiers=[1,2,4,7,10];
const coreRank=q=>coreTiers.filter(n=>q.cycle>=n).length;
const maxMarks=bosses.length*coreTiers.length;
const markTotal=v=>sum(v.marks);
const nick=(v,k)=>v.marks[k]||0;
const coreGoal=q=>q.cycle?4+2*coreRank(q)+2*(q.id%3):0;
const windowTime=6;
function newCore(q){
 return {count:0,phase:q.cycle?'build':'off',left:0,goal:coreGoal(q),rank:coreRank(q)};
}
function coreInfo(v,q){
 const lv=coreRank(q),got=nick(v,q.id),name=coreNames[q.region],rule=coreTips[q.region];
 return {lv,got,name,rule,need:coreGoal(q),extra:Math.max(0,lv-got),next:(coreTiers[got]??-1)+1};
}
function coreHit(g,a,weak,doubled,special,crit){
 const m=a.coreState;
 if(!m||m.count>=m.goal||m.phase!=='build'&&m.phase!=='hold')return;
 const lit=a.region===0?doubled||a.broken>0:
   a.region===1?weak:a.region===2?special||g.s.fever>0:crit||a.bell>0||a.combo>=30;
 if(lit)m.count++;
}
function coreWindow(g){
 const v=g.s.titan,a=v.run,m=a.coreState;
 if(m.phase==='build'){m.phase='hold';m.left=windowTime}
 if(m.phase!=='hold')return;
 if(m.count>=m.goal){
   m.phase='open';m.left=0;
   if(a.armor>0)expose(g);
   a.broken=breakTime(a)+1.5;
   note(a,coreNames[a.region]+' 破碎，击破时另得 25% 碎晶和 '+m.rank+' 巨核');
   gameEvent(g,'break','核心击破 · 额外掉落',{id:a.id});
 }else if(!m.left){
   m.phase='miss';
   note(a,'核心消退，本次击破仍可拿基础奖励');
   gameEvent(g,'move','核心消退',{id:a.id});
 }
}
function readCore(a,r){
 const m=a.coreState=newCore(a);
 if(!a.cycle)return;
 m.count=int(r?.count,m.goal);
 if(r?.phase==='open'&&m.count===m.goal&&a.rage)m.phase='open';
 else if(a.rage&&r?.phase==='hold'&&a.hp>0){m.phase='hold';m.left=real(r.left,windowTime)}
 else if(a.rage||!a.hp)m.phase='miss';
}
const deep=['破甲多持续 1.2 秒','每次换门奖励 15 连击','特殊珠破甲再加 60%','连击中断时保留一半'];
const peak=['破甲时追加 4% 最大生命伤害','追光轮次延后出招 0.06 秒','每 4 轮特殊珠伤害翻倍','50 连击后每 8 轮伤害翻倍'];
function echo(f,n){return n<3?resonance[f]:n<5?deep[f]:peak[f]}
const breakTime=a=>3.2+.8*a.cards[1]+(tally(a,0)>=5?1.2:0);
const cards=[
 ['铁爪','破甲效率 +30%','破甲时追加 5% 最大生命伤害'],
 ['热铆钉','破甲时间 +0.8 秒','破甲时敌招推迟 2 秒'],
 ['空壳','破甲期间伤害 +25%','额外的 40% 伤害穿甲'],
 ['滚木','穿过两门时伤害 +25%','双门珠的破甲效率翻倍'],
 ['石缝','有甲时本体伤害 +15%','首次开战削去一半护甲'],
 ['追光镜','弱点伤害 +25%','弱点命中必定暴击'],
 ['长明灯','弱点停留 +0.7 秒','全体弹珠视为亮门命中'],
 ['合流','中央三槽伤害 +24%','中央三槽必定暴击'],
 ['走线图','两侧六槽伤害 +20%','两侧六槽破甲效率翻倍'],
 ['星芒','弱点命中追加 1 连击','每次弱点换位多 12 连击'],
 ['金尾','金珠伤害 +40%','普通珠也获一半金珠加成'],
 ['晚星','星珠伤害 +45%','星珠附加双倍破甲'],
 ['虹桥','彩珠与弹簧珠伤害 +35%','所有特殊珠必定暴击'],
 ['热浪','狂热期间伤害 +35%','常驻一半狂热伤害加成'],
 ['花火','暴击率 +10%','暴击额外造成一倍伤害'],
 ['铜铃','铃响增伤持续 +1.5 秒','开战自动获得一次铃响'],
 ['合拍','每层连击收益 +25%','无视一次打断连击'],
 ['回声','每 5 轮追加一次 35% 伤害','改为每 3 轮触发一次'],
 ['尾奏','半血后伤害 +25%','目标剩余 6% 生命时直接击破'],
 ['长途票','每战限时延长 6 秒','开战就有 40 连击']
].map(([name,desc,plus],i)=>({id:i,name,fam:Math.floor(i/5),desc,plus}));
const nodes=[
 ['锤纹','落袋伤害每级乘以 1.07',100,'每击',7],
 ['磨齿','每级破甲效率 +12%',60,'破甲',12],
 ['裂隙','每级破甲期间增伤 8%',45,'破甲增伤',8],
 ['瞄准','每级弱点增伤 8%',80,'弱点增伤',8],
 ['折光','每级弱点破甲效率 +10%',60,'弱点破甲',10],
 ['领航','每级双门珠增伤 9%',45,'双门增伤',9],
 ['熔芯','每级特殊珠增伤 8%',80,'特殊增伤',8],
 ['星雨','每级暴击率 +1%',50,'暴击率',1],
 ['彩焰','每级狂热时增伤 12%',45,'狂热增伤',12],
 ['节拍','每级连击收益 +5%',80,'连击增幅',5],
 ['余音','每级铃响时增伤 10%',60,'铃响增伤',10],
 ['钟鸣','每级暴击伤害 +10%',45,'暴击伤害',10]
].map(([name,desc,max,label,rate],i)=>({id:i,name,fam:Math.floor(i/3),desc,max,label,rate,need:[0,3,5][i%3]}));

const ceiling=1e65,lastStage=999999;
const index=(n,size)=>Number.isInteger(n)&&n>=0&&n<size;
const bounded=(n,max=ceiling,min=0)=>Math.max(min,Math.min(max,n));
const real=(n,max=ceiling,base=0)=>Number.isFinite(n)?bounded(n,max):base;
const int=(n,max=ceiling,base=0)=>Math.floor(real(n,max,base));
const range=(n,f=()=>0)=>Array.from({length:n},(_,i)=>f(i));
const recent=(data,n)=>Array.isArray(data)?data.slice(0,n).filter(s=>typeof s==='string').map(s=>s.slice(0,100)):[];
const sum=list=>list.reduce((a,b)=>a+b,0);
const live=a=>a&&(a.phase==='fight'||a.phase==='pick'||a.phase==='loss');
const gameEvent=(g,type,text,extra={})=>g.send?.('titan',{type,text,...extra});
function rng(v){
 let x=v.seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;
 v.seed=x>>>0||0x893bc21;
 return v.seed/4294967296;
}
const choose=(v,list)=>list[Math.floor(rng(v)*list.length)];
function fail(g,why){g.titanError=why;return false}
function okay(g){g.titanError='';return true}
function note(a,s){a.notes.unshift(s);if(a.notes.length>5)a.notes.pop()}
function record(v,s){v.log.unshift(s);if(v.log.length>16)v.log.pop()}
function defaults(){
 return {version:1,on:false,stage:0,cleared:0,kills:0,best:0,bank:0,core:0,levels:nodes.map(()=>0),
   book:bosses.map(()=>0),marks:bosses.map(()=>0),focus:-1,smart:false,loop:false,farm:false,follow:false,seed:0x8d9a13a2,run:null,log:[],
   runs:0,hits:0,weakHits:0,breaks:0,crits:0,total:0,earned:0,cores:0,topCombo:0,found:cards.map(()=>false)};
}
const label=n=>(Math.floor(n/12)+1)+'轮·'+(Math.floor(n/3)%4+1)+'-'+(n%3+1);
const tally=(a,k)=>{const i=k*5,p=a.cards;return p[i]+p[i+1]+p[i+2]+p[i+3]+p[i+4]};
const bonus=v=>1+.04*Math.min(12,v.cleared)+.06*Math.floor(v.cleared/12)+.005*sum(v.levels)+.01*markTotal(v);
const power=v=>1.07**v.levels[0]*(1+.08*Math.floor(v.cleared/3));
function refresh(g){
 const v=g.s.titan;
 g.titanBoost=v?bonus(v):1;
 g.worth*=g.titanBoost;
}
function preview(v,n=v.stage){
 const stage=int(n,lastStage),id=stage%12,region=Math.floor(id/3),cycle=Math.floor(stage/12),first=stage===v.cleared;
 const scale=1.255**id*2.75**Math.min(10,cycle)*(1+Math.max(0,cycle-10)/5)**3;
 const maxHp=Math.round(970*scale*(id%3===2?1.20:1));
 const maxArmor=Math.round(maxHp*(.21+.025*(id%3)));
 const limit=45+(id%3===2?10:0);
 const bank=Math.floor((34+stage*9+stage*stage*.24)*(id%3===2?1.5:1)*(first?1.6:1));
 const core=(id%3===2?2:1)+Math.floor(cycle/2)+(first?1:0);
 return {stage,id,region,cycle,name:bosses[id].name,maxHp,maxArmor,limit,bank,core,label:label(stage)};
}
function nodeEffect(v,i,n=0){
 const d=nodes[i];if(!d)return '';
 const lv=Math.min(d.max,v.levels[i]+int(n,d.max));
 return i===0?'伤害 ×'+Number((1.07**lv).toFixed(2)):d.label+' +'+(lv*d.rate)+'%';
}
function price(i,lv){
 const row=i%3;
 return {bank:Math.floor([26,54,94][row]*(1+.25*lv+.03*lv*lv)),core:Math.floor((lv+[0,4,8][row])/5)};
}
function quote(v,i,count=1){
 const d=nodes[i];
 if(!index(i,nodes.length))return {n:0,bank:0,core:0,locked:true,maxed:false,can:false,reason:'请选择成长节点'};
 const lv=v.levels[i],locked=d.need>0&&v.levels[i-1]<d.need,maxed=lv>=d.max;
 let n=0,bank=0,core=0;
 if(!locked&&!maxed)while(n<Math.max(1,int(count,100,100))&&lv+n<d.max){
   const cost=price(i,lv+n);
   if(v.bank<bank+cost.bank||v.core<core+cost.core)break;
   n++;bank+=cost.bank;core+=cost.core;
 }
 if(!n&&!maxed)({bank,core}=price(i,lv));
 const reason=locked?'先把'+nodes[i-1].name+'升到 '+d.need+' 级':maxed?'已满级':n?'':v.bank<bank?'碎晶不足':'巨核不足';
 return {n,bank,core,can:n>0,locked,maxed,reason};
}
function upgrade(g,i,count=1){
 const v=g.s.titan,q=quote(v,i,count);
 if(!q.can)return fail(g,q.reason);
 v.bank-=q.bank;v.core-=q.core;v.levels[i]+=q.n;
 if(v.run)v.run.strength=power(v);
 g.refresh?.();g.motion?.();
 const text=nodes[i].name+' 升到 '+v.levels[i]+' 级';
 record(v,text);gameEvent(g,'upgrade',text,{id:i,n:q.n});
 return okay(g);
}
function option(g,key,value){
 const v=g.s.titan;
 if(['smart','loop','farm','follow'].includes(key)&&typeof value==='boolean'){
   if(key==='follow'&&value&&!v.book[0])return fail(g,'首次击破发条河狸后开放自动追门');
   v[key]=value;
   if(key==='farm'&&value)v.loop=true;
   if(key==='loop'&&!value)v.farm=false;
 }else if(key==='stage'&&index(value,v.cleared+1))v.stage=value;
 else if(key==='focus'&&(value===-1||index(value,4)))v.focus=value;
 else return fail(g,'选项无效');
 return okay(g);
}
function pause(g){g.s.titan.on=false;return okay(g)}
function resume(g){
 const v=g.s.titan;
 v.on=true;
 if(v.run)v.run.bells=int(g.s.stats?.bells);
 return okay(g);
}
function retreat(g){
 const v=g.s.titan;
 if(!v.run)return fail(g,'目前没有进行中的讨伐');
 v.run=null;
 return okay(g);
}

function start(g,n=g.s.titan.stage){
 const v=g.s.titan;
 if(live(v.run))return fail(g,'请先返回讨伐营地，再更换目标');
 if(!index(n,v.cleared+1))return fail(g,'先击破前一只巨像');
 v.stage=n;v.on=true;v.runs++;
 const a=v.run={stage:n,start:n,streak:0,rerolls:2,cards:cards.map(()=>0),choices:[],notes:[],
   breaks:0,hits:0,weakHits:0,best:0,total:0,bank:0,core:0,retries:0};
 const starter=n%12+Number(v.farm);
 a.starter=starter;
 for(let i=0;i<starter;i++){
   const list=cards.map(d=>d.id).filter(k=>a.cards[k]<3);
   const preferred=list.filter(k=>cards[k].fam===v.focus);
   a.cards[choose(v,preferred.length&&i%2===0?preferred:list)]++;
 }
 if(starter)note(a,'起步带上 '+starter+' 层祝福');
 enter(g);
 return okay(g);
}
function chooseOffers(v,exclude=[]){
 const a=v.run,ids=cards.map(c=>c.id).filter(i=>a.cards[i]<3&&!exclude.includes(i));
 a.choices=[];
 for(let i=0;i<3;i++){
   const pool=ids.filter(k=>!a.choices.includes(k));
   const preferred=i===0?pool.filter(k=>cards[k].fam===v.focus):i===1?pool.filter(k=>a.cards[k]>0):[];
   a.choices.push(choose(v,preferred.length?preferred:pool));
 }
}
function pick(g,i){
 const v=g.s.titan,a=v.run;
 if(a?.phase!=='pick'||!index(i,3))return fail(g,'当前没有待选祝福');
 const k=a.choices[i];
 if(!index(k,cards.length)||a.cards[k]>=3)return fail(g,'这张祝福已进化');
 a.cards[k]++;v.found[k]=true;
 const text=cards[k].name+(a.cards[k]===3?' 进化完成':' ×'+a.cards[k]);
 note(a,text);a.stage++;v.stage=a.stage;
 enter(g);gameEvent(g,'card',text,{id:k});
 return okay(g);
}
function reroll(g){
 const v=g.s.titan,a=v.run;
 if(a?.phase!=='pick'||a.rerolls<=0)return fail(g,'本轮没有剩余重抽次数');
 a.rerolls--;chooseOffers(v,a.choices);a.delay=1.6;
 return okay(g);
}
function automatic(v){
 const a=v.run;
 const weights=a.choices.map(i=>{
   const fam=cards[i].fam,own=a.cards[i];
   return (v.focus===fam?7:0)+(own===2?8:own*3)+([2,4,6].includes(tally(a,fam))?4:0)+
     ([0,2,3,5,6,13,14,16,17,18].includes(i)?2:0)+(v.found[i]?0:1);
 });
 return weights.indexOf(Math.max(...weights));
}
function volley(){
 return {time:0,raw:0,armor:0,n:0,weak:0,crit:false,special:false,lane:4};
}
function tempos(a){
 a.period=(a.rage?3.35:4.4)+.7*a.cards[6];
 a.interval=(7.8-.36*a.region)*(a.rage?.74:1);
}
function enter(g){
 const v=g.s.titan,a=v.run,q=preview(v,a.stage);
 Object.assign(a,{phase:'fight',id:q.id,region:q.region,cycle:q.cycle,hp:q.maxHp,maxHp:q.maxHp,
   armor:a.cards[4]===3?Math.ceil(q.maxArmor/2):q.maxArmor,maxArmor:q.maxArmor,
   limit:q.limit+6*a.cards[19],time:0,weak:rng(v)<.5?1:choose(v,[0,2]),broken:0,rage:false,
   combo:a.cards[19]===3?40:0,comboTime:1.8,dps:0,delay:0,choices:[],cast:0,shift:0,
   skill:0,moves:0,blocked:false,ward:a.cards[16]===3,bell:a.cards[15]===3?4+1.5*a.cards[15]:0,
   bells:int(g.s.stats?.bells),tracked:0,rounds:0,volley:volley(),strength:power(v),
   recent:0,recentTime:0,peak:0,lastDamage:0,elapsed:0,coreState:newCore(q),winnings:null,nova:0});
 tempos(a);a.cast=a.interval;a.shift=a.period;
 note(a,q.label+'  '+q.name+' 出现');
 gameEvent(g,'start',q.name+' 出现',{stage:a.stage,id:a.id});
}
function retry(g){
 const v=g.s.titan,a=v.run;
 if(a?.phase!=='loss')return fail(g,'还没有超时的讨伐');
 // Restart the clock only. The last volley has already been credited.
 a.phase='fight';a.retries++;a.time=0;a.skill=0;a.cast=a.interval;
 a.shift=a.period;a.combo=0;a.comboTime=0;a.volley=volley();
 a.bells=int(g.s.stats?.bells);
 note(a,'再战，巨像已损失的生命与护甲不会恢复');
 gameEvent(g,'start','续战 · '+bosses[a.id].name,{stage:a.stage,id:a.id,retry:true});
 return okay(g);
}
function switchLane(v,a){
 a.weak=(a.weak+(rng(v)<.5?1:2))%3;a.shift=a.period;
 if(a.cards[9]===3)addCombo(v,a,12);
 if(tally(a,1)>=5)addCombo(v,a,15);
}
function addCombo(v,a,n){
 if(a.id===6&&a.skill>0)return;
 a.combo=Math.min(250,a.combo+n);
 a.best=Math.max(a.best,a.combo);v.topCombo=Math.max(v.topCombo,a.combo);
 a.comboTime=1.8;
}
function interrupt(a){
 if(a.ward){a.ward=false;note(a,'合拍保护，这次没有打断连击');return}
 a.combo=tally(a,3)>=5?Math.floor(a.combo/2):0;a.comboTime=0;
}
function cast(g){
 const v=g.s.titan,a=v.run,d=bosses[a.id];
 a.cast=a.interval;
 // At most one queued bell can cancel the tower's next strike.
 if(a.id===11&&a.blocked){
   a.blocked=false;note(a,'铜铃抵消了一次钟声');
   gameEvent(g,'move','铜铃抵消了钟声',{id:a.id,blocked:true});
   return;
 }
 a.moves++;
 let text=d.move;
 const restore=f=>{
   if(a.broken>0){text='破甲中，修复被打断';return}
   a.armor=Math.min(a.maxArmor,a.armor+Math.ceil(f*a.maxArmor));
 };
 switch(a.id){
   case 0:restore(.24);break;
   case 1:case 3:a.skill=3;break;
   case 2:
     if(a.tracked<5)interrupt(a);else text='连续追光，躲开冲顶';
     a.shift=Math.min(a.shift,.8);break;
   case 4:case 5:case 6:case 9:case 10:a.skill=4;break;
   case 7:
     if(a.bell>0)text='铃声驱散了蒸汽';
     else if(a.broken>0)a.broken=Math.max(.01,a.broken-1.6);
     else restore(.35);
     break;
   case 8:switchLane(v,a);a.skill=4;break;
   case 11:
     switch(a.moves%3){
       case 1:restore(.30);text='一响 · 护甲修复';break;
       case 2:interrupt(a);text='二响 · 打断连击';break;
       default:a.skill=4;text='三响 · 遮蔽暗门';
     }
     break;
 }
 a.tracked=0;
 note(a,d.name+' · '+text);gameEvent(g,'move',text,{id:a.id});
}
function bell(g){
 const v=g.s.titan,a=v.run;
 a.bell=4+1.5*a.cards[15];
 if(a.id===6)a.skill=0;
 if(a.id===11)a.blocked=true;
 if(tally(a,3)>=3)addCombo(v,a,20);
 note(a,'铜铃共振，增伤 '+Number(a.bell.toFixed(1))+' 秒');
}
function finish(g){
 const v=g.s.titan,a=v.run;
 if(a.phase!=='fight')return;
 const q=preview(v,a.stage),first=v.cleared===a.stage;
 const final=v.farm||a.id===11||a.stage>=lastStage;
 const m=a.coreState,open=m.phase==='open',stars=open?Math.max(0,m.rank-v.marks[a.id]):0;
 if(open){
   const bank=Math.ceil(q.bank*.25);
   v.marks[a.id]+=stars;q.bank+=bank;q.core+=m.rank;
   a.winnings={stars,bank,core:m.rank};
 }else if(m.phase==='hold')m.phase='miss';
 a.phase=final?'win':'pick';
 a.bank+=q.bank;a.core+=q.core;a.streak++;
 v.bank=bounded(v.bank+q.bank);v.core=bounded(v.core+q.core);
 v.earned=bounded(v.earned+q.bank);v.cores=bounded(v.cores+q.core);
 v.book[a.id]++;v.kills++;v.best=Math.max(v.best,a.streak);
 v.cleared=Math.min(lastStage,Math.max(v.cleared,a.stage+1));
 v.stage=v.farm?a.stage:Math.min(v.cleared,a.stage+1);
 a.delay=final?2.5:1.6;
 if(!final)chooseOffers(v);
 const text='击破 '+q.name+' · 碎晶 +'+q.bank+'  巨核 +'+q.core+(stars?'  星印 +'+stars:'');
 note(a,text);record(v,text);
 if(first||stars){g.refresh?.();g.motion?.()}
 gameEvent(g,a.phase,text,{stage:a.stage,id:a.id,first,bank:q.bank,core:q.core});
}
function expose(g){
 const v=g.s.titan,a=v.run,p=a.cards;
 a.armor=0;a.broken=breakTime(a);a.breaks++;v.breaks++;
 if(p[1]===3)a.cast+=2;
 note(a,'护甲破碎 · '+Number(a.broken.toFixed(1))+' 秒增伤');
 gameEvent(g,'break','破甲！',{id:a.id});
}
function enrage(g){
 const a=g.s.titan.run;
 a.rage=true;tempos(a);a.shift=Math.min(a.shift,a.period);a.cast=Math.min(a.cast,a.interval);
 note(a,'半血狂暴，弱点换位和招式加快');
 gameEvent(g,'rage','半血狂暴',{id:a.id});
}

// All marbles land first, then the accumulated volley resolves. The smooth
// throughput curve leaves a benefit for late factories while keeping the
// first encounter on screen long enough to learn its weak point.
function land(g,b,i,amount){
 const v=g.s.titan,a=v?.run;
 if(!v?.on||a?.phase!=='fight'||g.warm||!b||!Number.isFinite(b.n)||b.n<=0)return;
 const shot=a.volley,p=a.cards,l=v.levels,weak=b.upper===a.weak||p[6]===3;
 const middle=i>=3&&i<=5,doubled=b.doors>=2,special=!!(b.gold||b.star||b.prism);
 let base=2*Math.sqrt(Math.log2(1+Math.min(b.n,1e18)));
 // The cabinet's currency only provides a logarithmic nudge capped at 38%.
 base*=1+Math.min(.38,.018*Math.log10(1+real(amount,1e60)));
 if(doubled)base*=1.16*(1+.25*p[3])*(1+.09*l[5]);
 if(b.mark)base*=1.16;
 if(b.gold)base*=1.32*(1+.40*p[10]);
 else if(p[10]===3)base*=1.60;
 if(b.star)base*=1.45*(1+.45*p[11]);
 if(b.prism)base*=1.65;
 if(b.prism||b.mark)base*=1+.35*p[12];
 if(special)base*=1+.08*l[6];
 if(weak)base*=1.72*(1+.25*p[5])*(1+.08*l[3]);
 if(middle)base*=1.12*(1+.24*p[7]);
 else base*=1+.20*p[8];
 if(a.skill>0){
   if(a.id===1&&!special)base*=.64;
   if((a.id===3||a.id===11)&&!weak&&!b.star)base*=.4;
   if(a.id===4&&!doubled)base*=.5;
   if(a.id===8)base*=middle?1.5:.6;
   if(a.id===9&&!special&&!b.mark)base*=.55;
   if(a.id===10)base*=special?1.60:.6;
 }
 const crit=p[5]===3&&weak||p[7]===3&&middle||p[12]===3&&special||rng(v)<Math.min(.94,.075+.01*l[7]+.10*p[14]);
 if(crit){base*=1.8+.1*l[11]+Number(p[14]===3);shot.crit=true;v.crits++}
 if(special&&p[10]+p[11]+p[12]+p[13]+p[14]>=3)base*=1.40;
 if(weak&&p[5]+p[6]+p[7]+p[8]+p[9]>=3)base*=1.35;
 let shred=weak?1.6*(1+.10*l[4]):1;
 if(doubled&&p[3]===3)shred*=2;
 if(!middle&&p[8]===3)shred*=2;
 if(b.star&&p[11]===3)shred*=2;
 if(a.id===5&&a.skill>0&&!b.gold&&a.bell<=0)shred*=.45;
 if(special){shot.special=true;if(p[10]+p[11]+p[12]+p[13]+p[14]>=5)shred*=1.6}
 if(a.cycle)coreHit(g,a,weak,doubled,special,crit);
 if(!shot.n||weak)shot.lane=i;
 base*=g.millDamage||1;
 shot.raw+=base;shot.armor+=base*shred;shot.n++;
 if(weak){shot.weak++;a.tracked++;a.weakHits++;v.weakHits++}
 a.hits++;v.hits++;
}
function resolve(g){
 const v=g.s.titan,a=v.run,shot=a.volley,p=a.cards,l=v.levels;
 a.volley=volley();
 if(!shot.n)return;
 a.rounds++;
 addCombo(v,a,1+Math.min(4,shot.weak)*(1+p[9]));
 const concentration=1+.005*a.combo*(1+.05*l[9])*(1+.25*p[16]);
 const flux=shot.n>2?(2/shot.n)**.90:1;
 let x=shot.raw*flux*a.strength*concentration;
 if(g.s.fever>0)x*=1.25*(1+.35*p[13])*(1+.12*l[8]);
 else if(p[13]===3)x*=1.525;
 if(a.bell>0)x*=1.35*(1+.10*l[10]);
 if(a.rage)x*=1+.25*p[18];
 if(p[17]&&a.rounds%(p[17]===3?3:5)===0)x*=1+.35*p[17];
 if(shot.weak&&tally(a,1)>=7)a.cast=Math.min(a.interval+2,a.cast+.06);
 if(shot.special&&tally(a,2)>=7&&++a.nova%4===0)x*=2;
 if(a.combo>=50&&a.rounds%8===0&&tally(a,3)>=7)x*=2;
 if(a.coreState.phase==='hold'&&a.coreState.count<a.coreState.goal)x*=.55;
 let n,extra=0;
 if(a.broken>0){
   n=x*1.65*(1+.25*p[2])*(1+.08*l[2]);
 }else{
   const efficiency=(1+.12*l[1])*(1+.3*p[0])*(tally(a,0)>=3?1.4:1);
   const crush=Math.max(1,Math.round(x*(shot.armor/shot.raw)*efficiency));
   n=x*(.63+.15*p[4]+(p[2]===3?.40:0));
   a.armor=Math.max(0,a.armor-crush);
   if(!a.armor){
     expose(g);
     if(p[0]===3)extra=.05*a.maxHp;
     if(tally(a,0)>=7)extra+=.04*a.maxHp;
   }
 }
 // Apply diminishing returns only on volleys exceeding five percent of the
 // target. Heavily developed factories can still overpower early targets.
 const threshold=a.maxHp*.05;
 if(n>threshold)n=threshold*(1+Math.log(n/threshold));
 n=Math.min(a.hp,Math.max(1,Math.round(n+extra)));
 if(p[18]===3&&a.hp-n<=.06*a.maxHp)n=a.hp;
 a.hp-=n;a.total=bounded(a.total+n);v.total=bounded(v.total+n);
 a.recent+=n;a.lastDamage=n;a.peak=Math.max(a.peak,n);
 gameEvent(g,'hit','',{id:a.id,n,lane:shot.lane,weak:shot.weak>0,crit:shot.crit,combo:a.combo,dead:!a.hp});
 if(!a.rage&&a.hp<=a.maxHp*.5&&(a.hp||a.cycle))enrage(g);
 if(a.rage&&a.cycle)coreWindow(g);
 if(!a.hp)finish(g);

}
function tick(g,dt){
 const v=g.s.titan,a=v?.run;
 if(!v?.on||!a||g.warm||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(.25,dt);
 if(a.phase!=='fight'){
   if(a.phase==='pick'&&v.smart||a.phase==='win'&&v.loop){
     a.delay=Math.max(0,a.delay-dt);
     if(!a.delay){
       if(a.phase==='pick')pick(g,automatic(v));
       else start(g,v.farm?a.stage:Math.min(v.cleared,a.stage+1));
     }
   }
   return;
 }
 a.time+=dt;a.elapsed+=dt;a.volley.time+=dt;
 a.bell=Math.max(0,a.bell-dt);a.skill=Math.max(0,a.skill-dt);
 const bells=int(g.s.stats?.bells);
 if(bells>a.bells)bell(g);
 a.bells=bells;
 if(a.id===6&&g.s.fever>0)a.skill=0;
 if(a.comboTime>0)a.comboTime=Math.max(0,a.comboTime-dt);
 else if(a.combo>0){a.combo=Math.max(0,a.combo-5);a.comboTime=.25}
 if(a.broken>0){
   a.broken=Math.max(0,a.broken-dt);
   if(!a.broken)a.armor=a.maxArmor;
 }
 a.shift-=dt;a.cast-=dt;
 if(a.shift<=0)switchLane(v,a);
 if(a.cast<=0)cast(g);
 const holding=a.coreState.phase==='hold';
 if(holding)a.coreState.left=Math.max(0,a.coreState.left-dt);
 if(a.volley.time>=.12||a.time>=a.limit)resolve(g);
 if(holding&&a.phase==='fight'&&a.coreState.phase==='hold'&&(!a.coreState.left||a.coreState.count>=a.coreState.goal))coreWindow(g);
 a.recentTime+=dt;
 if(a.recentTime>=.5){
   const rate=a.recent/a.recentTime;
   a.dps=Math.round(a.dps?(a.dps+rate)*.5:rate);
   a.recentTime=0;a.recent=0;
 }
 if(a.phase==='fight'&&a.time>=a.limit){
   a.time=a.limit;a.phase='loss';
   const text='时间到，巨像仍有 '+Math.ceil(a.hp*100/a.maxHp)+'% 生命';
   note(a,text);record(v,text);
   gameEvent(g,'loss',text,{id:a.id,stage:a.stage});
 }
}

// Rebuild derived combat values. A save in the choice/summary screen has
// already received its rewards. Only a living fight can resolve a volley.
function restoreRun(v,row,s){
 if(!row||!['fight','pick','win','loss'].includes(row.phase)||!index(row.stage,v.cleared+1))return null;
 const stage=row.stage,start=row.start,phase=row.phase;
 if(!index(start,stage+1)||Math.floor(stage/12)!==Math.floor(start/12))return null;
 const q=preview(v,stage),won=phase==='pick'||phase==='win';
 if(phase==='pick'&&q.id===11||won&&v.cleared<=stage&&stage<lastStage)return null;
 const p=cards.map((_,i)=>int(row.cards?.[i],3)),starter=int(row.starter,12);
 if(starter<start%12||starter>start%12+1||sum(p)!==starter+stage-start)return null;
 const limit=q.limit+6*p[19],maxHp=q.maxHp,maxArmor=q.maxArmor;
 const hp=won?0:int(row.hp,maxHp,maxHp);
 if(!won&&hp<=0)return null;
 const a={stage,start,phase,streak:stage-start+Number(won),starter,cards:p,notes:recent(row.notes,5),
   choices:[],rerolls:int(row.rerolls,2),delay:real(row.delay,2.5),id:q.id,region:q.region,cycle:q.cycle,hp,maxHp,
   maxArmor,armor:int(row.armor,maxArmor,maxArmor),limit,time:real(row.time,limit),elapsed:real(row.elapsed),
   weak:int(row.weak,2),broken:real(row.broken,3.2+.8*p[1]),rage:row.rage===true&&hp<=maxHp/2,
   bells:int(s?.stats?.bells),bell:real(row.bell,4+1.5*p[15]),skill:real(row.skill,4),
   combo:int(row.combo,250),best:int(row.best,250),comboTime:real(row.comboTime,1.8),
   recentTime:real(row.recentTime,.5),strength:power(v),blocked:row.blocked===true,
   ward:p[16]===3&&row.ward===true,volley:volley()};
 readCore(a,row.coreState);
 a.nova=int(row.nova,1e10);
 a.winnings=won&&a.coreState.phase==='open'?{stars:int(row.winnings?.stars,a.coreState.rank),bank:int(row.winnings?.bank,1e15),core:a.coreState.rank}:null;
 a.broken=real(row.broken,breakTime(a)+(a.coreState.phase==='open'?1.5:0));
 if(a.broken)a.armor=0;
 for(const k of ['bank','core','dps','total','breaks','hits','weakHits','retries','peak','recent','lastDamage','moves','tracked','rounds'])a[k]=int(row[k]);
 a.weakHits=Math.min(a.weakHits,a.hits);
 tempos(a);
 a.shift=real(row.shift,a.period,a.period);a.cast=real(row.cast,a.interval+2,a.interval);
 if(phase==='fight'&&row.volley){
   const r=row.volley,n=int(r.n,50000);
   a.volley={time:real(r.time,.12),raw:real(r.raw,n*1e12),armor:real(r.armor,n*1e14),n,weak:int(r.weak,n),crit:r.crit===true,special:r.special===true,lane:int(r.lane??4,8)};
   if(n&&!a.volley.raw)a.volley=volley();
 }
 if(phase==='pick'){
   const offered=Array.isArray(row.choices)?row.choices.slice(0,3):[];
   if(offered.length===3&&new Set(offered).size===3&&offered.every(i=>index(i,cards.length)&&p[i]<3))a.choices=offered;
   else{v.run=a;chooseOffers(v)}
 }
 return a;
}
function load(raw,s){
 const v=defaults();
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return v;
 for(const k of ['runs','bank','core','kills','hits','weakHits','breaks','crits','total','earned','cores'])v[k]=int(raw[k]);
 v.seed=int(raw.seed,0xffffffff)||v.seed;
 v.cleared=int(raw.cleared,lastStage);v.stage=int(raw.stage,v.cleared,v.cleared);
 v.best=int(raw.best,12);v.topCombo=int(raw.topCombo,250);
 v.focus=index(raw.focus,4)?raw.focus:-1;
 v.smart=raw.smart===true;v.loop=raw.loop===true;v.farm=v.loop&&raw.farm===true;
 v.book=bosses.map((_,i)=>int(raw.book?.[i]));v.found=cards.map((_,i)=>raw.found?.[i]===true);
 v.follow=v.book[0]>0&&raw.follow===true;
 nodes.forEach((d,i)=>{
   if(!d.need||v.levels[i-1]>=d.need)v.levels[i]=int(raw.levels?.[i],d.max);
 });
 v.marks=v.marks.map((_,i)=>v.book[i]?int(raw.marks?.[i],coreRank({cycle:Math.max(0,Math.floor((v.cleared-1-i)/12))})):0);
 v.log=recent(raw.log,16);v.run=restoreRun(v,raw.run,s);
 return v;
}
return {regions,bosses,coreInfo,coreRank,maxMarks,markTotal,coreNames,coreShort,breakTime,coreTips,deep,peak,echo,nodes,colors,families,cards,resonance,defaults,load,refresh,land,tick,
 label,preview,power,bonus,nodeEffect,quote,upgrade,tally,option,start,resume,pause,retreat,retry,pick,reroll};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryTitan;
