/* Six timed sockets. Every marble passed through the marked upper gate
   charges the egg, including the copies from a gate or clockwork skill. */
const FactoryHatch=(()=>{
'use strict';
const book=[
 ['太阳啾','金珠概率','每星 +3 个百分点','太阳刚落下，它就钻回暖乎乎的帽子里。','gold'],
 ['草莓兔','绿色加法门','每星多送 4 颗','偷偷在螺丝缝里种满了小草莓。','leaf'],
 ['汽水鱼','两侧收集槽','每星倍率 +4','听见开瓶声，就会吐出一串泡泡。','shell'],
 ['电光蛾','发条动力','每星充能快 25%','第一次见到霓虹灯，它还以为是亲戚。','key'],
 ['白月团','离线生产','每星多 20% 金币','每晚把月亮擦亮，再悄悄溜回工厂。','clock'],
 ['红龙崽','狂热收益','每星倍率 +1','打个喷嚏，刚好能烤熟一片面包。','power'],
 ['奶酪鼠','弹簧收益','每星增加 25%','最爱用工头的量杯做点心。','star'],
 ['竹叶熊','木工坊','每星增产 40%','搬一根竹子，悄悄咬掉三节。','lumber'],
 ['围巾鹅','全厂出珠','每星加快 12%','擅长在冰面上把车间钥匙踢来踢去。','speed'],
 ['灯笼狐','右上热门','每星倍率 +3','尾巴一亮，夜市就开张了。','balloon'],
 ['星云蝠','下排中门','每星倍率 +1','能听见一颗珠子在三条街外落地。','diamond'],
 ['小狮王','金珠价值','每星倍率 +4','他说王冠长歪了也绝不摘掉。','crown'],
 ['螺旋鸟','初始连发','每星多发 1 颗','不等风来，自己转着翅膀出海。','burst'],
 ['珍珠獭','猫镇鱼铺','每星增产 50%','从没吃过一条边缘烤焦的鱼干。','fish'],
 ['橘子蛙','巨喵食堂','每星喂食分数 +20%','负责在后厨给每一只橙子试酸甜。','bowl'],
 ['伞伞','下排边门','每星两门倍率 +1','把落下来的珠子当成一场小雨。','jelly'],
 ['宝石蟹','糖晶矿机','每星伤害提高 30%','从旧船里夹出一枚小小的猫爪印章。','mine'],
 ['小鲸灯','中央收集槽','每星倍率 +4','大雾天也能循着汽笛找到回家的路。','beacon']
];
const dance=[
 [1,0,1,2,1,0],[0,2,1,0,1,2],[2,0,2,1,0,2],
 [2,1,0,1,2,0],[0,1,0,2,0,1],[1,2,0,2,1,2],
 [1,2,1,2,0,1],[0,2,0,1,2,0],[1,0,2,0,1,2],
 [2,0,1,2,1,0],[0,1,2,0,2,1],[2,1,2,0,1,0],
 [0,1,2,1,0,1],[1,2,0,1,0,2],[0,1,0,1,2,0],
 [2,1,0,2,0,1],[1,0,2,1,2,0],[2,0,1,0,2,1]
];
const palette=['#ffd25d','#86eb99','#74e1ff','#f9a5ed','#edddff','#ff977a','#f9cb79','#95e5aa','#8edfff','#ff9f7e','#db9bff','#ffee77','#94fff5','#ffe1d3','#ffcd78','#f0b5ff','#ff906a','#93d5ff'];
const defaults=()=>({ranks:Array(18).fill(0),scores:Array(18).fill(0),tries:0,selected:-1,active:null,seen:false,total:0});
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const id=s=>6*s.line+s.stage;
const unlocked=(s,i)=>Number.isInteger(i)&&i>=0&&i<18&&[s.seen,s.nightSeen,s.seaSeen][Math.floor(i/6)]>=i%6;
const count=v=>v.ranks.filter(n=>n>0).length;
const stars=v=>v.ranks.reduce((a,b)=>a+b,0);
const power=(s,i)=>s.hatch.selected===i?s.hatch.ranks[i]:0;
const interval=i=>[4.6,4.4,4.2,4,3.8,3.6][i%6]-.25*Math.floor(i/6);
const rank=f=>f.lit===6?3:f.lit>=5?2:f.lit>=3?1:0;
const lamp=(f,j=f.pos)=>!!(f.mask&(1<<j));
function load(src,s){
 const v=defaults();if(!src)return v;
 const n=(a,m=1e9)=>Number.isFinite(a)?clamp(a,0,m):0;
 for(let i=0;i<18;i++)if(unlocked(s,i)){
   v.ranks[i]=Math.floor(n(src.ranks?.[i],3));
   v.scores[i]=Math.floor(n(src.scores?.[i],6));
 }
 if(Number.isInteger(src.selected)&&v.ranks[src.selected])v.selected=src.selected;
 v.tries=Math.floor(n(src.tries));v.seen=src.seen===true;v.total=Math.floor(n(src.total,1e30));
 const a=src.active;
 if(a&&unlocked(s,a.i)&&Number.isInteger(a.pos)&&a.pos>=0&&a.pos<6&&Array.isArray(a.goals)&&a.goals.length===3&&a.goals.every(t=>Number.isFinite(t)&&t>=1)){
   const f=v.active={i:a.i,pos:a.pos,goals:a.goals.map(z=>n(z)),mask:Math.floor(n(a.mask,63)),lit:0,
      elapsed:n(a.elapsed,interval(a.i)),fill:n(a.fill),extra:n(a.extra,12),charges:n(a.charges,1e30)};
   f.mask&=(1<<(a.pos+1))-1;
   for(let k=0;k<=a.pos;k++)if(lamp(f,k))f.lit++;
 }
 return v;
}
function refresh(g){
 const s=g.s,a=s.hatch;
 g.friendBoost=1+stars(a)*.02;
 g.worth*=g.friendBoost;g.luck+=.03*power(s,0);
 g.sideBonus+=4*power(s,2);g.gears*=1+power(s,3)*.25;
 g.offlineRatio*=1+power(s,4)*.2;g.feverFactor+=power(s,5);
 g.springBonus*=1+power(s,6)*.25;g.mill*=1+power(s,7)*.40;
 g.speedBase*=1+.12*power(s,8);g.goldMultiplier+=4*power(s,11);
 g.baseCount+=power(s,12);g.trader*=1+.5*power(s,13);
 g.friendFood=1+power(s,14)*.20;g.friendDrill=1+power(s,16)*.3;
 g.luck=Math.min(1,g.luck);
}
function motion(g,hot){
 const s=g.s,a=g.gates,k=s.hatch.selected;
 if(k===1)a[1].num+=4*power(s,1);
 if(k===9&&hot)a[2].num+=3*power(s,9);
 if(k===10)a[4].num+=power(s,10);
 if(k===15){a[3].num+=power(s,15);a[5].num+=power(s,15)}
}
function forecast(g,i){
 const dt=interval(i),s=g.s;
 const width=g.baseCount;
 const shots=Math.max(1.3,g.speedBase**.84)*dt;
 const baseline=[width*(3+.32*s.stage),width+4+2*s.levels[3]+s.stage*2,width*(2+.31*s.stage)];
 const hurdle=.84+.064*(i%6)+.085*Math.floor(i/6);
 return baseline.map(n=>Math.max(6,Math.round(shots*n*hurdle)));
}
function start(g,i){
 const s=g.s,v=s.hatch;
 if(!unlocked(s,i)||v.active||s.isles.flight||s.tour.trip&&!s.tour.trip.sleep||s.diner.active||s.rail.trip)return false;
 v.active={i,pos:0,goals:forecast(g,i),mask:0,lit:0,elapsed:0,fill:0,extra:0,charges:0};
 v.tries++;v.seen=true;g.eggFlash=0;g.eggHit=0;g.eggCooldown=0;
 g.send('eggStart',{i});return true;
}
function choose(g,i){
 const v=g.s.hatch;
 if(!Number.isInteger(i)||i<0||i>17||!v.ranks[i])return false;
 v.selected=v.selected===i?-1:i;g.refresh();g.motion();return true;
}
function lane(f,k=f.pos){return dance[f.i][k]}
function charge(g,b,gate,n){
 const f=g.s.hatch.active;
 if(!f||gate!==g.gates[lane(f)])return;
 const value=n*(b.gold?3:1),total=f.goals[lane(f)];
 f.charges+=value;f.fill+=value;g.eggHit=.15;
 if(!lamp(f)&&f.fill>=total){
   f.lit++;f.mask|=(1<<f.pos);g.eggFlash=.58;
   g.send('lit',{i:f.i,n:f.lit,x:gate.x});
 }
 if(g.eggCooldown<=0){g.eggCooldown=.27;g.send('eggHit',{value,x:gate.x,gold:b.gold})}
}
function finish(g){
 const v=g.s.hatch,f=v.active,i=f.i,k=rank(f),gained=Math.max(0,k-v.ranks[i]),isNew=gained&&v.ranks[i]===0;
 v.scores[i]=Math.max(v.scores[i],f.lit);v.ranks[i]+=gained;
 v.total+=f.charges;
 const bonus=Math.floor(f.extra),wood=3*f.lit+bonus*4,fish=gained*3+(k===3?2:k>0?1:0);
 const level=1+Math.floor(i/6);
 const amount=Math.round(g.passiveRate()*(bonus+4*k)*level);
 if(isNew&&v.selected<0)v.selected=i;
 v.active=null;
 const t=g.s.village;
 t.wood=Math.min(1e9,t.wood+wood);t.earned=Math.min(1e9,t.earned+wood);g.addFish(fish);g.earn(amount);
 g.refresh();g.motion();
 g.lastEgg={...f,k,gained,isNew,fish,wood,amount,bonus};
 g.send('eggEnd',g.lastEgg);
}
function tick(g,dt){
 const v=g.s.hatch,f=v.active;
 if(!f){
   if(!v.seen&&g.s.stats.seconds>77&&!g.s.rail.trip&&!g.s.diner.active){
     v.seen=true;g.send('eggReady',{});
   }
   return;
 }
 g.eggFlash=Math.max(0,(g.eggFlash||0)-dt);g.eggHit=Math.max(0,(g.eggHit||0)-dt);
 g.eggCooldown=Math.max(0,(g.eggCooldown||0)-dt);
 f.elapsed+=dt;
 if(f.elapsed>=interval(f.i)){
   f.extra+=clamp(f.fill/f.goals[lane(f)]-1,0,2);
   f.pos++;f.elapsed=0;f.fill=0;g.eggHit=0;g.eggFlash=0;
   if(f.pos>=6){finish(g);return}
   g.send('rollEgg',{lane:lane(f)});
 }
}
return {book,palette,defaults,id,count,stars,lamp,lane,interval,unlocked,load,refresh,motion,forecast,start,choose,charge,rank,power,tick};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryHatch;
