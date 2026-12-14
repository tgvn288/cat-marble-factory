// Focused save and reward checks on synthetic data. No desktop storage.
'use strict';
const assert=require('node:assert/strict');
const {FactoryGame:F,FactoryApp:A,FactoryQuest:Q,FactoryDraft:D,FactoryCards:C,FactoryTitan:T,FactoryMill:M,FactorySupply:S,FactoryTalents:L}=require('../tools/game-source.cjs').modules();
const fresh=()=>new F.Game({...F.defaults(),seed:73456});
const restore=g=>new F.Game(A.parse(JSON.stringify(g.s)));
{
 const g=fresh(),s=g.s,d=s.draft;
 s.cleared=6;s.stage=5;d.stack=[1,4,5];d.passed=1;d.heirs=[1];
 assert.equal(g.restart(0,2),false);assert(g.restart(0,1));
 assert.deepEqual(d.stack,[1]);g.earn(g.goal);assert(!s.cleared);
 g.prefill();assert.equal(d.charge,0);
 for(let i=0;i<6;i++){
   if(i)assert(g.travel(i));
   g.earn(g.goal);assert.equal(s.cleared,i);
   D.gate(g,{},i%3);assert.equal(d.charge,5);
   assert.equal(restore(g).s.draft.charge,5);
   d.charge=D.required(s)-1;D.gate(g,{},i%3);
   g.earn(0);assert.equal(s.cleared,i+1);
   assert(D.choose(g,0));
 }
 assert.equal(d.grade,0);assert.deepEqual(d.medals,[1,0,0]);
 assert.equal(D.slots(d),2);assert(D.pass(g,d.stack[1]));
 const next=restore(g);
 assert(next.restart(2,1));assert.equal(next.s.draft.carry,2);
 assert.equal(restore(next).s.draft.held,0);
 D.gate(next,{},0);D.gate(next,{},0);D.gate(next,{},1);
 assert.equal(next.s.draft.charge,11);
 next.earn(next.goal);
 const amount=next.s.money;
 assert(D.cancel(next));assert.equal(next.s.money,amount);
 assert.equal(next.s.cleared,1);
 const old=fresh();old.s.cycle=70;old.s.cleared=6;
 const before=old.s.fish;assert(old.restart(1,1));
 assert.equal(old.s.fish,before);assert.equal(old.s.cycle,70);
 D.gate(old,{star:true},0);assert.equal(old.s.draft.charge,5);
}
{
 const g=fresh(),v=g.s.cards;
 v.foil=15;assert(!C.study(g,0));assert.equal(v.foil,15);
 v.studies.fill(55);v.practiced=8;assert(C.study(g,0)&&C.study(g,3));
 assert.deepEqual(v.plates,[0,3]);assert.equal(v.foil,3);
 assert(C.start(g,0)&&C.dispatch(g,0));const a=v.run;
 for(const id of [4,4,4,25,25,25]){
   a.hand[0]=id;a.delay=0;a.energy=6;assert(C.use(g,0));
 }
 assert(a.time[5]&&a.time[25]);assert(g.shootFx.plate.relay);
 assert(a.points>=a.quota*.05);assert(C.fitPlate(g,3));
 const loaded=restore(g).s.cards;
 assert.deepEqual(loaded.plates,[0]);assert.equal(loaded.run.plates[3],1);
 assert.equal(loaded.run.lastPlate,3);
 a.points=a.quota;C.tick(g,.01);assert.equal(v.studies[0],58);
 C.tick(g,.01);assert.equal(v.studies[0],58);
}
{
 const g=fresh(),v=g.s.cards,B=C.season;
 v.season.medals.fill(2);assert(!B.selectRank(g,3));
 v.season.medals.fill(3);assert(B.selectRank(g,3));
 assert(B.toggle(g,1)&&B.toggle(g,2)&&B.toggle(g,3));
 assert(C.start(g,1));const a=v.run;
 for(const floor of [3,7,11]){
   a.floor=floor;assert(C.dispatch(g,6));a.points=a.quota;
   C.tick(g,.01);assert.equal(a.phase,'play');
   for(let k=0;k<8;k++)B.gate(a,{gold:true},k%2,true);
   assert(B.eligible(a));assert(B.eligible(restore(g).s.cards.run));
   C.tick(g,.01);assert.equal(a.phase,'relic');assert(C.choice(g,0));
 }
 assert.equal(a.phase,'win');assert.equal(v.season.medals[1],4);
 assert.equal(B.finish(v,a),0);assert.equal(B.finish(v,restore(g).s.cards.run),0);
 const max=B.progress(v);assert.equal(max.max,48);assert.equal(max.points,39);
}
console.log('Factory gold routes, card specialties and star contracts passed.');
{
 const g=fresh(),v=g.s.quest,m=v.items[0],c=v.cats[0];
 v.ore=v.coin=v.crystal=1e6;
 assert(!Q.etch(g,m.id));assert.equal(v.ore,1e6);
 assert(Q.improve(g,m.id,'ascend',5)&&Q.improve(g,m.id,'level',54)&&Q.improve(g,m.id,'forge',10));m.lock=true;
 for(let i=0;i<5;i++)assert(Q.etch(g,m.id));
 assert(!Q.etch(g,m.id));
 assert(Q.insert(g,m.id,0,0,1)&&Q.insert(g,m.id,1,0,1));
 assert.equal(Q.facet(m).amp,42);assert.equal(Q.facet(m).rainbow,0);
 assert(Q.insert(g,m.id,1,2,1));assert.equal(Q.stats(v,0).prisms[0],6);
 assert.equal(Q.facet(m).amp,0);assert.equal(Q.facet(m).n,2);
 assert(!Q.setArt(g,0,0));c.level=40;
 assert(Q.setArt(g,0,1)&&Q.saveSquad(g,0)&&Q.setArt(g,0,0));
 const sv=restore(g),q=sv.s.quest;
 assert.equal(q.cats[0].art,0);assert(Q.loadSquad(sv,0));assert.equal(q.cats[0].art,1);
 assert.deepEqual(Q.salvage(q.items[0]),Q.salvage(m));
 assert(Q.start(sv,0));assert(!Q.setArt(sv,0,0));
 q.run.heroes[0].energy=100;q.run.heroes[2].hp=1;
 assert(Q.skill(sv,0));assert(q.run.heroes[2].shield>0);
 assert(q.cats[0].victory>0);assert(Q.setArt(sv,0,0));
}
for(let k=0;k<18;k++)for(let branch=0;branch<=1;branch++){
 const g=fresh(),v=g.s.quest;v.cleared=120;
 v.cats[k].open=true;v.cats[k].level=600;
 if(k)assert(Q.deploy(g,k,0));
 assert(Q.setArt(g,k,branch));assert(Q.start(g,99));
 const a=v.run;a.heroes[0].energy=100;
 a.burst=100;for(const f of a.foes)f.hp=f.maxHp=1e15;
 assert(Q.skill(g,0));
 for(const b of [...a.heroes,...a.foes])for(const n of Object.values(b))if(typeof n==='number')assert(Number.isFinite(n));
 assert.equal(restore(g).s.quest.cats[k].art,branch);
}
console.log('All 36 skill branches, saved formations, etching and gem interactions passed.');
{
 const g=fresh(),s=g.s,v=s.titan;
 v.cleared=v.stage=12;v.book.fill(1);assert(T.start(g,12));
 const a=v.run,pricing=T.preview(v,12);a.hp=Math.floor(a.maxHp*.5);
 T.land(g,{n:1,doors:0,upper:0},3,1);T.tick(g,.12);assert.equal(a.coreState.phase,'hold');
 const timed=restore(g);T.resume(timed);
 for(let j=0;j<26;j++)T.tick(timed,.25);
 assert.equal(timed.s.titan.run.coreState.phase,'miss');
 for(let k=0;k<a.coreState.goal;k++)T.land(g,{n:1,doors:2,upper:a.weak},4,10);
 T.tick(g,.12);assert.equal(a.coreState.phase,'open');
 const resumed=restore(g),r=resumed.s.titan.run;
 assert.equal(r.coreState.phase,'open');T.resume(resumed);
 r.hp=1;T.land(resumed,{n:4,doors:2,upper:r.weak},2,60);T.tick(resumed,.12);
 assert.equal(r.phase,'pick');assert.equal(r.winnings.stars,1);
 assert.equal(r.bank,pricing.bank+Math.ceil(.25*pricing.bank));assert.equal(r.core,pricing.core+1);
 const paid=restore(resumed);assert.equal(T.markTotal(paid.s.titan),1);
 T.resume(paid);T.tick(paid,.12);assert.equal(paid.s.titan.bank,r.bank);
}
{
 const g=fresh(),s=g.s,v=s.mill;M.enter(s);v.lv.fill(15);v.stock.fill(500);s.quest.cleared=98;
 const target={set:1,slot:5,grade:4,level:19,mod:6};
 assert.equal(M.forge(g,target),0);
 assert(M.forge(g,{...target,mod:-1}));
 assert(M.track(g,'forge',target));assert.deepEqual(restore(g).s.mill.plan,v.plan);
 const id=M.forge(g,target),j=Q.item(s.quest,id);
 assert(id&&j.lock&&j.mod===6&&j.etch===2&&j.design===6);
 const bare={...j,etch:0,etchBase:0};
 assert.deepEqual(Q.salvage(j),Q.salvage(bare));
 assert.deepEqual(Q.salvage(Q.item(restore(g).s.quest,id)),Q.salvage(bare));
 assert(!v.plan);
 v.prints.fill(2);const stock=v.stock.slice();
 assert(!M.print(g,7));assert.deepEqual(v.stock,stock);
 s.cards.studies[7]=17;assert(M.print(g,7));assert(M.equipCard(g,7));
 assert(C.start(g,0)&&C.dispatch(g,0));
 const a=s.cards.run;assert(a.deck.includes(263));
 a.parts=9;a.hand[0]=263;assert(C.readyGilt(a,263));assert(C.use(g,0));
 assert.equal(a.parts,5);assert(!C.readyGilt(a,263));assert(!C.readyGilt(restore(g).s.cards.run,263));
 assert.equal(restore(g).s.mill.prints[7],3);
}
console.log('Titan cores, custom industrial parts, card gilding and their receipts passed.');
{
 const g=fresh(),v=g.s.supply;
 v.sent.fill(100);v.auto=0;v.extra=3;v.route=10;
 assert.equal(S.seals(v),60);assert.equal(S.unlocked(v),12);
 assert(S.start(v));assert.equal(v.trip.loads,4);assert.deepEqual(v.trip.used,[4,4,4]);
 assert.equal(v.trip.duration,132);assert.deepEqual(v.stock,[0,0,0]);
 const h=restore(g),w=h.s.supply;
 assert.deepEqual(w.trip,v.trip);assert.equal(w.extra,3);
 const price=S.quote(w,10,w.trip.used,h.s.quest.cleared);
 S.tick(h,w.trip.duration,true);
 assert.equal(w.sent[10],101);assert.equal(w.ticket,84);assert.deepEqual(w.history[0].box,price);
 assert.equal(w.history[0].loads,4);assert.equal(w.trip,null);
 w.sent[9]=99;w.sent[3]=17;w.auto=3;w.stock=[4,4,4];
 assert.equal(S.dispatch(w),9);S.tick(h,.2);assert.equal(w.trip.k,9);assert.equal(w.trip.loads,3);
 const expected=S.quote(w,9,w.trip.used,h.s.quest.cleared);w.route=3;w.pinned=true;
 const p=restore(h),z=p.s.supply;S.tick(p,z.trip.left,true);
 assert.equal(z.sent[9],100);assert.equal(z.history[0].seal,5);
 assert.equal(z.history[0].box.ticket,71);assert.deepEqual(z.history[0].box,expected);
 assert.equal(z.trip.k,3);assert.equal(z.pinned,false);
}
console.log('Train loads, shipment previews, route overrides, stamps and active trip restoration passed.');
{
 const g=fresh(),s=g.s,v=s.talents;
 assert(!L.setMaster(g,2,1));assert(!L.record(s,1));
 v.best.fill(16);s.industry.over=[4,8,16,28,0];g.refresh();
 assert(L.layout(g,0));assert(L.record(s,1));v.auto=true;
 assert(L.layout(g,2));s.industry.over[4]=44;assert(L.setMaster(g,4,1));
 s.cleared=6;s.draft.medals=[3,3,3];
 const h=restore(g),w=h.s.talents;
 assert.equal(h.restart(1,4),true);assert.deepEqual(w.master,[1,1,1,1,1]);
 assert.deepEqual(h.overRank,[1,2,3,4,5]);assert(w.auto);
 w.launches=6;const b={n:7,star:true,extra:1};
 L.pack(h,b);assert(b.gold);assert.equal(b.n,28);
 L.hit(h,b,1);assert.equal(b.extra,1);L.hit(h,b,1);assert(b.extra>1.7);
 assert.equal(L.pay(h,b,4),1.5);assert.equal(L.pay(h,b,1),1);
 assert(L.setMaster(h,4,2));assert.equal(L.pay(h,b,1),2.6);
 h.s.industry.over.fill(0);const t=restore(h).s.talents;
 assert(!t.master.some(Boolean));assert(!t.saved[1].master.some(Boolean));
}
for(let line=0;line<3;line++){
 const g=fresh(),s=g.s;s.cleared=6;s.draft.medals=[3,7,11];
 assert(g.restart(line,[4,8,12][line]));
 const target=line===2?3:5;
 for(let i=0;i<target-1;i++)D.gate(g,{gold:true},line===2?i:0);
 const h=restore(g),d=h.s.draft,b={gold:true};
 assert.equal(d.chain,s.draft.chain);assert.equal(d.charge,(target-1)*5);
 D.gate(h,b,line===2?2:0);assert.equal(d.chain,0);assert.equal(b.goldRoute,4);
 assert.equal(d.charge,target*5+(line+1)*10);
}
console.log('Advanced talents, automatic line selection and all three gold chain bonuses passed.');
{
 const g=fresh(),v=g.s.quest;v.cleared=9;
 assert(!Q.option(g,'secondary',2));assert(Q.option(g,'focus',0));assert(Q.option(g,'secondary',4));
 assert(!Q.option(g,'secondary',0));assert(Q.saveSquad(g,1));assert(Q.option(g,'focus',-1));
 assert.equal(v.secondary,-1);const h=restore(g),w=h.s.quest;
 assert(Q.loadSquad(h,1));assert.equal(Q.preference(w),'赤焰＋雷鸣');
 assert(Q.start(h,9));assert(Q.mix(w.run,0,4));assert(Q.mix(restore(h).s.quest.run,0,4));
 const a=w.run,c=a.heroes[1],e=a.foes[0];
 c.energy=100;c.crit=1;e.hp=e.maxHp=1e7;e.burn=0;e.fireproof=false;
 assert(Q.skill(h,1));assert.equal(e.burn,4);
}
for(const d of Q.duos){
 const g=fresh(),v=g.s.quest;
 assert(Q.option(g,'focus',d.i)&&Q.option(g,'secondary',d.j));
 for(const k of v.team)v.cats[k].level=60;
 assert(Q.start(g,0));v.smart=true;v.speed=3;
 for(let t=0;t<720&&v.run.phase!=='win';t++)Q.tick(g,.25);
 const a=v.run;assert.equal(a.phase,'win',d.name);assert(Q.mix(a,d.i,d.j),d.name);
 assert(Q.mix(restore(g).s.quest.run,d.i,d.j));
}
console.log('All 15 blessing combinations, saved preferences and expedition auto picks passed.');
{
 const g=fresh(),v=g.s.cards;
 v.styles[7]=2;v.plates=[7];assert(C.start(g,0));assert(C.dispatch(g,1));
 const a=v.run;a.points=a.quota;C.tick(g,.1);const state=JSON.stringify(a);
 const swap=C.alternate(a);assert.deepEqual(C.alternate(a),swap);assert.equal(JSON.stringify(a),state);
 assert(swap.every(n=>!a.picks.map(C.key).includes(C.key(n)))&&C.up(swap[0]));
 assert.equal(C.card(swap[1]).fam,7);
 const h=restore(g),b=h.s.cards.run;assert.deepEqual(C.alternate(b),swap);
 const stamps=b.money;b.money=0;C.pause(h,false);assert(!C.exchange(h));b.money=stamps;
 assert(C.exchange(h));assert.equal(b.money,stamps-8);assert.equal(b.seed,a.seed);
 assert.deepEqual(b.picks,swap);assert(!C.exchange(h));assert(!C.alternate(restore(h).s.cards.run));
 const size=a.deck.length;a.picks=[0,124,61];
 assert(!C.choice(g,1,true));assert(!C.choice(g,2,true));assert.equal(a.deck.length,size);
 assert(C.choice(g,0,true));assert.equal(a.deck[0],100);assert.equal(a.deck.length,size);
 assert.equal(restore(g).s.cards.run.deck[0],100);
 assert(!C.choice(g,0,true));assert.equal(a.floor,1);
}
console.log('Alternate hands, deterministic previews, stamp costs, combined cards and saves passed.');
{
 const g=fresh(),s=g.s;
 s.industry.over=[8,8,4,4,8];s.talents.master=[0,0,2,1,1];s.talents.launches=10;
 g.refresh();assert(C.start(g,0)&&C.dispatch(g,0));const a=s.cards.run;
 a.time[5]=5;g.balls.length=0;g.fire();
 assert.equal(g.balls.length,3);assert.equal(s.talents.launches,11);
 assert(g.balls.every(b=>b.gold&&b.star&&b.prism&&b.dispatch));
 s.talents.master[2]=1;s.talents.launches=8;s.toys.left=5;s.toys.skill=1;
 g.balls.length=0;g.fire();assert.equal(g.balls.length,3);
 assert(g.balls.every(b=>b.gold&&b.n===4*g.baseCount));
 s.toys.skill=0;g.balls.length=0;g.fire();assert.equal(g.balls.length,3);
}
console.log('Multi-lane deliveries share overclock and toy effects without extra launches.');
