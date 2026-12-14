/* 猫爪远征
   Data is numeric and serializable, including the current battle, open
   choices and the RNG state. Neither simulation nor drops need a clock.
   See 远征逻辑接口.md for field names and the public API. */
const FactoryQuest=(()=>{
'use strict';
const Roads=typeof FactoryQuestEvents!=='undefined'?FactoryQuestEvents:require('./quest-events');
const Stars=typeof FactoryQuestCompanions!=='undefined'?FactoryQuestCompanions:require('./quest-companions');
const {events,squadNames,policies,collection,waypoint,activeRoute,routeFit}=Roads;
const capacity=200, reserveCapacity=12, maxCat=600, maxTrain=100, maxStar=6, maxForge=10, maxGem=8, maxRing=300;
const ceiling=1e60, stageCeil=100000;
const colors=['#ff8760','#65e3fe','#90f079','#c6d4ff','#ffcf4c','#eeaeff'];
const families=['赤焰','潮汐','森林','霜月','雷鸣','星光'];
const creatures=[
 ['芽芽团','蜜糖蜂','铃铛菇','苔角鹿王'],
 ['绯纸鹤','团子狸','樱灯笼','花信灵狐'],
 ['夜礼帽','南瓜灵','月光蝠','伯爵夜枭'],
 ['泡泡蟹','帆帽鸥','卷角螺','珊瑚龙虾'],
 ['团刺仙人掌','陶罐精','砂绒鼠','太阳圣甲虫'],
 ['紫晶蛾','棱镜怪','萤石蜗牛','紫晶巨像'],
 ['雪绒兔','冰帽鸟','雪球精','极光白熊'],
 ['灰烬虫','熔岩蜥','火山蛋','红莲巨龙'],
 ['月水母','小丑鱼','灯笼鱼','潮音章王'],
 ['风铃草','青羽雀','奶油云','虹翼飞马'],
 ['发条鸭','黄铜蜂','齿轮蟹','时钟巨人'],
 ['星环团','彗尾鲤','新月兔','银河星鲸']
];
const maps=[
 ['风车草原','践踏全队，半血后长出护盾','顺风，全队治疗 +25%','刚卷好行李，就听见草丛里的铃响。'],
 ['樱花神社','狐火灼烧后排，半血后烧遍全队','落樱，每 5 秒得到 12 能量','山里的团子店今天不开门。'],
 ['月影古堡','吸收全队生命，半血后夺走能量','夜幕，8 秒后怪物吸血','三楼的舞会少了一对舞伴。'],
 ['珊瑚港湾','两次重击前排，半血后夹击后排','海风，每 6 秒得到一层护盾','老船长丢的那只靴子又浮上来了。'],
 ['黄金沙海','沙暴遮住全队，半血后附带眩晕','烈日，双方伤害 +15%','沙丘后面那扇门真的移动了。'],
 ['紫晶洞穴','长出晶盾，半血后震击全队','共鸣，怪物入场带盾','会呼吸的晶簇照亮了石阶。'],
 ['霜松雪岭','冻结生命最高者，半血后震出冰雹','飘雪，每 8 秒冻结前排片刻','别跟着大脚印走，小脚印才通往旅店。'],
 ['熔岩山谷','红莲灼烧全队，半血后怒气加速','岩浆，每 6 秒灼伤双方','山口的石头像一群睡熟的小猫。'],
 ['海底遗迹','触须抽走能量，半血后加倍吸收','深水，怪物防御 +30%','海面沉下去以后，城市又醒了。'],
 ['天空花园','先治疗自身，半血后全速冲撞','云梯，全队攻速 +20%','最后一座空岛没有系绳子。'],
 ['发条王都','钟摆敲击前后排，半血后连敲三次','整点，点击与合击伤害 +60%','整座城等着第十三下钟声。'],
 ['星环之城','星落锁定全队，半血后再生星盾','共振，双方技能蓄力加快','鲸鱼吞走的星星会在这里亮起。']
].map(([name,rule,weather,desc],i)=>({name,boss:creatures[i][3],rule,weather,desc}));
const species=[
 ['治疗最虚弱的同伴','蜂蜜黏住后排，持续扣血','摇响铃铛，短暂眩晕前排'],
 ['折纸飞向后排','为同伴裹上护盾','灯油溅到两只猫身上'],
 ['偷走最满的一格能量','用南瓜壳保护同伴','吸取目标的生命'],
 ['用泡泡保护同伴','滑翔扑向后排','回声震晕攻击最高者'],
 ['让前排中毒','钻进陶罐为同伴疗伤','绕到最后排'],
 ['晶粉使队伍中毒','棱镜聚光，连续两击','晶壳保护全体同伴'],
 ['踢出一团冻雪','眩晕能量最多者','积雪护盾覆盖全队'],
 ['点燃前排','火尾横扫前两排','滚到猫群中爆开'],
 ['水母触手带有毒素','泡泡吸取能量','灯笼闪光击晕后排'],
 ['微风治愈全体','掠过后排连击','蓬松护盾包住同伴'],
 ['旋转发条攻击两次','电流抽走能量','齿轮夹击前排'],
 ['引力场困住全队','彗尾扫过全体','替所有同伴补充护盾']
];
const mobs=creatures.flatMap((row,k)=>row.map((name,i)=>({name,desc:i===3?maps[k].rule:species[k][i]})));
// Baseline vitality, attack, defence, attack interval, crit, energy gain.
const heroes=[
 ['橘子','熔炉队长','守护','橘焰扑击','重击目标，点燃 4 秒并给自己护盾','生命不足一半时减伤 25%',0,326,23,12,1.22,.09,19],
 ['薄荷','潮音医师','支援','清凉水花','水花伤敌，治疗全队并驱散持续伤害','治疗量提高 25%',0,206,19,6,1.08,.08,16],
 ['乌龙','苔原猎手','输出','青叶回旋','落叶命中全体，附加 5 秒中毒','对中毒的敌人造成 35% 额外伤害',0,232,28,7,1.02,.14,17],
 ['桃酥','雪糖守望','守护','奶霜雪人','冻结最强的怪物，给全队加盾','开战时全队得到 8% 生命护盾',3,346,21,14,1.28,.08,23],
 ['可可','暴风信使','输出','弹跳闪电','闪电追击敌人 4 次，可重复命中','每次暴击额外获得 8 能量',6,184,29,6,.87,.22,14],
 ['布丁','落星旅人','支援','流星糖','灿星落下，全队获得 22 能量','在队时，合击积攒速度提高 30%',9,225,25,7,1.08,.12,18],
 ['奶油','焙火师','输出','焦糖喷发','热糖洒遍全体，点燃敌人 5 秒','普通攻击也会灼烧 2 秒',12,213,31,6,1.12,.14,17],
 ['团子','竹泉拳师','守护','泉水翻涌','击晕前排，并为生命最低的猫治疗','当前护盾存在时减伤 28%',16,365,21,14,1.23,.08,20],
 ['小雪','松林医师','支援','雪松祝福','治疗全队，复起本关首个倒下的同伴','开战时队友获得 15 能量',21,223,21,8,1.12,.07,19],
 ['灯芯','月光使者','输出','极光风暴','寒光席卷战场，冰冻全体敌人','攻击被冻住的敌人必定暴击',27,215,30,7,1.12,.14,16],
 ['波子','鸣雷术士','支援','感应回路','电击全体并补充 22 点合击','普通攻击每 4 次追加小闪电',33,226,25,7,1.02,.11,17],
 ['金穗','金冠守卫','守护','王冠落星','召唤护盾，按自身生命重击全体','每次释放技能，小队恢复 8% 生命',40,369,22,15,1.34,.12,22],
 ['海盐','风帆大厨','支援','热汤开席','驱散中毒并治疗全队，点燃目标','每次过关，队员额外恢复 15% 生命',47,242,24,9,1.03,.11,18],
 ['珍珍','逐浪斗士','输出','明珠连跳','水珠连击目标 5 次，末击回复自身','普通攻击自带 18% 吸血',54,238,30,8,.92,.17,14],
 ['柚子','花果园长','守护','藤蔓摇篮','藤蔓缠住全体，附毒并为自己加盾','每次普攻回复自身 3% 生命',61,369,22,15,1.29,.10,21],
 ['啵啵','寒潮歌手','支援','泡沫月光','冰冻全体，移除友方灼烧与中毒','在队时，冰冻延长 35%',70,238,25,8,1.01,.11,17],
 ['金钩','雷鸣侦探','输出','霹雳夺宝','三次重击最虚弱的敌人','在队时，战斗冒险币与星铁 +20%',80,219,33,7,1.01,.21,17],
 ['鲸宝','星海旅客','输出','星海鲸歌','星雨追击全体，合击蓄满时伤害翻倍','每次合击后，全队额外得 18 能量',90,264,32,9,1.05,.16,18]
].map(([name,role,style,skill,desc,trait,unlock,hp,atk,def,period,crit,gain],i)=>({name,role,style,skill,desc,trait,unlock,fam:i%6,hp,atk,def,period,crit,gain}));
const resources={coin:'冒险币',ore:'星铁',crystal:'焰晶',food:'鱼饼',badge:'星章'};
const trials=[
 ['首领擂台',0,10,3,'连战三位首领，入场带六层祝福','擂台边的观众席上，排满了捧着鱼饼的仓鼠。','每层全队攻击 +2.5%',6],
 ['萤火森林',2,20,6,'六波精英，波间不自动回血或复起','微光停在肩头，等你穿过林间的六道门。','每层全队生命 +3%',4],
 ['流星高塔',5,30,4,'每波限时 12 秒，敌人技能加速','星星每十二秒滑过一次窗台。','每层防御 +5%，战斗币与星铁 +1%',5]
].map(([name,fam,unlock,rounds,detail,desc,bonus,starter])=>({name,fam,unlock,rounds,detail,desc,bonus,starter}));
const trialBoost=(v,k)=>1+[.025,.03,.05][k]*v.trials[k];
const trialLimit=10000;
const affixes=[
 ['招财','多 20% 生命，过关得双倍币和额外宝石'],
 ['坚甲','开战时获得 35% 生命护盾'],
 ['迅捷','攻击和技能间隔缩短 30%'],
 ['暴怒','低于半血时伤害增加 60%'],
 ['回春','每 3 秒恢复 5% 生命'],
 ['寒霜','每次释放技能时额外冻住前排 1 秒'],
 ['星蚀','普通攻击命中后抽走目标 10 能量']
].map(([title,trait])=>({title,trait}));
const slots=['帽子','围巾','外衣','靴子','护符','铃铛'];
const sets=[
 ['赤焰','攻击 +18%','暴击伤害 +45%','普通攻击附加 3 秒灼烧'],
 ['潮汐','生命 +22%','治疗与吸血量 +50%','技能为队伍回复 10% 生命'],
 ['森林','防御 +35%','生命 +30%','每次普攻恢复 4% 自身生命'],
 ['霜月','攻速 +20%','暴击率 +15%','技能冻结所有敌人 1.2 秒'],
 ['雷鸣','暴击率 +12%','技能伤害 +45%','暴击获得 12 点额外能量'],
 ['星光','初始能量 +25','攻击 +27%','普攻额外积攒 5 点合击']
].map(([name,two,four,six])=>({name,two,four,six}));
const ranks=['普通','精良','稀有','史诗','传说','神话'];
const rarity=['#d8cedc','#89ee96','#68d3ff','#e19aff','#ffcd58','#ff787a'];
const mods=[
 ['坚韧','生命 +35%'],['勇气','攻击 +35%'],['铁壁','防御 +50%'],
 ['鹰眼','暴击率 +4%'],['锐意','暴击伤害 +16%'],['风行','攻速 +6%'],['甘露','吸血 +4%'],
 ['晨曦','攻击和生命 +25%'],['永夜','防御 +35%，攻速 +4%']
].map(([name,desc])=>({name,desc}));
const gems=[
 ['红曜石','攻击','#ff765d'],['海蓝石','防御','#67beff'],['绿松石','生命','#86f391'],
 ['日耀石','暴击','#ffd965'],['紫晶石','攻速','#db9ffa'],['虹彩石','全属性','#f4baec']
].map(([name,desc,color])=>({name,desc,color}));
const resonance=[
 '3 点攻击 +18%，5 点灼烧增伤 40%',
 '3 点生命 +20%，5 点每次技能回复全队 6%',
 '3 点防御 +25%，5 点普攻吸血 +12%',
 '3 点攻速 +18%，5 点普通攻击有 15% 概率冻结',
 '3 点暴击 +12%，5 点暴击伤害 +60%',
 '3 点初始能量 +20，5 点合击伤害翻倍'
];
const seventh=['普攻点燃并多结算一次灼烧','过量治疗转为等额护盾','有护盾时减伤 35%','冰冻时每秒受到最高攻击 75% 的伤害','暴击回复自身 9 能量','合击为全队回复 40 能量'];
const duos=[
 [0,1,'暖泉','每次灼烧为最虚弱者回复 3% 生命'],
 [0,2,'焚藤','灼烧与中毒伤害提高 60%'],
 [0,3,'融冰','击中冰冻目标时点燃 4 秒'],
 [0,4,'雷火','暴击点燃敌人 4 秒'],
 [0,5,'流火','合击点燃全场 6 秒'],
 [1,2,'苔泉','实际治疗量的 40% 转为额外护盾'],
 [1,3,'冰泉','释放技能时解除全队眩晕'],
 [1,4,'雷雨','暴击为最虚弱者回复 4% 生命'],
 [1,5,'星潮','合击为全队回复 24% 生命'],
 [2,3,'霜藤','每 3 秒冻结中毒敌人 1.5 秒'],
 [2,4,'雷木','持有护盾时暴击率提高 25%'],
 [2,5,'星树','合击为全队提供 20% 生命护盾'],
 [3,4,'冰雷','攻击冰冻目标必定暴击'],
 [3,5,'寒星','合击的基础冻结时长增至 3 秒'],
 [4,5,'星闪','每次暴击额外积攒 4 点合击']
].map(([i,j,name,desc])=>({i,j,name,desc}));
const resonanceSteps=resonance.map((s,k)=>[...s.split('，'),'7 点'+seventh[k]]);
const cards=[
 ['落日之爪','全队攻击 +20%','暴击伤害再 +50%'],
 ['焰灵呼唤','技能伤害 +30%','技能点燃所有敌人 4 秒'],
 ['燃烧屏障','开战时获得 12% 生命护盾','每场首次濒危，自动获得半管护盾'],
 ['热力锅炉','狂热，普攻速度 +15%','普攻有 30% 概率再打一次'],
 ['火花四溅','普攻 20% 概率点燃 4 秒','灼烧对相邻敌人造成一半伤害'],
 ['凤凰尾羽','对燃烧目标伤害 +30%','攻击燃烧目标额外回复 12 能量'],
 ['浪花重击','生命过半时伤害 +25%','生命不满一半时伤害翻倍'],
 ['雨滴低语','治疗量 +35%','治疗时为队员附加 8% 护盾'],
 ['泡泡城堡','全队最大生命 +20%','开战时全队生命完全回复'],
 ['甘露','过关时额外回复 18% 生命','普攻时再回复 4% 生命'],
 ['洁净溪流','技能释放后为全队治疗 5%','释放者额外恢复 25 能量'],
 ['潮起潮落','合击为全队回复 15% 生命','合击可复起倒下的队友'],
 ['毒藤猛击','对中毒目标伤害 +30%','对普通目标也额外增伤 40%'],
 ['灵树花粉','技能额外施毒 5 秒，毒伤 +35%','毒伤翻倍'],
 ['橡树年轮','全队防御 +35%','开战获得 28% 生命护盾'],
 ['巧克力豆','普通攻击吸血 +8%','普通攻击再获得 6 能量'],
 ['寄生种子','普攻 22% 概率使敌人中毒 4 秒','毒伤持续时间翻倍'],
 ['大地回响','技能为自己附加 12% 生命护盾','技能也保护相邻队友'],
 ['雪崩','对首领及精英伤害 +28%','攻击首领时必定暴击'],
 ['冰晶螺旋','技能附带 0.6 秒冻结','冻结同时造成一次额外打击'],
 ['冰块枕头','每层使全队受伤减少 10%','降低全队受控时间 60%'],
 ['温暖围巾','低于半血时减伤 15%','受到攻击后回复 5% 生命'],
 ['风雪前哨','开战冻结敌人 1 秒','敌人出场时损失 15% 生命'],
 ['极光小径','攻击受控目标增伤 45%','受控目标遭攻击时再得合击'],
 ['蓝色闪电','暴击率 +10%','每次技能后下一次普攻必暴击'],
 ['电光回路','每次普攻额外恢复 4 能量','开战立刻满能量'],
 ['充能护罩','每次暴击附加 4% 生命护盾','同时保护最虚弱的队友'],
 ['滚滚雷鸣','暴击伤害 +35%','暴击额外获得 7 合击'],
 ['疾风骤雨','普通攻击 12% 概率连击','连击伤害翻倍'],
 ['雷霆万钧','暴击时追加 25% 伤害','追加伤害波及全体'],
 ['星河投影','主动点击伤害 +60%','点击命中后再追加一次'],
 ['流星轨道','技能额外积攒 9 合击','技能额外积攒 18 合击'],
 ['守护星','开战时附加 15% 生命护盾','开战护盾可抵御一次控制'],
 ['繁星点点','开战初始能量 +18','每 5 秒恢复 24 能量'],
 ['星穹逆转','合击积攒速度 +25%','开战即有半管合击'],
 ['星海无垠','合击伤害 +45%','合击后保留 50 合击']
].map(([name,desc,plus],i)=>({name,fam:Math.floor(i/6),desc,plus}));

// Persistence and transactions. All currency mutations use the same caps.
const within=(x,lo=0,hi=ceiling)=>Math.max(lo,Math.min(hi,x));
const real=(x,max=ceiling,base=0)=>Number.isFinite(x)?within(x,0,max):base;
const int=(x,max=ceiling,base=0)=>Math.floor(real(x,max,base));
const index=(n,sz)=>Number.isInteger(n)&&n>=0&&n<sz;
const exists=(n,length)=>index(n,length)?n:-1;
const arr=(n,f=()=>0)=>Array.from({length:n},(_,i)=>f(i));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const len=xs=>xs.filter(Boolean).length;
const active=v=>!!v.run&&(v.run.phase==='fight'||v.run.phase==='pick');
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const blank=()=>({coin:0,ore:0,crystal:0,food:0,badge:0});
const shorten=n=>n<10000?String(Math.floor(n)):n<1e8?(Math.floor(n/1000)/10)+'万':n<1e12?(Math.floor(n/1e7)/10)+'亿':n.toExponential(1).replace('+','');
function rnd(v){
 let n=v.seed|0;n^=n<<13;n^=n>>>17;n^=n<<5;
 v.seed=(n>>>0)||35499;
 return v.seed/4294967296;
}
const take=(v,a)=>a[Math.floor(rnd(v)*a.length)];
const emit=(g,type,detail={})=>g.send?.('quest',{type,...detail});
function fail(g,reason){g.qError=reason;return false}
function message(g,type,text,extra={},remember=true){
 const v=g.s.quest;
 g.qError='';
 if(remember){v.log.unshift(text);v.log.length=Math.min(v.log.length,24)}
 emit(g,type,{text,...extra});
 return true;
}
function note(a,txt){
 a.notes.unshift(txt);if(a.notes.length>5)a.notes.pop();
}
const can=(v,cost)=>!!cost&&Object.keys(cost).every(k=>Number.isFinite(cost[k])&&cost[k]>=0&&v[k]>=cost[k]);
const costText=cost=>cost?Object.entries(cost).filter(([,n])=>n>0).map(([k,n])=>shorten(n)+' '+(resources[k]||{xp:'经验',fish:'鱼干',sky:'星砂',dew:'星露',shards:'灵晶'}[k]||k)).join('  ')||'免费':'已满级';
function grant(v,pack){
 for(const [key,n] of Object.entries(pack))v[key]=within((v[key]||0)+n);
}
function pay(v,cost){
 for(const [key,n] of Object.entries(cost))v[key]=Math.max(0,v[key]-n);
}
function bill(v,count,next){
 let n=0;const cost={};
 if(count===Infinity)count=1000;
 if(!Number.isInteger(count)||count<1)count=1;
 const unit=next(0);
 if(!can(v,unit))return {n:0,cost:unit,can:false};
 while(n<count){
   const c=next(n);
   if(!c||Object.keys(c).some(key=>(cost[key]||0)+c[key]>v[key]))break;
   grant(cost,c);n++;
 }
 return {n,cost,can:n>0};
}
function gemText(color,level){
 if(!gems[color]||!index(level-1,maxGem))return '';
 const d=gemStat(color,level);
 if(color===5)return '攻 +'+d.atk+'  防 +'+d.def+'  生 +'+d.hp;
 if(color===3||color===4)return gems[color].desc+' +'+Math.round(1000*(d.crit||d.haste))/10+'%';
 return gems[color].desc+' +'+[d.atk,d.def,d.hp][color];
}
function gemStat(color,l){
 const scale=1.68**(l-1);
 if(color===0)return {atk:Math.round(scale*5)};
 if(color===1)return {def:Math.round(scale*5)};
 if(color===2)return {hp:Math.round(scale*56)};
 if(color===3)return {crit:.018+.009*l};
 if(color===4)return {haste:.025+.016*l};
 return {atk:Math.round(3*scale),def:Math.round(2*scale),hp:Math.round(32*scale)};
}
const sockets=m=>1+Math.floor(m.rank/2);
const maxLevel=m=>10+10*m.rank;
const namedSlots=[
 ['狐耳帽','绯围巾','营火衣','火花靴','太阳符','余烬铃'],
 ['浪花帽','船长巾','雨披','飞鱼靴','贝壳坠','海螺铃'],
 ['花冠','藤蔓巾','苔藓衣','树根靴','橡果坠','风叶铃'],
 ['雪帽','雪绒巾','极光袍','冰晶靴','月桂坠','霜花铃'],
 ['疾风帽','雷云巾','闪电衣','飞驰靴','响雷坠','电光铃'],
 ['星冠','夜幕巾','银河袍','流星靴','星盘坠','许愿铃']
];
const itemName=m=>m?sets[m.set].name+'·'+namedSlots[m.set][m.slot]:'未装备';
const item=(v,id)=>id>0?v.items.find(m=>m.id===id):undefined;
function forgeItem(v,set,slot,rank,mod){
 const m={id:v.nextId++,set,slot,rank,level:1,forge:0,mod:mod??Math.floor(rnd(v)*mods.length),gems:[null,null,null],owner:-1,lock:false};
 v.items.push(m);return m;
}
// Rune grades stay on the physical piece. The gem arrangement follows a
// transfer and is re-evaluated from the new sockets, without cached stats.
const etchSteps=[
 [2,10,3,300,36,4],[3,18,5,1100,78,10],[4,28,7,4500,155,22],
 [4,40,9,16000,300,48],[5,55,10,48000,540,95]
];
const prismArts=[
 ['余火',n=>'追击目标，造成 '+n*6+'% 攻击伤害'],
 ['甘泉',n=>'全队恢复 '+(n*.4).toFixed(1)+'% 生命'],
 ['青苔',n=>'最虚弱的同伴加 '+(n*.85).toFixed(1)+'% 生命护盾'],
 ['月晕',n=>'冻结最强敌人 '+(n*.085).toFixed(2)+' 秒'],
 ['蓄雷',n=>'自身回能 '+n+' 点'],
 ['星河',n=>'合击蓄力 +'+(n*.65).toFixed(1)]
];
function facet(m){
 const lv=m.etch||0;
 let n=0,seen=0,same=false;
 for(const z of m.gems)if(z){const bit=1<<z.color;same||=!!(seen&bit);seen|=bit;n++}

 const amp=same?(n===3&&!(seen&(seen-1))?24:12)+lv*6:0;
 const rainbow=n>=2&&!same?n-1+lv:0;
 return {n,same,amp,rainbow,name:same?'同辉':rainbow?'虹光':'未共鸣'};
}
function etchCost(lv){
 const a=etchSteps[lv];
 return a?{coin:a[3],ore:a[4],crystal:a[5]}:null;
}
function etchQuote(v,id){
 const m=item(v,id);
 if(!m)return {can:false,reason:'请先选择装备'};
 const lv=m.etch||0,step=etchSteps[lv],cost=etchCost(lv);
 const effect=facet(m),next=facet({...m,etch:Math.min(lv+1,etchSteps.length)});
 let reason='';
 if(!step)reason='铭刻已满';
 else if(m.rank<step[0]||m.level<step[1]||m.forge<step[2])reason='需要 '+ranks[step[0]]+' · Lv.'+step[1]+' · 锻炼 +'+step[2];
 else if(!can(v,cost))reason='还差 '+costText(Object.fromEntries(Object.entries(cost).map(([k,n])=>[k,Math.max(0,n-v[k])])));
 return {effect,next,lv,cost,reason,can:!reason};
}
function etch(g,id){
 const v=g.s.quest,q=etchQuote(v,id);
 if(!q.can)return fail(g,q.reason);
 pay(v,q.cost);
 const m=item(v,id);m.etch=q.lv+1;m.cultivated=true;
 sync(v);return message(g,'upgrade',itemName(m)+'  ·  铭刻 '+m.etch+' 阶',{id});
}
function facetCast(g,i){
 const v=g.s.quest,a=v.run,c=a.heroes[i],p=c.prisms;
 if(p[0])strike(g,i,target(a),c.atk*.06*p[0],0,true);
 if(p[1])for(const j of living(a.heroes))heal(g,i,j,a.heroes[j].maxHp*.004*p[1]);
 if(p[2]){
   const j=weak(a.heroes);
   if(j>=0)shield(g,i,j,a.heroes[j].maxHp*.0085*p[2],true);
 }
 if(p[3])freeze(v,a.foes[strongest(a.foes)],.085*p[3]);
 if(p[4])addEnergy(c,p[4]);
 if(p[5])charge(v,p[5]*.65);
}
function itemStats(m,res){
 const out={atk:0,hp:0,def:0,crit:0,critDmg:0,haste:0,lifesteal:0,power:0};
 if(!m)return out;
 const f=1.82**m.rank*(1+(m.level-1)*.095)*(1+.18*m.forge+.012*m.forge*m.forge);
 const [atk,hp,def]=[[1.4,39,2.7],[2.6,23,1.4],[1.2,65,3.2],[1.7,31,1.6],[3.5,23,1.2],[3.8,9,.7]][m.slot];
 out.atk=atk*f;out.hp=hp*f;out.def=def*f;
 if(m.slot===3)out.haste=.04+.008*m.rank;
 if(m.slot===4)out.crit=.02+.005*m.rank;
 if(m.slot===5)out.critDmg=.08+.015*m.rank;
 switch(m.mod){
   case 0:out.hp*=1.35;break;
   case 1:out.atk*=1.35;break;
   case 2:out.def*=1.5;break;
   case 3:out.crit+=.04;break;
   case 4:out.critDmg+=.16;break;
   case 5:out.haste+=.06;break;
   case 6:out.lifesteal=.04;break;
   case 7:out.atk*=1.25;out.hp*=1.25;break;
   case 8:out.def*=1.35;out.haste+=.04;break;
 }
 res??=facet(m);
 for(const gem of m.gems)if(gem){
   const boost=gemStat(gem.color,gem.level);
   if(res.amp)for(const k of Object.keys(boost))boost[k]*=1+res.amp/100;
   grant(out,boost);
 }
 for(const k of ['atk','hp','def'])out[k]=Math.round(out[k]);
 out.power=Math.round((out.atk*4+out.hp*.23+out.def*2)*(1+out.crit+out.critDmg*.4+out.haste+out.lifesteal*1.5));
 return out;
}
const bonus=v=>1+.02*Math.min(v.cleared,120)+.06*Math.floor(v.cleared/10)+.01*v.cats.reduce((n,c)=>n+c.star,0);
function refresh(g){
 g.questBoost=bonus(g.s.quest);g.worth*=g.questBoost;
}
// A technique augments the normal skill. Rank comes from the same cat's
// levels, stars and expedition victories. Swapping never spends a resource.
const lessons=[8,35,100,240,520];
const experience=c=>Math.max(0,c.level-1)+8*c.star+c.victory;
const expertise=c=>lessons.reduce((lv,min)=>lv+Number(experience(c)>=min),0);
const arts=[
 [['引火','点燃所有敌人 # 秒',l=>2+l],['暖炉','最虚弱同伴获得 # 生命护盾',l=>(7+3*l)+'%']],
 [['回春','最虚弱同伴额外恢复 # 生命',l=>(10+3*l)+'%'],['泉涌','为其他同伴各补充 # 点能量',l=>6+3*l]],
 [['青藤','对最虚弱敌人追加 # 攻击伤害',l=>(65+35*l)+'%'],['麻痹','中毒目标眩晕 # 秒',l=>(.5+.2*l).toFixed(1)]],
 [['冰塔','为自己额外添加 # 生命护盾',l=>(12+4*l)+'%'],['霜线','冻结所有敌人 # 秒',l=>(.8+.3*l).toFixed(1)]],
 [['回闪','对当前目标追加 # 次半力雷击',l=>l+1],['迅捷','全队普攻剩余等待缩短 #',l=>(20+10*l)+'%']],
 [['双星','额外积攒 # 点合击',l=>6+4*l],['余辉','全队获得 # 生命护盾',l=>(4+2*l)+'%']],
 [['拔丝','灼烧敌人立即受到 # 攻击伤害',l=>(40+25*l)+'%'],['炉心','按灼烧目标数，每只回复自己 # 能量',l=>4+2*l]],
 [['泉眼','前排获得 # 生命护盾',l=>(10+4*l)+'%'],['冲浪','击中最后排敌人并眩晕 # 秒',l=>(1+.4*l).toFixed(1)]],
 [['雪芽','解除全队眩晕并回复 # 生命',l=>(2+2*l)+'%'],['青松','生命低于一半的同伴获得 # 生命护盾',l=>(15+5*l)+'%']],
 [['碎冰','对冻结目标追加 # 攻击伤害',l=>(30+18*l)+'%'],['极夜','最强敌人额外冻结 # 秒',l=>(1+.5*l).toFixed(1)]],
 [['感电','再电击攻击最高的敌人 # 次',l=>l+1],['磁场','持盾同伴额外获得 # 能量',l=>10+5*l]],
 [['金冠','按自身生命的 # 追击最强敌人',l=>(6+3*l)+'%'],['加冕','让攻击最高的同伴下次普攻必暴，能量 +#',l=>8+3*l]],
 [['热汤','解除所有眩晕，最低血量者再回复 # 生命',l=>(5+3*l)+'%'],['辣味','全体敌人灼烧 # 秒',l=>2+l]],
 [['潮拳','追加 # 次半力水珠连击',l=>l+1],['珍珠','同伴各获得 # 生命护盾',l=>(5+2*l)+'%']],
 [['缠绕','中毒目标受到 # 攻击伤害',l=>(35+20*l)+'%'],['扎根','按自身防御的 # 为全队加盾',l=>(100+30*l)+'%']],
 [['安眠','使全体敌人的技能蓄力推迟 # 秒',l=>(.25+.18*l).toFixed(2)],['和声','全队恢复 # 生命并解除眩晕',l=>(4+2*l)+'%']],
 [['追索','追击残血目标，半血以下伤害翻倍，基础 #',l=>(60+24*l)+'%'],['藏金','下次普攻必暴，合击 +#',l=>6+3*l]],
 [['潮鸣','全体追击造成 # 攻击伤害，合击满时翻倍',l=>(45+18*l)+'%'],['归航','本次合击每满 25 点，全队回复 # 能量',l=>2+l]]
];
function styleInfo(v,k,id=v.cats[k]?.art){
 const c=v.cats[k],d=arts[k]?.[id];
 if(!c||!d)return null;
 const lv=expertise(c),line=n=>d[1].replace('#',d[2](n));
 return {name:d[0],lv,desc:line(lv||1),next:lv<lessons.length?line(lv+1):'',active:c.art===id};
}
function setArt(g,k,id){
 const v=g.s.quest,c=v.cats[k];
 if(!index(k,heroes.length)||!c.open||!index(id,2))return fail(g,'请先选择已经加入队伍的伙伴');
 if(!expertise(c))return fail(g,'熟练度达到 '+lessons[0]+' 点后开启');
 if(v.run?.phase==='fight'&&v.team.includes(k))return fail(g,'等到选祝福或本次远征结束后可以换招');
 c.art=id===c.art?-1:id;
 return message(g,'equip',heroes[k].name+'  ·  '+(c.art<0?'恢复原招式':'选用「'+arts[k][id][0]+'」'),{k});
}
function catState(k){
 return {open:k<3,level:1,xp:0,star:0,art:-1,victory:0,train:[0,0,0],gear:arr(6)};
}
function defaults(){
 const v={version:1,...blank(),...Roads.init(),spirits:Stars.init(),coin:120,ore:12,food:8,crystal:2,badge:1,seed:0xAC7379B1,nextId:1,
  known:false,team:[0,1,2],cats:heroes.map((_,k)=>catState(k)),items:[],reserve:[],gems:arr(6,()=>arr(maxGem)),
  stage:0,cleared:0,kills:0,bosses:0,runs:0,trials:arr(trials.length),ring:0,lucky:0,book:arr(mobs.length),found:cards.map(()=>false),log:[],speed:1,
 auto:true,smart:false,focus:-1,secondary:-1,loop:false,farm:false,recycle:-1,patrol:0,patrolBank:blank(),patrolRest:blank(),claimed:tasks.map(()=>false),
  collected:0,forged:0,merged:0,refined:0,crafted:0,scrapped:0,highest:0,picks:0,patrolTaken:0,rounds:0,perfect:0,taps:0,run:null};
 // A spare charm permits immediate gear and socket experiments.
 for(let i=0;i<3;i++){
   const m=forgeItem(v,i,[2,5,1][i],0,[0,3,1][i]);
   m.owner=i;v.cats[i].gear[m.slot]=m.id;
 }
 forgeItem(v,0,4,0,1);v.gems[0][0]=3;v.gems[2][0]=1;
 return v;
}
function unlockCat(v,s,k){
 const cat=v.cats[k],seen=[s.seen,s.nightSeen,s.seaSeen][Math.floor(k/6)]??-1;
 if(cat.open||v.cleared<heroes[k].unlock&&k%6>seen)return false;
 cat.open=true;
 cat.level=Math.max(cat.level,Math.min(maxCat,1+Math.floor(v.cleared*.72)),Math.floor(Math.max(...v.cats.map(c=>c.level))*.75));
 return true;
}
function unlock(g){
 const v=g.s.quest;
 for(let k=0;k<18;k++)unlockCat(v,g.s,k);
 if(v.cleared&&!Stars.open(v,v.spirits.id))v.spirits.id=0;
 return true;
}
function option(g,key,value){
 const v=g.s.quest;
 if(['auto','smart','known','loop','farm'].includes(key)&&typeof value==='boolean'){
   v[key]=value;
   if(key==='loop'&&!value)v.farm=false;
   if(key==='farm'&&value)v.loop=true;
 }
 else if(key==='speed'&&[1,2,3].includes(value))v.speed=value;
 else if(key==='focus'&&(value===-1||index(value,6))){
   v.focus=value;
   if(value<0||v.secondary===value)v.secondary=-1;
 }
 else if(key==='secondary'&&(value===-1||index(value,6)&&value!==v.focus&&v.focus>=0))v.secondary=value;
 else if(key==='policy'&&index(value,policies.length)){
   v.policy=value;
   if(v.run?.phase==='pick'&&v.run.event>=0)prepareRoute(v);
 }
 else if(key==='recycle'&&(value===-1||index(value,5)))v.recycle=value;
 else if(key==='stage'&&index(value,v.cleared+1))v.stage=value;
 else return fail(g,'选项无效');
 g.qError='';return true;
}
const need=level=>Math.floor(18+level*7+.32*level**2);
function catAt(c,op,i,n){
 if(op==='level'){
   const lv=c.level+n;
   return lv<maxCat?{coin:Math.floor(30+5*lv+.9*lv*lv)}:null;
 }
 if(op==='train'&&index(i,3)){
   const lv=c.train[i]+n;
   return lv<maxTrain?{coin:15+lv*7,food:1+Math.floor(lv*.6)}:null;
 }
 if(op==='star'){
   const star=c.star+n;
   return star<maxStar?{coin:120*3**star,badge:[2,5,11,20,35,60][star]}:null;
 }
 return null;
}
const catCost=(v,k,op,i=0)=>v.cats[k]?.open?catAt(v.cats[k],op,i,0):null;
const catQuote=(v,k,op,i=0,count=1)=>bill(v,count,n=>v.cats[k]?.open?catAt(v.cats[k],op,i,n):null);
function raise(g,k,op,i=0,count=1){
 const v=g.s.quest,c=v.cats[k],q=catQuote(v,k,op,i,count);
 if(!c?.open)return fail(g,'这位伙伴还未加入');
 if(!q.can)return fail(g,q.cost?'需要 '+costText(q.cost):'已经达到上限');
 pay(v,q.cost);
 if(op==='train')c.train[i]+=q.n;
 else c[op]+=q.n;
 if(c.level===maxCat)c.xp=0;
 if(op==='star'){g.refresh?.();g.motion?.()}
 sync(v);
 return message(g,'level',heroes[k].name+'  '+(op==='star'?'升到 '+c.star+' 星':op==='level'?'升至 Lv.'+c.level:['攻击','生命','防御'][i]+'训练 +'+q.n),{k});
}
function deploy(g,k,i){
 const v=g.s.quest;
 if(active(v))return fail(g,'本次远征结束后可以换队员');
 if(!index(k,heroes.length)||!v.cats[k]?.open||!index(i,3))return fail(g,'伙伴或站位未解锁');
 const old=v.team.indexOf(k);
 if(old===i)return fail(g,'伙伴已在这个位置');
 if(old>=0)v.team[old]=v.team[i];
 v.team[i]=k;
 return message(g,'equip',heroes[k].name+'已在'+['前排','中排','后排'][i]+'就位',{k});
}
function saveSquad(g,i){
 const v=g.s.quest;
 if(!index(i,squadNames.length))return fail(g,'请选择一套队伍方案');
 const plan=Roads.plan(v,v);
 if(!plan)return fail(g,'当前队伍不可保存');
 plan.spirit=v.spirits.id;
 plan.arts=plan.team.map(k=>v.cats[k].art);
 v.squads[i]=plan;
 return message(g,'equip','已保存「'+squadNames[i]+'」的阵容与远征偏好');
}
function loadSquad(g,i){
 const v=g.s.quest;
 if(active(v))return fail(g,'本次远征结束后可以切换队伍方案');
 if(!index(i,squadNames.length))return fail(g,'请选择一套队伍方案');
 const plan=Roads.plan(v,v.squads[i]);
 if(!plan)return fail(g,'此方案为空或包含尚未加入的伙伴');
 // A post-victory countdown belongs to the last party, not to this plan.
 if(v.run?.phase==='win'&&v.loop!==plan.loop)v.run.restart=2.5;
 Object.assign(v,plan);
 const stored=v.squads[i].arts;
 if(stored)plan.team.forEach((k,j)=>{v.cats[k].art=expertise(v.cats[k])&&index(stored[j],2)?stored[j]:-1});
 if(Stars.open(v,v.squads[i].spirit))v.spirits.id=v.squads[i].spirit;
 return message(g,'equip','已换上「'+squadNames[i]+'」  '+v.team.map(k=>heroes[k].name).join(' · '));
}
function clearSquad(g,i){
 const v=g.s.quest;
 if(!index(i,squadNames.length)||!v.squads[i])return fail(g,'这个位置尚未保存方案');
 v.squads[i]=null;
 return message(g,'equip','已清空「'+squadNames[i]+'」，当前队伍保持不变');
}
function squadPower(v,i){
 const plan=index(i,squadNames.length)&&v.squads[i];
 if(!plan)return 0;
 const state=Stars.open(v,plan.spirit)?{...v,spirits:{...v.spirits,id:plan.spirit}}:v;
 return sum(plan.team.map(k=>compute(state,k).power));
}
function itemAt(m,op,n){
 if(!m)return null;
 if(op==='level'){
   const lv=m.level+n;
   return lv<maxLevel(m)?{coin:Math.floor((12+lv*3+.52*lv**2)*(1+m.rank*.9)),ore:1+Math.floor((lv+m.rank)*.53)}:null;
 }
 if(op==='forge'){
   const f=m.forge+n;
   return f<maxForge?{coin:Math.round(45*1.73**f),ore:6+f*4,crystal:1+Math.floor(f/2)}:null;
 }
 if(op==='ascend'){
   const r=m.rank+n;
   return r<5?{coin:Math.round(180*3**r),ore:[12,25,48,85,165][r],crystal:[2,5,12,24,55][r]}:null;
 }
 if(op==='reroll')return {coin:55+40*m.rank,ore:3+2*m.rank};
 return null;
}
const itemCost=(v,id,op)=>itemAt(item(v,id),op,0);
function itemQuote(v,id,op,count=1){
 const m=item(v,id);
 return bill(v,op==='reroll'?1:count,n=>itemAt(m,op,n));
}
function improve(g,id,op,count=1){
 const v=g.s.quest,m=item(v,id),q=itemQuote(v,id,op,count);
 if(!m)return fail(g,'请先选择装备');
 if(!q.can)return fail(g,q.cost?'需要 '+costText(q.cost):'已经达到上限');
 if(op==='reroll'&&m.lock)return fail(g,'装备已锁，解锁后可重铸');
 pay(v,q.cost);m.cultivated=true;
 // Track the actual price. Upgrading a low-tier item before promoting or
 // transferring it must not yield the refund for training a mythic item.
 if(op==='level'||op==='forge')grant(m.spent??={},q.cost);
 if(op==='ascend')grant(m.promotion??={},q.cost);
 if(op==='reroll'){m.mod=(m.mod+1+Math.floor(rnd(v)*(mods.length-1)))%mods.length;v.refined++}
 else if(op==='ascend'){m.rank+=q.n;v.highest=Math.max(v.highest,m.rank)}
 else if(op==='forge'){m.forge+=q.n;v.forged+=q.n}
 else m.level+=q.n;
 sync(v);
 const txt={level:'强化至 Lv.'+m.level,forge:'锻炼至 +'+m.forge,ascend:'升阶为'+ranks[m.rank],reroll:'获得「'+mods[m.mod].name+'」'};
 return message(g,'upgrade',itemName(m)+' '+txt[op],{id});
}

function equip(g,k,id){
 const v=g.s.quest,c=v.cats[k],m=item(v,id);
 if(!index(k,heroes.length)||!c?.open||!m)return fail(g,'请选择已加入的猫和一件装备');
 if(m.owner>=0)return fail(g,m.owner===k?'已穿戴':'请先从'+heroes[m.owner].name+'身上卸下');
 const old=item(v,c.gear[m.slot]);
 if(old)old.owner=-1;
 c.gear[m.slot]=m.id;m.owner=k;sync(v);
 return message(g,'equip',heroes[k].name+' 穿上 '+itemName(m),{k,id});
}
const hasTraining=m=>m.level>1||m.forge>0||m.gems.some(Boolean);
function transferPreview(v,k,id){
 const c=v.cats[k],m=item(v,id),prev=m&&c?item(v,c.gear[m.slot]):null;
 const invalid=reason=>({can:false,reason,prev:prev||null,next:m||null,replaced:prev||null,cost:{},stats:null});
 if(!index(k,heroes.length)||!c?.open||!m||m.owner>=0)return invalid('请先选择一件闲置装备');
 if(!prev)return invalid('这个部位尚未穿戴装备');
 if(prev.lock||m.lock)return invalid('两件装备都要解锁才能接力');
 if(!hasTraining(prev)&&!hasTraining(m))return invalid('两件装备还没有可以接力的培养');
 if(prev.level>maxLevel(m)||m.level>maxLevel(prev))return invalid('对方装备的强化上限不足，请先升阶');
 if(prev.gems.slice(sockets(m)).some(Boolean)||m.gems.slice(sockets(prev)).some(Boolean))return invalid('对方孔位不足，请先拆除多出的宝石');
 const swap=(to,from,owner)=>({...to,level:from.level,forge:from.forge,spent:{...from.spent},cultivated:true,owner,
   gems:from.gems.map(gem=>gem?{...gem}:null)});
 const next=swap(m,prev,k),replaced=swap(prev,m,-1);
 const parts=c.gear.map(j=>item(v,j));parts[m.slot]=next;
 return {can:true,reason:'',prev,next,replaced,cost:{},stats:compute(v,k,parts)};
}
function transfer(g,k,id){
 const v=g.s.quest,plan=transferPreview(v,k,id);
 if(!plan.can)return fail(g,plan.reason);
 Object.assign(plan.prev,plan.replaced);Object.assign(item(v,id),plan.next);
 v.cats[k].gear[plan.next.slot]=id;sync(v);
 return message(g,'equip',heroes[k].name+' 接力穿上 '+itemName(plan.next)+'，培养与宝石已互换',{k,id});
}
function remove(g,id){
 const v=g.s.quest,m=item(v,id);
 if(!m||m.owner<0)return fail(g,'这件装备还没穿戴');
 const k=m.owner;v.cats[k].gear[m.slot]=0;m.owner=-1;sync(v);
 return message(g,'equip','已卸下 '+itemName(m),{k,id});
}
function lock(g,id){
 const m=item(g.s.quest,id);
 if(!m)return fail(g,'请选择装备');
 m.lock=!m.lock;
 return message(g,'equip',itemName(m)+(m.lock?' 已锁定':' 已解锁'),{id},false);
}
function best(g,k,quiet=false){
 const v=g.s.quest,c=v.cats[k];
 if(!index(k,heroes.length)||!c?.open)return fail(g,'伙伴还未加入');
 const old=c.gear.map(id=>item(v,id)),options=arr(6,()=>[]);
 for(const m of v.items)if(m.owner===k||m.owner<0)options[m.slot].push(m);
 const available=options.map(group=>{
   // Keep a candidate for each set, including the originally worn piece.
   const choices=arr(6,()=>null);
   for(const m of group){
     const prior=choices[m.set];if(!prior||itemStats(m).power>itemStats(prior).power)choices[m.set]=m;
   }
   return choices.filter(Boolean);
 });
 const score=list=>compute(v,k,list).power;
 let optimum=old.slice(),power=score(old);
 // Evaluate the current loadout, each single-set build, and a mixed build.
 // Two coordinate sweeps per seed capture common two and four-piece upgrades.
 for(let n=-2;n<6;n++){
   const parts=n===-2?old.slice():available.map((a,i)=>a.find(m=>m.set===n)||old[i]||a[0]);
   for(let pass=0;pass<2;pass++){
     for(let i=0;i<6;i++){
       let choice=parts[i],top=score(parts);
       for(const m of available[i]){
         parts[i]=m;const p=score(parts);
         if(p>top){top=p;choice=m}
       }
       parts[i]=choice;
     }
   }
   const p=score(parts);if(p>power){power=p;optimum=parts}
 }
 let changes=0;
 for(let i=0;i<6;i++){
   const u=old[i],m=optimum[i];
   if(m&&m!==u){changes++;if(u)u.owner=-1;m.owner=k;c.gear[i]=m.id}
 }
 if(!changes)return quiet?0:fail(g,'当前装备已是推荐搭配');
 if(quiet)return changes;
 sync(v);
 return message(g,'equip',heroes[k].name+' 换上 '+changes+' 件装备，战力 '+shorten(power),{k});
}
function bestAll(g){
 const v=g.s.quest;
 const order=v.team.slice().sort((a,b)=>compute(v,a).power-compute(v,b).power);
 const changed=order.reduce((n,k)=>n+best(g,k,true),0);
 if(!changed)return fail(g,'队伍已是推荐搭配');
 sync(v);
 return message(g,'equip','全队换上 '+changed+' 件装备，战力 '+shorten(partyPower(v)));
}
function salvage(m){
 if(!m)return {};
 const base=2**m.rank;
 const pack={coin:16*base,ore:3*base,crystal:m.rank>=2?Math.max(1,m.rank-1):0};
 for(const k of Object.keys(pack)){
   pack[k]+=Math.floor((m.spent?.[k]||0)*.75)+Math.floor((m.promotion?.[k]||0)*.5);
   for(let j=m.etchBase||0;j<(m.etch||0);j++)pack[k]+=Math.floor(etchCost(j)[k]*.5);
 }
 return pack;
}
// Dropped items never displace anything already in the player's bag.
// Excess pieces compete only with the temporary, unmodified overflow stock.
function reserveSort(a,b){return b.rank-a.rank||itemStats(b).power-itemStats(a).power||a.id-b.id}
function releaseReserve(v){
 let count=0;
 while(v.items.length<capacity&&v.reserve.length){v.items.push(v.reserve.shift());count++}
 return count?'，取回暂存 '+count+' 件':'';
}
function scrap(g,id){
 const v=g.s.quest,m=item(v,id);
 if(!m)return fail(g,'请选择装备');
 if(m.owner>=0||m.lock)return fail(g,m.lock?'请先解锁装备':'请先卸下装备');
 for(const gem of m.gems)if(gem)v.gems[gem.color][gem.level-1]++;
 const pack=salvage(m);grant(v,pack);v.items.splice(v.items.indexOf(m),1);v.scrapped++;
 return message(g,'reward','回收 '+costText(pack)+(len(m.gems)?'，宝石已退回':'')+releaseReserve(v),{id});
}
const safeScrap=(m,maxRank)=>m.owner<0&&!m.lock&&!m.cultivated&&m.rank<=maxRank&&!m.forge&&m.level===1&&!m.gems.some(Boolean);
function recycleList(v,maxRank){
 if(!index(maxRank,6))return [];
 const keep=arr(6,()=>null);
 for(const m of v.items){
   if(m.owner>=0)continue;
   const old=keep[m.slot];
   if(!old||itemStats(m).power>itemStats(old).power)keep[m.slot]=m;
 }
 return v.items.filter(m=>m!==keep[m.slot]&&safeScrap(m,maxRank));
}
function batch(g,maxRank){
 const v=g.s.quest,drop=new Set(recycleList(v,maxRank));
 if(!drop.size)return fail(g,'没有符合条件的闲置装备');
 const pack=blank();
 for(const m of drop)grant(pack,salvage(m));
 grant(v,pack);v.items=v.items.filter(m=>!drop.has(m));v.scrapped+=drop.size;
 return message(g,'reward','分解 '+drop.size+' 件，收入 '+costText(pack)+releaseReserve(v));
}
function insert(g,id,slot,color,level){
 const v=g.s.quest,m=item(v,id);
 if(!m||!index(slot,sockets(m)))return fail(g,'请先选择已开放的孔位');
 if(!index(color,6)||!Number.isInteger(level)||!index(level-1,maxGem)||v.gems[color][level-1]<1)return fail(g,'该宝石数量不足');
 const old=m.gems[slot];
 if(old&&old.color===color&&old.level===level)return fail(g,'已镶嵌相同宝石');
 if(old)v.gems[old.color][old.level-1]++;
 v.gems[color][level-1]--;m.gems[slot]={color,level};sync(v);
 return message(g,'gem',itemName(m)+' 镶上 '+gems[color].name+' Lv.'+level,{id});
}
function detach(g,id,slot){
 const v=g.s.quest,m=item(v,id);
 if(!m||!index(slot,sockets(m))||!m.gems[slot])return fail(g,'这个孔是空的');
 const z=m.gems[slot];v.gems[z.color][z.level-1]++;m.gems[slot]=null;sync(v);
 return message(g,'gem','已取出 '+gems[z.color].name+' Lv.'+z.level,{id});
}
function holes(v,k){
 const result=[];
 for(const id of v.cats[k].gear){
   const m=item(v,id);
   if(m)for(let s=0;s<sockets(m);s++)if(!m.gems[s])result.push({m,s});
 }
 return result;
}
const openSockets=v=>sum(v.team.map(k=>holes(v,k).length));
function socketAll(g){
 const v=g.s.quest;
 // Round-robin so one companion cannot take the entire stock. For each hole
 // prefer the highest-level stone of each colour and compare real stat gains.
 const roster=v.team.map(k=>({k,empty:holes(v,k)}));
 const rounds=Math.max(...roster.map(h=>h.empty.length));
 if(!rounds)return fail(g,'队员身上没有空孔，请先穿戴或升阶装备');
 let filled=0;
 for(let i=0;i<rounds;i++)for(const {k,empty} of roster){
   const hole=empty[i];if(!hole)continue;
   const {m,s}=hole,base=compute(v,k),role=heroes[k].style;
   const gear=v.cats[k].gear.map(id=>item(v,id));
   let best=null,score=0;
   for(let color=0;color<gems.length;color++){
     const level=v.gems[color].findLastIndex(n=>n>0)+1;
     if(!level)continue;
     const stone={color,level},parts=gear.slice();
     parts[m.slot]={...m,gems:m.gems.slice()};parts[m.slot].gems[s]=stone;
     const next=compute(v,k,parts);
     let gain=next.power-base.power;
     if(role==='守护')gain+=(next.maxHp-base.maxHp)*.15+(next.def-base.def)*1.25;
     if(role==='输出')gain+=(next.atk-base.atk)*1.6;
     if(role==='支援')gain+=(base.period/next.period-1)*base.power*.35;
     if(gain>score){score=gain;best=stone}
   }
   if(best){
     v.gems[best.color][best.level-1]--;m.gems[s]=best;filled++;
   }
 }
 if(!filled)return fail(g,'没有能提升战力的闲置宝石');
 sync(v);
 return message(g,'gem','为上阵伙伴补齐 '+filled+' 个宝石孔');
}
function fuse(v,color,level,count){
 if(!index(color,6)||!Number.isInteger(level)||!index(level-1,maxGem-1))return 0;
 const row=v.gems[color],n=Math.min(Math.floor(row[level-1]/3),count===Infinity?ceiling:int(count));
 if(n>0){row[level-1]-=n*3;row[level]+=n;v.merged+=n}
 return n;
}
function merge(g,color,level,count=1){
 const n=fuse(g.s.quest,color,level,count);
 if(!n)return fail(g,level>=maxGem?'已是最高级宝石':'需要三颗同色同级的闲置宝石');
 return message(g,'gem','合成 '+gems[color].name+' Lv.'+(level+1)+' ×'+n,{color,level:level+1});
}
function mergeAll(g){
 let n=0;
 for(let c=0;c<6;c++)for(let i=1;i<maxGem;i++)n+=fuse(g.s.quest,c,i,Infinity);
 if(!n)return fail(g,'没有可合成的闲置宝石');
 return message(g,'gem','完成 '+n+' 次宝石合成');
}
const craftRank=v=>Math.min(5,Math.floor(v.cleared/24));
function craftCost(v,set,slot){
 if(!index(set,6)||!index(slot,6))return null;
 const r=craftRank(v);
 return {coin:Math.round(95*2.65**r),ore:8+7*r+2*r*r,crystal:Math.max(0,r-1)};
}
function craft(g,set,slot){
 const v=g.s.quest,cost=craftCost(v,set,slot);
 if(!cost)return fail(g,'请选择套装和部位');
 if(v.items.length>=capacity)return fail(g,'背包已满，请先回收');
 if(!can(v,cost))return fail(g,'打造需要 '+costText(cost));
 pay(v,cost);const m=forgeItem(v,set,slot,craftRank(v));m.cultivated=true;v.crafted++;
 v.highest=Math.max(v.highest,m.rank);
 return message(g,'loot','打造 '+ranks[m.rank]+' '+itemName(m),{id:m.id});
}
// The industrial park supplies its own materials. Its preview is pure so
// hovering over a recipe never rolls a modifier or advances battle RNG.
function manufactureInfo(v,recipe={}){
 const {set,slot,grade,level}=recipe||{};
 const valid=index(set,sets.length)&&index(slot,slots.length),validGrade=index(grade,ranks.length);
 const maxGrade=Math.min(ranks.length-1,craftRank(v)+1);
 const limit=Math.min(maxLevel({rank:validGrade?grade:maxGrade}),5+Math.floor(v.cleared/3));
 const name=valid?itemName({set,slot}):'未选装备';
 let reason='';
 if(!valid)reason='请选择套装和部位';
 else if(!validGrade)reason='请选择有效的装备品阶';
 else if(grade>maxGrade)reason='远征通过 '+((grade-1)*24)+' 关可制造'+ranks[grade]+'装备';
 else if(!Number.isInteger(level)||!index(level-1,limit))reason='当前可制造 1 至 '+limit+' 级装备';
 else if(v.items.length>=capacity)reason='远征背包已满，请先回收装备';
 return {can:!reason,reason,name,set,slot,grade,level,maxGrade,maxLevel:limit};
}
function manufacture(g,recipe,chosen=null){
 const v=g.s.quest,q=manufactureInfo(v,recipe);
 if(!q.can){fail(g,q.reason);return 0}
 const mod=index(chosen?.mod,mods.length)?chosen.mod:null;
 const m=forgeItem(v,q.set,q.slot,q.grade,mod);
 if(mod!==null){
   m.design=mod;
   m.etch=m.etchBase=int(chosen.stamp,q.grade>=3&&q.level>=18?2:q.grade>=2&&q.level>=10?1:0);
 }
 m.industry=m.cultivated=true;m.level=q.level;
 // Only upgrades subsequently paid for in this mode are refundable.
 m.spent={coin:0,ore:0,crystal:0};
 v.crafted++;v.highest=Math.max(v.highest,m.rank);
 message(g,'loot','工业园制造 '+ranks[m.rank]+' '+q.name+' Lv.'+q.level,{id:m.id,industry:true});
 return m.id;
}
function compute(v,k,parts){
 const c=v.cats[k],h=heroes[k];
 const worn=parts||c.gear.map(id=>item(v,id));
 const s=arr(6),prisms=arr(6),flat={atk:0,hp:0,def:0,crit:0,critDmg:0,haste:0,lifesteal:0};
 for(const m of worn)if(m){const f=facet(m);s[m.set]++;prisms[m.set]+=f.rainbow;grant(flat,itemStats(m,f))}
 const lv=c.level-1,f=1+.042*lv+.00034*lv*lv,star=1.24**c.star*halo(v)*Stars.multiplier(v);
 const souvenirs=collection(v);
 const atk=Math.round((h.atk*f+flat.atk)*star*(1+.04*c.train[0])*(1+(s[0]>=2?.18:0)+(s[5]>=4?.27:0))*trialBoost(v,0)*souvenirs.atk);
 const maxHp=Math.round((h.hp*f+flat.hp)*star*(1+.05*c.train[1])*(1+(s[1]>=2?.22:0)+(s[2]>=4?.30:0))*trialBoost(v,1)*souvenirs.hp);
 const def=Math.round((h.def*f+flat.def)*star*(1+.05*c.train[2])*(s[2]>=2?1.35:1)*trialBoost(v,2)*souvenirs.def);
 const period=h.period/(1+flat.haste+(s[3]>=2?.2:0)+Stars.trait(v,10));
 const crit=Math.min(.93,h.crit+flat.crit+(s[3]>=4?.15:0)+(s[4]>=2?.12:0)+Stars.trait(v,1));
 const critDmg=1.75+flat.critDmg+(s[0]>=4?.45:0);
 const heal=(k===1?1.25:1)*(s[1]>=4?1.5:1);
 const lifesteal=Math.min(.75,(flat.lifesteal+(k===13?.18:0)+Stars.trait(v,2))*(s[1]>=4?1.5:1));
 const boost=s[4]>=4?1.45:1;
 const power=Math.floor((atk*3.8*(1+crit*(critDmg-1))*Math.sqrt(h.period/period)+maxHp*.245+def*1.9)*(1+lifesteal*.32+(boost-1)*.26+(heal-1)*.12)*(s.includes(6)?1.13:1)*(1+.008*sum(prisms)));
 return {id:k,hp:maxHp,maxHp,atk,def,cd:period*.35,period,shield:0,energy:s[5]>=2?25:0,stun:0,burn:0,poison:0,elite:false,boss:false,
  crit,critDmg,heal,lifesteal,boost,power,sets:s,prisms,revive:0,brace:0,ward:false,charged:false,swings:0};
}
function stats(v,k){return index(k,18)?compute(v,k):null}
function compare(v,k,id){
 if(!index(k,18))return null;
 const m=item(v,id),gear=v.cats[k].gear.map(i=>item(v,i));
 if(m)gear[m.slot]=m;
 return compute(v,k,gear);
}
const partyPower=v=>v.team.reduce((p,k)=>p+compute(v,k).power,0);
function tally(a,k){
 const p=a.cards,i=k*6;
 return p[i]+p[i+1]+p[i+2]+p[i+3]+p[i+4]+p[i+5];
}
const mix=(a,i,j)=>tally(a,i)>=3&&tally(a,j)>=3;
const partners=k=>duos.filter(d=>d.i===k||d.j===k);
const preference=v=>v.focus<0?'均衡':families[v.focus]+(v.secondary>=0?'＋'+families[v.secondary]:'');
function previewResonance(a,k){
 const n=tally(a,k),lines=resonanceSteps[k],tier=n===2||n===4||n===6;
 const links=n===2?partners(k).filter(d=>tally(a,d.i===k?d.j:d.i)>=3):[];
 const next=lines[n<3?0:n<5?1:2];
 const info=links.map(d=>d.name+' · '+d.desc);
 const hint=links.length?[next,...info].join('   /   '):'';
 const label=links.length>1?'同时激活  '+links.map(d=>d.name).join(' ＋ '):
   links.length?'激活  '+info[0]:tier?'激活  '+next:'共鸣 '+n+' → '+(n+1)+'   ·   '+(n>=7?'七点共鸣已激活':next);
 return {tier,label,hint};
}
function battleCat(v,i){
 const a=v.run,b=compute(v,v.team[i]),p=a.cards,t=arr(6,k=>tally(a,k)),r=Roads.buff(a);
 b.atk=Math.round(b.atk*(1+.2*p[0]+(t[0]>=3?.18:0))*(1+(r.atk||0)));
 b.hp=b.maxHp=Math.round(b.maxHp*(1+.2*p[8]+(t[1]>=3?.2:0))*(1+(r.hp||0)));
 b.def=Math.round(b.def*(1+.35*p[14]+(t[2]>=3?.25:0))*(1+(r.def||0)));
 b.period=b.period/(1+.15*p[3]+(t[3]>=3?.18:0)+(a.map===9?.2:0))/(1+(r.haste||0));
 b.cd=b.period*(.14+i*.16);
 b.crit=Math.min(1,b.crit+.1*p[24]+(t[4]>=3?.12:0)+(r.crit||0));
 b.critDmg+=.35*p[27]+(t[4]>=5?.6:0)+(p[0]===3?.5:0)+(r.critDmg||0);
 b.heal*=(1+.35*p[7])*(1+(r.heal||0));
 b.lifesteal=Math.min(1,b.lifesteal+.08*p[15]+(t[2]>=5?.12:0)+(r.drain||0));
 b.boost*=(1+.30*p[1])*(1+(r.spell||0));
 b.energy=p[25]===3?100:Math.min(100,b.energy+18*p[33]+(t[5]>=3?20:0)+(v.team.includes(8)?15:0)+(r.energy||0)+Stars.trait(v,8));
 b.shield=Math.round(b.maxHp*(.12*p[2]+.15*p[32]+(p[14]===3?.28:0)+(v.team.includes(3)?.08:0)+(r.shield||0)+Stars.trait(v,3)));
 b.fireproof=!!r.fireproof;
 b.ward=p[32]===3;
 b.brace=p[2]===3?1:0;
 b.revive=b.id===8?1:0;
 return b;
}
function sync(v){
 if(!active(v))return;
 const a=v.run;
 Stars.sync(v);
 a.heroes.forEach((b,i)=>{
   const next=battleCat(v,i);
   const hp=b.hp===0?0:Math.max(1,Math.round(b.hp*next.maxHp/b.maxHp));
   next.cd=Math.min(next.period,b.cd*next.period/b.period);
   Object.assign(b,{atk:next.atk,def:next.def,maxHp:next.maxHp,hp:Math.min(next.maxHp,hp),crit:next.crit,critDmg:next.critDmg,heal:next.heal,
     lifesteal:next.lifesteal,boost:next.boost,cd:next.cd,period:next.period,power:next.power,sets:next.sets,prisms:next.prisms});
 });
}

// Stage curves are relative to the first three companions. A numbered
// stage identifies both its scenery and its fixed enemy composition.
const mapOf=n=>Math.floor(n/10)%12;
const lap=n=>Math.floor(n/120);
const label=n=>(lap(n)?'无尽'+lap(n)+'·':'')+(mapOf(n)+1)+'-'+(n%10+1);
const halo=(v,n=0)=>(1+.05*Math.max(0,Math.floor(v.cleared/10)-12))*1.04**Math.min(maxRing,v.ring+int(n,maxRing));
function ringCost(v,n=0){
 const i=v.ring+n;
 if(v.cleared<120||i>=maxRing)return null;
 // Growing production and idle patrols both pay toward late-game upgrades.
 const scale=1+i*.044+i*i*.00084;
 return {coin:Math.round(8400*scale),ore:Math.round(95*scale),crystal:Math.round(6*scale),badge:Math.ceil(3*Math.sqrt(scale))};
}
const ringQuote=(v,count=1)=>bill(v,count,n=>ringCost(v,n));
function refineRing(g,count=1){
 const v=g.s.quest,q=ringQuote(v,count);
 if(v.cleared<120)return fail(g,'通过星环之城后开放星环精炼');
 if(!q.can)return fail(g,q.cost?'需要 '+costText(q.cost):'星环精炼已到顶级');
 pay(v,q.cost);v.ring+=q.n;sync(v);
 return message(g,'upgrade','星环精炼至 '+v.ring+' 级，全队攻防与生命 ×'+(1.04**v.ring).toFixed(2));
}
function strength(n){
 // Early encounters introduce training. Beyond the main story the steeper
 // curve uses the additional crafting, gem and permanent trial bonuses.
 const start=1+Math.min(3.5,.45*within((n-8)/10,0,1)+.026*n);
 const story=1.045**Math.min(119,n);
 const early=1.029**within(n-119,0,121)*1.022**within(n-240,0,240);
 const late=1.014**within(n-480,0,800)*1.010**within(n-1280,0,720);
 return start*story*early*late*(1+Math.max(0,n-2000)/200)**3;
}
const zoneFam=[2,0,5,1,4,5,3,0,1,2,4,5];
const fights=[[0],[1,0],[2,1],[0,1,2],[0,2],[1,1,2],[2,0,2],[1,2,0],[2,1,0],[3]];
const foeTypes=[
 ['heal','toxin','stun'],['wing','guard','burn'],['steal','guard','leech'],['guard','wing','shock'],
 ['toxin','heal','wing'],['spores','double','guard'],['frost','shock','guard'],['burn','sweep','blast'],
 ['toxin','steal','backstun'],['heal','flurry','guard'],['double','steal','crush'],['allstun','blast','guard']
];
// A forecast is a pure function of the route and departure number. Browsing
// the map and drawing another frame never advances the combat random sequence.
function traitFor(stage,run,elite){
 if(stage<2||stage%10===9)return -1;
 let h=Math.imul(stage+1,0x68e31da4)^Math.imul(run+1,0x45d9f3b);
 h=Math.imul(h^(h>>>16),0x85ebca6b);h=(h^(h>>>13))>>>0;
 if(!elite&&(stage===2&&run===1||h%15===0))return 0;
 if(!elite&&(stage<10||h%7>0))return -1;
 return 1+Math.floor(h/31)%(affixes.length-1);
}
function buildStage(stage,run,threat=stage,trial=-1){
 const map=mapOf(stage),step=stage%10,cycle=lap(stage),elite=step===4,boss=step===9;
 const affix=traitFor(stage,run,elite);
 const t=strength(threat),group=fights[step],count=group.length;
 const baseHP=(boss?1450:elite?832:[242,347,402,465,0,510,550,597,635][step])*t;
 const foes=group.map((kind,j)=>{
   const id=4*map+kind,chief=elite&&!j;
   const mod=j===0?affix:-1,property=affixes[mod]||{title:'',trait:''};
   const factor=chief?1.54:elite?.46:[1.07,.9,1.03,1][kind];
   const maxHp=Math.ceil(baseHP*factor/count*(mod===0?1.2:1));
   const atk=Math.ceil((boss?49:chief?39:[24,19,21][kind])*t*(elite&&!chief?.78:1));
   const def=Math.ceil((boss?9:chief?8:[5,3,4][kind])*t*(map===8?1.3:1));
   const period=(boss?1.47:[1.83,1.42,1.7][kind])*(map===11?.9:1)*(mod===2?.7:1);
   const interval=(boss?5.2:chief?4.2:5.5+kind*.4)*(map===11?.77:1)*(mod===2?.7:1)*(trial===2?.58:1);
   const shield=Math.floor(maxHp*((map===5?.12:0)+(mod===1?.35:0)));
   return {id,hp:maxHp,maxHp,atk,def,cd:period*(.81+.13*j),period,shield,energy:0,charge:interval,interval,phase:1,stun:0,burn:0,poison:0,
     elite:chief,boss,fam:zoneFam[map],moves:0,affix:mod,...property};
 });
 const power=Math.round((boss?510:elite?427:299+step*10)*t*(affix>=0?1.08:1)*(trial===2?1.25:1));
 const dropText=boss?'首领装备 · 宝石 · 星章':elite?'精英装备 · 焰晶 · 宝石':affix===0?'双倍冒险币 · 宝石':'冒险币 · 星铁 · 随机装备';
 const prefix=foes[0].title?foes[0].title+'·':'';
 const name=boss?maps[map].boss:prefix+mobs[foes[0].id].name+(!elite&&count>1?'小队':'');
 const limit=trial===2?12:boss?48:elite?36:30;
 return {stage,map,step,cycle,name,elite,boss,power,foes,loot:dropText,label:label(stage),limit,threat};
}
function preview(v,n=v.stage){
 return Roads.overlay(buildStage(int(n,stageCeil),v.runs+Number(!active(v))),v.run);
}
function routePreview(v,n,j){
 const e=waypoint(n);
 if(!e||!index(j,3))return null;
 const dest=n+(e.step===2?2:3);
 return Roads.modify(buildStage(dest,v.runs+Number(!active(v))),Roads.pathFor(n,j));
}
function prepareRoute(v){
 const a=v.run;
 if(a.event<0)return;
 const ready=v.policy===2&&partyPower(v)>=routePreview(v,a.stage,1).power&&a.heroes.every(b=>b.hp>=b.maxHp*.4);
 Roads.preselect(v,ready);
}
function chooseRoute(g,j){
 const v=g.s.quest,a=v.run;
 if(a?.phase!=='pick'||!index(a.event,events.length))return fail(g,'当前没有可选择的岔路');
 if(!index(j,3))return fail(g,'请选择一条路线');
 a.route=j;
 a.drawDelay=Math.max(2.5,Roads.wait(v));
 g.qError='';return true;
}
const trialSteps=[[9,9,9],[4,4,4,4,4,4],[3,7,8,9]];
function trialStage(k,level,wave){
 const map=((level-1)*5+[0,2,4][k]+wave*[1,2,3][k])%maps.length;
 return map*10+trialSteps[k][wave];
}
function trialWave(k,level,wave){
 const stage=trialStage(k,level,wave),t=trials[k];
 const threat=t.unlock-1+5*(level-1)+wave*(k===1?1:2);
 const q=buildStage(stage,k*613+level*31+wave,threat,k);
 q.label=t.name+'·'+level+'层 '+(wave+1)+'/'+t.rounds;
 return q;
}
function encounter(v,delta=0){
 const a=v.run;
 if(!a)return preview(v,v.stage);
 if(!index(a.trial,trials.length))return Roads.overlay(buildStage(int(a.stage+delta,stageCeil),v.runs),a);
 const k=a.trial,wave=within(a.wave+delta,0,trials[k].rounds-1);
 return trialWave(k,a.floor,wave);
}
function trialReward(k,level){
 const scale=1+level*(.32+.018*level);
 const base=[{coin:580,ore:32,badge:3},{ore:135,food:48,crystal:7},{coin:1700,crystal:15,badge:6}][k];
 return Object.fromEntries(Object.entries(base).map(([key,n])=>[key,Math.ceil(n*(key==='badge'?Math.sqrt(scale):scale))]));
}
function trialInfo(v,k){
 if(!index(k,trials.length))return null;
 const t=trials[k],level=Math.min(trialLimit,v.trials[k]+1);
 const {map,foes}=trialWave(k,level,0);
 const power=Math.max(...arr(t.rounds,i=>trialWave(k,level,i).power));
 return {level,open:v.cleared>=t.unlock&&v.trials[k]<trialLimit,power,reward:trialReward(k,level),boost:trialBoost(v,k),foes,map};
}
function patrolRate(v){
 if(!v.cleared)return blank();
 const n=Math.min(360,v.cleared),r=1+Math.max(0,v.cleared-360)/180;
 const boost=1+Stars.trait(v,9),f=(1+v.cats.filter(c=>c.open).length/100)*r*boost;
 return {coin:Math.floor((28+n*9+.19*n*n)*f),ore:Math.floor((3+.63*n)*f),crystal:(.5+.027*n)*r*boost,food:(1+n*.115)*r*boost,badge:(.08+.005*n)*r*boost};
}
function patrol(v,dt){
 if(!v.cleared||dt<=0)return;
 v.patrol=within(v.patrol+dt);
 const p=patrolRate(v);
 for(const k of Object.keys(p)){
   const next=v.patrolRest[k]+p[k]*dt/60;
   const n=Math.floor(next+1e-9);
   v.patrolRest[k]=Math.max(0,next-n);
   v.patrolBank[k]=within(v.patrolBank[k]+n);
 }
 Stars.patrol(v,dt);
}
function collect(g){
 const v=g.s.quest;
 if(!Object.values(v.patrolBank).some(x=>x>0))return fail(g,v.cleared?'巡逻中，请稍后领取':'首战胜利后开启巡逻');
 const reward=v.patrolBank;
 v.patrolBank=blank();grant(v,reward);v.patrolTaken++;
 return message(g,'reward','巡逻收入 '+costText(reward),{reward});
}
function offline(g,seconds){
 const v=g.s.quest;
 if(!v.cleared||seconds<=0)return '';
 const old=v.patrolBank.coin;
 patrol(v,real(seconds,86400));
 return '远征巡逻 +'+shorten(v.patrolBank.coin-old)+' 冒险币等，F2 领取';
}
function start(g,stage=g.s.quest.stage){
 const v=g.s.quest;
 if(active(v))return fail(g,'当前远征还未结束');
 if(!index(stage,v.cleared+1))return fail(g,'请先通过上一关');
 v.stage=stage;
 return begin(g,stage,-1,0);
}
function challenge(g,k){
 const v=g.s.quest;
 if(active(v))return fail(g,'当前远征还未结束');
 if(!index(k,trials.length))return fail(g,'请选择一项星夜试炼');
 if(v.cleared<trials[k].unlock)return fail(g,'主线通过 '+trials[k].unlock+' 关后开放');
 const floor=v.trials[k]+1;
 if(floor>trialLimit)return fail(g,'这项试炼的全部楼层已通过');
 return begin(g,trialStage(k,floor,0),k,floor);
}
function begin(g,stage,trial,floor){
 const v=g.s.quest;
 unlock(g);v.known=true;v.runs++;
 const a=v.run={
   phase:'fight',start:stage,stage,map:mapOf(stage),trial,floor,wave:0,heroes:[],foes:[],time:0,limit:0,focus:0,burst:0,tap:0,
   cards:arr(cards.length),choices:[],rerolls:2,reward:{...blank(),xp:0,fish:0,sky:0,dew:0,shards:0},loot:[],won:0,damage:0,best:0,notes:[],
   dots:0,area:0,restart:0,drawDelay:0,remain:0,downs:0,specials:0,burstCount:0,
   event:-1,route:0,path:null
 };
 // Joining mid-map gets one starter effect for each skipped encounter.
 // These never count as a collection or as a reward until manually picked.
 const starter=trial>=0?trials[trial].starter:stage%10;
 for(let j=0;j<starter;j++){
    const pool=cards.map((_,i)=>i).filter(i=>a.cards[i]<3);
    const target=v.secondary>=0?[v.focus,v.secondary,-1][j%3]:j%2===0?v.focus:-1;
    const pref=pool.filter(i=>cards[i].fam===target);
    const pick=take(v,pref.length?pref:pool);
    a.cards[pick]++;
 }
 if(starter)note(a,(trial>=0?trials[trial].name:'中途出发')+'，带上 '+starter+' 层起步祝福');
 enter(g);
 return true;
}
function enter(g){
 const v=g.s.quest,a=v.run,q=encounter(v),p=a.cards;
 const prev=a.heroes;
 a.stage=q.stage;a.foes=q.foes;a.focus=0;a.time=0;a.map=q.map;a.limit=q.limit;a.phase='fight';
 Stars.begin(v,a,a.spirit);
 a.dots=0;a.area=0;a.tap=0;a.choices=[];a.drawDelay=0;
 const path=Roads.buff(a);
 a.burst=Math.min(100,Math.max(a.burst,p[34]===3?50:0,path.burstStart||0));
 a.heroes=v.team.map((_,i)=>{
   const b=battleCat(v,i),old=prev[i];
   if(old){
     const rest=a.trial!==1;
     const r=old.hp>0?old.hp/old.maxHp:rest?.18:0;
     const recover=(rest?.18:0)+(v.team.includes(12)?.15:0)+.18*p[9]+(path.recover||0);
     b.hp=old.hp<=0&&!rest?0:p[8]===3?b.maxHp:Math.min(b.maxHp,Math.max(1,Math.round((r+recover)*b.maxHp)));
     b.energy=Math.min(100,Math.max(b.energy,old.energy*.6));
   }
   return b;
 });
 for(const e of a.foes){
   if(p[22]===3)e.hp=Math.ceil(e.hp*.85);
   if(p[22]||path.freeze)freeze(v,e,p[22]+(path.freeze||0));
   if(path.burn||path.poison){
     const high=Math.max(...a.heroes.map(b=>b.atk));
     if(path.burn)dot(e,'burn',path.burn,high*.44);
     if(path.poison)dot(e,'poison',path.poison*(p[16]===3?2:1),high*.39);
   }
 }
 note(a,q.label+' '+(q.boss?maps[q.map].rule:q.name+'出现了'));
 if(a.foes[0].trait)note(a,a.foes[0].title+' · '+a.foes[0].trait);
 if(a.path){
   const e=events[a.path.id],route=e.choices[a.path.route];
   note(a,e.name+' · '+route.name+'  '+route.brief+'，至 '+label(a.path.until));
 }
 emit(g,q.boss?'boss':'battle',{stage:a.stage,text:q.name});
}
function abandon(g){
 const v=g.s.quest;
 if(!v.run)return fail(g,'当前没有远征');
 const live=active(v);v.run=null;
 if(live)return message(g,'alert','已返回营地，保留本次全部收获');
 return true;
}
function choices(v,exclude=[]){
 const a=v.run,p=a.cards;
 const ids=cards.map((_,i)=>i).filter(i=>p[i]<3&&!exclude.includes(i));
 const own=ids.filter(i=>p[i]>0),focus=v.focus<0?[]:ids.filter(i=>cards[i].fam===v.focus);
 const second=v.secondary<0?[]:ids.filter(i=>cards[i].fam===v.secondary);
 const route=ids.filter(i=>routeFit(v,i));
 const out=[],pools=[focus,second.length?second:own,route.length?route:second.length?own:[]];
 for(const pool of pools){
   const preferred=pool.filter(i=>!out.includes(i));
   out.push(take(v,preferred.length?preferred:ids.filter(i=>!out.includes(i))));
 }
 a.choices=out;
}
function pick(g,j){
 const v=g.s.quest,a=v.run;
 if(a?.phase!=='pick'||!index(j,3)||!index(a.choices[j],36))return fail(g,'请先通关，再选择祝福');
 const id=a.choices[j],d=cards[id];
 if(a.cards[id]>=3)return fail(g,'这张祝福已进化');
 const resonance=previewResonance(a,d.fam);
 a.cards[id]++;v.picks++;v.found[id]=true;
 note(a,d.name+' '+(a.cards[id]===3?'已进化':a.cards[id]+' 层'));
 Roads.commit(a);
 if(a.trial>=0)a.wave++;else a.stage++;
 enter(g);
 if(resonance.tier)note(a,resonance.label);
 return message(g,'card',d.name+(a.cards[id]===3?' 已进化':' ×'+a.cards[id])+(resonance.tier?'   ·   '+resonance.label:''),{id});
}
function reroll(g){
 const v=g.s.quest,a=v.run;
 if(a?.phase!=='pick'||!a.rerolls)return fail(g,'本次远征的重抽已用尽');
 a.rerolls--;choices(v,a.choices);a.drawDelay=a.event>=0?Math.max(2.5,Roads.wait(v)):1;
 return true;
}
function smartChoice(v){
 const a=v.run;
 const weights=a.choices.map(i=>{
   const n=a.cards[i],k=cards[i].fam;
   const stacks=tally(a,k);
   const pair=v.secondary>=0,preferred=k===v.focus||k===v.secondary;
   const focus=preferred?(pair&&stacks<3?28-stacks*4:k===v.focus?7:5):0;
   const build=focus+(n===2?8:n===1?3:0)+(stacks===2||stacks===4?4:stacks===6?9:0);
   const low=a.heroes.some(b=>b.hp<b.maxHp*.45);
   const heal=low&&[8,9,10,11,15,20].includes(i)?4:0;
   const useful=[0,1,3,6,8,15,18,20,24,25,27,28,29,31,34,35].includes(i)?3:i===30?-3:0;
   return build+heal+useful+(v.found[i]?0:.5)+(routeFit(v,i)&&i!==30?4:0);
 });
 return weights.indexOf(Math.max(...weights));
}
const live=group=>group.some(b=>b.hp>0);
const living=group=>group.map((b,i)=>b.hp>0?i:-1).filter(i=>i>=0);
function extreme(group,read,highest=false){
 let score=-Infinity,j=-1;
 for(let i=0;i<group.length;i++){
   if(group[i].hp<=0)continue;
   const n=read(group[i])*(highest?1:-1);
   if(n>score){score=n;j=i}
 }
 return j;
}
const weak=group=>extreme(group,b=>b.hp/b.maxHp);
const strongest=group=>extreme(group,b=>b.atk,true);
const front=group=>group.findIndex(b=>b.hp>0);
const last=group=>group.findLastIndex(b=>b.hp>0);
const target=a=>a.foes[a.focus]?.hp>0?a.focus:(a.focus=front(a.foes));
const addEnergy=(b,n)=>{if(b?.hp>0)b.energy=within(b.energy+n,0,100)};
function charge(v,n){
 const a=v.run;
 a.burst=Math.min(100,a.burst+n*(1+.25*a.cards[34])*(v.team.includes(5)?1.3:1)*(1+(Roads.buff(a).charge||0)));
}
function freeze(v,b,t){
 if(!b||b.hp<=0)return;
 if(b.ward){b.ward=false;return}
 const allied=b.sets!==undefined;
 const factor=allied?(v.run.cards[20]===3?.4:1)*(1-Stars.trait(v,6)):(v.team.includes(15)?1.35:1)*(b.boss?.38:b.elite?.7:1);
 b.stun=Math.max(b.stun,t*factor);
}
function dot(b,kind,dur,n){
 if(!b||!b.hp||kind==='burn'&&b.fireproof)return;
 b[kind]=Math.max(dur,b[kind]);
 b[kind+'Dmg']=Math.max(1,b[kind+'Dmg']||0,Math.round(n));
}
function shield(g,i,j,n,special=false){
 const b=g.s.quest.run.heroes[j];
 if(!b||b.hp<=0||n<=0)return;
 const old=b.shield;
 b.shield=Math.min(Math.floor(b.maxHp*1.5),old+Math.ceil(n));
 if(b.shield>old&&special)emit(g,'guard',{i,j,n:Math.round(b.shield-old),fam:2});
}
function heal(g,i,j,n,revive=false){
 const a=g.s.quest.run,b=a.heroes[j];
 if(!b||(!b.hp&&!revive))return;
 const old=b.hp;
 if(a.map===0)n*=1.25;
 b.hp=Math.min(b.maxHp,old+Math.ceil(n));
 if(!old&&b.hp>0){b.burn=b.poison=b.stun=0;b.energy=20}
 if(tally(a,1)>=7)shield(g,i,j,old+Math.ceil(n)-b.hp);
 if(b.hp>old){
   emit(g,'heal',{i,j,n:Math.round(b.hp-old),fam:1});
   if(mix(a,1,2))shield(g,i,j,(b.hp-old)*.4);
   if(a.cards[7]===3)shield(g,i,j,.08*b.maxHp);
 }
}
function recoverWeak(g,i,pct){
 const group=g.s.quest.run.heroes,w=weak(group);
 if(w>=0)heal(g,i,w,group[w].maxHp*pct);
}
function absorb(b,n){
 const value=Math.min(n,Math.floor(b.shield));
 b.shield=Math.max(0,b.shield-value);
 const damage=Math.min(b.hp,n-value);
 b.hp=Math.max(0,b.hp-damage);
 return value+damage;
}

// Battle actions run on the same fixed-step simulation as the timers.
// Splitting a hit, a status tick and an extra hit prevents proc loops.
function strike(g,i,j,n,fam,special=false,crit=false){
 const a=g.s.quest.run,b=a.foes[j];
 if(!b||b.hp<=0||n<=0)return 0;
 const dealt=absorb(b,Math.round(Math.max(1,n)));
 a.damage=within(a.damage+dealt);a.best=Math.max(a.best,dealt);
 const dead=!b.hp;
 if(dead){
   const v=g.s.quest;v.kills++;v.book[b.id]++;if(b.boss)v.bosses++;
   if(a.focus===j)a.focus=Math.max(0,front(a.foes));
 }
 emit(g,crit?'crit':'hit',{i,j,n:dealt,fam,special,dead});
 return dealt;
}
function attack(g,i,j,amount=1,special=false,extra=false){
 const v=g.s.quest,a=v.run,c=a.heroes[i],e=a.foes[j],p=a.cards,path=Roads.buff(a);
 if(!e||!e.hp||!c?.hp)return;
 const crit=c.charged&&!special||e.stun>0&&(c.id===9||mix(a,3,4))||p[18]===3&&e.boss||rnd(v)<c.crit+(c.shield>0&&mix(a,2,4)?.25:0);
 if(!special)c.charged=false;
 let mult=(special?c.boost:1)*(crit?c.critDmg:1)*(a.map===4?1.15:1);
 if(p[6])mult*=c.hp>c.maxHp*.5?1+.25*p[6]:p[6]===3?2:1;
 if(e.burn)mult*=1+.30*p[5];
 if(e.poison)mult*=(1+.3*p[12])*(c.id===2?1.35:1);
 else if(p[12]===3)mult*=1.4;
 if(e.elite||e.boss)mult*=1+.28*p[18];
 if(e.stun)mult*=(1+.45*p[23])*(1+(path.frozen||0));
 if(path.lastStand&&c.hp<c.maxHp*.5)mult*=1+path.lastStand;
 const dealt=strike(g,i,j,Math.max(c.atk*.39,c.atk-e.def*.5)*amount*mult*(.95+rnd(v)*.10),c.id%6,special,crit);
 if(!dealt)return;
 if(!special){
   if(c.lifesteal)heal(g,i,i,c.lifesteal*dealt);
   const recover=(c.id===14?.03:0)+(p[9]===3?.04:0)+(c.sets[2]>=6?.04:0);
   if(recover)heal(g,i,i,c.maxHp*recover);
 }
 if(p[23]===3&&e.stun)charge(v,4);
 if(p[5]===3&&e.burn)addEnergy(c,12);
 const fire=(c.sets[0]>=6&&!special?3:0)+(c.id===6&&!special?2:0);
 if(fire||!special&&p[4]&&rnd(v)<.20*p[4])dot(e,'burn',fire||4,c.atk*.24);
 if(crit&&mix(a,0,4)||e.stun>0&&mix(a,0,3))dot(e,'burn',4,c.atk*.4);
 if(!special&&tally(a,0)>=7){
   dot(e,'burn',4,c.atk*.35);
   if(e.hp&&e.burn)strike(g,i,j,burnPower(v,e,path),0,true);
 }
 if(!special&&p[16]&&rnd(v)<.22*p[16])dot(e,'poison',p[16]===3?8:4,c.atk*.22);
 if(!special&&tally(a,3)>=5&&rnd(v)<.15)freeze(v,e,1);
 if(crit){
   if(tally(a,4)>=7)addEnergy(c,9);
   if(mix(a,1,4))recoverWeak(g,i,.04);
   if(mix(a,4,5))charge(v,4);
   if(p[26])shield(g,i,i,c.maxHp*.04*p[26]);
   if(p[26]===3){const w=weak(a.heroes);if(w>=0&&w!==i)shield(g,i,w,a.heroes[w].maxHp*.12)}
   if(c.id===4)addEnergy(c,8);
   if(path.spark)addEnergy(c,path.spark);
   if(c.sets[4]>=6)addEnergy(c,12);
   if(p[27]===3)charge(v,7);
   if(p[29]){
     const bonus=dealt*.25*p[29];
     if(p[29]===3)for(const k of living(a.foes))strike(g,i,k,bonus,4,true);
     else strike(g,i,j,bonus,4,true);
   }
 }
 if(!special&&!extra){
   if(c.id===10&&c.swings%4===0)strike(g,i,target(a),c.atk*1.2,4,true);
   if(p[28]||p[3]===3||path.double){
     const chance=.12*p[28]+(p[3]===3?.3:0)+(path.double||0);
     if(rnd(v)<chance)attack(g,i,target(a),p[28]===3?2:1,false,true);
   }
 }
}
function hurt(g,i,j,amount=1,special=false,fixed=0){
 const v=g.s.quest,a=v.run,e=a.foes[i],h=a.heroes[j],p=a.cards,path=Roads.buff(a);
 if(!h?.hp||(!fixed&&!e?.hp))return 0;
 const hpRate=h.hp/h.maxHp;
 let value=fixed||Math.max(e.atk*.31,e.atk-h.def*.55)*amount*(.94+.12*rnd(v))*(a.map===4?1.15:1);
 if(e?.affix===3&&e.hp<e.maxHp*.5)value*=1.6;
 if(e?.routeRage&&e.hp<e.maxHp*.5)value*=1+e.routeRage;
 if(path.guard)value*=1-path.guard;
 if(path.frontGuard&&j===0)value*=1-path.frontGuard;
 if(h.id===0&&hpRate<.5)value*=.75;
 if(h.id===7&&h.shield>0)value*=.72;
 if(h.shield>0&&tally(a,2)>=7)value*=.65;
 value*=1-.1*p[20];
 if(hpRate<.5)value*=1-.15*p[21];
 const n=Math.max(1,Math.round(value));
 if(h.brace&&h.hp+h.shield-n<h.maxHp*.25){h.brace=0;shield(g,j,j,h.maxHp*.5,true)}
 const dealt=absorb(h,n),dead=!h.hp;
 if(dead){a.downs++;note(a,heroes[h.id].name+' 暂时退到后面休息')}
 else if(!fixed){
   addEnergy(h,Math.min(14,5+Math.floor(25*dealt/h.maxHp)));
   if(!special&&e.affix===6)addEnergy(h,-10);
   if(!special&&e.routeSteal)addEnergy(h,-e.routeSteal);
   if(p[21]===3)heal(g,j,j,h.maxHp*.05);
 }
 emit(g,'foe',{i,j,n:dealt,fam:e?.fam??a.map%6,special,dead});
 if(e&&!fixed&&a.map===2&&a.time>=8)e.hp=Math.min(e.maxHp,e.hp+Math.round(.22*dealt));
 return dealt;
}
function tap(g,j){
 const v=g.s.quest,a=v.run;
 if(a?.phase!=='fight'||!index(j,a.foes.length)||!a.foes[j]?.hp)return fail(g,'请点击场上存活的怪物');
 a.focus=j;
 if(a.tap>0)return true;
 a.tap=.19;v.taps++;
 const p=a.cards;
 const ally=Math.max(1,...a.heroes.filter(c=>c.hp).map(c=>c.atk));
 const path=Roads.buff(a);
 const n=Math.ceil(.23*ally*(1+.6*p[30])*(a.map===10?1.6:1)*(1+(path.tap||0)));
 strike(g,-1,j,n,0);
 if(p[30]===3)strike(g,-1,j,n,4);
 charge(v,2+(path.tapCharge||0));
 if(!live(a.foes))win(g);
 return true;
}
function afterSkill(g,i,full,single,burning){
 const v=g.s.quest,a=v.run,b=a.heroes[i],cat=v.cats[b.id],l=expertise(cat);
 if(cat.art<0||!l)return;
 const health=(j,p)=>heal(g,i,j,a.heroes[j].maxHp*p/100);
 const cover=(j,p)=>shield(g,i,j,a.heroes[j].maxHp*p/100,true);
 const tidied=p=>{for(const j of living(a.heroes)){a.heroes[j].stun=0;health(j,p)}};
 const splash=(kind,m)=>{for(const j of living(a.foes))if(!kind||a.foes[j][kind])single(m,j)};
 const extend=(j,t)=>{const foe=a.foes[j];if(foe){
   const old=foe.stun;foe.stun=0;freeze(v,foe,t);foe.stun=Math.min(10,foe.stun+old);
 }};
 const repeat=(m,lock=false)=>{for(let u=0;u<=l&&live(a.foes);u++)single(m,lock?strongest(a.foes):target(a))};
 switch(2*b.id+cat.art){
   case 0:case 25:for(const j of living(a.foes))burning(j,2+l);break;
   case 1:cover(weak(a.heroes),7+3*l);break;
   case 2:health(weak(a.heroes),10+3*l);break;
   case 3:for(const h of a.heroes)if(h!==b)addEnergy(h,6+3*l);break;
   case 4:single(.65+.35*l,weak(a.foes));break;
   case 5:for(const f of a.foes)if(f.poison)freeze(v,f,.5+.2*l);break;
   case 6:cover(i,12+4*l);break;
   case 7:for(const j of living(a.foes))freeze(v,a.foes[j],.8+.3*l);break;
   case 8:case 26:repeat(.5);break;
   case 9:for(const h of a.heroes)h.cd*=.8-.1*l;break;
   case 10:charge(v,6+4*l);break;
   case 11:for(const j of living(a.heroes))cover(j,4+2*l);break;
   case 12:splash('burn',.40+.25*l);break;
   case 13:addEnergy(b,living(a.foes).filter(j=>a.foes[j].burn).length*(4+2*l));break;
   case 14:cover(front(a.heroes),10+4*l);break;
   case 15:{const j=last(a.foes);single(1,j);freeze(v,a.foes[j],1+.4*l);break}
   case 16:tidied(2+2*l);break;
   case 17:for(const j of living(a.heroes))if(a.heroes[j].hp<a.heroes[j].maxHp*.5)cover(j,15+5*l);break;
   case 18:splash('stun',.3+.18*l);break;
   case 19:extend(strongest(a.foes),1+.5*l);break;
   case 20:repeat(.55,true);break;
   case 21:for(const h of a.heroes)if(h.shield)addEnergy(h,10+5*l);break;
   case 22:strike(g,i,strongest(a.foes),b.maxHp*(.06+.03*l),5,true);break;
   case 23:{const h=a.heroes[strongest(a.heroes)];h.charged=true;addEnergy(h,8+3*l);break}
   case 24:for(const h of a.heroes)h.stun=0;health(weak(a.heroes),5+3*l);break;
   case 27:for(const j of living(a.heroes))if(j!==i)cover(j,5+2*l);break;
   case 28:splash('poison',.35+.2*l);break;
   case 29:for(const j of living(a.heroes))shield(g,i,j,b.def*(1+.3*l),true);break;
   case 30:for(const f of a.foes)f.charge=Math.min(f.interval,f.charge+.25+.18*l);break;
   case 31:tidied(4+2*l);break;
   case 32:{const j=weak(a.foes),f=a.foes[j];if(f)single((f.hp<f.maxHp*.5?2:1)*(.6+.24*l),j);break}
   case 33:b.charged=true;charge(v,6+3*l);break;
   case 34:splash(null,(.45+.18*l)*(full?2:1));break;
   case 35:for(const h of a.heroes)addEnergy(h,Math.floor(a.burst/25)*(l+2));break;
 }
}
function skill(g,i){
 const v=g.s.quest,a=v.run;
 if(a?.phase!=='fight'||!index(i,3)||!live(a.foes))return fail(g,'请先开始战斗');
 const c=a.heroes[i],p=a.cards;
 if(!c.hp||c.stun)return fail(g,c.stun?'眩晕中，稍后释放':'这位伙伴正在休息');
 if(c.energy<100)return fail(g,'能量未满');
 c.energy=0;a.specials++;
 const targetWas=target(a),fam=c.id%6,full=a.burst>=100;
 if(targetWas<0)return false;
 const move=styleInfo(v,c.id);
 emit(g,'skill',{i,j:targetWas,fam,text:move?move.name:heroes[c.id].skill});
 const single=(mult,j=target(a))=>attack(g,i,j,mult,true);
 const all=mult=>{for(const j of living(a.foes))single(mult,j)};
 const life=(j,n)=>heal(g,i,j,c.atk*n*c.heal);
 const protect=(j,n)=>shield(g,i,j,c.atk*n,true);
 const groupHeal=n=>{for(const j of living(a.heroes))life(j,n)};
 const repeated=(n,mult)=>{for(let u=0;u<n;u++)single(mult)};
 const burning=(j,t)=>dot(a.foes[j],'burn',t,c.atk*.49);
 const toxin=(j,t)=>dot(a.foes[j],'poison',p[16]===3?2*t:t,c.atk*.43);
 const cleanse=()=>{for(const b of a.heroes){b.burn=b.poison=0;b.burnDmg=b.poisonDmg=0}};
 switch(c.id){
   case 0:single(3.2);burning(targetWas,4);protect(i,2.6);break;
   case 1:single(1.8);groupHeal(1.85);cleanse();break;
   case 2:all(2.25);for(const j of living(a.foes))toxin(j,5);break;
   case 3:{
     const j=strongest(a.foes);single(2.7,j);freeze(v,a.foes[j],2.8);
     for(const k of living(a.heroes))protect(k,1.5);
     break;
   }
   case 4:for(let u=0;u<4;u++)single(1.12,take(v,living(a.foes)));break;
   case 5:all(2.35);for(const h of a.heroes)addEnergy(h,22);break;
   case 6:all(2.15);for(const j of living(a.foes))burning(j,5);break;
   case 7:{
     const j=front(a.foes);single(2.75,j);freeze(v,a.foes[j],2.5);life(weak(a.heroes),3.4);break;
   }
   case 8:{
     groupHeal(2.3);
     const j=a.heroes.findIndex(h=>!h.hp);
     if(c.revive&&j>=0){c.revive=0;heal(g,i,j,a.heroes[j].maxHp*.48,true)}
     else single(2.1);
     break;
   }
   case 9:for(const e of a.foes)freeze(v,e,2.1);all(1.68);break;
   case 10:all(2.15);charge(v,22);break;
   case 11:protect(i,2.7);all(1+c.maxHp*.13/c.atk);for(const j of living(a.heroes))heal(g,i,j,a.heroes[j].maxHp*.08);break;
   case 12:cleanse();groupHeal(2.15);single(1.9);burning(targetWas,4);break;
   case 13:repeated(5,.93);life(i,1.7);break;
   case 14:
     all(1.45);
     for(const j of living(a.foes)){toxin(j,4);freeze(v,a.foes[j],1.6)}
     protect(i,2.55);break;
   case 15:all(2);for(const e of a.foes)freeze(v,e,1.9);cleanse();break;
   case 16:for(let u=0;u<3;u++)single(1.7,weak(a.foes));break;
   case 17:all(full?6.6:3.3);break;
 }
 if(move)afterSkill(g,i,full,single,burning);
 facetCast(g,i);
 if(c.sets[3]>=6||p[19])for(const j of living(a.foes)){
   freeze(v,a.foes[j],.6*p[19]+(c.sets[3]>=6?1.2:0));
   if(p[19]===3)single(1.1,j);
 }
 for(const j of living(a.foes)){
   if(p[1]===3)burning(j,4);
   if(p[13])toxin(j,5);
 }
 if(p[17])shield(g,i,i,c.maxHp*.12*p[17],true);
 if(p[17]===3)for(const j of [i-1,i+1])shield(g,i,j,c.maxHp*.36,true);
 const path=Roads.buff(a);
 const healShare=.05*p[10]+(tally(a,1)>=5?.06:0)+(c.sets[1]>=6?.10:0)+(path.chorus||0);
 if(healShare)for(const j of living(a.heroes))heal(g,i,j,a.heroes[j].maxHp*healShare*c.heal);
 if(mix(a,1,3))for(const h of a.heroes)h.stun=0;
 if(p[10]===3)addEnergy(c,25);
 if(p[24]===3)c.charged=true;
 // Multi-hit criticals can otherwise refund a full skill every simulation step.
 c.energy=Math.min(c.energy,85);
 charge(v,5+p[31]*9+(p[31]===3?18:0)+(path.castCharge||0));
 if(!live(a.foes))win(g);
 return true;
}
function burst(g){
 const v=g.s.quest,a=v.run;
 if(a?.phase!=='fight'||!live(a.foes))return fail(g,'当前没有可以合击的目标');
 if(a.burst<100)return fail(g,'合击还没有蓄满');
 const p=a.cards,total=sum(a.heroes.map(c=>c.hp?c.atk:0));
 a.burst=p[35]===3?50:0;a.burstCount++;
 emit(g,'skill',{i:-1,j:target(a),fam:5,text:'星光合击'});
 for(const j of living(a.foes)){
   const mult=(1+.45*p[35])*(tally(a,5)>=5?2:1)*(a.map===10?1.6:1)*(1+(Roads.buff(a).burst||0))*(1+Stars.trait(v,11));
   strike(g,-1,j,2.3*total*mult,5,true);
   freeze(v,a.foes[j],mix(a,3,5)?3:1.2);
   if(mix(a,0,5))dot(a.foes[j],'burn',6,total*.25);
 }
 if(p[11])for(let j=0;j<3;j++)heal(g,-1,j,a.heroes[j].maxHp*.15*p[11],p[11]===3);
 for(const j of living(a.heroes)){
   const h=a.heroes[j];
   if(mix(a,1,5))heal(g,-1,j,h.maxHp*.24);
   if(mix(a,2,5))shield(g,-1,j,h.maxHp*.2,true);
   if(v.team.includes(17))addEnergy(h,18);
   if(tally(a,5)>=7)addEnergy(h,40);
 }
 if(!live(a.foes))win(g);
 return true;
}
function enemyMove(g,i){
 const v=g.s.quest,a=v.run,e=a.foes[i],party=a.heroes;
 if(!e.hp||!live(party))return;
 const attack=(k,n)=>hurt(g,i,k,n,true);
 const all=n=>{for(const j of living(party))attack(j,n)};
 const debuff=(k,key,t,scale)=>dot(party[k],key,t,e.atk*scale);
 const lock=(k,sec)=>freeze(v,party[k],sec);
 const healSelf=n=>{e.hp=Math.min(e.maxHp,e.hp+Math.round(n))};
 const armor=(u,n)=>{u.shield=Math.floor(Math.min(u.maxHp*.7,u.shield+n*u.maxHp))};
 const drain=(k,n)=>{if(party[k])party[k].energy=Math.max(0,party[k].energy-n)};
 const x=front(party),y=last(party),z=extreme(party,h=>h.energy,true);
 e.moves++;
 if(e.affix===5)lock(x,1);
 if(e.boss){
   const enraged=e.phase===2;
   switch(a.map){
     case 0:all(1.17);break;
     case 1:all(.65);for(const j of enraged?living(party):[y])debuff(j,'burn',4,.4);break;
     case 2:{for(const j of living(party)){healSelf(attack(j,1.04));if(enraged)drain(j,20)}break}
     case 3:attack(x,1.15);attack(x,1.2);if(enraged)attack(y,1.25);break;
     case 4:all(1.28);if(enraged)for(const j of living(party))lock(j,.92);break;
     case 5:armor(e,.08);if(enraged)all(1.36);else attack(x,1.63);break;
     case 6:all(enraged?1.37:.62);lock(extreme(party,h=>h.hp,true),2.8);break;
     case 7:all(1.11);for(const j of living(party))debuff(j,'burn',5,.33);break;
     case 8:all(1.16);for(const j of living(party))drain(j,enraged?38:19);break;
     case 9:if(enraged){all(1.46);e.period=Math.max(.67,e.period*.79)}else{healSelf(e.maxHp*.05);attack(x,1.66)}break;
     case 10:attack(x,1.46);attack(y,1.35);if(enraged)attack(weak(party),1.22);break;
     case 11:all(1.5);if(enraged)armor(e,.07);break;
   }
   return;
 }
 const move=foeTypes[a.map][e.id%4];
 switch(move){
   case 'heal':{
     const k=weak(a.foes),b=a.foes[k];
     if(a.map===9)for(const u of a.foes){if(u.hp)u.hp=Math.min(u.maxHp,u.hp+Math.ceil(u.maxHp*.09))}
     else if(b)b.hp=Math.min(b.maxHp,b.hp+Math.ceil(b.maxHp*.15));
     break;
   }
   case 'toxin':{const j=a.map===4?x:y;debuff(j,'poison',4,.36);attack(j,.85);break}
   case 'stun':attack(x,1.15);lock(x,1.28);break;
   case 'wing':attack(y,1.66);break;
   case 'guard':for(const b of a.foes)if(b.hp)armor(b,.14);break;
   case 'burn':for(const j of living(party).slice(0,2)){debuff(j,'burn',3,.26);attack(j,.7)}break;
   case 'steal':attack(z,1.25);drain(z,32);break;
   case 'leech':healSelf(attack(x,1.44));break;
   case 'shock':{const k=a.map===6?z:strongest(party);attack(k,1.05);lock(k,1.75);break}
   case 'spores':for(const j of living(party))debuff(j,'poison',4,.27);break;
   case 'double':attack(x,1.1);attack(x,1.1);break;
   case 'frost':attack(x,1.31);lock(x,1);break;
   case 'sweep':for(const j of living(party).slice(0,2))attack(j,1.15);break;
   case 'blast':all(.9);break;
   case 'backstun':attack(y,1.2);lock(y,1.5);break;
   case 'flurry':attack(y,.95);attack(y,.95);break;
   case 'crush':attack(x,2.1);break;
   case 'allstun':all(.74);for(const j of living(party))lock(j,.7);break;
 }
}
function dotBoost(v){return (1+Stars.trait(v,7))*(mix(v.run,0,2)?1.6:1)}
function burnPower(v,e,path){
 return (e.burnDmg||1)*(tally(v.run,0)>=5?1.4:1)*(1+(path.fireDmg||0))*dotBoost(v);
}
function areaTick(g){
 const v=g.s.quest,a=v.run,k=a.map,p=a.cards,path=Roads.buff(a);
 a.area++;
 for(const j of living(a.foes)){
   const e=a.foes[j];
   if(e.affix===4&&a.area%3===0)e.hp=Math.min(e.maxHp,e.hp+Math.ceil(e.maxHp*.05));
   if(e.routeRegen&&a.area%3===0)e.hp=Math.min(e.maxHp,e.hp+Math.ceil(e.maxHp*e.routeRegen));
   if(e.poison&&a.area%3===0&&mix(a,2,3))freeze(v,e,1.5);
   if(e.stun>0&&tally(a,3)>=7){
     const high=strongest(a.heroes);
     if(high>=0)strike(g,high,j,a.heroes[high].atk*.75,3,true);
   }
   const fire=e.burn?burnPower(v,e,path):0;
   const toxin=e.poison?(e.poisonDmg||1)*(1+.35*p[13])*(p[13]===3?2:1)*(1+(path.toxin||0))*dotBoost(v):0;
   if(fire+toxin>0)strike(g,-1,j,fire+toxin,fire?0:2,true);
   if(fire&&mix(a,0,1))recoverWeak(g,-1,.03);
   if(fire&&p[4]===3)for(const u of [j-1,j+1])strike(g,-1,u,fire*.5,0,true);
   if(k===7&&a.area%6===0)dot(e,'burn',3,e.maxHp*.01);
 }
 for(const j of living(a.heroes)){
   const c=a.heroes[j],n=(c.burn?c.burnDmg||1:0)+(c.poison?c.poisonDmg||1:0);
   if(n)hurt(g,-1,j,1,true,n);
   if(k===1&&a.area%5===0)addEnergy(c,12);
   if(k===3&&a.area%6===0)shield(g,j,j,c.maxHp*.09,true);
   if(path.regen&&a.area%3===0)heal(g,j,j,c.maxHp*path.regen);
   if(k===7&&a.area%6===0)dot(c,'burn',3,c.maxHp*.024);
   if(p[33]===3&&a.area%5===0)addEnergy(c,24);
 }
 if(k===6&&a.area%8===0)freeze(v,a.heroes[front(a.heroes)],1.2);
}

// Loot, permanent progression and optional support from the factory.
function giveXp(g,k,n,quiet=false){
 const v=g.s.quest,c=v.cats[k],before=c.level;
 if(c.level>=maxCat)return;
 c.xp+=n;
 while(c.level<maxCat&&c.xp>=need(c.level)){
   c.xp-=need(c.level);c.level++;
 }
 if(c.level>=maxCat)c.xp=0;
 if(!quiet&&c.level>before)message(g,'level',heroes[k].name+' 升至 Lv.'+c.level,{k},false);
}
function rewardItem(g,first){
 const v=g.s.quest,a=v.run,s=a.trial>=0?encounter(v).threat:a.stage,elite=a.stage%10===4,boss=a.stage%10===9;
 const k=zoneFam[a.map];
 const set=rnd(v)<.52?k:Math.floor(rnd(v)*6);
 const slot=first&&s<6?[0,3,1,4,5,2][s]:Math.floor(rnd(v)*6);
 const r=rnd(v);
 const bonus=r<.018?2:r<.26?1:0;
 const grade=within(Math.floor(s/24)+(boss||elite&&first?1:0)+bonus,0,5);
 const m=forgeItem(v,set,slot,grade);v.highest=Math.max(v.highest,grade);
 v.collected++;
 if(v.items.length>capacity||safeScrap(m,v.recycle)){
   let spare=v.items.pop();
   if(!safeScrap(spare,v.recycle)){
     v.reserve.push(spare);v.reserve.sort(reserveSort);
     spare=v.reserve.length>reserveCapacity?v.reserve.pop():null;
     if(spare!==m)note(a,'暂存 '+ranks[grade]+' '+itemName(m)+'，背包腾空自动取回');
   }
   if(spare){
     const pack=salvage(spare);grant(v,pack);grant(a.reward,pack);v.scrapped++;
     note(a,'回收 '+itemName(spare)+'  ＋'+pack.ore+' 星铁');
   }
 }else{
   a.loot.unshift(m.id);
   if(a.loot.length>24)a.loot.pop();
   message(g,'loot',ranks[grade]+' '+itemName(m),{id:m.id});
 }
}
function win(g){
 const v=g.s.quest,a=v.run,stage=a.stage;
 if(a.phase!=='fight')return;
 const q=encounter(v),trial=trials[a.trial],final=trial?a.wave+1===trial.rounds:q.boss;
 const boss=q.boss,elite=q.elite,first=!trial&&stage===v.cleared,mod=first?1.5:trial?.72:1;
 const lucky=a.foes[0].affix===0;
 // Set a non-fighting phase before any events can cause an autosave.
 a.phase=final?'win':'pick';
 const base=Math.min(360,q.threat),luck=(v.team.includes(16)?1.2:1)*(1+.01*v.trials[2]),reward=1+Number(elite)*.85+Number(boss)*2;
 const scale=mod*reward;
 const materials=1+Math.max(0,q.threat-360)/180;
 const loot={coin:Math.floor((42+7*base+.15*base*base)*scale*luck)*(lucky?2:1),ore:Math.floor((3+base*.42)*scale*luck),
   crystal:Math.floor((elite?2:boss?4:rnd(v)<.27?1:0)*(1+base/55)),food:Math.floor((1+base/14)*scale),
   badge:boss?3+Math.floor(base/30):elite?1:first&&stage%3===2?1:0};
 if(materials>1)for(const k of Object.keys(loot))loot[k]=Math.floor(loot[k]*materials);
 Roads.boostLoot(v,loot);
 Stars.bonusLoot(v,loot);
 const crossing=trial?null:Roads.complete(v,loot);
 const xp=Math.floor((14+q.threat*3.7+.065*q.threat*q.threat)*scale*(1+Stars.trait(v,0)));
 const fish=trial?0:boss?(first?5:2):first&&elite?2:0;
 const sky=first&&boss?1:0;
 a.won++;v.rounds++;
 if(lucky)v.lucky++;
 if(!trial){
   v.cleared=Math.min(stageCeil,Math.max(v.cleared,stage+1));
   v.stage=Math.min(v.cleared,stage+1);
 }else if(final){
   grant(loot,trialReward(a.trial,a.floor));
   v.trials[a.trial]=a.floor;
   note(a,trial.name+'突破 '+a.floor+' 层，'+trial.bonus);
 }
 if(first)for(let k=0;k<heroes.length;k++){
   if(unlockCat(v,g.s,k))message(g,'alert',heroes[k].name+' 加入队伍',{k});
 }
 grant(v,loot);grant(a.reward,{...loot,xp,fish,sky});
 if(fish)g.addFish?.(fish);
 if(sky&&g.s.sky){g.s.sky.stars=(g.s.sky.stars||0)+sky;g.s.sky.total=(g.s.sky.total||0)+sky}
 for(let k=0;k<v.cats.length;k++){
   if(!v.cats[k].open)continue;
   const bench=!v.team.includes(k);
   const c=v.cats[k],prev=expertise(c);
   giveXp(g,k,bench?Math.floor(xp*.4):xp,bench);
   if(!bench)c.victory=Math.min(1e9,c.victory+(boss?5:elite?3:1));
   if(!bench&&prev<expertise(c)){
     const txt=heroes[k].name+(prev?' 招式升到 '+expertise(c)+' 阶':' 解锁双招式，队伍页可选');
     note(a,txt);message(g,'alert',txt,{k},false);
   }
 }
 if(first||elite||boss||rnd(v)<.58)rewardItem(g,first);
 if(boss&&first)rewardItem(g,true);
 if(boss||elite||lucky||stage===0&&first||rnd(v)<.38){
   const color=Math.floor(rnd(v)*6),level=within(1+Math.floor(q.threat/33)+(boss?1:0),1,maxGem);
   v.gems[color][level-1]++;note(a,gems[color].name+' Lv.'+level);
   message(g,'gem','获得 '+gems[color].name+' Lv.'+level,{color,level},false);
 }
 if(crossing){
   const e=events[crossing.id],route=e.choices[crossing.route];
   note(a,e.name+' · '+route.name+'  已完成');
   if(index(crossing.gem,gems.length)){
     const color=crossing.gem,level=within(2+Math.floor(q.threat/33),1,maxGem);
     v.gems[color][level-1]++;
     note(a,'奇遇额外获得 '+gems[color].name+' Lv.'+level);
     message(g,'gem','奇遇奖励 '+gems[color].name+' Lv.'+level,{color,level},false);
   }
   if(crossing.found){
     note(a,'带回 '+e.souvenir+'，'+e.bonus);
     message(g,'alert','获得纪念品「'+e.souvenir+'」  '+e.bonus,{souvenir:e.id});
   }else if(!v.souvenirs[e.id])note(a,e.souvenir+' · 再完成一次即可带回');
 }
 Stars.win(g,q,first);
 note(a,q.label+' 胜利 · '+shorten(loot.coin)+' 冒险币'+(lucky?' ×2 已计入':''));
 if(first){g.refresh?.();g.motion?.()}
 if(final){
   if(!trial&&!a.downs&&a.won===10)v.perfect++;
   a.restart=trial?0:2.5;
   message(g,'victory',trial?trial.name+' '+a.floor+' 层通过':maps[a.map].name+' 全区通过',{stage,first,trial:a.trial});
 }else{
   a.drawDelay=.94;
   a.event=trial?-1:waypoint(stage)?.id??-1;
   if(a.event>=0)prepareRoute(v);
   choices(v);
   emit(g,'reward',{stage,first,text:'通过 '+q.label+'，选择一张祝福',reward:loot});
 }
}
function loss(g,reason){
 const v=g.s.quest,a=v.run;
 if(a.phase!=='fight')return;
 a.phase='loss';if(a.trial<0)v.stage=a.stage;
 Roads.cancel(v);
 note(a,reason);
 message(g,'defeat',encounter(v).label+' '+reason+'，已保留收获',{stage:a.stage});
}
function battle(g,dt){
 const v=g.s.quest,a=v.run;
 if(a.phase!=='fight')return;
 if(!live(a.foes)){win(g);return}
 if(!live(a.heroes)){loss(g,'小队休整');return}
 a.time+=dt;a.dots+=dt;a.tap=Math.max(0,a.tap-dt);
 if(a.time>a.limit){loss(g,'挑战超时');return}
 if(a.dots>=1){
   a.dots--;
   areaTick(g);
   if(!live(a.foes)){win(g);return}
   if(!live(a.heroes)){loss(g,'小队休整');return}
 }
 for(const group of [a.heroes,a.foes])for(const b of group){
   if(b.stun)b.stun=Math.max(0,b.stun-dt);
   if(b.burn){b.burn=Math.max(0,b.burn-dt);if(!b.burn)b.burnDmg=0}
   if(b.poison){b.poison=Math.max(0,b.poison-dt);if(!b.poison)b.poisonDmg=0}
 }
 Stars.tick(g,dt);
 if(!live(a.foes)){win(g);return}
 if(v.auto&&a.burst>=100&&!a.heroes.some(h=>h.id===17&&h.energy>=100&&h.hp&&!h.stun)){
   burst(g);if(a.phase!=='fight')return;
 }
 for(let i=0;i<3;i++){
   const c=a.heroes[i];
   if(!c.hp||c.stun)continue;
   if((c.cd-=dt)<=0){
     c.cd+=c.period;c.swings++;
     attack(g,i,target(a));
     addEnergy(c,(heroes[c.id].gain+(a.cards[15]===3?6:0)+4*a.cards[25]+(Roads.buff(a).gain||0))*(a.map===11?1.3:1));
     charge(v,4+(c.sets[5]>=6?5:0));
     if(!live(a.foes)){win(g);return}
   }
   if(v.auto&&c.energy>=100){
     skill(g,i);
     if(a.phase!=='fight')return;
   }
 }
 for(let i=0;i<a.foes.length;i++){
   const b=a.foes[i];if(!b.hp)continue;
   if(b.boss&&b.phase===1&&b.hp<=b.maxHp*.5){
     b.phase=2;
     if(a.map===0||a.map===11)b.shield+=Math.floor(.14*b.maxHp);
     if(a.map===7)b.interval=3.18*(a.trial===2?.58:1);
     b.charge=Math.min(b.charge,1.22);
     note(a,mobs[b.id].name+' 进入第二阶段');
     emit(g,'boss',{stage:a.stage,text:mobs[b.id].name+' 进入第二阶段'});
   }
   if(b.stun)continue;
   b.cd=Math.max(0,b.cd-dt);b.charge-=dt;
   if(b.charge<=0){
     b.charge+=b.interval;b.cd=Math.max(.56,b.cd);enemyMove(g,i);
   }else if(b.cd<=0){
     b.cd+=b.period;
     const j=front(a.heroes);
     hurt(g,i,j);
   }
   if(!live(a.heroes)){loss(g,'小队休整');return}
 }
}
function tick(g,dt,visible=true){
 const v=g.s.quest;
 if(!v||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(dt,.25);
 patrol(v,dt);
 const a=v.run;
 if(!visible||!a)return;
 if(a.phase==='win'&&v.loop&&a.trial<0){
   a.restart=Math.max(0,a.restart-dt);
   if(a.restart<=0)start(g,v.farm?a.start:Math.min(v.cleared,a.stage+1));
   return;
 }
 if(a.phase==='pick'&&v.smart){
   a.drawDelay=Math.max(0,a.drawDelay-dt);
   if(a.drawDelay<=0)pick(g,smartChoice(v));
   return;
 }
 if(a.phase!=='fight')return;
 a.remain+=dt*v.speed;
 while(a.remain+1e-9>=1/60&&a.phase==='fight'){
   a.remain=Math.max(0,a.remain-1/60);battle(g,1/60);
 }
 if(a.phase!=='fight')a.remain=0;
}
const tasks=[
 ['第一场胜利','通过风车草原首关',1,v=>v.cleared,{coin:110,food:4}],
 ['小小收藏家','战斗获得 5 件装备',5,v=>v.collected,{ore:25,crystal:3}],
 ['学会训练','全体训练合计 5 级',5,v=>sum(v.cats.map(c=>sum(c.train))),{food:7,coin:240}],
 ['重归光彩','完成 1 次宝石合成',1,v=>v.merged,{ore:18,badge:1}],
 ['草原英雄','击退苔角鹿王',1,v=>v.book[3],{crystal:5,coin:450}],
 ['亲自上爪','点击怪物 50 次',50,v=>v.taps,{food:20,coin:200}],
 ['闪闪发光','拥有 1 件史诗装备',3,v=>v.highest,{badge:5,ore:100}],
 ['熔炉灯火','累计锻炼装备 6 次',6,v=>v.forged,{crystal:12,coin:780}],
 ['打造行家','打造 3 件套装',3,v=>v.crafted,{ore:85,food:28}],
 ['全套出发','为一只猫穿满 6 个部位',6,v=>Math.max(...v.cats.map(c=>len(c.gear))),{coin:1000,crystal:8}],
 ['金色星章','任意猫升到 2 星',2,v=>Math.max(...v.cats.map(c=>c.star)),{badge:7,food:25}],
 ['花园巡逻','领取巡逻奖励 5 次',5,v=>v.patrolTaken,{ore:100,coin:450}],
 ['战地手记','击败 24 种怪物',24,v=>len(v.book),{coin:3200,crystal:22}],
 ['彩虹牌盒','收集 20 张祝福牌',20,v=>len(v.found),{badge:12,food:110}],
 ['完美行程','从第一关起队员不倒下通关一张地图',1,v=>v.perfect,{crystal:20,ore:155}],
 ['大丰收','分解装备 80 件',80,v=>v.scrapped,{ore:240,coin:2200}],
 ['极地旅客','击退极光白熊',1,v=>v.book[27],{crystal:46,food:180}],
 ['全体集合','解锁 18 位伙伴',18,v=>v.cats.filter(c=>c.open).length,{badge:24,coin:7800}],
 ['齐心协力','任意一只猫穿齐同套 6 件',6,v=>Math.max(...v.cats.map(c=>{
    const rows=arr(6);for(const id of c.gear){const m=item(v,id);if(m)rows[m.set]++}return Math.max(...rows);
 }),0),{badge:15,ore:550}],
 ['海天一色','通过海底遗迹',90,v=>v.cleared,{crystal:75,coin:15700}],
 ['满页星光','收集全部 36 张祝福',36,v=>len(v.found),{badge:30,food:550}],
 ['大探险家','击败全部 48 种怪物',48,v=>len(v.book),{coin:48000,ore:2800}],
 ['星环之约','首次通过星环之城',120,v=>v.cleared,{badge:65,crystal:120}],
 ['新的一圈','无尽首轮再过一座城',130,v=>v.cleared,{coin:78000,ore:3500,food:800}],
 ['金色脚印','击败招财怪物 5 次',5,v=>v.lucky,{coin:1280,food:42}],
 ['擂台新星','首领擂台通过第 1 层',1,v=>v.trials[0],{badge:6,ore:55}],
 ['六道微光','萤火森林通过第 1 层',1,v=>v.trials[1],{food:80,crystal:14}],
 ['流星之眼','流星高塔通过第 1 层',1,v=>v.trials[2],{badge:10,coin:3200}],
 ['星夜旅人','三路试炼均通过 10 层',10,v=>Math.min(...v.trials),{food:270,crystal:130,badge:50}],
 ['群星相伴','三路试炼累计通过 100 层',100,v=>sum(v.trials),{coin:164000,ore:5700,food:1230}],
 ['整装待发','保存一套队伍与策略方案',1,v=>len(v.squads),{coin:240,food:5}],
 ['岔路来信','完成一次途中奇遇',1,v=>sum(v.visits),{coin:360,ore:24}],
 ['勇敢的脚步','完成一次冒险路线',1,v=>sum(v.daring),{crystal:8,badge:3}],
 ['旅行口袋','带回 6 件旅行纪念品',6,v=>len(v.souvenirs),{coin:3800,food:90}],
 ['十二座路标','每张地图都完成过奇遇',12,v=>maps.filter((_,k)=>v.visits[k*2]||v.visits[k*2+1]).length,{ore:730,crystal:56}],
 ['满载而归','集齐 24 件旅行纪念品',24,v=>len(v.souvenirs),{coin:63000,badge:40,food:320}],
 ['麦田访客','获得第 1 只星灵伙伴',1,v=>Stars.collection(v).count,{coin:150,food:6}],
 ['清晨的露水','任意星灵达到 20 级',20,v=>Math.max(...v.spirits.list.map(s=>s.level)),{ore:70,crystal:8}],
 ['风中的回声','星灵施放 100 次技能',100,v=>sum(v.spirits.list.map(s=>s.casts)),{badge:12,coin:2700}],
 ['闪亮新装','任意星灵完成首次进化',1,v=>Stars.collection(v).forms,{food:180,ore:420}],
 ['十二个脚印','遇见全部 12 只星灵',12,v=>Stars.collection(v).count,{coin:48000,badge:40}],
 ['云端的约定','全部星灵进化至最终形态',24,v=>Stars.collection(v).forms,{ore:5600,crystal:160,badge:130}]
].map(([name,desc,goal,read,reward])=>({name,desc,goal,read,reward}));
function claim(g,i){
 const v=g.s.quest,all=i===-1;
 let n=0;const pack=blank();
 for(let j=0;j<tasks.length;j++){
   if(!all&&i!==j)continue;
   const q=tasks[j];
   if(v.claimed[j]||q.read(v)<q.goal)continue;
   v.claimed[j]=true;grant(pack,q.reward);n++;
 }
 if(!n)return fail(g,'目前没有可领取的奖励');
 grant(v,pack);
 return message(g,'reward',(all?'领取 '+n+' 项奖励':tasks[i].name)+'  '+costText(pack),{reward:pack});
}

// Restore only whitelisted save fields. Gear references on the cats are the
// source of truth. Rebuild the reverse lookup so a piece cannot be worn twice.
const history=(rows,limit)=>Array.isArray(rows)?rows.slice(0,limit).filter(t=>typeof t==='string').map(t=>t.slice(0,160)):[];
function readItems(v,raw){
 if(!Array.isArray(raw.items))return;
 const byId=new Map();
 v.items=[];v.nextId=Math.max(1,int(raw.nextId,1e12));
 const bag=raw.items.slice(0,capacity);
 const overflow=Array.isArray(raw.reserve)?raw.reserve.slice(0,reserveCapacity):[];
 for(const row of [...bag,...overflow]){
   if(!obj(row)||!Number.isInteger(row.id)||!index(row.id-1,1e12)||byId.has(row.id))continue;
   if(!index(row.slot,6)||!index(row.set,6)||!index(row.rank,6))continue;
   const m={id:row.id,slot:row.slot,set:row.set,rank:row.rank,owner:-1,lock:row.lock===true,
     level:1,forge:int(row.forge,maxForge),mod:int(row.mod,mods.length-1)};
   m.level=Math.max(1,int(row.level,maxLevel(m)));
   if(row.industry===true){m.industry=true;if(index(row.design,mods.length))m.design=row.design}
   if(m.rank>=2&&row.etch>0){
     m.etch=int(row.etch,etchSteps.filter(([r])=>r<=m.rank).length);
     m.etchBase=m.industry?int(row.etchBase,m.etch):0;m.cultivated=true;
   }
   if(row.cultivated===true||m.industry||m.level>1||m.forge)m.cultivated=true;
   m.gems=arr(3,i=>{
     const gem=row.gems?.[i];
     if(i>=sockets(m)||!obj(gem)||!index(gem.color,6)||!Number.isInteger(gem.level)||!index(gem.level-1,maxGem))return null;
     return {color:gem.color,level:gem.level};
   });
   if(m.level>1||m.forge){
     // A transferred training bill can come from a higher rank. Its maximum
     // possible price is therefore the same slot at rank five.
     const estimate={},max={};
     for(const op of ['level','forge']){
       const from=op==='level'?1:0,stop=m[op];
       for(let i=from;i<stop;i++){
         grant(estimate,itemAt({...m,[op]:i},op,0));
         grant(max,itemAt({...m,[op]:i,rank:5},op,0));
       }
     }
     m.spent={};
     for(const key of Object.keys(max))m.spent[key]=int(row.spent?.[key],max[key],m.industry?0:estimate[key]);
   }
   if(m.rank&&obj(row.promotion)){
     const max={};m.promotion={};
     for(let r=0;r<m.rank;r++)grant(max,itemAt({...m,rank:r},'ascend',0));
     for(const key of Object.keys(max))m.promotion[key]=int(row.promotion[key],max[key]);
     m.cultivated=true;
   }
   if(v.items.length<capacity)v.items.push(m);
   else{
     if(m.lock||m.cultivated||hasTraining(m))continue;
     v.reserve.push(m);
   }
   byId.set(m.id,m);v.highest=Math.max(v.highest,m.rank);
   v.nextId=Math.max(v.nextId,m.id+1);
 }
 v.reserve.sort(reserveSort);
 for(let k=0;k<heroes.length;k++){
   v.cats[k].gear=arr(6,slot=>{
     const m=byId.get(raw.cats?.[k]?.gear?.[slot]);
     if(!m||m.slot!==slot||m.owner>=0||!v.cats[k].open||v.reserve.includes(m))return 0;
     m.owner=k;return m.id;
   });
 }
}
function readUnit(b,row){
 // A character may have gained levels or equipment in the moment between
 // victory and the draft. Preserve the health fraction across that change.
 const oldMax=Math.max(1,int(row.maxHp,ceiling,b.maxHp));
 const oldHp=int(row.hp,oldMax,oldMax);
 b.hp=oldHp?Math.max(1,Math.round(oldHp*b.maxHp/oldMax)):0;
 b.cd=real(row.cd,5,b.cd);
 b.shield=int(row.shield,Math.floor(b.maxHp*1.5));
 b.energy=real(row.energy,100);b.stun=real(row.stun,10);
 for(const kind of ['burn','poison']){
   b[kind]=real(row[kind],12);
   if(row[kind+'Dmg']!==undefined)b[kind+'Dmg']=int(row[kind+'Dmg'],Math.max(b.maxHp,1e8));
 }
 return b;
}
function readRun(v,row){
 if(!obj(row)||!['fight','pick','win','loss'].includes(row.phase)||!index(row.stage,stageCeil+1))return null;
 const phase=row.phase,stage=row.stage,start=row.start;
 const trial=exists(row.trial,trials.length),t=trials[trial],completed=phase==='pick'||phase==='win';
 const floor=t?row.floor:0,wave=t?row.wave:0;
 if(t){
   if(v.cleared<t.unlock||!index(wave,t.rounds)||!Number.isInteger(floor)||!index(floor-1,trialLimit))return null;
   if(floor!==v.trials[trial]+Number(phase!=='win'))return null;
   if(start!==trialStage(trial,floor,0)||stage!==trialStage(trial,floor,wave))return null;
   if(completed&&(wave+1===t.rounds)!==(phase==='win'))return null;
 }else{
   if(stage>v.cleared||!index(start,stage+1)||Math.floor(start/10)!==Math.floor(stage/10))return null;
   if(completed&&(v.cleared<=stage||(stage%10===9)!==(phase==='win')))return null;
 }
 const journey={phase,trial,stage,start};
 Roads.restoreRun(v,journey,row);
 const q=t?trialWave(trial,floor,wave):Roads.overlay(buildStage(stage,v.runs),journey);
 if(!Array.isArray(row.heroes)||row.heroes.length!==3||!Array.isArray(row.foes)||row.foes.length!==q.foes.length)return null;
 const team=arr(3,i=>row.heroes[i]?.id);
 if(new Set(team).size!==3||team.some(k=>!index(k,heroes.length)||!v.cats[k].open))return null;
 if((phase==='fight'||phase==='pick')&&team.some((k,i)=>v.team[i]!==k))return null;
 if(q.foes.some((b,j)=>row.foes[j]?.id!==b.id))return null;
 const limit=q.limit;
 const a={...journey,floor,wave,map:q.map,heroes:[],foes:q.foes,time:real(row.time,limit),limit,
   focus:int(row.focus,q.foes.length-1),burst:real(row.burst,100),tap:real(row.tap,.19),
   cards:arr(cards.length,i=>int(row.cards?.[i],3)),choices:[],rerolls:int(row.rerolls,2),
   reward:{...blank(),xp:0,fish:0,sky:0,dew:0,shards:0},loot:[],won:(t?wave:stage-start)+Number(completed),
   notes:history(row.notes,5),dots:real(row.dots,1),area:int(row.area,limit),
   restart:real(row.restart,2.5),drawDelay:real(row.drawDelay,4),remain:real(row.remain,1/60)};
 if(sum(a.cards)!==(t?t.starter+wave:stage%10))return null;
 for(const key of ['damage','best','downs','specials','burstCount'])a[key]=int(row[key]);
 for(const k of Object.keys(a.reward))a.reward[k]=int(row.reward?.[k]);
 if(Array.isArray(row.loot))a.loot=row.loot.slice(0,24).filter(id=>Number.isInteger(id)&&index(id-1,1e12));
 Stars.begin(v,a,row.spirit);
 const state={...v,team,run:a,spirits:{...v.spirits,id:a.spirit?.id??-1}};
 a.heroes=team.map((k,i)=>{
   const src=row.heroes[i],b=readUnit(battleCat(state,i),src);
   b.swings=int(src.swings,100000);b.revive=int(src.revive,b.revive);b.brace=int(src.brace,b.brace);
   b.ward=b.ward&&src.ward===true;b.charged=src.charged===true;
   return b;
 });
 a.foes.forEach((b,j)=>{
   const src=row.foes[j];
   readUnit(b,src);b.moves=int(src.moves,100);
   if(b.boss&&src.phase===2){
     b.phase=2;
     if(q.map===7)b.interval=3.18*(trial===2?.58:1);
     if(q.map===9)b.period=within(real(src.period,b.period,b.period),.67,b.period);
   }
   b.charge=real(src.charge,b.interval,b.interval);
 });
 if(phase==='fight'&&(!live(a.heroes)||!live(a.foes)))return null;
 if(phase==='pick'){
   const offer=Array.isArray(row.choices)?row.choices.slice(0,3):[];
   if(offer.length===3&&new Set(offer).size===3&&offer.every(i=>index(i,cards.length)&&a.cards[i]<3))a.choices=offer;
   else {choices(state);v.seed=state.seed}
 }
 return a;
}
function load(raw,s={}){
 const v=defaults();
 if(!obj(s))s={};
 if(!obj(raw)){
   for(let k=0;k<heroes.length;k++)unlockCat(v,s,k);
   return v;
 }
 for(const k of [...Object.keys(resources),'kills','bosses','runs','collected','forged','merged','refined','crafted','scrapped','picks','patrolTaken','rounds','perfect','taps','lucky'])v[k]=int(raw[k],ceiling,v[k]);
 v.seed=int(raw.seed,0xffffffff)||v.seed;
 v.cleared=int(raw.cleared,stageCeil);v.stage=int(raw.stage,v.cleared,v.cleared);v.highest=int(raw.highest,5);
 v.ring=v.cleared<120?0:int(raw.ring,maxRing);
 v.trials=trials.map((t,k)=>v.cleared<t.unlock?0:int(raw.trials?.[k],trialLimit));
 for(const k of ['known','auto','smart','loop','farm'])if(typeof raw[k]==='boolean')v[k]=raw[k];
 if(!v.loop)v.farm=false;
 if([1,2,3].includes(raw.speed))v.speed=raw.speed;
 v.focus=exists(raw.focus,6);v.recycle=exists(raw.recycle,5);
 v.secondary=v.focus<0||raw.secondary===v.focus?-1:exists(raw.secondary,6);
 v.patrol=real(raw.patrol);v.log=history(raw.log,24);
 for(const k of Object.keys(resources)){
   v.patrolBank[k]=int(raw.patrolBank?.[k]);
   v.patrolRest[k]=real(raw.patrolRest?.[k],1);
 }
 v.book=arr(mobs.length,i=>int(raw.book?.[i]));
 v.found=arr(cards.length,i=>raw.found?.[i]===true);
 v.claimed=arr(tasks.length,i=>raw.claimed?.[i]===true);
 if(Array.isArray(raw.gems))v.gems=arr(gems.length,c=>arr(maxGem,i=>int(raw.gems[c]?.[i])));
 v.cats.forEach((c,k)=>{
   const row=raw.cats?.[k];
   if(!obj(row))return;
   c.open=c.open||row.open===true;
   c.level=Math.max(1,int(row.level,maxCat));
   c.xp=c.level===maxCat?0:int(row.xp,need(c.level)-1);c.star=int(row.star,maxStar);
   c.train=arr(3,i=>int(row.train?.[i],maxTrain));
   c.victory=int(row.victory,1e9);
   c.art=expertise(c)&&index(row.art,2)?row.art:-1;
 });
 for(let k=0;k<heroes.length;k++)unlockCat(v,s,k);
 const team=Array.isArray(raw.team)?raw.team.slice(0,3):[];
 if(team.length===3&&new Set(team).size===3&&team.every(k=>index(k,heroes.length)&&v.cats[k].open))v.team=team;
 Roads.load(v,raw);
 Stars.load(v,raw.spirits);
 v.squads.forEach((plan,i)=>{
   const k=raw.squads?.[i]?.spirit;
   if(plan){
     plan.spirit=Stars.open(v,k)?k:-1;
     const arts=raw.squads?.[i]?.arts;
     if(Array.isArray(arts))plan.arts=plan.team.map((_,j)=>index(arts[j],2)?arts[j]:-1);
   }
 });
 readItems(v,raw);
 v.run=readRun(v,raw.run);
 return v;
}

Stars.bind({sync,fail,message,active,emit,note,tally,strike,heal,shield,living,freeze,dot,charge,addEnergy,strongest,weak,target});
return {
 companions:Stars,facet,prismArts,etch,etchQuote,etchSteps,styleInfo,setArt,expertise,experience,lessons,
 capacity,reserveCapacity,maxCat,maxTrain,maxStar,maxForge,maxGem,maxRing,colors,families,maps,mobs,heroes,cards,resonance,resonanceSteps,duos,mix,partners,previewResonance,preference,resources,slots,sets,ranks,rarity,mods,gems,tasks,
 bonus,halo,defaults,load,refresh,unlock,option,tick,offline,start,abandon,preview,label,skill,tap,burst,pick,reroll,tally,
 trials,trialInfo,challenge,encounter,affixes,ringCost,ringQuote,refineRing,transferPreview,transfer,
 events,policies,collection,waypoint,chooseRoute,activeRoute,routePreview,routeFit,squadNames,saveSquad,loadSquad,clearSquad,squadPower,
 stats,partyPower,need,catCost,catQuote,raise,deploy,patrolRate,collect,claim,costText,can,
 item,itemName,itemStats,itemCost,itemQuote,improve,compare,equip,remove,best,bestAll,lock,scrap,salvage,recycleList,batch,sockets,maxLevel,
 gemText,insert,detach,openSockets,socketAll,merge,mergeAll,craftRank,craftCost,craft,manufactureInfo,manufacture
};
})();
if(typeof module!=='undefined')module.exports=FactoryQuest;
