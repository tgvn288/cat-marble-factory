// Local arcade. Matches are independent of production upgrades. The factory
// keeps earning in the background while an arcade round is in progress.
const FactoryArcade=(()=>{
'use strict';
const {clamp}=FactoryGame;
const games=[
 {title:'鱼干夜市',sym:'basket',color:'#ffb661',duration:35,goals:[260,490,730],how:['移动鼠标或按 A / D 控制竹篮。','鱼干 +10，金鱼干 +30，礼物 +50。','接到小幽灵会扣 25 分并中断连击。','连续接到鱼干，最高享受双倍分数。'],hint:'左右接住鱼干，避开紫色幽灵。'},
 {title:'霓虹节拍',sym:'bell',color:'#ff94b7',duration:32,goals:[390,660,900],how:['用 D、F、J、K 或鼠标点击音轨。','音符落到下方判定线时按键。','完美 +20，命中 +10，空按扣 3 分。','每 5 连击都会提高命中的分数。'],hint:'音符落到白线时敲击 D / F / J / K。'},
 {title:'猫咪翻翻乐',sym:'book',color:'#ffcc86',duration:48,goals:[5,8,12],how:['点击两张卡片，找出相同的图案。','开局会亮牌 2 秒，可先记住几组。','每翻出一对得 1 分，全部配对换盘。','第二盘会沿用剩余时间。'],hint:'记住相同的图案，点击两张翻牌配对。'},
 {title:'汽水连消',sym:'burst',color:'#6ee9f9',duration:40,goals:[680,1320,2150],how:['点击两颗以上相邻的同色泡泡。','只有上下左右相连的泡泡能消除。','一次消得越多，分数越高。','连消 7 颗以上可炸掉周围的泡泡。'],hint:'点击同色连块，试着把小块拼到一起。'}
];
const skins=[
 ['初晴','初始外观'],['糖果条','入袋 1000 颗弹珠'],['桃花冻','首次触发金珠雨'],['青柚','解锁薄荷温室'],
 ['弯月','抵达月面基地'],['小曲奇','收取 5 个礼物'],['许愿星','完成第一次扩建'],['恋心','累计获得 60 条鱼干'],
 ['冰晶','夜市获得两星'],['虎斑','夜市获得三星'],['紫罗兰','节拍获得两星'],['棉花糖','节拍获得三星'],
 ['浪花','翻牌获得两星'],['四叶草','翻牌获得三星'],['萤火','连消获得两星'],['彩虹糖','连消获得三星'],
 ['糖圆子','食堂获得第一颗星'],['紫晶','挖通糖晶矿洞第 5 层'],['海风','抵达海班'],['车票','修复猫爪站车头'],
 ['小夜灯','抵达夜班'],['星砂','得到第一粒星砂'],['发条','合成 4 级玩具'],['晶簇','挖通糖晶矿洞第 30 层'],
 ['橘子冰','食堂累计获得 12 颗星'],['灯塔','抵达海班最后一站'],['夜之冠','抵达夜班最后一站'],['闪电','跑完一趟倍率飞车'],
 ['飞雪','倍率飞车 · 散步达标'],['电光','倍率飞车 · 飞驰达标'],['软心','猫咪好感合计达到 10 心'],['末班车','倍率飞车 · 极限达标']
];
function medals(k,value){return games[k].goals.filter(goal=>value>=goal).length}
function owns(s,n){
 if(n<8)return [true,s.stats.balls>=1000,s.stats.showers>=1,s.seen>=1,s.seen>=4,s.stats.visitors>=5,s.cycle>0,s.fishEarned>=60][n];
 if(n>=16){
   switch(n){
     case 16:return s.diner.best.some(i=>i>0);
     case 17:return s.mine.depth>5;
     case 18:return s.seaSeen>=0;
     case 19:return s.rail.chapter>=5;
     case 20:return s.nightSeen>=0;
     case 21:return s.sky.total>0;
     case 22:return s.toys.best>=4;
     case 23:return s.mine.depth>30;
     case 24:return s.diner.best.reduce((a,b)=>a+b,0)>=12;
     case 25:return s.seaSeen===5;
     case 26:return s.nightSeen===5;
     case 27:return s.rush.runs>0;
     case 28:case 29:case 31:{const i=n===31?2:n-28;return s.rush.best[i]>=FactoryRush.caps[i]}
     case 30:return FactoryTeam.hearts(s.team)>=10;
     default:return false;
   }
 }
 const k=Math.floor((n-8)/2);return k>=0&&k<4&&medals(k,s.records[k])>=2+n%2;
}
const skinId=(s)=>owns(s,s.skin)?s.skin:0;
const beats=[0,1,3,2,1,0,2,1,3,2,3,0,2,1,2,3,1,3,2,0,1,2,0,3,2,1,0,1,2,3,1,2];
const pattern=['fish','coin','heart','leaf','ghost','sun','snow','cookie','crown','balloon','cup','bell','gold','star','basket','power'];
const bubbles=[1,3,4,6,7];
const randomInt=(a,b)=>a+Math.floor(Math.random()*(b+1-a));
function shuffle(items){
 for(let i=items.length-1;i>0;i--){const j=randomInt(0,i);[items[i],items[j]]=[items[j],items[i]]}
 return items;
}
const basketY=294;
const laneX=84,laneW=75,barY=260;
const cardX=76,cardY=52,cardW=79,cardH=64;
const gridX=84,gridY=56,cell=30,rows=9,cols=10;
class Round{
 constructor(k,signal){
   this.k=k;this.def=games[k];this.signal=signal||(()=>{});
   this.t=0;this.time=this.def.duration;this.score=0;this.combo=0;this.maxCombo=0;this.over=false;
   this.focus=-1;this.best=0;this.pops=[];this.label='';this.labelLife=0;
   this.startTime=k===2?2:1.5;this.toStart=this.startTime;
   this.left=false;this.right=false;
   if(k===0){this.x=234;this.goalX=234;this.items=[];this.next=0;this.bump=0;this.shake=0;this.spawned=0}
   if(k===1){
     this.notes=[];this.lights=[0,0,0,0];this.hits=0;this.misses=0;
     for(let n=0;n<55;n++)this.notes.push({lane:beats[n%32],when:1.5+n*.545,done:false,aired:false});
   }
   if(k===2){this.level=0;this.board();this.clearClock=0}
   if(k===3){
     this.n=0;this.grid=Array.from({length:cols*rows},()=>randomInt(0,4));this.ensureGroup();this.puff=[];this.cool=0;
   }
 }
 get rank(){return medals(this.k,this.score)}
 pop(text,x,y,color='#ffffb8'){
   this.pops.push({text,x,y,color,life:.68});if(this.pops.length>16)this.pops.shift();
 }
 award(number,x,y,streak=true){
   const prev=this.rank;
   this.score=Math.max(0,this.score+number);
   if(number>0&&streak){this.combo++;this.maxCombo=Math.max(this.combo,this.maxCombo)}
   if(number<0)this.combo=0;
   if(this.rank>prev)this.signal('medal',this.rank);
   else this.signal(number>0?'hit':'miss',Math.min(this.combo,12));
   this.pop(number>0?'+'+number:String(number),x,y,number>0?'#fff983':'#ff8a95');
 }
 board(){
   const a=shuffle(pattern.slice()).slice(0,8);
   this.cards=shuffle([...a,...a]).map((icon)=>({icon,hit:false,open:false,flip:0}));
   this.pick=-1;this.second=-1;this.wait=0;
 }
 group(id){
   if(id<0||id>=rows*cols)return [];
   const a=this.grid,ref=a[id],out=[id],seen=new Set(out);
   if(ref<0)return [];
   for(let i=0;i<out.length;i++){
     const j=out[i],x=j%cols;
     for(let k of [j-cols,j+cols,x?j-1:-1,x+1<cols?j+1:-1]){
       if(a[k]===ref&&!seen.has(k)){out.push(k);seen.add(k)}
     }
   }
   return out;
 }
 ensureGroup(){
   for(let i=0;i<this.grid.length;i++)if(this.group(i).length>1)return;
   shuffle(this.grid);
   this.grid[1]=this.grid[0];
 }
 aim(x,y){
   if(this.k===0){this.goalX=clamp(x,35,433);return}
   if(this.k===1){this.focus=x>=laneX&&x<laneX+4*laneW?Math.floor((x-laneX)/laneW):-1;return}
   const ox=this.k===2?cardX:gridX,oy=this.k===2?cardY:gridY,w=this.k===2?cardW:cell,h=this.k===2?cardH:cell;
   const n=this.k===2?4:cols,m=this.k===2?4:rows;
   let i=Math.floor((x-ox)/w),j=Math.floor((y-oy)/h);
   this.focus=(i>=0&&j>=0&&i<n&&j<m)?j*n+i:-1;
 }
 tap(id=this.focus){
   if(this.over||this.toStart>0||id<0)return;
   if(this.k===1){
     if(id>=4)return;
     this.lights[id]=.22;
     const target=this.notes.find(n=>!n.done&&n.lane===id&&Math.abs(n.when-this.t)<.219);
     if(!target){this.award(-3,laneX+id*laneW+laneW/2,barY);this.label='MISS';this.labelLife=.35;return}
     const perfect=Math.abs(target.when-this.t)<=.105;
     target.done=true;this.hits++;
     this.label=perfect?'PERFECT':'GOOD';this.labelLife=.4;
     this.award((perfect?20:10)+Math.min(10,Math.floor(this.combo/5)*2),laneX+id*laneW+laneW/2,barY);
   }else if(this.k===2){
     if(this.wait||this.clearClock)return;
     const c=this.cards[id];
     if(!c||c.hit||c.open)return;
     c.open=true;c.flip=.14;
     if(this.pick<0){this.pick=id;this.signal('flip');return}
     this.second=id;const a=this.cards[this.pick];
     if(c.icon===a.icon){
       c.hit=a.hit=true;this.pick=-1;this.second=-1;
       this.award(1,cardX+(id%4+.5)*cardW,cardY+(Math.floor(id/4)+.5)*cardH);
       if(this.cards.every(u=>u.hit))this.clearClock=.55;
     }else{this.wait=.55;this.combo=0;this.signal('flip')}
   }else if(this.k===3){
     if(this.cool>0)return;
     const set=this.group(id);
     if(set.length<2){this.pop('×',gridX+id%cols*cell+15,gridY+Math.floor(id/cols)*cell+15,'#ff9393');return}
     this.cool=.085;
     const count=set.length;
     if(count>=7){
       const extra=new Set(set);
       for(let i of set){
         if(i%cols)extra.add(i-1);if(i%cols!==cols-1)extra.add(i+1);
         if(i>=cols)extra.add(i-cols);if(i<cols*(rows-1))extra.add(i+cols);
       }
       set.length=0;set.push(...extra);this.label='BOOM!';this.labelLife=.65;
     }
     for(let v of set){
       this.puff.push({x:gridX+v%cols*cell+15,y:gridY+Math.floor(v/cols)*cell+15,n:this.grid[v],age:0});
       this.grid[v]=-1;
     }
     this.award(3*count*count+2*set.length,gridX+id%cols*cell+15,gridY+Math.floor(id/cols)*cell+13);
     for(let x=0;x<cols;x++){
       const keep=[];
       for(let y=rows-1;y>=0;y--){
         const value=this.grid[y*cols+x];if(value>=0)keep.push(value);
       }
       for(let j=0;j<rows;j++)this.grid[(rows-1-j)*cols+x]=keep[j]??randomInt(0,4);
     }
     this.ensureGroup();
   }
 }
 falling(dt){
   if(this.left!==this.right)this.goalX=clamp(this.x+(this.left?-1:1)*475*dt,35,433);
   this.x+=clamp(this.goalX-this.x,-860*dt,860*dt);
   this.next-=dt;this.shake=Math.max(0,this.shake-dt);this.bump=Math.max(0,this.bump-dt);
   if(this.next<=0&&this.time>1.28){
     const q=Math.random();
     const type=this.spawned<2?'fish':q<.18?'ghost':q<.28?'gift':q<.47?'gold':'fish';
     this.spawned++;
     this.items.push({type,x:randomInt(24,444),y:36,dx:randomInt(-31,31),dy:randomInt(72,111)+this.t*1.4});
     this.next=.54-this.t*.005+(Math.random()*.11);
   }
   for(let i=this.items.length-1;i>=0;i--){
     const item=this.items[i];item.dy+=75*dt;item.x+=item.dx*dt;item.y+=item.dy*dt;
     if(item.x<18||item.x>450){item.x=clamp(item.x,18,450);item.dx*=-1}
     if(item.y>basketY-8&&item.y<basketY+9&&Math.abs(item.x-this.x)<40){
       const value={ghost:-25,gift:50,gold:30,fish:10}[item.type];
       const gain=value<0?value:Math.round(value*(1+Math.min(1,this.combo*.1)));
       this.award(gain,item.x,item.y);
       if(value<0)this.shake=.28;else this.bump=.17;
       this.items.splice(i,1);
     }else if(item.y>334){
       if(item.type!=='ghost')this.combo=0;
       this.items.splice(i,1);
     }
   }
 }
 rhythm(dt){
   for(let i=0;i<4;i++)this.lights[i]=Math.max(0,this.lights[i]-dt);
   for(let n of this.notes){
     if(n.done)continue;
     if(!n.aired&&this.t>=n.when-.48){n.aired=true;this.signal('pulse',n.lane)}
     if(this.t>n.when+.22){
       this.combo=0;n.done=true;this.misses++;this.label='MISS';this.labelLife=.34;
     }
   }
 }
 cardsTick(dt){
   for(const a of this.cards)a.flip=Math.max(0,a.flip-dt);
   if(this.wait>0&&(this.wait-=dt)<=0){
     for(const k of [this.pick,this.second]){this.cards[k].open=false;this.cards[k].flip=.15}
     this.pick=this.second=-1;this.wait=0;
   }
   if(this.clearClock>0&&(this.clearClock-=dt)<=0){this.level++;this.clearClock=0;this.board();this.toStart=1}
 }
 tick(dt){
   if(this.over)return;
   if(this.toStart>0){this.toStart=Math.max(0,this.toStart-dt);return}
   this.t+=dt;this.time=Math.max(0,this.def.duration-this.t);
   this.labelLife=Math.max(0,this.labelLife-dt);
   for(let a of this.pops){a.life-=dt;a.y-=dt*36}
   this.pops=this.pops.filter(a=>a.life>0);
   if(this.k===0)this.falling(dt);
   if(this.k===1)this.rhythm(dt);
   if(this.k===2)this.cardsTick(dt);
   if(this.k===3){
     this.cool=Math.max(0,this.cool-dt);
     for(const a of this.puff)a.age+=dt;
     this.puff=this.puff.filter(a=>a.age<.32);
   }
   if(this.time<=0)this.over=true;
 }
 settle(game){
   if(!this.over||this.result)return this.result;
   const s=game.s,k=this.k,old=s.records[k],prev=medals(k,old);
   const first=Math.max(0,this.rank-prev);
   const fish=this.rank+first*2;
   const amount=Math.round(game.passiveRate()*[0,4,9,16][this.rank]);
   if(fish)game.addFish(fish);if(amount)game.earn(amount);
   s.records[k]=Math.max(s.records[k],this.score);s.stats.rounds++;
   this.result={old,fish,amount,first,skin:this.rank>=2&&first?8+k*2+this.rank-2:-1};
   return this.result;
 }
}
return {Round,games,owns,medals,skins,skinId,basketY,laneX,laneW,barY,cardX,cardY,cardW,cardH,gridX,gridY,cell,rows,cols,bubbles};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryArcade;
