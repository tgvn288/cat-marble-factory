/* Sugar crystal mine. The map is regenerated from the floor number, with
   a compact HP array for partial clears. An open cabinet is never reset by
   travel, a shift change, or a save. Only crystals in flight are transient. */
const FactoryMine=(()=>{
'use strict';
const colors=['#ffb75d','#78ffc7','#8ae9ff','#f59dff','#ff8957','#ffe76c'];
const regions=['焦糖矿道','翡翠糖林','冰糖裂谷','紫晶深窟','熔糖地心','星核秘境'];
const guards=['琥珀团','双叶芽','雪原鸮','暮光蝠','熔岩牛','星砂王'];
const ores=['糖石','晶簇','补给箱','爆裂糖','铁糖块','分裂晶','星屑矿'];
const machine=[
 {name:'晶钻硬度',icon:'drill',max:160,cost:24,growth:1.23,unit:'伤害'},
 {name:'连射齿轮',icon:'speed',max:16,cost:50,growth:1.55,unit:'次/秒'},
 {name:'扇形分珠',icon:'burst',max:5,cost:155,growth:4.5,unit:'颗'},
 {name:'穿透层数',icon:'shard',max:5,cost:265,growth:4.1,unit:'层'},
 {name:'晶石分拣',icon:'gem',max:30,cost:95,growth:1.66,unit:'%'},
];
const clamp=(v,a,b)=>Math.min(Math.max(a,v),b);
const world=z=>Math.floor((z-1)/5)%6,round=z=>Math.floor((z-1)/30);
const big=z=>z%5===0;
const defaults=()=>({depth:1,crystal:0,mined:0,broken:0,foes:0,blast:0,levels:[0,0,0,0,0],hp:[],aim:270,
  opened:false,auto:false,hold:0,luck:0,fossils:[0,0,0,0,0,0],used:0,charge:75,paid:0});
function load(src){
 const v=defaults();if(!src)return v;
 const n=(x,h=1e70,t=0)=>Number.isFinite(x)?clamp(x,0,h):t;
 for(let k of ['mined','broken','crystal','foes','blast','used','paid'])v[k]=Math.floor(n(src[k]));
 v.opened=!!src.opened;v.depth=clamp(Math.floor(n(src.depth,100000,1)),1,100000);
 v.auto=src.auto===true&&v.foes>=1;
 v.levels=machine.map((k,i)=>Math.floor(n(src.levels?.[i],k.max)));
 v.hp=Array.isArray(src.hp)?src.hp.slice(0,63).map(x=>n(x)):[];v.aim=clamp(n(src.aim,480,270),60,480);
 v.charge=n(src.charge,100);v.fossils=v.fossils.map((f,i)=>Math.floor(n(src.fossils?.[i],99999)));
 return v;
}
function value(i,lv){
 return [Math.round(2*1.155**lv+lv*1.2),Math.round(10*(3.4+.45*lv))/10,1+lv,lv,100+lv*25][i];
}
const cost=(v,i)=>Math.ceil(machine[i].cost*machine[i].growth**v.levels[i]);
function refresh(g){
 const v=g.s.mine;
 g.mineBoost=1+.025*Math.min(400,v.depth-1)+.10*v.foes;
 g.worth*=g.mineBoost;
}
function buy(g,i){
 const v=g.s.mine;
 if(!machine[i]||v.levels[i]>=machine[i].max||v.crystal<cost(v,i))return false;
 v.crystal-=cost(v,i);v.levels[i]++;
 g.send('miningUpgrade',{i});return true;
}
function generate(depth){
 const result=[],boss=big(depth),area=world(depth);
 let seed=depth*80971+50621;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const hpBase=Math.ceil(2+.68*depth**1.18*(1+Math.min(round(depth),20)*.35));
 const mask=(depth-1)%10;
 for(let y=0;y<7;y++)for(let x=0;x<9;x++){
   const X=45+x*50,Y=164+31*y;
   if(boss&&x>=3&&x<=5&&y>=2&&y<=3){
     if(x===3&&y===2)result.push({x:X,y:Y,w:150,h:61,kind:7,max:Math.round(hpBase*14),row:y,col:x});
     continue;
   }
   const a=rnd(),left=Math.abs(x-4),d=Math.abs(y-3);
   const empty=[
    y>=4||(y===0&&left>2),y===0&&left>1||left+d>5||y===6,
    left===2&&d<3||y===0&&left<2,y%2===0&&left%2===1,
    d+left>5, y===0&&left!==2||left===0&&d===1,
    (y+x)%3===0&&left!==3, d===0&&left>1||d===2&&left===2,
    left===d&&d>0,left===1&&d===2
   ][mask];
   if(empty&&!(boss&&left>=2&&y===3))continue;
   let kind=a<.075?2:a<.18?3:a<.26?5:a<.31?6:a<.49?1:a<.54+.02*area?4:0;
   if(y===0&&x===4)kind=[3,5,1,3,6][mask%5];
   if(x===4&&y===2&&depth===1)kind=2;
   if(y===3&&left===3)kind=3;
   if(depth<3&&kind===4)kind=0;
   const hp=Math.max(1,Math.round(hpBase*[1,1.4,1.2,.64,3.4,.88,1.12][kind]*(.7+rnd()*.52)));
   result.push({x:X,y:Y,w:50,h:30,kind,max:hp,row:y,col:x});
 }
 return result;
}
function prepare(g){
 const v=g.s.mine,tiles=generate(v.depth);
 const fresh=v.hp.length!==tiles.length;
 const m=g.shaft={tiles,shots:[],delay:0,target:v.aim,alive:0,cleared:0,bursts:[],labels:[],timer:0,
    pick:0,age:0,spread:0,held:false,combo:0,chain:0,comboT:0,quake:0,guard:null,impact:0,wave:0,anchor:null};
 v.hp=tiles.map((b,i)=>{
   b.index=i;b.flash=0;b.hp=fresh?b.max:clamp(v.hp[i],0,b.max);
   if(b.hp>0)m.alive++;
   if(b.kind===7)m.guard=b;
   return b.hp;
 });
 if(!m.alive){v.hp=[];return prepare(g)}
}
function gain(g,n){
 const v=g.s.mine;
 n=Math.floor(n*value(4,v.levels[4])*.01);
 v.crystal+=n;v.mined+=n;return n;
}
function particles(g,x,y,k,count=5){
 const m=g.shaft;
 if(!g.s.prefs.motion||m.bursts.length>144)return;
 for(let i=0;i<count;i++){
   const dir=Math.random()*Math.PI*2,v=16+Math.random()*101;
   m.bursts.push({x,y,dx:Math.cos(dir)*v,dy:-47+Math.sin(dir)*v,life:.28+Math.random()*.4,k});
 }
}
function pop(g,x,y,word,col){
 const m=g.shaft;if(!g.s.prefs.motion)return;
 m.labels.push({x:clamp(x,75,465),y,text:word,col,life:.74});
 if(m.labels.length>13)m.labels.shift();
}
function attack(g,b,power,chain=false){
 if(!b||b.hp<=0)return;
 const m=g.shaft,v=g.s.mine,x=b.x+b.w/2,y=b.y+b.h/2,id=b.kind;
 b.hp=Math.max(0,b.hp-power);v.hp[b.index]=b.hp;
 if(!b.flash)g.send('chip',{id});
 b.flash=.13;
 if(b.hp>0){particles(g,x,y,id,2);return}
 m.alive--;m.comboT=1.4;m.combo++;v.broken++;
 const reward=[2,6,4,2,5,3,10,80][id]*(1+Math.floor(v.depth/3)+round(v.depth)*6);
 const crystals=gain(g,reward);
 v.charge=Math.min(100,v.charge+(id===6?13:id===7?32:2.5));
 if(id===2){
   const fish=1+Math.floor(world(v.depth)/3)+(g.s.cat===16?1:0);
   g.addFish(fish);pop(g,x,y,'鱼干 +'+fish,'#72e9ff');
 }else if(id===7){
   v.foes++;v.fossils[world(v.depth)]++;
   g.addFish(4+world(v.depth));m.quake=.34;particles(g,x,y,6,35);
   pop(g,x,y-15,'+'+crystals,'#ffed63');g.send('guard',{id:world(v.depth)});
 }else pop(g,x,y,'+'+crystals,id===6?'#fff598':'#ffb2ff');
 particles(g,x,y,id,7);
 if(id===3){
   v.blast++;m.quake=.15;
   g.send('blast',{});
   for(const r of m.tiles)if(r.hp>0&&x>r.x-54&&x<r.x+r.w+54&&y>r.y-36&&y<r.y+r.h+36)
     attack(g,r,Math.max(Math.ceil(b.max*1.6),Math.round(power*.7)),true);
 }else if(id===5){
   for(let j=-2;j<=2;j++)spawn(g,x,y,3.1+j*.45,Math.ceil(value(0,v.levels[0])*.87),1,true);
 }
 if(!m.alive&&m.delay<=0){
   const award=gain(g,14+v.depth*4);
   m.cleared=award;m.delay=1.1;m.shots.length=0;m.winning=true;
   g.send('floor',{depth:v.depth,award});
   v.hp=[];v.depth++;g.refresh();
 }
}
function spawn(g,x,y,dir,power,pierce,child=false){
 const m=g.shaft;
 if(m.shots.length>=160)return;
 const f=324;
 m.shots.push({x,y,dx:Math.sin(dir)*f,dy:-Math.cos(dir)*f,life:2.8,bounces:0,power,pierce,skip:null,child});
}
function volley(g){
 const v=g.s.mine,m=g.shaft;
 const n=value(2,v.levels[2]),damage=Math.round(value(0,v.levels[0])*(g.s.cat===16?1.6:1)*(g.friendDrill||1));
 for(let i=0;i<n;i++){
   const dir=Math.PI+(i-(n-1)*.5)*.16+Math.sin(m.age*4)*.027;
   spawn(g,v.aim+(i-(n-1)*.5)*4,116,dir,damage,v.levels[3]);
 }
 g.send('dig',{});
}
function strike(g){
 const v=g.s.mine,m=g.shaft;
 if(!m||m.delay>0||v.charge<100)return false;
 v.charge=0;v.used++;m.quake=.22;m.wave=.45;m.anchor=v.aim;
 const targets=m.tiles.filter(b=>b.hp>0&&v.aim>b.x-52&&v.aim<b.x+b.w+52);
 if(!targets.length){
   let closest=m.tiles.filter(b=>b.hp>0).sort((a,b)=>Math.abs(a.x+a.w/2-v.aim)-Math.abs(b.x+b.w/2-v.aim))[0];
   if(closest){m.anchor=closest.x+closest.w/2;targets.push(closest)}
 }
 for(let b of targets)attack(g,b,Math.max(Math.round(value(0,v.levels[0])*7),Math.ceil(b.max*(b.kind===7?.25:.76))));
 g.send('blast',{});return true;
}
function ballStep(g,b,dt){
 const m=g.shaft;
 b.life-=dt;
 const px=b.x,py=b.y;
 b.dy=clamp(b.dy+164*dt,-400,422);b.x+=b.dx*dt;b.y+=b.dy*dt;
 if(b.x<48||b.x>492){b.x=clamp(b.x,48,492);b.dx=-b.dx;b.bounces++}
 if(b.y<107){b.y=107;b.dy=Math.abs(b.dy);b.dx+=b.x<270?41:-41;b.bounces++}
 if(b.y>401||b.life<=0||b.bounces>10)return true;
 if(b.skip&&(b.x<b.skip.x-5||b.x>b.skip.x+b.skip.w+5||b.y<b.skip.y-5||b.y>b.skip.y+b.skip.h+5))b.skip=null;
 for(const r of m.tiles){
   if(!r.hp||r===b.skip||b.x<r.x-4||b.x>r.x+r.w+4||b.y<r.y-4||b.y>r.y+r.h+4)continue;
   attack(g,r,b.power);
   if(!m.alive)return true;
   b.skip=r;
   if(b.pierce>0){b.pierce--;return false}
   b.bounces++;
   if(px<=r.x-4||px>=r.x+r.w+4){b.dx=-b.dx;b.x=px}
   else{
     b.dy=-b.dy*.93;b.y=py;
     b.dx=clamp(b.dx+((b.x-r.x)/r.w-.5)*167+(b.x<270?23:-23),-298,298);
   }
   if(b.bounces>3&&b.pierce<=0)return true;
   break;
 }
 return false;
}
function tick(g,dt,held,dir){
 const v=g.s.mine,m=g.shaft;
 m.age+=dt;m.held=held;
 for(let i=m.bursts.length-1;i>=0;i--){
   const b=m.bursts[i];b.life-=dt;
   if(b.life<=0){m.bursts.splice(i,1);continue}
   b.x+=dt*b.dx;b.y+=dt*b.dy;b.dy+=dt*268;
 }
 for(let i=m.labels.length-1;i>=0;i--){
   const q=m.labels[i];q.y-=dt*38;q.life-=dt;if(q.life<=0)m.labels.splice(i,1);
 }
 for(const k of ['comboT','wave','quake'])m[k]=Math.max(0,m[k]-dt);
 if(!m.comboT)m.combo=0;
 if(m.delay>0){
   m.delay-=dt;
   if(m.delay<=0)prepare(g);
   return;
 }
 if(dir!==0)m.target=clamp(m.target+dir*dt*310,61,479);
 if(v.auto&&!held&&!dir){
   m.pick-=dt;
   if(!m.pick||m.pick<0){
     const a=m.tiles.filter(b=>b.hp>0);
     a.sort((b,c)=>b.y-c.y||Math.abs(v.aim-b.x-b.w/2)-Math.abs(v.aim-c.x-c.w/2));
     if(a[0])m.target=a[0].x+a[0].w/2;
     m.pick=.27;
   }
 }
 v.aim+=clamp(m.target-v.aim,-dt*706,dt*706);
 v.charge=Math.min(100,v.charge+dt*1.65);
 for(const b of m.tiles)if(b.flash)b.flash=Math.max(0,b.flash-dt);
 m.timer-=dt*value(1,v.levels[1])*(held?2:1);
 if(m.timer<=0){m.timer+=1;volley(g)}
 for(let i=m.shots.length-1;i>=0;i--){
   if(ballStep(g,m.shots[i],dt))m.shots.splice(i,1);
   if(!m.alive)break;
 }
}
return {defaults,load,refresh,prepare,buy,gain,value,cost,tick,strike,regions,guards,colors,ores,machine,world,round,big};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryMine;
