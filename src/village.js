/* The river settlement. Wood comes from packed orders and the mill.
   Construction, staff, previous voyages, and the town keep their progress
   when the main factory expands. */
const FactoryVillage=(()=>{
'use strict';
const buildings=[
 {name:'木工坊',icon:'lumber',price:[12,130,620],story:'橘子把旧弹珠箱拆成木板。',benefit:'自动生产木材',unit:'块 / 分',rates:[0,12,27,45],need:0},
 {name:'河畔鱼铺',icon:'fish',price:[42,240,1050],story:'炭火烤干的小鱼，猫咪们的最爱。',benefit:'自动生产鱼干',unit:'条 / 分',rates:[0,1,2,4],need:1},
 {name:'铸币所',icon:'coin',price:[80,370,1450],story:'在每枚新金币背后敲上猫爪印。',benefit:'全厂金币收益',unit:'%',rates:[0,15,35,65],need:2},
 {name:'玻璃花房',icon:'leaf',price:[135,560,1720],story:'阳光透过彩色玻璃，洒满了温室。',benefit:'金珠概率增加',unit:'%',rates:[0,3,7,12],need:3},
 {name:'星光研究塔',icon:'lab',price:[215,710,2050],story:'这里的望远镜只能看见流星。',benefit:'获取狂热能量',unit:'%',rates:[0,25,55,100],need:4},
 {name:'晚风钟楼',icon:'bell',price:[305,820,2500],story:'钟声响起时，归航的船带来礼物。',benefit:'礼物等候缩短',unit:'%',rates:[0,20,35,50],need:5}
];
const routes=[
 {name:'浅滩短线',sym:'fish',cost:10,time:40,wood:22,fish:1,cycle:5,txt:'顺流捎来一小袋木材和鱼干。'},
 {name:'灯塔航线',sym:'star',cost:42,time:110,wood:82,fish:5,cycle:3,txt:'穿过礁石群，把烤鱼送到灯塔。'},
 {name:'云海远航',sym:'crown',cost:155,time:240,wood:325,fish:14,cycle:2,txt:'乘风飞过云层，带回丰厚的物资。'}
];
const defaults=()=>({wood:0,spent:0,woodwork:0,fishwork:0,earned:0,levels:[0,0,0,0,0,0],staff:[-1,-1,-1,-1,-1,-1],
 progress:0,ship:-1,seconds:0,trips:[0,0,0],sent:0,visited:false,tip:false,design:0,history:0});
function load(v,state){
 const t=defaults();
 if(!v||typeof v!=='object'){
   t.wood=t.earned=Math.min(120,Math.floor(state.stats.balls/50));
   return t;
 }
 const safe=(a,n=1e9)=>Number.isFinite(a)?Math.min(n,Math.max(a,0)):0;
 for(const k of ['wood','spent','earned','sent','history'])t[k]=Math.floor(safe(v[k]));
 t.visited=v.visited===true;t.tip=v.tip===true;
 t.woodwork=safe(v.woodwork,1);t.fishwork=safe(v.fishwork,1);t.progress=safe(v.progress,1);
 t.ship=Number.isInteger(v.ship)&&routes[v.ship]?v.ship:-1;
 t.seconds=t.ship<0?0:safe(v.seconds,routes[t.ship].time);
 for(let i=0;i<6;i++){
    t.levels[i]=Math.floor(safe(v.levels?.[i],3));
    const c=v.staff?.[i];
    if(t.levels[i]&&hired(state,c)&&!t.staff.includes(c))t.staff[i]=c;
    if(i<3)t.trips[i]=Math.floor(safe(v.trips?.[i]));
 }
 return t;
}
const hired=(s,c)=>Number.isInteger(c)&&c>=0&&c<18&&c%6<=[s.seen,s.nightSeen,s.seaSeen][Math.floor(c/6)];
const rank=t=>t.levels.reduce((n,a)=>n+a,0);
function amount(t,i,lv=t.levels[i],c=t.staff[i]){
 const mult=c<0?1:c%6===i?1.5:1.25;
 return Math.round(buildings[i].rates[lv]*mult*10)/10;
}
function refresh(game){
 const t=game.s.village;
 game.townBoost=1+amount(t,2)*.01;game.townLuck=amount(t,3)*.01;game.townHeat=1+amount(t,4)*.01;
 game.townDrop=1-amount(t,5)*.01;
 game.mill=amount(t,0)*(game.s.cat===8?1.5:1)/60;game.trader=amount(t,1)*(game.s.cat===13?2:1)/60;
 // The early mill is self-funding. Later deliveries scale with the factory.
 game.packSize=18*Math.sqrt(game.baseCount)*(1+game.s.levels[1]*.39)*(1+game.s.levels[3]*.24);
}
function lumber(t,n){
 t.wood=Math.min(1e9,t.wood+n);t.earned=Math.min(1e9,t.earned+n);
}
function production(game,n){
 const t=game.s.village;
 t.progress+=n/game.packSize;
 if(t.progress>=1){
    let w=Math.floor(t.progress);t.progress-=w;
    // The dock trades large shipments, with diminishing planks per load at
    // late production levels. Every spent plank still counts toward growth.
    if(t.earned<36)lumber(t,w);
    else{
       t.woodwork+=w/(2.2+Math.sqrt(t.earned/45));
       if(t.woodwork>=1){w=Math.floor(t.woodwork);t.woodwork-=w;lumber(t,w)}
    }
    if(!t.tip&&t.wood>=12){t.tip=true;game.send('townReady',{})}
 }
}
function tick(game,dt){
 const t=game.s.village;
 t.woodwork+=dt*game.mill;
 if(t.woodwork>=1){const w=Math.floor(t.woodwork);t.woodwork-=w;lumber(t,w)}
 t.fishwork+=dt*game.trader;
 if(t.fishwork>=1){const f=Math.floor(t.fishwork);game.addFish(f);t.fishwork-=f}
 if(t.ship>=0&&t.seconds>0){
    t.seconds=Math.max(0,t.seconds-dt*(game.s.cat===8?2:1));
    if(!t.seconds)game.send('dock',{id:t.ship});
 }
}
function can(t,k){
 return buildings[k]&&t.levels[k]<3&&rank(t)>=buildings[k].need&&t.wood>=buildings[k].price[t.levels[k]];
}
function build(game,k){
 const s=game.s,t=s.village;
 if(!can(t,k))return false;
 const price=buildings[k].price[t.levels[k]];
 t.wood-=price;t.spent+=price;t.levels[k]++;
 if(t.levels[k]===1){
   const c=[k,k+6,k+12].find(i=>hired(s,i)&&!t.staff.includes(i));
   if(c!==undefined)t.staff[k]=c;
 }
 game.refresh();game.send('build',{k,level:t.levels[k]});return true;
}
function assign(game,k,c){
 const t=game.s.village;
 if(!t.levels[k]||c!==-1&&!hired(game.s,c))return false;
 const old=t.staff[k],from=t.staff.indexOf(c);
 if(c>=0&&from>=0&&from!==k)t.staff[from]=old;
 t.staff[k]=c;game.refresh();game.send('staff',{k,c});return true;
}
function embark(game,k){
 const t=game.s.village,r=routes[k];
 if(!r||t.ship!==-1||rank(t)<[1,4,8][k]||t.wood<r.cost)return false;
 t.ship=k;t.seconds=r.time;t.wood-=r.cost;t.spent+=r.cost;game.send('depart',{k});return true;
}
function unload(game){
 const t=game.s.village,k=t.ship,r=routes[k];
 if(k<0||t.seconds>0)return false;
 t.ship=-1;t.seconds=0;t.trips[k]++;t.sent++;
 const big=t.trips[k]%r.cycle===0,f=big?r.fish*2:r.fish,w=big?r.wood*2:r.wood;
 lumber(t,w);game.addFish(f);game.send('unload',{k,f,w,big});return true;
}
return {defaults,load,buildings,routes,rank,amount,refresh,production,tick,can,build,assign,embark,unload};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryVillage;
