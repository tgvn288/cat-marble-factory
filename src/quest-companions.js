// F2 星灵伙伴。所有时间都从远征模拟推进，不使用系统时钟。
// 只保存成长、货币和当前冷却。技能、解锁、倍率和进化形态均由数据重建。
const FactoryQuestCompanions=(()=>{
'use strict';

const maxRank=10,maxLevel=220;
const all=[
 ['麦穗鼠','麦浪鼠','丰收鼠王',2,5.6,'team','麦香小宴','按生命上限治疗全队，进化后还会补能、解毒','战斗中全体猫咪获得更多经验','风车下的麦仓少了半袋谷子。天亮时，桌上多了三份热粥。'],
 ['樱铃兔','花信兔','春风铃兔',0,5.8,'all','千瓣铃','落樱打击全体，进化后会为合击充能','上阵猫咪的暴击率提高','它从神社的许愿牌后探出头，耳间的铃铛比晚钟慢了半拍。'],
 ['小幽灯','萤火灯','长明夜灯',5,5.4,'foe','月下追光','照射集火目标，进化后附毒并照顾伤员','猫咪普攻可吸取更多生命','舞会散了，楼梯上还有一盏小灯，陪着最后一位客人下楼。'],
 ['泡泡獭','海沫獭','浪花船长',1,6,'team','海风摇篮','给全队加盾，进化后治疗并保护弱者','每次入场都带有额外护盾','它把漂回来的小靴子改成了船，还缝了一面鱼骨旗。'],
 ['沙丘耳狐','流砂耳狐','金风耳狐',4,5.1,'foe','风沙连跳','连续扑向集火目标，进化增加连击次数','战斗中获得更多冒险币和鱼饼','沙海里的门总在移动。原来小狐狸每天都把门搬到阴凉处。'],
 ['晶芽鼹','水晶鼹','紫晶领主',2,6.2,'all','破晶新芽','先削减所有敌人的盾，再用晶芽追击','战斗中获得更多星铁和焰晶','矿车停在洞口，一块还沾着泥巴的水晶从车里打了个喷嚏。'],
 ['雪绒鸮','霜翼鸮','极光雪鸮',3,6.4,'all','霜羽降临','冰冻全敌，进化后可伤敌、推迟敌人招式','缩短全队受到的眩晕与冰冻','雪地的小脚印通往一间旅店。值夜的店员正缩在围巾里打盹。'],
 ['熔岩蜥','熔核蜥','灼日火蜥',0,5.8,'all','熔糖焰','烧灼全敌，进化后延长灼烧并追加伤害','提高敌人受到的灼烧与中毒伤害','山口堆满晒太阳的小石头。只有这一颗闻到烤鱼会摇尾巴。'],
 ['星灯水母','星河水母','深海明珠',1,6.6,'team','逆潮脉冲','补能、清除灼烧与中毒，进化后解控、蓄合击','猫咪入场就能获得额外能量','海底的路灯逐盏亮起，最后那盏慢慢飘到猫咪的肩头。'],
 ['彩云羊','虹桥羊','朝霞云羊',3,8.4,'cat','云朵软垫','优先复起倒下的猫，否则救助最虚弱的猫','巡逻材料、挂机星露与灵晶产量提高','它连夜剪下半身的云，给最后一座空岛系了一根绳子。'],
 ['齿轮雀','发条雀','时光金雀',4,5.9,'foe','整点报时','按最强猫的攻击追击目标，进化后加速下一击','提高全队普通攻击速度','第十三下钟声从表盘里传来。原来有只小雀在里头练歌。'],
 ['彗尾鲸','月航鲸','星海巨鲸',5,7.2,'all','银河回声','彗星击中全体，增加合击值，最终形态能加盾','星光合击的伤害提高','鲸鱼把吞下的星星一颗颗吐出，舷窗外重新亮起了回家的路。']
].map(([name,mid,last,fam,period,aim,skill,desc,trait,story],id)=>({
 id,name,forms:[name,mid,last],fam,period,aim,skill,desc,trait,story,unlock:id===0?1:id*10+2
}));

// The quest owns shared combat rules, messaging and stat recomputation.
let hooks;
function bind(api){hooks=api}
const magnitude=1e60;
const limit=(n,hi=magnitude)=>Number.isFinite(n)?Math.max(0,Math.min(hi,n)):0;
const int=(n,hi)=>Math.floor(limit(n,hi));
const round=n=>Math.round(n*100)/100;
const open=(v,k)=>Number.isInteger(k)&&!!all[k]&&v.cleared>=all[k].unlock;
const cap=rank=>20*(1+rank);
const form=rank=>rank>=7?2:rank>=3?1:0;
const unlockedCount=v=>v.cleared===0?0:Math.max(1,Math.min(all.length,1+Math.floor((v.cleared-2)/10)));
const validId=(v,k)=>open(v,k)?k:v.cleared>0?0:-1;
const state=()=>({level:1,rank:0,casts:0});
const init=()=>({
 id:-1,auto:false,dew:0,shards:0,voyages:0,list:all.map(state),
 rest:{dew:0,shards:0,coin:0,food:0,ore:0,crystal:0}
});
function load(v,raw){
 const p=v.spirits=init();
 if(!v.cleared)return;
 p.id=validId(v,raw?.id);
 if(!raw||typeof raw!=='object'||Array.isArray(raw)){
   // Starter parcel for pre-companion saves. No repeated retroactive rewards.
   const n=Math.min(120,v.cleared),count=unlockedCount(v);
   p.dew=40*count+Math.floor(12*n+.28*n*n);
   p.shards=2*count+Math.floor(n*1.5);
   return;
 }
 p.auto=raw.auto===true;
 p.dew=int(raw.dew);p.shards=int(raw.shards);
 for(const key of Object.keys(p.rest)){
   const n=raw.rest?.[key];
   if(Number.isFinite(n)&&n>=0&&n<1)p.rest[key]=n;
 }
 for(let k=0;k<unlockedCount(v);k++){
   const s=p.list[k],row=raw.list?.[k];
   s.rank=int(row?.rank,maxRank);
   s.level=Math.max(1,20*s.rank,int(row?.level,cap(s.rank)));
   s.casts=int(row?.casts);
 }
 if(v.cleared>=all[11].unlock&&p.list.every(s=>s.level===maxLevel))p.voyages=int(raw.voyages);
}
function collection(v){
 const count=unlockedCount(v);
 let levels=0,ranks=0,forms=0;
 for(let k=0;k<count;k++){
   const s=v.spirits.list[k];
   levels+=s.level;ranks+=s.rank;forms+=form(s.rank);
 }
 // All twelve companions keep contributing, including those left at camp.
 const buff=round(count*.5+(levels-count)*.01+ranks*.12+forms*.45);
 return {count,levels,ranks,forms,buff};
}
const power=(level,rank)=>round(2+.12*(level-1)+rank*1.25);
function multiplier(v,id=v.spirits.id){
 if(!v.cleared)return 1;
 const s=v.spirits.list[validId(v,id)];
 return 1+(power(s.level,s.rank)+collection(v).buff)/100;
}
const traitLabel=['战斗经验','暴击率','普攻吸血','入场护盾','冒险币与鱼饼','星铁与焰晶','受控时长','灼烧与中毒','入场能量','全部巡逻产量','普通攻击速度','合击伤害'];
const traitBase=[12,4,4,8,15,16,20,18,10,16,7,18];
const growth=(level,rank)=>1+(level-1)*.002+rank*.04+form(rank)*.08;
const value=(k,level,rank)=>Math.round(traitBase[k]*growth(level,rank)*10)/10;
// Used by the frequent battle paths without creating a display object.
function trait(v,k){
 if(v.spirits.id!==k)return 0;
 const s=v.spirits.list[k];
 const n=value(k,s.level,s.rank);
 return k===8?Math.round(n):n/100;
}
function combatValues(k,level,rank){
 const f=form(rank),x=growth(level,rank);
 switch(k){
   case 0:return {life:Math.round(8*x),energy:f?8:0};
   case 1:return {hit:Math.round(108*x),burst:f*9};
   case 2:return {hit:Math.round(198*x),dot:Math.round(29*x)};
   case 3:return {shield:Math.round(10*x)};
   case 4:return {hit:Math.round(65*x),count:3+f};
   case 5:return {pierce:45+25*f,hit:Math.round(85*x)};
   case 6:return {freeze:round(1.05*x),hit:f?Math.round(55*x):0};
   case 7:return {dot:Math.round(42*x),duration:3+f};
   case 8:return {energy:Math.round(14*x)};
   case 9:return {life:Math.round(24*x)};
   case 10:return {hit:Math.round(208*x)};
   case 11:return {hit:Math.round(135*x),burst:Math.round(12*x)};
 }
}
function effectText(k,f,b){
 switch(k){
   case 0:return '全队回血 '+b.life+'%'+(f?'、能量 +8':'')+(f===2?'、解毒':'');
   case 1:return '全敌受击 '+b.hit+'%'+(f?'、合击 +'+b.burst:'');
   case 2:return '追光 '+b.hit+'%'+(f?'、附毒 4 秒':'')+(f===2?'、治疗弱者':'');
   case 3:return '全队加盾 '+b.shield+'%'+(f?'、回血 5%':'')+(f===2?'、弱者解控':'');
   case 4:return '目标受击 '+b.count+' 次，每次 '+b.hit+'%';
   case 5:return '全敌削盾 '+b.pierce+'%、受击 '+b.hit+'%'+(f===2?'、短冻':'');
   case 6:return '全敌冰冻 '+b.freeze+' 秒'+(f?'、受击 '+b.hit+'%':'')+(f===2?'、迟滞':'');
   case 7:return '全敌灼烧 '+b.duration+' 秒，每秒 '+b.dot+'%'+(f===2?'、引爆':'');
   case 8:return '全队净化、能量 +'+b.energy+(f?'、解控':'')+(f===2?'、合击 +12':'');
   case 9:return '复起或治疗 '+b.life+'%'+(f?'、加盾 12%':'')+(f===2?'、能量 +30':'');
   case 10:return '追击 '+b.hit+'%'+(f===1?'、主攻手普攻提速':f===2?'、主攻手立刻再击':'');
   case 11:return '全敌受击 '+b.hit+'%、合击 +'+b.burst+(f===2?'、全队加盾':'');
 }
}
function info(v,k,addLevel=0,addRank=0){
 if(!Number.isInteger(k)||!all[k])return null;
 const s=v.spirits.list[k],c=all[k];
 const rank=int(s.rank+int(addRank,maxRank),maxRank),level=int(s.level+int(addLevel,maxLevel),cap(rank));
 const f=form(rank),values=combatValues(k,level,rank),pass=value(k,level,rank);
 const passive=traitLabel[k]+(k===6?' -':' +')+(k===8?Math.round(pass):pass+'%');
 return {id:k,name:c.forms[f],form:f,rank,level,cap:cap(rank),power:power(level,rank),
   rankLevel:rank===maxRank?0:cap(rank),nextFormRank:f===2?0:f===1?7:3,
   period:period(k,rank),active:effectText(k,f,values),passive,values};
}

const price=i=>Math.ceil(6+i*.82+i*i*.017+.00012*i**3);
function quote(v,k,count=1){
 if(!open(v,k))return {n:0,cost:0};
 const p=v.spirits,s=p.list[k],room=cap(s.rank)-s.level;
 if(!room)return {n:0,cost:0};
 const stop=count===Infinity?room:Math.min(room,Math.max(1,int(count)));
 let n=0,cost=0;
 while(n<stop){
   const next=price(s.level+n);
   if(cost+next>p.dew)break;
   cost+=next;n++;
 }
 return {n,cost:n?cost:price(s.level)};
}
function rankCost(v,k){
 if(!open(v,k))return 0;
 const r=v.spirits.list[k].rank;
 return r<maxRank?Math.ceil(12+r*9+r*r*5+1.9*r**3):0;
}
function ready(v,k){
 if(!open(v,k))return false;
 const p=v.spirits,s=p.list[k];
 return s.rank<maxRank&&s.level>=cap(s.rank)&&p.shards>=rankCost(v,k);
}
function equip(g,k){
 const v=g.s.quest;
 if(!open(v,k))return hooks.fail(g,'尚未遇到这只星灵');
 if(hooks.active(v))return hooks.fail(g,'本次远征结束后才可更换星灵');
 if(v.spirits.id===k)return hooks.fail(g,'这只星灵已经随队');
 v.spirits.id=k;
 if(v.spirits.auto)train(v);
 return hooks.message(g,'equip',info(v,k).name+' 跟上小队',{spirit:k});
}
function feed(g,k,count=1){
 const v=g.s.quest,p=v.spirits;
 if(!open(v,k))return hooks.fail(g,'尚未遇到这只星灵');
 const s=p.list[k],pick=quote(v,k,count);
 if(!pick.cost)return hooks.fail(g,s.rank===maxRank?'星灵已满级':'先升阶方可继续喂养');
 if(!pick.n)return hooks.fail(g,'喂养还需 '+(pick.cost-p.dew)+' 星露');
 p.dew-=pick.cost;s.level+=pick.n;hooks.sync(v);
 return hooks.message(g,'level',all[k].forms[form(s.rank)]+' 升至 Lv.'+s.level,{spirit:k});
}
function rank(g,k){
 const v=g.s.quest,p=v.spirits;
 if(!open(v,k))return hooks.fail(g,'尚未遇到这只星灵');
 const s=p.list[k],cost=rankCost(v,k);
 if(!cost)return hooks.fail(g,'星灵已满阶');
 if(s.level<cap(s.rank))return hooks.fail(g,'达到 Lv.'+cap(s.rank)+' 后可以升阶');
 if(p.shards<cost)return hooks.fail(g,'升阶还需 '+(cost-p.shards)+' 灵晶');
 const old=form(s.rank);
 p.shards-=cost;s.rank++;hooks.sync(v);
 const f=form(s.rank),c=all[k];
 const text=f>old?c.forms[old]+' 进化为 '+c.forms[f]:c.forms[f]+' 升至 '+s.rank+' 阶';
 return hooks.message(g,'upgrade',text,{spirit:k,evolved:f>old});
}
function automate(g,enabled){
 const v=g.s.quest;
 if(typeof enabled!=='boolean')return hooks.fail(g,'自动培育设置无效');
 if(!v.cleared)return hooks.fail(g,'通过草原首关后开启星灵培育');
 v.spirits.auto=enabled;
 if(enabled)train(v);
 return hooks.message(g,'upgrade','星灵自动培育已'+(enabled?'开启':'关闭'));
}
// Once the entire collection is finished a repeated caravan converts the
// surplus. Processing a day's offline income is constant-time at that point.
const passage={dew:12000,shards:320};
function voyage(v){
 const p=v.spirits;
 const n=Math.floor(Math.min(p.dew/passage.dew,p.shards/passage.shards));
 if(!n)return;
 p.dew-=passage.dew*n;p.shards-=passage.shards*n;p.voyages=limit(p.voyages+n);
 const scale=1+Math.floor(v.cleared/120);
 v.ore=limit(v.ore+120*n*scale);
 v.crystal=limit(v.crystal+9*n*scale);
 v.badge=limit(v.badge+5*n*scale);
}
function train(v){
 const p=v.spirits;
 if(!p.auto||p.id<0)return;
 const count=unlockedCount(v);
 let changed=false,finished=true;
 // Strict priority also saves up for the active spirit's expensive final
 // levels. A cheap bench pet cannot consume the balance each time it ticks.
 for(let i=-1;i<count;i++){
   if(i===p.id)continue;
   const k=i<0?p.id:i,s=p.list[k],old=form(s.rank);
   while(s.level<maxLevel){
     if(ready(v,k)){p.shards-=rankCost(v,k);s.rank++;changed=true;continue}
     const pick=quote(v,k,Infinity);
     if(!pick.n){finished=false;break}
     p.dew-=pick.cost;s.level+=pick.n;changed=true;
   }
   if(form(s.rank)>old){
     v.log.unshift(all[k].forms[old]+' 自动进化为 '+all[k].forms[form(s.rank)]);
     if(v.log.length>24)v.log.length=24;
   }
   if(!finished)break;
 }
 if(changed)hooks.sync(v);
 if(finished&&count===all.length)voyage(v);
}
function rate(v){
 if(!v.cleared)return {dew:0,shards:0};
 const n=Math.min(v.cleared,240),lap=1+Math.sqrt(Math.max(0,v.cleared-240)/180);
 const boost=(1+trait(v,9))*lap;
 return {dew:round((8+.52*n+2*unlockedCount(v))*boost),shards:round((.45+.018*n)*boost)};
}
function deposit(v,dew,shards){
 const p=v.spirits;
 p.dew=limit(p.dew+dew);p.shards=limit(p.shards+shards);
 if(p.auto&&(dew||shards))train(v);
}
function whole(p,key,n){
 const next=p.rest[key]+n;
 const amount=Math.floor(next+1e-9);
 p.rest[key]=Math.max(0,next-amount);
 return amount;
}
function patrol(v,dt){
 if(!v.cleared||!Number.isFinite(dt)||dt<=0)return;
 const p=v.spirits,r=rate(v);
 const dew=whole(p,'dew',r.dew*dt/60),shards=whole(p,'shards',r.shards*dt/60);
 if(dew||shards)deposit(v,dew,shards);
}
function bonusLoot(v,loot){
 const p=v.spirits,k=p.id;
 if(k!==4&&k!==5)return;
 const ratio=trait(v,k);
 for(const key of k===4?['coin','food']:['ore','crystal'])loot[key]+=whole(p,key,loot[key]*ratio);
}
function win(g,q,first){
 const v=g.s.quest,p=v.spirits,a=v.run;
 const joined=first?all.findIndex(c=>c.unlock===v.cleared):-1;
 if(joined>=0&&p.id<0)p.id=joined;
 const n=Math.min(240,q.threat),late=1+Math.sqrt(Math.max(0,q.threat-240)/180);
 const amount=(q.boss?3:q.elite?1.8:1)*(first?1.65:a.trial>=0?1.25:1);
 const dew=Math.floor((9+.47*n)*amount*late)+(joined>=0?40:0);
 const shards=Math.max(1,Math.floor((1+n*.012)*amount*late))+(joined>=0?2:0);
 a.reward.dew=limit(a.reward.dew+dew);a.reward.shards=limit(a.reward.shards+shards);
 deposit(v,dew,shards);
 if(joined>=0){
   if(!a.spirit)begin(v,a);
   const text=all[joined].name+' 加入星灵队伍';
   hooks.message(g,'alert',text,{spirit:joined});
   hooks.note(a,text+'，获得 40 星露与 2 灵晶');
 }
}

// A spirit keeps cooldown progress between encounters. Matching blessings
// reduce its interval immediately without refunding the time already spent.
const period=(k,rank,match=0)=>round(all[k].period*(1-.015*rank)*(1-.04*match));
function begin(v,a,row=null){
 const p=v.spirits;
 // Finished battle reports keep their original follower even after changing the party.
 const k=(a.phase==='loss'||a.phase==='win')&&open(v,row?.id)?row.id:p.id;
 if(!open(v,k)){a.spirit=null;return}
 const match=Math.min(5,hooks.tally(a,all[k].fam));
 const next=period(k,p.list[k].rank,match);
 const restore=row?.id===k;
 const progress=restore&&Number.isFinite(row.cd)&&Number.isFinite(row.period)&&row.period>0?
   limit(row.cd/row.period,1):.27;
 a.spirit={id:k,period:next,cd:next*progress,match,casts:restore?int(row.casts,10000):0};
}
function sync(v){
 if(hooks.active(v))begin(v,v.run,v.run.spirit);
}
function tick(g,dt){
 const v=g.s.quest,a=v.run,u=a.spirit;
 if(!u||(u.cd-=dt)>1e-9)return;
 const id=u.id,c=all[id],s=v.spirits.list[id],f=form(s.rank),b=combatValues(id,s.level,s.rank);
 const {heroes,foes}=a;
 const {strike,heal,shield,living,freeze,dot,charge,addEnergy}=hooks;
 const strong=hooks.strongest(heroes),attack=heroes[strong].atk;
 const weak=hooks.weak(heroes),fallen=heroes.findIndex(h=>h.hp<=0);
 const target=hooks.target(a);
 const aims={team:living(heroes),all:living(foes),cat:[fallen<0?weak:fallen],foe:[target]};
 const targets=aims[c.aim];
 u.cd=Math.max(0,u.cd+u.period);u.casts++;s.casts++;
 hooks.emit(g,'spirit',{id,form:f,aim:c.aim,targets,fam:c.fam,name:c.skill});
 const hit=(j,n)=>strike(g,-1,j,attack*n/100,c.fam,true);
 const protect=(j,n)=>shield(g,-1,j,heroes[j].maxHp*n/100,true);
 const restore=(j,n,revive=false)=>heal(g,-1,j,heroes[j].maxHp*n/100,revive);
 switch(id){
   case 0:
     for(const j of targets){
       const h=heroes[j];restore(j,b.life);addEnergy(h,b.energy);
       if(f===2)h.poison=h.poisonDmg=0;
     }
     break;
   case 1:
     for(const j of targets)hit(j,b.hit);
     charge(v,b.burst);break;
   case 2:
     hit(target,b.hit);
     if(f)dot(foes[target],'poison',a.cards[16]===3?8:4,attack*b.dot/100);
     if(f===2)restore(weak,12);
     break;
   case 3:
     for(const j of targets){protect(j,b.shield);if(f)restore(j,5)}
     if(f===2)heroes[weak].stun=0;
     break;
   case 4:
     for(let i=0;i<b.count&&foes[target].hp;i++)hit(target,b.hit);
     break;
   case 5:
     for(const j of targets){
       const e=foes[j];
       if(e.shield)strike(g,-1,j,Math.ceil(e.shield*b.pierce/100),c.fam,true);
       hit(j,b.hit);
       if(f===2)freeze(v,e,.75);
     }
     break;
   case 6:
     for(const j of targets){
       const e=foes[j];freeze(v,e,b.freeze);
       if(f)hit(j,b.hit);
       if(f===2)e.charge=Math.min(e.interval,e.charge+.6);
     }
     break;
   case 7:
     for(const j of targets){
       dot(foes[j],'burn',b.duration,attack*b.dot/100);
       if(f===2)hit(j,b.dot);
     }
     break;
   case 8:
     for(const j of targets){
       const h=heroes[j];h.burn=h.poison=h.burnDmg=h.poisonDmg=0;
       if(f)h.stun=0;
       addEnergy(h,b.energy);
     }
     if(f===2)charge(v,12);
     break;
   case 9:{
     const j=targets[0];restore(j,b.life,true);
     if(f)protect(j,12);
     if(f===2)addEnergy(heroes[j],30);
     break;
   }
   case 10:
     hit(target,b.hit);
     if(f)heroes[strong].cd*=f===2?0:.35;
     break;
   case 11:
     for(const j of targets)hit(j,b.hit);
     charge(v,b.burst);
     if(f===2)for(const j of aims.team)protect(j,6);
     break;
 }
}

return {
 all,maxRank,maxLevel,passage,open,info,collection,quote,ready,rankCost,equip,feed,rank,automate,rate,
 bind,init,load,multiplier,trait,patrol,bonusLoot,win,begin,sync,tick
};
})();
if(typeof module!=='undefined')module.exports=FactoryQuestCompanions;
