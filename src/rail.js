/* Restoration story and express runs. Letters follow existing progress,
   never a timestamp. No consecutive logins, expiring tasks or daily resets. */
const FactoryRail=(()=>{
'use strict';
const chapters=[
 {name:'一把生锈的钥匙',cat:0,letter:['开工那天，我从旧机器底下扫出一把钥匙。','上面刻着「猫爪站，末班车」。镇里以前有火车吗？'],task:'让 100 颗弹珠落袋',target:100,read:s=>s.stats.balls,go:'factory',hint:'移动鼠标瞄准，按住左键加速。',work:'清理站台',fish:2,wood:12},
 {name:'第一根枕木',cat:0,letter:['在河滩找到了半块站牌。木匠认得它，连背面的爪印都认得。','他答应帮我们修站，先从铺轨道开始。'],task:'在猫镇建造木工坊',target:1,read:s=>s.village.levels[0],go:'town',hint:'按 T 进猫镇，选择左上方木工坊。',work:'铺设铁轨',fish:3,wood:19},
 {name:'跑得最快的鸭子',cat:1,letter:['旧站长的笔记里夹了一张图纸，照着做出来却是两只鸭子。','把它们拼起来试试，听见那个声音了吗？'],task:'合成一辆蒸汽火车',target:2,read:s=>s.toys.best,go:'toys',hint:'按 W 进入发条工坊，把两只小黄鸭拖到一起。',work:'装上信号灯',fish:3,wood:36},
 {name:'车票换一碗汤',cat:0,letter:['一只大猫拿着一张过期二十年的车票来问路。','他记得车站旁有间食堂，还记得那碗热腾腾的糖圆子。'],task:'招待一桌巨喵客人',target:1,read:s=>s.diner.servings,go:'diner',hint:'按 G 接单，往大猫脚下的三个亮槽投珠。',work:'重修售票房',fish:4,wood:48},
 {name:'挖到发光的石头',cat:2,letter:['煤仓里一块煤也没剩下。倒是那几块紫色石头，','靠近车头的时候，像有心跳似的一闪一闪。'],task:'挖通 5 层糖晶矿',target:5,read:s=>s.mine.depth-1,go:'mine',hint:'按 V 进入矿洞，先升级晶钻硬度，按 S 使出冲击钻。',work:'修好车头',fish:5,wood:62},
 {name:'河对岸的钟摆',cat:2,letter:['钟楼缺的那块铜摆，一直在河对岸的船匠手里。','他把它系在船头，说是每次渡河都能听见火车进站。'],task:'从河畔码头收取一趟船货',target:1,read:s=>s.village.sent,go:'port',hint:'在猫镇码头派出货船，靠岸后收货。',work:'安装站钟',fish:6,wood:93},
 {name:'过街的旋律',cat:3,letter:['我问了街机厅的老板，旧站台广播是什么曲子。','她把一枚代币塞给我，指了指最靠窗的那台机器。'],task:'在任意街机挑战拿到一颗星',target:1,read:s=>[260,390,5,680].filter((goal,k)=>s.records[k]>=goal).length,go:'arcade',hint:'按 B 去街机厅，任选一项挑战达到一星。',work:'挂起彩灯',fish:7,wood:125},
 {name:'开往月亮',cat:4,letter:['月台前的白线已经刷好。可可问，车票上能不能写月亮？','我给她盖了个章。毕竟机器已经把弹珠送上去过了。'],task:'抵达日班月面基地',target:5,read:s=>s.seen+1,go:'showMap',hint:'日班第四站达标后，前往第五站。',work:'加挂蓝车厢',fish:8,wood:150},
 {name:'一张没写日期的票',cat:5,letter:['锅炉第一次烧旺时，钥匙上的锈掉了。','末班车后面还刻着一行小字，「等最后一位乘客」。'],task:'完成第一次工厂扩建',target:1,read:s=>s.cycle,go:'showMap',hint:'完成全部六站，点地图里的扩建工厂。',work:'加挂橙车厢',fish:10,wood:184},
 {name:'月光班次',cat:6,letter:['夜班的猫从来没坐过火车，他们收工时，车早就开走了。','这次我把时刻表翻过来，在背面补了一班。'],task:'在夜班遇见至少三位工头',target:3,read:s=>s.nightSeen+1,go:'showMap',hint:'扩建时选择夜班，前往夜班第三站。',work:'开通夜班',fish:12,wood:210},
 {name:'潮汐时刻表',cat:12,letter:['鲸鱼寄了一张地图，在海面画了两根长长的线。','它们说，退潮以后，铁轨就会露出来。'],task:'在海班遇见至少三位工头',target:3,read:s=>s.seaSeen+1,go:'showMap',hint:'扩建时选择海班，前往海班第三站。',work:'加挂紫车厢',fish:15,wood:300},
 {name:'十八张车票',cat:17,letter:['所有座位都有人了，只剩司机旁边还空着一张。','橘子朝我挥了挥帽子。原来大家一直在等我上车。'],task:'收集全部 18 位猫咪工头',target:18,read:s=>s.seen+s.nightSeen+s.seaSeen+3,go:'cats',hint:'日班、夜班和海班各有六位猫咪。',work:'鸣笛发车',fish:24,wood:688}
];
const departures=[
 {name:'河畔快车',reward:'收取一批木材，猫镇的木工坊越高级，送的越多。',icon:'lumber',unlock:5},
 {name:'海鲜专列',reward:'收取鱼干，满载时另送一份。',icon:'fish',unlock:7},
 {name:'糖晶货运',reward:'收取糖晶，产量跟随矿洞层数。',icon:'gem',unlock:9},
 {name:'星光夜行',reward:'收取多种物资，另送全厂限时金币加成。',icon:'star',unlock:12}
];
const defaults=()=>({chapter:0,runs:[0,0,0,0],best:0,load:0,railway:0,choosing:0,rest:0,trip:null,bonus:0,card:0,skies:-1});
function load(r){
 const v=defaults();if(!r)return v;
 const n=(t,max)=>Number.isFinite(t)?Math.max(0,Math.min(t,max)):0;
 v.chapter=Math.floor(n(r.chapter,chapters.length));
 v.runs=v.runs.map((k,i)=>Math.floor(n(r.runs?.[i],1e8)));
 v.best=Math.floor(n(r.best,12));v.load=Math.floor(n(r.load,1e9));
 v.rest=n(r.rest,30);v.bonus=n(r.bonus,90);
 v.skies=[0,1,2,3].includes(r.skies)?r.skies:-1;
 const t=r.trip;
 if(t&&Number.isInteger(t.index)&&v.chapter>=departures[t.index]?.unlock&&t.time>0&&t.time<=28){
   v.trip={index:t.index,time:n(t.time,28),last:Math.floor(n(t.last,12)),filled:Math.floor(n(t.filled,12)),need:Math.floor(n(t.need,3)),chain:Math.floor(n(t.chain,12))};
 }
 return v;
}
function can(s){
 const e=chapters[s.rail.chapter];
 return !!e&&e.read(s)>=e.target;
}
function claim(g){
 const s=g.s,v=s.rail,b=s.village,m=chapters[v.chapter];
 if(!can(s))return false;
 g.addFish(m.fish);b.wood=Math.min(1e9,b.wood+m.wood);b.earned=Math.min(1e9,b.earned+m.wood);
 v.chapter++;g.refresh();
 g.send('station',{id:v.chapter-1,fish:m.fish,wood:m.wood});
 return true;
}
function progress(s){
 const e=chapters[s.rail.chapter];
 if(!e)return 1;
 return Math.min(1,e.read(s)/e.target);
}
function launch(g,index){
 const v=g.s.rail;
 if(v.trip||v.rest||g.s.isles.flight||g.s.tour.trip&&!g.s.tour.trip.sleep||g.s.hatch.active||g.s.diner.active||!departures[index]||v.chapter<departures[index].unlock)return false;
 v.trip={index,time:28,last:0,filled:0,need:0,chain:0};
 g.send('express',{index});return true;
}
function lane(t){
 const id=Math.min(11,Math.floor((28-t.time)/(28/12)));
 const seq=[[1,0,1,2,1,0,2,0,1,2,0,1],[2,0,1,2,1,0,1,0,2,0,1,2],[0,2,0,1,0,2,1,2,0,2,1,0],[1,2,0,2,1,0,2,0,2,1,0,1]];
 return {id,gate:seq[t.index][id],next:seq[t.index][id+1],time:(id+1)*28/12-28+t.time};
}
function through(g,hit){
 const t=g.s.rail.trip;if(!t)return;
 const p=lane(t);
 if(p.id<t.last||hit!==g.gates[p.gate])return;
 t.chain=t.last===p.id?t.chain+1:1;t.filled++;t.last=p.id+1;
 g.send('loadCar',{x:hit.x,count:t.filled,id:p.gate,chain:t.chain});
}
function tick(g,dt){
 const v=g.s.rail,t=v.trip;
 v.rest=Math.max(0,v.rest-dt);v.bonus=Math.max(0,v.bonus-dt);
 if(!t)return;
 t.time-=dt;
 if(t.time>0)return;
 const n=t.filled,perfect=n===12,index=t.index,u=g.s.village,m=g.s.mine;
 const qty=perfect?15:n;
 const wood=index===0?qty*(3+u.levels[0]*2):index===3?qty*4:0;
 const fish=index===1?Math.floor(qty/2)+(perfect?5:0):index===3?Math.floor(qty/3):0;
 const crystal=index===2?qty*(2+Math.floor(m.depth*.8)):index===3?qty*(1+Math.floor(m.depth*.4)):0;
 u.wood=Math.min(1e9,u.wood+wood);u.earned=Math.min(1e9,u.earned+wood);g.addFish(fish);
 m.crystal+=crystal;m.mined+=crystal;
 if(index===3)v.bonus=Math.min(90,v.bonus+4*n);
 v.runs[index]++;v.best=Math.max(v.best,n);v.load+=n;
 v.rest=12;v.trip=null;
 g.lastTrain={index,n,perfect,wood,fish,crystal};
 g.send('arrival',g.lastTrain);
}
return {chapters,departures,defaults,load,progress,claim,can,launch,through,tick,lane};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryRail;
