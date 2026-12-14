const FactoryRecipeView=(()=>{
'use strict';
const R=FactoryRecipe;
const {ink,ivory,gold,dim,mint,muted,white,aqua,red,lavender,orange}=FactoryPixels.colors;
const {short,clamp}=FactoryGame;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {box,panel,edge,inset,plate,label,num,art,slice,icon,cat,clip,bar,alpha,tick,sparkle}=p;
 const sample=(k,x,y,size=36,metal=false)=>slice('pigments',36*k,metal?36:0,36,36,x,y,size,size);
 const arcs=[];
 let sparkTime=0,seedTime=0,iceTime=0,flash=0;
 function desk(t){
   const s=game.s,r=s.recipe,[x,y,w]=windowFrame('彩珠配方','recipe',622,410);
   const active=R.slots(s),slot=ui.mixSlot??0,select=ui.pigment??0;
   const def=R.types[select],lv=r.levels[select],learned=R.unlocked(s,select),pair=R.paired(r);
   modalButton('colorBook',x+137,y-39,136,27,'组合图鉴  15','teal','book');
   icon('fish',x+w-145,y-38,25);num(short(s.fish),x+w-112,y-29,1,aqua);
   for(let i=0;i<2;i++){
     const xx=x+i*133,yy=y,k=r.slots[i],locked=i>=active,hi=zone('mixSlot'+i,xx,yy,125,55,'',!locked);
     inset(xx,yy,125,55,slot===i?'#674151':hi?'#45314b':'#2a203a',slot===i?gold:'#845370');
     if(slot===i)stroke(xx+1,yy+1,123,52,gold);
     if(k>=0)sample(k,xx+6,yy+8,38);
     else if(locked)icon('lock',xx+6,yy+12,30);
     else num('+',xx+24,yy+18,2,dim,'center');
     label(i?'配方 B':'配方 A',xx+48,yy+15,11,dim);
     label(k>=0?R.types[k][0]:locked?'待解锁':'空位',xx+48,yy+35,13,k>=0?R.types[k][3]:dim,'left',ink,true);
   }
   label(pair?pair[0]:active===2?'混合两种彩珠':'累计落袋 1000 颗解锁双配方',x+273,y+13,13,gold,'left',ink,true);
   label(pair?pair[1]:active===2?'选另一个空位，装入不同的彩珠。':short(s.stats.balls)+' / 1000 颗',x+273,y+37,12,ivory,'left',null,false,w-280);
   for(let i=0;i<6;i++){
     const xx=x+109*(i%3),yy=y+66+Math.floor(i/3)*103,o=R.types[i],equipped=r.slots.indexOf(i),has=R.unlocked(s,i);
     const hi=zone('pigment'+i,xx,yy,104,98);
     inset(xx,yy,104,98,select===i?'#49405e':hi?'#49304a':'#251d35',select===i?gold:'#805871');
     if(select===i||hi)stroke(xx+1,yy+1,102,95,select===i?gold:ivory);
     alpha(has?1:.50,()=>sample(i,xx+28,yy+4+Math.sin(3*t+i),48));
     if(!has)icon('lock',xx+56,yy+29,20);
     if(equipped!==-1)keycap(xx+6,yy+7,equipped?'B':'A',17,true);
     label(o[0],xx+52,yy+63,13,has?o[3]:dim,'center',ink,true);
     if(has)num('LV.'+(r.levels[i]+1),xx+52,yy+80,1,r.levels[i]===6?gold:ivory,'center',ink);
     else label(short(R.need[i])+' 颗落袋',xx+52,yy+82,11,dim,'center');
   }
   const a=x+331,b=y+66;
   inset(a,b,261,201);
   sample(select,a+7,b+7,35);
   label(def[0]+'珠',a+47,b+25,15,def[3],'left',ink,true);
   label('等级 '+(lv+1)+' / 7',a+249,b+24,12,dim,'right');
   label(def[1],a+12,b+56,12,ivory,'left',null,false,237);
   label(def[2],a+12,b+78,11,dim,'left',null,false,237);
   if(learned){
     const price=R.cost(r,select),equipped=r.slots[slot]===select;
     label('这批彩珠额外价值 +'+lv*25+'%',a+12,b+103,12,mint);
     modalButton('mixEquip',a+9,b+122,101,35,equipped?'卸下':'装入 '+(slot?'B':'A'),equipped?'purple':'teal');
     modalButton('mixUpgrade',a+113,b+122,139,35,lv>=6?'满级':'升级 '+price+' 鱼干','honey','',lv>=6||price>s.fish);
     label('每次升级，彩珠的额外价值增加 25%。',a+10,b+177,11,dim);
   }else{
     const want=R.need[select];
     label('还要落袋 '+short(want-s.stats.balls)+' 颗',a+12,b+116,12,gold,'left',ink,true);
     bar(a+11,b+135,238,17,s.stats.balls/want,'honey');
     label('累计达到条件即解锁，扩建后保留。',a+12,b+177,11,dim);
   }
   label('每 '+R.period(r)+' 次出珠送一批彩珠。两种效果会同时触发。',x+2,y+289,12,ivory);
   label('已出珠 '+short(r.launched)+' 批    ·    配方总等级每提高 3 级，间隔缩短 1 次。',x+2,y+316,11,dim);
   modalButton('mixToggle',x+w-243,y+284,117,40,r.auto?'出珠  开':'出珠  关',r.auto?'green':'purple','recipe');
   modalButton('close',x+w-119,y+284,119,40,'继续生产','honey');
 }
 function album(){
   const s=game.s,[x,y,w]=windowFrame('双彩珠组合图鉴','recipe',676,413);
   const synergy=R.paired(s.recipe);
   for(let k=0;k<15;k++){
     const d=R.pairs[k],xx=x+216*(k%3),yy=y+Math.floor(k/3)*57;
     const open=R.unlocked(s,d[2])&&R.unlocked(s,d[3]),has=d===synergy;
     const hi=zone('blend'+k,xx,yy,211,54,'',open);
     inset(xx,yy,211,54,has?'#3a5255':hi&&open?'#563650':'#281f3b',has?mint:'#784d6d');
     alpha(open?1:.55,()=>{sample(d[2],xx+4,yy+3,24);sample(d[3],xx+27,yy+3,24)});
     label(d[0],xx+56,yy+15,12,has?mint:open?gold:dim,'left',ink,true);
     if(!open)icon('lock',xx+186,yy+5,19);
     if(has)label('使用中',xx+201,yy+15,10,mint,'right');
     else if(hi&&open)label('装入',xx+201,yy+15,11,ivory,'right');
     label(d[1],xx+7,yy+37,11,open?ivory:dim,'left',null,false,198);
   }
   label('点亮两种彩珠就能组合。点击任意已解锁组合，一键安装。',x+3,y+311,12,ivory);
   modalButton('recipe',x+w-156,y+292,153,38,'返回配方','honey','recipe');
 }
 function ready(t){
   const s=game.s,v=s.recipe;
   if(s.diner.active||s.rail.trip||s.hatch.active||s.isles.flight)return;
   const a=v.slots.filter(k=>k>=0),r=R.period(v);
   const x=s.aim<212?407:47,y=89;
   if(!game.day)return;
   const over=zone('recipe',x,y,88,23,'彩珠配方 · 选两种特性合为一颗  6');
   panel(x,y,88,23,ink,4);panel(x+1,y+1,86,19,over?'#624068':'#30233d',3);
   if(a.length&&v.auto){
     for(let j=0;j<a.length;j++)sample(a[j],x+2+14*j,y,20);
     if(a.length===1)num('+',x+30,y+7,1,dim,'center');
     num(v.timer+'/'+r,x+54,y+6,1,(v.timer===r-1||flash)?gold:ivory,'center');
     if(flash&&s.prefs.motion)sparkle(x+19,y+3,3,white);
     box(x+5,y+18,(v.timer/r)*78,2,R.types[a[0]][3]);
   }else{icon('recipe',x+2,y,20);label('配方',x+44,y+11,11,dim,'center')}
   keycap(x+69,y+3,'6',16,over);
 }
 function bead(b,x,y,z){
   if(b.seedling){
     sample(1,x-z/2,y-z/2,z,b.gold);
     return true;
   }
   if(!b.traits)return false;
   const u=z+3;
   sample(b.dye,x-u/2,y-u/2,u,b.gold);
   if(b.accent>=0){
     const c=R.types[b.accent][3];
     box(x-4,y+u/2-1,8,2,c);box(x-2,y+u/2+1,4,1,c);
   }
   if(b.star)sparkle(x+5,y-5,3,white);
   return true;
 }
 function effects(k,d,t,spray){
   if(k==='arc'&&arcs.length<23)arcs.push({...d,age:0});
   if(k==='sprout'&&seedTime<t){seedTime=t+.1;spray(d.x,d.y,5,3,true)}
   if(k==='ice'&&iceTime<t){iceTime=t+.12;spray(d.x,d.y,5,0,true)}
   if(k==='paint')flash=.29;
 }
 function animate(dt){
   flash=Math.max(0,flash-dt);
   for(let i=arcs.length-1;i>=0;i--){
     arcs[i].age+=dt;if(arcs[i].age>.15)arcs.splice(i,1);
   }
 }
 function beams(){
   if(!game.s.prefs.motion)return;
   for(const a of arcs)alpha(1-a.age/.15,()=>{
     const h=Math.hypot(a.x2-a.x,a.y2-a.y);
     for(let j=0;j<h;j+=1.7){
       const v=j/h,x=a.x+(a.x2-a.x)*v,y=a.y+(a.y2-a.y)*v;
       const kick=Math.sin(v*14)*2.2*Math.sin(Math.PI*v);
       box(x+kick-1,y-kick-1,4,4,'#4d9fff94');
       box(x+kick,y-kick,2,2,'#caffff');
     }
   });
 }
 return {desk,album,bead,ready,effects,animate,beams};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryRecipeView;
