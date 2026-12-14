const FactoryDinerView=(()=>{
'use strict';
const D=FactoryDiner,{short}=FactoryGame;
const {ink,ivory,muted,mint,gold,dim,orange,white,aqua,lavender,red}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,glow,stroke,keycap,press}){
 const {edge,plate,panel,box,icon,slice,alpha,num,label,bar,sparkle,inset,clip,tick}=p;
 function guest(k,f,x,y,w=110){slice('guests',f*110,k*66,110,66,x,y,w,Math.round(w*.6))}
 function stars(n,x,y,size=17){
   for(let i=0;i<3;i++){
     if(i<n)icon('star',x+i*size,y,size);
     else alpha(.23,()=>icon('star',x+i*size,y,size));
   }
 }
 function sign(t){
   const d=game.s.diner,f=d.active;
   const x=32,y=58;
   const over=zone('diner',x,y,120,22,'巨喵食堂 · 给移动的大猫喂糖珠  G');
   panel(x,y+1,120,20,ink,4);panel(x+2,y+2,116,16,over?'#ac4759':'#763b51',3);
   box(x+4,y+2,112,1,'#d86968');
   icon('bowl',x+2,y-1,23);
   label(f?'喂食中':'巨喵食堂',x+26,y+10,11.5,ivory,'left',ink,true,49);
   keycap(x+92,y+3,'G',19,over);
   if(!d.attempts&&d.seen&&Math.sin(t*6)>-.3)sparkle(x+86,y+8,3,gold);
   else if(d.servings)icon(d.grand?'crown':'star',x+76,y+3,14);
 }
 function rails(t){
   const f=game.s.diner.active,r=game.serving;if(!f||!r)return;
   const x=Math.round(r.x),c=62+r.center*52,glint=ratingColor(f);
   const y=295+Math.round(Math.sin(f.elapsed*4)*1.3)+(game.chew>.13?2:0);
   glow(c-74,351,148,12,glint,.56,8);
   if(r.next>=0&&r.left<1.65){
     const z=114+156*r.next;
     panel(z-46,320,92,24,ink,4);
     label('下一站',z-12,332,12,gold,'center',null,true);
     tick(z+22,332,4,gold,'d');tick(z+32,332,4,gold,'d');
     for(let j=0;j<5;j++)box(z-63+27*j,346,18,2,'#ffcf6b');
   }
   if(game.s.prefs.motion)alpha(.32,()=>panel(c-74,346,148,22,'#ffd448',3));
   const pose=D.rating(f)===3?2:game.chew>.12?1:0;
   guest(r.k,pose,x-55,y);
   panel(c-78,357,156,10,ink,3);
   panel(c-76,359,152,5,'#9e474e',2);
   for(let i=-1;i<2;i++){
     const xx=c+52*i,hot=r.flavor===3&&i===0;
     box(xx-23,359,46,5,hot?mint:glint);
     box(xx-23,359,46,2,white);
     for(let n=0;n<4;n++){
       const u=xx-16+10*n;
       box(u,362,4,2,hot?'#158479':'#dc633c');
     }
   }
   for(let s of [-1,1]){
     panel(c+s*70-7,342,15,17,ink,3);
     tick(c+s*70,350+Math.sin(t*7),5,gold,'d');
     if(game.chew>.08&&game.s.prefs.motion)sparkle(x+s*52,315+Math.sin(t*9)*5,3,mint);
   }
 }
 function ratingColor(f){return [gold,mint,aqua,'#ff9ee8'][D.rating(f)]}
 function meter(t){
   const f=game.s.diner.active,r=game.serving;
   const x=532,y=63;
   edge(x,y,250,78,true);
   panel(x+4,y+4,242,68,'#3c263f',4);
   const remaining=D.duration(f)-f.elapsed;
   const rank=D.rating(f),ms=D.milestones(f.goal),left=Math.ceil(remaining);
   icon('bowl',x+6,y+4,26);
   label(f.tour?'满汉喵席':D.menu[r.k].name,x+36,y+17,14,gold,'left',ink,true);
   stars(rank,x+108,y+6,19);
   panel(x+170,y+6,70,22,ink,3);
   num(left+'S',x+205,y+10,2,left<6?red:white,'center',ink,1);
   label(D.flavorText[r.flavor],x+11,y+39,12,aqua,'left',ink,true);
   num(short(f.score)+' / '+short(ms[Math.min(rank,2)]),x+230,y+36,1,white,'right',ink);
   bar(x+9,y+51,232,16,Math.min(1,f.score/ms[2]),rank===3?'teal':'honey');
   for(let i=0;i<2;i++){
     const xx=x+10+Math.floor(229*ms[i]/ms[2]);
     box(xx,y+54,2,10,ink);box(xx,y+55,1,7,white);
   }
   zone('diner',x,y,250,78,'点这里暂停并查看本单详情  G');
 }
 function menu(t){
   const d=game.s.diner,f=d.active,report=ui.modal==='meal'&&game.lastMeal;
   if(f||report){receipt(f||report,!!report,t);return}
   const [x,y,w]=windowFrame('巨喵食堂','bowl',585,408);
   const total=D.stars(d),order=ui.order??D.maxIndex(d);
   const tour=order===6,sel=tour?5:order,m=D.menu[sel];
   label('招待 '+short(d.servings)+' 桌',x+w-212,y-26,12,ivory,'left',ink);
   icon('star',x+w-115,y-37,22);num(total+'/18',x+w-51,y-30,1,gold,'right');
   const last=D.maxIndex(d);
   for(let i=0;i<6;i++){
     const px=x+93*i,py=y+2,k=D.menu[i],locked=i>last;
     const high=zone('order'+i,px,py,89,100,'',!locked);
     inset(px,py,89,100,order===i?'#78454d':high?'#48314e':'#241b37',order===i?gold:'#7b5167');
     if(locked)alpha(.48,()=>guest(i,0,px+7,py+4,75));
     else guest(i,high||order===i?Math.floor(t*2)%2:d.best[i]?2:0,px+7,py+4,75);
     label(k.name,px+45,py+61,13,locked?muted:order===i?gold:ivory,'center',ink,true);
     if(locked){icon('lock',px+34,py+16,24);label('前桌一星',px+45,py+82,11,dim,'center')}
     else stars(d.best[i],px+18,py+71,18);
     if(order===i||high&&!locked)stroke(px+1,py+1,87,97,order===i?gold:ivory);
   }
   const yy=y+110;
   inset(x,yy,w,132,'#291f38');
   guest(sel,Math.floor(t*.8)%3,x+12,yy+14,123);
   label(tour?'六位客人轮流来':m.name+'的点单',x+73,yy+107,12,ivory,'center',ink,true);
   label(tour?'满汉喵席':m.dish,x+150,yy+20,16,gold,'left',ink,true);
   label('限时 '+Math.round(D.duration({k:sel,tour}))+' 秒',x+w-13,yy+20,12,aqua,'right',ink,true);
   label(tour?'每 3 秒换一位客人，跟着右上角口味加分。':m.flavor,x+150,yy+47,12,ivory,'left',null,false,w-166);
   const goal=D.forecast(game,sel,tour);
   D.milestones(goal).forEach((v,i)=>{
     const xx=x+150+132*i;
     stars(i+1,xx,yy+64,14);
     num(short(v),xx+46,yy+68,1,i<d.best[sel]?mint:white);
   });
   icon(tour?'crown':m.icon,x+149,yy+90,24);
   const bonus=tour?'每星奖 3 鱼干和 30 木材，已开席 '+d.grand+' 次':'每颗新星永久增加'+m.bonus+' '+m.per+m.unit+'，当前 +'+d.best[sel]*m.per+m.unit;
   label(bonus,x+180,yy+103,12,mint,'left',ink,true,w-199);
   label('瞄准大猫脚下发光的三个槽。糖珠照常结算金币，接单免费。',x+4,y+260,12,ivory);
   label('用 Z / X / C 换门，按住空格加速。拿到一星即可接下一桌。',x+4,y+281,11,dim);
   modalButton('order6',x,y+299,169,37,total<18?'满汉喵席需 18 星':'满汉喵席',tour?'honey':'purple','crown',total<18);
   modalButton('close',x+w-305,y+299,113,37,'回工厂','purple');
   modalButton('startMeal',x+w-184,y+299,184,37,tour?'开席！':'接单 · '+m.name,'green','bowl');
 }
 function receipt(f,complete,t){
   const d=game.s.diner,m=D.menu[f.k],count=D.rating(f),win=count>0;
   const [x,y,w]=windowFrame(complete?(win?'光盘啦！':'还差几口'):'食堂暂停中','bowl',468,314);
   inset(x,y,w,111,'#302037');
   guest(f.k,complete&&win?2:Math.floor(t*2)%2,x+9,y+15,132);
   label(f.tour?'满汉喵席':m.name+' · '+m.dish,x+152,y+23,15,gold,'left',ink,true);
   stars(count,x+151,y+40,22);num(short(f.score)+' / '+short(f.goal),x+w-18,y+48,1,ivory,'right');
   label(complete?(win?m.quote:'还差 '+short(f.goal-f.score)+' 颗，再加把劲！'):'还剩 '+Math.ceil(D.duration(f)-f.elapsed)+' 秒',x+152,y+84,12,ivory,'left',null,false,260);
   let first=complete?(win?'本桌奖励  +'+f.fish+' 鱼干   +'+f.wood+' 木材':'随时可以重试，升级出珠速度能帮你追上它。'):'跟着大猫的落点换门，糖珠落在发亮的三格内得分。';
   let second=complete?(f.tour?'满汉喵席   累计完成 '+short(d.grand)+' 次':f.newStars?'新星 ×'+f.newStars+'   '+m.bonus+'永久 +'+f.newStars*m.per+m.unit:'最佳 '+d.best[f.k]+' 星   ·   '+m.bonus+' +'+m.per*d.best[f.k]+m.unit):(f.tour?'每 3 秒换客人，别忘了看右上角。':m.flavor);
   label(first,x+w/2,y+136,13,win?mint:ivory,'center',ink,true,420);
   label(second,x+w/2,y+164,12,gold,'center',ink,true,422);
   if(complete){
     modalButton('diner',x,y+198,119,37,'菜单','purple','bowl');
     modalButton('close',x+125,y+198,122,37,'回工厂','teal');
     const advance=win&&!f.tour&&f.k<5;
     modalButton(advance?'nextMeal':'againMeal',x+253,y+198,184,37,advance?'下一桌 · '+D.menu[f.k+1].name:'再来一单','green','bowl');
   }else{
     modalButton('endMeal',x+7,y+198,158,37,'放弃这单','rose');
     modalButton('close',x+184,y+198,240,37,'继续喂食','green','bowl');
   }
 }
 return {sign,rails,meter,menu};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryDinerView;
