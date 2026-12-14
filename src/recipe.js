/* One batch shares its traits through physical splits. Array indices are
   stable across saves. Secondary branches carry no further seed effects. */
const FactoryRecipe=(()=>{
'use strict';
const types=[
 ['雷鸣','第一下碰撞会放出闪电。','连到的弹珠价值翻倍，最多连 5 次。','#7be9ff','power'],
 ['嫩芽','落袋后在相邻槽上方长出两颗新珠。','新珠继承数量和金色，不会再次发芽。','#88f783','leaf'],
 ['冰跳','首次接近收集槽时会向上弹起一次。','有机会再通过一次下门，收益再翻倍。','#86b6ff','snow'],
 ['虹镜','穿过下排门后变成金珠。','碰过特殊弹簧还会再变成三倍价值。','#ff9dde','diamond'],
 ['磁旋','进入下半场后自动追逐最高倍率槽。','落入目标槽时，收益再翻倍。','#f6ae56','fan'],
 ['彗星','下落速度更快，直接穿过普通弹钉。','每次穿过普通钉都加一倍价值，最多六倍。','#ff795f','starbit']
];
const need=[0,1000,12500,80000,750000,5e6];
const pairs=[
 ['雷雨花园','闪电可多连接 4 颗珠。',0,1],
 ['极光放电','冰跳后可以再放一次闪电。',0,2],
 ['金色电网','闪电会把连接到的珠子也镀金。',0,3],
 ['雷暴中心','磁场从上门之后就开始生效。',0,4],
 ['流星闪','擦过普通钉也能释放闪电。',0,5],
 ['雪中芽','种子会从更高处落下，经过下门。',1,2],
 ['金苹果','嫩芽结出的新珠全是金珠。',1,3],
 ['向阳花','种子分散到两端的高倍槽。',1,4],
 ['火花树','多结一颗从原槽落下的种子。',1,5],
 ['冰棱镜','冰跳返程时，数量额外翻倍。',2,3],
 ['风雪轮','向上弹起时直奔最近的下门。',2,4],
 ['冰与火','弹起前后两次穿钉分别计算加成。',2,5],
 ['极彩漩涡','命中最高槽再乘 2。',3,4],
 ['流火金砂','穿过普通钉也能触发虹镜的三倍价值。',3,5],
 ['彗星引力','磁力与追逐速度进一步增强。',4,5]
];
const defaults=()=>({slots:[0,-1],levels:[0,0,0,0,0,0],auto:true,timer:0,launched:0,chains:0,seeds:0,bounces:0,visited:false});
const slots=s=>s.stats.balls>=need[1]?2:1;
const unlocked=(s,i)=>Number.isInteger(i)&&i>=0&&i<6&&s.stats.balls>=need[i];
const period=r=>Math.max(5,9-Math.floor(r.slots.reduce((m,i)=>m+(r.levels[i]||0),0)/3));
const paired=r=>pairs.find(z=>r.slots.includes(z[2])&&r.slots.includes(z[3]));
const cost=(r,id)=>Math.ceil(3*(id+1)*1.75**r.levels[id]);
const has=(b,i)=>!!(b.traits&(1<<i));
function load(raw,s){
 const r=defaults();if(!raw)return r;
 const n=(x,m=1e33)=>Number.isFinite(x)?Math.min(m,Math.max(0,Math.floor(x))):0;
 r.auto=raw.auto!==false;r.visited=raw.visited===true;
 r.slots=[-1,-1];for(let i=0;i<slots(s);i++){
   const v=raw.slots?.[i];if(unlocked(s,v)&&!r.slots.includes(v))r.slots[i]=v;
 }
 r.levels=r.levels.map((v,i)=>n(raw.levels?.[i],6));
 r.timer=n(raw.timer,period(r)-1);
 for(const k of ['launched','chains','seeds','bounces'])r[k]=n(raw[k]);
 return r;
}
function choose(g,i,slot){
 const s=g.s,r=s.recipe;
 if(slot<0||slot>=slots(s)||!unlocked(s,i))return false;
 const old=r.slots[slot],found=r.slots.indexOf(i);
 if(found===slot)r.slots[slot]=-1;
 else{
   if(found>=0)r.slots[found]=old;
   r.slots[slot]=i;
 }
 r.timer=Math.min(period(r)-1,r.timer);return true;
}
function improve(g,id){
 const s=g.s,r=s.recipe;
 if(!unlocked(s,id)||r.levels[id]>=6||s.fish<cost(r,id))return false;
 s.fish-=cost(r,id);r.levels[id]++;r.timer=Math.min(period(r)-1,r.timer);return true;
}
function fire(g,b){
 const r=g.s.recipe;
 if(g.warm||!r.auto||!r.slots.some(k=>k>=0))return;
 r.timer++;
 if(r.timer<period(r))return;
 r.timer=0;r.launched++;
 const [a,k]=r.slots;
 b.traits=(a>=0?1<<a:0)|(k>=0?1<<k:0);
 b.dye=a<0?k:a;b.accent=a<0?-1:k;
 b.ink=1+.25*((r.levels[a]||0)+(r.levels[k]||0));b.struck=0;
 g.send('paint',{x:b.x,i:b.dye});
}
function chain(g,b){
 if(!has(b,0)||b.charged)return;
 b.charged=true;b.spark=true;
 const turnGold=has(b,3),budget=has(b,1)?9:5;
 let current=b,n=0;
 // One arc per distinct uncharged target, prioritising its neighbours.
 for(let j=0;j<budget;j++){
   let close=null,best=95**2;
   for(let q of g.balls){
     if(q===current||q.spark||q===b)continue;
     const d=(q.x-current.x)**2+(q.y-current.y)**2;
     if(d<best){close=q;best=d}
   }
   if(!close)break;
   if(turnGold)close.gold=true;
   close.spark=true;close.flash=.24;
   if(!g.warm&&g.s.prefs.motion&&g.arcBudget>0){
      g.arcBudget--;g.send('arc',{x:current.x,y:current.y,x2:close.x,y2:close.y});
   }
   current=close;n++;
 }
 if(!g.warm&&n)g.s.recipe.chains+=n;
}
function collision(g,b,p){
 if(!b.traits)return;
 if(has(b,0)&&!b.charged)chain(g,b);
}
function pass(g,b,p){
 if(!has(b,5)||p.special||p.plug>=0||b.dy<0)return false;
 if(p.row!==b.lastRow){
   b.lastRow=p.row;
   b.struck=Math.min((b.struck||0)+1,b.rebound?10:5);
   if(has(b,0))chain(g,b);
   p.hit=1;
   if(!g.warm)g.send('pin',{x:p.x,y:p.y,special:false});
 }
 return true;
}
function gate(b,row){
 if(row===2&&has(b,3))b.gold=true;
}
function target(g){
 let best=4;
 for(let j=0;j<9;j++)if(g.bins[j]>g.bins[best])best=j;
 return best;
}
function motion(g,b,dt){
 if(!b.traits)return;
 if(has(b,5)&&!b.up&&b.dy>=0)b.dy+=270*dt;
 if(has(b,4)&&!b.up&&b.y>(has(b,0)?153:236)&&b.dy>0){
   const x=62+52*g.bestTray;
   const max=has(b,5)?575:340;
   const speed=Math.max(-max,Math.min(max,(x-b.x)*(has(b,5)?12:8)));
   b.dx+=(speed-b.dx)*Math.min(1,dt*11);
 }
 if(has(b,2)&&!b.rebound&&b.row===2&&b.y>348){
   b.rebound=true;b.up=true;b.y=347;b.dy=-375;b.age=Math.min(b.age,5);
   if(has(b,3))b.n*=2;
   if(has(b,0))b.charged=false;
   const next=g.gates[3+g.nearestGate(b.x)];
   b.dx=has(b,4)?(next.x-b.x)*2.1:-b.dx*.67;
   if(!g.warm){
     g.s.recipe.bounces+=b.n;g.send('ice',{x:b.x,y:b.y});
   }
 }
 if(b.up&&(b.y<209||b.dy>=0)){b.up=false;b.row=1;b.dy=48;b.lastRow=-1}
}
function boost(g,b,i){
 let bonus=b.spark?2:1;
 if(!b.traits)return bonus;
 if(has(b,0)&&!b.charged){chain(g,b);bonus=2}
 if(has(b,2)&&b.rebound)bonus*=2;
 if(has(b,3)&&(b.mark||b.struck))bonus*=3;
 if(has(b,4)&&g.bins[i]===g.bins[g.bestTray])bonus*=has(b,3)?4:2;
 if(has(b,5))bonus*=1+(b.struck||0);
 return bonus*b.ink;
}
function plant(g,b,i){
 if(!has(b,1)||b.echo||g.warm)return;
 const qty=has(b,5)?3:2,high=has(b,2);
 for(let j=0;j<qty;j++){
   const side=j===0?-1:j===1?1:0;
   const k=has(b,4)?(j===0?0:8):Math.min(8,Math.max(0,i+side));
   const x=62+k*52,y=high?218:318,gold=b.gold||has(b,3);
   let group;
   if(g.balls.length>g.ballCap*.7){
      group=g.balls.find(q=>q.seedling&&q.gold===gold&&q.target===k&&q.row===(high?1:2)&&q.age<.1);
   }
   if(group)group.n+=b.n;
   else g.balls.push({x,y,dx:side*29,dy:high?72:5,gold,age:0,n:b.n,row:high?1:2,seedling:true,target:k,mark:false,extra:1,echo:true});
 }
 g.s.recipe.seeds+=qty*b.n;
 if(g.s.prefs.motion)g.send('sprout',{x:62+i*52,y:348});
}
return {defaults,types,pairs,need,slots,unlocked,period,paired,cost,has,load,choose,improve,fire,collision,pass,gate,target,motion,boost,plant};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryRecipe;
