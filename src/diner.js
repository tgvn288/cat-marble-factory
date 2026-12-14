/* A guest occupies three consecutive trays. The glowing cups and scoring
   share the same range test. Scoring uses marble count before coin bonuses. */
const FactoryDiner=(()=>{
'use strict';
const menu=[
 {name:'大福',dish:'蜂蜜小圆子',flavor:'哪种糖珠都喜欢，停留时间最长。',bonus:'全厂金币',unit:'%',per:12,icon:'coin',stay:7,path:[1,0,2,1],goal:.24,quote:'再来一碗，打包给小橘！'},
 {name:'青团',dish:'薄荷跳跳糖',flavor:'撞过特殊弹簧的糖珠算 4 颗。',bonus:'弹簧收益',unit:'%',per:20,icon:'star',stay:6,path:[0,1,2,1,0],goal:.32,quote:'胡须也跳起来了，咯咯！'},
 {name:'饭团',dish:'双拼海苔卷',flavor:'上下两层都穿过门的糖珠算 2 颗。',bonus:'出珠速度',unit:'%',per:7,icon:'speed',stay:5,path:[2,0,2,1,0,1],goal:.46,quote:'好久没吃到家乡的味道了。'},
 {name:'莓莓',dish:'草莓夹心酥',flavor:'最爱夹心，送进发亮三格的中间格算 3 颗。',bonus:'狂热充能',unit:'%',per:15,icon:'power',stay:4.8,path:[1,2,1,0,2,0],goal:.37,quote:'要留一颗给我最好的朋友。'},
 {name:'冰沙',dish:'星屑汽水',flavor:'金珠算 5 颗，追铃铛就能下金珠雨。',bonus:'金珠概率',unit:'%',per:3,icon:'gold',stay:4,path:[0,2,0,1,2,1,0],goal:.39,quote:'喝完这瓶，我就能飞回月亮啦。'},
 {name:'狮子王',dish:'王冠大拼盘',flavor:'每换一次位置，口味在金珠、弹簧、双门间切换。',bonus:'金珠价值',unit:'倍',per:1,icon:'crown',stay:4,path:[1,0,2,1,2,0,1],goal:.50,quote:'朕决定把御厨的帽子颁给你！'}
];
const defaults=()=>({best:[0,0,0,0,0,0],counts:[0,0,0,0,0,0],attempts:0,active:null,servings:0,seen:false,grand:0});
const stars=d=>d.best.reduce((a,n)=>a+n,0);
const maxIndex=d=>{let i=d.best.findIndex(n=>!n);return i<0?5:i};
function load(src){
 const d=defaults();
 if(!src)return d;
 const n=(v,high=1e10)=>Number.isFinite(v)?Math.max(0,Math.min(high,v)):0;
 d.attempts=Math.floor(n(src.attempts));d.servings=Math.floor(n(src.servings));d.seen=src.seen===true;
 for(let k=0;k<6;k++){
   d.best[k]=Math.floor(n(src.best?.[k],3));d.counts[k]=Math.floor(n(src.counts?.[k]));
 }
 d.grand=Math.floor(n(src.grand));
 const f=src.active;
 if(f&&Number.isInteger(f.k)&&f.k>=0&&f.k<=maxIndex(d)&&n(f.goal)>0){
   d.active={k:f.k,goal:n(f.goal),score:n(f.score),elapsed:n(f.elapsed,40),tour:!!f.tour&&stars(d)===18};
   if(d.active.elapsed>=duration(d.active))d.active=null;
 }
 return d;
}
function refresh(g){
 const a=g.s.diner.best;
 g.worth*=1+a[0]*.12;g.springBonus=1+a[1]*.2;g.speedBase*=1+a[2]*.07;
 g.townHeat*=1+a[3]*.15;g.luck+=.03*a[4];g.goldMultiplier+=a[5];
}
const duration=f=>f.tour?36:menu[f.k].stay*menu[f.k].path.length;
function forecast(g,k,tour=false){
 const n=g.baseCount,gates=g.gates;
 // Lock the goal when service begins. Later upgrades are a valid tactic.
 const target=Math.max(gates[0].num*n*gates[3].num,(gates[1].num+n)*gates[4].num);
 const extra=k===4?Math.min(2.5,1+g.luck*3):k===5?1+g.luck*.75:1;
 const factor=tour?.67:menu[k].goal*extra;
 return Math.max(18,Math.round(g.speedBase*target*duration({k,tour})*factor));
}
const rating=f=>f.score>=Math.ceil(f.goal*2.25)?3:f.score>=Math.ceil(f.goal*1.55)?2:f.score>=f.goal?1:0;
const milestones=goal=>[goal,Math.ceil(goal*1.55),Math.ceil(goal*2.25)];
const rota=[0,1,3,2,5,4,0,2,1,4,3,5], seats=[1,0,2,1,2,0,1,2,0,1,0,2];
function track(f){
 const m=menu[f.k],path=f.tour?seats:m.path,period=f.tour?3:m.stay;
 const elapsed=f.elapsed;
 const j=Math.min(path.length-1,Math.floor(elapsed/period)),lane=path[j];
 const next=path[j+1]??-1,before=path[j-1]??lane,delta=elapsed-j*period;
 const a=Math.min(1,delta/.66),q=a*a*(3-2*a);
 const x=114+156*(before+(lane-before)*q);
 const k=f.tour?rota[j]:f.k,flavor=k!==5?k:[4,1,2][j%3];
 return {x,k,flavor,next,left:period-delta,lane,center:Math.round((x-62)/52)};
}
function start(g,k,tour=false){
 const d=g.s.diner;
 if(d.active||g.s.isles.flight||g.s.tour.trip&&!g.s.tour.trip.sleep||g.s.rail.trip||g.s.hatch.active||!Number.isInteger(k)||k<0||k>maxIndex(d)||tour&&stars(d)<18)return false;
 d.active={k,score:0,elapsed:0,tour,goal:forecast(g,k,tour)};
 d.seen=true;d.attempts++;g.serving=track(d.active);g.chew=0;g.lastMeal=null;g.bites=0;
 g.send('serve',{k,tour});return true;
}
const flavorText=['所有糖珠','弹簧 ×4','双门 ×2','中心 ×3','金珠 ×5'];
function feed(g,b,i){
 const f=g.s.diner.active,r=g.serving;
 if(!f||!r||Math.abs(i-r.center)>1)return false;
 const bonus=[1,b.mark?4:1,b.doors>=2?2:1,i===r.center?3:1,b.gold?5:1][r.flavor];
 const old=rating(f);
 f.score+=b.n*bonus*(g.s.cat===14?1.5:1)*(g.friendFood||1);
 if(g.chew<=0){
   g.chew=.26;g.bites++;g.send('bite',{x:r.x,bonus,full:rating(f)===3});
 }
 if(rating(f)>old)g.send('dishStar',{x:r.x,stars:rating(f)});
 return true;
}
function tick(g,dt){
 const d=g.s.diner,f=d.active;
 if(!f){
   if(!d.seen&&g.s.stats.seconds>44&&g.s.stats.balls>=100){
     d.seen=true;g.send('dinerReady',{});
   }
   return;
 }
 g.chew=Math.max(0,(g.chew||0)-dt);f.elapsed+=dt;
 if(f.elapsed<duration(f)){g.serving=track(f);return}
 const count=rating(f),k=f.k,newStars=f.tour?0:Math.max(0,count-d.best[k]);
 d.active=null;g.serving=null;
 const fish=count*(f.tour?3:1)+newStars,wood=count*(f.tour?30:6);
 if(count){
   if(f.tour)d.grand++;
   else{d.counts[k]++;d.best[k]+=newStars}
   d.servings++;
   g.addFish(fish);const v=g.s.village;
   v.wood=Math.min(1e9,v.wood+wood);v.earned=Math.min(1e9,v.earned+wood);
   g.refresh();g.motion();
 }
 g.lastMeal={...f,count,newStars,fish,wood};
 g.send('served',g.lastMeal);
}
return {menu,defaults,load,refresh,maxIndex,stars,track,flavorText,start,tick,feed,rating,forecast,milestones,duration};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryDiner;
