const FactorySea=(()=>{
'use strict';
const route=[
 {name:'风车港',cat:'海盐',mark:'fan',desc:'让风轮转起来。每点亮一片叶子，下层三扇门倍率都加 1。',bins:[2,4,2,3,7,3,2,4,2],gravity:322,hue:'#82f5e7'},
 {name:'珍珠湾',cat:'珍珍',mark:'shell',desc:'跟随开口的贝壳投珠，合上时吐出一串金珠。',bins:[3,2,4,3,6,3,4,2,3],gravity:286,hue:'#ffb9d6'},
 {name:'橘子岛',cat:'柚子',mark:'citrus',desc:'瞄准橙子所在的门，收齐一筐可让加法门的数字变成 3 倍。',bins:[3,3,6,2,7,2,6,3,3],gravity:341,hue:'#ffd767'},
 {name:'水母洞',cat:'啵啵',mark:'jelly',desc:'碰触水母让它发光，点亮三只后，弹珠穿越水母时数量翻倍。',bins:[5,3,4,4,9,4,4,3,5],gravity:255,hue:'#e7a2ff'},
 {name:'藏宝船',cat:'金钩',mark:'treasure',desc:'把弹珠投进宝箱收集金币，两侧宝箱都装满，全场开启寻宝。',bins:[7,5,4,3,9,3,4,5,7],gravity:375,hue:'#ffa26a'},
 {name:'鲸歌灯塔',cat:'鲸宝',mark:'beacon',desc:'灯塔扫过的槽有 24 倍收益。命中灯塔弹簧让光束短暂停留。',bins:[6,5,7,5,12,5,7,5,6],gravity:300,hue:'#ffe973'}
];
const pins=[
 [[75,149,-227],[111,-182,270],[65,129,201],[103,156,-244],[71,144,217,270]],
 [[83,151,-214,270],[105,-174,241],[63,-139,218],[95,171,-251],[71,119,188,250]],
 [[64,-133,210],[99,161,-243],[78,154,236],[115,-187,270],[64,150,220,270]],
 [[78,161,-236],[123,-205],[79,-147,208,270],[112,178,246],[65,-132,201,270]],
 [[86,-158,241],[-114,192,270],[62,130,199,261],[94,-159,232],[68,122,191,270]],
 [[73,-137,199,270],[110,174,-236],[66,143,-211],[104,181,251],[70,-155,228,270]]
];
const defaults=()=>({fan:0,slow:0,shell:0,opened:0,pearls:0,citrus:0,juice:0,jelly:0,glow:0,treasure:[0,0],rush:0,beam:0,hold:0,cool:0});
function load(v){
 const u=defaults();
 const read=(n,max)=>Number.isFinite(n)?Math.min(max,Math.max(0,n)):0;
 for(const [k,n] of Object.entries({fan:4,slow:5,shell:1,opened:3,pearls:15,citrus:6,juice:7,jelly:7,glow:6,rush:8,beam:1000,hold:2.5,cool:6})){
   u[k]=read(v?.[k],n);if(['jelly','pearls','citrus'].includes(k))u[k]=Math.floor(u[k]);
 }
 u.treasure=u.treasure.map((a,j)=>read(v?.treasure?.[j],1));return u;
}
function motion(game,id,t){
 const u=game.s.sea;
 switch(id){
   case 0:
     for(let j=3;j<6;j++)game.gates[j].num+=Math.floor(u.fan);
     for(const p of game.specials){
       const mult=p.home<270?1:-1;
       const rad=1.8*t+p.row*1.2;
       p.x=p.home+mult*13*Math.cos(rad);p.y=p.baseY+6*Math.sin(rad);
       p.dx=-23.4*mult*Math.sin(rad);p.dy=10.8*Math.cos(rad);
     }break;
   case 1:
     game.shellIndex=[4,1,7,3,5,0,8,2,6][Math.floor(t/4.1)%9];
     break;
   case 2:
     game.orangeIndex=[0,1,2,0,2,1][Math.floor(t/3.35)%6];
     if(u.juice>0){game.gates[1].num*=3;game.gates[1].kind=3}
     break;
   case 3:
     if(!game.jellies)game.jellies=[{},{},{}];
     for(let j=0;j<3;j++){
       game.jellies[j].x=116+154*j+Math.cos(t*1.65+j*2)*39;
       game.jellies[j].y=202+Math.sin(t*1.9+j)*13;
     }break;
   case 4:
     if(u.rush>0){
       for(let i=0;i<9;i++)game.bins[i]=game.baseBins[i]+6;
     }else for(let i=0;i<9;i++)game.bins[i]=game.baseBins[i];
     break;
   case 5:{
     const z=(u.beam*1.8)%16;game.lightPos=z<8?z:16-z;
     game.litBin=Math.round(game.lightPos);
     for(let i=0;i<9;i++){
       const d=Math.abs(i-game.litBin);
       game.bins[i]=d>1?game.baseBins[i]:(d===0?24:14)+((i===0||i===8)?game.sideBonus:0);
     }
   }break;
 }
}
function tick(g,dt){
 const u=g.s.sea;
 const reduce=k=>u[k]=Math.max(0,u[k]-dt);
 switch(g.s.stage){
   case 0:if(reduce('slow')===0)u.fan=Math.max(0,u.fan-dt*.53);break;
   case 1:
     if(u.opened>0){
       reduce('opened');
       if(u.pearls>Math.ceil(u.opened*5)){
         const x=62+g.shellIndex*52;
         g.balls.push({x,y:119,dy:40,dx:(g.random()-.5)*46,n:g.baseCount,gold:true,mark:false,row:0,age:0,extra:2,pearl:true});u.pearls--;
       }
     }break;
   case 2:reduce('juice');break;
   case 3:reduce('glow');break;
   case 4:reduce('rush');break;
   case 5:
     if(reduce('hold')===0)u.beam=(u.beam+dt)%80;
     reduce('cool');break;
 }
}
function hit(g,b,p){
 const u=g.s.sea,id=g.s.stage;
 if(id===0){
   u.slow=3.5;
   u.fan=Math.min(4,u.fan+.36*b.n/Math.sqrt(g.baseCount));
 }else if(id===5&&p===g.specials[Math.floor(u.beam*.5)%g.specials.length]&&!u.cool){
   u.hold=2.5;u.cool=6;g.send('shine',{x:p.x,y:p.y});
 }
}
function through(g,b,gate){
 const u=g.s.sea;
 if(g.s.stage===2&&!u.juice&&g.gates[g.orangeIndex]===gate){
   u.citrus++;
   if(u.citrus>=6){
     u.citrus=0;u.juice=7;g.send('night',{name:'鲜榨橘汁',icon:'citrus',txt:'7 秒内加法门数字 ×3'});
   }
 }
}
function move(g,b){
 if(g.s.stage!==3||b.jelly||b.y<169||b.y>232)return;
 const u=g.s.sea;
 for(let k=0;k<3;k++){
   const j=g.jellies[k];
   if((j.x-b.x)**2+(j.y-b.y)**2<=23*23){
     b.jelly=true;
     if(u.glow>0)b.n*=2;
     if(!g.warm&&u.glow<=0){
       u.jelly|=1<<k;
       if(u.jelly===7){
         u.jelly=0;u.glow=6;g.send('night',{name:'荧光水母',icon:'jelly',txt:'发光期间穿越水母分球 ×2'});
       }
     }
     return;
   }
 }
}
function land(g,b,i){
 const u=g.s.sea;
 if(g.s.stage===1&&!u.opened&&i===g.shellIndex&&!b.pearl){
   u.shell=Math.min(1,u.shell+b.n/(10*Math.sqrt(g.baseCount)*Math.sqrt(g.speedBase)));
   if(u.shell>=1){
     u.shell=0;u.opened=3;u.pearls=15;
     g.send('night',{name:'珍珠喷泉',icon:'shell',txt:'额外喷出 15 串金珠'});
   }
 }
 if(g.s.stage===4&&u.rush<=0&&(i<3||i>5)){
   const z=i<3?0:1;
   u.treasure[z]=Math.min(1,u.treasure[z]+b.n/(130*g.baseCount*g.speedBase));
   if(u.treasure[0]>=1&&u.treasure[1]>=1){
     u.rush=8;u.treasure=[0,0];g.send('night',{name:'寻宝开始',icon:'treasure',txt:'8 秒全槽 +6，金币再 ×2'});
   }
 }
}
return {route,pins,defaults,load,motion,tick,through,hit,move,land};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactorySea;
