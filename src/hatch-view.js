const FactoryHatchView=(()=>{
'use strict';
const H=FactoryHatch,{short,clamp}=FactoryGame;
const {ink,ivory,gold,dim,mint,muted,white,lavender,aqua,red,orange}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {box,panel,edge,inset,plate,label,num,art,slice,icon,cat,clip,bar,alpha,tick,sparkle}=p;
 const pet=(id,x,y,w,f)=>slice('friends',(id%6)*44,(Math.floor(id/6)*3+f)*44,44,44,x,y,w,w);
 const capsule=(id,x,y,w)=>slice('capsules',(id%6)*74,Math.floor(id/6)*72,74,72,x,y,w,Math.round(w*72/74));
 const face=t=>Math.floor(2.6*t)%2;
 const door=i=>['左','中','右'][i];
 function stars(x,y,n,z){
   for(let i=0;i<3;i++)alpha(i<n?1:.21,()=>icon('star',x+i*z,y,z));
 }
 function badge(t){
   const s=game.s,v=s.hatch;
   const hot=zone('egg',343,58,42,22,'巨型扭蛋 · 点灯孵化小伙伴  K');
   panel(343,59,42,20,ink,4);panel(345,60,38,16,hot?'#a95665':'#744059',2);
   icon('egg',344,58,20);keycap(365,61,'K',16,hot);
   if(!v.ranks[H.id(s)]&&Math.sin(t*4)>.25)sparkle(346,60,3,gold);
 }
 function follow(t,mine=false){
   const s=game.s,k=s.hatch.selected;
   if(k<0)return;
   const u=mine?s.mine.aim:s.aim;
   const y=(mine?91:85)+(s.prefs.motion?Math.round(Math.cos(t*5.7)*2):0);
   const x=u<115?u+38:u-56;
   const j=(game.boost||mine&&game.shaft?.held)&&Math.sin(t*9)>.3?2:face(t);
   if(s.prefs.motion&&Math.sin(5*t)>.5)sparkle(x+23,y+5,2,H.palette[k]);
   pet(k,x,y,25,j);
 }
 function trail(t){
   const f=game.s.hatch.active;if(!f)return;
   const id=H.lane(f),n=H.lane(f,f.pos+1),g=game.gates[id],x=g.x;
   const prev=game.gates[H.lane(f,Math.max(0,f.pos-1))].x;
   const step=Math.min(1,f.elapsed/.33);
   const cx=prev+(x-prev)*(step*step*(3-2*step));
   const pulse=game.s.prefs.motion?Math.sin(5*t)*1.6:0;
   const y=167+pulse-(game.eggHit>0?3:0),ok=H.lamp(f);
   if(ok)glow(cx-32,y+3,64,51,gold,.85,8);
   const size=game.eggFlash>.3?68:62;
   alpha(.93,()=>capsule(f.i,cx-size/2,y,size));
   if(ok){
     if(game.s.prefs.motion)for(let a=0;a<5;a++){
       const r=a*1.2566+t*2;
       sparkle(cx+34*Math.cos(r),y+27+22*Math.sin(r),Math.sin(t*5+a)>0?3:2,ivory);
     }
     icon('star',cx-11,y+30,22);
   }
   const time=H.interval(f.i)-f.elapsed;
   if(n!=null&&time<1.65){
     const nx=game.gates[n].x;
     panel(nx-26,175,52,21,'#221730ee',3);
     label('下一个',nx,185,11,dim,'center',ink,true);
     tick(nx,171+Math.cos(8*t)*2,4,dim,'u');
   }
 }
 function target(t){
   const f=game.s.hatch.active;if(!f)return;
   const id=H.lane(f),g=game.gates[id],x=g.x,y=g.y-14;
   const done=H.lamp(f),high=done?gold:mint;
   glow(x-g.w/2-2,y-2,g.w+4,33,high,.5);
   stroke(x-g.w/2-3,y-3,g.w+6,35,high,2);
   const part=clamp(f.fill/f.goals[id],0,1);
   bar(x-g.w/2,y+29,g.w,11,part,done?'honey':'green');
   panel(x-g.w/2-6,y-16,41,16,ink,3);
   if(done)num('OK!',x-g.w/2+14,y-12,1,gold,'center',ink);
   else num(Math.floor(part*100)+'%',x-g.w/2+14,y-12,1,mint,'center');
   tick(x,y-10+Math.round(Math.sin(t*9)),6,high,'d');
 }
 function lights(f,x,y,z){
   for(let j=0;j<6;j++){
     const xx=x+j*z,ok=H.lamp(f,j),on=j===f.pos;
     panel(xx,y,z-3,14,on?gold:ink,2);
     panel(xx+1,y+1,z-5,11,ok?'#4fa25b':on?'#976142':'#443653',2);
     if(ok)sparkle(xx+z/2-1,y+6,3,'#ffff89');
     else if(j<f.pos)num('×',xx+z/2-1,y+3,1,red,'center');
     else num(j+1,xx+z/2-1,y+3,1,on?white:muted,'center',null);
   }
 }
 function meter(t){
   const f=game.s.hatch.active;if(!f)return;
   const i=f.i,k=H.lane(f),n=H.lane(f,f.pos+1),dt=H.interval(i),rest=dt-f.elapsed;
   const over=zone('egg',532,63,250,78,'扭蛋挑战 · 点击查看规则或离开  K');
   edge(532,63,250,78,over);panel(537,68,240,66,'#352641',4);
   pet(i,540,73,51,H.lamp(f)?2:face(t));
   label(H.book[i][0],594,80,12,H.palette[i],'left',ink,true);
   label(n==null?'最后一盏':'下个 · '+door(n)+'门',764,80,11,aqua,'right',ink,true);
   lights(f,595,91,21);
   num(f.lit+'/6',733,94,1,gold);
   bar(592,113,127,13,rest/dt,rest<1?'rose':'honey');
   num(Math.ceil(rest*10)/10+'S',761,116,1,rest<1?red:ivory,'right');
   keycap(541,116,'K',16,over);
   label('规则',575,123,10,dim,'center');
 }
 function menu(t){
   const s=game.s,v=s.hatch;
   if(v.active)return rules(t);
   const [x,y,w]=windowFrame('巨型扭蛋','egg',647,411);
   const selected=ui.friend??H.id(s),def=H.book[selected],owned=v.ranks[selected],open=H.unlocked(s,selected),wear=v.selected===selected;
   label('伙伴 '+H.count(v)+'/18    ·    '+H.stars(v)+' 星    ·    全厂收益 +'+(H.stars(v)*2)+'%',x+w-42,y-26,12,mint,'right',ink,true);
   for(let i=0;i<18;i++){
     const xx=x+(i%6)*63,yy=y+Math.floor(i/6)*88;
     const on=selected===i,rank=v.ranks[i],seen=H.unlocked(s,i),hot=zone('friend'+i,xx,yy,60,84);
     inset(xx,yy,60,84,on?'#614057':hot?'#554163':seen?'#302642':'#261d34',on?gold:'#634c6c');
     if(on||hot)stroke(xx+1,yy+1,58,81,on?gold:dim);
     const a=on&&rank?2:face(t+i);
     if(rank)pet(i,xx+6,yy+1,48,a);
     else{
       alpha(seen?1:.36,()=>capsule(i,xx+7,yy+3,46));
       if(!seen)icon('lock',xx+33,yy+25,19);
     }
     if(v.selected===i)icon('heart',xx+1,yy+1,17);
     label(definition(i),xx+30,yy+56,11,seen?ivory:muted,'center',ink,true);
     if(rank)stars(xx+9,yy+65,rank,14);
     else label(seen?'可孵化':FactoryGame.shifts[Math.floor(i/6)]+' '+(i%6+1),xx+30,yy+72,10,seen?mint:muted,'center');
   }
   const xx=x+381,yy=y;
   inset(xx,yy,236,260);
   slice(['stops','nightstops','seastops'][Math.floor(selected/6)],4,76*(selected%6)+2,241,69,xx+3,yy+3,230,84);
   if(open)pet(selected,xx+7,yy+3,80,owned&&Math.sin(t*4)>.4?2:face(t));
   else capsule(selected,xx+7,yy+7,76);
   panel(xx+92,yy+9,134,68,'#27182bdc',5);
   label(def[0],xx+159,yy+27,15,H.palette[selected],'center',ink,true);
   stars(xx+123,yy+41,owned,24);
   label(def[3],xx+118,yy+105,11,dim,'center',null,false,222);
   box(xx+9,yy+122,218,1,'#644261');
   icon(def[4],xx+13,yy+133,30);
   label(def[1],xx+50,yy+139,12,gold,'left',ink,true);
   label(def[2],xx+50,yy+158,11,ivory);
   const name=FactoryGame.lines[Math.floor(selected/6)][selected%6].name;
   label(open?'最高亮灯 '+v.scores[selected]+' / 6':'抵达「'+name+'」后开放',xx+118,yy+188,12,open?mint:dim,'center',ink,true);
   modalButton('friendEquip',xx+8,yy+209,95,39,wear?'休息':owned?'带上':'未孵化',wear?'purple':'teal','',!owned);
   modalButton('hatchNow',xx+106,yy+209,122,39,owned?'再挑战':'开始孵化','honey','egg',!open);
   label('瞄准亮框的上门并按住加速，每站填满进度条可点亮一盏灯，金珠算 3 颗。',x+3,y+281,12,ivory);
   label('点亮 3 / 5 / 6 盏灯分别拿 1 / 2 / 3 星。每颗新星让全厂永久增收 2%。',x+3,y+303,12,gold);
   if(v.selected<0)label('孵出第一只伙伴后会自动跟随。',x+3,y+326,11,dim);
   else label('正在跟随  ·  '+H.book[v.selected][0]+'   '+H.book[v.selected][1]+'   '+v.ranks[v.selected]+' 星',x+3,y+326,11,mint);
   modalButton('close',x+w-119,y+295,118,38,'返回游戏','purple');
 }
 function definition(i){return H.book[i][0]}
 function rules(t){
   const f=game.s.hatch.active,i=f.i,[x,y,w]=windowFrame('孵化中 · '+H.book[i][0],'egg',472,285);
   capsule(i,x+6,y+4,96);lights(f,x+14,y+113,26);
   label('点亮 3 盏灯就能孵出伙伴。',x+112,y+19,14,gold,'left',ink,true);
   label('瞄准扭蛋上面的高亮门，按住左键。',x+112,y+45,12,ivory);
   label('金珠算三颗，强化门和连发都能帮忙。',x+112,y+68,12,ivory);
   label('亮灯后继续灌珠，还能多得木材和金币。',x+112,y+91,12,ivory);
   label('当前 '+f.lit+' 盏     ·    '+Math.ceil(H.interval(i)*(6-f.pos)-f.elapsed)+' 秒后结束',x+w-12,y+123,12,mint,'right');
   modalButton('hatchStop',x+14,y+157,154,38,'放弃本次孵化','purple');
   modalButton('close',x+w-224,y+157,209,38,'继续孵化','green','egg');
 }
 function result(t){
   const r=game.lastEgg,i=r.i,def=H.book[i],v=game.s.hatch;
   const [x,y,w]=windowFrame(r.isNew?'伙伴破壳啦！':r.gained?'伙伴升星！':'扭蛋结算','egg',495,352);
   inset(x,y,w,114);
   for(let j=0;j<9;j++){
     const a=j*6.28/9+t*.57;
     sparkle(x+63+Math.cos(a)*46,y+56+Math.sin(a)*44,j%2?2:3,H.palette[i]);
   }
   if(r.k)pet(i,x+17,y+9,91,Math.sin(t*5)>0?2:face(t));else capsule(i,x+18,y+13,88);
   label(def[0],x+132,y+26,16,H.palette[i],'left',ink,true);
   stars(x+299,y+9,r.k,34);lights(r,x+130,y+49,27);
   label('本次 '+r.lit+' / 6 盏',x+316,y+56,12,ivory);
   label(r.gained?'全厂永久增收 +'+r.gained*2+'%':r.k?'伙伴已经在等你了。':'再点亮 '+(3-r.lit)+' 盏就能孵化。',x+132,y+89,12,r.gained?mint:dim);
   const msg=r.k?def[1]+'  ·  '+def[2]+'    '+(v.selected===i?'已跟随':'可在伙伴册中带上'):'按 Z / X / C 锁定左、中、右门，空格加速。';
   label(msg,x+7,y+136,12,ivory,'left',ink,true);
   icon('fish',x+3,y+158,27);num('+'+r.fish,x+38,y+164,2,aqua);
   icon('lumber',x+142,y+158,27);num('+'+r.wood,x+175,y+164,2,orange);
   icon('coin',x+277,y+158,27);num('+'+short(r.amount),x+309,y+164,2,gold);
   label(r.bonus?'溢出的弹珠装满了 '+r.bonus+' 份礼盒，已计入奖励。':'每次填满后继续投珠，可以多得礼盒奖励。',x+6,y+207,11,dim);
   modalButton('egg',x,y+235,134,37,'伙伴册','purple','book');
   modalButton(v.ranks[i]&&v.selected!==i?'takeFriend':'close',x+144,y+235,151,37,v.ranks[i]&&v.selected!==i?'带上伙伴':'回去生产','teal','heart');
   modalButton('hatchNow',x+305,y+235,159,37,'再来一次','honey','egg');
 }
 return {badge,follow,trail,target,meter,menu,result};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryHatchView;
