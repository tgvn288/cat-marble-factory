const FactoryTourView=(()=>{
'use strict';
const T=FactoryTour,G=FactoryGame;
const {ink,dim,ivory,white,aqua,red,mint,gold,orange,lavender}=FactoryPixels.colors;
const tint=['#ffb075','#ff93d7','#72f2ee'];
const side=['左','中','右'];
const tips=['瞄准亮门 · 每波收一朵','移动花车 · 接住落花','花车对准亮门时点击或按空格'];
const costumes=['向日葵雨','星夜花火','贝壳浪花'];
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap}){
 const {art,edge,alpha,box,inset,icon,cat,label,num,panel,slice,bar,clip,sparkle,tick}=p;
 function parade(k,x,y,w,t,bobbing=true){
   const h=Math.floor(w*68/96),row=Math.floor(k/6);
   if(bobbing&&game.s.prefs.motion)y+=Math.round(Math.sin(t*9)*.95);
   cat(k,Math.floor(t*2)%2,true,x+.236*w,y-.234*w,.505*w);
   slice('flower-carts',96*(k%6),68*row,96,68,x,y,w,h);
 }
 function petals(k,t,x,y,w,h,n){
   const col=[[gold,ivory,orange],['#ff70b5','#d1b7ff','#ffc8ed'],[mint,aqua,'#fbffad']][k];
   if(!col||!game.s.prefs.motion)return;
   for(let j=0;j<n;j++){
     const a=t*(.94+(j%6)*.116)+j*.61;
     const u=x+(j*67+11*Math.sin(a)+14)%w,v=y+(30*t*(1+.17*(j%5))+j*31)%h;
     const c=col[j%3];
     if(j%4===0)sparkle(u,v,2,c);
     else{box(u,v,3,2,c);box(u+Math.sign(Math.sin(a))*2,v+2,2,1,c)}
   }
 }
 function trail(t){
   const s=game.s,k=s.tour.trail;
   if(k>=0&&!T.busy(s)&&!s.rail.trip&&!s.isles.flight&&!s.hatch.active&&!s.diner.active)alpha(.66,()=>petals(k,t,48,86,438,259,s.prefs.graphics?24:9));
 }
 function scene(k,t,x,y,w,h){
   const r=Math.floor(k/6);
   slice('boulevard'+r,0,0,454,140,x,y,w,h);
   clip(x,y,w,h,()=>{
     petals(r,t,x,y,w,h,29);
     for(let i=-1;i<=1;i++){
       const k0=r*6+(k%6+6+i)%6,scale=h/140;
       let xx=x+w/2+i*w*.3;
       if(i)xx+=Math.sin(t*.8)*5;
       if(i&&!T.unlocked(game.s,k0))continue;
       parade(k0,xx-(i?32:51)*scale,y+(i?67:52)*scale,(i?64:102)*scale,t+.2*i);
     }
   });
 }
 function menu(t){
   const s=game.s,v=s.tour,a=v.trip,k=ui.floatId??v.pick,r=Math.floor(k/6),fd=T.floats[k];
   const [x,y,w]=windowFrame('猫咪花车巡演','blossom',720,420);
   const n=T.medals(v),open=T.unlocked(s,k),best=v.scores[k],rank=T.grade(k,best),next=T.targets(k);
   modalButton('tourPrizes',x+145,y-40,133,28,'奖品与特效','teal','gift');
   label(n+' / 54 朵  ·  每朵全厂金币 +3.5%',x+w-41,y-26,12,mint,'right',ink,true);
   const u=x+460;
   for(let j=0;j<3;j++)modalButton('tourRow'+j,x+j*152,y,147,32,T.routes[j]+'  '+T.decorated(v,j)+'/6',r===j?'honey':'purple',['sun','orbit','shell'][j]);
   scene(k,t,x,y+37,451,140);
   for(let j=0;j<6;j++){
     const id=j+6*r,xx=x+j*76,yy=y+182,h=zone('tourFloat'+id,xx,yy,71,85),ok=T.unlocked(s,id),on=k===id;
     inset(xx,yy,71,85,on?'#6c3c53':h?'#513450':'#242137',on?gold:h?ivory:'#754f6b');
     if(ok)parade(id,xx+9,yy+16,53,t,on);
     else{alpha(.34,()=>parade(id,xx+9,yy+16,53,t,false));icon('lock',xx+25,yy+21,22)}
     const a=T.grade(id,v.scores[id]);
     if(ok&&a)for(let z=0;z<a;z++)icon('blossom',xx+28+16*(z-(a-1)*.5),yy+56,17);
     else label(ok?'待巡演':'第 '+(j+1)+' 站',xx+35,yy+66,11,ok?tint[r]:dim,'center',ink);
   }
   inset(u,y,229,267,'#221e36','#704963');
   icon(fd[1],u+9,y+8,31);
   label(fd[0],u+47,y+21,16,tint[r],'left',ink,true);
   label(G.lines[r][k%6].cat+'的花车',u+13,y+51,12,ivory);
   label('最高 '+best+' 分',u+216,y+51,12,gold,'right',ink);
   for(let j=0;j<3;j++){
     const xx=u+18+69*j;
     if(rank>j)icon('blossom',xx,y+67,23);
     else alpha(.35,()=>icon('blossom',xx,y+67,23));
     num(next[j],xx+30,y+75,1,rank>j?gold:dim);
   }
   box(u+13,y+98,203,1,'#5a4665');
   label(fd[2],u+115,y+116,11,ivory,'center',null,false,212);
   for(let j=0;j<3;j++){
     icon(['pin','basket','blossom'][j],u+13,y+132+25*j,20);
     label(['Z X C 或鼠标追门收花','左右移动花车接花球','对准发光的门送出花束'][j],u+41,y+142+25*j,12,dim,'left',ink);
   }
   if(open||a)modalButton(a?'tourResume':'tourStart',u+9,y+216,210,40,a?'继续 · '+T.floats[a.k][0]:'开始巡演  ·  约 50 秒','green',a?'clock':'flag');
   else{icon('lock',u+20,y+221,27);label(!s.unlocked?'第一座车间达标后开放':'抵达'+G.shifts[r]+'第 '+(k%6+1)+' 站开放',u+54,y+236,12,dim)}
   const end=v.scores.every((q,i)=>T.grade(i,q));
   label('三幕接力，收花越多，下一幕的车斗越宽，金花球也越多。',x+2,y+284,12,ivory);
   if(a){
     modalButton('tourDiscard',x,y+304,127,36,'放弃这场','rose');
     label('已停在第 '+(a.act+1)+' 幕  ·  '+T.total(a)+' 分',x+139,y+322,12,dim);
     if(!a.sleep)modalButton('tourPause',x+w-206,y+304,206,37,'暂存并返回工厂','honey','clock');
     else modalButton('close',x+w-155,y+304,155,37,'回到工厂','honey');
   }else{
     modalButton('showMap',x,y+304,127,36,'车间地图','purple','map');
     modalButton('tourLoop',x+134,y+304,289,36,end?'返场巡演   第 '+(v.finales+1)+' 场':'返场巡演  ·  18 辆花车各得一朵花','teal',end?'flag':'lock',!end);
     modalButton('close',x+w-154,y+304,154,36,'回到工厂','honey');
   }
 }
 function prizes(t){
   const [x,y,w]=windowFrame('巡演奖品','blossom',634,392);
   const v=game.s.tour,n=T.medals(v);
   label('共 '+n+' 朵花   ·   成功返场 '+v.finales+' 次',x+w-42,y-26,12,gold,'right',ink,true);
   for(let j=0;j<3;j++){
     const xx=x+203*j,ok=T.decorated(v,j)===6,on=v.trail===j;
     inset(xx,y,197,135,on?'#653248':'#29233e',on?gold:'#775679');
     scene(6*j+1,t,xx+4,y+4,189,60);
     label(costumes[j]+'   '+T.decorated(v,j)+'/6',xx+98,y+78,13,tint[j],'center',ink,true);
     modalButton('tourTrail'+j,xx+6,y+94,185,34,on?'关闭落花':ok?'装上特效':'本街 6 车各得一朵花',on?'green':'purple',ok?'blossom':'lock',!ok);
   }
   const awards=[[12,'热量 +18%'],[24,'连发 +2 颗'],[36,'金珠倍率 +4'],[48,'自动速度 +22%'],[54,'金币 ×2']];
   awards.forEach(([m,name],j)=>{
     const xx=x+121*j;
     inset(xx,y+145,117,57,n>=m?'#294a4f':'#2b213e',n>=m?mint:'#7e5e76');
     icon(n>=m?'blossom':'lock',xx+12,y+151,19);label(m+' 朵花',xx+39,y+161,11,n>=m?gold:dim);
     label(name,xx+58,y+185,12,n>=m?mint:ivory,'center',ink,true);
   });
   label('每朵花永久增加 3.5% 金币，返场每成功一次再加 5%。',x+4,y+223,13,ivory);
   label('一辆车最多三朵。每朵首次获得时送一粒星砂，返场达标再送一粒。',x+4,y+247,12,dim);
   label('落花装饰跟随动态特效设置。',x+4,y+291,12,dim);
   modalButton('tour',x+w-154,y+274,154,37,'回到巡演','honey');
 }
 function result(t){
   const a=game.tourResult,k=a.k;
   const [x,y,w]=windowFrame(a.stars?'花车抵达终点':'巡演结束','blossom',488,405);
   label(a.record?'刷新纪录！':T.floats[k][0],x+w-41,y-25,13,gold,'right',ink,true);
   scene(k,t,x+2,y,454,127);
   for(let i=0;i<3;i++)icon(i<a.stars?'blossom':'lock',x+w/2+(i-1)*38-17,y+9,34);
   for(let j=0;j<3;j++){
     const xx=x+153*j;inset(xx,y+134,149,50);
     icon(['pin','basket','blossom'][j],xx+9,y+144,30);
     label(T.words[j],xx+49,y+148,11,dim);
     label([a.bloom+' 朵 ×2',a.harvest+' 球  金色 +'+a.gilt,a.sent+' 束 ×2'][j],xx+49,y+168,12,ivory,'left',ink,true);
   }
   label(a.score+' 分',x+13,y+206,19,gold,'left',ink,true);
   label(a.stars?'鱼干 +'+a.fish+'   星砂 +'+a.stardust+(a.lap?'   返场 +5%':''):'再得 '+(T.targets(k)[0]-a.score)+' 分拿到第一朵花',x+w-9,y+206,13,mint,'right',ink,true);
   label(a.trail>=0?'全街达标！已装上落花特效「'+costumes[a.trail]+'」':a.stars===3?'三朵花全拿到了！':'目标分数    '+T.targets(k).join('   /   '),x+w/2,y+246,13,ivory,'center',ink,true);
   modalButton('tour',x,y+281,134,39,'选花车','purple','blossom');
   modalButton(a.loop?'tourLoop':T.unlocked(game.s,k+1)?'tourNext':'tourReplay',x+140,y+281,157,39,a.loop?'再来一轮':T.unlocked(game.s,k+1)?'下一辆':'再来一次','honey','flag');
   modalButton('close',x+304,y+281,154,39,'回到生产','teal');
 }
 function discard(){
   const [x,y,w]=windowFrame('放弃本场巡演？','blossom',402,208);
   label('放弃后，本场 '+T.total(game.s.tour.trip)+' 分将不计入纪录。',x+w/2,y+29,13,ivory,'center',ink);
   label('已经获得的花和奖励都会保留。',x+w/2,y+56,12,dim,'center');
   modalButton('tour',x+12,y+89,166,37,'保留进度','teal');
   modalButton('tourForget',x+190,y+89,166,37,'放弃巡演','rose');
 }
 function hud(t){
   const a=game.s.tour.trip,x=532,y=63,q=T.floats[a.k],r=Math.floor(a.k/6);
   const high=zone('tour',x,y,250,78,'花车巡演  ·  按 D 右移，按 A 左移，按回车查看与暂存');
   edge(x,y,250,78,high,6);
   slice('boulevard'+r,0,0,454,140,x+4,y+4,242,68);
   box(x+4,y+4,242,68,'#15142bb6');
   icon('blossom',x+7,y+5,23);
   label(q[0],x+37,y+16,13,tint[r],'left',ink,true);
   label(T.total(a)+' 分',x+238,y+16,13,gold,'right',ink,true);
   const value=[a.bloom+'/8',a.harvest+'/14',a.sent+'/8'][a.act];
   label(T.words[a.act]+'    '+value,x+13,y+39,13,white,'left',ink,true);
   label(Math.ceil(T.duration(a)-a.t)+' 秒',x+237,y+39,13,white,'right',ink,true);
   bar(x+12,y+53,225,13,1-a.t/T.duration(a),'rose');
 }
 function stage(t){
   const s=game.s,a=s.tour.trip,k=a.k,r=Math.floor(k/6),v=a.act;
   const id=T.aim(a),slot=game.gates[id],sent=a.sent>=8,hit=v===0&&!!(a.mask&(1<<T.position(a)));
   const cue=v===0&&!hit||v===2&&!sent;
   if(v===1){
     zone('tourCart',36,78,468,333,'',false);
     box(36,77,468,337,'#170e2ba7');

     for(let j=0;j<14;j++){
       if(a.found&(1<<j))continue;
       const m=T.drop(a,j);if(!m)continue;
       if(!m.blind)for(let u=0;u<3;u++)box(m.target-6+5*u,359,3,3,m.gold?gold:ivory);
       const c=m.gold?gold:tint[r];
       if(m.gold)glow(m.x-12,m.y-12,24,24,gold,.75);
       for(let d=1;d<=3;d++)box(m.x-1+Math.sin(d*4)*4,m.y-10-d*5,3,3,c);
       icon(m.gold?'gold':'blossom',m.x-14,m.y-14,28);
     }
     const w=2*T.width(a);
     panel(a.cart-w/2,332,w,9,ink,3);box(a.cart-w/2+2,333,w-4,3,ivory);box(a.cart-w/2+4,336,w-8,2,tint[r]);
     parade(k,a.cart-41,334,82,t);
     for(let j of [-1,1])tick(a.cart+(T.width(a)+8)*j,334,4,gold,j===1?'l':'r');
   }
   if(v===2){
     zone('tourToss',36,78,468,333,'',false);
     box(36,166,468,248,'#1d0b32ae');
     const x=T.track(a),ok=Math.abs(x-slot.x)<=T.radius(a);
     const l=slot.x-T.radius(a),w=2*T.radius(a);
     for(let n=0;n<19;n++)box(l,170+n*9,w,7,ok?'#64f3a337':'#feb47923');
     for(let j=0;j<24;j++)for(let u of [l,l+w])box(u,171+7*j,2,4,ok?mint:gold);
     box(36,393,468,8,ink);box(36,394,468,2,'#dfa66b');
     parade(k,x-44,330,88,t);
     const flash=game.floral?.throw,age=flash?a.t-flash.when:1;
     if(flash&&age<.39){
       const p=age/.39;
       const hx=flash.x+p*(flash.hit?flash.dest-flash.x:0);
       icon('blossom',hx-15,316-179*p,30);
     }else icon('blossom',x-15,277,30);
     const y=225;
     panel(207,y,126,28,ink,4);
     label(ok?'送花！  空格':a.cool?'再试一次':'瞄准'+side[id]+'门',270,y+13,13,ok?mint:gold,'center',ink,true);
   }
   if(cue){
     const x=slot.x-slot.w/2,y=131,c=tint[r];
     stroke(x-3,y-1,slot.w+6,37,ink,3);stroke(x-2,y,slot.w+4,35,c,2);
     for(let d=0;d<9;d++)box(x+5+d*(slot.w-10)/8,y-1,3,3,Math.floor(t*4+d)%2?white:gold);
     icon('blossom',x-12,y-7,26);
     tick(slot.x,174+Math.sin(t*6)*2,5,c,'u');
   }
   if(v===0){
     const x=s.aim<270?322:48,y=88;
     panel(x,y,170,30,ink,3);
     for(let j=0;j<8;j++){
       if(a.mask&(1<<j))icon('blossom',x+4+j*20,y+3,20);
       else{
         num('ZXC'[T.lane(a,j)],x+15+j*20,y+9,1,j===T.position(a)?gold:j<T.position(a)?'#93596b':dim,'center');
         if(j===T.position(a))box(x+6+j*20,y+20,18,2,gold);
       }
     }
     box(x+3,y+26,164*(1-a.t%T.rhythm(a)/T.rhythm(a)),2,tint[r]);
   }
   if(v===1||v===2){
     panel(136,85,268,34,'#1d1737eb',4);
     label(v===1?'移动鼠标接花球 · 金色双倍':'对准亮门，单击或按空格送花',270,100,13,ivory,'center',ink,true);
   }
   if(a.intro>0){
     const x=99,y=192;
     panel(x-4,y-4,350,83,'#120f25f4',7);stroke(x,y,342,75,tint[r],2);
     icon(T.floats[k][1],x+13,y+14,45);
     label('第 '+(v+1)+' 幕  ·  '+T.words[v],x+72,y+22,17,gold,'left',ink,true);
     label(tips[v],x+72,y+49,13,white,'left',ink,true);
     box(x+5,y+69,332*a.intro/1.8,3,tint[r]);
   }
 }
 return {menu,prizes,result,discard,trail,hud,stage};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryTourView;
