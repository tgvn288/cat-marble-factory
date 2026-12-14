const FactoryVillageView=(()=>{
'use strict';
const V=FactoryVillage,{short,stops,night,clamp}=FactoryGame;
const {ink,ivory,dim,mint,gold,white,muted,orange,aqua,red}=FactoryPixels.colors;
const catName=i=>i<0?'未安排':FactoryGame.lines[Math.floor(i/6)][i%6].cat;
const clock=t=>Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2);
function create({game,p,ui,zone,windowFrame,modalButton,stroke,press}){
 const {g,box,panel,plate,inset,edge,art,slice,icon,cat,alpha,clip,num,label,bar,sparkle}=p;
 function resource(sym,x,y,text,color=gold,w=84){
   panel(x,y,w,25,'#291b32ee',3);
   icon(sym,x+1,y+1,23);num(text,x+w-8,y+9,1,color,'right',ink);
 }
 function street(t){
   const s=game.s,v=s.village;
   art('village',36,77);
   clip(36,77,468,337,()=>{
     for(let i=0;i<19;i++){
       const x=41+(i*27+t*9)%455,y=396+Math.sin(i)*3+i%5*3;
       if(Math.abs(x-269)>24)box(x,y,5+i%8,1,'#c1ffde');
     }
     for(let n=0;n<3;n++){
       const x=36+Math.abs((t*(11+4*n)+305*n)%976-488),y=77+(n===2?278:145);
       if(n===1)icon('carticon',x,y-17,22);
       else cat((n+1)%Math.max(1,s.seen+1),Math.floor(t*3)%2,false,x-8,y-17+Math.sin(t*4),20);
     }
     for(let i=0;i<6;i++){
       const k=v.levels[i],staff=v.staff[i],selected=ui.plot===i;
       const x=36+90+144*(i%3),foot=77+110+133*Math.floor(i/3);
       const hot=zone('plot'+i,x-57,foot-83,114,108,'');
       if(k>=2){
         for(let n=0;n<4;n++){
           const time=(t*.9+n/4)%1;
           alpha(.72*(1-time),()=>panel(x+19+Math.round(4*time),foot-78-time*25,4+Math.round(5*time),5+Math.round(4*time),'#fffcd8',2));
         }
       }
       const up=hot&&!press('plot'+i)?2:0;
       if(k===0&&V.rank(v)<V.buildings[i].need)alpha(.7,()=>slice('buildings',104*i,0,104,87,x-52,foot-81-up));
       else slice('buildings',104*i,87*k,104,87,x-52,foot-81-up);
       if(staff>=0)cat(staff,Math.floor(t*1.5+i)%2,false,x+23,foot-23-up,28);
       if(!k&&V.rank(v)<V.buildings[i].need)icon('lock',x+18,foot-53,22);
       else if(V.can(v,i)){
         const y=foot-53+Math.round(Math.sin(t*4+i)*2);
         panel(x+28,y,18,17,ink,3);panel(x+29,y+1,16,14,'#46cb7b',2);num('+',x+37,y+4,1,ink,'center',null,1);
       }
       const ty=foot+5;
       panel(x-54,ty,108,19,ink,3);panel(x-53,ty+1,106,16,selected?'#f3a64a':hot?'#6c4a69':'#49374e',3);
       label(V.buildings[i].name,x-48,ty+9,11,selected?ink:ivory,'left',selected?null:ink,true,63);
       num(k?'LV.'+k:'--',x+47,ty+6,1,selected?ink:k?gold:dim,'right',null);
       if(selected){box(x-43,ty+1,86,1,'#ffe48a');sparkle(x-46,ty-2,3,white)}
     }
     for(let i=0;i<18;i++){
       const x=45+((i*91+t*12)%446),y=222+Math.floor(i*43%119);
       if(i%2===0)box(x,y,2,2,'#fff4aac4');
     }
     const seaX=v.ship===-1?399:v.seconds>0?Math.round(420-350*(1-v.seconds/V.routes[v.ship].time)):93;
     const high=zone('harbor',37,364,466,49,'查看码头、派船和收取物资');
     art('boat',seaX,367+Math.round(1.6*Math.sin(t*2.2)),64,42);
     if(v.ship!==-1&&!v.seconds)icon('gift',seaX+50,367,20);
     const status=v.ship===-1?'码头 · 派船':v.seconds>0?'航行中  '+clock(Math.ceil(v.seconds)):'货船到港！';
     modalButton('pond',203,371,128,32,'河畔钓鱼 9','honey','angler');
     const px=seaX<272?350:55;
     panel(px,378,128,23,ink,3);
     panel(px+1,379,126,19,high?'#a74e45':'#234564',2);
     icon('carticon',px+4,379,19);label(status,px+29,389,12,v.ship>=0&&!v.seconds?mint:ivory,'left',ink,true,97);
     resource('lumber',44,81,short(v.wood),gold,88);
     resource('fish',138,81,short(s.fish),aqua,73);
     modalButton('toys',220,81,138,25,'发条工坊  W','honey','key');
     panel(369,81,126,25,'#291b32ee',3);icon('town',371,82,21);
     label('繁荣度',397,93,11,ivory);num(V.rank(v)+'/18',485,90,1,mint,'right');
   });
   art('frame',19,63);
   panel(173,411,195,17,ink,3);label('点河面派船，按 9 去钓鱼',270,419,11,ivory,'center');
 }
 function yard(t){
   const s=game.s,v=s.village,k=ui.plot||0,lv=v.levels[k],b=V.buildings[k],worker=v.staff[k];
   edge(532,63,250,78,false);slice('village',57,16,353,101,536,67,242,68);
   panel(542,73,146,52,'#251a35e2',3);
   label('猫爪河畔',551,86,15,gold,'left',ink,true);
   modalButton('packing',548,95,132,28,'包装厂  [ - ]','teal','parcel');
   cat(s.cat,Math.floor(t*2)%2,true,688,76,48);
   modalButton('leaveTown',732,82,39,39,'返回','honey');
   art('panel',532,148);
   const x=545,y=159,w=223,need=b.need,rank=V.rank(v),price=b.price[lv],can=V.can(v,k);
   icon(b.icon,x,y-1,26);
   label(b.name,x+31,y+13,14,ivory,'left',ink,true);
   num(lv?'LV.'+lv:'--',x+w-5,y+9,1,gold,'right');
   label(b.story,x+4,y+38,11,dim);
   inset(x,y+51,w,51);
   label(b.benefit,x+8,y+64,11,dim);
   const value=V.amount(v,k);
   const display=n=>(k>=2?'+':'')+n+b.unit;
   const newWorker=lv>0?worker:([k,k+6,k+12].find(i=>FactoryGame.met(s,i)&&!v.staff.includes(i))??-1);
   label(lv===3?display(value):display(value)+'  →  '+display(V.amount(v,k,lv+1,newWorker)),x+8,y+87,12,mint,'left',ink,true,w-12);
   let txt=rank<need?'需要繁荣度 '+need:lv<3?(lv===0?'建造':'升级')+'   '+price+' 木材':'建筑已满级';
   modalButton('build',x,y+108,w,35,txt,'green','lumber',!can);
   if(lv){
      if(worker>=0)cat(worker,Math.floor(t*2)%2,false,x,y+147,29);
      label(catName(worker),x+33,y+160,12,ivory,'left',ink,true);
      const bonus=worker<0?'':worker%6===k?'+50%':'+25%';
      num(bonus,x+113,y+157,1,gold,'center');
      modalButton('workers',x+138,y+146,85,30,'换工头','teal');
   }else label('每建造或升级 1 次，繁荣度 +1。',x+5,y+160,11,dim);
   box(x,y+183,w,1,'#70536b');
   icon('lumber',x,y+189,17);label('打包弹珠和木工坊都能获得木材。',x+22,y+197,11,ivory,'left',null,false,196);
   bar(x,y+210,w,10,v.progress,'honey');
   modalButton('harbor',x,y+228,104,31,'码头','teal','carticon');
   modalButton('leaveTown',x+111,y+228,112,31,'回工厂','honey','wrench');
   panel(11,431,779,18,'#251c36f0',3);
   label('T 回工厂   ·   木工坊 '+game.mill.toFixed(2)+' 块木材/秒   ·   鱼干 '+Math.round(game.trader*600)/10+' 鱼干/分（含图鉴）',23,440,11,ivory);
   label('主厂持续生产中',771,440,11,mint,'right',ink);
 }
 function town(t){street(t);yard(t)}
 function crew(t){
   const [x,y,w]=windowFrame('安排工头','heart',482,399);
   const s=game.s,v=s.village,k=ui.plot||0;
   label(V.buildings[k].name+'  ·  专长加成 50%，其他工头加成 25%。',x+2,y+9,12,ivory);
   for(let i=0;i<18;i++){
     const xx=x+76*(i%6),yy=y+25+Math.floor(i/6)*84,locked=!FactoryGame.met(s,i);
     const here=v.staff[k]===i,other=v.staff.indexOf(i),over=zone('crew'+i,xx,yy,71,80,'',!locked);
     inset(xx,yy,71,80,here?'#235258':'#28203b');
     if(locked){
       icon('lock',xx+22,yy+13,26);
       label(FactoryGame.shifts[Math.floor(i/6)],xx+35,yy+54,11,dim,'center');
     }else{
       cat(i,over?2:Math.floor(t*1.7)%2,false,xx+16,yy+3,39);
       label(catName(i),xx+35,yy+50,11,i%6===k?gold:ivory,'center',ink,true);
       label(here?'值班中':other>=0?V.buildings[other].name:i%6===k?'擅长':'空闲',xx+35,yy+67,10,here?mint:dim,'center',null,false,65);
       if(here||over)stroke(xx+1,yy+1,69,77,here?mint:gold);
     }
   }
   label('选其他店铺的工头时，两边换班。',x+2,y+302,11,dim);
   modalButton('unassign',x+w-204,y+287,96,32,'休息','purple');
   modalButton('close',x+w-100,y+287,99,32,'完成','green');
 }
 function harbor(t){
   const [x,y,w]=windowFrame('河畔码头','carticon',493,342),s=game.s,v=s.village;
   resource('lumber',x+w-142,y-39,short(v.wood),gold,96);
   label('每条航线各有双倍奖励，货船到港后记得收货。',x,y+7,12,ivory);
   for(let k=0;k<3;k++){
     const r=V.routes[k],yy=y+24+k*70,active=v.ship===k,level=[1,4,8][k],locked=V.rank(v)<level;
     inset(x,yy,w,66,active?'#1d4253':'#29233c');
     icon(r.sym,x+7,yy+8,25);label(r.name,x+37,yy+17,13,gold,'left',ink,true);
     num(clock(r.time),x+139,yy+14,1,ivory,'center');
     const remain=r.cycle-(v.trips[k]%r.cycle);
     label(remain===1?'本趟双倍！':'还差 '+remain+' 趟双倍',x+195,yy+17,11,remain===1?mint:dim);
     icon('lumber',x+10,yy+35,20);num('+'+r.wood,x+35,yy+42,1,ivory);
     icon('fish',x+84,yy+35,20);num('+'+r.fish,x+109,yy+42,1,aqua);
     if(active)bar(x+163,yy+37,138,13,1-v.seconds/r.time,'teal');
     else label('已完成 '+v.trips[k]+' 趟',x+197,yy+44,11,dim);
     const text=locked?'需要繁荣度 '+level:active?(v.seconds>0?clock(Math.ceil(v.seconds)):'收取货物'):v.ship!==-1?'船已出发':r.cost+' 木材出发';
     modalButton(active?'unload':'depart'+k,x+w-138,yy+15,128,35,text,active?'green':'honey','',locked||(!active&&v.ship!==-1)||(active?v.seconds>0:v.wood<r.cost));
   }
   label('关掉游戏后，货船也会按时抵达。',x+5,y+252,11,dim);
   modalButton('close',x+w-113,y+236,112,32,'回到猫镇','teal','town');
 }
 return {town,crew,harbor};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryVillageView;
