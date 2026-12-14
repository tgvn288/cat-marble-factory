/* The last train, unlocked with the final letter. The snapshot painter
   is also available before the finale, from the station and record pages. */
const FactoryFestival=(()=>{
'use strict';
const scenes=[
 ['晚风车站','sun','晚霞是今天的末班车票。'],
 ['夜班星灯','star','最后一盏灯，留给来接班的小猫。'],
 ['海边小站','shell','潮水退去，原来铁轨一直通向大海。'],
 ['雪夜来信','snow','这场雪能把每一只爪印都留下来。'],
 ['花见小径','heart','我们在同一棵树下，等过好多个春天。'],
 ['银河尽头','orbit','挥挥手，整座小镇都在发光。']
];
const script=[
 ['晚风车站',0,'橘子','把钥匙给我一下。','咔哒。原来它开的是驾驶室的门。'],
 ['紫藤高架',1,'灯芯','夜班那边说，今天愿意早一点下班。','大家要把一路的灯都点上。'],
 ['鲸歌海峡',2,'海盐','船开得太慢，鲸鱼们等不及了。','瞧，它们沿着铁轨游过来啦！'],
 ['白雪隧道',3,'小雪','你听，车轮经过这里的时候，','声音和第一颗弹珠掉下来时一模一样。'],
 ['樱花邮局',4,'薄荷','我把车票埋在老站牌下。','来年春天，这儿说不定会长出一座新车站。'],
 ['星空终点',5,'橘子','十八张车票，十八位乘客。','第十九个位置，一直是给你留的。']
];
const defaults=()=>({post:0,visits:0,panels:[false,false,false,false,false,false],best:0});
function load(v){
 const d=defaults();if(!v)return d;
 d.visits=Number.isInteger(v.visits)?Math.max(0,Math.min(v.visits,1e6)):0;
 d.panels=d.panels.map((_,i)=>v.panels?.[i]===true);
 d.post=Number.isInteger(v.post)&&scenes[v.post]?v.post:0;
 d.best=Number.isInteger(v.best)?Math.min(18,Math.max(0,v.best)):0;return d;
}
const duration=6.25;
const targets=[[[177,133],[395,104],[653,145]],[[239,94],[570,169],[423,102]],[[142,190],[329,110],[672,116]],[[277,136],[615,87],[449,169]],[[201,102],[368,174],[648,133]],[[226,146],[422,93],[561,139]]];
function start(g){
 if(g.s.rail.chapter<12)return false;
 g.parade={index:0,time:0,burst:[],stars:0,mask:0,held:false};
 return true;
}
function shoot(g,x,y){
 const f=g.parade;if(!f)return;
 let j=targets[f.index].findIndex(([xx,yy],i)=>!(f.mask&(1<<i))&&Math.hypot(xx-x,yy-y)<=34);
 if(j>=0){
   f.mask|=1<<j;f.stars++;
   if(f.mask===7)g.s.festival.panels[f.index]=true;
 }
 f.burst.push({x,y:y||140,age:0,color:j<0?f.burst.length%5:(f.index+j)%5,id:j});
 if(f.burst.length>12)f.burst.shift();
 g.send('firework',{hit:j>=0,index:f.index});
}
function next(g){
 const f=g.parade;if(!f)return;
 const z=g.s.festival;
 if(f.index===script.length-1){
    z.visits++;z.best=Math.max(z.best,f.stars);
    if(z.visits===1)z.post=5;
    g.send('curtain',{stars:f.stars,first:z.visits===1});return;
 }
 f.time=0;f.index++;f.mask=0;f.burst=[];g.send('whistle',{index:f.index});
}
function tick(g,dt){
 const f=g.parade;if(!f||f.held)return;
 for(let i=f.burst.length-1;i>=0;i--){if((f.burst[i].age+=dt)>=1.4)f.burst.splice(i,1)}
 f.time+=dt;if(f.time>=duration)next(g);
}
return {scenes,script,targets,duration,load,defaults,start,shoot,next,tick};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryFestival;
