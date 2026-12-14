/* Node regression tests. No browser or network required. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const F=require('../src/engine');
const {Game,step,defaults,quote,contracts,mission,qty,upgrades,short}=F;
const init=(data={},fun)=>new Game({...defaults(),seed:558419,...data},fun);
const sec=(g,n)=>{for(let i=0;i<Math.round(n*120);i++)g.advance()};
let passed=0;const test=(desc,fn)=>{try{fn();passed++;console.log('ok '+passed+' '+desc)}catch(e){console.error('FAIL '+desc);throw e}};
test('preview fills the board but never awards free resources',()=>{
 const g=init();g.prefill();
 assert(g.balls.length>0);assert.equal(g.s.earned,0);assert.equal(g.s.stats.balls,0);assert.equal(g.s.stats.seconds,0);
 sec(g,5);assert(g.s.money>=100);assert(g.s.stats.balls>0);assert(g.dps>0);
});
test('seeded play reproduces at both graphic settings across all 6 stops',()=>{
 for(let i=0;i<6;i++){
   const runs=[true,false].map(graphics=>{
     const g=init({stage:i,cleared:i,levels:[12,15,8,9,6],prefs:{...defaults().prefs,graphics}});
     g.lockGate(1);g.boost=true;sec(g,12);
     return [g.s.earned,g.s.seed,g.s.stats.balls,g.s.stats.gold,g.s.charge,g.s.fever];
   });
   assert.deepEqual(runs[0],runs[1]);
 }
});
test('ball counts are conserved when grouped and after both gates',()=>{
 const g=init();g.fire();
 let b=g.balls[0];b.x=g.gates[1].x;b.gold=true;g.through(b);
 assert.equal(g.balls.length,5);
 for(const c of [...g.balls]){c.x=g.gates[4].x;g.through(c)}
 assert.equal(g.balls.reduce((n,b)=>n+b.n,0),15);
 assert(g.balls.every(b=>b.gold&&b.row===2));
 for(let n of [1,3,17,70,160,1260]){
   const a=init();a.fire();const d=a.balls[0];d.n=n;d.row=1;d.x=a.gates[3].x;a.through(d);
   assert.equal(a.balls.reduce((n,b)=>n+b.n,0),F.routes[0].outer*n);
 }
 const busy=init();busy.fire();const e=busy.balls[0];busy.ballCap=1;busy.fan(e,999);assert.equal(e.n,999);assert.equal(busy.balls.length,1);
});
test('overflow-safe prices and purchase sizes. Buy MAX equals repeated singles',()=>{
 for(let i=0;i<5;i++)for(let wealth of [0,100,500,1500,10000,1e6,7e12,1e16]){
   const a=init({money:wealth}),b=init({money:wealth});
   const q=quote(a.s,i,Infinity),ok=a.buy(i,Infinity);
   for(let k=0;k<200&&b.buy(i);k++){}
   assert.equal(ok,q.can);assert.equal(a.s.levels[i],b.s.levels[i]);assert.equal(a.s.money,b.s.money);
   assert(a.s.money>=0&&a.s.money<=wealth);
 }
 for(let i=0;i<5;i++)for(let n=1;n<upgrades[i].max;n++)assert(qty(i,n)>qty(i,n-1));
 const c=init({money:100});assert(!c.buy(0,5));assert.equal(c.s.money,100);
 assert(c.buy(0,1));assert(!c.buy(0));assert.equal(c.s.money,0);
 assert(!c.buy(-1)&&!c.buy(7)&&!c.buy(1.2));
});
test('prevents locked travel, repeated completion and out-of-order rewards',()=>{
 const g=init();assert(!g.travel(1));assert(!g.restart());
 let cash=0;
 for(let i=0;i<6;i++){
  if(i!==0)assert(g.travel(i));assert(!g.done);const target=g.goal;
  g.earn(target-1);assert(!g.done);g.earn(1);assert(g.done);g.earn(target);
  cash+=i+3;assert.equal(g.s.fish,cash);assert.equal(g.s.unlocked,i+1);assert.equal(g.s.seen,i);
 }
 assert.equal(g.s.cleared,6);assert(!g.travel(6));assert(g.travel(0));g.earn(1e7);assert.equal(g.s.fish,33);
 assert(g.travel(5));assert(g.buy(4,1,true));assert(g.s.prefs.auto);assert(g.buy(0));const earnings=g.s.earned;
 const money=g.s.fish;assert(g.restart());assert(!g.restart());assert.equal(g.s.earned,earnings);
 assert.equal(g.s.fish,money+20);assert(g.s.lab[4]);assert.equal(g.s.unlocked,6);assert.equal(g.s.seen,5);
 assert.equal(g.s.money,0);assert.equal(g.s.stage,0);assert(g.s.levels.every(n=>n===0));assert(g.s.production.every(n=>n===0));assert.equal(g.factor,2);
});
test('specials and payout multiply only once per group',()=>{
 for(let i=0;i<6;i++){
    const g=init({stage:i,cleared:i});
    const p=g.pins.find(p=>p.special);g.fire();
    const b=g.balls[0];b.gold=false;
    function bounce(){Object.assign(b,{x:p.x,y:p.y-9,dy:125,dx:0});g.collide(b,p)}
    bounce();assert(b.mark);
    const v=b.n,k=b.extra,l=b.gold,score=g.s.stats.stars;
    bounce();assert.equal(b.n,v);assert.equal(b.extra,k);assert.equal(b.gold,l);assert.equal(g.s.stats.stars,score);
    if(i===1)assert.equal(b.n,2);
    else if(i===4)assert(b.gold);
    else assert.equal(b.extra,2);
    // The starting foreman's 35% center bonus is applied before rounding.
    assert.equal(g.s.cat,0);
    const base=g.currentValue*v*k*(l?5:1);
    g.land(b,4);assert.equal(g.s.money,Math.round(base*g.bins[4]*1.35));
    const before=g.s.money;
    g.land({...b},3);assert.equal(g.s.money-before,Math.round(base*g.bins[3]));
 }
});
test('unclaimed tasks roll forward and cannot be redeemed twice',()=>{
 const g=init();assert(!g.redeem(0));assert.equal(g.redeemAll(),0);
 g.s.stats.balls=4999;assert(g.redeem(0));assert.equal(g.s.missions[0],1);assert(g.redeem(0));
 assert(!g.redeem(0));g.s.stats.balls++;
 assert.equal(g.redeemAll(),2);assert.equal(g.s.fish,4);assert.equal(g.redeemAll(),0);
 for(let t of contracts)g.s.stats[t.stat]=1e12;
 assert(g.redeemAll()>0);assert.equal(g.redeemAll(),0);
 for(let i=0;i<5;i++)assert(mission(g.s,i).done);
});
test('clock-based offline income granted once, capped at 2h, never if paused',()=>{
 const a=init();let t=100000;let data=JSON.stringify(a.saveData(t));
 const read=()=>new Game(JSON.parse(data));const g=read();
 assert(!read().offline(t-3e6));assert(!read().offline(t+44900));assert(read().offline(t+45000));
 const grant=g.offline(t+99999000);assert.equal(grant.seconds,7200);assert.equal(grant.n,Math.floor(a.passiveRate()*3600));assert.equal(g.s.money,grant.n);assert(!g.offline(t+99999000));
 assert.equal(g.s.stats.balls,0);assert.equal(g.s.cleared,1);assert.equal(g.s.fish,3);
 const pause=init();pause.saveData(t,true);assert(!pause.offline(t+600000));
 const without=init();without.s.prefs.offline=false;without.saveData(t);assert(!without.offline(t+710000));
});
test('all modules obey slot cap, toggles and slot effects',()=>{
 const g=init({unlocked:6});
 assert(!g.equip(-1));assert(g.equip(0));assert.equal(g.speed,g.speedBase*1.6);
 assert(g.equip(1));assert(!g.equip(2));assert.equal(g.gates[0].num,4);
 assert(g.equip(1));assert.equal(g.gates[0].num,3);assert(g.equip(2));assert.equal(g.bins[0],7);
 assert(g.equip(2));assert(g.equip(3));assert.equal(g.bellLimit,8.5);
 assert(g.equip(3));assert(g.equip(5));g.triggerHeat();assert.equal(g.currentValue,g.worth*3);
 g.s.nextDrop=.01;sec(g,4.1);assert(!g.drop);assert.equal(g.s.stats.visitors,1);
});
test('bell relay rewards only after three correct targets. Rain expires',()=>{
 const g=init();sec(g,8.7);assert.equal(g.s.bellGate,2);
 for(let idx of [2,0,1]){assert.equal(g.s.bellGate,idx);g.lockGate(idx);sec(g,1.45)}
 assert.equal(g.s.stats.showers,1);assert.equal(g.s.stats.bells,3);assert(g.s.rain>0);assert.equal(g.s.fish,1);
 sec(g,6);assert.equal(g.s.rain,0);assert(g.s.stats.gold>100);
 const h=init();sec(h,20);assert.equal(h.s.bellGate,-1);assert.equal(h.s.stats.showers,0);assert.equal(h.s.fish,0);
});
test('all six gate paths stay in bounds, distinct, and reachable',()=>{
 for(let i=0;i<6;i++){
   const g=init({stage:i,cleared:i});
   for(let t=0;t<420;t+=.09){
     g.s.stageTime=t;g.motion();
     for(let row=0;row<2;row++){
       let edge=36;
       for(const a of g.gates.slice(row*3,row*3+3)){
         assert(a.x-a.w/2>edge+4);edge=a.x+a.w/2;assert(edge<500);
       }
     }
   }
 }
});
test('maximum speed remains bounded, no stuck marbles, all values finite',()=>{
 for(let i=0;i<6;i++){
   const g=init({stage:i,cleared:i,levels:[35,19,19,24,16],lab:[12,8,8,8,0],fever:24,rain:6,unlocked:6,equipped:[4,5]});
   g.boost=true;g.prefill();
   for(let j=0;j<120*18;j++){
    if(j%99===0)g.lockGate(Math.floor(j/99)%3);g.advance();
    assert(g.balls.length<760);
    if(j%19===0)for(const b of g.balls){assert(Number.isFinite(b.x+b.y+b.dx+b.dy));assert(b.age<10);assert(b.n>0&&Number.isInteger(b.n))}
   }
   assert(Number.isFinite(g.dps)&&g.dps>0);assert(g.s.stats.balls>1000);
 }
});
test('malformed and early saves, formatting boundaries',()=>{
 assert.throws(()=>F.sanitize(null));assert.throws(()=>F.sanitize({version:999}));
 const early=defaults();delete early.equipped;delete early.lock;delete early.bellGate;delete early.stats.showers;early.cleared=4;early.stage=2;
 const valid=F.sanitize(early);assert.equal(valid.unlocked,4);assert.equal(valid.stats.showers,0);
 const fixed=F.sanitize({...early,lab:[-1,900,NaN,undefined,'4'],money:-5,cleared:3,stage:9,aim:9000,equipped:[1,1,2,3]});
 assert.equal(fixed.money,0);assert.equal(fixed.aim,482);assert.equal(fixed.stage,3);assert.deepEqual(fixed.lab,[0,8,0,0,0]);assert.deepEqual(fixed.equipped,[1,2]);
 for(let [n,t] of [[99999999,'9999万'],[1e4,'1万'],[1e8,'1亿'],[1e12,'1兆'],[1e16,'1京'],[0,'0']])assert.equal(short(n),t);
});
console.log('Passed '+passed+' engine suites');
