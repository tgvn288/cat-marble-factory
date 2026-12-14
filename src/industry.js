/* Once a workshop has hit its target, it runs independently of the table.
   Branches share a ledger. A manager uses this ledger only. Spending main
   coins on overclocking is a separate, opt-in policy. */
const FactoryIndustry=(()=>{
'use strict';
const max=100,limit=84;
const streets=['落日商街','萤火大道','蓝鲸海岸'];
const brands=['暖阳汽水','薄荷花房','珊瑚修船社','霓虹游戏屋','月光研究所','恒星炼炉',
 '曲奇面包房','竹林茶铺','冰湖雪糕店','灯笼百货','星云信箱','云端王冠',
 '海风磨坊','贝壳工坊','柑橘果园','水母剧场','金钩商行','鲸歌港务局'];
const symbols=['citrus','leaf','carticon','arcade','lab','sun','cookie','leaf','snow','balloon','post','crown','fan','shell','citrus','jelly','treasure','beacon'];
const colors=['#ffe794','#e6afff','#89f5fd'];
const badges=[
 [5,'礼品分装机','parcel','每次升级分厂，厂券产量提高。全厂金币额外 +10%。'],
 [15,'小小店长','auto','可开启自动投资。店长每秒为每家分厂买一级。'],
 [30,'虹光喷头','rainbow','每 20 发射出一组虹光珠，入袋金币 ×5。'],
 [60,'电镀机组','gold','每一发金珠的价值倍率 +3。'],
 [100,'转印工艺','cards','快递牌局每次成功送达多获 1 枚印箔。'],
 [150,'细管装配','split','三个下门倍率永久 +1。'],
 [210,'加急配送','post','自动投资每秒可买 3 级，礼物等待时间减半。'],
 [300,'七彩釉面','rainbow','虹光珠改为每 12 发一次，收益倍率升至 ×9。'],
 [420,'云端招牌','orbit','通过每条路线的第六站，额外得到 2 粒星砂。'],
 [560,'翻模车床','wrench','开放自动超频。需在超频面板手动开启。'],
 [750,'招财猫柜台','cup','九个收集槽的倍率各 +2。'],
 [980,'星辉熔炉','starbit','虹光珠每 9 发一组，同时是金珠和星珠。'],
 [1250,'飞艇航站','post','每次快递送达额外获得 6 邮票。离线时间上限再加 2 小时。'],
 [1500,'晨昏直通车','train','每次主厂出珠数量 +5。全厂金币额外翻倍。'],
 [1800,'彩虹总厂','rainbow','每 7 发一组虹光珠，收益 ×15。开启连锁品牌投资。']
];
const machines=[
 ['镜面镀膜','value','单珠价值每级再乘 1.16',75000000,9.1],
 ['高速齿轮','speed','出珠速度每级 +2%，累计每 5 级自动收入 +10%',230000000,8.3],
 ['注塑模具','burst','每级出珠 +1，直达所有模式',1900000000,8.6],
 ['复合漏斗','split','中门每级 +4，每 5 级左上门倍率 +1',740000000,8.9],
 ['纯金精炼','gold','金珠价值倍率每级 +3',5200000000,8.1]
];
const unit=Array.from({length:18},(_,i)=>[1,3,6,10,16,25][i%6]*[1,4,16][Math.floor(i/6)]);
const costs=unit.map(b=>Array.from({length:max},(_,l)=>Math.ceil(b*6*1.166**l)));
const priceList=machines.map(([,,,base,ratio])=>Array.from({length:limit},(_,k)=>Math.ceil(base*ratio**k)));
const defaults=()=>({lv:Array(18).fill(0),capital:0,earned:0,timer:0,auto:false,opt:0,visits:0,over:[0,0,0,0,0],assist:false,stars:0,step:0,prisms:0,brand:0,bonus:0});
const valid=(x,cap)=>Number.isFinite(x)?Math.max(0,Math.min(cap,x)):0;
const rank=v=>badges.filter(([lv])=>total(v)>=lv).length;
const total=v=>v.lv.reduce((a,b)=>a+b,0);
const size=v=>v.lv.filter(Boolean).length;
const value=(i,l)=>unit[i]*l*2**Math.floor(l/10);
const sector=(v,k)=>v.lv.slice(6*k,6*k+6).reduce((a,b)=>a+b,0);
const districts=v=>[0,1,2].map(i=>Math.floor(sector(v,i)/100));
const factor=(v,k)=>1+.25*Math.floor(sector(v,k)/100)+.05*v.brand;
const rate=(v,i)=>value(i,v.lv[i])*factor(v,Math.floor(i/6));
const revenue=v=>v.lv.reduce((r,l,i)=>r+rate(v,i),0);
const bonus=v=>1+Math.floor(total(v)/10)*.02+Number(total(v)>=5)*.1;
const token=v=>v.brand<500?Math.ceil(8e10*1.085**v.brand):0;
const brandBoost=v=>1+v.brand*.1;
function establish(v,i,initial=true){
 if(v.lv[i])return false;
 v.lv[i]=1;
 if(initial){const m=unit[i]*20;v.capital+=m;v.earned+=m}
 return true;
}
function load(raw,s){
 const v=defaults();
 for(const k of ['capital','earned','prisms','visits'])v[k]=valid(raw?.[k],1e40);
 v.opt=Math.floor(valid(raw?.opt,3));v.stars=Math.floor(valid(raw?.stars,badges.length));
 v.auto=raw?.auto===true;v.assist=raw?.assist===true;v.step=Math.floor(valid(raw?.step,20));v.timer=valid(raw?.timer,1);
 v.lv=v.lv.map((l,i)=>Math.floor(valid(raw?.lv?.[i],max)));
 v.over=v.over.map((_,i)=>Math.floor(valid(raw?.over?.[i],limit)));
 v.brand=Math.floor(valid(raw?.brand,500));
 // Backfill previously cleared stops in older saves, including inactive routes.
 for(let k=0;k<3;k++){
   const n=s.sky.done[k]||k===0&&s.cycle?6:k===s.line?s.cleared:Math.max(0,[s.seen,s.nightSeen,s.seaSeen][k]);
   for(let j=0;j<n;j++)establish(v,6*k+j);
 }
 return v;
}
function open(g){
 const s=g.s,v=s.industry,k=s.line*6+s.stage;
 const fresh=establish(v,k);
 if(fresh){g.refresh();g.send('openBranch',{k})}
 return fresh;
}
function refresh(g){
 const v=g.s.industry,r=total(v),o=v.over;
 g.industrySize=r;g.branchRate=revenue(v);
 g.rainbowEvery=r>=1800?7:r>=980?9:r>=300?12:r>=30?20:0;
 g.rainbowPay=r>=1800?15:r>=300?9:5;
 g.branchBoost=bonus(v)*(r>=1500?2:1)*brandBoost(v)*1.16**o[0];
 g.worth*=g.branchBoost;
 g.speedBase*=1+.02*o[1];g.idleFactor*=1+.1*Math.floor(o[1]/5);
 g.baseCount+=o[2]+(r>=1500?5:0);g.goldMultiplier+=3*o[4]+(r>=60?3:0);
 if(r>=210)g.townDrop*=.5;
 if(r>=1250)g.offlineLimit+=7200;
}
function motion(g){
 const o=g.s.industry.over;
 g.gates[0].num+=Math.floor(o[3]/5);g.gates[1].num+=o[3]*4;
 if(g.industrySize>=150)for(let i=3;i<6;i++)g.gates[i].num++;
}
function fire(g,b){
 if(!g.rainbowEvery||g.warm)return;
 const v=g.s.industry;
 if(++v.step<g.rainbowEvery)return;
 v.step=0;v.prisms++;b.prism=true;
 if(g.industrySize>=980){b.gold=true;b.star=true}
 g.send('spectrum',{x:b.x,m:g.rainbowPay});
}
function quote(s,i,amount=1,over=false){
 const v=s.industry,funds=over?s.money:v.capital,l=over?v.over[i]:v.lv[i],list=over?priceList[i]:costs[i],cap=over?limit:max;
 const locked=!list||(!over&&!l)||over&&s.seen<1&&!s.cycle&&s.cleared<1;
 let cost=0,n=0;
 if(!locked)while(n<amount&&l+n<cap){
   const next=list[l+n];if(cost+next>funds&&n>0&&amount===Infinity)break;
   cost+=next;n++;
 }
 return {cost,n,l,locked,can:!locked&&n>0&&funds>=cost,capped:l>=cap};
}
function apply(s,i,q,over=false){
 const v=s.industry;
 if(!q.can)return false;
 if(over){s.money=Math.max(0,s.money-q.cost);v.over[i]+=q.n}
 else{v.capital=Math.max(0,v.capital-q.cost);v.lv[i]+=q.n}
 return true;
}
function refreshAfter(g,old,manual=true){
 g.refresh();g.motion();
 if(rank(g.s.industry)>old)g.send('branchTier',{rank:rank(g.s.industry)});
 else if(manual)g.send('branchBuy',{});
}
function buy(g,i,amount=1,over=false){
 const v=g.s.industry,r=rank(v);
 if(!apply(g.s,i,quote(g.s,i,amount,over),over))return false;
 refreshAfter(g,r);return true;
}
function invest(g,all=false,count=1){
 const v=g.s.industry;
 const options=[];
 for(let i=0;i<18;i++){
   if(!all&&v.opt>0&&Math.floor(i/6)!==v.opt-1)continue;
   const l=v.lv[i];
   if(l>0&&l<max)options.push(i);
 }
 let n=0;
 for(let j=0;j<count;j++){
   options.sort((a,b)=>(costs[a][v.lv[a]]||Infinity)-(costs[b][v.lv[b]]||Infinity));
   let any=false;
   for(const i of options){
     const cost=costs[i][v.lv[i]];
     if(!cost||cost>v.capital)break;
     v.lv[i]++;v.capital-=cost;n++;any=true;
   }
   if(!any)break;
 }
 return n;
}
function bulk(g){
 const old=rank(g.s.industry);
 const n=invest(g,true,max);if(n)refreshAfter(g,old);return n;
}
function trademark(g){
 const v=g.s.industry,cost=token(v);
 if(total(v)<1800||!cost||v.capital<cost)return false;
 v.brand++;v.capital-=cost;refreshAfter(g,rank(v));return true;
}
function tick(g,dt,away=false){
 if(!g.branchRate||g.warm)return;
 const s=g.s,v=s.industry;
 const auto=v.auto&&g.industrySize>=15&&g.industrySize<1800;
 const pay=n=>{const c=g.branchRate*n;v.capital=Math.min(1e40,v.capital+c);v.earned=Math.min(1e40,v.earned+c)};
 if(!auto){pay(dt);return}
 // The manager acts in whole seconds, including while the game was closed.
 if(dt+v.timer<1){pay(dt);v.timer+=dt;return}
 const old=rank(v);
 let change=false;
 while(dt+v.timer>=1){
   let part=1-v.timer;pay(part);dt-=part;v.timer=0;
   if(invest(g,false,g.industrySize>=210?3:1)){
     g.branchRate=revenue(v)*(g.edicts[21]?2:1)*(g.match[3]>=6?3:1);g.industrySize=total(v);change=true;
   }else if(away&&dt>1){
     let price=Infinity;
     for(let i=0;i<18;i++){
       const l=v.lv[i];
       if(l&&l<max&&(!v.opt||Math.floor(i/6)===v.opt-1))price=Math.min(price,costs[i][l]);
     }
     const skip=Math.min(Math.floor(dt),Math.max(0,Math.ceil((price-v.capital)/g.branchRate)-1));
     pay(skip);dt-=skip;
   }
 }
 pay(dt);v.timer+=dt;
 if(change){if(away){g.refresh();g.motion()}else refreshAfter(g,old,false)}
}
function autoOver(g){
 const v=g.s.industry;
 if(!v.assist||g.industrySize<560)return;
 let best=-1,cost=Infinity;
 for(let i=0;i<5;i++){
   const q=quote(g.s,i,1,true);
   if(q.can&&q.cost<cost&&q.cost<=g.s.money*.3){best=i;cost=q.cost}
 }
 if(best<0)return;
 apply(g.s,best,quote(g.s,best,1,true),true);g.refresh();g.motion();
}
return {max,limit,streets,brands,symbols,colors,badges,machines,unit,defaults,load,total,size,rank,value,sector,districts,factor,rate,revenue,bonus,token,brandBoost,open,refresh,motion,fire,quote,buy,bulk,trademark,tick,autoOver};
})();
if(typeof module!=='undefined')module.exports=FactoryIndustry;
