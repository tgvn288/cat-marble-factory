/* The simulation uses cabinet pixels as world units. There is no DOM or
   system clock here. All collisions advance at a fixed 1/120 second. */
const FactoryGame=(()=>{
'use strict';
const Mill=typeof FactoryMill!=='undefined'?FactoryMill:require('./mill');
const Quest=typeof FactoryQuest!=='undefined'?FactoryQuest:require('./quest');
const Titan=typeof FactoryTitan!=='undefined'?FactoryTitan:require('./titan');
const Supply=typeof FactorySupply!=='undefined'?FactorySupply:require('./supply');
const Draft=typeof FactoryDraft!=='undefined'?FactoryDraft:require('./draft');
const Industry=typeof FactoryIndustry!=='undefined'?FactoryIndustry:require('./industry');
const Cards=typeof FactoryCards!=='undefined'?FactoryCards:require('./cards');
const Belts=typeof FactoryBelts!=='undefined'?FactoryBelts:require('./belts');
const Tour=typeof FactoryTour!=='undefined'?FactoryTour:require('./tour');
const Talents=typeof FactoryTalents!=='undefined'?FactoryTalents:require('./talents');
const Festival=typeof FactoryFestival!=='undefined'?FactoryFestival:require('./festival');
const Day=typeof FactoryDay!=='undefined'?FactoryDay:require('./day');
const Pond=typeof FactoryPond!=='undefined'?FactoryPond:require('./pond');
const Badges=typeof FactoryBadges!=='undefined'?FactoryBadges:require('./badges');
const Isles=typeof FactoryIsles!=='undefined'?FactoryIsles:require('./isles');
const Recipe=typeof FactoryRecipe!=='undefined'?FactoryRecipe:require('./recipe');
const Songs=typeof FactorySongs!=='undefined'?FactorySongs:require('./songs');
const Hatch=typeof FactoryHatch!=='undefined'?FactoryHatch:require('./hatch');
const Rush=typeof FactoryRush!=='undefined'?FactoryRush:require('./rush');
const Sky=typeof FactorySky!=='undefined'?FactorySky:require('./sky');
const Team=typeof FactoryTeam!=='undefined'?FactoryTeam:require('./team');
const Plugs=typeof FactoryPlugs!=='undefined'?FactoryPlugs:require('./plugs');
const Rail=typeof FactoryRail!=='undefined'?FactoryRail:require('./rail');
const Mine=typeof FactoryMine!=='undefined'?FactoryMine:require('./mine');
const Sea=typeof FactorySea!=='undefined'?FactorySea:require('./sea');
const Toys=typeof FactoryToys!=='undefined'?FactoryToys:require('./toys');
const Diner=typeof FactoryDiner!=='undefined'?FactoryDiner:require('./diner');
const Village=typeof FactoryVillage!=='undefined'?FactoryVillage:require('./village');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const step=1/120, maxAmount=1e100;
const costLimit=1e90;
const BOARD={left:36,right:504,wall:44,wallR:496,centre:270,rail:77,top:107,
  rows:[149,246],floor:370,comb:353,bin:52};
const stops=[
 {name:'暖阳车间',cat:'橘子',target:85000,mul:1,desc:'碰到星星弹簧，这颗弹珠的收益翻倍。',bins:[1,2,3,2,5,2,3,2,1],gravity:332,hue:'#ffad55'},
 {name:'薄荷温室',cat:'薄荷',target:8500000,mul:2,desc:'首次碰到绿叶弹簧，会多长出一份弹珠。',bins:[2,3,2,4,6,4,2,3,2],gravity:325,hue:'#76ed92'},
 {name:'珊瑚船坞',cat:'乌龙',target:650000000,mul:4,desc:'海流会推动弹珠，两边的金色槽收益更高。',bins:[8,3,2,3,5,3,2,3,8],gravity:352,hue:'#52e6ff'},
 {name:'霓虹街机',cat:'桃酥',target:38000000000,mul:8,desc:'彩灯每隔几秒换位，追着 12 倍大奖槽投球。',bins:[2,3,4,3,5,3,4,3,2],gravity:356,hue:'#ff76ac'},
 {name:'月面基地',cat:'可可',target:1650000000000,mul:16,desc:'重力更轻，月亮弹簧能把普通珠变成金珠。',bins:[4,3,5,3,9,3,5,3,4],gravity:228,hue:'#bdd4ff'},
 {name:'恒星熔炉',cat:'布丁',target:120000000000000,mul:32,desc:'倍率门移动得更快，狂热期间所有弹珠变金。',bins:[3,5,4,6,15,6,4,5,3],gravity:388,hue:'#ff9167'}
];
const night=[
 {name:'曲奇烘焙坊',cat:'奶油',mark:'cookie',desc:'撞曲奇积攒饼干，攒满后全场开派对，收入翻 3 倍。',bins:[1,4,2,3,6,3,2,4,1],gravity:370,hue:'#ffb66b'},
 {name:'青竹山谷',cat:'团子',mark:'leaf',desc:'风向每 5 秒切换，顺风侧的收集槽会变为 10 倍。',bins:[2,3,5,2,4,2,5,3,2],gravity:310,hue:'#8fe897'},
 {name:'极光冰湖',cat:'小雪',mark:'snow',desc:'冰槽吸收弹珠后逐级升到 15 倍，再次充满会碎裂重置。',bins:[2,3,2,3,5,3,2,3,2],gravity:295,hue:'#94ebff'},
 {name:'夜市灯会',cat:'灯芯',mark:'balloon',desc:'投中三扇不同的上门点亮灯笼，烟花让所有下门倍率加 3。',bins:[3,4,6,4,8,4,6,4,3],gravity:350,hue:'#ff8a8b'},
 {name:'星云驿站',cat:'波子',mark:'ghost',desc:'穿过紫色星门的弹珠会传送到对侧，数量翻倍。',bins:[7,4,2,3,9,3,2,4,7],gravity:235,hue:'#df9dff'},
 {name:'云上城',cat:'金穗',mark:'crown',desc:'追踪头戴王冠的弹簧，点亮它后所有槽位倍率加 8。',bins:[4,6,4,7,13,7,4,6,4],gravity:323,hue:'#ffe278'}
].map((d,i)=>({...d,target:stops[i].target,mul:stops[i].mul}));
const sea=Sea.route.map((d,i)=>({...d,target:stops[i].target,mul:stops[i].mul}));
const lines=[stops,night,sea],shifts=['日班','夜班','海班'];
const lineFor=s=>lines[s.line??(s.cycle%2)]??stops;
const met=(s,id)=>Number.isInteger(id)&&id>=0&&id<18&&id%6<=[s.seen,s.nightSeen,s.seaSeen][Math.floor(id/6)];
const nightState=()=>({cookie:0,party:0,lantern:0,fireworks:0,king:0,frost:Array(9).fill(0),ice:Array(9).fill(0)});
// Multipliers along the two edges. Side routes cross fewer springs, so their
// short peak windows grow stronger at later stops. The middle values are fixed.
const routes=[
 {left:3,right:2,hot:8,outer:3,inner:3},
 {left:5,right:3,hot:13,outer:5,inner:3},
 {left:3,right:2,hot:9,outer:4,inner:3},
 {left:5,right:4,hot:14,outer:4,inner:3},
 {left:6,right:4,hot:16,outer:4,inner:4},
 {left:7,right:4,hot:18,outer:5,inner:4}
];
const upgrades=[
 {name:'弹珠价值',icon:'value',base:100,ratio:3.25,max:180,info:'提高每颗弹珠的基础金币，所有倍率都生效。'},
 {name:'出珠速度',icon:'speed',base:500,ratio:3.5,max:19,info:'自动出珠更快，按住左键或空格还能持续加速。'},
 {name:'连发弹珠',icon:'burst',base:3500,ratio:7,max:19,info:'每次多发一颗。连发越多，走乘法门越划算。'},
 {name:'加法强化',icon:'split',base:1380,ratio:5.2,max:24,info:'绿色加法门每级多送 2 颗，每次发射只加一次。'},
 {name:'幸运金珠',icon:'gold',base:6500,ratio:5.6,max:16,info:'随机掉出高价值金珠，过门分裂时也保留金色。'}
];
const research=[
 {name:'精工模具',icon:'coin',base:3,ratio:1.6,max:12,info:'每级让所有车间的金币收益乘以 1.35。'},
 {name:'加速电机',icon:'power',base:4,ratio:1.5,max:8,info:'每级让手动加速的出珠倍率提高 0.25。'},
 {name:'金珠抛光',icon:'gold',base:5,ratio:1.55,max:8,info:'金珠的价值倍率每级提高 2。'},
 {name:'狂热电池',icon:'clock',base:5,ratio:1.55,max:8,info:'每级延长 2 秒狂热时间，狂热自动开启。'},
 {name:'自动采购',icon:'auto',base:8,ratio:1,max:1,info:'开启后每秒自动买升级，星图可调整次数与顺序。'}
];
const modules=[
 {name:'发条马达',icon:'clock',color:'#ffbf61',line1:'松开加速时，自动出珠速度提高 60%。',line2:'离线收入也提高 60%。'},
 {name:'分光棱镜',icon:'diamond',color:'#abecff',line1:'左上和正下方的蓝色门倍率各加 1。',line2:'例如 ×3 会变成 ×4。'},
 {name:'聚宝罗盘',icon:'map',color:'#70eabc',line1:'最左和最右两个收集槽的倍率各加 6。',line2:'适合瞄准两侧的倍率门。'},
 {name:'节拍铃铛',icon:'bell',color:'#ff9cac',line1:'追铃时间延长 3 秒，金珠雨延长 2 秒。',line2:'三连命中额外获得 1 鱼干。'},
 {name:'月光磁环',icon:'gold',color:'#dbb7ff',line1:'撞上特殊弹簧的普通珠有 50% 变成金珠。',line2:'每颗弹珠只判定一次。'},
 {name:'恒星火种',icon:'sun',color:'#ffab7e',line1:'狂热期间金币收入由 2 倍变成 3 倍。',line2:'礼物飞过机台中央时自动收取。'}
];
const contracts=[
 {name:'弹珠收藏家',icon:'burst',stat:'balls',unit:'颗入袋',targets:[100,1000,5000,25000,150000,800000,5e6,3e7,2e8,1e9]},
 {name:'黄金收集令',icon:'gold',stat:'gold',unit:'颗金珠',targets:[12,100,800,5000,30000,220000,1e6,1e7,1e8]},
 {name:'星星大碰撞',icon:'star',stat:'stars',unit:'次触发',targets:[40,400,2200,16000,95000,5e5,3200000,2e7,2e8]},
 {name:'升级爱好者',icon:'wrench',stat:'buys',unit:'次升级',targets:[5,20,45,75,105,145,200,275,375,500]},
 {name:'狂热节拍',icon:'power',stat:'fevers',unit:'次狂热',targets:[1,3,7,15,30,60,100,180,300,500]}
];
const defaults=()=>({
 version:1,money:0,earned:0,fish:0,fishEarned:0,cycle:0,stage:0,cleared:0,seen:0,cat:0,
 levels:[0,0,0,0,0],lab:[0,0,0,0,0],missions:[0,0,0,0,0],
 production:[0,0,0,0,0,0],stats:{balls:0,gold:0,stars:0,buys:0,fevers:0,visitors:0,seconds:0,best:0,bells:0,showers:0,rounds:0},
 records:[0,0,0,0],skin:0,night:nightState(),line:0,nightSeen:-1,sea:Sea.defaults(),seaSeen:-1,
 village:Village.defaults(),diner:Diner.defaults(),toys:Toys.defaults(),mine:Mine.defaults(),rail:Rail.defaults(),plugs:Plugs.defaults(),team:Team.defaults(),sky:Sky.defaults(),rush:Rush.defaults(),hatch:Hatch.defaults(),radio:Songs.defaults(),recipe:Recipe.defaults(),isles:Isles.defaults(),badges:Badges.defaults(),pond:Pond.defaults(),daylight:Day.defaults(),festival:Festival.defaults(),talents:Talents.defaults(),tour:Tour.defaults(),belts:Belts.defaults(),cards:Cards.defaults(),industry:Industry.defaults(),draft:Draft.defaults(),quest:Quest.defaults(),supply:Supply.defaults(),titan:Titan.defaults(),mill:Mill.defaults(),
 lock:-1,nextBell:8.5,bellTime:0,bellGate:-1,bellCount:0,rain:0,
 unlocked:0,equipped:[],workshopSeen:0,
 aim:270,charge:0,fever:0,stageTime:0,nextDrop:34,seed:Math.floor(Math.random()*4294967295)||77,
 prefs:{sound:true,music:false,motion:true,graphics:true,sharpText:true,largeText:false,guide:true,auto:false,advance:false,offline:true},
 saved:0,awayRate:0
});
function sanitize(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.levels)||raw.levels.length!==5||!Array.isArray(raw.production)||!raw.stats||!raw.prefs)throw Error('不是有效的猫猫弹珠厂存档');
 const state=defaults();
 const read=(v,lim=maxAmount,alt=0)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,0,lim):alt;
 for(const [key,max] of Object.entries({money:maxAmount,earned:maxAmount,fish:1e8,fishEarned:1e8,cycle:70,cleared:6,seen:5,cat:17,stage:5,seed:4294967295,saved:1e14})){
   state[key]=Math.floor(read(raw[key],max,state[key]));
 }
 state.seed=state.seed||77;
 state.records=state.records.map((v,k)=>Math.floor(read(raw.records?.[k],1e8)));
 state.skin=Math.floor(read(raw.skin,31));
 state.stage=Math.min(state.stage,state.cleared);
 state.line=state.cycle>0?([0,1,2].includes(raw.line)?raw.line:state.cycle%2):0;
 state.seen=Math.max(state.seen,state.cycle?5:state.stage);
 state.nightSeen=state.cycle?Math.max(state.line===1?state.stage:-1,Number.isInteger(raw.nightSeen)?clamp(raw.nightSeen,-1,5):-1):-1;
 state.seaSeen=state.cycle?Math.max(state.line===2?state.stage:-1,Number.isInteger(raw.seaSeen)?clamp(raw.seaSeen,-1,5):-1):-1;
 state.sea=Sea.load(raw.sea);
 if(!met(state,state.cat))state.cat=state.stage+state.line*6;
 for(const [k,lim] of Object.entries({cookie:1,party:6,lantern:7,fireworks:7,king:4})){
   state.night[k]=read(raw.night?.[k],lim);
 }
 for(let i=0;i<9;i++){
   state.night.frost[i]=read(raw.night?.frost?.[i],1);
   state.night.ice[i]=Math.floor(read(raw.night?.ice?.[i],3));
 }
 for(const [key,defs] of Object.entries({levels:upgrades,lab:research,missions:contracts,production:stops})){
   state[key]=defs.map((def,i)=>Math.floor(read(raw[key]?.[i],def.max??def.targets?.length??maxAmount)));
 }
 for(const k of Object.keys(state.stats))state.stats[k]=read(raw.stats[k]);
 state.village=Village.load(raw.village,state);state.diner=Diner.load(raw.diner);state.toys=Toys.load(raw.toys);state.mine=Mine.load(raw.mine);state.rail=Rail.load(raw.rail);state.plugs=Plugs.load(raw.plugs);state.team=Team.load(raw.team,state);state.sky=Sky.load(raw.sky,state);
 state.rush=Rush.load(raw.rush);state.radio=Songs.load(raw.radio);state.recipe=Recipe.load(raw.recipe,state);
 if(state.diner.active)state.rail.trip=null;
 state.hatch=Hatch.load(raw.hatch,state);state.isles=Isles.load(raw.isles,state);
 if(state.rail.trip||state.diner.active)state.hatch.active=null;
 if(state.rail.trip||state.diner.active||state.hatch.active)state.isles.flight=null;
 for(const k of Object.keys(state.prefs))if(typeof raw.prefs[k]==='boolean')state.prefs[k]=raw.prefs[k];
 state.prefs.auto=!!(state.prefs.auto&&state.lab[4]);
 state.unlocked=Math.max(state.cycle?6:state.cleared,Math.floor(read(raw.unlocked,6)));
 state.workshopSeen=Math.floor(read(raw.workshopSeen,state.unlocked));
 state.equipped=Array.isArray(raw.equipped)?[...new Set(raw.equipped)].filter(i=>Number.isInteger(i)&&i>=0&&i<state.unlocked).slice(0,2):[];
 for(const key of ['lock','bellGate'])state[key]=[0,1,2].includes(raw[key])?raw[key]:-1;
 state.nextBell=read(raw.nextBell,60,8.5);
 state.bellCount=Math.floor(read(raw.bellCount,2));state.rain=read(raw.rain,10);
 state.bellTime=read(raw.bellTime,10.5);
 if(!state.bellTime||state.bellGate===-1){state.bellGate=-1;state.bellTime=state.bellCount=0}
 state.aim=clamp(read(raw.aim,482,270),58,482);
 state.charge=read(raw.charge,1);state.fever=read(raw.fever,17+state.lab[3]*2);
 state.stageTime=read(raw.stageTime,1e10);state.nextDrop=read(raw.nextDrop,60,34);
 state.cards=Cards.load(raw.cards);state.industry=Industry.load(raw.industry,state);state.draft=Draft.load(raw.draft,state);
 state.belts=Belts.load(raw.belts);
 state.tour=Tour.load(raw.tour,state);
 state.talents=Talents.load(raw.talents,state);
 state.festival=Festival.load(raw.festival);state.pond=Pond.load(raw.pond);state.daylight=Day.load(raw.daylight);
 state.quest=Quest.load(raw.quest,state);state.supply=Supply.load(raw.supply,state);state.titan=Titan.load(raw.titan,state);state.mill=Mill.load(raw.mill,state);
 state.awayRate=read(raw.awayRate);Badges.load(raw.badges,state);
 return state;
}
function short(value,precision=1){
 let n=Number(value)||0;
 if(n<0)return '-'+short(-n,precision);
 if(n<10000)return ''+Math.floor(n);
 const units=['','万','亿','兆','京','垓','秭','穰','沟','涧','正','载'];
 let i=Math.floor(Math.log10(n)/4);
 if(i>=units.length)return n.toExponential(1).replace('+','');
 let a=n/Math.pow(10000,i);
 const d=a>=100?0:precision;
 if(a>=10000&&i+1<units.length){a=1;i++}
 return (Math.floor(a*10**d)/10**d)+units[i];
}
const basicValue=lev=>lev<5?lev+1:Math.round(1.4**(lev+1));
const rate=lev=>Math.round(14*(1.138**lev))/10;
const qty=(index,lvl)=>[basicValue(lvl),rate(lvl),lvl+1,4+2*lvl,3+3*lvl][index];
const researchQty=(index,lvl)=>[Math.round(100*(1.35**lvl))/100,2+lvl*.25,5+2*lvl,8+2*lvl,lvl][index];
const singleCost=(def,l)=>Math.min(costLimit,Math.ceil(def.base*def.ratio**l-1e-7));
function quote(state,i,amount=1,lab=false){
 const info=(lab?research:upgrades)[i],level=(lab?state.lab:state.levels)[i],funds=lab?state.fish:state.money;
 let cost=0,n=0,first=singleCost(info,level),limit=Math.min(info.max-level,lab?1:amount),remaining=funds;
 // MAX offers the next single purchase when no levels are yet affordable.
 while(n<limit){
   const more=singleCost(info,n+level);
   if(amount===Infinity&&n>0&&more>remaining)break;
   cost+=more;remaining-=more;n++;
 }
 return {cost,count:n,level,capped:level===info.max,can:n>0&&remaining>=0,remaining,first};
}
function mission(s,i){
 const task=contracts[i],tier=s.missions[i],v=Math.floor(s.stats[task.stat]),end=tier>=task.targets.length;
 const goal=task.targets[tier]||task.targets[task.targets.length-1],reward=1+Math.floor(tier/2);
 return {tier,value:v,goal,done:end,can:!end&&v>=goal,reward,ratio:Math.min(1,v/goal)};
}
function pinsFor(stage,nocturnal=false,maritime=false){
 const pins=[];
 // A negative coordinate is a spring bumper. Store only the left half and
 // mirror it, except for the unpaired centre line. Different gaps and slopes
 // change where a cascade concentrates.
 const rows=maritime?Sea.pins[stage]:nocturnal?[
  [[85,-159,233],[114,191,-270],[75,138,-215],[-108,178,253],[69,127,209,270]],
  [[86,-176,251],[117,223],[78,153,-243],[-104,188,270],[72,125,204]],
  [[67,-132,195,270],[102,-162,234],[89,161,-216],[123,175,270],[78,133,-191,246]],
  [[67,138,-220],[-103,181,270],[73,-131,206,270],[103,167,-243],[68,132,211,270]],
  [[72,166,-247],[-88,197,270],[105,-169,237],[81,130,205,-270],[106,174,239]],
  [[81,-159,213,270],[-110,195,-237],[60,118,185,-250],[96,-158,218,270],[66,126,188,234]]
 ][stage]:[
  [[114,166,218,270],[88,-140,192,244],[62,114,166,218,270],[88,140,192,-244],[62,114,166,218,270]],
  [[73,-136,212,270],[102,165,-240],[68,132,195,270],[99,-165,236],[65,126,195,270]],
  [[74,112,185,245],[132,-205,270],[67,123,165,227],[-94,203,253],[64,131,175,-270]],
  [[78,-155,228],[110,192,-270],[77,155,227],[112,-192,270],[78,154,232]],
  [[114,192],[-90,157,-238],[110,184,270],[76,-145,220],[100,176,270]],
  [[68,-129,187,240],[93,161,-217,270],[73,117,-164,224],[99,145,193,-248],[68,-119,171,217,270]]
 ][stage];
 const Y=[[181,210,279,308,337],[185,211,278,307,336],[181,211,281,308,334],
   [182,211,280,307,336],[184,209,279,306,335],[180,212,278,307,335]][stage];
 for(let row=0;row<rows.length;row++){
   for(const value of rows[row]){
     const left=Math.abs(value),special=value<0;
     for(const x of left===270?[270]:[left,540-left]){
       const d=Math.abs(x-270)/208;
       const curve=stage===1?Math.round((.5-d)*(row%2?-15:15)):stage===2?Math.round(6*Math.cos(x*.04)):0;
       pins.push({x,home:x,y:Y[row]+curve,baseY:Y[row],r:special?10:4,special,row,hit:0,dx:0,dy:0});
     }
   }
 }
 return pins;
}
class Game{
 constructor(data,send){
   this.s=data?sanitize(data):defaults();this.send=send||(()=>{});
   this.balls=[];this.bins=[];this.arcBudget=12;this.pins=[];this.gates=[];
   this.rings=new Float64Array(9);this.rateHist=new Float64Array(40);
   this.histIndex=0;this.histT=0;this.totalRate=0;this.rollingTime=0;
   this.dps=0;this.autoT=0;this.age=0;this.fireT=.01;this.aim=this.s.aim;
   this.drop=null;this.changeDelay=0;this.recoil=0;this.rainT=0;
   this.manual=0;this.tracking=-1;this.boost=false;this.warm=false;this.setMachine();
   this.serving=this.s.diner.active?Diner.track(this.s.diner.active):null;
   this.chew=0;this.bites=0;this.lastMeal=null;
 }
 random(){
   let x=this.s.seed|0;x^=x<<13;x^=x>>>17;x^=x<<5;this.s.seed=x>>>0;
   return this.s.seed/4294967296;
 }
 setMachine(){
   this.pins=this.s.isles.flight?Isles.pins(this.s.isles.flight):pinsFor(this.s.stage,this.night,this.maritime);
   if(!this.s.isles.flight)Plugs.apply(this);
   this.specials=this.pins.filter(p=>p.special);
   // Moving pins can drift up to 16 px from home. In each 16 px column
   // keep the candidates in the original collision order, even on air routes.
   this.pinsByRow=Array.from({length:5},(_,r)=>{
     const pins=this.pins.filter(p=>p.row===r);
     const columns=Array.from({length:35},()=>[]);
     for(let i=0;i<pins.length;i++){
       const p=pins[i],reach=16+15;
       for(let col=Math.max(0,(p.home-reach)>>4);col<=Math.min(34,(p.home+reach)>>4);col++)columns[col].push(i);
     }
     const y=pins[0].baseY;
     return {pins,columns,min:y-26,max:y+26};
   });
   this.balls.length=0;this.rings.fill(0);this.gates=[];
   this.bins=this.zone.bins.slice();
   this.fireT=.01;this.recoil=0;
   this.refresh();this.motion();
 }
 get factor(){return Math.pow(2,this.s.cycle)}
 target(i=this.s.stage){
   const n=this.s.cycle;
   // Let late shifts benefit from their cumulative bonuses. A prestige
   // still raises the quota, but the gap cannot grow without bound.
   const growth=3**Math.min(10,n)*2**Math.max(n-10,0)*(1+Math.max(n-10,0)*.045);
   return stops[i].target*growth*Draft.target(this.s.draft.grade);
 }
 get goal(){return this.target()}
 get done(){return this.s.cleared>this.s.stage}
 get end(){return this.done&&this.s.stage===5}
 get night(){return this.s.line===1}
 get day(){return this.s.line===0}
 get maritime(){return this.s.line===2}
 get stageAtlas(){return ['stops','nightstops','seastops'][this.s.line]}
 get line(){return lineFor(this.s)}
 get zone(){return this.line[this.s.stage]}
 get cookieGoal(){return 120*(1+this.s.levels[1])*(1+this.s.levels[2]*.65)}
 get iceGoal(){return 14*(1+this.s.levels[1])*(1+this.s.levels[2]*.5)}
 get heatTime(){return researchQty(3,this.s.lab[3])+(this.match?.[2]>=2?4:0)}
 get power(){return researchQty(1,this.s.lab[1])+(this.s.talents.pick[2]===2?1:0)}
 get speed(){return this.speedBase*(Cards.playing(this.s)?Cards.rate(this.s.cards.run):1)*(this.boost?Math.max(this.power,this.idleFactor):this.idleFactor)*(this.s.fever>0?1.35*(this.edicts[14]?1.45:1):1)}
 get firstCount(){return this.baseCount}
 get hotStart(){return Math.max(1,(this.s.cat===9?8:12)-this.s.sky.levels[3]-(this.edicts[16]?4:0))}
 get currentValue(){return this.worth*(this.vocal&&this.s.team.song?2:1)*(this.s.rail.bonus>0?2:1)*(this.s.fever>0?this.feverFactor:1)*(this.night&&this.s.stage===0&&this.s.night.party>0?3:this.maritime&&this.s.stage===4&&this.s.sea.rush>0?2:1)}
 mod(i){return this.s.equipped.includes(i)}
 equip(i){
   const s=this.s;
   if(!Number.isInteger(i)||i<0||i>=s.unlocked)return false;
   const idx=s.equipped.indexOf(i);
   if(idx>=0)s.equipped.splice(idx,1);
   else if(s.equipped.length>=2)return false;
   else s.equipped.push(i);
   this.refresh();this.motion();
   this.send('equip',{i,on:idx<0});
   return true;
 }
 refresh(){
   const s=this.s,lv=s.levels;
   this.speedBase=rate(lv[1]);this.worth=basicValue(lv[0])*this.zone.mul*this.factor*researchQty(0,s.lab[0]);
   this.goldMultiplier=researchQty(2,s.lab[2]);this.luck=qty(4,lv[4])*.01;
   // Never let display quality alter the random stream, collision count,
   // money or delivery timing. The renderer samples a subset on low quality.
   this.ballCap=570;
   this.baseCount=lv[2]+1;
   Village.refresh(this);
   this.worth*=this.townBoost;this.luck+=this.townLuck;Diner.refresh(this);Toys.refresh(this);Mine.refresh(this);
   this.idleFactor=this.mod(0)?1.6:1;Team.refresh(this);
   this.heatDivisor=(this.speedBase/1.4)**.8*((this.baseCount+qty(3,s.levels[3]))/5)**.73;
   this.feverFactor=(this.mod(5)?3:2)+(s.cat===5?1:0);
   this.sideBonus=(this.mod(2)?6:0)+(s.cat===2?4:0);
   Sky.refresh(this);Hatch.refresh(this);Isles.refresh(this);Pond.refresh(this);Rush.refresh(this);Talents.refresh(this);Tour.refresh(this);Belts.refresh(this);Cards.refresh(this);Industry.refresh(this);Draft.refresh(this);Quest.refresh(this);Supply.refresh(this);Titan.refresh(this);Mill.refresh(this);
   this.baseBins=this.zone.bins.map((v,i)=>v+(this.industrySize>=750?2:0)+(this.match[3]>=6?8:0)+(i===4?(this.edicts[8]?8:0)+2*s.sky.levels[1]+4*Hatch.power(s,17)+(s.talents.pick[1]===1?4:0):0)+((i===0||i===8)?this.sideBonus:0));
   this.bins=this.baseBins.slice();this.prism=this.mod(1)?1:0;
   this.s.bellTime=Math.min(this.s.bellTime,this.bellLimit);
 }
 motion(){
   const s=this.s,id=s.stage,t=s.stageTime,sw=Math.sin(t*.92),mid=Math.sin(t*.71),fast=Math.sin(t*1.52);
   if(!this.gates.length){
     this.gates=Array.from({length:6},(_,i)=>({x:0,y:BOARD.rows[i>2?1:0],w:0,mult:true,num:2,lit:0,group:i>2?1:0}));
   }
   function gate(g,x,w,n,m=true,kind=0){
     g.x=x;g.w=w;g.num=n;g.mult=m;g.kind=kind;
   }
   const a=this.gates, route=routes[id], hot=t%18>=this.hotStart;
   if(this.match[2]>=3||Cards.playing(s)||s.sky.levels[13]||this.tide||this.day&&id===2)for(let j=0;j<9;j++)this.bins[j]=this.baseBins[j];
   gate(a[0],122+mid*(id===5?19:12),89,route.left+this.prism+(s.talents.pick[6]===2?2:0),true,0);
   gate(a[1],270+(id===0?0:sw*19),100,qty(3,s.levels[3])+id*2+(s.cat===1?4:0)+(s.talents.pick[6]===1?10:0),false,1);
   gate(a[2],418+fast*(id===0?12:20),84,hot?route.hot+(s.talents.pick[7]===2?8:0):route.right,true,hot?3:2);
   const amp=id===5?34:24+id*3;
   gate(a[3],119+sw*amp,82,route.outer,true,2);
   gate(a[4],270+(id===5?fast*25:mid*22),76,route.inner+this.prism+(s.talents.pick[7]===1?2:0),true,0);
   gate(a[5],421-sw*amp,82,route.outer,true,2);
   if(this.night){
     if(!s.isles.flight)this.nightMotion(id,t);
   }else if(this.maritime){if(!s.isles.flight)Sea.motion(this,id,t)}else if(id===3&&!s.isles.flight){
     const current=Day.current(t);
     for(let i=0;i<9;i++)this.bins[i]=i===current?Math.max(this.baseBins[i],12+((i===0||i===8)?this.sideBonus:0)):this.baseBins[i];
   }
   if(this.day)Day.motion(this);
   if(s.cat===10)for(let j=3;j<6;j++)a[j].num++;
   Sky.motion(this);Hatch.motion(this,hot);
   Toys.motion(this);Industry.motion(this);Draft.motion(this);if(Cards.playing(s))Cards.motion(this);this.bestTray=Recipe.target(this);
   if(s.isles.flight){Isles.motion(this);return}
   if(this.day&&(id===2||id===4)){
     for(const p of this.specials){

       p.x=p.home+Math.sin(t*1.9+p.row)*(id===2?10:12);
       p.dx=1.9*Math.cos(t*1.9+p.row)*(id===2?10:12);
     }
   }
 }
 nightMotion(id,t){
   const u=this.s.night;
   if(id===1){
     this.wind=Math.floor(t/5)%2===0?1:-1;
     this.bins[0]=this.wind<0?10+this.sideBonus:this.baseBins[0];
     this.bins[8]=this.wind>0?10+this.sideBonus:this.baseBins[8];
     for(const p of this.specials){p.x=p.home+Math.sin(t*1.44+p.row)*14;p.dx=20.16*Math.cos(t*1.44+p.row)}
   }
   if(id===2){
     for(let k=0;k<9;k++)this.bins[k]=u.ice[k]===0?this.baseBins[k]:[0,7,10,15][u.ice[k]]+((k===0||k===8)?this.sideBonus:0);
   }
   if(id===3&&u.fireworks>0)for(let q=3;q<6;q++){this.gates[q].kind=3;this.gates[q].num+=3}
   if(id===4){
     const f=Math.sin(t*1.7)*40;
     this.portalX=137+f;this.portalR=540-this.portalX;
   }
   if(id===5){
     for(let k=0;k<9;k++)this.bins[k]=this.baseBins[k]+(u.king>0?8:0);
     this.crown=this.specials[Math.floor(t/4.2)%this.specials.length];
   }
 }
 nightTick(dt){
   const u=this.s.night;
   switch(this.s.stage){
     case 0:u.party=Math.max(0,u.party-dt);break;
     case 3:u.fireworks=Math.max(0,u.fireworks-dt);break;
     case 5:u.king=Math.max(0,u.king-dt);break;
   }
 }
 nightHit(p,b){
   const s=this.s,u=s.night;
   if(!s.stage&&!u.party){
     u.cookie+=b.n/this.cookieGoal;
     if(u.cookie>=1){u.cookie=0;u.party=6;this.send('night',{name:'曲奇派对',icon:'cookie',txt:'6 秒内收入 ×3'})}
   }
   if(s.stage===5&&p===this.crown&&!u.king){
     u.king=4;this.send('night',{name:'王冠闪耀',icon:'crown',txt:'4 秒内全槽倍率 +8'});
   }
 }
 aimAt(x){if(Number.isFinite(x))this.aim=clamp(x,58,482)}
 nearestGate(x){
   let best=0;
   for(let i=1;i<3;i++)if(Math.abs(x-this.gates[i].x)<Math.abs(x-this.gates[best].x))best=i;
   return best;
 }
 lockGate(id){
   this.s.lock=[0,1,2].includes(id)?id:-1;
   if(this.s.lock>=0)this.aimAt(this.gates[id].x);
 }
 get bellLimit(){return (this.s.stage===0?5.5:4.5)+(this.mod(3)?3:0)+(this.s.talents.pick[3]===2?2:0)}
 bellTick(dt){
   const s=this.s;
   if(s.rain>0){
     s.rain=Math.max(0,s.rain-dt);
     this.rainT-=dt;
     if(this.rainT<=0){
       this.rainT+=.19;
       for(let i=0;i<3;i++){
         const x=this.gates[i].x+(this.random()-.5)*28;
         this.balls.push({x,y:94+this.random()*12,dx:(this.random()-.5)*60,dy:60,n:this.baseCount,
           gold:true,mark:false,row:0,age:0,extra:1});
       }
     }
     return;
   }
   if(s.bellGate===-1){
     if((s.nextBell-=dt)<=0){
       // The first relay leads to the blinking right-hand multiplier.
       s.bellGate=s.stats.bells===0?2:(this.nearestGate(this.aim)+1+(this.random()>.5?1:0))%3;
       s.bellCount=0;s.bellTime=this.bellLimit;
       this.send('bell',{id:s.bellGate,first:s.stats.bells===0});
     }
   }else if((s.bellTime-=dt)<=0){
     s.bellTime=0;s.bellGate=-1;s.bellCount=0;s.nextBell=23+this.random()*9;
   }
 }
 chime(){
   const s=this.s,idx=s.bellGate;
   s.stats.bells++;s.bellCount++;Sky.bell(this);Talents.bell(this);
   this.send('chime',{id:idx,count:s.bellCount,x:this.gates[idx].x});
   if(s.bellCount===3){
     s.bellCount=0;s.bellTime=0;s.bellGate=-1;s.nextBell=27+this.random()*10;
     const bonus=(this.mod(3)?2:1)+(s.cat===3?1:0);
     s.rain=(this.mod(3)?6:4)+(s.cat===3?2:0)+(s.talents.pick[3]===2?2:0);this.rainT=0;s.stats.showers++;this.addFish(bonus);this.send('rain',{bonus});
   }else{
     s.bellGate=s.stats.showers===0?[0,1][s.bellCount-1]:(idx+1+Math.floor(this.random()*2))%3;
     if(s.bellGate===idx)s.bellGate=(idx+1)%3;
     s.bellTime=this.bellLimit;
   }
 }
 fire(){
   const n=this.baseCount,allGold=this.s.rain>0||this.day&&this.s.fever>0&&this.s.stage===5;
   const gold=allGold||this.random()<this.luck;
   const x=this.s.aim+(this.random()-.5)*4;
   this.balls.push({x,y:BOARD.top,dx:(this.random()-.5)*21,dy:55,n,gold,mark:false,row:0,
     age:0,extra:1});
   Talents.fire(this,this.balls[this.balls.length-1]);
   if(Sky.have(this,6)&&this.random()<.12)this.balls[this.balls.length-1].star=true;
   if(this.day&&Day.normal(this.s))Day.fire(this,this.balls[this.balls.length-1]);
   Recipe.fire(this,this.balls[this.balls.length-1]);Industry.fire(this,this.balls[this.balls.length-1]);
   const shot=this.balls[this.balls.length-1];Draft.fire(this,shot);Mill.fire(this,shot);
   const playing=Cards.playing(this.s);
   if(playing)Cards.fire(this,shot);
   Talents.pack(this,shot);
   Toys.extra(this,shot);
   if(playing)Cards.split(this,shot);else Draft.split(this,shot);
   this.recoil=1;
   if(!this.warm)this.send('fire',{x,gold:shot.gold});
 }
 fan(b,n,g){
   // Exact integer mass lives in n. At very high throughputs several
   // identically valued marbles travel together and share one trajectory.
   const room=this.ballCap-this.balls.length;
   const desired=b.row===1?12:5;
   let count=Math.min(n,desired,Math.max(1,room+1));
   if(room<this.ballCap*.23)count=Math.min(count,2);
   if(room<this.ballCap*.07)count=1;
   const x=b.x,oldDx=b.dx,oldDy=b.dy;
   const each=Math.floor(n/count),rest=n%count;
   const w=b.row===1?Math.min(98,27+count*10):Math.min(76,24+count*10);
   for(let j=0;j<count;j++){
     const next=j===0?b:{...b};
     const part=count===1?0:j/(count-1)-.5;
     next.n=each+(j<rest?1:0);
     next.x=clamp(x+part*Math.min(31,w*.34),48,492);
     next.dx=oldDx*.78+part*w*1.55+(this.random()-.5)*21;
     next.dy=clamp(oldDy*(.63+this.random()*.25),63,223);
     if(j>0)this.balls.push(next);
   }
   if(g)g.lit=1;
 }
 through(b){
   let hit=null;
   for(let j=b.row*3;j<b.row*3+3;j++){
     const g=this.gates[j];
     if(Math.abs(b.x-g.x)<=g.w/2){hit=g;break}
   }
   b.row++;
   if(b.row===1)b.upper=hit?this.gates.indexOf(hit):-1;
   if(hit){
     b.doors=(b.doors||0)+1;if(b.traits)Recipe.gate(b,b.row);
     if(b.row===1&&this.edicts[11]&&hit===this.gates[1])b.gold=true;
     if(b.row===1&&!this.warm){
       if(this.s.talents.master[3])Talents.hit(this,b,b.upper);
       if(this.s.draft.grade)Draft.gate(this,b,b.upper);
     }
     const value=hit.num+(b.star?2:0);
     if(!this.warm&&b.row===1&&Cards.playing(this.s))Cards.gate(this,b,this.gates.indexOf(hit));
     const n=hit.mult?b.n*value:b.n+value;
     if(this.day&&!this.warm&&b.row===1)Day.gate(this,hit);
     if(this.vocal&&!this.warm&&b.row===1)Team.note(this,hit);
     if(!this.warm&&b.row===1&&this.s.hatch.active)Hatch.charge(this,b,hit,n);
     if(!this.warm&&b.row===1&&this.s.rail.trip)Rail.through(this,hit);
     if(this.maritime&&!this.warm&&!this.s.isles.flight&&b.row===1)Sea.through(this,b,hit);
     if(!this.s.isles.flight&&this.night&&this.s.stage===3&&b.row===1&&!this.warm&&!this.s.night.fireworks){
       const u=this.s.night;
       u.lantern|=1<<this.gates.indexOf(hit);
       if(u.lantern===7){
         u.lantern=0;u.fireworks=7;this.send('night',{name:'花火盛会',icon:'balloon',txt:'7 秒内下门倍率 +3'});
       }
     }
     if(!this.warm&&b.row===1&&Tour.busy(this.s))Tour.gate(this,this.gates.indexOf(hit));
     if(!this.warm&&!Cards.playing(this.s)&&!Tour.busy(this.s)&&!this.s.rail.trip&&!this.s.hatch.active&&!this.s.isles.flight&&b.row===1&&this.gates[this.s.bellGate]===hit)this.chime();
     this.fan(b,n,hit);
     if(!this.warm)this.send('gate',{x:b.x,y:hit.y,n,kind:hit.kind,upper:b.row===1});
   }else if(b.n>1&&b.row===1)this.fan(b,b.n);
 }
 collide(b,p){
   const ax=b.x-p.x,ay=b.y-p.y,R=p.r+4.1;
   let r2=ax*ax+ay*ay;
   if(r2>=R*R)return;
   if(b.traits&&Recipe.pass(this,b,p))return;
   let dist=Math.sqrt(r2)||.001,nx=ax/dist,ny=ay/dist;
   if(r2<.0001){nx=0;ny=-1}
   b.x=p.x+nx*(R+.08);b.y=p.y+ny*(R+.08);
   let dot=(b.dx-p.dx)*nx+b.dy*ny;
   if(dot>=0)return;
   let factor=1+(p.special?.74:.51);
   b.dx-=dot*factor*nx;b.dy-=dot*factor*ny;
   if(Math.abs(b.dx)<19&&ny<-.56)b.dx+=(this.random()<.5?-1:1)*(27+this.random()*26);
   b.dx=clamp(b.dx*.91+(this.random()-.5)*9,-189,189);
   b.dy=Math.max(-126,b.dy);
   if(dot< -28){
     if(p.special&&!b.mark){
       b.mark=true;
       if(this.s.isles.flight)b.extra*=2;
       else if(this.night){b.extra*=2;if(!this.warm)this.nightHit(p,b)}
       else if(this.maritime){b.extra*=2;if(!this.warm)Sea.hit(this,b,p)}
       else if(this.s.stage===1)b.n*=2;
       else if(this.s.stage===4)b.gold=true;
       else b.extra*=2;
       if(this.s.talents.pick[5]===1)b.n+=Math.ceil(b.n/2);
       if(!b.gold&&this.mod(4)&&this.random()<.5)b.gold=true;
       if(!this.warm)this.s.stats.stars+=b.n;
     }
     if(b.traits)Recipe.collision(this,b,p);
     if(p.plug>=0)Plugs.bounce(this,b,p);
     if(!this.warm&&p.hit<.55)this.send('pin',{x:p.x,y:p.y,special:p.special});
     p.hit=1;
   }
 }
 moveBall(b,dt,gravity=(this.s.isles.flight?this.cloud.gravity:this.zone.gravity)*dt){
   const s=this.s;
   b.age+=dt;
   if(b.flash)b.flash=Math.max(0,b.flash-dt);
   if(b.traits)Recipe.motion(this,b,dt);
   if(s.isles.flight)Isles.move(this,b,dt);
   else if(this.night){
     if(s.stage===1&&b.y>167)b.dx+=this.wind*214*dt;
     if(s.stage===4&&!b.portal&&b.y>=206&&b.y<=227){
       if(Math.abs(b.x-this.portalX)<22||Math.abs(b.x-this.portalR)<22){
         b.portal=true;b.n*=2;b.x=540-b.x;b.y=220;b.dx*=-1;
         if(!this.warm)this.send('portal',{x:b.x,y:b.y});
       }
     }
   }else if(this.maritime)Sea.move(this,b);
   else if(s.stage===2)b.dx+=Math.sin(s.stageTime*1.83+b.y*.015)*102*dt;
   else if(s.stage===4)Day.move(this,b);
   if(s.toys.left>0&&s.toys.skill===1&&b.y>245){
     const want=clamp((this.magnet-b.x)*5,-290,290);
     b.dx+=(want-b.dx)*dt*7;
   }
   b.dy=Math.min(287,b.dy+gravity);
   b.dx*=.9991;b.x+=b.dx*dt;b.y+=b.dy*dt;
   if(b.x<48||b.x>492){
     b.x=clamp(b.x,48,492);b.dx*=-.81;
   }
   if(!b.ascending&&b.row<2&&b.y>=BOARD.rows[b.row])this.through(b);
   if(b.age<8.5&&!b.up&&!b.ascending){
     const grid=this.pinsByRow;
     for(let r=0;r<grid.length;r++){
       const row=grid[r];
       if(b.y<row.min)break;
       if(b.y>row.max)continue;
       const candidates=row.columns[b.x>>4],pins=row.pins;
       for(let j=0;j<candidates.length;j++){
         const i=candidates[j],pin=pins[i];
         if(Math.abs(b.x-pin.x)>=15||Math.abs(b.y-pin.y)>=15)continue;
         const old=b.x;
         this.collide(b,pin);
         if(old!==b.x){
           // A rebound or mirror plug can move the ball across columns.
           // Continue with the unvisited pins; never resolve a hit twice.
           for(let k=i+1;k<pins.length;k++){
             const next=pins[k];
             if(Math.abs(b.x-next.x)<15&&Math.abs(b.y-next.y)<15)this.collide(b,next);
           }
           break;
         }
       }
     }
   }
   if(!b.ascending&&!b.up&&b.y>BOARD.comb-7){
     const nearest=Math.round((b.x-36)/52);
     const divider=36+nearest*52;
     if(nearest>0&&nearest<9&&Math.abs(b.x-divider)<6.5){
       const side=b.x<divider?-1:1;
       if(b.y>=BOARD.comb||Math.hypot(b.x-divider,b.y-BOARD.comb)<6.5){
         b.x=divider+side*6.51;b.dx=side*(Math.abs(b.dx)*.62+18);b.dy=Math.max(32,b.dy);
       }
     }
   }
   if(b.y>=BOARD.floor||b.age>=10){
     const id=clamp(Math.floor((b.x-36)/52),0,8);
     this.land(b,id);
     return true;
   }
   return false;
 }
 addFish(n){
   this.s.fish=Math.min(1e8,this.s.fish+n);this.s.fishEarned+=n;
 }
 earn(n){
   const s=this.s;
   n=clamp(Math.round(n),0,maxAmount);
   s.money=Math.min(maxAmount,s.money+n);
   s.earned=Math.min(maxAmount,s.earned+n);
   s.production[s.stage]=Math.min(maxAmount,s.production[s.stage]+n);
   if(!this.done&&s.production[s.stage]>=this.goal&&!Draft.pending(s)){
     s.cleared++;
     const gold=Draft.finish(s);
     if(gold){this.refresh();this.motion()}
     const extraStars=(this.industrySize>=420&&s.cleared===6?2:0)+(this.edicts[23]?1:0)+Draft.stars(gold);
     Sky.add(this,1+extraStars);
     const newBranch=Industry.open(this);
     if(s.cleared===6)s.sky.done[s.line]++;
     if((s.cleared===1&&!s.cycle||s.cleared===6&&s.sky.done[s.line]===1)&&!s.isles.flight)this.send('unlockCloud',{n:Isles.completed(s)});
     const award=3+s.stage+(this.edicts[23]?4:0);
     const unlocked=s.cleared>s.unlocked;
     if(unlocked){
       s.unlocked=s.cleared;
       if(s.equipped.length<2){s.equipped.push(s.stage);this.refresh()}
     }
     this.addFish(award);this.changeDelay=3.5;
     this.send('clear',{zone:s.stage,award,unlocked,newBranch,extraStars,gold});
     Draft.offer(this);
   }
 }
 land(b,i){
   if(this.warm)return;
   const s=this.s;
   const bonus=Draft.pay(this,b)*Talents.pay(this,b,i)*(b.prism?this.rainbowPay:1)*(Cards.playing(s)?Cards.payout(this,b):1)*(s.talents.pick[0]===2&&b.doors>=2?1.6:1)*(s.talents.pick[9]===2&&b.mark&&b.gold?2:1);
   const amount=Math.max(1,Math.round(bonus*Recipe.boost(this,b,i)*(b.islandGem?3:1)*this.currentValue*(s.cat===0&&i===4?1.35:1)*b.n*b.extra*(b.bonus||1)*(b.star?4:1)*(s.sky.levels[12]&&b.doors>=2?1.5:1)*(b.mark?this.springBonus:1)*this.bins[i]*(b.gold?this.goldMultiplier*(s.stage===5&&s.daylight.left[5]&&Day.normal(s)?3:1):1)*(s.rain>0?1.6:1)));
   this.earn(amount);
   if(s.titan.on)Titan.land(this,b,i,amount);
   Village.production(this,b.n);
   const fed=s.diner.active&&Diner.feed(this,b,i);
   Toys.echo(this,b,i);if(b.traits)Recipe.plant(this,b,i);
   if(this.maritime&&!s.isles.flight)Sea.land(this,b,i);
   if(this.day&&!s.isles.flight)Day.land(this,b,i);
   if(!s.isles.flight&&this.night&&s.stage===2){
     const u=s.night;
     u.frost[i]+=b.n/this.iceGoal;
     if(u.frost[i]>=1){
       u.frost[i]=0;u.ice[i]=(u.ice[i]+1)%4;
       if(u.ice[i]===0)this.send('shatter',{i});
     }
   }
   const last=s.stats.balls;
   s.stats.balls+=b.n;if(!s.draft.first&&s.stats.balls-s.draft.startBalls>=350)Draft.offer(this,true);if(b.gold)s.stats.gold+=b.n;
   if(last<5e6)for(let j=1;j<6;j++)if(last<Recipe.need[j]&&s.stats.balls>=Recipe.need[j])this.send('newRecipe',{j});
   this.rings[i]=1;this.rateHist[this.histIndex]+=amount;this.totalRate+=amount;
   if(!s.fever){
     s.charge+=(this.edicts[12]?.0024:.0012)*Math.pow(b.n,.8)*(b.gold?(s.talents.pick[9]===1?3:1.5):1)*(this.bins[i]>=5?1.45:1)*this.townHeat/this.heatDivisor;
     if(s.charge>=1)this.triggerHeat();
   }
   this.send('land',{i,gold:b.gold,n:b.n,amount,fed,big:this.bins[i]>=5});
 }
 triggerHeat(){
   const s=this.s;
   s.charge=0;s.fever=this.heatTime;s.stats.fevers++;
   if(this.edicts[15])s.rain=Math.max(s.rain,3);
   this.send('heat',{time:s.fever});
 }
 advance(dt=step){
   const s=this.s;
   this.age+=dt;s.stageTime+=dt;
   this.recoil=Math.max(0,this.recoil-8*dt);
   this.arcBudget=Math.min(12,this.arcBudget+44*dt);
   this.tracking=-1;this.manual=Math.max(0,this.manual-dt);
   if(s.lock>=0&&!this.warm)this.aimAt(this.gates[s.lock].x);
   if(!this.warm&&!Tour.busy(s)&&!Cards.playing(s)){
     if(!s.titan.on)Sky.follow(this);
     else if(s.titan.follow&&s.titan.run?.phase==='fight'&&s.lock<0&&!this.manual){
       this.tracking=s.titan.run.weak;this.aimAt(this.gates[this.tracking].x);
     }
   }
   const delta=this.aim-s.aim;
   s.aim+=Math.sign(delta)*Math.min(Math.abs(delta),660*dt);
   this.motion();
   for(let p of this.pins)p.hit=Math.max(0,p.hit-dt*4);
   for(let g of this.gates)g.lit=Math.max(0,g.lit-dt*5);
   for(let i=0;i<9;i++)this.rings[i]=Math.max(0,this.rings[i]-dt*4);
   this.fireT-=dt*this.speed;
   while(this.fireT<=0){
     this.fireT+=1;this.fire();
   }
   const gravity=(s.isles.flight?this.cloud.gravity:this.zone.gravity)*dt;
   for(let i=this.balls.length-1;i>=0;i--){
     if(this.moveBall(this.balls[i],dt,gravity)){
       const last=this.balls.pop();
       if(i<this.balls.length)this.balls[i]=last;
     }
   }
   if(this.warm)return;
   s.stats.seconds+=dt;s.fever=Math.max(0,s.fever-dt);
   if(s.fever===0&&(s.charge+=dt*.0065*this.townHeat)>=1)this.triggerHeat();
   Team.tick(this,dt);Village.tick(this,dt);Belts.tick(this,dt);Industry.tick(this,dt);Toys.tick(this,dt);Diner.tick(this,dt);Rail.tick(this,dt);Hatch.tick(this,dt);Isles.tick(this,dt);Tour.tick(this,dt);Cards.tick(this,dt);Supply.tick(this,dt);if(s.titan.on)Titan.tick(this,dt);if(s.mill.known)Mill.tick(this,dt);
   this.updateRate(dt);if(!Tour.busy(s)&&!Cards.playing(s))this.dropTick(dt);if(!s.isles.flight&&!s.rail.trip&&!s.hatch.active&&!Tour.busy(s)&&!Cards.playing(s)||s.rain>0)this.bellTick(dt);if(!s.isles.flight){if(this.night)this.nightTick(dt);else if(this.maritime)Sea.tick(this,dt);else Day.update(this,dt)}
   this.autoT+=dt;
   if(this.autoT>=1){
     this.autoT-=1;Badges.tick(this);
     if(s.lab[4]&&s.prefs.auto)for(let count=1+2*s.sky.levels[17];count>0;count--)this.autoBuy();
     Industry.autoOver(this);if(s.draft.auto&&s.draft.held)Draft.delegate(this);
     if(s.sky.levels[18]&&s.sky.prefs[2])this.redeemAll();
   }
   if(!s.titan.on&&!Cards.playing(s)&&!Tour.busy(s)&&!s.isles.flight&&!s.diner.active&&!s.rail.trip&&!s.hatch.active&&this.done&&s.prefs.advance&&s.stage===s.cleared-1&&!this.end){
     this.changeDelay-=dt;if(this.changeDelay<=0)this.travel(s.stage+1);
   }
 }
 prefill(){
   // A running cabinet is visible immediately. Preview balls neither award
   // coins nor consume time, heat or contract progress until actually caught.
   const t=this.s.stageTime,age=this.age,initialAim=this.aim;
   this.warm=true;
   for(let j=0;j<312;j++){
     if(j===0)this.aimAt(125);
     if(j===93)this.aimAt(424);
     if(j===171)this.aimAt(initialAim);
     this.advance(step);
   }
   this.s.stageTime=t;this.age=age;this.s.aim=this.aim=initialAim;
   this.warm=false;this.motion();
 }
 updateRate(dt){
   this.histT+=dt;this.rollingTime+=dt;
   if(this.histT>=.15){
     this.histT-=.15;this.histIndex=(this.histIndex+1)%this.rateHist.length;
     this.totalRate=Math.max(0,this.totalRate-this.rateHist[this.histIndex]);this.rateHist[this.histIndex]=0;
     this.dps=Math.round(this.totalRate/Math.max(1,Math.min(5.85,this.rollingTime)));
     this.s.stats.best=Math.max(this.s.stats.best,this.dps);
   }
 }
 dropTick(dt){
   const s=this.s;
   if(this.drop){
     const d=this.drop;d.t+=dt;const f=d.t/d.duration;
     d.x=d.flip?55+430*f:485-430*f;
     d.y=119+5*Math.sin(f*14);
     if(f>=.5&&(this.mod(5)||this.edicts[9]||s.sky.levels[16]&&s.sky.prefs[1])){this.catchDrop();return}
     if(f>=1){this.drop=null;s.nextDrop=33+this.random()*12}
   }else{
     s.nextDrop-=dt/this.townDrop;
     if(s.nextDrop<=0){
       const flip=this.random()<.5;
       this.drop={flip,x:flip?55:485,y:119,t:0,duration:7.6};
       this.send('delivery',{});
     }
   }
 }
 catchDrop(){
   if(!this.drop)return false;
   const d=this.drop;
   const amount=(this.s.cat===6?2:1)+(this.edicts[9]?2:0)+(this.s.sky.levels[16]&&this.s.sky.prefs[1]?1:0);this.s.stats.visitors++;this.addFish(amount);
   const gold=Math.round(this.passiveRate()*8*(this.s.cat===6?2:1));this.earn(gold);
   if(this.s.fever>0)this.s.fever=Math.min(this.heatTime,this.s.fever+2);
   else if((this.s.charge+=.18)>=1)this.triggerHeat();
   this.drop=null;this.s.nextDrop=37+this.random()*12;
   this.send('catch',{x:d.x,y:d.y,gold,amount});
   return true;
 }
 buy(i,count=1,lab=false,auto=false){
   if(!Number.isInteger(i)||i<0||i>=5)return false;
   if(lab&&i===4&&this.s.lab[i]){
     this.s.prefs.auto=!this.s.prefs.auto;this.send('switch',{on:this.s.prefs.auto});return true;
   }
   const q=quote(this.s,i,count,lab);
   if(!q.can)return false;
   if(lab){
     this.s.fish-=q.cost;this.s.lab[i]+=q.count;
     if(i===4)this.s.prefs.auto=true;
   }else{
     this.s.money=q.remaining;this.s.levels[i]+=q.count;this.s.stats.buys+=q.count;Talents.check(this,i);
   }
   this.refresh();this.motion();
   this.send('upgrade',{i,lab,auto,count:q.count});
   return true;
 }
 autoBuy(){
   let best=-1,cost=Infinity;
   for(let i=0;i<5;i++){
     const q=quote(this.s,i);
     const price=q.cost/Sky.weight[this.s.sky.priority][i];
     if(q.can&&price<cost){cost=price;best=i}
   }
   if(best!==-1)this.buy(best,1,false,true);
 }
 redeem(i){
   if(!Number.isInteger(i)||i<0||i>4)return false;
   const m=mission(this.s,i);
   if(!m.can)return false;
   this.s.missions[i]++;this.addFish(m.reward);
   this.send('reward',{i,amount:m.reward});return true;
 }
 redeemAll(){
   let sum=0;
   for(let i=0;i<5;i++){
     let m;
     while((m=mission(this.s,i)).can){this.s.missions[i]++;sum+=m.reward}
   }
   if(sum){this.addFish(sum);this.send('reward',{i:-1,amount:sum})}
   return sum;
 }
 travel(i){
   const s=this.s;
   if(Cards.playing(s)||Tour.busy(s)||s.isles.flight||s.rail.trip||s.diner.active||s.hatch.active||!Number.isInteger(i)||i<0||i>=stops.length||i>s.cleared||i===s.stage)return false;
   if(this.night&&i>s.nightSeen){s.nightSeen=i;if(!s.team.focus)s.cat=6+i}
   else if(this.maritime&&i>s.seaSeen){s.seaSeen=i;if(!s.team.focus)s.cat=12+i}
   else if(this.day&&i>s.seen){s.seen=i;if(!s.team.focus)s.cat=i}
   s.stage=i;s.stageTime=0;s.talents.prior=-1;this.changeDelay=3.5;
   this.setMachine();this.send('travel',{i});return true;
 }
 restart(route=(1+this.s.line)%3,grade=0){
   const s=this.s;
   if(Cards.playing(s)||Tour.busy(s)||s.isles.flight||s.rail.trip||s.diner.active||s.hatch.active||s.cleared<6)return false;
   const tour=s.cycle>=70;
   if(grade&&(![0,1,2].includes(route)||s.draft.medals[route]>=Draft.grades||grade!==Draft.next(s.draft,route)))return false;
   if(!tour)s.cycle++;
   Draft.restart(s);Draft.start(s.draft,grade);s.levels.fill(0);s.money=0;s.stage=0;s.cleared=0;s.production.fill(0);
   s.line=[0,1,2].includes(route)?route:0;Talents.changeLine(s);s.daylight={...Day.defaults(),count:s.daylight.count};s.night=nightState();s.sea=Sea.defaults();
   if(this.night&&s.nightSeen<0){s.nightSeen=0;if(!s.team.focus)s.cat=6}
   if(this.maritime&&s.seaSeen<0){s.seaSeen=0;if(!s.team.focus)s.cat=12}
   s.stageTime=0;s.charge=0;s.fever=0;s.nextDrop=25;this.drop=null;
   s.rain=s.bellTime=s.bellCount=0;s.bellGate=-1;s.nextBell=8.5;
   this.histIndex=0;this.rateHist.fill(0);this.totalRate=0;this.dps=0;this.rollingTime=0;
   if(tour){this.setMachine();this.send('travel',{i:0});return true}
   const stars=Sky.bonusStars(s.sky);Sky.add(this,stars);
   this.addFish(20);this.setMachine();this.send('prestige',{cycle:s.cycle,stars});return true;
 }
 passiveRate(){
   // Offline production intentionally ignores manual, fever, and delivery boosts.
   const n=this.baseCount;
   const pick=this.s.talents.pick;
   const over=this.s.industry.over,d=this.edicts;
   const bestA=Math.max(n*(routes[this.s.stage].left+this.prism+(d[1]?3:0)+Math.floor(over[3]/5)+(pick[6]===2?2:0)),(pick[6]===1?10:0)+qty(3,this.s.levels[3])+over[3]*4+(d[11]?16:0)+n+this.s.stage*2+(this.s.cat===1?4:0)+4*Hatch.power(this.s,1)+3*this.s.sky.levels[8]);
   const slots=this.baseBins.reduce((a,b)=>a+b,0)/9;
   const chance=this.luck+(1-this.luck)*(this.day&&this.s.stage===4?.32:this.mod(4)?.14:0);
   const skills=(this.match[1]>=2?1+.6*chance:1)*(d[2]?1.4:1)*(d[4]?1.6:1)*(this.rainbowEvery?1+(this.rainbowPay-1)/this.rainbowEvery:1)*(this.industrySize>=150?1.27:1)*(pick[0]===2?1.24:1)*(pick[4]===2?1.42:1)*(pick[5]===1?1.10:1)*(pick[9]===2?1+.2*chance:1);
   return Math.max(1,Math.floor(skills*Talents.idle(this)*this.worth*this.speedBase*this.idleFactor*bestA*(1.8+(pick[7]===1?.54:0)+.26*this.prism+(this.s.cat===10?.63:0)+.27*(this.s.sky.levels[11]+Hatch.power(this.s,10))+.43*Hatch.power(this.s,15))*slots*(1+chance*(this.goldMultiplier-1))));
 }
 saveData(now=Date.now(),paused=false){
   this.s.saved=now;
   this.s.awayRate=this.s.prefs.offline&&!paused?this.passiveRate():0;
   return this.s;
 }
 offline(now=Date.now()){
   const s=this.s;
   if(!s.saved||!s.awayRate||!s.prefs.offline)return;
   const gap=Math.max(0,Math.floor((now-s.saved)/1000));s.saved=now;
   if(gap<45)return;
   const seconds=Math.min(this.offlineLimit,gap);
   const n=Math.floor(seconds*Math.min(s.awayRate,this.passiveRate())*this.offlineRatio);
   if(!n)return;
   this.earn(n);
   const v=s.village,before=v.wood,beforeFish=s.fish,earned=s.industry.earned,lvs=this.industrySize;
   Village.tick(this,seconds);Belts.tick(this,seconds);Industry.tick(this,seconds,true);Toys.charge(this,this.gears*seconds);
   const patrol=Quest.offline(this,seconds),freight=Supply.tick(this,seconds,true),mill=Mill.tick(this,seconds,true);
   return {seconds,n,gap,patrol,freight,mill,wood:v.wood-before,fish:s.fish-beforeFish,branch:Math.floor(s.industry.earned-earned),levels:this.industrySize-lvs};
 }
}
return {Game,defaults,sanitize,stops,night,sea,met,shifts,lines,lineFor,routes,upgrades,research,contracts,modules,quote,mission,qty,researchQty,BOARD,step,clamp,short};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryGame;
