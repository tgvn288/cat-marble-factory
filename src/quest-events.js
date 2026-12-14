/* 猫爪远征 · 途中奇遇
   Event ids match the illustration atlas. A path lives only from its
   junction to the next elite/boss. It never changes the card or loot RNG.
   Buffs and challenges use fractions, except for seconds and energy. */
const FactoryQuestEvents=(()=>{
'use strict';
const policies=[
 ['稳妥','总走平缓的路，完成两次同一奇遇也能带走纪念品。'],
 ['冒险','接受更强的精英或首领挑战。完成一次就能带走纪念品。'],
 ['收藏','缺少纪念品且战力足够时冒险。遇挫或只差一次时改走稳妥路线。'],
 ['略过','只选择祝福，跳过奇遇，没有额外效果。']
].map(([name,desc])=>({name,desc}));
const squadNames=['晨风','潮声','晚霞','银河'];
const gifts={
 atk:['全队攻击',.02],hp:['全队生命',.02],def:['全队防御',.025],
 coin:['战斗冒险币',.03],ore:['战斗星铁',.03],food:['战斗鱼饼',.04]
};
const route=(name,brief,desc,buff={},hazard={},reward={})=>({name,brief,desc,buff,hazard,reward});
const skip=route('略过','按原路线继续','只拿祝福，普通战斗与战利品不变。本次不计入纪念品进度。');
const events=[
 ['逆风磨坊','风车倒转，把一袋袋面粉吹上了天。小田鼠抱着摇摇欲坠的风向标向你招手。','风车别针','atk',
   route('调风向','攻速 +15%','扶正风向标，伙伴们借着顺风，攻击速度提高 15%。',{haste:.15}),
   route('追风车','攻速 +35%','全队攻速提高 35%，精英攻速提高 30%。击败它多得一倍星铁。',{haste:.35},{haste:.30},{ore:1})],
 ['麦浪面包车','车厢里最后一炉面包刚刚出炉。送货的刺猬需要三只小猫帮它推车上坡。','猫掌麦包','food',
   route('吃点心','额外回复 20%','每场开战多恢复 20% 生命，在草原上攒足精神。',{recover:.20}),
   route('推烤车','开战护盾 +32%','每场开战获得 32% 生命的护盾。首领攻击提高 25%，胜利多得两倍鱼饼。',{shield:.32},{atk:.25},{food:2})],
 ['花灯石阶','灯笼顺着石阶一路滚来，里面的萤火虫想赶上山顶的灯会。','樱花灯','coin',
   route('点小灯','初始能量 +20','萤火虫在耳边飞舞，每场开战多 20 点技能能量。',{energy:20}),
   route('点长灯','初始能量 +50','每场开战多 50 点能量。精英技能间隔缩短 35%，胜利多得一倍冒险币。',{energy:50},{skill:.35},{coin:1})],
 ['狐狸茶屋','小狐狸把两壶茶推到桌边。一壶飘着桃香，另一壶里浮着噼啪作响的花火。','抹茶碗','hp',
   route('喝花茶','治疗 +35%','细品花茶，伙伴技能产生的治疗量提高 35%。',{heal:.35}),
   route('喝火茶','灼烧伤害翻倍','每场入场点燃全敌 4 秒，灼烧伤害翻倍。首领生命提高 28%，胜利多得一倍焰晶。',{burn:4,fireDmg:1},{hp:.28},{crystal:1})],
 ['镜中舞会','旧舞厅的镜子里多了三个影子。它们邀请小猫们跟着留声机跳完最后一曲。','紫羽面具','def',
   route('慢舞','受伤减少 12%','跟着镜中的舞步躲开碰撞，全队受到的伤害减少 12%。',{guard:.12}),
   route('旋舞','暴击率 +30%','全队暴击率提高 30%，精英入场带 32% 生命的护盾。胜利额外得一颗紫晶石。',{crit:.30},{shield:.32},{gem:4})],
 ['蝙蝠书房','蝙蝠管理员睡在书架顶端。摊开的两本书，一本写着和声，一本写着回声。','月牙书签','ore',
   route('读和声','合击充能 +25%','伙伴们找准了拍子，合击积攒速度提高 25%。',{charge:.25}),
   route('读回声','合击伤害 +90%','合击伤害提高 90%。首领每 3 秒恢复 4% 生命，胜利多得一倍星章。',{burst:.90},{regen:.04},{badge:1})],
 ['泡泡渡船','渡船被一大簇海泡托离了水面，船长想借猫爪戳几个小洞。','玻璃浮球','hp',
   route('沿岸漂','开战护盾 +18%','每次入场，漂浮的泡泡都会变成 18% 生命的护盾。',{shield:.18}),
   route('冲浪','点击伤害翻三倍','点击怪物造成三倍伤害，精英的防御提高 55%。胜利额外得一颗海蓝石。',{tap:2},{def:.55},{gem:1})],
 ['潮汐集市','集市的渔网里缠着一串珊瑚。小螃蟹提议把它做成给大海的礼物。','珊瑚风铃','coin',
   route('系风铃','前排减伤 24%','挂在前排伙伴的围巾上，前排受到的伤害减少 24%。',{frontGuard:.24}),
   route('织护网','普通攻击吸血 23%','普攻吸血提高 23%，首领半血后伤害增加 45%。胜利多得一倍冒险币。',{drain:.23},{rage:.45},{coin:1})],
 ['绿洲驼铃','驼队在水塘边卸货。装满凉水的陶罐旁，放着一小盒仙人掌果。','铜驼铃','food',
   route('装凉水','全队生命 +16%','装满每一只水壶，全队最大生命提高 16%。',{hp:.16}),
   route('采甜果','毒伤 +120%','开战令全敌中毒 5 秒，毒伤提高 120%。精英攻击提高 28%，胜利多得两倍鱼饼。',{poison:5,toxin:1.2},{atk:.28},{food:2})],
 ['落日沙漏','最后一束日光落进巨大的沙漏里。只要翻转它，夕阳就会多停留一小会儿。','太阳沙漏','atk',
   route('等日落','敌方攻速降低 15%','黄昏的沙漠安静下来，敌人普通攻击频率降低 15%。',{slow:.15}),
   route('翻沙漏','攻击 +38%','全队攻击提高 38%，首领战时限缩为 22 秒。胜利多得一倍星铁。',{atk:.38},{limit:22},{ore:1})],
 ['回声矿车','轨道在眼前分成两条，一条绕着湖边，一条从闪着紫光的山腹里穿过。','紫晶矿灯','ore',
   route('沿湖走','防御 +35%','穿上矿车司机借出的厚外套，全队防御提高 35%。',{def:.35}),
   route('进隧道','暴击伤害 +100%','暴击伤害提高 100%，精英生命增加 32%。胜利多得两倍星铁。',{critDmg:1},{hp:.32},{ore:2})],
 ['水晶乐厅','洞里的晶柱随脚步声一起鸣响。指挥家鼹鼠挥起尾巴，等小猫们加入演奏。','水晶音叉','def',
   route('奏低音','技能伤害 +20%','跟着低沉的和声，技能伤害提高 20%。',{spell:.20}),
   route('奏高音','技能伤害 +60%','技能伤害提高 60%，首领开战多 30% 生命护盾。胜利额外得一颗虹彩石。',{spell:.60},{shield:.30},{gem:5})],
 ['飘雪邮局','雪花落到一封没写地址的信上。隔着松树林，远处有一户人家正亮起灯。','雪松邮票','def',
   route('寄平信','开场冻结 1.5 秒','信使摇响雪铃，开场尝试冻结所有敌人 1.5 秒。精英和首领有抗性。',{freeze:1.5}),
   route('送快件','冻结增伤 +80%','入场冻结全敌 3 秒，冻住时增伤 80%。精英攻速提高 42%，胜利多得一倍焰晶。',{freeze:3,frozen:.80},{haste:.42},{crystal:1})],
 ['冰面夜钓','冰洞里的银鱼围着月亮的倒影游动。旁边的白熊把两套鱼线挪给了小猫。','银冰鱼','food',
   route('慢收线','每 3 秒回血 6%','悠闲地等鱼上钩，每隔 3 秒全队恢复 6% 生命。',{regen:.06}),
   route('钓大鱼','普攻充能 +12','每次普攻多攒 12 点能量，首领技能间隔缩短 38%。胜利多得两倍鱼饼。',{gain:12},{skill:.38},{food:2})],
 ['温泉旅馆','旅店老板端来两盆水。凉的一盆能洗净火山灰，热的一盆还冒着红泡泡。','温泉木桶','hp',
   route('泡凉池','免疫灼烧','带走一瓶清凉泉水，全队免疫灼烧，也能挡住山谷里的岩浆。',{fireproof:true}),
   route('泡热池','半血以下伤害翻倍','队员半血以下伤害翻倍，精英生命提高 22%。胜利额外得一颗绿松石。',{lastStand:1},{hp:.22},{gem:2})],
 ['火山窑房','一窑猫杯等着上釉。小蜥蜴蹲在炉门边，手里举着蓝红两把釉刷。','赤釉猫杯','atk',
   route('涂蓝釉','入场合击至少 35','开战时若合击能量不足 35，立即补到 35。',{burstStart:35}),
   route('烧红釉','入场合击至少 80','开战合击至少 80。首领半血后伤害提高 55%，胜利额外得一颗红曜石。',{burstStart:80},{rage:.55},{gem:0})],
 ['鲸落花圃','一丛会发光的海葵藏在鲸骨间。海马园丁说它们最爱听伙伴们的呼噜声。','夜光海葵','food',
   route('唱小调','普攻吸血 +12%','围着花圃唱小调，全队普通攻击吸血提高 12%。',{drain:.12}),
   route('唱合声','施法全队回血 12%','每次施放技能全队恢复 12% 生命。精英会抽走 18 能量，胜利多得两倍鱼饼。',{chorus:.12},{steal:18},{food:2})],
 ['沉船宝箱','船舱里有只打不开的旧箱子。海流一换方向，箱盖却自己浮了起来。','船长罗盘','ore',
   route('取罗盘','敌防降低 24%','罗盘指出船体薄弱处，敌人防御降低 24%。',{pierce:.24}),
   route('抬箱子','全队攻击 +32%','全队攻击提高 32%，首领多 40% 生命护盾。胜利多得两倍星铁。',{atk:.32},{shield:.40},{ore:2})],
 ['云朵农庄','云田刚下过太阳雨。农夫把花种倒进爪心，一半会发光，一半会蹦跳。','彩虹种子','hp',
   route('种月花','开战生命 +22%','一朵月花落进背包，全队最大生命提高 22%。',{hp:.22}),
   route('种跳豆','普攻连击率 +38%','普通攻击有 38% 额外几率再打一次，精英防御提高 70%。胜利额外得一颗日耀石。',{double:.38},{def:.70},{gem:3})],
 ['风筝广场','风筝线钩住了浮岛的边沿。小猫们沿着绳子往上望，云后头还有另一座岛。','燕子风筝','coin',
   route('放短线','普攻充能 +6','队员每次普通攻击额外获得 6 能量。',{gain:6}),
   route('越云海','全队攻速 +45%','攻速提高 45%。首领战时限缩为 20 秒，胜利多得一倍冒险币。',{haste:.45},{limit:20},{coin:1})],
 ['钟表铺','镇上所有钟表慢了半拍。钟表匠递来两枚发条，要小猫挑一个试试。','黄铜怀表','ore',
   route('调短针','敌方技能推迟 25%','敌人技能的每次蓄力时间延长 25%。',{delay:.25}),
   route('调长针','点击额外攒 5 合击','每次有效点击额外攒 5 合击。精英每 3 秒回复 5% 生命，胜利多得一倍星铁。',{tapCharge:5},{regen:.05},{ore:1})],
 ['末班列车','站台最后一盏灯亮着。列车长说，坐在蒸汽机旁边的乘客可以拉一回汽笛。','镂空车票','def',
   route('乘卧铺','合击充能 +35%','乘着平稳的夜车，合击积攒速度提高 35%。',{charge:.35}),
   route('拉汽笛','施法额外攒 20 合击','每次释放技能多攒 20 合击。首领普攻抽走 15 能量，胜利多得一倍星章。',{castCharge:20},{steal:15},{badge:1})],
 ['许愿天台','屋顶摆满了收集星光的玻璃瓶。每一只都能装下一颗小猫的愿望。','流星许愿瓶','atk',
   route('许小愿','全队暴击率 +15%','流星为愿望盖了印，全队暴击率提高 15%。',{crit:.15}),
   route('许大愿','暴击额外回 15 能量','每次暴击多得 15 能量。精英技能间隔缩短 45%，胜利额外得一颗虹彩石。',{spark:15},{skill:.45},{gem:5})],
 ['鲸背市集','鲸背上的摊位正准备收摊。最后一位摊主用星光包好礼物，只等远行的小猫。','小鲸摆件','coin',
   route('留颗星','施法全队回血 7%','每次施放技能，全队恢复 7% 生命。',{chorus:.07}),
   route('摘星河','合击伤害翻倍','合击伤害翻倍，首领攻击和生命各提高 25%。胜利多得一倍冒险币与星章。',{burst:1},{hp:.25,atk:.25},{coin:1,badge:1})]
].map(([name,story,souvenir,key,safe,risk],id)=>{
 const [title,value]=gifts[key],bonus=title+' +'+(100*value)+'%';
 return {id,map:Math.floor(id/2),step:id%2?6:2,name,story,souvenir,bonus,key,value,choices:[safe,risk,skip]};
});

// Both manual and automatic drafts use these pairings. Keep card numbers
// explicit: a family match alone need not be a useful combination.
const combos=[
 [[3,4,15,16,25,28],[3,4,16,25,28]],
 [[6,8,9],[2,6,8,32]],
 [[1,10,17,31,33],[1,10,17,19,31]],
 [[7,10,11],[4,5]],
 [[2,8,20,21],[26,27,29]],
 [[11,34,35],[11,31,34]],
 [[2,6,8,32],[30]],
 [[8,9,20,21],[0,3,6,15,28]],
 [[2,6,17,32],[12,13,16]],
 [[3,20,22],[3,18,24,28]],
 [[6,14,20],[24,26,29]],
 [[10,25,33],[19,25,31,33]],
 [[19,22,23],[19,22,23]],
 [[6,8,20],[1,3,10,17,31]],
 [[6,8,20],[11,20,21]],
 [[11,34,35],[11,31,34,35]],
 [[0,3,6,15,28],[6,7,8,25,33]],
 [[0,3,28],[3,18,24,29]],
 [[2,6,17,32],[4,15,16,25]],
 [[1,3,10,17,31],[3,4,16,25,28]],
 [[19,20,22],[11,30,34,35]],
 [[11,34,35],[11,25,33,34,35]],
 [[26,27,29],[1,10,24,27,29,31]],
 [[6,7,8,25,33],[11,31,34]]
];
function routeFit(v,k){
 const a=v.run;
 if(!a||a.trial>=0)return false;
 const plan=a.event>=0?{id:a.event,route:a.route}:a.path;
 return !!plan&&!!combos[plan.id]?.[plan.route]?.includes(k);
}

const index=(n,size)=>Number.isInteger(n)&&n>=0&&n<size;
const options=['auto','smart','speed','focus','secondary','loop','farm','policy'];
const none=Object.freeze({});
function waypoint(n){
 if(!Number.isInteger(n)||n<0)return null;
 const step=n%10;
 if(step!==2&&step!==6)return null;
 return events[(Math.floor(n/10)%12)*2+Number(step===6)];
}
function collection(v){
 const result={owned:0,atk:1,hp:1,def:1,coin:1,ore:1,food:1};
 for(const e of events)if(v.souvenirs[e.id]){result.owned++;result[e.key]+=e.value}
 for(const key in gifts)result[key]=Math.round(result[key]*1000)/1000;
 return result;
}
function boostLoot(v,pack){
 const boost=collection(v);
 for(const key of ['coin','ore','food']){
   const total=pack[key]*(boost[key]-1)+v.giftRest[key];
   const extra=Math.floor(total+1e-8);
   v.giftRest[key]=Math.max(0,total-extra);pack[key]+=extra;
 }
}
function plan(v,value){
 if(typeof value!=='object'||!Array.isArray(value?.team)||value.team.length!==3)return null;
 const team=value.team.slice();
 if(new Set(team).size!==3||!team.every(k=>index(k,v.cats.length)&&v.cats[k].open))return null;
 const out={team};
 for(const key of options){
   const n=value[key];
   if(key==='speed')out.speed=[1,2,3].includes(n)?n:1;
   else if(key==='focus')out.focus=index(n,6)?n:-1;
   else if(key==='secondary')out.secondary=out.focus>=0&&n!==out.focus&&index(n,6)?n:-1;
   else if(key==='policy')out.policy=index(n,policies.length)?n:0;
   else out[key]=typeof n==='boolean'?n:key==='auto';
 }
 if(!out.loop)out.farm=false;
 return out;
}
function init(){
 return {policy:0,giftRest:{coin:0,ore:0,food:0},visits:events.map(()=>0),daring:events.map(()=>0),setbacks:events.map(()=>0),
   souvenirs:events.map(()=>false),squads:squadNames.map(()=>null)};
}
function load(v,raw){
 const count=n=>Number.isFinite(n)?Math.min(1e12,Math.max(0,Math.floor(n))):0;
 v.policy=index(raw.policy,policies.length)?raw.policy:0;
 for(const key of Object.keys(v.giftRest)){
   const x=raw.giftRest?.[key];if(Number.isFinite(x)&&x>=0&&x<1)v.giftRest[key]=x;
 }
 for(let i=0;i<events.length;i++){
   v.visits[i]=count(raw.visits?.[i]);
   v.daring[i]=Math.min(v.visits[i],count(raw.daring?.[i]));
   v.setbacks[i]=count(raw.setbacks?.[i]);
   v.souvenirs[i]=raw.souvenirs?.[i]===true||v.daring[i]>0||v.visits[i]>=2;
 }
 v.squads=squadNames.map((_,i)=>plan(v,raw.squads?.[i]));
}
function pathFor(n,route){
 const e=waypoint(n);
 if(!e||!index(route,2))return null;
 return {id:e.id,route,from:n+1,until:n+(e.step===2?2:3)};
}
function restoreRun(v,a,row){
 a.event=-1;a.route=0;a.path=null;
 if(a.trial>=0)return;
 if(a.phase==='pick'){
   const e=waypoint(a.stage);
   if(e){
     a.event=e.id;
     a.route=e.id===row.event&&index(row.route,3)?row.route:v.policy===3?2:0;
     return;
   }
 }
 if(!row.path||a.phase==='loss'||a.phase==='win')return;
 const origin=a.stage-a.stage%10+(a.stage%10<=4?2:6);
 if(origin<a.start)return;
 const path=pathFor(origin,row.path.route);
 if(!path||row.path.id!==path.id||a.stage<path.from||a.stage>path.until)return;
 if(a.stage===path.until&&a.phase!=='fight')return;
 a.path=path;
}
function pathAt(a,stage){
 if(!a||a.trial>=0)return null;
 const path=a.event>=0&&a.phase==='pick'&&stage>a.stage?pathFor(a.stage,a.route):a.path;
 return path&&stage>=path.from&&stage<=path.until?path:null;
}
function buff(a){
 const path=pathAt(a,a.stage);
 return path?events[path.id].choices[path.route].buff:none;
}
function activeRoute(v){
 const a=v.run,p=a&&pathAt(a,a.stage);
 if(!p)return null;
 const e=events[p.id],choice=e.choices[p.route];
 return {...p,name:e.name,brief:choice.brief,desc:choice.desc,remaining:p.until-a.stage+1-Number(a.phase==='pick')};
}
function wait(v){
 const a=v.run;
 if(a.event<0||a.route===2)return .94;
 return !v.visits[a.event]&&!v.setbacks[a.event]?3.8:2.5;
}
function preselect(v,canRisk){
 const a=v.run,id=a.event;
 if(id<0)return;
 if(v.policy===2)a.route=Number(!v.souvenirs[id]&&!v.visits[id]&&!v.setbacks[id]&&canRisk);
 else a.route=v.policy===3?2:v.policy;
 a.drawDelay=wait(v);
}
function commit(a){
 if(a.event<0)return;
 a.path=pathFor(a.stage,a.route);
 a.event=-1;a.route=0;
}
function cancel(v){
 const a=v.run;
 if(a?.path?.route===1)v.setbacks[a.path.id]++;
 if(a){a.path=null;a.event=-1;a.route=0}
}
// Apply the same forecast to actual battles, map previews and restored fights.
// Only a route's last battle receives the extra risk. Safer options can
// weaken all encounters along the route without altering unrelated maps.
function modify(q,p){
 if(!p||q.stage<p.from||q.stage>p.until)return q;
 const choice=events[p.id].choices[p.route],b=choice.buff;
 const h=q.stage===p.until?choice.hazard:none;
 const hp=1+(h.hp||0),atk=1+(h.atk||0),def=(1+(h.def||0))*(1-(b.pierce||0));
 const period=1/((1+(h.haste||0))*(1-(b.slow||0)));
 const interval=(1-(h.skill||0))*(1+(b.delay||0));
 for(const e of q.foes){
   e.def=Math.ceil(e.def*def);
   e.period*=period;e.cd*=period;
   e.interval*=interval;e.charge*=interval;
   if(!e.boss&&!e.elite)continue;
   e.atk=Math.ceil(e.atk*atk);
   e.hp=e.maxHp=Math.ceil(e.maxHp*hp);
   if(h.shield)e.shield+=Math.round(e.maxHp*h.shield);
   if(h.regen)e.routeRegen=h.regen;
   if(h.steal)e.routeSteal=h.steal;
   if(h.rage)e.routeRage=h.rage;
 }
 if(h.limit)q.limit=Math.min(q.limit,h.limit);
 const difficulty=Math.sqrt((hp+(h.shield||0))*atk/period)*(1+(def-1)*.25+(1-interval)*.4+
   (h.regen||0)*2+(h.rage||0)*.25+(h.steal||0)*.006+(h.limit?.18:0));
 q.power=Math.ceil(q.power*difficulty);
 return q;
}
function overlay(q,a){return modify(q,pathAt(a,q.stage))}
function complete(v,loot){
 const a=v.run,p=a.path;
 if(!p||a.stage!==p.until)return null;
 const e=events[p.id],option=e.choices[p.route],reward=option.reward;
 for(const key of ['coin','ore','food','crystal','badge']){
   if(reward[key])loot[key]+=Math.ceil(Math.max(1,loot[key])*reward[key]);
 }
 v.visits[e.id]++;
 if(p.route===1)v.daring[e.id]++;
 const found=!v.souvenirs[e.id]&&(p.route===1||v.visits[e.id]>=2);
 if(found)v.souvenirs[e.id]=true;
 a.path=null;
 return {id:e.id,found,route:p.route,gem:reward.gem};
}
return {events,squadNames,policies,collection,boostLoot,waypoint,pathFor,modify,plan,init,load,restoreRun,buff,activeRoute,
 wait,preselect,commit,cancel,overlay,complete,routeFit};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryQuestEvents;
