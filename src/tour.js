/* The flower parade is carried on top of the player's actual pinboard.
   The three acts use the shooter's gates, an independent cart, and a
   moving launcher. The event clock only advances with the cabinet. */
const FactoryTour=(()=>{
'use strict';
const routes=['暖阳花街','银月花都','海风花港'];
const floats=[
 ['向日葵号','sun','花瓣直落，适合熟悉三幕操作。'],
 ['菠萝冰沙','leaf','绿叶花球会在空中左右摆动。'],
 ['蜜糖帆船','shell','花球乘着东风，落点偏右。'],
 ['霓虹转盘','disc','尾声的车速会忽快忽慢。'],
 ['流星许愿','star','星星花球下落前会短暂停留。'],
 ['落日焰火','power','最亮的金色花球落得更快。'],
 ['月桂曲奇','cookie','曲奇会弹起一次，再落入车里。'],
 ['竹林小调','leaf','花球左右飘摇，摆幅比日班大。'],
 ['雪境旅馆','snow','收花车在冰上要提前转向。'],
 ['百盏灯笼','balloon','后半场灯笼加速落下。'],
 ['银河旋涡','orbit','星云会将落花传到镜像位置。'],
 ['星冠假面','crown','尾声车速起伏，金色花球加速。'],
 ['风铃信使','fan','一阵左风，一阵右风。'],
 ['珍珠贝壳','shell','珍珠在轨道上连续弹两下。'],
 ['橙花果园','citrus','成熟的金果会先慢后快。'],
 ['水母摇篮','jelly','水母向两侧摆动，顺着它的影子走。'],
 ['藏宝花车','treasure','落点要到花球接近半程时才显示。'],
 ['海神灯塔','beacon','风向轮换，尾声车速也会起伏。']
];
const words=['追花门','接花球','送花束'];
const defaults=()=>({scores:Array(18).fill(0),runs:0,rare:0,finales:0,trail:-1,pick:0,trip:null});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const targets=k=>[16+Math.floor(k/3),30+Math.floor(k/2),42+Math.floor(k/2)];
const grade=(k,n)=>targets(k).filter(o=>n>=o).length;
const medals=v=>v.scores.reduce((m,z,k)=>m+grade(k,z),0);
const decorated=(v,k)=>v.scores.slice(k*6,k*6+6).filter((q,i)=>q>=targets(k*6+i)[0]).length;
const unlocked=(s,k)=>Number.isInteger(k)&&!!floats[k]&&s.unlocked>0&&k%6<=[s.seen,s.nightSeen,s.seaSeen][Math.floor(k/6)];
const busy=s=>!!s.tour.trip&&!s.tour.trip.sleep;
const total=a=>2*a.bloom+a.harvest+a.gilt+2*a.sent;
function make(k,loop){
 return {k,loop,act:0,bloom:0,harvest:0,gilt:0,sent:0,t:0,intro:1.8,mask:0,cart:270,aim:270,cool:0,found:0,sleep:false};
}
function load(src,s){
 const v=defaults();if(!src)return v;
 const n=(x,m)=>Number.isFinite(x)?clamp(x,0,m):0;
 const int=(x,m=1e7)=>Math.floor(n(x,m));
 v.scores=v.scores.map((_,i)=>int(src.scores?.[i],54));
 v.runs=int(src.runs);v.rare=int(src.rare);v.finales=int(src.finales);v.pick=int(src.pick,17);
 if([0,1,2].includes(src.trail)&&decorated(v,src.trail)===6)v.trail=src.trail;
 const q=src.trip;
 if(q&&unlocked(s,q.k)&&Number.isInteger(q.act)&&q.act>=0&&q.act<=2){
   const a=make(q.k,int(q.loop,6));
   for(const [key,m] of Object.entries({act:2,bloom:8,harvest:14,gilt:8,sent:8,mask:255,found:16383}))a[key]=int(q[key],m);
   a.t=n(q.t,duration(a));a.intro=n(q.intro,1.8);a.aim=clamp(n(q.aim,458),82,458);a.cart=clamp(n(q.cart,458),82,458);
   a.cool=n(q.cool,1);a.sleep=true;v.trip=a;
 }
 return v;
}
function refresh(g){
 const v=g.s.tour;g.petals=medals(v);
 g.worth*=1+.035*g.petals+.05*v.finales;
 if(g.petals>=12)g.townHeat*=1.18;
 if(g.petals>=24)g.baseCount+=2;
 if(g.petals>=36)g.goldMultiplier+=4;
 if(g.petals>=48)g.idleFactor*=1.22;
 if(g.petals===54)g.worth*=2;
}
const speed=a=>1+.012*a.k+.05*a.loop;
const rhythm=a=>1.95/speed(a);
const gap=a=>1.05/speed(a);
const duration=a=>a.act===0?rhythm(a)*8:a.act===1?gap(a)*13+2.2:16;
const position=a=>Math.min(7,Math.floor(a.t/rhythm(a)));
function lane(a,j){
 const list=[[1,0,2,1,2,0,1,0],[0,1,0,2,1,0,2,1],[2,0,1,2,1,0,2,0],[0,2,0,1,2,1,0,2],[1,2,0,1,0,2,1,2],[2,1,2,0,1,0,2,0]];
 return list[(a.k+a.loop*3)%6][j%8];
}
function aim(a){return lane(a,a.act===2?a.sent:position(a))}
function track(a){
 let f=a.t*(.326+.001*a.k+.012*a.loop);
 if([3,11,17].includes(a.k))f+=.052*Math.sin(3.2*a.t);
 f=(f+.2)%1;
 return 62+416*(1-Math.abs(f*2-1));
}
const radius=a=>70-.8*a.k-2*a.loop;
const width=a=>52+(a.bloom>=4?9:0)+(a.bloom===8?6:0);
function drop(a,j){
 const gold=((j*5+2)%14)<a.bloom;
 let v=(a.t-j*gap(a))/(1.84/speed(a));
 if(v<0)return null;
 const k=a.k,sign=j%2?1:-1;
 if(gold&&(k===5||k===11))v*=1.22;
 const n=Math.min(1,v),f=n*Math.PI;
 const path=[[1,0,1,2,1,2,1,0,1,2,1,0,1,0],[1,2,1,0,1,0,1,2,1,0,1,2,1,2],[1,2,1,0,2,1,0,1,0,2,1,0,1,2]][Math.floor(k/6)];
 let x=270+133*(path[j]-1),y=.34*n+.66*n*n;
 if(k===1||k===7||k===15)x+=sign*Math.sin(f*2)*(k===1?48:k===7?76:97);
 if(k===2)x+=57*n;
 if(k===4)y=n**2.5;
 if(k===6)y=n-.36*Math.abs(Math.sin(f*1.5))*Math.sin(f);
 if(k===8)x+=sign*24*n;
 if(k===9||k===14&&gold)y=n**2.15;
 if(k===10&&n>=.46)x=540-x;
 if(k===12||k===17)x+=sign*78*n;
 if(k===13)y=n-.27*Math.abs(Math.sin(f*3))*Math.sin(f);
 const target=clamp(k===10&&n<.46?540-x:k===12||k===17?x+sign*78*(1-n):k===1||k===7||k===15?270+133*(path[j]-1):k===2?x+57*(1-n):x,62,478);
 return {x:clamp(x,60,480),y:133+199*clamp(y,0,1),target,n,gold,blind:k===16&&n<.39};
}
function start(g,k,loop=false){
 const s=g.s,v=s.tour;
 if(loop){
   if(!v.scores.every((q,i)=>grade(i,q)))return false;
   k=(v.finales*7+2)%18;
 }
 if(!unlocked(s,k)||v.trip||s.isles.flight||s.hatch.active||s.rail.trip||s.diner.active)return false;
 v.pick=k;v.trip=make(k,loop?Math.min(6,1+Math.floor(v.finales/3)):0);
 g.floral={};g.send('tourStart',{k});return true;
}
function pause(g,on=true){
 const a=g.s.tour.trip;
 if(!a||!on&&(g.s.hatch.active||g.s.isles.flight||g.s.diner.active||g.s.rail.trip))return false;
 if(!on)a.intro=Math.max(a.intro,1.12);
 a.sleep=on;g.floral={};g.changeDelay=3.5;return true;
}
function gate(g,i){
 const a=g.s.tour.trip;
 if(!a||a.sleep||a.act!==0||a.intro||aim(a)!==i)return;
 const mark=1<<position(a);if(a.mask&mark)return;
 a.mask|=mark;a.bloom++;
 g.send('tourHit',{x:g.gates[i].x,y:150,n:a.bloom});
}
function toss(g){
 const a=g.s.tour.trip;
 if(!a||a.sleep||a.act!==2||a.intro||a.cool||a.sent>=8)return;
 const i=aim(a),x=track(a),dest=g.gates[i].x;
 const win=Math.abs(x-dest)<=radius(a);
 a.cool=win?.23:.39;
 const f=g.floral||(g.floral={});
 f.throw={when:a.t,hit:win,x,dest};
 if(win){a.sent++;g.send('tourHit',{x:dest,y:153,n:a.sent})}
 else g.send('tourMiss',{});
}
function finish(g){
 const s=g.s,v=s.tour,a=v.trip,k=a.k,score=total(a),best=v.scores[k],stars=grade(k,score);
 v.runs++;v.scores[k]=Math.max(best,score);v.rare+=a.gilt;
 const up=stars-grade(k,best),lap=a.loop>0&&stars>0;
 const fish=stars?2+2*stars:0,stardust=Math.max(0,up)+(lap?1:0);
 if(lap)v.finales++;
 if(stardust){s.sky.total+=stardust;s.sky.stars+=stardust}
 if(fish)g.addFish(fish);
 let trail=-1;
 const row=Math.floor(k/6);
 if(stars&&!grade(k,best)&&decorated(v,row)===6){v.trail=row;trail=row}
 g.tourResult={...a,score,stars,up,lap,fish,stardust,trail,record:score>best};
 v.trip=null;
 g.refresh();g.motion();g.changeDelay=3.5;
 g.send('tourEnd',g.tourResult);
}
function tick(g,dt){
 const a=g.s.tour.trip;
 if(!a||a.sleep)return;
 if(a.intro){a.intro=Math.max(0,a.intro-dt);return}
 a.t+=dt;
 if(a.act===1){
   const d=clamp(a.aim,82,458)-a.cart,speed=a.k===8?358:567;
   a.cart+=clamp(d,-speed*dt,speed*dt);
   for(let j=0;j<14;j++){
     if(a.found&(1<<j)||a.t<j*gap(a))continue;
     const o=drop(a,j);
     if(o.n<1)continue;
     a.found|=1<<j;
     if(Math.abs(o.x-a.cart)<=width(a)){
       a.harvest++;if(o.gold)a.gilt++;
       g.send('tourHit',{x:o.x,y:o.y,n:a.harvest,rare:o.gold});
     }else g.send('tourMiss',{});
   }
 }
 if(a.act===2)a.cool=Math.max(0,a.cool-dt);
 if(a.t>=duration(a)||a.sent===8){
   if(a.act===2){finish(g);return}
   a.act++;a.t=0;a.intro=1.8;g.send('tourAct',{act:a.act});
 }
}
return {routes,floats,words,defaults,targets,grade,medals,unlocked,decorated,busy,load,refresh,total,rhythm,duration,position,lane,aim,track,radius,width,drop,start,pause,gate,toss,tick};
})();
if(typeof module!=='undefined')module.exports=FactoryTour;
