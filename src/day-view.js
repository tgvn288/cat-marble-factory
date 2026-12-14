const FactoryDayView=(()=>{
'use strict';
const D=FactoryDay,F=FactoryGame;
const {ink,white,gold,mint,red,ivory,dim,muted,aqua,lavender,orange}=FactoryPixels.colors;
const lane=['左','中','右'];
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap}){
 const {panel,box,icon,slice,bar,alpha,tick,sparkle,clip,num,label,inset,cat,edge}=p;
 function deco(t,front){
   const s=game.s,v=s.daylight,k=s.stage,n=v.left[k],h=s.stageTime;
   if(!D.normal(s))return;
   if(!front){
     if(k===4){
       for(let j=0;j<62;j++){
         const a=j*.1014+h*.31;
         box(270+145*Math.cos(a),207+23*Math.sin(a),j%5?1:2,2,'#98b1ff83');
       }
       glow(game.moonX-20,game.moonY-20,40,40,n?gold:lavender,.49,11);
     }
     if(n&&s.prefs.motion){
       for(let j=0;j<17;j++){
         const x=48+(j*151)%439,y=358-((h*(21+2*j)+j*51)%249);
         const col=[gold,mint,aqua,'#ff78ca',white,'#ff8740'][k];
         alpha(.65,()=>{if(j%4===0)sparkle(x,y,2,col);else box(x,y,2,k===5?8:3,col)});
       }
     }
     return;
   }
   if((!k||k===5)&&!n){
     if(!k&&s.stats.seconds<3)return;
     const id=k?2*(v.forge%2):D.nextGate(v),gate=game.gates[id];
     if(s.bellGate!==id){
       const x=gate.x+gate.w/2-5,y=166;
       const hue=k?orange:gold;
       glow(x-7,y-7,15,15,hue,.48,5);
       icon(k?'power':'sun',x-10,y-11,20);
       tick(x-17,y-1,3,hue,'r');
     }
   }
   if(k===1){
     for(let j=0;j<2;j++){
       const x=112+j*316,r=v.seed[j],u=n?1:r;
       const y=344-12*u;
       box(x-1,y,3,362-y,mint);
       for(let a=0;a<Math.floor(u*4);a++){
         const yy=354-a*5,dx=a%2?1:-1;
         box(x+dx*5-4,yy,8,3,'#4ec777');box(x+dx*7-2,yy-2,4,2,'#bffb79');
       }
       if(n||r===1){icon('citrus',x-12,y-14,24);sparkle(x+12,y-11,3,gold)}
       else icon('leaf',x-9,y-9,18);
       panel(x-8,350,17,9,'#ac4d3d',2);box(x-9,350,19,3,'#f5934a');
       bar(x-33,358,66,9,u,n?'honey':'green');
     }
   }
   if(k===2){
     const px=n?62+(v.side?(1-n/7):n/7)*416:85+370*(1-v.side);
     const y=341+Math.round(1.7*Math.sin(h*3));
     slice('boat',0,0,64,42,px-19,y-10,39,26);
     if(!n)bar(px-32,358,64,9,v.load,'blue');
     else{
       for(let j=-1;j<=1;j++){
         const i=game.shipAt+j;if(i<0||i>8)continue;
         tick(62+52*i,359,5,aqua,'d');
       }
     }
   }
   if(k===3){
     const i=D.current(h),xx=62+52*i;
     for(let j=0;j<3;j++){
       const x=xx-14+j*14;
       panel(x-5,345,11,11,ink,3);
       panel(x-3,347,7,7,j<v.disco||n?'#ff799c':'#6b4166',2);
       if(j<v.disco||n)box(x-2,348,4,2,'#fff5bb');
     }
     tick(xx,360,4,white,'d');box(xx-21,374,42*(1-(h%3)/3),2,'#ff7bae');
   }
   if(k===4){
     const xx=game.moonX,yy=game.moonY;
     for(let j=0;j<61;j++){
       const a=j*.103+h*1.3;
       box(xx+28*Math.cos(a)-1,yy+28*Math.sin(a)-1,3,3,n?gold:lavender);
     }
     for(let j=0;j<6;j++){
       const a=j*Math.PI/3+h*.89;
       const x=xx+28*Math.cos(a),y=yy+28*Math.sin(a);
       panel(x-4,y-4,9,9,ink,3);panel(x-2,y-2,5,5,j<v.orbit||n?gold:'#695c8e',1);
     }
     if(n)num('×4',xx,yy-3,1,gold,'center');
   }
 }
 function status(t){
   const s=game.s,v=s.daylight,k=s.stage;
   if(!D.normal(s)||(!k&&!s.cycle&&s.stats.seconds<3))return;
   const time=v.left[k],def=D.skills[k];
   const x=s.aim<212?279:s.aim>312?149:379,y=89;
   const id=zone('dayRules',x,y,116,24,'查看车间玩法  ·  '+def[0]);
   panel(x,y,116,24,ink,4);panel(x+1,y+1,114,20,id?'#745058':time?'#7f4539':'#332943',3);
   icon(def[1],x+1,y+1,21);
   const hint=['瞄'+lane[D.nextGate(v)]+'门 '+v.relay+'/3','两侧花盆 '+Math.floor(50*(v.seed[0]+v.seed[1]))+'%',(v.side?'左':'右')+'船 '+Math.floor(100*v.load)+'%','头奖 '+v.disco+'/3','月环 '+v.orbit+'/6',(v.forge%2?'右':'左')+'门 '+v.forge+'/6'][k];
   const gain=['下门 +2','连发 ×2','追船 ×18','下门 ≥12','月环 ×4','金珠 ×3'][k];
   label(time?gain+' '+Math.ceil(time)+'s':hint,x+25,y+10,11,time?gold:ivory,'left',ink,true,76);
   num('?',x+106,y+6,1,id?white:gold,'center',ink);
   if(time||k===5&&v.wait)box(x+5,y+18,106*(time?time/def[5]:v.wait/4.5),2,time?gold:orange);
 }
 function rules(t){
   const s=game.s,v=s.daylight,k=ui.workTip??s.stage,def=D.skills[k];
   const [x,y,w]=windowFrame('日班机关图册','sun',580,344);
   label('第 '+(k+1)+' 站   ·   '+F.stops[k].name,x+w-52,y-26,12,gold,'right',ink,true);
   for(let i=0;i<6;i++){
     const xx=x+i*92,hot=zone('workTip'+i,xx,y,88,61);
     inset(xx,y,88,61,i===k?'#6b4646':hot?'#483957':'#2c2139',i===k?gold:'#76546d');
     icon(D.skills[i][1],xx+29,y+4,29);
     label(F.stops[i].name,xx+44,y+45,11,i===k?gold:ivory,'center',ink,true);
   }
   const sy=y+68;
   inset(x,sy,w,132);
   slice('stops',0,k*76,250,72,x+6,sy+6,130,54);
   cat(k,Math.floor(t*1.65)%2,true,x+34,sy+24,76);
   label('触发 '+F.short(v.count[k])+' 次',x+70,sy+113,11,mint,'center',ink,true);
   label(def[0],x+153,sy+23,16,gold,'left',ink,true);
   label(def[2],x+153,sy+49,12,white,'left',ink,false,w-160);
   label(def[3],x+153,sy+73,12,mint,'left',ink,false,w-160);
   label(F.stops[k].desc,x+153,sy+106,11,dim,'left',null,false,w-160);
   label('用 Z / X / C 锁定左、中、右门，按住空格加速。',x+2,y+222,12,ivory);
   label('食堂、列车、扭蛋、空岛和巡演期间暂停日班机关。',x+2,y+246,11,dim);
   modalButton('close',x+w-134,y+212,132,42,'继续生产','green');
 }
 return {status,rules,deco};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryDayView;
