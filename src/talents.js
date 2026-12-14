/* Fifteen permanent forks in five production lines. Unlocks survive a move
   to another route. Applying a layout never spends a currency. */
const FactoryTalents=(()=>{
'use strict';
const tracks=[
  [['精工抛光','所有珠价值 ×1.3'],['双重盖印','穿两道门收益 ×1.6']],
  [['靶心奖台','正中槽倍率 +4'],['边角大奖','最左和最右槽 +6']],
  [['夜班马达','自动和离线速度 +35%'],['手摇增压','按住时速度倍率 +1']],
  [['快件专线','礼物等待缩短 30%'],['长音风铃','追铃和金珠雨各 +2 秒']],
  [['加宽出珠口','每次多发 3 颗'],['流星脉冲','每 7 发出 1 组星珠']],
  [['弹簧复制','撞特殊弹簧数量 +50%'],['沸腾连射','狂热时每发数量翻倍']],
  [['加长料斗','加法门多送 10 颗'],['左轨增幅','左上乘法门倍率 +2']],
  [['中线贯通','正中下门倍率 +2'],['右轨闪光','右上限时门倍率 +8']],
  [['鎏金镀层','金珠率 +10 个百分点'],['钻石切面','金珠价值倍率 +6']],
  [['燃金炉','金珠提供双倍热量'],['星金矿脉','金珠撞特殊弹簧再 ×2']]
];
const limits=[4,12,4,11,3,9,3,10,3,8];
const layouts=[
 ['安稳挂机','auto',[1,1,1,1,1,1,1,1,1,2]],
 ['手动追铃','bell',[2,1,2,2,2,2,1,2,2,1]],
 ['两翼淘金','gold',[2,2,1,2,2,1,2,2,2,2]]
];
// Third tier uses the overclock level of each machine. Keep the data
// separate from the two older forks, whose indices are already in saves.
const milestones=[4,8,16,28,44];
const rank=n=>n>=44?5:n>=28?4:n>=16?3:n>=8?2:n>=4?1:0;
const master=[
 [['中央聚宝','coin',n=>'中间三槽金币 +'+(30+20*n)+'%'],['侧翼头奖','cup',n=>'两侧各两槽金币 +'+(60+40*n)+'%']],
 [['稳速电机','auto',n=>'自动与离线速度 +'+n*12+'%'],['风铃发电','bell',n=>'铃响充能 +'+(5+3*n)+'%，狂热中延时 '+(1+.5*n)+' 秒']],
 [['大批出珠','burst',n=>'每 '+(10-n)+' 发出珠量 ×4'],['星彩连发','rainbow',n=>'每 '+(12-n)+' 发一组虹光星珠']],
 [['驻门加压','pin',n=>'连中同一上门，金币 +'+(24+n*12)+'%'],['左右接力','fan',n=>'换上门，金币 +'+(50+30*n)+'%']],
 [['流星点金','star',n=>'星珠变金，金珠倍率再 +'+(3*n)],['金光叠印','gold',n=>'同时是金珠和星珠时，金币 +'+(35+25*n)+'%']]
];
const advancedLayouts=[[1,1,1,1,1],[1,2,2,2,1],[2,2,2,1,2]];
const defaults=()=>({best:[1,1,1,1,1],pick:Array(10).fill(0),step:0,master:[0,0,0,0,0],saved:[null,null,null],auto:false,launches:0,prior:-1});
const open=(v,i)=>v.best[i>>1]>=limits[i];
const ready=(v,k,over=0)=>!v.master[k]&&rank(over)>0||[k*2,k*2+1].some(i=>!v.pick[i]&&open(v,i));
const waiting=(v,over)=>over?over.reduce((n,l,i)=>n+Number(!v.master[i]&&rank(l)>0),0):0;
const pending=(v,over)=>limits.reduce((n,_,i)=>n+Number(!v.pick[i]&&open(v,i)),0)+waiting(v,over);
const fork=n=>n===1||n===2?n:0;
function loadPlan(s,v,row){
 if(!row||!Array.isArray(row.pick)||!Array.isArray(row.master))return null;
 const pick=v.pick.map((_,i)=>open(v,i)?fork(row.pick[i]):0);
 const master=v.master.map((_,k)=>rank(s.industry.over[k])?fork(row.master[k]):0);
 return pick.some(Boolean)||master.some(Boolean)?{pick,master}:null;
}
function load(raw,s){
 const v=defaults();
 for(let j=0;j<5;j++){
   const high=raw?.best?.[j];
   v.best[j]=Math.max(1+s.levels[j],Number.isInteger(high)?Math.min([181,20,20,25,17][j],high):s.cycle?limits[j*2]:1);
 }
 for(let i=0;i<10;i++){
   const p=raw?.pick?.[i];if(open(v,i)&&(p===1||p===2))v.pick[i]=p;
 }
 v.master=v.master.map((_,k)=>rank(s.industry.over[k])?fork(raw?.master?.[k]):0);
 v.saved=v.saved.map((_,i)=>loadPlan(s,v,raw?.saved?.[i]));
 v.auto=raw?.auto===true&&v.saved.some(Boolean);
 if(Number.isInteger(raw?.launches)&&raw.launches>=0)v.launches=raw.launches%27720;
 if([0,1,2].includes(raw?.prior))v.prior=raw.prior;
 if(Number.isInteger(raw?.step)&&raw.step>=0&&raw.step<=6)v.step=raw.step;
 return v;
}
function check(g,k){
 const s=g.s,v=s.talents,first=!pending(v)&&!v.pick.some(Boolean);
 if(v.best[k]>=s.levels[k]+1)return;
 v.best[k]=s.levels[k]+1;
 if(first&&ready(v,k))g.send('specialty',{k});
}
function equip(g,i,n){
 const v=g.s.talents;
 if(!Number.isInteger(i)||i<0||i>=10||!open(v,i)||![1,2].includes(n)||v.pick[i]===n)return false;
 v.pick[i]=n;g.refresh();g.motion();return true;
}
function setMaster(g,k,side){
 const s=g.s,v=s.talents;
 if(!Number.isInteger(k)||k<0||k>=5||!rank(s.industry.over[k])||!fork(side)||v.master[k]===side)return false;
 v.master[k]=side;g.refresh();g.motion();return true;
}
function record(s,line){
 const v=s.talents;
 if(![0,1,2].includes(line))return false;
 const plan=loadPlan(s,v,v);
 if(!plan)return false;
 v.saved[line]=plan;return true;
}
function recall(s,line){
 const v=s.talents,plan=v.saved[line];
 if(!plan)return false;
 // Preserve newly unlocked rows which were empty when the plan was saved.
 for(const key of ['pick','master'])plan[key].forEach((x,j)=>{if(x)v[key][j]=x});
 return true;
}
function changeLine(s){
 const v=s.talents;
 v.prior=-1;
 if(v.auto)recall(s,s.line);
}
function layout(g,k){
 const v=g.s.talents,e=layouts[k];
 if(!e)return false;
 let n=0;
 for(let i=0;i<10;i++)if(open(v,i)&&v.pick[i]!==e[2][i]){v.pick[i]=e[2][i];n++}
 for(let j=0;j<5;j++)if(rank(g.s.industry.over[j])&&v.master[j]!==advancedLayouts[k][j]){v.master[j]=advancedLayouts[k][j];n++}
 if(n){g.refresh();g.motion()}
 return n;
}
function refresh(g){
 const a=g.s.talents.pick,m=g.s.talents.master,o=g.s.industry.over;
 const r=g.overRank=o.map(rank);
 g.prizeFocus=m[0]===1?1.3+.2*r[0]:m[0]===2?1.6+.4*r[0]:1;
 if(m[1]===1)g.idleFactor*=1+.12*r[1];
 if(m[4]===1)g.goldMultiplier+=3*r[4];
 if(a[0]===1)g.worth*=1.3;
 if(a[1]===2)g.sideBonus+=6;
 if(a[2]===1)g.idleFactor*=1.35;
 if(a[3]===1)g.townDrop*=.7;
 if(a[4]===1)g.baseCount+=3;
 if(a[8]===1)g.luck=Math.min(1,g.luck+.1);
 if(a[8]===2)g.goldMultiplier+=6;
}
function fire(g,b){
 const v=g.s.talents;
 if(v.pick[4]===2&&!g.warm){
   v.step=(v.step+1)%7;
   if(!v.step)b.star=true;
 }
 if(v.pick[5]===2&&g.s.fever)b.n*=2;
}
function pack(g,b){
 const v=g.s.talents,m=v.master;
 if(!g.warm&&m[2]){
   v.launches=(v.launches+1)%27720;
   const n=g.overRank[2];
   if(m[2]===1&&v.launches%(10-n)===0)b.n*=4;
   if(m[2]===2&&v.launches%(12-n)===0){b.prism=true;b.star=true}
 }
 if(b.star&&(m[4]===1||g.match[1]>=3))b.gold=true;
}
function hit(g,b,k){
 const v=g.s.talents,mode=v.master[3],p=v.prior;
 v.prior=k;
 if(!mode||p<0)return;
 const n=g.overRank[3];
 if(mode===1&&p===k)b.extra*=1.24+.12*n;
 else if(mode===2&&p!==k)b.extra*=1.5+.3*n;
}
function idle(g){
 const m=g.s.talents.master,n=g.overRank;
 let f=1;
 if(m[0])f+=(g.prizeFocus-1)*(m[0]===1?3:4)/9;
 if(m[2]===1)f*=1+3/(10-n[2]);
 if(m[2]===2)f*=1+(4*g.rainbowPay-1)/(12-n[2]);
 if(m[3]===1)f*=1.24+.12*n[3];
 if(m[4]===2)f*=1+Math.min(1,g.luck)*(.35+.25*n[4])*
   (g.match[0]>=6?1:g.match[0]>=4?.25:Math.min(.5,(g.edicts[4]?.2:0)+(g.s.sky.levels[6]?.12:0)+(m[2]===2?1/(12-n[2]):0)));
 return f;
}
function pay(g,b,k){
 const m=g.s.talents.master,center=k>=3&&k<=5;
 let f=(m[0]===1&&center||m[0]===2&&(k<2||k>6))?g.prizeFocus:1;
 if(m[4]===2&&b.star&&b.gold)f*=1.35+.25*g.overRank[4];
 return f;
}
function bell(g){
 const s=g.s,n=g.overRank[1];
 if(s.talents.master[1]!==2)return;
 if(s.fever)s.fever=Math.min(g.heatTime,s.fever+1+.5*n);
 else if((s.charge+=.05+.03*n)>=1)g.triggerHeat();
}
return {defaults,load,tracks,limits,layouts,open,ready,pending,check,equip,layout,refresh,fire,
 milestones,master,rank,advancedLayouts,setMaster,record,recall,changeLine,waiting,pack,hit,pay,idle,bell};
})();
if(typeof module!=='undefined')module.exports=FactoryTalents;
