/* Marble Express. A run has 6 districts of 6 gates, a drafting stop
   between districts and no dependency on the player's production stats. */
const FactoryRush=(()=>{
'use strict';
const cards=[
 ['多装一袋','burst','加法门每次额外送 6 颗。','也能叠加其他加法强化。'],
 ['精密倍增','diamond','每次穿过乘法门，','结果再增加 15%。'],
 ['安全软垫','heart','获得两层护盾。','碰到扣减门时抵消损失。'],
 ['隔空取物','gift','每排拿一个相邻加法门','的半数奖励。'],
 ['压轴好戏','crown','每区最后一排结算后，','总数增加 50%。'],
 ['铜板利息','coin','每排过门后，','按当前数量额外送 7%。'],
 ['左路冲刺','speed','走左车道时，','额外获得 25%。'],
 ['中路巡游','carticon','走中车道时，','额外获得 25%。'],
 ['右路冲刺','fan','走右车道时，','额外获得 25%。'],
 ['加法翻倍','split','所有加法门的数字翻倍。','开局越早拿越有用。'],
 ['惊喜盲袋','treasure','神秘门从随机 1～4 倍','变成固定 5 倍。'],
 ['大丰收','fish','本局结算额外送 4 鱼干。','立刻获得一层护盾。'],
 ['反向魔法','ghost','每个减法门变加法门，','除法门依旧有效。'],
 ['彩虹连击','starbit','连续两排换车道，','本排数量额外加 35%。'],
 ['幸运秒针','clock','多给 0.35 秒选门时间，','乘法门额外送 8 颗。'],
 ['前排礼物','gift','每区第一排结算后，','数量再翻一倍。'],
 ['连胜汽水','citrus','连续增长 4 排后，','之后每排额外加 12%。'],
 ['转弯抄近路','run','从最左换到最右，','或从右换到左，额外加 60%。'],
 ['奶油手套','candy','终点的薄糖消耗减半。','首次打碎厚糖送 1 护盾。'],
 ['软糖口袋','basket','闯糖果塔时，每打穿一层','额外获得 2 颗糖果。'],
 ['纸风车','fan','穿过加法门后，','本排总数再加 30%。']
];
const regions=['落日高架','路灯小巷','薄荷立交','跨海长桥','星光隧道','流星终点'];
const caps=[500000,50000000,5000000000];
const modes=['散步','飞驰','极限'];
const defaults=()=>({best:[0,0,0],runs:0,wins:0,topChain:0,history:0,acquired:0,candy:0,stacks:[0,0,0],shop:[0,0,0],active:null});
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const maxN=1e60;
const floors=[2,20,200,1500,9000,40000,240000,1.5e6,9e6,7e7,5e8,5e9,6e10,8e11,1e13,1.5e14,2.2e15,4e16];
const workshop=[
 ['鲜奶电机','speed','乘法门、神秘门每级再加 5% 弹珠。',[12,40,100,180,300]],
 ['果冻车垫','heart','每级开局带 1 枚护盾，可在塔内续用。',[15,60,180]],
 ['糖果流水线','candy','每级让主厂金币永久增加 12%。',[10,30,65,105,160,220,300,410]]
];
const flavors=['草莓脆皮','薄荷软糖','蓝莓夹心','苏打冰糖','琥珀焦糖','彩虹千层'];
const create=(mode,seed)=>({mode,seed,step:0,balls:1,shield:0,lane:1,lastLane:1,changed:0,combo:0,best:0,picks:[],options:[],time:0,
   phase:'road',tower:null,drive:0,drawn:[],count:3,perfect:0,hurt:0,flawless:true});
function load(v){
 const p=defaults();if(!v)return p;
 const n=(x,cap=maxN)=>Number.isFinite(x)?clamp(x,0,cap):0;
 p.best=p.best.map((b,i)=>Math.floor(n(v.best?.[i])));
 for(const k of ['runs','wins','topChain','history','acquired'])p[k]=Math.floor(n(v[k]));
 p.candy=Math.floor(n(v.candy,1e9));
 p.stacks=p.stacks.map((v0,i)=>Math.floor(n(v.stacks?.[i],floors.length)));
 p.shop=p.shop.map((v0,i)=>Math.floor(n(v.shop?.[i],workshop[i][3].length)));
 const a=v.active;
 if(!a||!Array.isArray(a.picks)||!Array.isArray(a.options)||!a.seed||!Number.isInteger(a.step)||a.step<0||a.step>36)return p;
 const session=create(Math.floor(n(a.mode,2)),Math.floor(n(a.seed,4294967295)));
 for(const [k,cap] of Object.entries({step:35,balls:maxN,shield:10,lane:2,lastLane:2,changed:36,combo:36,best:36,perfect:36,hurt:36}))session[k]=Math.floor(n(a[k],cap));
 session.balls=Math.max(1,session.balls);session.count=2;session.time=n(a.time,3);
 session.picks=a.picks.filter(k=>Number.isInteger(k)&&cards[k]).slice(0,5);
 session.options=a.options.filter(k=>Number.isInteger(k)&&cards[k]).slice(0,3);
 session.flawless=a.flawless!==false;session.drive=Math.floor(n(a.drive,p.shop[0]));
 if(a.step===36){
   if(a.phase!=='tower'||!a.tower)return p;
   const f=a.tower;
   session.step=36;session.phase='tower';session.time=0;
   session.tower={i:Math.floor(n(f.i,floors.length)),left:Math.floor(n(f.left,session.balls)),bonus:Math.floor(n(f.bonus,1e4)),glove:!!f.glove,lost:f.lost===true};
 }
 if(a.step<36&&a.phase==='pick'&&session.options.length===3)session.phase='pick';
 p.active=session;return p;
}
function roll(seed){
 let x=seed|0;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296};
}
function deck(a){
 const rnd=roll(a.seed),next=n=>Math.floor(rnd()*n),rows=[];
 const gate=(kind,val)=>({kind,val});
 for(let i=0;i<36;i++){
   const d=Math.floor(i/6),j=i%6,add=(2+next(3)+d)*Math.ceil((d+1)**2*1.85);
   let row=[gate('add',add),gate('mul',2+(rnd()<(j===5?.6:.21)?1:0)),gate('sub',add+3+next(11))];
   if(j===5)row=[gate('mul',3+next(2)),gate('bag',1+next(4)),gate('div',2+next(2))];
   else if(i===0)row=[gate('add',12),gate('mul',3),gate('add',5)];
   else if(i===1)row=[gate('mul',3),gate('add',5),gate('sub',4)];
   else if(j===2||j===4){
     row[0]=gate('bag',1+next(4));
     row[1]=gate('add',add*3);
     row[2]=gate('div',2);
   }else{
     if(i>4&&rnd()<.45)row[0]=gate('mul',2);
     if(d>1&&rnd()<.55)row[2]=gate('div',2);
   }
   if(i)for(let k=2;k>=1;k--){const l=next(k+1);[row[l],row[k]]=[row[k],row[l]]}
   rows.push(row);
 }
 return rows;
}
function cardsFor(a){
 const used=new Set(a.picks),rnd=roll(a.seed^Math.imul(a.step,982451653)),out=[];
 const pool=cards.map((c,i)=>i).filter(i=>!used.has(i));
 while(out.length<3)out.push(pool.splice(Math.floor(rnd()*pool.length),1)[0]);
 return out;
}
function displayed(a,q){
 const has=i=>a.picks.includes(i);
 if(q.kind==='add'||q.kind==='sub'&&has(12))return {kind:'add',val:(q.val+(has(0)?6:0))*(has(9)?2:1)};
 if(q.kind==='bag'&&has(10))return {kind:'mul',val:5};
 return q;
}
function result(a,row,id,hidden=false){
 const has=i=>a.picks.includes(i),q=displayed(a,row[id]),bad=q.kind==='sub'||q.kind==='div';
 let amount=a.balls,shield=a.shield;
 if(bad&&shield>0)shield--;
 else if(q.kind==='add')amount+=q.val;
 else if(q.kind==='sub')amount-=q.val;
 else if(q.kind==='div')amount=Math.floor(amount/q.val);
 else if(q.kind==='mul'||q.kind==='bag')amount=Math.floor(amount*(hidden&&q.kind==='bag'?2:q.val)*(has(1)?1.15:1)*(1+a.drive*.05))+(has(14)?8:0);
 if(has(3)){
   let best=0;
   for(let j=0;j<3;j++)if(Math.abs(id-j)===1){
     const t=displayed(a,row[j]);if(t.kind==='add')best=Math.max(best,Math.floor(t.val/2));
   }
   amount+=best;
 }
 amount=Math.max(1,amount);
 if(has(4)&&a.step%6===5)amount*=1.5;
 if(has(5))amount*=1.07;
 if(has(6+id))amount*=1.25;
 if(has(13)&&a.changed>=1&&id!==a.lastLane)amount*=1.35;
 if(has(15)&&a.step%6===0)amount*=2;
 if(has(16)&&a.combo>=4&&amount>=a.balls)amount*=1.12;
 if(has(17)&&Math.abs(id-a.lastLane)===2)amount*=1.6;
 if(has(20)&&q.kind==='add')amount*=1.30;
 return {amount:clamp(Math.floor(amount),1,maxN),shield,bad,shielded:shield<a.shield,gate:q};
}
function speed(a){return [2.25,1.71,1.23][a.mode]-(a.step/36)*.41+(a.picks.includes(14)?.35:0)}
function start(g,mode){
 const v=g.s.rush;
 if(v.active||![0,1,2].includes(mode))return false;
 v.active=create(mode,Math.floor(Math.random()*4294967294)+1);
 v.active.drive=v.shop[0];v.active.shield=v.shop[1];
 prepare(g);return true;
}
function prepare(g){
 const a=g.s.rush.active;
 if(!a)return;
 g.race={rows:deck(a),x:a.lane,age:0,flash:0,title:'',shade:0,dust:[],mode:a.mode,lastGate:null};
 a.count=a.phase==='pick'?0:1.45;
 if(a.phase==='tower')g.race.towerBurst=[];
}
function choose(g,j){
 const a=g.s.rush.active;
 if(!a||a.phase!=='pick'||!Number.isInteger(j)||j<0||j>=3)return false;
 const k=a.options[j];
 a.picks.push(k);a.options=[];
 if(k===2)a.shield+=2;
 if(k===11)a.shield++;
 a.count=.8;a.phase='road';a.time=0;g.s.rush.acquired++;g.send('raceCard',{k});
 return true;
}
function lane(g,j){
 const a=g.s.rush.active;
 if(!a||a.phase!=='road'&&a.phase!=='tower')return;
 a.lane=clamp(Math.floor(j),0,2);
}
function refresh(g){g.worth*=1+.12*g.s.rush.shop[2]}
function buy(g,i){
 const v=g.s.rush,def=workshop[i],price=def?.[3][v.shop[i]];
 if(!price||v.candy<price||v.active)return false;
 v.candy-=price;v.shop[i]++;g.refresh();return true;
}
const towerTime=a=>[1.3,1.12,1][a.mode]+(a.picks.includes(14)?.25:0);
function candy(a,i,lane){
 if(i<0||i>=floors.length)return null;
 const shuffle=Math.imul(a.seed^Math.imul(9871997,i+1),1103515245)>>>0;
 const type=(lane+(shuffle>>>10)%3)%3,base=floors[i]*[1,9,60][a.mode];
 const cost=Math.max(1,Math.round(base*(type===0?(a.picks.includes(18)?.20:.4):type===1?1:1.8)));
 const prize=[1,2,4][type]+Math.floor(i/3)+(a.picks.includes(19)?2:0);
 return {type,cost,prize,style:Math.floor(i/3),cracks:[3,1,0][type]};
}
function tackle(g,fast=false){
 const v=g.s.rush,a=v.active,m=g.race;
 if(!a||a.phase!=='tower'||!m)return;
 const f=a.tower;
 if(f.lost||f.i===floors.length){settle(g);return}
 const q=candy(a,f.i,a.lane),shield=f.left<q.cost&&a.shield>0;
 if(f.left<q.cost&&!shield){f.lost=true;a.time=0;if(!fast)g.send('candyEnd',{});return}
 if(shield)a.shield--;
 else f.left-=q.cost;
 if(!f.glove&&a.picks.includes(18)&&q.type===2){f.glove=true;a.shield++}
 f.i++;f.bonus+=q.prize;a.time=0;
 if(fast)return;
 m.flash=.7;m.breakX=129+141*a.lane;m.sweet=q.prize;m.usedShield=shield;
 if(g.s.prefs.motion)for(let j=0;j<31;j++){
    const v0=Math.random()-.5;
    m.towerBurst.push({x:m.breakX+v0*92,y:271,dx:v0*301,dy:-83-Math.random()*162,life:.36+Math.random()*.45,color:q.style});
 }
 g.send('candyStep',{i:f.i});
}
function finishFast(g){
 const a=g.s.rush.active;if(!a||a.phase!=='tower')return;
 while(g.s.rush.active){
    const f=a.tower;
    if(f.i<floors.length&&!f.lost){
       a.lane=[0,1,2].find(i=>candy(a,f.i,i).type===0);
    }
    tackle(g,true);
 }
}
function towerTick(g,dt){
 const a=g.s.rush.active,m=g.race,f=a.tower;
 for(let i=m.towerBurst.length-1;i>=0;i--){
    const p=m.towerBurst[i];p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=604*dt;
    if((p.life-=dt)<=0)m.towerBurst.splice(i,1);
 }
 m.x+=(a.lane-m.x)*Math.min(1,dt*20);
 if(a.count>0){a.count=Math.max(0,a.count-dt);return}
 a.time+=dt;
 if(a.time>=(f.lost||f.i===floors.length?.95:towerTime(a)))tackle(g);
}
function settle(g){
 const v=g.s.rush,a=v.active,mode=a.mode;
 const old=v.best[mode],goal=caps[mode],win=a.balls>=goal;
 const {bonus:sweets,i:height}=a.tower,high=v.stacks[mode],dust=Number(height>=9&&high<9)+2*Number(height===floors.length&&high<floors.length);
 v.stacks[mode]=Math.max(high,height);v.candy+=sweets;g.s.sky.stars+=dust;g.s.sky.total+=dust;
 const prize=2+Math.floor(height/4)+Math.floor(a.perfect/8)+mode+(win?5:0)+(a.picks.includes(11)?4:0);
 const wood=24+6*height+Math.floor(a.best*4.5)+mode*18;
 const coins=Math.round(g.passiveRate()*(win?30:14)*(1+mode*.5));
 v.best[mode]=Math.max(old,a.balls);v.runs++;v.topChain=Math.max(v.topChain,a.best);
 if(win)v.wins++;
 g.s.village.wood=Math.min(1e9,g.s.village.wood+wood);
 g.s.village.earned=Math.min(1e9,g.s.village.earned+wood);
 g.earn(coins);g.addFish(prize);
 v.active=null;
 g.race.end={mode,old,sweets,height,dust,win,wood,coins,prize,balls:a.balls,best:a.best,perfect:a.perfect,picks:a.picks.slice()};
 g.send('raceEnd',g.race.end);
}
function tick(g,dt){
 const a=g.s.rush.active,m=g.race;if(!a||!m)return;
 m.age+=dt;m.flash=Math.max(0,m.flash-dt);m.shade=Math.max(0,m.shade-dt);
 for(let i=m.dust.length-1;i>=0;i--){
    const p=m.dust[i];p.y+=p.dy*dt;p.x+=p.dx*dt;p.dy+=480*dt;
    p.life-=dt;if(p.life<=0)m.dust.splice(i,1);
 }
 if(a.phase==='tower'){towerTick(g,dt);return}
 if(a.phase!=='road')return;
 m.x+=(a.lane-m.x)*Math.min(1,dt*21);
 if(a.count>0){a.count=Math.max(0,a.count-dt);return}
 a.time+=dt;
 if(a.time<speed(a))return;
 a.time=0;
 const row=m.rows[a.step],r=result(a,row,a.lane),previous=a.balls;
 const best=Math.max(...row.map((q,j)=>result(a,row,j).amount));
 const good=r.amount>=previous,perfect=r.amount===best;
 if(perfect)a.perfect++;
 if(!good)a.hurt++;
 a.balls=r.amount;a.shield=r.shield;
 a.combo=good?a.combo+1:0;a.best=Math.max(a.best,a.combo);
 a.changed=a.lane===a.lastLane?0:a.changed+1;a.lastLane=a.lane;
 if(!good)a.flawless=false;
 m.flash=.7;m.lastGate=r.gate;m.shade=good?0:.24;
 m.title=(r.shielded?'护盾！':perfect?'最佳！':r.gate.kind==='bag'?'神秘 ×'+r.gate.val:'')+(a.balls>=previous?' +':' ');
 m.amount=a.balls-previous;
 if(g.s.prefs.motion)for(let j=0;j<(perfect?28:14);j++){
   const d=Math.random()-.5;
   m.dust.push({x:270+(a.lane-1)*123+d*50,y:303+Math.random()*14,dx:d*235,dy:-115-Math.random()*168,life:.33+Math.random()*.37,kind:j%3});
 }
 g.send('raceGate',{perfect,good,n:a.combo});
 a.step++;
 if(a.step===36){
   a.phase='tower';a.tower={i:0,left:a.balls,bonus:0,glove:false,lost:false};
   a.time=0;a.count=2.15;m.flash=0;m.towerBurst=[];g.send('candyStart',{});return;
 }
 if(a.step%6===0){
   a.options=cardsFor(a);a.phase='pick';g.send('draft',{});
 }
}
return {workshop,floors,flavors,refresh,buy,candy,towerTime,tackle,finishFast,cards,regions,caps,modes,defaults,load,speed,start,prepare,choose,lane,tick,result,displayed};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryRush;
