const FactoryRailView=(()=>{
'use strict';
const R=FactoryRail,{short,clamp}=FactoryGame;
const {ink,dim,muted,mint,white,ivory,aqua,lavender,red,orange,gold}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {edge,plate,inset,art,slice,icon,cat,panel,box,bar,num,label,alpha,sparkle,clip,tick}=p;
 function logo(t){
   const v=game.s.rail,ready=R.can(game.s);
   const over=zone('rail',14,5,191,51,'猫爪站 · 故事手册与货运列车  N');
   if(over||ready){
     const x=172,y=28+Math.round(1.5*Math.sin(t*6));
     glow(x,y,27,21,gold,.44);
     icon('ticket',x,y,26);sparkle(x+21,y+3,3,white);
   }
 }
 function badge(t){
   const s=game.s,r=s.rail,ok=R.can(s),x=200,y=58;
   if(s.unlocked||r.trip)return;
   const high=zone('rail',x,y,140,22,'站台故事  N');
   panel(x,y+1,140,20,ink,4);panel(x+2,y+2,136,16,ok?'#8a4b37':high?'#80514b':'#493449',2);
   icon('train',x+4,y,20);
   label(ok?'车站来信 · 领奖':'猫爪站 · 任务',x+26,y+10,11.5,ok?gold:ivory,'left',ink,true,80);
   keycap(x+115,y+3,'N',19,high);
   if(ok)sparkle(x+110,y+5,2,gold);
 }
 function car(index,x,y,t,small=false){
   const w=small?64:96,h=small?39:58;
   const offset=Math.round(Math.sin(16*t+index)*.7);
   slice('train',96*index,0,96,58,x,y+offset,w,h);
   if(!index){
     const xx=x+(small?9:12),yy=y+(small?5:9);
     cat(game.s.cat,Math.floor(t*2)%2,false,xx,yy+offset,small?18:29);
     for(let i=0;i<4;i++){
       const tm=(t*.85+.25*i)%1;
       const scale=small?.66:1;
       alpha(.88*(1-tm),()=>panel(x+(62-29*tm)*scale,y-32*tm*scale-1,(8+12*tm)*scale,(7+9*tm)*scale,'#fff2cd',4));
     }
   }
 }
 function scene(x,y,t,r,completed=false){
   const level=r.chapter;
   const theme=r.skies>=0?r.skies:level<2?0:level<6?1:level<10?2:3;
   clip(x,y,616,134,()=>{
     slice('railway',0,134*theme,616,134,x,y);
     const stage=level<2?0:level<4?1:level<6?2:level<7?3:4;
     for(let j=0;j<stage;j++)slice('station',0,134*j,616,134,x,y);
     if(level<2){
       for(let i=0;i<7;i++){
         const xx=x+65+i*78;icon('lumber',xx,y+78,24);
       }
     }
     if(level>=4)for(const xx of [442,492])box(x+xx,y+58,12,7,'#ffe6a580');
     if(level>=5){
       const many=Number(level>=8)+Number(level>=9)+Number(level>=11);
       const range=(t*47)%(900+many*98),tx=Math.round(range<360?range:range<538?360:range-178);
       const px=completed?tx-70:260;
       for(let j=many;j>=0;j--)car(j,x+px-j*94,y+38,t);
     }
     let count=Math.min(9,level+1);
     for(let i=0;i<count;i++){
       const x0=x+(i<6?76+i*46:458+(i-6)*43);
       const k=i===0?game.s.cat:level===12?(i%3)*6+Math.floor(i/3):Math.min(game.s.seen,i);
       cat(k,t%5<.19?3:Math.floor(t*1.7+i)%2,i%2===0,x0,y+86+Math.sin(3*t+i)*1.1,35);
     }
     if(theme===3){
       for(let i=0;i<27;i++)sparkle(x+12+((i*107)%586),y+4+((i*37)%41),Math.max(1,Math.floor(2+Math.sin(t*3+i)*1.5)),gold);
     }
     if(level>=12&&game.s.prefs.motion){
       for(let j=0;j<3;j++){
         const u=(t*.68+j/3)%1;
         for(let i=0;i<16;i++){
           const a=i*Math.PI/8;
           alpha(1-u,()=>sparkle(x+104+j*201+34*u*Math.cos(a),y+25+24*u*Math.sin(a)+12*u*u,2,[aqua,gold,'#ff93bd'][j]));
         }
       }
     }
   });
   stroke(x,y,616,134,ink,2);
   if(ui.stamp&&t-ui.stamp.at<2.2){
     const item=R.chapters[ui.stamp.id];
     panel(x+121,y+92,374,31,ink,4);panel(x+123,y+94,370,25,'#315141',3);
     label(item.work+'    鱼干 +'+item.fish+'  木材 +'+item.wood,x+308,y+107,13,mint,'center',ink,true);
   }
   const name=['晚霞','晴空','橘日','星夜'][theme];
   const hot=zone('sky',x+534,y+6,76,23,'',true);
   panel(x+535,y+7,74,21,hot?'#633e58':'#27203dd9',3);
   icon('sun',x+537,y+9,16);label(name,x+558,y+17,11,ivory,'left',ink,true);tick(x+597,y+17,4,gold,'r');
 }
 function station(t){
   const s=game.s,r=s.rail,rail=ui.modal==='rail',ch=r.chapter;
   const [x,y,w]=windowFrame('猫爪站','train',646,421);
   modalButton('rail',x+145,y-40,112,28,'来信  '+ch+'/12',rail?'honey':'purple','ticket');
   modalButton('trains',x+265,y-40,115,28,'货运列车',!rail?'teal':'purple','train');
   modalButton('photo',x+388,y-40,126,28,'照相馆','teal','camera');
   scene(x,y,t,r,!rail||ch===12);
   if(!rail){freight(x,y+142,w,t);return}
   const id=clamp(ui.page??Math.min(11,ch),0,Math.min(11,ch)),e=R.chapters[id];
   const archive=id<ch,done=archive||R.can(s);
   const yy=y+142;
   inset(x,yy,w,91,'#37273e');
   cat(e.cat,Math.floor(t*1.5)%2,true,x+9,yy+10,65);
   label('第 '+(id+1)+' 封  ·  '+e.name,x+87,yy+18,15,gold,'left',ink,true);
   label(FactoryGame.lines[Math.floor(e.cat/6)][e.cat%6].cat+'  寄来',x+w-14,yy+19,11,dim,'right');
   e.letter.forEach((l,j)=>label(l,x+87,yy+45+j*20,12,ivory,'left',null,false,516));
   modalButton('prevLetter',x,y+241,34,28,'<','purple','',id<=0);
   for(let i=0;i<12;i++){
     const px=x+42+i*45;
     const lit=i===id,locked=i>ch,on=zone('letter'+i,px,y+242,40,25,'',!locked);
     plate(px,y+242,40,25,lit?'honey':locked?'well':on?'teal':'purple',3);
     if(locked)icon('lock',px+11,y+244,18);else num(('0'+(i+1)).slice(-2),px+20,y+250,1,lit?ink:i<ch?mint:ivory,'center',lit?null:ink);
   }
   modalButton('nextLetter',x+w-34,y+241,34,28,'>','purple','',id===Math.min(ch,11));
   label(archive?'已完成 · '+e.work:e.task,x+2,y+289,13,done?mint:gold,'left',ink,true);
   const val=Math.min(e.target,Math.floor(e.read(s)));
   if(!archive){
     bar(x+228,y+281,102,14,R.progress(s),done?'green':'honey');
     num(val+'/'+e.target,x+342,y+285,1,ivory);
   }
   icon('fish',x+1,y+305,19);num('+'+e.fish,x+24,y+312,1,aqua);
   icon('lumber',x+57,y+305,19);num('+'+e.wood,x+80,y+312,1,gold);
   label(archive?'这封信已收进站长的抽屉。':e.hint,x+2,y+338,11,dim,'left',null,false,440);
   if(archive)modalButton(ch===12?'lastRide':'currentLetter',x+w-178,y+291,178,45,ch===12?'乘坐末班车':'回到最新来信',ch===12?'honey':'teal','train');
   else modalButton(done?'repair':'objective',x+w-188,y+291,188,45,done?e.work+' · 领奖':'前往完成',done?'green':'honey',done?'gift':'map');
 }
 function freight(x,y,w,t){
   const r=game.s.rail;
   const index=Math.max(0,Math.min(ui.trainPick??0,3)),e=R.departures[index];
   for(let i=0;i<4;i++){
     const a=R.departures[i],xx=x+155*i,open=r.chapter>=a.unlock;
     const hi=zone('trainPick'+i,xx,y,150,67,'');
     inset(xx,y,150,67,i===index?'#674652':hi?'#493956':'#291f39',i===index?gold:'#614866');
     if(i===index)stroke(xx+1,y+1,148,64,gold);
     icon(a.icon,xx+8,y+7,25);label(a.name,xx+41,y+19,13,open?ivory:dim,'left',ink,true);
     if(open)label('完成 '+r.runs[i]+' 趟',xx+75,y+46,11,mint,'center');
     else label('第 '+a.unlock+' 封信后解锁',xx+75,y+46,11,dim,'center');
   }
   label(e.reward,x+5,y+87,12,gold);
   label('28 秒装 12 车货。瞄准带车票的上门，每节命中一次就能装满。',x+5,y+113,12,ivory);
   label('自动瞄准不会换门，按 Z / X / C 追车票，或用三线齐发。',x+5,y+135,11,dim);
   const locked=r.chapter<e.unlock;
   label('总装货 '+short(r.load)+' 节   ·   最佳 '+r.best+' / 12',x+5,y+175,12,mint,'left',ink,true);
   modalButton('startTrain',x+w-200,y+153,197,42,locked?'尚未开通':r.rest?'整备中 '+Math.ceil(r.rest)+' 秒':'发车 · 28 秒','green','train',locked||!!r.rest);
 }
 function trainHud(t){
   const r=game.s.rail,a=r.trip;
   if(!a)return;
   const d=R.lane(a),gate=game.gates[d.gate],loaded=a.last>d.id;
   const x=532,y=63;
   edge(x,y,250,78,true);panel(x+5,y+4,240,67,'#293346',3);
   icon('train',x+8,y+7,25);
   label(R.departures[a.index].name,x+40,y+18,14,gold,'left',ink,true);
   num(a.filled+'/12',x+157,y+15,1,white,'center');
   num(Math.ceil(a.time)+'S',x+210,y+10,2,a.time<5?red:aqua,'center',ink,1);
   label(loaded?'已装好':('瞄准'+['左','中','右'][d.gate]+'门'),x+10,y+42,12,loaded?mint:gold,'left',ink,true);
   bar(x+80,y+36,77,12,d.time*12/28,'honey');
   label(d.next===undefined?'最后一节':'下节  '+['左','中','右'][d.next]+'门',x+235,y+42,12,ivory,'right',ink,true);
   for(let i=0;i<12;i++){
     const xx=x+11+19*i,yy=y+54;
     panel(xx,yy,17,12,ink,2);panel(xx+2,yy+1,13,7,i<a.filled?'#3ade99':i<=d.id?'#653547':'#524362',1);
     if(i<a.filled)box(xx+4,yy+2,9,2,'#c5f390');
   }
   zone('rail',x,y,250,78,'暂停本次行程');
   const gx=Math.round(gate.x);
   if(!loaded){
     glow(gx-50,133,100,31,gold,.56);
     if(Math.sin(9*t)>.03)stroke(gx-50,130,100,37,gold,2);
     icon('ticket',gx-15,105+Math.round(Math.sin(8*t)*1.8),30);
     tick(gx,130,5,gold,'d');
   }else icon('gift',gx-12,110,24);
 }
 function finish(t){
   const a=game.lastTrain,[x,y,w]=windowFrame(a.perfect?'十二节全满！':'货运列车到站','train',452,277);
   inset(x,y,w,91,'#29233e');
   for(let i=3;i>=0;i--)car(i,x+w/2+80-i*92,y+19,t);
   label(R.departures[a.index].name+'   ·   已装 '+a.n+' / 12 节',x+w/2,y+115,14,gold,'center',ink,true);
   const gains=[];
   if(a.wood)gains.push('木材 +'+a.wood);if(a.fish)gains.push('鱼干 +'+a.fish);if(a.crystal)gains.push('糖晶 +'+short(a.crystal));if(a.index===3&&a.n)gains.push(a.n*4+' 秒双倍金币');
   label(gains.join('   ')||'这班车没装满一节，下一次试试按住空格。',x+w/2,y+140,12,mint,'center',ink,true,w-20);
   modalButton('trains',x+14,y+168,172,35,'查看列车','teal','train');
   modalButton('close',x+207,y+168,197,35,'回工厂','green');
 }
 return {logo,badge,station,trainHud,finish};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryRailView;
