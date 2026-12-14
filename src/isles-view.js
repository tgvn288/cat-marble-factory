const FactoryIslesView=(()=>{
'use strict';
const F=FactoryIsles,{short,clamp}=FactoryGame;
const {ink,ivory,gold,dim,mint,muted,white,aqua,red,lavender,orange}=FactoryPixels.colors;
const rewards=[[6,'发条充能快 25%'],[12,'金珠价值倍率加 5'],[21,'出珠速度快 25%'],[30,'自动出珠快 50%'],[36,'全厂收益翻倍']];
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {box,panel,edge,inset,plate,label,num,art,slice,icon,cat,clip,bar,alpha,tick,sparkle}=p;
 function island(i,x,y,w){slice('islands',i%6*66,Math.floor(i/6)*74,66,74,x,y,w,Math.round(74*w/66))}
 function rate(x,y,n,w){
   for(let j=0;j<3;j++)alpha(j<n?1:.28,()=>icon('star',x+j*w,y,w));
 }
 function travel(t){
   const s=game.s,v=s.isles,k=ui.isle??v.flag,def=F.stages[k];
   if(v.flight)return landing(t);
   const [x,y,w]=windowFrame('十二座空岛','island',713,414);
   const sum=F.medals(v),open=!F.lock(s,k),tour=F.finished(v);
   const gain=Math.round((game.skyGold-1)*100);
   modalButton('skyPrizes',x+149,y-39,132,27,'星级奖励','honey','cup');
   label('共 '+sum+'/36 星    ·    全厂金币 +'+gain+'%',x+w-48,y-26,12,gold,'right',ink,true);
   art('cloudmap',x,y);
   for(let i=1;i<12;i++){
     const [xx,yy]=F.coords[i-1],[u,z]=F.coords[i],m=Math.ceil(Math.hypot(u-xx,z-yy)/6);
     for(let j=0;j<=m;j++){
       const px=x+xx+(u-xx)*j/m,py=y+yy+(z-yy)*j/m;
       box(px-2,py-2,5,5,'#371e4f');box(px-1,py-1,3,3,v.best[i-1]?gold:'#a089b0');
     }
   }
   for(let i=0;i<12;i++){
     const [u,z]=F.coords[i],xx=x+u,yy=y+z;
     const hot=zone('islePick'+i,xx-32,yy-35,64,74),sel=i===k,locked=!!F.lock(s,i);
     const up=Math.round(1.45*Math.sin(t*2+i))+(sel||hot?3:0);
     if(sel)glow(xx-27,yy-20,54,40,F.pal[i],.74,4);
     alpha(locked?.6:1,()=>island(i,xx-32,yy-39-up,64));
     panel(xx-16,yy-33-up,32,15,sel?gold:ink,3);
     num(('0'+(i+1)).slice(-2),xx,yy-29-up,1,sel?ink:white,'center',null);
     if(locked)icon('lock',xx-9,yy-11-up,20);
     else if(v.best[i]){
       panel(xx-24,yy+11-up,48,16,'#211630e6',3);
       rate(xx-22,yy+10-up,v.best[i],15);
     }else if(!sel)sparkle(xx+14,yy-9,3,gold);
     if(sel){tick(xx-36,yy-7,5,gold,'r');tick(xx+36,yy-7,5,gold,'l')}
   }
   stroke(x,y,451,252,ink,2);
   const xx=x+457,yy=y;
   inset(xx,yy,226,252);
   slice('isle'+k,0,28,468,167,xx+3,yy+3,220,76);
   island(k,xx+8,yy+3,65);
   panel(xx+78,yy+9,140,61,'#241a3ade',4);
   label(def[0],xx+147,yy+26,15,F.pal[k],'center',ink,true);
   rate(xx+111,yy+36,v.best[k],24);
   icon(def[3],xx+6,yy+88,21);
   label(def[1],xx+32,yy+99,13,gold,'left',ink,true);
   label('最高 '+v.high[k]+'/36',xx+217,yy+99,11,mint,'right');
   const lines=def[2].length>16?[def[2].slice(0,15),def[2].slice(15)]:[def[2]];
   lines.forEach((a,j)=>label(a,xx+11,yy+123+17*j,11,ivory));
   for(let j=0;j<3;j++){
     icon('star',xx+11+70*j,yy+153,19);
     num(def[7][j],xx+35+j*70,yy+157,1,gold);
   }
   label(open?'主厂工头、伙伴、配方和技能都能用。':F.lock(s,k),xx+112,yy+186,11,open?dim:orange,'center',null,false,210);
   modalButton('isleStart',xx+9,yy+203,208,40,open?'前往 · '+Math.ceil(def[6]*12)+' 秒':'尚未开放','green','island',!open);
   label('每波 3 个星环，瞄准亮环送入弹珠。每个环只计一次，共 12 波。',x+2,y+272,12,ivory);
   label('按住左键加速，空格也行。按 Shift 让星环慢下来，累计清空 3 波可补一次。',x+2,y+296,11,dim,'left',null,false,454);
   label(['日班','夜班','海班'].map((n,i)=>n+' '+(s.sky.done[i]?'完成':'未通')).join('   '),x+2,y+324,12,mint,'left',ink,true);
   modalButton('isleLoop',x+464,y+263,211,35,tour?'无尽远航  ·  第 '+(v.lap+1)+' 次':'全岛一星解锁无尽远航','teal','flag',!tour);
   modalButton('showMap',x+464,y+304,101,35,'地图','purple','map');
   modalButton('close',x+571,y+304,104,35,'返回生产','honey');
 }
 function prizes(t){
   const s=game.s,v=s.isles,total=F.medals(v),[x,y,w]=windowFrame('空岛纪念册','cup',542,386);
   label('合计 '+total+'/36 星',x+w-48,y-26,12,gold,'right',ink,true);
   label('每颗新星让全厂永久增收 5%，并送 1 星砂。',x+5,y+15,13,gold,'left',ink,true);
   for(let j=0;j<5;j++){
     const [n,text]=rewards[j],ok=total>=n,yy=y+39+j*38;
     inset(x,yy,w,35,ok?'#233c43':'#271e38');
     icon(['key','gold','speed','auto','crown'][j],x+7,yy+4,24);
     label(n+' 星',x+43,yy+17,12,ok?mint:dim,'left',ink,true);
     label(text,x+104,yy+17,12,ivory,'left',ink,true);
     bar(x+269,yy+10,144,15,Math.min(1,total/n),ok?'green':'purple');
     label(ok?'已生效':(n-total)+' 星后',x+w-12,yy+17,11,ok?mint:dim,'right');
   }
   label('无尽远航每次达标再加 5% 收益。新一轮会换地图，星环也会变小。',x+5,y+245,11,ivory);
   label('累计摘取 '+short(v.total)+' 枚星环   ·   远航 '+v.lap+' 次',x+6,y+288,12,mint);
   modalButton('isles',x+w-165,y+269,164,38,'返回群岛','teal','island');
 }
 function landing(t){
   const f=game.s.isles.flight,k=f.k,[x,y,w]=windowFrame('空岛远征 · '+F.stages[k][0],'island',464,251);
   island(k,x+8,y-1,93);
   label('已摘取 '+f.count+' 枚星环',x+115,y+17,15,gold,'left',ink,true);
   label('移动瞄准，左键加速，Shift 延缓换环。',x+115,y+49,12,ivory);
   label('每个亮环只需一颗珠，暗下去就换目标。',x+115,y+73,12,ivory);
   label('提前返航会结束本次挑战，工厂获得的资源保留。',x+5,y+108,12,dim);
   modalButton('returnAir',x+25,y+137,155,37,'提前返航','purple');
   modalButton('close',x+211,y+137,199,37,'继续挑战','green','island');
 }
 function result(t){
   const r=game.airmail,k=r.k,v=game.s.isles;
   const [x,y,w]=windowFrame(r.finale?'星海之冠 · 全岛点亮！':r.grade?'星环收集成功！':'航程结束','island',524,374);
   slice('cloudmap',0,72,451,123,x,y,w,118);
   alpha(.3,()=>box(x,y,w,118,ink));
   island(k,x+17,y+2,93);cat(game.s.cat,r.grade?2:Math.floor(t*2)%2,true,x+58,y+46,60);
   panel(x+126,y+9,w-140,99,'#251936df',4);
   label(F.stages[k][0],x+139,y+29,15,F.pal[k],'left',ink,true);
   num(r.count+'/36',x+143,y+49,3,gold,'left',ink,1);
   rate(x+295,y+24,r.grade,44);
   label('完整收集 '+r.perfect+' 波     ·     最高 '+v.high[k]+' 枚',x+140,y+90,12,ivory);
   if(r.finale&&game.s.prefs.motion){
     for(let j=0;j<35;j++)sparkle(x+(j*73)%w,y+((j*13+t*38)%106),j%3+1,F.pal[j%12]);
   }
   const success=r.finale?'无尽远航已开启，每次达标全厂再增收 5%。':r.gained?'新增 '+r.gained+' 星   ·   全厂收益 +'+(5*r.gained)+'%':r.tier&&r.grade?'远航成功！全厂永久增收 5%。':r.grade?'继续挑战其他岛屿，或者再刷一次星级。':'还差 '+(F.stages[k][7][0]-r.count)+' 枚！试试三线齐发配冰跳彩珠。';
   label(success,x+6,y+140,13,r.grade?mint:ivory,'left',ink,true);
   for(let j=0;j<4;j++){
     const val=[r.fish,r.wood,r.dust,r.coins][j],xx=x+116*j;
     icon(['fish','lumber','starbit','coin'][j],xx+9,y+164,25);num('+'+short(val),xx+40,y+172,1,[aqua,orange,lavender,gold][j]);
   }
   label(r.finale?'十八位工头齐声喊道，「下一班车，我们上天！」':r.tier?'无尽远航  ·  已经完成 '+v.lap+' 次':'累计 '+F.medals(v)+' / 36 星   ·   每颗新星能带回 1 星砂',x+6,y+217,12,dim);
   const next=k<11&&!F.lock(game.s,k+1)&&r.grade&&!r.tier;
   modalButton('isles',x,y+251,148,39,'群岛地图','purple','island');
   modalButton(r.tier?'isleLoop':'isleRetry',x+158,y+251,149,39,r.tier?'无尽远航':'再挑战','teal','rebuild');
   modalButton(next?'isleNext':'close',x+319,y+251,175,39,next?'下一座空岛':'回到工厂','honey','flag');
 }
 function scene(t){
   const f=game.s.isles.flight,u=game.cloud,age=F.age(f);
   if(u.rotor||u.wind){
     for(let i=0;i<17;i++){
       const y=171+(i*57)%176;
       const dir=u.rotor?Math.sin(age*2+y*.035)>0?1:-1:u.wind*(f.k===10&&y>246?-1:1)>0?1:-1;
       const x=50+((i*71+dir*age*94+5000)%423);
       box(x,y,14,1,'#a7eeff77');tick(x+(dir>0?14:0),y,3,'#d6f9ff81',dir>0?'r':'l');
     }
   }
   if(u.bounce)for(const q of u.pads){
      const x=q.x;
      glow(x-40,316,80,12,orange,.4);
      plate(x-38,318,76,13,'rose',3);
      for(let i=-1;i<=1;i++)tick(x+19*i,316,5,gold,'u');
   }
   if(u.portal)for(const x of [u.left,u.right]){
     glow(x-22,u.y-14,44,28,lavender,.55);
     for(let j=0;j<30;j++){
       const a=6.28318*j/30+age*3;
       box(x+Math.cos(a)*23,u.y+Math.sin(a)*15,3,3,j%2?lavender:aqua);
     }
     panel(x-13,u.y-6,28,13,ink,2);num('×2',x,u.y-3,1,gold,'center');
   }
 }
 function rings(t){
   const f=game.s.isles.flight,u=game.cloud,age=F.age(f);
   for(let i=0;i<3;i++){
     const q=u.rings[i],x=q.x,y=q.y,r=q.r*.76;
     if(q.taken){
       alpha(.57,()=>{panel(x-13,y-5,26,12,ink,2);num('OK',x,y-3,1,mint,'center')});
       continue;
     }
     glow(x-r,y-r,2*r,2*r,gold,.35);
     for(let j=0;j<30;j++){
       const a=6.283185*j/30+age*1.25;
       const u=x+q.r*.95*Math.cos(a),v=y+q.r*.9*Math.sin(a);
       box(u-2,v-2,5,5,'#5e3c3d');box(u-1,v-1,3,3,j%3?gold:white);
     }
     icon('star',x-13,y-14+Math.sin(age*5+i)*1.6,26);sparkle(x+r*.9,y-r*.7,3,white);
   }
 }
 function panelHud(t){
   const f=game.s.isles.flight,goal=F.stages[f.k][7],x=532,y=63,v=game.s.isles;
   const hi=zone('isles',x,y,250,78,'空岛规则与返航  7');
   edge(x,y,250,78,hi);panel(x+5,y+5,240,66,'#302345',3);
   icon('island',x+8,y+7,22);
   label(F.stages[f.k][0],x+35,y+18,12,F.pal[f.k],'left',ink,true);
   num(f.count+'/36',x+128,y+14,1,gold);
   num((f.wave+1)+'/12',x+230,y+14,1,white,'right');
   const end=F.time(f),left=end-f.timer;
   bar(x+12,y+34,128,14,left/end,f.slow?'teal':left<.65?'rose':'honey');
   const z=F.stars(f);
   label(z===3?'三星达成':'下颗星 '+goal[z]+' 枚',x+232,y+40,11,gold,'right',ink,true);
   for(let j=0;j<3;j++){
     const xx=x+15+j*41;
     icon('star',xx,y+48,18);num(goal[j],xx+21,y+55,1,j<z?mint:dim);
   }
   modalButton('slowAir',x+144,y+48,93,21,f.slow?'慢时 '+Math.ceil(f.slow)+' 秒':'慢时 ×'+f.energy,'teal','clock',!f.energy||!!f.slow);
 }
 return {travel,prizes,result,scene,rings,panelHud};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryIslesView;
