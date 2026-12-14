// 工业园常客订单。票面只由客户、序号与下单时的产线等级生成。
// 不读取墙钟、不依赖全局随机序列，预览和批量结算共用同一份报价。
const FactoryMillOrders=(()=>{
'use strict';
const mill=()=>typeof FactoryMill!=='undefined'?FactoryMill:require('./mill');
const bands=['原料采购','加工品','精密件'];
const names={fish:'鱼干',wood:'木材',mine:'糖晶',coin:'冒险币',ore:'星铁',food:'鱼饼',crystal:'焰晶',badge:'星章',
 foil:'印箔',capital:'厂券',sky:'星砂',ticket:'车票',dew:'星露',shards:'灵晶',bank:'碎晶',core:'巨核'};
const icons={fish:'fish',wood:'lumber',mine:'gem',coin:'coin',ore:'mine',food:'bowl',crystal:'diamond',badge:'crown',
 foil:'foil',capital:'factory',sky:'starbit',ticket:'train',dew:'heart',shards:'diamond',bank:'geode',core:'pulse'};
const clients=[
 // Cat atlas row, shop, loyalty gift, first and final heart gift, dialogue.
 [0,'暖阳车间','fish',1,'capital',80,'新出炉的零件，正好赶上第一班弹珠！'],
 [1,'松果营地','coin',45,'ore',5,'这回远征，我们要给三顶帐篷都换上新支架。'],
 [2,'珊瑚船坞','wood',3,'fish',2,'风车港的大船等着开工，给你留了块好木料。'],
 [6,'曲奇食堂','food',2,'crystal',1,'把饭盒包暖和些，跑在前面的猫就能吃上热饭了。'],
 [7,'焦糖矿道','mine',6,'ticket',2,'运糖的小车总是跑偏，得给轨道加一圈护栏。'],
 [8,'雪岭车站','ticket',1,'food',4,'末班列车要进山，麻烦捎上这批物资。'],
 [3,'白鸽邮局','foil',1,'ticket',2,'刚印好一叠新卡，空白的那张交给你。'],
 [4,'月面观测所','sky',1,'capital',160,'换上新镜架，今晚就能看见发条座的尾巴。'],
 [5,'麦田暖巢','dew',24,'shards',3,'有一颗麦穗会打喷嚏，记得给它留扇小窗。'],
 [9,'夜市分厂','capital',180,'fish',3,'灯会临时加开一条彩灯线，快来帮忙。'],
 [10,'巨像调查团','bank',6,'ore',8,'河狸送来的木箱里，藏着几枚闪闪发光的碎晶。'],
 [11,'云上铁匠铺','ore',8,'badge',1,'我把边角的星铁留下，你拿去强化装备吧。'],
 [12,'白帆快运','ticket',3,'sky',2,'有了新零件，列车就能从海面一直开到云端。'],
 [13,'珍珠工房','crystal',2,'badge',2,'这一批焰晶用的是海底暖流的火候。'],
 [14,'天空育幼院','shards',4,'dew',75,'新伙伴睡觉时会发光，我们打算做一座星空摇篮。'],
 [15,'深蓝印坊','foil',2,'fish',5,'发光的油墨寄到陆地上，会不会变成一片银河？'],
 [16,'金钩勘探队','bank',14,'core',1,'这枚巨核会自己打拍子，放在表盘旁边试试看。'],
 [17,'鲸歌远征队','badge',1,'sky',2,'等灯塔亮起，我们就向下一圈星环出发。']
].map(([cat,name,gift,amount,extra,more,story],id)=>({cat,name,gift,amount,extra,more,story,id,band:Math.floor(id/6)}));
const marks=[1,4,9,16,25,40,64,100,160,250];
const prices=[3,3,3,10,10,10,55,55,200],first=[[14,4],[7,3],[2,0]],delay=15;
const list=(n,fn=()=>0)=>Array.from({length:n},(_,i)=>fn(i));
const valid=(i,n=3)=>Number.isInteger(i)&&i>=0&&i<n;
const clamp=(n,max=1e15)=>Number.isFinite(n)?Math.max(0,Math.min(n,max)):0;
const int=(n,max)=>Math.floor(clamp(n,max));
const sum=xs=>xs.reduce((n,k)=>k+n,0);
const total=o=>sum(o.sent);
const level=rep=>marks.reduce((n,m)=>n+(rep>=m?1:0),0);
const hearts=o=>o.rep.reduce((n,rep)=>n+level(rep),0);
const bonus=o=>1+hearts(o)*.005;
const big=(o,j)=>(o.sent[j]+1)%5===0;
const activeCount=(v,j)=>j===2?Number(v.lv[6]>0)+Number(v.lv[7]>0)+Number(v.lv[8]>0):3;
const roundFor=(o,j)=>o.sent[j]+o.skipped[j];
const defaults=()=>({
 version:1,sent:list(3),skipped:list(3),auto:list(3,()=>false),cool:list(3),client:[0,6,12],scale:[1,1,1],span:[3,3,1],
 rep:list(18),featured:list(18),receipts:[],ledger:{},cash:0,saved:{dew:0,shards:0}
});
function pack(raw){
 const out={};
 for(const key of Object.keys(names))if(raw?.[key]>0)out[key]=int(raw[key]);
 return out;
}
function load(raw,s){
 const o=defaults();
 if(!raw||raw.version!==1)return o;
 for(let j=0;j<3;j++){
   const count=activeCount(s.mill,j);
   if(!count)continue;
   o.sent[j]=int(raw.sent?.[j],1e12);
   o.skipped[j]=int(raw.skipped?.[j],1e12);
   o.auto[j]=raw.auto?.[j]===true;
   o.cool[j]=clamp(raw.cool?.[j],delay);
   const k=raw.client?.[j];
   if(valid(k,18)&&clients[k].band===j)o.client[j]=k;
   o.scale[j]=Math.max(1,int(raw.scale?.[j],100));
   o.span[j]=j===2?Math.max(1,int(raw.span?.[j],count)):3;
   let specials=Math.floor(o.sent[j]/5),remaining=o.sent[j]+2*specials;
   for(let i=0;i<6;i++){
     const n=j*6+i;
     o.rep[n]=int(raw.rep?.[n],remaining);remaining-=o.rep[n];
     // Older saves retain their gifts and friendship. Estimate the number
     // of past featured tickets from the normal six-customer rotation.
     const old=Math.floor(o.rep[n]/7);
     o.featured[n]=int(raw.featured?.[n]??old,Math.min(specials,Math.floor(o.rep[n]/3)));
     specials-=o.featured[n];
   }
 }
 o.cash=int(raw.cash);o.ledger=pack(raw.ledger);
 for(const k of ['dew','shards'])o.saved[k]=int(raw.saved?.[k],o.ledger[k]||0);
 if(Array.isArray(raw.receipts))for(const a of raw.receipts.slice(0,8)){
   if(!a||!valid(a.id,18))continue;
   o.receipts.push({id:a.id,big:a.big===true,auto:a.auto===true,cash:int(a.cash),gift:pack(a.gift),n:int(a.n),up:int(a.up,10)});
 }
 return o;
}
function advance(v,o,j,k=-1){
 const head=j*6;
 o.client[j]=k<0?head+(o.client[j]-head+1)%6:k;
 const span=o.span[j]=activeCount(v,j);
 let lv=0;
 for(let i=0;i<span;i++)lv+=v.lv[j*3+i];
 o.scale[j]=Math.max(1,Math.round(lv/Math.max(1,span)));
}
// A new workstation only affects the next ticket. Rerolls cannot cancel or
// force a featured ticket, nor does buying an upgrade change an existing bill.
function cost(v,o,j){
 const M=mill(),r=roundFor(o,j),span=o.span[j],base=j*3;
 const a=r===0?base:base+(r+Math.floor(r/6)+o.client[j])%span;
 const b=r===0?(j===0?2:4):base+(a-base+1+(span>2?Math.floor(r/3)%2:0))%span;
 const lv=o.scale[j],scale=(1+.13*(lv-1))*1.16**Math.floor(lv/10)*(big(o,j)?2:1);
 const ticket=[];
 function row(i,n){
   if(!n)return;
   // Even the largest order fits beside the maximum 80% safety stock.
   const quantity=Math.max(1,Math.min(Math.floor(M.capacity(v,i)*.2),Math.round(n*scale)));
   ticket.push({i,n:quantity});
 }
 if(r===0){row(a,first[j][0]);row(b,first[j][1]);return ticket}
 const size=(o.client[j]*7+Math.floor(r/4))%4;
 const baseSize=j===0?14+size*2:j===1?5+size:a===8?1:2+size%2;
 row(a,baseSize);
 if(span>1&&(r%3!==0||big(o,j)))row(b,j===0?6+size:j===1?2+size%2:1);
 return ticket;
}
// Credit only actual deliveries. One customer cannot turn repeated swaps
// or a long offline run into a constant stream of another mode's currency.
function nextFeatured(o,id){
 let goal=3;
 while(goal<=o.featured[id])goal=2*goal+3;
 return goal;
}
function nextHeart(o,id){
 const heart=level(o.rep[id]);
 if(heart>=marks.length)return 0;
 return clients[id].gift==='sky'?[1,5,10].find(n=>n>heart):heart+1;
}
function invoice(v,o,j){
 const id=o.client[j],c=clients[id],featured=big(o,j),rep=o.rep[id],heart=level(rep);
 const gain=featured?3:1,up=level(rep+gain)-heart;
 const need=cost(v,o,j);
 const base=need.reduce((n,d)=>n+d.n*prices[d.i],0);
 const cash=Math.round(base*(1+heart*.04)*(featured?1.25:1)*(1+.08*v.research[7]));
 const gift={},loyalty=featured&&o.featured[id]+1===nextFeatured(o,id);
 const visits=Number(loyalty)+Number(up>0&&heart+up===nextHeart(o,id));
 if(visits)gift[c.gift]=c.amount*visits;
 if(up&&(heart===0||heart+up===marks.length))gift[c.extra]=c.more;
 return {j,id,featured,rep,heart,up,gain,need,cash,gift,loyalty};
}
function info(v,j,o=v.orders){
 if(!valid(j)||!activeCount(v,j))return null;
 const M=mill(),q=invoice(v,o,j);
 q.can=q.safe=true;
 for(const row of q.need){
   row.stock=v.stock[row.i];row.reserve=M.reserve(v,row.i);
   if(row.stock<row.n)q.can=false;
   if(row.stock<row.n+row.reserve)q.safe=false;
 }
 q.auto=o.auto[j];q.cool=o.cool[j];return q;
}
// The address book can show a proposed replacement without changing the
// current buyer, the featured-order counter, stock or the free swap timer.
function offer(v,id){
 if(!valid(id,clients.length))return null;
 const j=clients[id].band,o=v.orders;
 if(!activeCount(v,j))return null;
 if(o.client[j]===id)return info(v,j);
 const next={...o};
 for(const k of ['skipped','client','span','scale'])next[k]=o[k].slice();
 next.skipped[j]++;
 advance(v,next,j,id);
 return info(v,j,next);
}
function add(dst,src){
 for(const key of Object.keys(src))dst[key]=clamp((dst[key]||0)+src[key]);
}
function release(s){
 const p=s.quest?.spirits,o=s.mill.orders;
 if(!p||!s.quest.cleared)return;
 for(const key of ['dew','shards']){
   if(!o.saved[key])continue;
   p[key]=clamp(p[key]+o.saved[key],1e60);o.saved[key]=0;
 }
}
function gifts(s,box){
 const o=s.mill.orders;
 function award(target,key,total,n,limit){
   if(!target)return;
   target[key]=clamp((target[key]||0)+n,limit);
   if(total)target[total]=clamp((target[total]||0)+n,limit);
 }
 for(const [key,n] of Object.entries(box)){
   switch(key){
     case 'fish':award(s,'fish','fishEarned',n,1e8);break;
     case 'wood':award(s.village,'wood','earned',n,1e9);break;
     case 'mine':award(s.mine,'crystal','mined',n,1e70);break;
     case 'sky':award(s.sky,'stars','total',n,1e6);break;
     case 'capital':award(s.industry,'capital','earned',n,1e40);break;
     case 'foil':award(s.cards,'foil','earned',n,1e12);break;
     case 'ticket':award(s.supply,'ticket','earned',n,1e12);break;
     case 'bank':award(s.titan,'bank','earned',n,1e65);break;
     case 'core':award(s.titan,'core','cores',n,1e65);break;
     case 'dew':case 'shards':o.saved[key]=clamp(o.saved[key]+n);break;
     default:award(s.quest,key,'',n,1e60);
   }
 }
 release(s);
}
const batchLimit=100;
function fill(g,j,count,cash,automatic,preview=false,firstBill=null){
 const s=g.s,v=s.mill,o=v.orders;
 if(!valid(j)||!activeCount(v,j)||typeof cash!=='function')return null;
 const M=mill(),limit=count===Infinity?batchLimit:Math.max(1,int(count,batchLimit));
 const result={n:0,cash:0,big:0,up:0,gift:{},usedReserve:false};
 for(let i=0;i<limit;i++){
   const bill=i===0&&firstBill?firstBill:invoice(v,o,j),{id,need}=bill;
   if(need.some(d=>v.stock[d.i]<d.n))break;
   const reserved=need.some(d=>v.stock[d.i]<d.n+M.reserve(v,d.i));
   if(automatic&&reserved)break;
   for(const d of need)v.stock[d.i]-=d.n;
   result.usedReserve||=reserved;
   if(!preview){cash(v,bill.cash);o.cash=clamp(o.cash+bill.cash)}
   o.rep[id]+=bill.gain;o.sent[j]++;
   if(bill.featured)o.featured[id]++;
   result.n++;result.up+=bill.up;result.cash+=bill.cash;result.big+=Number(bill.featured);
   add(result.gift,bill.gift);
   if(!preview){
     o.receipts.unshift({id,big:bill.featured,auto:automatic,cash:bill.cash,gift:bill.gift,n:total(o),up:bill.up});
     if(o.receipts.length>8)o.receipts.pop();
   }
   advance(v,o,j);
 }
 if(!result.n)return null;
 if(preview)return result;
 add(o.ledger,result.gift);
 gifts(s,result.gift);
 if(result.up){g.refresh?.();g.motion?.()}
 return result;
}
// The same rotation is simulated against copied stock for an exact batch
// preview, including the first order that would touch reserved inventory.
function quote(v,j,count=1){
 const source=v.orders,o={...source};
 for(const key of ['rep','featured','sent','client','scale','span'])o[key]=source[key].slice();
 const stock=v.stock.slice(),g={s:{mill:{...v,stock,orders:o}}};
 const q=fill(g,j,count,()=>{},false,true);
 if(q)q.cost=stock.map((n,i)=>v.stock[i]-n);
 return q;
}
function deliver(g,j,count=1,cash=mill().credit){
 const result=fill(g,j,count,cash,false);
 g.millError=result?'':!valid(j)||!activeCount(g.s.mill,j)?'先开工对应产线':'这一单的材料还没备齐';
 return result;
}
function auto(g,j){
 const v=g.s.mill;
 if(!valid(j)||!activeCount(v,j))return false;
 v.orders.auto[j]=!v.orders.auto[j];return true;
}
function swap(g,j,id=-1){
 const v=g.s.mill,o=v.orders;
 let reason='';
 if(!valid(j)||!activeCount(v,j))reason='先开工对应产线';
 else if(id!==-1&&(!valid(id,18)||clients[id].band!==j))reason='请选择同档客户';
 else if(o.client[j]===id)reason='正在为这位常客备货';
 else if(o.cool[j]>0)reason='再等 '+Math.ceil(o.cool[j])+' 秒可换单';
 if(reason){g.millError=reason;return false}
 o.skipped[j]++;o.cool[j]=delay;advance(v,o,j,id);g.millError='';return true;
}
function tick(g,seconds,cash,away=false,bills=null){
 if(!Number.isFinite(seconds)||seconds<=0)return 0;
 const s=g.s,v=s.mill,o=v.orders;
 if(o.saved.dew||o.saved.shards)release(s);
 let n=0;
 for(let j=0;j<3;j++){
   o.cool[j]=Math.max(0,o.cool[j]-seconds);
   if(!o.auto[j]||!activeCount(v,j))continue;
   // Each tier owns its six clients. Other tiers cannot alter this bill.
   // Keep only the pending bill for the duration of a single catch-up pass.
   const pending=bills&&(bills[j]||(bills[j]=invoice(v,o,j)));
   if(pending){
     let ready=true;
     for(const d of pending.need)if(v.stock[d.i]<d.n+mill().reserve(v,d.i)){ready=false;break}
     if(!ready)continue;
     bills[j]=null;
   }
   const result=fill(g,j,Math.min(batchLimit,Math.max(1,Math.floor(seconds))),cash,true,false,pending);
   if(result)n+=result.n;
 }
 return n;
}
return {bands,names,icons,clients,marks,delay,batchLimit,defaults,load,total,hearts,level,bonus,nextHeart,nextFeatured,info,offer,quote,deliver,auto,swap,tick};
})();
if(typeof module!=='undefined')module.exports=FactoryMillOrders;
