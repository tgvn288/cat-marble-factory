/* The Midnight Freight League runs on the existing marble table. Hands
   are paid with energy. Their output is real and goes to the factory.
   Each job quotes the player's comfortable shot rate at the time of
   departure. Adding more machines later never increases a quoted target. */
const FactoryCards=(()=>{
'use strict';
const season=typeof FactoryCardSeason!=='undefined'?FactoryCardSeason:require('./cards-season');
const families=['连发','鎏金','星雷','发条','奇迹','花园','潮汐','装配'];
const colors=['#7ceeff','#ffe776','#ec9eff','#8dffae','#ff9283','#daff78','#65e4e6','#ffb364'];
// id + 100 denotes a foil upgrade of that card in this run.
const pool=[
 ['加宽漏斗',0,1,0,'burst','每发数量 ×2','持续 5 秒','持续 8 秒'],
 ['绿门开仓',0,1,0,'split','中门额外 +18，过中门得分翻倍','持续 7 秒','持续 11 秒'],
 ['双层棱镜',0,2,1,'diamond','全部下门的倍率翻倍','上门得分 ×2，持续 6 秒','上门得分 ×2，持续 10 秒'],
 ['蓝门列车',0,1,0,'train','两侧上门 +5，走两边得分翻倍','持续 7 秒','持续 11 秒'],
 ['加班工单',0,0,0,'parcel','本单永久增加出珠量和分数','每发 +1，得分 +8%','每发 +2，得分 +13%'],
 ['三轨齐鸣',0,2,2,'fan','同时向三扇上门出珠','持续 5 秒','持续 8 秒'],
 ['纸星瀑布',0,1,1,'star','每 3 发数量和得分翻倍','持续本单，最多叠三层','改为每 2 发触发'],
 ['复制工房',0,2,2,'gear','本单根据连发牌累计增幅','每张已打出的连发牌 +15%','每张已打出的连发牌 +22%'],
 ['蜂蜜喷泉',1,1,0,'gold','所有新弹珠镀金','持续 6 秒','持续 9 秒'],
 ['烫金封签',1,1,0,'coin','金珠金币和得分 ×3','持续 7 秒','持续 11 秒'],
 ['锦鲤信使',1,0,1,'fish','收下临时邮票，可去商店消费','+5 邮票，+1 能量','+8 邮票，+1 能量'],
 ['藏宝地图',1,1,0,'treasure','命中发光门时金珠再得额外分','每颗 ×3，持续 8 秒','每颗 ×4，持续 10 秒'],
 ['手摇铸币',1,2,1,'value','本单每打 1 张鎏金牌都会增收','每张 +18% 得分和金币','每张 +30% 得分和金币'],
 ['黄金齿轮',1,2,2,'crown','所有新珠镀金，金珠收益翻 3 倍','持续 6 秒','持续 9 秒'],
 ['招财爪印',1,0,0,'basket','把当前局的邮票折算成加成','每张邮票 +1%，最多 +60%','每张邮票 +2%，最多 +100%'],
 ['金色旋风',1,2,2,'beacon','一次发出一轮礼花并点亮金门','金珠命中得分 ×5，持续 4 秒','金珠命中得分 ×5，持续 7 秒'],
 ['闪电邮戳',2,1,0,'pulse','积攒电荷，每层全厂与得分 +10%','本单 +2 层','本单 +4 层'],
 ['流星来信',2,1,0,'starbit','接下来出珠均带星，得分 ×2','持续 5 秒','持续 8 秒'],
 ['共振线圈',2,0,0,'orbit','每层电荷即刻转换为本单分数','60 分 / 层，保留电荷','115 分 / 层，保留电荷'],
 ['雷雨双生',2,2,1,'ghost','立刻复制当前电荷，最多 30 层','先额外加 1 层','先额外加 3 层'],
 ['电光跳跃',2,1,1,'jelly','连续换上门会积攒电荷','每次 +1，持续 10 秒','每次 +2，持续 13 秒'],
 ['极夜天窗',2,2,2,'snow','星珠金币和得分再 ×4','持续 7 秒','持续 10 秒'],
 ['虹桥工单',2,1,1,'island','本单起，每张新打出的星雷牌','电荷 +1，另送 1 能量','电荷 +2，另送 1 能量'],
 ['万星落海',2,3,2,'orbit','把 30 层电荷的力量提前借来','持续 5 秒','持续 8 秒'],
 ['重新上弦',3,0,0,'key','补给能量','+2 能量，此牌本单移除','+3 能量，此牌本单移除'],
 ['快进键',3,1,0,'speed','出珠速度提升，不改变订单目标','速度 ×1.6，持续 6 秒','速度 ×2，持续 8 秒'],
 ['热可可',3,1,0,'power','立即开启狂热，狂热中再延长','+3 秒，期间得分 +60%','+6 秒，期间得分 +60%'],
 ['保温杯',3,1,1,'bowl','让当前所有计时效果延长','延长 3 秒','延长 5 秒'],
 ['回收桶',3,0,0,'clock','弃掉另外三张牌，重新补牌','+1 能量','+2 能量'],
 ['口袋沙漏',3,1,1,'clock','延长本单倒计时，此牌本单移除','延长 4 秒，+1 能量','延长 7 秒，+2 能量'],
 ['蓄电池',3,1,1,'lab','本单的自然充能加快','速度 +35%','速度 +55%'],
 ['永动唱片',3,2,2,'disc','每打三张牌，自动增加能量','每次 +1，本单有效','每次 +2，本单有效'],
 ['彩虹招牌',4,2,2,'paint','每用过一种牌色，增加本单收益','每色 +18%','每色 +26%'],
 ['逢七加倍',4,1,1,'bell','本单每第 7 发变成星珠，数量','和得分 ×5','和得分 ×9'],
 ['柜台清仓',4,1,1,'gift','立即增加本单分数','当前目标的 7%，本单移除','当前目标的 11%，本单移除'],
 ['全城亮灯',4,3,2,'town','全场上门都能触发亮门奖励','所有得分 ×2，持续 9 秒','所有得分 ×3，持续 12 秒'],
 ['加急件',4,0,1,'ticket','减少 2 秒倒计时，换取强力爆发','得分和金币 ×3，持续 4 秒','得分和金币 ×3，持续 7 秒'],
 ['魔术口袋',4,1,1,'egg','随机启动两种基础效果','持续 6 秒，+1 能量','持续 10 秒，+2 能量'],
 ['炽热星心',4,2,2,'sun','所有槽位临时翻三倍','得分 ×3，持续 6 秒','得分 ×3，持续 9 秒'],
 ['压轴礼花',4,3,2,'blossom','每次射出三轨金色星珠','持续 5 秒','持续 8 秒'],
 ['春天来信',5,1,0,'leaf','播下种子，每颗每秒结 1 个果实','种下 2 颗','种下 3 颗'],
 ['水壶叮当',5,0,0,'bowl','立刻结出果实，并补给能量','+6 果实，+1 能量','+10 果实，+2 能量'],
 ['果酱工厂',5,1,0,'citrus','收走所有果实，直接换成本单得分','每个 42 分','每个 72 分'],
 ['满袋花香',5,1,1,'blossom','每颗种子让每发数量和得分提高','每颗 +20%，持续本单','每颗 +35%，持续本单'],
 ['蜂群出发',5,2,1,'fan','每秒额外收获，所有新珠镀金','+3 果实，持续 7 秒','+5 果实，持续 10 秒'],
 ['春雷滚滚',5,1,1,'pulse','每颗种子换电荷，不移除种子','每颗 +2 层','每颗 +3 层'],
 ['丰收派对',5,2,2,'basket','每颗果实提升得分和金币','每颗 +5%，持续 6 秒','每颗 +7%，持续 9 秒'],
 ['生命之树',5,2,2,'town','种下 3 颗，每秒还会得到能量','每 3 秒 +1，持续本单','每 2 秒 +1，持续本单'],
 ['引潮风车',6,0,0,'fan','积累潮水，满 6 格自动涨潮','+2 潮水，+1 能量','+3 潮水，+1 能量'],
 ['浮木漂流',6,1,0,'shell','换掉其他牌，每张再积 1 格潮水','另外 +1 格','另外 +3 格'],
 ['海潮回旋',6,1,0,'jelly','每次换牌额外获得 1 格潮水','持续本单','还缩短换牌冷却至 0.7 秒'],
 ['鲸鱼喷泉',6,2,1,'beacon','涨潮期间每发变成三轨星珠','持续 9 秒','持续 14 秒'],
 ['贝壳商人',6,0,1,'bond','每次涨潮获得临时邮票，立刻 +2 潮水','每次 +6 邮票','每次 +10 邮票'],
 ['暴雨速递',6,1,1,'speed','涨潮时再加速，立刻 +1 潮水','出珠 ×1.6，持续本单','出珠 ×2，持续本单'],
 ['月下潮汐',6,2,2,'orbit','立刻涨潮，延长此次涨潮时间','再延长 2 秒','再延长 5 秒'],
 ['鲸落万物',6,3,2,'island','本单每次涨潮再加种子和电荷','+2 种子，+3 电荷','+3 种子，+5 电荷'],
 ['矿洞小车',7,0,0,'mine','获得装配零件，回复 1 能量','额外 +2 零件','额外 +4 零件'],
 ['黄铜流水线',7,1,0,'gear','每 4 发多出一列，数量与得分翻倍','持续本单','改为每 3 发'],
 ['蒸汽加压',7,1,0,'speed','获得零件并给出珠机加速','+2 零件，提速 55% 共 7 秒','+4 零件，提速 80% 共 10 秒'],
 ['铁花迸溅',7,1,1,'gold','本单每次装配都额外获得电荷','立即 +3，后续每张 +2','立即 +5，后续每张 +3'],
 ['废料回收车',7,0,1,'carticon','回收其他手牌，换牌并添零件','每换 1 张 +1 零件','每换 1 张 +2 零件'],
 ['齿轮温室',7,1,1,'leaf','播种，按当前零件数量收果实','+2 种子，每件 +1 果实','+3 种子，每件 +2 果实'],
 ['午夜总装厂',7,2,2,'factory','每 4 零件启动一列自动星珠','本单每 4 件触发 2 秒三星轨','本单每 4 件触发 3 秒三星轨'],
 ['流星冲压',7,2,2,'starbit','消耗全部零件，直接提升送货进度','每件 +2%，再 +1 能量','每件 +3%，再 +2 能量']
].map(([name,fam,cost,rare,icon,text,base,plus],i)=>({i,name,fam,cost,rare,icon,text,base,plus}));
const relics=[
 ['黄铜轨道','carticon','走两侧的上门时，数量和得分 +55%。'],
 ['备用电芯','power','每单的初始能量和上限 +2。'],
 ['幸运铜铃','bell','本单每出 12 发，下一张牌费用为零。'],
 ['发条红帽','speed','每张发条牌额外送 1 层电荷。'],
 ['云层口袋','gift','每次完成订单多得 12 张临时邮票。'],
 ['寿司饭团','fish','每次进入新一章时，恢复一颗心。'],
 ['黄金虎牙','gold','每第 4 发必为金珠，金珠得分增加 55%。'],
 ['复制图纸','book','每单首张连发牌使数量翻倍 8 秒。'],
 ['静电围巾','orbit','开局带 4 层电荷，星珠再加 35% 分。'],
 ['秒针假期','clock','每张订单多给 4 秒时间。'],
 ['翡翠算盘','diamond','累计打出 5 张牌时，获得 3 秒三轨出珠。'],
 ['四叶草章','leaf','每种牌色第一次打出时返还 1 点能量。'],
 ['留声机芯','disc','每张计时牌多持续 2 秒。'],
 ['手写菜单','bowl','每单中门 +8，过中门得分 +55%。'],
 ['蜂蜜日记','sun','命中发光门时，分数和金币再 ×1.6。'],
 ['流光梭子','starbit','每单前 6 秒星珠连发。'],
 ['云海车票','ticket','每次打出强化牌，获得 2 层电荷。'],
 ['夜光徽章','beacon','达成目标 60% 时，所有得分再翻倍。'],
 ['纸袋种子','leaf','每单开局自带 2 颗种子。'],
 ['回声海螺','shell','开局 2 潮水，每换一张牌从 1 格变 2 格。'],
 ['陶制花盆','bowl','果实超过 15 时，得分和金币 ×1.5。'],
 ['翻浪船票','ticket','每次涨潮额外持续 2 秒。'],
 ['三色花环','blossom','每打出 3 种不同颜色就收 6 个果实。'],
 ['摆渡灯','beacon','每次涨潮立即恢复 2 点能量。'],
 ['蓝莓糖','candy','每次获得 5 层电荷，额外得到 5 果实。'],
 ['调速飞轮','gear','每打出一张发条牌，获得 2 潮水。'],
 ['双面邮戳','post','每单第一张打出的牌强化生效。']
];
const pilots=[
 ['分珠快递',0,'一齐连发，强化中门和下门。',[0,0,1,2,3,4,24,25],7],
 ['烫金邮局',5,'先镀金，再叠金珠得分和金币。',[8,8,9,9,10,11,24,26],6],
 ['雷雨专列',10,'堆叠电荷，打出多层共振。',[16,16,17,18,19,20,24,25],8],
 ['奇迹小队',17,'七色牌组，首张异色牌返还能量。',[32,35,34,0,8,16,24,30],11],
 ['温室快车',1,'播种结果，趁果篮满时熬成果酱。',[40,41,42,42,43,16,25,24],18],
 ['潮汐邮船',12,'右键换牌，蓄满 6 格触发全手减费。',[48,49,50,51,53,8,9,24],19],
 ['上弦工坊',3,'不断充能加速。每张发条牌助你涨潮。',[25,25,24,28,29,31,2,51],25],
 ['春雷车队',7,'养花和蓄电组合，收果实打共振。',[40,41,42,45,17,16,18,19],24]
];
const pilotColor=[0,1,2,4,5,6,3,2];
const unlocked=(v,i)=>!!pilots[i]&&(i===3?v.wins>0:i===6?v.played>=35:i===7?v.seen.filter(Boolean).length>=28:true);
const lockNote=(v,i)=>i===3?'通关一次解锁':i===6?'出牌 '+Math.min(35,v.played)+'/35':'收集 '+Math.min(28,v.seen.filter(Boolean).length)+'/28 张';
const upgrades=[
 ['金箔浮雕','coin','全厂永久金币 +20% / 级',[4,8,14,22,34,50,70,95,124,160]],
 ['模具扩容','burst','主厂每发永久多出 1 颗',[8,21,46,82,140,230]],
 ['发条补给','power','开局多 1 点能量和上限',[10,26,58,106]],
 ['贵宾邮戳','ticket','开局多 12 张临时邮票',[9,22,40,75,130]],
 ['飞行徽章','speed','所有订单目标分数降低 5%',[12,29,60,105,155]],
 ['绝版印花','starbit','每级金珠价值倍率 +2',[14,32,58,90,135,192,260]]
];
// Only cards in successfully delivered orders count. The two printing plates
// are copied at departure, so changing a plan cannot refit a suspended run.
const styles=[
 ['三线齐发','fan',l=>'同时向三扇上门发射 '+(1+l)+' 秒'],
 ['金箔回收','coin',l=>'全弹珠镀金 '+(2+l)+' 秒，邮票 +'+(l+2)],
 ['引雷星轨','star',l=>'电荷 +'+(l*2)+'，发射星珠 '+(1+l)+' 秒'],
 ['满弦加速','speed',l=>'能量 +1，出珠加速 '+(l+1)+' 秒'],
 ['虹色通行','diamond',l=>'下张付费牌免费，全门点亮 '+l+' 秒'],
 ['四季温室','leaf',l=>'种子 +'+(l+1)+'，果实 +'+(l*3)],
 ['回旋浪花','shell',l=>'潮水 +'+(2+l)+'，立即可再次换牌'],
 ['精密压印','gear',l=>'装配 +'+(1+l)+' 件，每件加 1% 进度，最多 10%']
];
const practice=[1,9,25,55],tuition=[6,22,56,116];
const plateCount=v=>v.wins||v.practiced>=8?2:1;
function studyQuote(v,i){
 if(!Number.isInteger(i)||!styles[i])return null;
 const level=v.styles[i],cost=tuition[level]||0,goal=practice[level]||0,used=v.plates.includes(i);
 const ready=cost>0&&v.studies[i]>=goal&&v.foil>=cost;
 const canFit=level>0&&(used||v.plates.length<plateCount(v));
 return {level,cost,goal,ready,canFit,used,desc:styles[i][2](Math.min(tuition.length,level+1))};
}
function study(g,i){
 const v=g.s.cards,q=studyQuote(v,i);
 if(!q?.ready)return false;
 v.foil-=q.cost;v.styles[i]++;
 if(!q.level&&v.plates.length<plateCount(v))v.plates.push(i);
 return true;
}
function fitPlate(g,i){
 const v=g.s.cards,q=studyQuote(v,i);
 if(!q?.canFit)return false;
 if(q.used)v.plates.splice(v.plates.indexOf(i),1);
 else v.plates.push(i);
 return true;
}
function practiceOrder(v,a){
 let played=false;
 for(let i=0;i<families.length;i++)if(a.count[i]){
   v.studies[i]=Math.min(1e12,v.studies[i]+a.count[i]);played=true;
 }
 if(played)v.practiced=Math.min(1e12,v.practiced+1);
}
function imprint(g,f){
 const a=g.s.cards.run,lv=a.plates[f];
 if(!lv||a.count[f]%3)return null;
 const extend=(i,sec)=>{a.time[i]=Math.min(30,a.time[i]+sec)};
 switch(f){
   case 0:extend(5,1+lv);break;
   case 1:extend(8,2+lv);a.money+=lv+2;break;
   case 2:coats(a,lv*2);extend(17,1+lv);break;
   case 3:charge(a,1);extend(25,lv+1);break;
   case 4:a.gift=true;extend(35,lv);break;
   case 5:plant(a,lv+1);fruit(a,lv*3);break;
   case 6:tide(g,2+lv);a.reroll=0;break;
   case 7:parts(a,lv+1);a.points+=Math.ceil(a.quota*Math.min(10,a.parts)/100);break;
 }
 const relay=a.lastPlate>=0&&a.lastPlate!==f;
 if(relay){charge(a,1);a.points+=Math.ceil(a.quota*.05)}
 a.lastPlate=f;
 return {f,relay};
}
const chapters=['晚霞快件','月下车站','鲸歌远航'];
const bosses=[
 ['蒸汽巨喵','橘子要把第一车晚报送到河对面。','亮门每 3 秒换位。命中后得分 ×2.5。',0],
 ['月影狸猫','一只狸猫把夜班邮袋调了包。','每 6 秒进入 2 秒月影，只有金珠或亮门计分。',6],
 ['云海白鲸','最后一座灯塔在鲸鱼背上摇晃。','越接近终点要求越高，最后 40% 只收亮门或星珠。',17]
];
const rooms=[
 ['普通订单','parcel','完成送货，选 1 张卡。',1,15],
 ['特急委托','speed','少 5 秒，多 15 邮票，牌里必有强化。',1.06,30],
 ['明星订单','crown','目标提高 40%，额外获得遗物。',1.4,24],
 ['街角商店','basket','用临时邮票购入卡牌、遗物或补心。',0,0],
 ['精工台','wrench','免费强化一张牌，或恢复一颗心。',0,0],
 ['路边奇遇','balloon','遇见一位好心的旅客，挑选一份礼物。',0,0],
 ['章末特单','flag','完成后获得遗物和印箔。',1.55,36]
];
const defaults=()=>({seen:pool.map(()=>false),found:relics.map(()=>false),runs:0,wins:0,played:0,top:0,best:0,clear:pilots.map(()=>0),foil:0,earned:0,levels:upgrades.map(()=>0),auto:false,run:null,last:0,high:0,season:season.defaults(),studies:families.map(()=>0),styles:families.map(()=>0),plates:[],practiced:0});
const giltBonus=['再回 2 能量','三路连发 4 秒','立刻涨潮','发射星珠 6 秒','下张付费牌免费','种子、果实各翻倍','装配 +4，立刻开动星轨','保留一半已用零件'];
const key=n=>n%100,up=n=>n>=100,gilt=n=>n>=256&&n<=263,card=n=>pool[key(n)];
const readyGilt=(a,n)=>gilt(n)&&!(a.giltUsed&(1<<(key(n)-56)));
function signature(g,n,before){
 const a=g.s.cards.run;
 if(!readyGilt(a,n))return;
 const k=key(n)-56;
 a.giltUsed|=1<<k;
 switch(k){
   case 0:charge(a,2);break;
   case 1:a.time[5]=Math.min(30,a.time[5]+4);break;
   case 2:tide(g,6);break;
   case 3:a.time[17]=Math.min(30,a.time[17]+6);break;
   case 4:a.gift=true;break;
   case 5:plant(a,a.seeds);fruit(a,a.fruit);break;
   case 6:parts(a,4);break;
   case 7:parts(a,Math.floor(before/2));break;
 }
}
const valid=n=>Number.isInteger(n)&&(n>=0&&n<pool.length||n>=100&&n<100+pool.length||gilt(n));
const has=(a,k)=>a.relics.includes(k);
const extra=(a,k)=>a.time[k]>0;
const full=(a,k)=>extra(a,k)&&a.strong[k];
const playing=s=>s.cards?.run?.phase==='play'&&!s.cards.run.sleep;
const chapter=a=>Math.floor(a.floor/4);
const act=a=>chapter(a)%3;
const boss=a=>a.room===6;
const limit=a=>season.limit(a,6+a.battery+(has(a,1)?2:0));
const cap=a=>a?.deck.length>=36;
const turn=a=>a.floor%4+1;
const fee=(a,n)=>a.gift?0:Math.max(0,(card(n)?.cost||0)+season.surcharge(a,card(n)?.fam)-(a.surge>0?1:0));
const done=v=>v.clear.reduce((m,n)=>m+n,0);
function rnd(a){
 let u=a.seed|0;u^=u<<13;u^=u>>>17;u^=u<<5;
 a.seed=u>>>0||589;return a.seed/4294967296;
}
function choose(a,list){return list[Math.floor(rnd(a)*list.length)]}
function shuffle(a,l){
 const b=l.slice();
 for(let j=b.length-1;j>0;j--){
   const i=Math.floor(rnd(a)*(j+1));[b[i],b[j]]=[b[j],b[i]];
 }
 return b;
}
function route(a){
 if(turn(a)===4)return [6];
 const opt=[[0,1],[0,2],[3,4]][a.floor%4];
 if(turn(a)===1&&a.floor>1&&a.seed%2===0)return [0,5];
 if(turn(a)===2&&a.seed%4===1)return [5,2];
 return opt;
}
function fresh(i,seed,lv){
 const p=pilots[i];
 return {i,seed,phase:'map',sleep:false,floor:0,hp:3,room:0,ribbon:0,won:false,money:24+lv[3]*12,deck:p[3].slice(),relics:[p[4]],
   battery:lv[2],seal:lv[4],played:0,completed:0,earned:0,record:0,stars:0,fish:0,hits:0,revives:0,picks:[],replaced:false,prices:[],sold:[],supply:null,
   hand:[],stock:[],discard:[],points:0,quota:1,base:1,seconds:25,maxTime:25,age:0,energy:4,reload:0,beat:0,reroll:0,gift:false,charges:0,streak:0,best:0,
   parts:0,assembled:0,seeds:0,fruit:0,harvest:0,growth:0,water:0,surge:0,waves:0,colors:0,volts:0,
   plates:families.map(()=>0),lastPlate:-1,giltUsed:0,count:families.map(()=>0),time:pool.map(()=>0),strong:pool.map(()=>false),shots:0,casts:0,stamp:0,mark:-1,pulse:0,bonus:0,credit:0,extra:0,ease:0,spots:0,wind:0,train:0,alarm:0,mode:0,delay:0};
}
const stages=['map','play','pick','relic','shop','forge','event','win','loss','retry'];
function load(src){
 const v=defaults();if(!src)return v;
 season.setup(v,src.season);
 const n=(x,m=1e12)=>Number.isFinite(x)?Math.min(m,Math.max(0,x)):0,idx=(x,m)=>Math.floor(n(x,m));
 for(const k of ['runs','wins','played','top','best','foil','earned','high'])v[k]=idx(src[k]);
 v.clear=v.clear.map((_,k)=>idx(src.clear?.[k]));
 v.seen=v.seen.map((_,k)=>src.seen?.[k]===true);
 v.found=v.found.map((_,k)=>src.found?.[k]===true);
 v.levels=v.levels.map((_,i)=>idx(src.levels?.[i],upgrades[i][3].length));
 v.practiced=idx(src.practiced);
 v.studies=v.studies.map((_,i)=>idx(src.studies?.[i]));
 v.styles=v.styles.map((_,i)=>idx(src.styles?.[i],tuition.length));
 if(Array.isArray(src.plates))v.plates=[...new Set(src.plates.filter(i=>Number.isInteger(i)&&v.styles[i]))].slice(0,plateCount(v));
 v.auto=!!src.auto;v.last=idx(src.last,pilots.length-1);
 const q=src.run;
 if(!q||!Array.isArray(q.deck)||!stages.includes(q.phase)||!Array.isArray(q.relics))return v;
 const a=fresh(idx(q.i,pilots.length-1),idx(q.seed,4294967295)||841,v.levels);
 const ints={giltUsed:255,parts:16,assembled:16,seeds:8,fruit:40,water:5,waves:1024,colors:255,volts:1e5,floor:4000,hp:3,room:6,ribbon:1000,money:1e9,battery:4,seal:5,played:1e10,completed:4000,earned:1e10,record:1e35,stars:1e9,fish:1e9,hits:1e10,revives:1e6,
     shots:1e7,casts:1e6,charges:30,streak:2000,best:1e9,stamp:1e9,extra:1e5,spots:3,wind:1e5,train:2,alarm:2,mode:2};
 for(const [k,m] of Object.entries(ints))a[k]=idx(q[k],m);
 for(const [k,m] of Object.entries({harvest:1,growth:5,surge:30,points:1e35,quota:1e35,base:1e6,seconds:120,maxTime:120,energy:12,reload:18,beat:90,reroll:30,age:120,delay:1,credit:1,bonus:1000,ease:1000,pulse:1000}))a[k]=n(q[k],m);
 a.mark=[0,1,2].includes(q.mark)?q.mark:-1;
 if(q.cargo)a.cargo={ink:idx(q.cargo.ink,15),cash:idx(q.cargo.cash,90)};
 a.note=typeof q.note==='string'?q.note.slice(0,32):'';a.won=!!q.won;a.gift=!!q.gift;a.phase=q.phase;a.sleep=true;
 a.base=Math.max(.5,a.base);a.quota=Math.max(1,a.quota);a.maxTime=Math.max(1,a.maxTime);
 for(const k of ['deck','hand','stock','discard'])a[k]=Array.isArray(q[k])?q[k].filter(valid).slice(0,k==='hand'?4:42):[];
 a.relics=[...new Set(q.relics.filter(z=>Number.isInteger(z)&&relics[z]))].slice(0,relics.length);
 if(a.deck.length<4)return v;
 for(let j=0;j<a.count.length;j++)a.count[j]=idx(q.count?.[j],1e5);
 for(let j=0;j<pool.length;j++){a.time[j]=n(q.time?.[j],60);a.strong[j]=!!q.strong?.[j]}
 if(Array.isArray(q.picks))a.picks=q.picks.slice(0,4).filter((id,j)=>a.phase==='relic'||a.phase==='shop'&&j===2?Number.isInteger(id)&&relics[id]:valid(id));
 a.prices=Array.isArray(q.prices)?q.prices.slice(0,5).map(p=>idx(p,888)):[];
 a.sold=Array.from({length:5},(_,k)=>q.sold?.[k]===true);
 if(a.phase==='play'&&(a.hand.length!==4||a.room>2&&a.room!==6))a.phase='map';
 if((a.phase==='pick'||a.phase==='relic'||a.phase==='shop')&&a.picks.length<3)a.phase='map';
 a.replaced=a.phase==='pick'&&q.replaced===true;
 let equipped=0;
 a.plates=a.plates.map((_,i)=>{
   const lv=idx(q.plates?.[i],v.styles[i]);
   return lv&&++equipped<=plateCount(v)?lv:0;
 });
 if(Number.isInteger(q.lastPlate)&&a.plates[q.lastPlate])a.lastPlate=q.lastPlate;
 season.restore(v,a,q.contract);
 a.energy=Math.min(a.energy,limit(a));
 v.run=a;return v;
}
function refresh(g){
 const v=g.s.cards,L=v.levels;
 g.leagueBoost=(1+L[0]*.2+v.wins*.08)*season.progress(v).boost;
 g.worth*=g.leagueBoost;g.baseCount+=L[1];g.goldMultiplier+=2*L[5];
}
function addFoil(g,n){
 const v=g.s.cards;v.foil+=n;v.earned+=n;if(v.run)v.run.earned+=n;
}
function improve(g,i){
 const v=g.s.cards,cost=upgrades[i]?.[3][v.levels[i]];
 if(!cost||v.foil<cost)return false;
 v.foil-=cost;v.levels[i]++;g.refresh();g.motion();return true;
}
function start(g,i){
 const s=g.s,v=s.cards;
 if(!Number.isInteger(i)||!pilots[i]||v.run||!unlocked(v,i))return false;
 const a=v.run=fresh(i,Math.floor(g.random()*4294967295)||786,v.levels);
 a.money+=4*(s.supply?.up?.[6]||0)+3*(s.mill?.research?.[3]||0);
 if(s.mill)for(const k of s.mill.deck)if(s.mill.prints[k])a.deck.push(56+k+100*(s.mill.prints[k]-1));
 for(const k of v.plates)a.plates[k]=v.styles[k];
 season.begin(v,a);
 v.last=i;v.runs++;
 for(const n of a.deck)v.seen[key(n)]=true;
 v.found[a.relics[0]]=true;g.send('league',{what:'open'});return true;
}
function newRelics(a,n){
 const all=relics.map((_,i)=>i),unowned=all.filter(i=>!has(a,i));
 return shuffle(a,unowned.concat(shuffle(a,all.filter(i=>has(a,i))).slice(0,Math.max(0,n-unowned.length)))).slice(0,n);
}
function rewards(a,n=3,except=[]){
 const list=[];
 for(let i=0;i<n;i++){
    const chance=rnd(a),rarity=i===n-1&&a.room===2?2:chance<.17?2:chance<.61?1:0;
    const left=pool.filter(c=>!except.includes(c.i)&&!list.some(j=>key(j)===c.i));
    const options=left.filter(c=>c.rare===rarity);
    const focus=options.filter(c=>c.fam===pilotColor[a.i]||a.i===7&&c.fam===5);
    const learned=i===1&&except.length?left.filter(c=>a.plates[c.fam]>0):[];
    const same=learned.filter(c=>c.rare===rarity);
    const def=choose(a,i===0&&focus.length?focus:same.length?same:learned.length?learned:options);
    list.push(def.i+(a.room===1&&i===0||rnd(a)<.12?100:0));
 }
 return list;
}
const changeCost=8;
// Previewing or buying an alternate pack must not reroll the next route,
// relic or shuffle. The alternate pack is derived from the settled order.
function alternate(a){
 if(a?.phase!=='pick'||a.replaced||a.picks.length!==3)return null;
 const copy={seed:((a.seed^0x726f7574)>>>0)||589,i:a.i,room:a.room,plates:a.plates};
 return rewards(copy,3,a.picks.map(key));
}
function exchange(g){
 const a=g.s.cards.run;
 if(!a||a.sleep||a.money<changeCost)return false;
 const list=alternate(a);if(!list)return false;
 a.money-=changeCost;a.picks=list;a.replaced=true;
 g.send('league',{what:'change'});return true;
}
function duplicate(a,n){
 if(!valid(n)||up(n))return -1;
 return a.deck.indexOf(n);
}
function draw(a){
 if(!a.stock.length&&a.discard.length){a.stock=shuffle(a,a.discard);a.discard=[]}
 return a.stock.length?a.stock.pop():4;
}
const steps=[1810,2270,2380,2350,2930,3370,3520,3540,3950,4410,4830,4910];
const payable=room=>[0,1,2,6].includes(room);
function stamps(a,g,room=a.room){
 if(!payable(room))return 0;
 return rooms[room][4]+(has(a,4)?12:0)+(g.industrySize>=1250?6:0)+season.payout(g.s.cards,a).extra;
}
function quote(g,room,retry=false){
 const v=g.s.cards,a=v.run;
 if(!a||!payable(room))return {seconds:0,quota:0,stamps:0,foil:0,postage:0,detour:false};
 const cycle=Math.floor(a.floor/12),floor=a.floor%12;
 const seconds=26+(has(a,9)?4:0)+(room===6?6:0)-(room===1?5:0);
 const quota=Math.floor(steps[floor]*rooms[room][3]*(1-.05*a.seal)*Math.min(1e25,1.72**cycle)*(retry?.84:1));
 const foil=(room===6?6:room===2?4:room===1?3:2)+(g.industrySize>=100?1:0)+season.payout(v,a).bonus;
 return {...season.forecast(a,seconds,quota,retry),stamps:stamps(a,g,room),foil};
}
function dispatch(g,room,retry=false){
 const s=g.s,v=s.cards,a=v.run;
 if(!a||a.sleep||s.rail.trip||s.hatch.active||s.diner.active||s.isles.flight||s.tour.trip&&!s.tour.trip.sleep||(!retry&&(a.phase!=='map'||!route(a).includes(room))))return false;
 if(retry&&(a.phase!=='retry'||a.room!==room||!payable(room)||!a.hp))return false;
 a.room=room;a.note='';a.cargo=null;a.replaced=false;
 if(room===3){
   a.phase='shop';a.picks=[...rewards(a,2),newRelics(a,1)[0]];a.sold=[false,false,false,false,false];
   a.prices=[...a.picks.slice(0,2).map(n=>12+card(n).rare*6+Number(up(n))*8),35,24,14];
   return true;
 }
 if(room===4){a.phase='forge';return true}
 if(room===5){a.phase='event';a.mode=Math.floor(rnd(a)*3);return true}
 const q=quote(g,room,retry);
 const proto=fresh(a.i,a.seed,v.levels);
 for(const k of ['hand','stock','discard','seeds','fruit','harvest','growth','water','surge','waves','colors','volts','points','seconds','age','energy','reload','beat','gift','charges','streak','count','lastPlate','giltUsed','time','strong','shots','casts','stamp','mark','pulse','bonus','credit','extra','ease','spots','wind','train','alarm','delay'])a[k]=proto[k];
 a.phase='play';a.reroll=0;a.stock=shuffle(a,a.deck);
 for(let i=0;i<4;i++)a.hand.push(draw(a));
 a.maxTime=a.seconds=q.seconds;
 a.base=Math.max(1.4,g.speedBase*Math.max(g.power,g.idleFactor));
 a.quota=q.quota;
 a.energy=limit(a);a.charges=has(a,8)?4:0;
 season.dispatch(a,q);
 if(has(a,15))a.time[17]=6;
 if(has(a,18))a.seeds=2;
 if(has(a,19))a.water=2;
 a.parts=s.mill?.research?.[4]||0;a.assembled=0;a.ease+=a.parts*.04;
 g.balls.forEach(b=>{b.dispatch=false});g.shootFx={};g.motion();g.send('dispatch',{k:room});return true;
}
const period=a=>season.period(a,boss(a)?3:4.5);
function lane(a){
 const map=[1,2,0,1,0,2,1,0,2,0,1,2];
 return map[(Math.floor(a.age/period(a))+a.floor*5)%12];
}
function countdown(a){
 const p=period(a);
 return p-(a.age%p);
}
const rate=a=>(extra(a,58)?full(a,58)?1.8:1.55:1)*(extra(a,25)?(full(a,25)?2:1.6):1)*(extra(a,53)&&a.surge?(full(a,53)?2:1.6):1);
const combo=a=>1+.10*(extra(a,23)?30:a.charges);
const types=a=>a.count.filter(Boolean).length;
const garden=a=>(a.fruit>=15&&has(a,20)?1.5:1)*(extra(a,43)?1+a.seeds*(full(a,43)?.35:.2):1)*(extra(a,46)?1+a.fruit*(full(a,46)?.07:.05):1);
const scale=a=>combo(a)*garden(a)*(a.surge?2:1)*(1+a.bonus)*(1+(a.strong[7]?.22:.15)*a.count[0]*Number(extra(a,7)))*(1+(a.strong[12]?.3:.18)*a.count[1]*Number(extra(a,12)))*(1+(a.strong[32]?.26:.18)*types(a)*Number(extra(a,32)))*(extra(a,36)?3:1);
const hasGold=a=>extra(a,44)||extra(a,8)||extra(a,13)||extra(a,15)||extra(a,39);
function motion(g){
 const a=g.s.cards.run,m=g.gates;
 const width=season.width(a);
 if(width!==1)for(let j=0;j<3;j++)m[j].w*=width;
 if(extra(a,1))m[1].num+=18;
 if(has(a,13))m[1].num+=8;
 if(extra(a,3)){m[0].num+=5;m[2].num+=5}
 if(extra(a,2))for(let j=3;j<6;j++){m[j].num*=2;m[j].kind=3}
 if(extra(a,38))for(let j=0;j<9;j++)g.bins[j]*=3;
 m[lane(a)].kind=3;
}
function fire(g,b){
 const a=g.s.cards.run;
 if(g.warm)return;
 a.shots++;
 if(has(a,2)&&a.shots%12===0)a.gift=true;
 b.n+=a.extra;
 b.n*=extra(a,0)?2:1;
 if(hasGold(a)||has(a,6)&&a.shots%4===0)b.gold=true;
 if(extra(a,17)||extra(a,39)||extra(a,51)&&a.surge)b.star=true;
 if(extra(a,43))b.n+=Math.floor(b.n*a.seeds*(full(a,43)?.35:.2));
 let mult=(extra(a,0)?2:1)*(1+.1*a.extra)*(extra(a,38)?3:1)*(extra(a,2)?2:1);
 if(extra(a,57)&&a.shots%(full(a,57)?3:4)===0){b.n*=2;mult*=2}
 if(a.spots&&a.shots%(a.strong[6]?2:3)===0){const amount=1+a.spots;b.n*=amount;mult*=amount}
 if(extra(a,33)&&a.shots%7===0){const n=a.strong[33]?9:5;b.star=true;b.n*=n;mult*=n}
 b.dispatch=true;b.ticket=mult*season.wind(a);b.from=a.hits;b.box=a.floor;
}
// Replicate only after every shot-wide effect has been applied by the factory.
function split(g,b){
 if(g.warm)return;
 const a=g.s.cards.run;
 if(extra(a,5)||extra(a,39)||extra(a,51)&&a.surge){
   if(g.s.toys.left>0&&g.s.toys.skill===0)return;
   const near=g.nearestGate(b.x);
   for(let i=0;i<3;i++)if(i!==near)g.balls.push({...b,x:g.gates[i].x,dx:(g.random()-.5)*9});
 }
}
function gate(g,b,i){
 const a=g.s.cards.run;
 if(!b.dispatch||b.box!==a.floor||b.row!==1)return;
 if(has(a,0)&&i!==1)b.n+=Math.ceil(.55*b.n);
 const light=extra(a,35)||i===lane(a);
 const dark=boss(a)&&act(a)===1&&a.age%6>4;
 const tide=boss(a)&&act(a)===2&&a.points>=.6*a.quota;
 
 if((dark&&!b.gold||tide&&!b.star)&&!light)return;
 a.hits++;
 if(i!==a.mark&&a.mark>=0&&extra(a,20))coats(a,full(a,20)?2:1);
 a.mark=i;
 a.streak=light?Math.min(35,a.streak+1):0;a.best=Math.max(a.best,a.streak);
 let m=(light?(boss(a)&&act(a)===0?2.5:1.72):.73)*(light&&has(a,14)?1.6:1)*(1+.016*a.streak);
 m*=i===1?(extra(a,1)?2:1)*(has(a,13)?1.55:1):(extra(a,3)?2:1)*(has(a,0)?1.55:1);
 if(light&&b.gold&&extra(a,11))m*=full(a,11)?4:3;
 if(b.gold)m*=(has(a,6)?1.55:1)*(extra(a,13)||extra(a,9)?3:1)*(extra(a,15)?5:1);
 if(b.star)m*=2*(extra(a,21)?4:1)*(has(a,8)?1.35:1);
 if(g.s.fever>0)m*=1.6;
 if(extra(a,35))m*=full(a,35)?3:2;
 if(has(a,17)&&a.points>=a.quota*.6)m*=2;
 m*=season.gate(a,b,i,light);
 a.points+=49*Math.min(1.92,1+Math.log2(1+g.baseCount)*.066)*m*b.ticket*scale(a)/a.base;
 if(light)b.spotlight=true;
}
function payout(g,b){
 if(!b.dispatch)return 1;
 const a=g.s.cards.run;
 if(a.floor!==b.box)return 1;
 return scale(a)*(b.spotlight&&has(a,14)?1.6:1)*(b.gold&&(extra(a,9)||extra(a,13))?3:1)*(b.star&&extra(a,21)?4:1);
}
function charge(a,n){a.energy=Math.min(limit(a),a.energy+n)}
function fruit(a,n){a.fruit=Math.min(40,a.fruit+n)}
function plant(a,n){a.seeds=Math.min(8,a.seeds+n)}
function coats(a,n){
 const old=a.charges;
 a.charges=Math.min(30,old+n);
 if(has(a,24)){
   a.volts+=a.charges-old;
   while(a.volts>=5){a.volts-=5;fruit(a,5)}
 }
}
function tide(g,n){
 const a=g.s.cards.run;
 a.water+=n;
 while(a.water>=6){
   a.water-=6;
   a.waves++;
   a.surge=Math.min(25,a.surge+(has(a,21)?7:5));
   if(extra(a,52))a.money+=full(a,52)?10:6;
   if(extra(a,55)){plant(a,full(a,55)?3:2);coats(a,full(a,55)?5:3)}
   if(has(a,23))charge(a,2);
   g.send('highWater',{});
 }
}
function cycle(g,i){
 const a=g.s.cards.run,n=a.hand[i];
 a.hand[i]=draw(a);a.discard.push(n);
 tide(g,(has(a,19)?2:1)+Number(extra(a,50)));
}
function parts(a,n){
 a.parts=Math.min(16,a.parts+n);
 if(!extra(a,62))return;
 const groups=Math.floor(a.parts/4)-a.assembled;
 if(groups<=0)return;
 a.assembled+=groups;
 for(const k of [5,17])a.time[k]=Math.min(30,a.time[k]+groups*(full(a,62)?3:2));
}
function use(g,i){
 const s=g.s,v=s.cards,a=v.run;
 if(!playing(s)||!Number.isInteger(i)||a.delay||!valid(a.hand[i]))return false;
 const n=a.hand[i],j=key(n),d=card(n),q=up(n)||!a.casts&&has(a,26),f=d.fam,c=fee(a,n);
 if(c>a.energy)return false;
 if(a.gift&&(d.cost||season.surcharge(a,f)))a.gift=false;
 season.color(a,f);
 a.energy-=c;a.casts++;a.played++;v.played++;a.count[f]++;
 if(has(a,22)){
   a.colors|=1<<f;
   if(a.colors.toString(2).replace(/0/g,'').length>=3){fruit(a,6);a.colors=0}
 }
 if(f===7){parts(a,1);if(extra(a,59))coats(a,full(a,59)?3:2)}
 if(has(a,25)&&f===3)tide(g,2);
 if(a.count[f]===1&&has(a,11))charge(a,1);
 if(f===3&&has(a,3))coats(a,1);
 if(f===2&&a.wind){coats(a,a.wind);charge(a,1)}
 if(q&&has(a,16))coats(a,2);
 if(a.alarm&&a.casts%3===0)charge(a,a.alarm);
 if(has(a,10)&&a.casts%5===0)a.time[5]=Math.min(30,a.time[5]+3);
 if(has(a,7)&&f===0&&a.count[0]===1)a.time[0]=8;
 if(q)a.strong[j]=true;
 const duration=(sec,more,k=j)=>{a.time[k]=Math.min(30,a.time[k]+(q?more:sec)+(has(a,12)?2:0))};
 const permanent=()=>{a.time[j]=60};
 const storedParts=a.parts;
 switch(j){
   case 0:case 5:case 17:case 23:case 39:duration(5,8);break;
   case 1:case 3:case 9:duration(7,11);break;
   case 2:duration(6,10);break;
   case 38:duration(6,9);break;
   case 4:a.extra+=q?2:1;a.bonus+=q?.13:.08;break;
   case 6:a.spots=Math.min(3,a.spots+1);break;
   case 7:case 12:case 32:case 33:permanent();break;
   case 8:case 13:duration(6,9);break;
   case 10:a.money+=q?8:5;charge(a,1);break;
   case 11:duration(8,10);break;
   case 14:a.bonus=Math.max(0,a.bonus-a.credit);a.credit=Math.min(q?1:.6,a.money*(q?.02:.01));a.bonus+=a.credit;break;
   case 15:duration(4,7);g.send('dayBonus',{k:5,first:false});break;
   case 16:coats(a,q?4:2);break;
   case 18:a.points+=a.charges*(q?115:60);break;
   case 19:coats(a,a.charges+(q?6:2));break;
   case 20:duration(10,13);break;
   case 21:duration(7,10);break;
   case 22:a.wind=Math.max(q?2:1,a.wind);break;
   case 24:charge(a,q?3:2);break;
   case 25:duration(6,8);break;
   case 26:if(!s.fever)g.triggerHeat();s.fever=Math.min(g.heatTime+9,s.fever+(q?6:3));break;
   case 27:for(let i=0;i<a.time.length;i++)if(a.time[i]>0&&a.time[i]<60)a.time[i]=Math.min(30,a.time[i]+(q?5:3));break;
   case 28:for(let k=0;k<a.hand.length;k++)if(k!==i)cycle(g,k);charge(a,q?2:1);break;
   case 29:a.seconds+=q?7:4;a.maxTime+=q?7:4;charge(a,q?2:1);break;
   case 30:a.ease=Math.min(1.8,a.ease+(q?.55:.35));break;
   case 31:a.alarm=Math.max(a.alarm,q?2:1);break;
   case 34:a.points+=a.quota*(q?.11:.07);break;
   case 35:duration(9,12);break;
   case 36:a.seconds=Math.max(.2,a.seconds-2);duration(4,7);break;
   case 40:plant(a,q?3:2);break;
   case 41:fruit(a,q?10:6);charge(a,q?2:1);break;
   case 42:a.points+=a.fruit*(q?72:42);a.fruit=0;break;
   case 43:case 50:permanent();break;
   case 44:duration(7,10);break;
   case 45:coats(a,a.seeds*(q?3:2));break;
   case 46:duration(6,9);break;
   case 47:permanent();plant(a,3);break;
   case 48:tide(g,q?3:2);charge(a,1);break;
   case 49:for(let k=0;k<a.hand.length;k++)if(k!==i)cycle(g,k);tide(g,q?6:4);break;
   case 51:duration(9,14);break;
   case 52:permanent();tide(g,2);break;
   case 53:permanent();tide(g,1);break;
   case 54:tide(g,6);a.surge=Math.min(25,a.surge+(q?5:2));break;
   case 55:permanent();break;
   case 56:parts(a,q?4:2);charge(a,1);break;
   case 57:permanent();break;
   case 58:parts(a,q?4:2);duration(7,10);break;
   case 59:permanent();coats(a,q?5:3);break;
   case 60:for(let k=0;k<a.hand.length;k++)if(k!==i){cycle(g,k);parts(a,q?2:1)}break;
   case 61:plant(a,q?3:2);fruit(a,a.parts*(q?2:1));break;
   case 62:permanent();parts(a,0);break;
   case 63:a.points+=Math.ceil(a.quota*a.parts*(q?.03:.02));a.parts=a.assembled=0;charge(a,q?2:1);break;
   case 37:for(const m of shuffle(a,[0,1,2,3,8,9,17,25]).slice(0,2))duration(6,10,m);charge(a,q?2:1);break;
 }
 signature(g,n,storedParts);
 // Draw before discarding to avoid immediate repeats. Exhausted cards
 // come back in the next order, and never leave the player's deck.
 a.hand[i]=draw(a);
 if(![24,29,34].includes(j))a.discard.push(n);
 a.delay=.16;
 g.shootFx={n,age:a.age,slot:i,plate:imprint(g,f)};g.motion();g.send('cardCast',{n,i});
 return true;
}
function pitch(g,i){
 const a=g.s.cards.run;
 if(!playing(g.s)||!Number.isInteger(i)||a.reroll||!valid(a.hand[i]))return false;
 cycle(g,i);a.reroll=full(a,50)?.7:2;g.motion();
 g.send('league',{what:'pitch'});return true;
}
function collect(g,n){
 const v=g.s.cards,a=v.run;
 if(!valid(n)||cap(a))return false;
 a.deck.push(n);v.seen[key(n)]=true;return true;
}
function keep(g,k){
 const v=g.s.cards,a=v.run;
 if(has(a,k)){addFoil(g,3);return}
 a.relics.push(k);v.found[k]=true;
}
function advance(g){
 const v=g.s.cards,a=v.run;
 if(a.floor%4===3&&has(a,5))a.hp=Math.min(3,a.hp+1);
 a.floor++;v.top=Math.max(v.top,a.floor);
 if(a.floor%12===0){
   a.phase='win';a.ribbon++;a.won=true;v.wins++;v.clear[a.i]++;
   v.high=Math.max(v.high,a.ribbon);addFoil(g,12+4*a.ribbon);
   const prize=season.finish(v,a);
   if(prize)addFoil(g,prize);
   g.addFish(20);a.fish+=20;g.s.sky.stars+=3;g.s.sky.total+=3;a.stars+=3;g.refresh();g.motion();
 }else a.phase='map';
 a.picks=[];a.hand=[];a.sold=[];
}
function settle(g){
 const s=g.s,v=s.cards,a=v.run;
 const clear=season.eligible(a);
 if(!clear&&a.points>=a.quota)a.note='分数已够，还差星级验收。'+season.proof(a).hint;
 a.phase='pick';a.record=Math.max(a.record,Math.floor(a.points));v.best=Math.max(v.best,a.record);
 
 if(clear){
   const price=stamps(a,g);
   a.completed++;a.money+=price;
   const foil=(boss(a)?6:a.room===2?4:a.room===1?3:2)+(g.industrySize>=100?1:0);
   addFoil(g,foil+season.payout(v,a).bonus);a.fish+=foil;g.addFish(foil);
   practiceOrder(v,a);season.delivered(v,a);
   if(s.mill?.known&&a.count[7]){const M=typeof FactoryMill!=='undefined'?FactoryMill:require('./mill');M.delivery(g,a.count[7],boss(a))}
   if(boss(a)){
     s.sky.total++;s.sky.stars++;a.stars++;a.phase='relic';a.picks=newRelics(a,3);
   }else a.picks=rewards(a);
 }else{
   a.hp--;a.phase=a.hp<=0?'loss':'retry';a.picks=[];
   addFoil(g,1);
 }
 // Preserve the current stage after a previously suspended automatic move.
 g.refresh();g.motion();g.changeDelay=3.5;g.send('cardOrder',{clear});
}
function choice(g,i,merge=false){
 const v=g.s.cards,a=v.run;
 if(!a||a.sleep||!Number.isInteger(i)||merge&&a.phase!=='pick')return false;
 if(a.phase==='pick'){
   if(i < -1||i>2)return false;
   if(merge){
     const n=a.picks[i],idx=duplicate(a,n);
     if(idx<0)return false;
     a.deck[idx]=n+100;a.note='同名合成 · 「'+card(n).name+'」已强化，牌组张数不变';
   }else if(i>=0){if(!collect(g,a.picks[i]))return false}
   else a.money+=10;
   if(a.room===2){a.phase='relic';a.picks=newRelics(a,3)}
   else advance(g);
 }else if(a.phase==='relic'){
   if(!relics[a.picks[i]])return false;
   keep(g,a.picks[i]);advance(g);
 }else if(a.phase==='event'){
   if(![0,1,2].includes(i))return false;
   if(i===0){a.money+=25+5*a.mode;a.note='收到旅客送的 '+(25+5*a.mode)+' 张邮票'}
   if(i===1){
     if(a.hp<=1)return false;
     a.hp--;const k=newRelics(a,1)[0];a.note=has(a,k)?'重复遗物换成了 3 印箔':'收到了遗物「'+relics[k][0]+'」';keep(g,k);
   }
   if(i===2){
     const ids=a.deck.map((n,k)=>!up(n)?k:-1).filter(z=>z>=0);
     if(ids.length){const k=choose(a,ids);a.deck[k]+=100;a.note='旅客强化了「'+card(a.deck[k]).name+'」'}
     else{addFoil(g,4);a.note='收到 4 个印箔'}
   }
   advance(g);
 }else if(a.phase==='forge'){
   if(i<0){a.note=a.hp===3?'休息完，出发！':'休息后恢复了 1 颗心';a.hp=Math.min(3,a.hp+1)}
   else if(valid(a.deck[i])&&!up(a.deck[i])){a.deck[i]+=100;a.note='成功强化「'+card(a.deck[i]).name+'」'}
   else return false;
   advance(g);
 }else if(a.phase==='shop'){
   if(i<0)advance(g);
   else{
     if(!a.prices[i]||a.sold[i]||a.money<a.prices[i])return false;
     if(i<2){if(!collect(g,a.picks[i]))return false}
     else if(i===2)keep(g,a.picks[i]);
     else if(i===3){if(a.hp>=3)return false;a.hp++}
     else if(i===4){
       if(!Number.isInteger(g.shopRemoval)||a.deck.length<=5||!valid(a.deck[g.shopRemoval]))return false;
       a.deck.splice(g.shopRemoval,1);g.shopRemoval=-1;
     }else return false;
     a.money-=a.prices[i];a.sold[i]=true;
   }
 }else if(a.phase==='retry'){
   if(i===0)return dispatch(g,a.room,true);
   if(i===1&&!boss(a)){advance(g);return true}
   return false;
 }else if(a.phase==='win'){
   if(i!==0||a.floor>=3996)return false;
   season.continuation(a);
   a.hp=3;a.phase='map';
 }else return false;
 g.send('league',{what:'choose'});return true;
}
function tick(g,dt){
 if(!playing(g.s))return;
 const s=g.s,v=s.cards,a=v.run;
 a.age+=dt;a.seconds=Math.max(0,a.seconds-dt);a.delay=Math.max(0,a.delay-dt);
 a.reroll=Math.max(0,a.reroll-dt);a.surge=Math.max(0,a.surge-dt);
 a.harvest+=dt;
 if(a.harvest>=1){a.harvest--;fruit(a,a.seeds+(extra(a,44)?full(a,44)?5:3:0))}
 if(extra(a,47)&&(a.growth+=dt)>=(full(a,47)?2:3)){a.growth=0;charge(a,1)}
 const cardTime=dt*season.ink(a);
 for(let i=0;i<a.time.length;i++)if(a.time[i]&&a.time[i]<60)a.time[i]=Math.max(0,a.time[i]-cardTime);
 a.reload+=dt*(1+a.ease)/1.9;
 if(a.reload>=1){a.reload--;charge(a,1)}
 if(a.seconds<=0||season.eligible(a)){settle(g);return}
 if(a.contract?.ids.length)season.tick(a,i=>{
   const old=a.hand[i];a.hand[i]=draw(a);a.discard.push(old);
 });
 if(v.auto&&(a.beat-=dt)<=0){
   a.beat=1.12;
   let best=-1,score=-99;
   for(let i=0;i<a.hand.length;i++){
     const n=a.hand[i],k=key(n),d=card(n);
     if(fee(a,n)>a.energy)continue;
     if(k===63&&a.parts<5&&a.seconds>3||k===36&&a.seconds<3||k===42&&a.fruit<15&&a.seconds>2||k===45&&!a.seeds||k===18&&a.charges<3&&a.seconds>3||k===24&&a.energy>=limit(a)-1)continue;
     const w=(d.rare+1)*2+d.cost+(up(n)?1:0)+(d.fam===pilotColor[a.i]?1:0)+(a.plates[d.fam]&&a.count[d.fam]%3===2?5:0)+(k===40&&a.seeds<5?7:0)+(k===42&&a.fruit>=32?12:0)-(extra(a,k)?6:0)+(k===24&&a.energy<=2?8:0);
     if(w>score){score=w;best=i}
   }
   const used=best>=0&&use(g,best);
   if(!a.reroll&&(!used||has(a,19)||extra(a,50))){const k=a.hand.findIndex(n=>extra(a,key(n))||fee(a,n)>a.energy);if(k>=0||best<0)pitch(g,Math.max(0,k))}
 }
}
function pause(g,on=true){
 const v=g.s.cards,a=v.run;if(!a)return false;
 a.sleep=on;g.changeDelay=3.5;
 g.refresh();g.motion();return true;
}
return {changeCost,alternate,exchange,duplicate,gilt,giltBonus,readyGilt,styles,tuition,practice,studyQuote,study,plateCount,fitPlate,season,quote,stamps,period,pool,colors,families,relics,pilots,pilotColor,unlocked,lockNote,upgrades,chapters,bosses,rooms,defaults,key,up,valid,card,has,extra,full,playing,chapter,act,boss,limit,cap,turn,fee,done,route,load,refresh,addFoil,improve,start,dispatch,lane,countdown,rate,combo,types,scale,hasGold,motion,fire,split,gate,payout,use,pitch,choice,tick,pause};
})();
if(typeof module!=='undefined')module.exports=FactoryCards;
