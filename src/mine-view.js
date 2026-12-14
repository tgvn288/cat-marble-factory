const FactoryMineView=(()=>{
'use strict';
const M=FactoryMine,{short,clamp}=FactoryGame;
const {ink,ivory,gold,dim,mint,muted,white,lavender,aqua,red,orange}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {box,panel,edge,inset,plate,label,num,art,slice,icon,cat,clip,bar,alpha,tick,sparkle,g}=p;
 function entrance(t){
   const v=game.s.mine,x=35,y=409,over=zone('mine',x,y,127,20,'糖晶矿洞 · 发射弹珠开矿，击败守护兽  V');
   panel(x,y+1,127,20,ink,4);
   panel(x+2,y+2,123,16,over?'#8752a0':'#5b3e72',2);
   box(x+5,y+2,116,1,'#b96fd3');icon('mine',x+2,y-2,22);
   label('糖晶矿洞',x+25,y+10,11,ivory,'left',ink,true);
   num(v.opened?'B'+short(v.depth):'NEW',x+89,y+7,1,v.opened?lavender:gold,'center');
   keycap(x+105,y+3,'V',17,over);
 }
 function field(t){
   const m=game.shaft,v=game.s.mine;
   const depth=v.depth-(m.delay>0?1:0),k=M.world(depth),c=M.colors[k];
   const shake=game.s.prefs.motion?Math.floor(m.quake*10):0;
   zone('shaft',36,77,468,334,'',false);
   art('mine'+k,36,77);
   clip(36,77,468,337,()=>{
     if(game.s.prefs.motion){
       for(let j=0;j<17;j++){
         const y=394-(j*137+t*12)%293,x=46+(j*53)%441;
         box(x,y,1,2,c);if(j%5===2)sparkle(x,y,2,c);
       }
     }
     g.save();
     if(shake)g.translate(Math.round(shake*Math.cos(m.age*82)),Math.round(shake*Math.sin(m.age*107)));
     for(const b of m.tiles){
       if(!b.hp)continue;
       const ratio=b.hp/b.max,j=b.kind,hit=b.flash>0;
       const dz=Math.floor(20*b.flash),x=b.x,y=b.y+dz;
       if(j===7){
         slice('guardians',(hit?2:Math.floor(t*1.8)%2)*150,k*61,150,61,x,y);
         bar(x+8,y+48,134,12,ratio,'rose');
         num(short(b.hp),x+75,y+47,1,white,'center',ink);
         if(!hit&&game.s.prefs.motion)sparkle(x+11,y+8,3+Math.floor(Math.sin(6*t)),c);
       }else{
         const variant=ratio>.74?0:ratio>.34?1:2;
         slice('stones',j*50,(k*3+variant)*30,50,30,x,y);
         if(j===5&&b.hp<10||j===3&&b.hp<10)num(b.hp,x+25,y+10,1,ink,'center',ivory);
         else{
           const str=short(b.hp),w=8+p.width(str);
           panel(x+25-w/2,y+7,w,13,'#1b132cdf',2);num(str,x+25,y+10,1,ivory,'center');
         }
         if(j===6&&Math.sin(t*4+b.x)>.6)sparkle(x+41,y+3,3,white);
         if(ratio<1){box(x+6,y+23,38,3,ink);box(x+7,y+24,Math.floor(36*ratio),1,ratio>.35?mint:red)}
       }
       if(hit)alpha(.38*b.flash/.13,()=>panel(x+1,y+1,b.w-2,b.h-2,white,5));
     }
     g.restore();
     if(game.s.prefs.guide){
       const wall=m.tiles.find(b=>b.hp>0&&v.aim>b.x-4&&v.aim<b.x+b.w+4);
       for(let yy=127+Math.round(t*38)%7;yy<(wall?.y||399);yy+=7)box(v.aim-1,yy,2,3,'#fff7adda');
     }
     for(const b of m.shots){
       const x=b.x,y=b.y;
       const id=b.child?3:b.pierce?4:7;
       box(x-b.dx*.026-1,y-b.dy*.026-1,3,3,'#d4ddff7c');
       slice('marbles',id*28+8,36,13,13,x-6,y-6);
     }
     for(const s of m.bursts){
       const hue=[c,lavender,gold,red,'#a8bdd3',aqua,gold,ivory][s.k];
       if(s.life>.4)sparkle(s.x,s.y,3,hue);
       else box(s.x,s.y,Math.max(1,Math.round(s.life*10)),3,hue);
     }
     for(const q of m.labels){
       alpha(Math.min(1,q.life*4),()=>{
         panel(q.x-18,q.y-5,36,12,'#261839ad',2);
         if(q.text[0]==='+')num(q.text,q.x,q.y-3,1,q.col,'center',ink);
         else label(q.text,q.x,q.y,11,q.col,'center',ink,true);
       });
     }
     if(m.wave>0){
       const f=m.wave/.45;
       alpha(f*.45,()=>box(m.anchor-76,94,152,295,'#db9dff'));
       for(let j=-1;j<2;j++){
         glow(m.anchor+52*j-6,110,12,278,'#ffe7ff',f);
         alpha(f,()=>box(m.anchor+52*j-4,109,8,278,'#fff5ca'));
       }
     }
     const live=v.charge>=100;
     panel(44,386,452,25,ink,4);
     icon('drill',48,387,21);
     label('冲击钻',74,398,12,ivory,'left',ink,true);
     bar(117,391,180,15,v.charge/100,live?'teal':'purple');
     num(Math.floor(v.charge)+'%',325,395,1,live?mint:lavender,'center');
     modalButton('strike',354,386,136,25,live?'S  凿穿三列':'充能中','honey','',!live);
     if(m.combo>1&&game.s.prefs.motion){
       const xx=v.aim<200?372:58;
       panel(xx,124,101,23,ink,4);num(m.combo+' HIT!',xx+50,128,2,gold,'center',ink,1);
     }
     if(m.delay>0){
       const alpha0=Math.min(1,Math.min(1.1-m.delay,m.delay)*7);
       alpha(alpha0,()=>{
         panel(127,199,286,88,ink,7);panel(130,202,280,80,'#462f52',5);
         for(const u of [143,355])icon('gem',u,213,39);
         label('第 '+depth+' 层已挖通！',270,229,16,gold,'center',ink,true);
         label('糖晶 +'+short(m.cleared),270,259,14,mint,'center',ink,true);
       });
     }
   });
   art('frame',19,63);
   art('cart',v.aim-34,72);cat(game.s.cat,Math.floor(t*2)%2,false,v.aim-14,74,28);
   if(m.held)sparkle(v.aim+21,97,3+Math.round(Math.sin(t*13)),gold);
   panel(148,58,244,21,ink,3);panel(150,60,240,15,'#583c63',2);
   label('糖晶矿洞   ·   '+M.regions[k]+'  B'+short(depth),270,68,12,c,'center',ink,true);
   panel(148,411,244,17,ink,3);
   label('每挖通一层都能提升全厂金币收益',270,419,11,ivory,'center');
 }
 function side(t){
   const v=game.s.mine,m=game.shaft,z=v.depth-(m.delay>0?1:0);
   const i=M.world(z),guard=m.guard;
   edge(532,63,250,78,true);panel(537,68,240,66,'#362445',4);
   icon('gem',546,73,25);num(short(v.crystal),576,78,2,lavender,'left',ink);
   modalButton('fossils',679,72,49,27,'矿册','purple');modalButton('leaveMine',729,72,43,27,'返回','honey');
   const txt=guard?M.guards[i]+'   '+(guard.hp?short(guard.hp)+' / '+short(guard.max):'已击败'):'余下 '+m.alive+' 块';
   label(txt,547,113,11,guard?gold:ivory,'left',ink,true,115);
   bar(662,107,107,15,guard?guard.hp/guard.max:1-m.alive/m.tiles.length,guard?'rose':'green');
   art('panel',532,148);
   const x=544,y=158,w=226;
   icon('mine',x,y-1,23);label('矿机改造',x+30,y+10,13,ivory,'left',ink,true);
   label('永久保留',x+w-2,y+10,11,mint,'right');
   for(let k=0;k<5;k++){
     const xx=x,yy=y+27+k*38,def=M.machine[k],lv=v.levels[k],max=lv>=def.max,cost=M.cost(v,k);
     const can=cost<=v.crystal&&!max;
     const hi=zone('mineBuy'+k,xx,yy,w,36,'',can);
     inset(xx,yy,w,36,hi?'#543654':'#2b213d');
     icon(def.icon,xx+3,yy+4,26);
     label(def.name,xx+35,yy+10,11,ivory,'left',ink,true);
     num('LV.'+(lv+1),xx+143,yy+7,1,lavender,'right');
     const a=M.value(k,lv),b=M.value(k,lv+1);
     const val=short(a,2);
     label((k===1?a:val)+(max?'':' → '+(k===1?b:short(b)))+' '+def.unit,xx+35,yy+24,10,mint,'left',null,false,112);
     const off=plate(xx+150,yy+3,73,29,can?'green':'steel',4,can&&press('mineBuy'+k));
     if(!max){
       icon('gem',xx+153,yy+8+off,17);num(short(cost),xx+196,yy+13+off,1,can?ink:white,'center',can?null:ink);
       if(!can){box(xx+156,yy+24,61,2,ink);box(xx+156,yy+24,61*Math.min(1,v.crystal/cost),2,lavender)}
     }else label('已满级',xx+186,yy+16,11,ivory,'center');
   }
   modalButton('mineAuto',x,y+221,w,35,v.foes?('自动瞄准  '+(v.auto?'开':'关')):'击败首领后解锁自动瞄准',v.auto?'green':'purple',v.foes?'auto':'lock',!v.foes);
   panel(11,431,779,18,'#251c36f0',3);
   label('移动瞄准  ·  按住左键或空格加速  ·  S 冲击钻  ·  1~5 改造  ·  V 回工厂',23,440,11,ivory);
   label('全厂金币 +'+short(Math.round((game.mineBoost-1)*100))+'%',768,440,11,mint,'right',ink);
 }
 function mine(t){field(t);side(t)}
 function fossils(t){
   const v=game.s.mine,[x,y,w]=windowFrame('糖晶矿册','geode',596,390);
   label('累计挖掘 '+short(v.broken)+' 块',x+w-43,y-25,12,ivory,'right',ink);
   const k=M.world(v.depth);
   for(let j=0;j<7;j++){
     const xx=x+81*j;
     inset(xx,y,77,66);
     slice('stones',50*j,k*90,50,30,xx+13,y+6);
     label(M.ores[j],xx+38,y+49,12,ivory,'center',ink,true);
   }
   label('晶簇给更多糖晶，补给箱送鱼干。红糖会连锁爆开，青晶分出五颗弹珠。',x+3,y+82,12,ivory);
   label('铁糖块更硬，星屑矿给大量糖晶与充能。第 5 层起每 5 层遇见一位守护兽。',x+3,y+103,12,dim);
   for(let i=0;i<6;i++){
     const xx=x+189*(i%3),yy=y+119+Math.floor(i/3)*72,open=v.fossils[i]>0;
     inset(xx,yy,185,69);
     alpha(open?1:.36,()=>slice('guardians',Math.floor(t*1.4)%2*150,i*61,150,61,xx+3,yy+8,110,45));
     label(M.guards[i],xx+145,yy+20,12,open?M.colors[i]:dim,'center',ink,true);
     if(open)num('×'+v.fossils[i],xx+145,yy+38,1,gold,'center');
     else label('B'+(5+5*i),xx+145,yy+41,11,muted,'center');
   }
   label('每层全厂金币 +2.5%（前 400 层），每只守护兽再加 10%。',x+1,y+281,11,mint);
   label('30 层后进入下一个循环，糖晶产量与难度同步提升。',x+1,y+302,11,dim);
   modalButton('close',x+w-123,y+273,122,37,'继续挖矿','green','mine');
 }
 return {entrance,mine,fossils};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryMineView;
