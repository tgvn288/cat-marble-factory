const FactoryPondView=(()=>{
'use strict';
const P=FactoryPond;
const {ink,white,ivory,mint,aqua,gold,dim,muted,red,lavender,orange}=FactoryPixels.colors;
const {short}=FactoryGame;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap}){
 const {g,box,panel,plate,inset,edge,bar,cat,clip,label,icon,num,art,slice,alpha,sparkle,tick}=p;
 const lengths=n=>(n/10).toFixed(1)+' 厘米';
 function fish(k,t,x,y,w=40,turn=false){
   if(turn){g.save();g.translate(2*Math.round(x),0);g.scale(-1,1)}
   slice('fishbook',40*k,Math.floor(t*3.4+k)%2*32,40,32,x-w*.5,y-w*.4,w,w*.8);
   if(turn)g.restore();
 }
 function line(x,y,a,b,c,width=1){
   const n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
   for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,width,width,c);
 }
 function wave(x,y,r,c){
   box(x-r+3,y-2,Math.max(1,r*2-6),1,c);box(x-r+3,y+3,Math.max(1,r*2-6),1,c);
   for(const dx of [-1,1]){
     box(x+(r-2)*dx,y-1,2,1,c);box(x+(r-2)*dx,y+2,2,1,c);
     box(x+r*dx,y,2,2,c);
   }
 }
 function water(t){
   const s=game.s,v=s.pond,a=game.pool,k=v.lake;
   const free=['idle','done','lost'].includes(a.phase),fishing=a.phase==='reel';
   const target=P.ripple(game),points=[[164,256],[285,278],[410,300]];
   const [cx,cy]=points[a.lane];
   art('lake'+k,36,77);
   clip(36,77,468,337,()=>{
     zone(fishing?'reel':'pondView',36,77,468,337,'',fishing);
     for(let i=0;i<20;i++){
       const x=37+(t*(4+i%4)+i*73)%466,y=225+(i*83)%174;
       alpha(.26+.21*Math.sin(t*3+i),()=>box(x,y,8+i%9,1,'#fffcca'));
       if(i%4===0)sparkle(x,y,1+Math.round(.6*Math.sin(i*4+t*2)),white);
     }
     for(let n=0;n<6;n++){
       const f=(n*179+t*(9+2*n))%1030,dx=500-Math.abs(f-515);
       const y=253+(n*39)%129+Math.sin(t+n)*4;
       alpha(.22,()=>fish(k*5+Math.min(n%4,2),t,36+dx,y,26+n*3,f<515));
     }
     for(let j=0;j<15;j++){
       const x=38+(31*j+t*8)%465,y=80+(j*27+t*(6+j%3))%117;
       if(k===3)box(x,y,2,2,white);
       if(k===2&&s.prefs.motion)alpha(.5+.42*Math.sin(t*2+j),()=>sparkle(x,y+27,2,gold));
       if(k===0&&j%3===1){box(x,y,3,2,'#fff5ab');box(x+3,y-1,2,2,'#a2d355')}
     }
     if(k===0){
       for(let i=0;i<8;i++){
         const r=t*.66+Math.PI*i/4;
         line(374,206,374+18*Math.cos(r),206+18*Math.sin(r),'#714448',2);
         box(371+18*Math.cos(r),204+18*Math.sin(r),6,4,'#f8c273');
       }
       panel(371,203,7,7,'#995447',2);box(372,204,3,2,gold);
     }
     cat(s.cat,fishing?2:Math.floor(1.7*t)%2,true,51,158,57);
     const up=fishing?Math.round(3*Math.sin(a.t*17)):a.phase==='cast'?Math.round(23*Math.sin(Math.PI*Math.min(1,a.t/.48))):0;
     const xx=149,yy=159+up;
     line(89,200,xx-22,yy+4,ink,4);line(xx-22,yy+4,xx,yy,ink,3);
     line(89,200,xx-22,yy+4,'#ed974d',2);line(xx-22,yy+5,xx,yy+1,'#ffde86');
     if(free){
       line(xx,yy+1,xx,yy+28,ivory);
       panel(xx-2,yy+25,6,10,ink,2);box(xx-1,yy+26,4,7,red);box(xx-1,yy+29,4,3,white);
       for(let i=0;i<3;i++){
         const [x,y]=points[i],id='castLane'+i;
         const hot=zone(id,x-54,y-28,108,76,'点这里直接抛竿');
         const lit=target.lane===i,rare=lit&&v.caught[k*5+i]>0;
         const choose=a.lane===i,hue=rare?(target.royal?'#ff94ee':gold):choose?mint:'#a6ddf6';
         wave(x-1,y,29,hue);
         const rr=(t*1.25+i/3)%1;
         alpha(1-rr,()=>wave(x-1,y+1,29+Math.floor(rr*18),hue));
         if(rare){
           sparkle(x-36,y-6,3,white);sparkle(x+30,y+5,Math.floor(t*4)%2+2,gold);
           if(target.royal){wave(x-1,y-3,34,mint);wave(x-1,y+5,39,gold)}
           bar(x-25,y+10,50,7,target.time,target.royal?'rose':'honey');
         }
         const idFish=k*5+(rare?(target.royal?4:3):i);
         if(v.caught[idFish])fish(idFish,t,x,y-4+Math.sin(t*4+i)*2,37);
         else{
           panel(x-14,y-9,25,12,'#1b245fba',5);tick(x+10,y-4,5,'#1b245fba','l');
           num('?',x,y-8,1,white,'center');
         }
         const py=y+19;
         panel(x-45,py,90,22,ink,3);panel(x-44,py+1,88,18,choose||hot?'#e7ab4f':'#362441',2);
         label((i+1)+' '+(rare?target.royal?'鱼王出现':'金色涟漪':P.lanes[i]),x,py+10,11,choose||hot?ink:hue,'center',choose||hot?null:ink,true);
         if(choose)tick(x,y-21+Math.sin(t*5),5,white,'d');
       }
       modalButton('cast',111,365,318,37,'抛竿到'+P.lanes[a.lane]+'   ·   空格','honey','angler',a.phase!=='idle'&&a.t<.46);
     }else{
       const frac=Math.min(1,a.t/.38),frac2=fishing?1:frac;
       const fx=xx+(cx-xx)*frac2+(fishing?Math.round(18*(a.fish-.5)):0);
       const fy=yy+(cy-yy)*frac2-56*Math.sin(Math.PI*frac2)+3*Math.sin(t*4)+(fishing?6:0);
       line(xx,yy,fx,fy,'#fff4cd');
       if(frac2===1)wave(fx,fy+6,16+Math.round(4*Math.sin(t*7)),white);
       panel(fx-4,fy-7,10,15,ink,3);box(fx-2,fy-6,6,11,'#ff6253');box(fx-2,fy-1,6,5,ivory);box(fx-1,fy-5,2,1,white);
       if(fishing){
         fish(a.i,t,fx-4,fy+18,48,a.fish>.5);
         for(let q=0;q<8;q++){
           const z=(a.t*2.1+q/8)%1;
           box(fx+Math.cos(3*q)*26*z,fy+3-22*Math.sin(Math.PI*z),2,2,'#e0ffff');
         }
         const cw=373,ctrlX=83;
         panel(58,325,424,80,'#211731ed',5);
         label('按住向右  ·  松开向左，让鱼留在绿色框内',270,338,12,ivory,'center',ink,true);
         inset(ctrlX-3,351,cw+6,27,'#211a34','#7d6592');
         const mx=ctrlX+Math.round((a.pos-a.half)*cw),wd=Math.ceil(2*a.half*cw);
         panel(mx,353,wd,22,a.inZone?'#43bd79':'#257666',3);
         stroke(mx,353,wd,22,a.inZone?'#b5ff8d':mint,2);
         tick(mx+6,364,4,white,'r');tick(mx+wd-6,364,4,white,'l');
         fish(a.i,t,ctrlX+cw*a.fish,364,34);
         bar(ctrlX,382,312,14,a.load,a.load<.14?'rose':'honey');
         label(Math.ceil(11-a.t)+' 秒',451,389,11,white,'right',ink,true);
       }else{panel(192,352,156,31,'#271e39e8',4);label('等鱼上钩…',270,367,13,ivory,'center',ink,true)}
     }
     if(a.phase==='done'){
       const z=a.reward,sy=91+Math.floor(Math.max(0,1-a.t*5)*-8);
       panel(174,sy,308,94,'#18142df3',5);stroke(176,sy+2,304,89,z.first?gold:'#947191');
       fish(a.i,t,219,sy+42+Math.sin(t*3)*2,80);
       label((z.first?'新发现  ':z.big?'新纪录  ':'')+P.list[a.i][0],262,sy+20,14,z.first?gold:white,'left',ink,true);
       label(lengths(a.length)+(z.perfect?'   完美收线！':'   连钓 '+a.combo+' 次'),262,sy+41,11,mint,'left',ink);
       icon('fish',261,sy+53,22);num('+'+z.fish,287,sy+61,1,aqua);
       icon('lumber',333,sy+53,22);num('+'+z.wood,359,sy+61,1,gold);
       if(z.stars){icon('starbit',405,sy+53,22);num('+'+z.stars,431,sy+61,1,lavender)}
     }else{
       const line1=fishing?'咬钩了！按住空格或左键收线':a.phase==='lost'?'溜走啦！松开再按就能继续':a.phase==='cast'?'看见浮标下沉就准备收线':'选水域  ·  点击涟漪或按空格抛竿';
       panel(126,87,288,27,'#211734df',3);
       label(line1,270,100,13,fishing?gold:ivory,'center',ink,true);
     }
   });
   art('frame',19,63);
   panel(176,411,189,17,ink,3);label('连钓 '+a.combo+'    ·    纪录 '+v.best,270,419,11,gold,'center');
 }
 function yard(t){
   const s=game.s,v=s.pond,a=game.pool,j=v.lake,busy=a.phase==='cast'||a.phase==='reel',n=P.kinds(v);
   edge(532,63,250,78,false);slice('lake'+j,79,34,322,98,536,67,242,68);
   panel(542,73,166,52,'#211631e6',3);
   icon('angler',547,81,32);label(P.lakes[j][0],587,88,15,gold,'left',ink,true);
   label('本地收集 '+P.local(v)+' / 5 种',587,110,11,ivory);
   modalButton('leavePond',718,81,50,39,'返回','honey');
   art('panel',532,148);
   const x=545,y=158,w=223;
   for(let i=0;i<4;i++){
     const def=P.lakes[i],locked=!P.unlocked(v,i),xx=x+i%2*114,yy=y+(i>>1)*34;
     modalButton('lake'+i,xx,yy,109,30,locked?P.need[i]+' 种开放':def[0],i===j?'honey':'purple',locked?'lock':def[1],busy||locked);
   }
   inset(x,y+72,w,55,'#28203e');
   for(let m=0;m<5;m++){
     const k=j*5+m,xx=x+22+m*44;
     if(v.caught[k])fish(k,t,xx,y+95,40);
     else{
       alpha(.28,()=>fish(k,t,xx,y+95,40));
       num('?',xx,y+91,1,white,'center');
     }
     label(['浅滩','河心','深水','金纹','鱼王'][m],xx,y+114,10,v.caught[k]?mint:dim,'center');
   }
   const tip=P.king(v)?P.local(v)===5?'鱼王已入册，彩纹还会回来。':'瞄准彩色涟漪，鱼王出现啦！':P.local(v)>=3&&!v.caught[j*5+3]?'点金色涟漪，找第四种鱼。':'先钓前三种鱼，再找金色涟漪。';
   label(tip,x+3,y+141,11,ivory,'left',ink,false,218);
   const cost=P.prices[v.rod];
   icon('lumber',x+1,y+152,20);num(short(s.village.wood),x+25,y+159,1,gold);
   label('鱼竿 '+(v.rod+1)+' 级 · 绿框更宽',x+w-3,y+163,11,dim,'right');
   modalButton('rodUp',x,y+178,w,34,cost?'升级鱼竿  '+cost+' 木材':'鱼竿已满级','green','angler',busy||!cost||s.village.wood<cost);
   modalButton('fishBook',x,y+218,131,36,'图鉴 '+n+'/20','teal','book',busy);
   modalButton('pondTown',x+136,y+218,86,36,'猫镇','purple','town');
   panel(11,431,779,18,'#251c36f5',3);
   label('1 / 2 / 3 选落点   ·   空格抛竿，按住收线   ·   9 返回   ·   工厂持续生产',23,440,11,ivory);
   label('图鉴每分钟 +'+P.yieldRate(v)+' 鱼干',777,440,11,mint,'right',ink,true);
 }
 function pond(t){water(t);yard(t)}
 function book(t){
   const v=game.s.pond,n=P.kinds(v),[x,y,w]=windowFrame('河畔水族馆','angler',673,417);
   label('收集 '+n+' / 20    ·    已钓到 '+P.score(v)+' 条',x+196,y-26,12,ivory,'left',ink);
   label('鱼干 +'+P.yieldRate(v)+' / 分',x+w-43,y-26,12,aqua,'right',ink,true);
   let show=ui.fishIndex??0;
   for(let i=0;i<20;i++){
     const j=Math.floor(i/5),xx=x+86*(i%5),yy=y+j*74,have=v.caught[i];
     const high=zone('fishIndex'+i,xx,yy,82,70,'');
     if(high)show=i;
     inset(xx,yy,82,70,have?['#213744','#472d46','#3a2449','#252d55'][j]:'#262137',high||ui.fishIndex===i?gold:have?'#648885':'#56435e');
     alpha(have?1:.18,()=>fish(i,t,xx+41,yy+25+2*Math.sin(t*2+i),51));
     if(!have)num('?',xx+41,yy+21,1,white,'center');
     label(have?P.list[i][0]:P.lakes[j][0],xx+41,yy+55,11,have?ivory:muted,'center',ink,!!have);
   }
   const j=Math.floor(show/5),have=v.caught[show],xx=x+436;
   inset(xx,y,207,291,'#261f3a');
   const yy=y+8;
   slice('lake'+j,108,29,255,171,xx+7,yy,193,126);
   panel(xx+11,yy+5,102,21,'#1d1733d9',3);label(P.lakes[j][0],xx+62,yy+16,12,ivory,'center',ink,true);
   alpha(have?1:.25,()=>fish(show,t,xx+104,yy+72+4*Math.sin(t*2),117));
   label(have?P.list[show][0]:'还没遇见',xx+104,yy+145,16,have?gold:dim,'center',ink,true);
   label(have?lengths(v.record[show])+'   ·   '+have+' 条':P.lakes[j][2],xx+104,yy+169,12,mint,'center',ink,true);
   const desc=have?P.list[show][2]:P.methods[show%5];
   const split=desc.length<=15?desc.length:Math.ceil(desc.length/2);
   for(let i=0;i<2;i++)label(desc.slice(i*split,i*split+split),xx+104,yy+198+i*19,12,ivory,'center');
   modalButton('fishHere'+j,xx+15,yy+236,177,35,P.unlocked(v,j)?'前往'+P.lakes[j][0]:P.lakes[j][2],'honey','angler',!P.unlocked(v,j));
   label('每发现一种鱼，每分钟自动收获 0.25 鱼干。',x+3,y+312,12,aqua,'left',ink,true);
   label('每处水域集齐 5 种会送星砂。钓鱼不消耗鱼饵，扩建保留图鉴。',x+3,y+332,11,dim);
   modalButton('close',x+w-146,y+300,146,38,'继续钓鱼','green');
 }
 return {pond,book};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryPondView;
