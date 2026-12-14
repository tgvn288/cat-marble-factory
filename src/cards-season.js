/* 猫爪快递 · 邮局悬赏
   Mastery and the next plan belong to cards.season. A run has its own
   snapshot in cards.run.contract. No calendar, network, or extra RNG. */
const FactoryCardSeason=(()=>{
'use strict';
const ranks=['铜','银','金','星'];
const rules={
 rush:[4,6,8,10],light:[20,32,44,50],dark:[15,28,42,55],fragile:[5,3,2,1],
 battery:[1,2,3,4],ink:[25,50,80,110],narrow:[12,22,32,40],colors:[1,2,3,4],
 fog:[2,3,4,5],wind:[1,2,3,4],swap:[6,4.5,3.5,3],fare:[8,13,18,24],detour:[15,25,35,45],bell:[7,5,3,2],
 target:[12,24,40,60]
};
const contracts=[
 ['赶点班车','班车提早发车','沙漏车轮','送报车要在早市开张前赶到广场。司机在站外摇铃，提早收车。','快进键、多轨连发和口袋沙漏能抢回时间。',
  k=>'每张订单的初始时限缩短 '+rules.rush[k]+' 秒。'],
 ['灯塔接力','亮门换位加快','灯塔金印','沿海三座灯塔轮流为邮船领航，谁先接到灯光，就能把邮件装上船。','按 Z、X、C 追亮门，或用全城亮灯照亮三扇门。',
  k=>'亮门换位间隔缩短 '+rules.light[k]+'%，暗门得分减少 '+rules.dark[k]+'%。'],
 ['易碎包裹','同门连击会掉分','玻璃杯印','窑房送来一批刚出炉的小瓷杯。连续挤过同一个入口，杯子会磕碰。','轮换上门即可归零，电光跳跃还会顺便补充电荷。',
  k=>'连续走同一上门超过 '+rules.fragile[k]+' 次后，该门只得一半分。换门恢复。'],
 ['旧式电池','电量上限降低','闪电电池','发条车的电池盒松了一截。得省着用电，才能让传送带一直转下去。','重新上弦和蓄电池能加快补给。选牌时留几张低费牌。',
  k=>'可用能量上限减少 '+rules.battery[k]+'，最低为 4。'+(k>=2?'每单再少带 '+(k-1)+' 能量。':'')],
 ['潮湿墨迹','计时牌变短','羽毛笔印','雾气钻进了邮车，刚盖好的印章正在一点点褪色。','本单永久效果保持不变，保温杯可以延长计时。',
  k=>'计时牌倒数加快 '+rules.ink[k]+'%。本单永久效果、涨潮与狂热不变。'],
 ['窄轨穿行','三扇上门缩窄','双轨车印','小火车挤进老街，屋檐低低压在车窗外。收件窗口也变窄了。','用 Z、X、C 锁定上门，也可以靠不依赖门的分数牌过关。',
  k=>'三扇上门的有效宽度减少 '+rules.narrow[k]+'%。下门和收集槽不变。'],
 ['色彩接龙','重复牌色加费','彩虹信封','分拣员按信封颜色安排车厢。重复的颜色，要多走一趟。','交错使用不同牌色，换牌不会留下颜色。涨潮仍能减费。',
  k=>'与最近 '+rules.colors[k]+' 张出牌中任一牌同色时，能量费用 +1。每单重置。'],
 ['雾港夜航','雾中暗门低分','弯月船印','潮雾从海湾升起，信号旗只剩下一小片金色的边。','追亮门，或用镀金和星珠穿过雾海。',
  k=>'每 8 秒的前 '+rules.fog[k]+' 秒起雾。普通珠过暗门只得 40% 分，金珠和星珠照常。'],
 ['逆风风筝','周期逆风减分','风筝邮印','山谷里的风扯住了风筝线。趁风缓下来，快把下一串信件送出去。','多轨复制沿用这一发的风力。用果酱工厂等牌直接计分也有效。',
  k=>'每 6 发的最后 '+rules.wind[k]+' 发逆风，过上门的得分减少 65%。'],
 ['迷路邮袋','手牌定时轮换','扎口邮袋','热心的小浣熊在车厢里整理邮袋，偶尔也会把你的牌塞回去。','即将替换的牌位会提前标出。先用掉想留的牌。',
  k=>'每 '+rules.swap[k]+' 秒自动换掉 1 张手牌，从左上依次轮换。这次不涨潮。'],
 ['远郊包车','扣票或绕路','远郊车票','支线小站没有直达车。车资够时包车前往，不够时就沿河堤绕行。','特急委托和锦鲤信使能补邮票。重试不重复扣票。',
  k=>'接单扣 '+rules.fare[k]+' 张临时邮票。不足则不扣，本单目标提高 '+rules.detour[k]+'%。'],
 ['终点钟声','七成进度敲钟','塔钟邮印','鸽子飞过塔尖，钟楼敲响了收件信号。剩下的邮件要一口气送完。','接近七成时攒好手牌。钟响后还可以用口袋沙漏。',
  k=>'本单首次达到 70% 目标时，把剩余时间压到最多 '+rules.bell[k]+' 秒。']
].map(([name,brief,badge,story,tip,rule],id)=>({id,name,brief,badge,story,tip,desc:ranks.map((_,k)=>rule(k))}));
const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const id=n=>valid(n,contracts.length);
const count=(n,limit=1e12)=>Number.isFinite(n)?Math.max(0,Math.min(limit,Math.floor(n))):0;
const sum=xs=>xs.reduce((s,n)=>s+n,0);
const list=xs=>Array.isArray(xs)?[...new Set(xs.slice(0,contracts.length).filter(id))].slice(0,3):[];
const defaults=()=>({plan:[],rank:0,medals:contracts.map(()=>0),wins:0,earned:0,best:0,orders:0,stamps:0});
const available=(v,i,k=v.season.rank)=>id(i)&&valid(k,ranks.length)&&v.season.medals[i]>=k;
function canRank(v,k){
 const z=v.season;
 if(!valid(k,ranks.length))return false;
 return z.plan.length?z.plan.every(i=>available(v,i,k)):z.medals.some(level=>level>=k);
}
function setup(v,src){
 const z=v.season=defaults();
 if(!src||typeof src!=='object')return;
 z.medals=z.medals.map((_,i)=>count(src.medals?.[i],ranks.length));
 for(const k of ['wins','earned','orders','stamps'])z[k]=count(src[k]);
 z.best=count(src.best,3);
 z.plan=list(src.plan);
 const rank=count(src.rank,ranks.length-1);
 z.rank=canRank(v,rank)?rank:0;
}
function fail(g,text){g.contractError=text;return false}
function ready(g){
 if(g.s.cards.run)return fail(g,'本次旅程的合约已经签好，结束后可以更改');
 g.contractError='';return true;
}
function toggle(g,i){
 if(!ready(g))return false;
 if(!id(i))return fail(g,'请选择一份合约');
 const v=g.s.cards,z=v.season,pos=z.plan.indexOf(i);
 if(pos>=0){z.plan.splice(pos,1);return true}
 if(z.plan.length>=3)return fail(g,'最多签三份合约，先取消一份再选');
 if(!available(v,i))return fail(g,'先拿到这份合约的'+ranks[z.rank-1]+'徽');
 z.plan.push(i);return true;
}
function selectRank(g,k){
 if(!ready(g))return false;
 const v=g.s.cards;
 if(!canRank(v,k))return fail(g,'每份已选合约都要先通过前一档');
 v.season.rank=k;return true;
}
function clear(g){
 if(!ready(g))return false;
 const z=g.s.cards.season;z.plan=[];z.rank=0;return true;
}
function progress(v){
 const medals=v.season.medals,points=sum(medals),owned=medals.filter(Boolean).length;
 const stamps=2*Math.floor(points/3),boost=1+points/100,order=Math.floor(points/12);
 const labels=['全厂金币 +'+points+'%','开局邮票 +'+stamps,'每单印箔 +'+order];
 return {owned,points,max:contracts.length*ranks.length,stamps,boost,order,labels};
}
function prize(v,ids,rank){
 const n=ids.length;
 const fresh=ids.filter(i=>v.season.medals[i]<rank+1);
 const bonus=n*(rank+1),extra=n*(3+rank);
 const finish=n*(8+5*rank)+n*(n-1)*4;
 const first=fresh.length*(12+rank*6);
 return {bonus,extra,finish,first,total:finish+first};
}
function preview(v,a=null){
 const c=a?.contract,z=v.season,ids=(c?c.ids:z.plan).slice(),rank=c?c.rank:z.rank;
 const p=prize(v,ids,rank);
 if(c?.paid){p.first=c.medals.length*(12+rank*6);p.total=p.finish+p.first}
 return {ids,rank,...p,target:target(ids,rank),perks:progress(v).labels};
}
function snapshot(ids=[],rank=0){
 return {ids:ids.slice(),rank,foil:0,stamps:0,clears:0,medals:[],paid:false,round:1,orders:0,signed:0,
   proof:0,gate:-1,chain:0,history:[],swaps:0,postage:0,detour:false,bell:false};
}
function begin(v,a){
 const z=v.season;
 a.contract=snapshot(z.plan,z.rank);
 a.money+=progress(v).stamps;
}
const active=(a,i)=>!!a?.contract?.ids.includes(i);
const value=(a,key)=>rules[key][a.contract.rank];
const target=(ids,rank)=>(100+ids.length*rules.target[rank])/100;
function nextSwap(a){
 if(!active(a,9)||a.phase!=='play')return null;
 const count=a.contract.swaps;
 return {slot:count%4,left:Math.max(0,(count+1)*value(a,'swap')-a.age)};
}
function fragile(a){
 if(!active(a,2)||a.phase!=='play')return null;
 const {gate,chain}=a.contract;
 return {gate,chain,limit:value(a,'fragile')};
}
function restore(v,a,src){
 const ids=list(src?.ids),rank=count(src?.rank,ranks.length-1);
 const c=a.contract=snapshot(ids.filter(i=>available(v,i,rank)),rank);
 c.round=Math.floor(a.floor/12)+Number(a.phase!=='win');
 if(!c.ids.length)return;
 c.clears=Math.min(count(src.clears),Math.floor(a.floor/12));
 c.orders=count(src.orders,a.completed);
 c.foil=count(src.foil,a.earned);c.stamps=count(src.stamps,1e9);
 c.paid=a.phase==='win'&&a.floor>0&&a.floor%12===0;
 c.medals=c.paid?list(src.medals).filter(i=>c.ids.includes(i)&&v.season.medals[i]>=rank+1):[];
 // Only completed chapters may have seals. The current boss is signed at
 // successful delivery, before the player chooses their relic.
 const chapter=Math.floor(a.floor%12/4),atRelic=a.phase==='relic'&&a.floor%4===3&&a.room===6;
 const allowed=c.paid?7:(1<<(chapter+Number(atRelic)))-1;
 c.signed=count(src.signed,7)&allowed;
 c.gate=valid(src.gate,3)?src.gate:-1;
 c.chain=count(src.chain,1e8);
 if(stellar(a)&&a.room===6)c.proof=count(src.proof,6);
 if(active(a,6)&&Array.isArray(src.history))c.history=src.history.filter(f=>valid(f,8)).slice(-value(a,'colors'));
 c.swaps=count(src.swaps,2048);
 if(active(a,10)){c.postage=count(src.postage,value(a,'fare'));c.detour=src.detour===true}
 c.bell=active(a,11)&&src.bell===true;
}
function continuation(a){
 const c=a.contract;
 c.round++;c.paid=false;c.signed=0;c.medals=[];
}
function period(a,base){return active(a,1)?base*(1-value(a,'light')/100):base}
function limit(a,base){return active(a,3)?Math.max(4,base-value(a,'battery')):base}
function surcharge(a,family){
 if(!active(a,6))return 0;
 return Number(a.contract.history.includes(family));
}
function color(a,family){
 if(!active(a,6))return;
 const c=a.contract;
 c.history.push(family);if(c.history.length>value(a,'colors'))c.history.shift();
}
function ink(a){return active(a,4)?1+value(a,'ink')/100:1}
function width(a){return active(a,5)?1-value(a,'narrow')/100:1}
function forecast(a,seconds,quota,retry=false){
 let postage=0,detour=false;
 if(a.contract?.ids.length)quota=Math.round(quota*target(a.contract.ids,a.contract.rank));
 if(active(a,0))seconds=Math.max(8,seconds-value(a,'rush'));
 if(active(a,10)){
   const fare=value(a,'fare');
   detour=retry?a.contract.detour:a.money<fare;
   if(detour)quota=Math.ceil(quota*(1+value(a,'detour')/100));
   else if(!retry)postage=fare;
 }
 return {seconds,quota,postage,detour};
}
function dispatch(a,q){
 const c=a.contract;if(!c)return;
 c.proof=0;c.gate=-1;c.chain=0;c.history=[];c.swaps=0;c.bell=false;
 c.postage=q.postage;c.detour=q.detour;
 a.money-=q.postage;
 if(active(a,3)&&c.rank>=2)a.energy=Math.max(0,a.energy-(c.rank-1));
}
// The star stamp is earned on each chapter's existing special order.
// Any deck can pass. The middle and last checks each have a second route.
const stellar=a=>a?.contract?.rank===3&&a.contract.ids.length>0;
const chapter=a=>Math.floor(a.floor%12/4);
function proof(a,room=a.room){
 if(!stellar(a)||room!==6)return null;
 const c=a.contract,ch=chapter(a),n=c.ids.length,live=a.phase==='play';
 const x=live?c.proof:0,goal=[2,3,3][ch]+n;
 const y=live?(ch===1?a.count.reduce((v,i)=>v+Number(i>0),0):a.casts):0;
 const alt=ch===1?2:5+n,done=x>=goal||ch>0&&y>=alt;
 const primary=['亮门','换上门','金或星珠'][ch],secondary=ch===1?'牌色':'出牌';
 const show=(s,i,m)=>s+' '+(live?Math.min(i,m)+'/':'')+m;
 const hint=live?show(primary,x,goal)+(ch?' 或 '+show(secondary,y,alt):' 次'):
   ch===0?'命中亮门 '+goal+' 次':ch===1?'换门 '+goal+' 次或打出 2 种牌色':'送出 '+goal+' 组金珠或星珠，或出牌 '+alt+' 张';
 return {done,hint,goal,x,y,alt};
}
function eligible(a){
 return a.points>=a.quota&&(!stellar(a)||a.room!==6||proof(a).done);
}
function wind(a){return active(a,8)&&(a.shots-1)%6>=6-value(a,'wind')?.35:1}
function gate(a,b,i,lit){
 const c=a.contract;if(!c?.ids.length)return 1;
 let f=1;
 if(active(a,1)&&!lit)f*=1-value(a,'dark')/100;
 if(stellar(a)&&a.room===6){
   const ch=chapter(a);
   if(ch===0?lit:ch===1?c.gate>=0&&c.gate!==i:b.gold||b.star)c.proof=Math.min(6,c.proof+1);
   if(!active(a,2))c.gate=i;
 }
 if(active(a,2)){
   c.chain=i===c.gate?c.chain+1:1;c.gate=i;
   if(c.chain>value(a,'fragile'))f*=.5;
 }
 if(active(a,7)&&!lit&&!b.gold&&!b.star&&a.age%8<value(a,'fog'))f*=.4;
 return f;
}
function tick(a,replace){
 if(!a.contract?.ids.length)return;
 const c=a.contract;
 if(active(a,11)&&!c.bell&&a.points>=a.quota*.7){
   c.bell=true;a.seconds=Math.min(a.seconds,value(a,'bell'));
 }
 if(active(a,9)&&a.age>=(c.swaps+1)*value(a,'swap')){
   replace(c.swaps%4);c.swaps++;
 }
}
function payout(v,a){
 const c=a.contract,base=progress(v).order;
 if(!c?.ids.length)return {bonus:base,extra:0};
 const {bonus,extra}=prize(v,c.ids,c.rank);
 return {bonus:base+bonus,extra};
}
function delivered(v,a){
 const c=a.contract;
 if(!c?.ids.length)return;
 const z=v.season,{bonus,extra}=prize(v,c.ids,c.rank);
 c.foil+=bonus;z.earned+=bonus;
 c.stamps+=extra;z.stamps+=extra;
 c.orders++;z.orders++;
 if(a.room===6)c.signed|=1<<Math.floor(a.floor%12/4);
}
function finish(v,a){
 const c=a.contract;
 if(!c?.ids.length||c.paid||c.signed!==7||c.round*12!==a.floor)return 0;
 const z=v.season,{total}=prize(v,c.ids,c.rank);
 c.paid=true;c.medals=c.ids.filter(i=>z.medals[i]<c.rank+1);
 for(const i of c.medals)z.medals[i]=c.rank+1;
 c.clears++;z.wins++;z.best=Math.max(z.best,c.ids.length);
 c.foil+=total;z.earned+=total;
 return total;
}
function status(a){
 const c=a?.contract;
 if(!c?.ids.length)return '';
 if(a.phase==='play'){
   if(c.bell)return '终点钟已响，尽快交付';
   if(active(a,2)&&c.chain>value(a,'fragile'))return '包裹挤压，换一道上门';
   if(active(a,9)){
     const {left,slot}=nextSwap(a);
     if(left<3)return left.toFixed(1)+' 秒后换第 '+(slot+1)+' 张牌';
   }
   if(active(a,7)&&a.age%8<value(a,'fog'))return '雾中追亮门或用金珠、星珠';
   if(active(a,6)&&c.history.length)return '重复色加费 · '+c.history.length+' 张';
   if(active(a,8))return '风向 · 第 '+(a.shots%6+1)+' 发'+((a.shots%6+1)>6-value(a,'wind')?'逆风':'顺风');
   if(c.detour)return '绕路中 · 目标 +'+value(a,'detour')+'%';
 }
 return ranks[c.rank]+'档 · '+c.ids.length+' 项悬赏';
}
return {stellar,proof,eligible,ranks,contracts,defaults,available,canRank,setup,toggle,selectRank,clear,progress,preview,nextSwap,fragile,
 begin,restore,continuation,period,limit,surcharge,color,ink,width,forecast,dispatch,wind,gate,tick,payout,delivered,finish,status,active};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryCardSeason;
