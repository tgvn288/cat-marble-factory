/* Catfish pier. A fixed-step one-button fishing game. The four shoals
   keep permanent size records. A missed cast never consumes resources. */
const FactoryPond=(()=>{
'use strict';
const lakes=[
 ['风铃溪','leaf','初次来到河畔','#95fca3'],
 ['落日港','beacon','图鉴集齐 3 种鱼','#ffbe6e'],
 ['灯莲池','balloon','图鉴集齐 7 种鱼','#ff9fc8'],
 ['极光湖','snow','图鉴集齐 11 种鱼','#9ff9ff']
];
const need=[0,3,7,11],lanes=['浅滩','河心','深水'];
const list=[
 ['豆芽小鳉',12,'尾巴上那一抹嫩绿，原来是春天。'],
 ['橘子鲫',30,'最喜欢闻橘子工头手里的鱼干。'],
 ['蓝莓鳟',48,'它把瀑布当作一架会唱歌的梯子。'],
 ['荷包金鱼',21,'游起来像一只鼓鼓囊囊的小钱包。'],
 ['锦缎鱼王',89,'水底所有好看的石头都由它保管。'],
 ['番茄小丑鱼',16,'总在晚霞最红的时候钻出珊瑚丛。'],
 ['汽水河豚',24,'圆鼓鼓的肚子里住着许多小气泡。'],
 ['落日旗鱼',105,'谁都追不上它，除了灯塔的光。'],
 ['珍珠鳐',57,'往海里撒珍珠的其实是它。'],
 ['橘帆鲸王',240,'背上的船帆软软的，适合小猫午睡。'],
 ['莲子鱼',14,'乍一看是颗莲子，眨眼就不见了。'],
 ['流苏斗鱼',22,'尾鳍是裁缝铺里买不到的好料子。'],
 ['紫藤鳗',63,'睡着了以后，悄悄把自己打个结。'],
 ['满月水母',29,'镇长曾经请它来点过一晚路灯。'],
 ['花灯鱼王',83,'它去过夜市，从此每晚都穿着花灯。'],
 ['糖霜银鱼',18,'鳞片晶莹剔透，摸上去却很温暖。'],
 ['蓝帽企鹅鱼',32,'帽子从来不摘，哪怕是在水里。'],
 ['薄冰鲟',84,'长长的胡子能听见冰面上的脚步。'],
 ['星光海兔',26,'小小的耳朵收得到很远的星光。'],
 ['极光鲸王',320,'它一翻身，整片天空都亮了起来。']
];
const methods=['抛到浅滩','抛到河心','抛到深水','对准金色涟漪','集齐本地前四种，再投向彩色涟漪'];
const prices=[18,65,210,550,1250];
const defaults=()=>({lake:0,rod:0,record:Array(20).fill(0),caught:Array(20).fill(0),casts:0,perfect:0,best:0});
const kinds=v=>v.caught.filter(n=>n>0).length;
const local=(v,j=v.lake)=>v.caught.slice(j*5,j*5+5).filter(n=>n>0).length;
const score=v=>v.caught.reduce((x,n)=>x+n,0);
const king=(v,j=v.lake)=>v.caught.slice(j*5,j*5+4).every(n=>n>0);
const yieldRate=v=>kinds(v)*.25;
const unlocked=(v,i)=>i>=0&&i<4&&kinds(v)>=need[i];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function load(src){
 const v=defaults();if(!src)return v;
 const n=(x,m=1e9)=>Number.isFinite(x)?clamp(Math.floor(x),0,m):0;
 v.rod=n(src.rod,5);v.casts=n(src.casts);v.perfect=n(src.perfect);v.best=n(src.best);
 for(let i=0;i<20;i++){
   v.caught[i]=n(src.caught?.[i]);if(v.caught[i])v.record[i]=n(src.record?.[i],list[i][1]*12);
 }
 if(unlocked(v,n(src.lake,3)))v.lake=n(src.lake,3);
 return v;
}
function prepare(g){
 g.pool={phase:'idle',lane:1,t:0,world:0,wait:0,combo:0};
}
function refresh(g){g.trader+=yieldRate(g.s.pond)/60}
function improve(g){
 const v=g.s.pond,c=prices[v.rod],t=g.s.village;
 if(c==null||t.wood<c||g.pool?.phase==='reel')return false;
 t.wood-=c;t.spent+=c;v.rod++;return true;
}
function change(g,n){
 if(!unlocked(g.s.pond,n)||!['idle','done','lost'].includes(g.pool.phase))return false;
 g.s.pond.lake=n;g.pool.phase='idle';g.pool.t=0;return true;
}
function aim(g,k){
 const a=g.pool;
 if(!a||!['idle','done','lost'].includes(a.phase))return;
 a.lane=clamp(k,0,2);
}
function ripple(g){
 const a=g.pool,v=g.s.pond;
 const z=(a.world/2.75)+v.lake*3,slot=Math.floor(z);
 const lane=[1,0,2,0,1,2,1,2,0][slot%9];
 const royal=king(v)&&(v.caught[v.lake*5+4]===0||slot%3===2);
 return {lane,royal,time:1-z+slot};
}
function kind(g){
 const a=g.pool,v=g.s.pond,r=ripple(g);
 // A ripple only overrides the lane once its ordinary fish is in the book.
 const rare=r.lane===a.lane&&v.caught[v.lake*5+a.lane]>0;
 return v.lake*5+(rare?r.royal?4:3:a.lane);
}
function cast(g){
 const a=g.pool,v=g.s.pond;
 if(!a||!['idle','lost','done'].includes(a.phase)||a.phase!=='idle'&&a.t<.46)return false;
 a.i=kind(g);a.rare=a.i%5;a.spin=g.random()*Math.PI*2;
 a.length=Math.floor(list[a.i][1]*(.66+.52*g.random())*10);
 a.phase='cast';a.t=0;a.wait=.96+g.random()*.65;v.casts++;
 a.pos=.5;a.fish=.5;a.half=.168+.014*v.rod-.011*a.rare;a.inZone=true;a.v=0;a.load=.2;a.miss=0;
 g.send('cast',{});return true;
}
function settle(g){
 const v=g.s.pond,a=g.pool,k=a.i,j=v.lake;
 const first=!v.caught[k],big=a.length>v.record[k],full=first&&local(v)===4;
 a.phase='done';a.t=0;a.combo++;v.best=Math.max(a.combo,v.best);
 v.caught[k]++;v.record[k]=Math.max(v.record[k],a.length);
 const perfect=a.miss<.42;if(perfect)v.perfect++;
 const fish=[1,1,2,3,5][a.rare]+j+(first?2:0)+(perfect?1:0)+Math.min(2,Math.floor(a.combo/4));
 const wood=(a.rare+1)*(j+2)+Math.floor(a.length/50);
 const stars=full?(kinds(v)===20?5:1):0;
 g.addFish(fish);
 const b=g.s.village;b.wood=Math.min(1e9,b.wood+wood);b.earned=Math.min(1e9,b.earned+wood);
 g.s.sky.stars+=stars;g.s.sky.total+=stars;
 a.reward={fish,wood,stars,perfect,big,first,full};
 if(first)g.refresh();
 g.send('reeled',a.reward);
}
function tick(g,dt,pressed){
 const a=g.pool,v=g.s.pond;if(!a)return;
 a.t+=dt;
 if(['idle','done','lost'].includes(a.phase)){a.world+=dt;return}
 if(a.phase==='cast'){
   if(a.t>=a.wait){a.phase='reel';a.t=0;g.send('hook',{})}
   return;
 }
 const t=a.t,r=a.rare;
 const w=(1.18+.24*r+.04*v.lake)*t;
 a.fish=.5+Math.min(1,t*1.2)*(.285*Math.sin(w+a.spin)+.094*Math.sin(2.05*w+2*a.spin));
 a.half=.168+.014*v.rod-.011*r;
 a.v=clamp(a.v+(pressed?3.18:-2.54)*dt,-.82,.82);
 a.pos=clamp(a.pos+a.v*dt,a.half,1-a.half);
 if(a.pos<=a.half||a.pos>=1-a.half)a.v*=.3;
 a.inZone=Math.abs(a.pos-a.fish)<=a.half;
 a.load+=dt*(a.inZone?.34-.024*r+.01*v.rod:-.112);
 if(!a.inZone)a.miss+=dt;
 if(a.load>=1)settle(g);
 else if(a.t>=11||a.load<=0){a.phase='lost';a.t=0;a.combo=0;g.send('splash',{})}
}
return {lakes,need,lanes,list,methods,prices,defaults,load,kinds,king,local,score,yieldRate,unlocked,prepare,refresh,improve,change,aim,ripple,kind,cast,tick};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryPond;
