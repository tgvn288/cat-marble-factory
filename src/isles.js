/* A timed expedition occupies the existing cabinet. The normal route,
   prestige levels, auto-buyer, recipes and workers remain attached. */
const FactoryIsles=(()=>{
'use strict';
const stages=[
 ['花田起点','顺风起飞','微风偶尔向右，适合先锁定中门。','leaf',338,0,3.5,[8,16,24]],
 ['落日风谷','谷风','风从一侧吹向另一侧，每 4 秒掉头。','fan',352,1,3.3,[9,17,25]],
 ['蜜糖云巢','软糖垫','两块弹跳垫把弹珠送回下门，每颗限一次。','burst',314,2,3.2,[10,18,26]],
 ['云顶码头','送货滑道','穿过传输环时会移动到另一边，数量翻倍。','carticon',347,3,3.1,[11,19,27]],
 ['倒影钟楼','钟摆','五排弹钉跟着钟摆来回晃动。','clock',355,4,3.25,[11,19,27]],
 ['蓝莓冰宫','失重','重力会周期性变轻，提早向下个星环瞄准。','snow',281,5,3.1,[11,20,28]],
 ['极光裂隙','折叠','下层的传输环不断移动，沿途收集星光。','ghost',330,6,3.05,[12,20,28]],
 ['风暴群山','旋风','向内旋转的气流和移动弹钉同时出现。','power',376,7,3,[12,21,29]],
 ['日珥阶梯','熔岩垫','移动弹垫会把弹珠斜送到上方。','sun',391,8,2.95,[13,21,29]],
 ['北斗长廊','群星','追逐漂移的星环，弱重力会放慢下落。','star',269,9,2.88,[13,22,30]],
 ['镜面天幕','逆流','高空与低空的风向相反，传输环也在移动。','orbit',347,10,2.85,[14,22,30]],
 ['星海之冠','星海巡游','传输环、弹跳垫与旋转气流一同出现。','crown',363,11,2.82,[15,23,31]]
];
const pal=['#95f5ab','#ffd97e','#ffc184','#82efff','#e8b9fe','#b4f1ff','#97b6ff','#49e6d4','#ff7864','#ffdc7e','#f599fd','#fff6ae'];
const coords=[[44,179],[122,208],[155,141],[77,98],[131,39],[219,82],[247,169],[320,207],[395,146],[322,111],[307,39],[404,40]];
const defaults=()=>({best:Array(12).fill(0),high:Array(12).fill(0),total:0,trips:0,flag:0,flight:null,skies:[0,0,0,0],seen:false,lap:0});
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const score=f=>f.count;
const medals=v=>v.best.reduce((a,b)=>a+b,0);
const stars=(f)=>stages[f.k][7].filter(n=>score(f)>=n).length;
const ringCount=3,waves=12;
const time=f=>stages[f.k][6]/(1+.1*f.tier);
const completed=s=>s.sky.done.filter(n=>n>0).length;
const finished=v=>v.best.every(z=>z>0);
function lock(s,i){
 if(i===0)return s.unlocked||s.cleared||s.cycle?'':'暖阳车间达标后开放';
 if(i<0||i>=12)return '尚未开放';
 if(i>0&&!s.isles.best[i-1])return '前一座空岛拿到一星';
 const routes=completed(s),required=i<=3?1:i<=7?2:3;
 return routes<required?'完成 '+required+' 条不同的六站路线':'';
}
function load(src,s){
 const v=defaults();if(!src)return v;
 const n=(x,m=1e9)=>Number.isFinite(x)?clamp(x,0,m):0;
 const int=(x,m)=>Math.floor(n(x,m));
 v.high=v.high.map((a,i)=>int(src.high?.[i],36));
 v.best=v.high.map((a,i)=>stages[i][7].filter(k=>a>=k).length);
 v.total=int(src.total);v.trips=int(src.trips);v.seen=!!src.seen;v.flag=int(src.flag,11);
 v.lap=finished(v)?int(src.lap,100000):0;
 for(let i=0;i<4;i++)v.skies[i]=int(src.skies?.[i],12);
 const a=src.flight;
 if(a&&Number.isInteger(a.k)&&stages[a.k]&&Number.isInteger(a.wave)&&a.wave>=0&&a.wave<waves){
   v.flight={k:a.k,wave:a.wave,timer:n(a.timer,3.5),count:int(a.count,36),mask:int(a.mask,7),
     tier:int(a.tier,5),slow:n(a.slow,3),energy:int(a.energy,3),perfect:int(a.perfect,12),seed:int(a.seed,100000)};
 }
 return v;
}
function refresh(g){
 const v=g.s.isles,stars=medals(v);
 g.skyGold=1+stars*.05+v.lap*.05;
 g.worth*=g.skyGold;
 if(stars>=6)g.gears*=1.25;
 if(stars>=12)g.goldMultiplier+=5;
 if(stars>=21)g.speedBase*=1.25;
 if(stars>=30)g.idleFactor*=1.5;
 if(stars===36)g.worth*=2;
}
const zones=[
 [[84,153,-219,270],[108,-186,245],[65,136,-211],[98,163,220,270],[63,132,-198,260]],
 [[-100,151,221],[75,145,-211,270],[113,180,243],[81,-151,223,270],[115,188,-259]],
 [[79,-173,243],[111,195,270],[89,157,226],[-105,206,270],[70,-142,217]],
 [[74,-122,210,270],[91,159,242],[65,175,-259],[94,-192,270],[65,128,189,246]],
 [[64,137,219],[94,-178,259],[128,203,270],[85,160,-230],[121,184,-256]],
 [[93,141,-228],[63,183,270],[97,-142,238],[68,198,270],[116,-155,213]],
 [[106,172,-250],[66,142,211],[-91,192,270],[53,157,-200,254],[106,185,240]],
 [[95,179,-216],[122,190,264],[65,143,219],[91,-164,248],[111,206,270]],
 [[82,135,214,270],[116,-183,248],[77,164,-218],[98,184,270],[67,-138,209]],
 [[70,102,195,257],[120,-170,222],[80,-135,202,270],[121,176,-232],[93,168,212]],
 [[61,-132,190,270],[84,157,-243],[129,-208,270],[66,133,216],[107,-179,263]],
 [[74,162,-242],[125,-207,270],[67,-137,197,256],[122,170,226],[71,-151,216,270]]
];
function pins(f){
 const out=[];
 zones[f.k].forEach((row,i)=>{
   const y=[181,212,278,307,333][i];
   for(const a of row){
     const px=Math.abs(a),special=a<0;
     for(const x of px===270?[px]:[px,540-px]){
       out.push({x,home:x,y,baseY:y,r:special?10:4,special,row:i,hit:0,dx:0,dy:0,plug:-1});
     }
   }
 });
 return out;
}
function start(g,k,endless=false){
 const s=g.s,v=s.isles;
 if(!Number.isInteger(k)||k<0||k>=12||v.flight||s.tour.trip&&!s.tour.trip.sleep||s.hatch.active||s.diner.active||s.rail.trip)return false;
 if(endless){if(!finished(v))return false;k=(v.lap*7+3)%12}
 if(lock(s,k))return false;
 v.flag=k;v.trips++;v.seen=true;
 v.flight={k,wave:0,count:0,timer:0,mask:0,tier:endless?Math.min(5,1+Math.floor(v.lap/3)):0,energy:2,slow:0,perfect:0,seed:endless?1+v.lap:0};
 g.setMachine();g.send('takeoff',{k});return true;
}
function cancel(g){
 const v=g.s.isles;
 if(!v.flight)return;
 v.flight=null;g.setMachine();g.changeDelay=3.5;
}
function focus(g){
 const f=g.s.isles.flight;
 if(!f||!f.energy||f.slow>0)return false;
 f.energy--;f.slow=2.4;g.send('slow',{});return true;
}
function age(f){return f.wave*time(f)+f.timer}
function motion(g){
 const f=g.s.isles.flight,k=f.k,t=age(f),s=g.s;
 let b=g.cloud;
 if(!b)b=g.cloud={rings:[{},{},{}],pads:[{},{}],ports:[],wind:0,gravity:0};
 b.gravity=stages[k][4]+(k===5||k===9?114*Math.sin(t*1.65):0);
 b.wind=k===1||k===10?(Math.floor(t/4)%2?206:-206):k===0?53*Math.sin(t*1.26):0;
 b.rotor=k===7||k===11;
 b.portal=k===3||k===6||k===10||k===11;
 b.bounce=k===2||k===8||k===11;
 if(b.portal){
   b.left=144+(k===3?0:Math.sin(t*1.9)*55);b.right=540-b.left;
   b.y=k===6?263+Math.sin(t*1.4)*21:209;
 }
 if(b.bounce){
   b.pads[0].x=126+(k===2?0:Math.sin(t*1.7)*45);b.pads[1].x=540-b.pads[0].x;
 }
 if(k===4||k===7||k===11){
   for(let q of g.pins){
     const m=t*2+q.row*.86;
     q.x=q.home+Math.sin(m)*16;q.dx=Math.cos(m)*32;
   }
 }
 // A reproducible route of changing rings. The first is at a gate, two
 // are lower, leaving several paths to every bronze and silver score.
 const w=f.wave+f.seed*11;
 const first=(k+[1,0,2,1,2,0,1,0,2,0,1,2][w%12])%3;
 for(let i=0;i<3;i++){
   const q=b.rings[i],delta=(i===0||k<=1)?0:Math.sin(t*(k===9?2.3:1.3)+i*2.09)*(k>=8?45:19);
   const lane=i===0?first:(first+i*(1+((w+k)%2)))%3;
   const base=i===0?g.gates[lane].x:115+155*lane;
   q.x=clamp(base+delta,71,469);
   q.y=[173,229,324][i]+(i===0?0:Math.sin(t*2.5+i)*4);
   q.r=(i===0?25:26)-(k>7?3:0)-f.tier*1.25;
   q.lane=lane;q.taken=!!(f.mask&(1<<i));
 }
 b.gate=first;
}
function move(g,b,dt){
 const f=g.s.isles.flight,u=g.cloud;
 if(u.wind)b.dx+=u.wind*(f.k===10&&b.y>=246?-1:1)*dt;
 if(u.rotor&&b.y>160)b.dx+=dt*342*Math.sin(age(f)*2+b.y*.035);
 if(u.portal&&!b.warp&&Math.abs(b.y-u.y)<16&&(Math.abs(b.x-u.left)<24||Math.abs(b.x-u.right)<24)){
    b.warp=true;b.x=540-b.x;b.dx*=-1;b.n*=2;
    if(!g.warm)g.send('portal',{x:b.x,y:b.y});
 }
 if(u.bounce&&b.y>320&&b.y<336&&!b.pad&&b.dy>0){
    for(let p of u.pads)if(Math.abs(b.x-p.x)<40){
      b.pad=true;b.dy=-315;b.dx=(270-b.x)*.58;b.row=1;b.ascending=true;
      if(!g.warm)g.send('ice',{x:b.x,y:b.y});
      break;
    }
 }
 if(b.ascending&&(b.y<200||b.dy>=0)){b.ascending=false;b.dy=47}
 if(g.warm||f.mask===7)return;
 for(let j=0;j<3;j++){
    const r=u.rings[j];
    if(r.taken||Math.abs(b.y-r.y)>r.r||(b.x-r.x)**2+(b.y-r.y)**2>r.r*r.r)continue;
    r.taken=true;f.count++;f.mask|=1<<j;b.gold=true;b.islandGem=true;
    if(f.mask===7){f.perfect++;if(f.perfect%3===0)f.energy=Math.min(3,f.energy+1)}
    g.send('ring',{n:f.count,x:r.x,y:r.y,full:f.mask===7});
 }
}
function tick(g,dt){
 const s=g.s,v=s.isles,f=v.flight;
 if(!f)return;
 f.timer+=dt*(f.slow>0?.28:1);f.slow=Math.max(0,f.slow-dt);
 if(f.timer<time(f))return;
 f.wave++;f.timer=0;f.mask=0;
 if(f.wave<waves)return;
 const k=f.k,old=v.best[k],grade=stars(f),wasBest=v.high[k],complete=finished(v);
 v.high[k]=Math.max(f.count,v.high[k]);v.best[k]=Math.max(old,grade);v.total+=f.count;
 const gained=v.best[k]-old,yieldBonus=f.tier>0&&grade>0;
 if(yieldBonus)v.lap++;
 const fish=gained*5+grade+f.perfect+f.tier*grade,wood=gained*65+5*f.count;
 const dust=gained+(yieldBonus?1:0);
 const coins=Math.round(g.passiveRate()*(f.count+grade*10+f.tier*12));
 v.flight=null;
 v.flag=Math.min(11,k+(grade>0?1:0));
 s.sky.stars+=dust;s.sky.total+=dust;
 s.village.wood=Math.min(1e9,s.village.wood+wood);s.village.earned=Math.min(1e9,s.village.earned+wood);
 g.addFish(fish);g.earn(coins);g.setMachine();g.changeDelay=4;
 g.airmail={...f,grade,old,gained,wasBest,fish,wood,coins,dust,finale:!complete&&finished(v)};
 g.send('touchdown',g.airmail);
}
return {stages,pal,coords,defaults,medals,stars,score,time,completed,finished,lock,load,refresh,pins,start,cancel,focus,age,motion,move,tick};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryIsles;
