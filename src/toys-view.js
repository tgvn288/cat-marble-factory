const FactoryToysView=(()=>{
'use strict';
const T=FactoryToys,{short,clamp}=FactoryGame;
const {ink,dim,muted,ivory,gold,white,orange,mint,aqua,red,lavender}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,glow,stroke,keycap,press}){
 const {box,panel,edge,plate,art,slice,icon,cat,num,label,clip,alpha,bar,sparkle,tick,inset}=p;
 const toy=(level,x,y,w,t)=>{
   if(!level)return;
   const i=level-1,f=Math.floor(t*2.35+level)%2;
   slice('toys',(i%6)*48,(2*Math.floor(i/6)+f)*48,48,48,x,y,w,w);
 };
 function sign(t){
   const v=game.s.toys,ability=T.skills[v.skill];
   const x=388,y=58;
   const over=zone('toys',x,y,120,22,'发条工坊 · 合成玩具解锁弹珠机技能  W');
   panel(x,y+1,120,20,ink,4);panel(x+2,y+2,116,16,over?'#347b91':'#345172',3);
   box(x+4,y+2,112,1,'#6badbc');
   icon('key',x+2,y-1,23);
   label('发条工坊',x+26,y+10,11.5,ivory,'left',ink,true,53);
   keycap(x+92,y+3,'W',19,over);
   if(!v.opened&&game.s.village.wood>=12)sparkle(x+85,y+9,3,ivory);
   const live=v.left>0,ready=v.charge>=100,rx=377,ry=409;
   const color=live?gold:ready?mint:aqua;
   const hint=ability.name+'  ·  '+ability.desc+' 按 S 释放';
   const hi=zone('skill',rx,ry,128,21,hint,!live&&ready);
   panel(rx,ry+1,128,20,ink,4);
   panel(rx+2,ry+2,124,15,live?'#964033':ready?hi?'#348574':'#18604e':'#3b355a',3);
   const ratio=live?v.left/ability.time:Math.min(v.charge/100,1);
   box(rx+7,ry+17,114,2,'#14243f');box(rx+7,ry+17,ratio*114,2,color);
   icon(ability.icon,rx+1,ry,20);
   label(ability.name,rx+21,ry+9,11,white,'left',ink,true);
   const n=live?Math.ceil(v.left)+'S':ready?'×'+Math.floor(v.charge/100):Math.floor(v.charge)+'%';
   num(n,rx+87,ry+6,1,color,'center');
   keycap(rx+104,ry+3,'S',17,hi||live);
   if(game.s.prefs.motion&&ready&&!live&&Math.sin(t*4)>.3)sparkle(rx+4,ry+3,3,ivory);
 }
 function overlay(t){
   const v=game.s.toys;
   if(!v.left)return;
   const id=v.skill,a=T.skills[id],f=game.s.prefs.motion;
   if(id===0){
     for(let j=0;j<3;j++){
       const x=Math.round(game.gates[j].x);
       if(Math.abs(x-game.s.aim)<46)continue;
       panel(x-17,81,34,10,ink,2);panel(x-14,88,28,11,ink,3);
       box(x-15,82,30,5,'#467d9d');box(x-13,82,26,2,aqua);
       box(x-9,90,18,5,aqua);box(x-7,93,14,3,'#4278a9');
       if(f)tick(x,101+Math.floor(t*18)%16,4,mint,'d');
     }
   }else if(id===1){
     const x=game.magnet;
     for(let z=0;z<3;z++)tick(x,354-z*7,5,z===Math.floor(t*5)%3?white:gold,'d');
   }
   for(let yy=90;yy<345;yy+=22){
     const high=(yy+Math.round(t*56))%112<26;
     for(let x of [22,513])box(x,yy,5,13,high?white:a.color);
   }
 }
 function board(t){
   const s=game.s,v=s.toys,w=76,h=71,drag=ui.grab,selected=ui.socket??-1;
   art('deck3',36,77);
   clip(36,77,468,337,()=>{
     alpha(.72,()=>box(36,77,468,337,'#2a1739'));
     for(let j=0;j<16;j++){
       const x=48+(j%4)*w,y=92+Math.floor(j/4)*h,n=v.slots[j],c=T.pad(j);
       const act=selected===j,like=selected>=0&&!act&&v.slots[selected]===n,sel=zone('slot'+j,x,y,72,67,'',Boolean(selected>=0||n));
       panel(x,y,72,67,ink,5);
       panel(x+1,y+1,70,63,c?'#ad764a':'#615578',4);
       panel(x+2,y+3,68,60,act?'#326367':like?'#354960':c?'#5a3646':'#302947',3);
       for(let q of [x+4,x+64])for(let yy of [y+5,y+55])box(q,yy,3,3,c?'#f9c269':'#93809d');
       box(x+6,y+2,60,1,c?'#ffc95a':'#9382ac');
       if(c){
         if(!n){icon('power',x+16,y+15,26);num('×2',x+39,y+25,1,gold)}
         else{panel(x+49,y+5,20,12,ink,2);num('×2',x+59,y+8,1,gold,'center')}
       }else if(!n){
         box(x+30,y+32,12,2,'#5e4f70');box(x+35,y+27,2,12,'#5e4f70');
       }
       if(n){
         const bounce=ui.toyFx?.index===j?Math.sin(Math.min(1,(game.age-ui.toyFx.start)*3.5)*Math.PI):0;
         const size=48+Math.round(bounce*9);
         const up=Math.round((s.prefs.motion?Math.sin(3*t+j)*1.2:0)+bounce*3);
         alpha(drag?.from===j&&drag.moved?.38:1,()=>{
           toy(n,x+36-size/2,y+27-size/2-up,size,t);
           panel(x+16,y+50,40,12,ink,2);
           num('LV.'+n,x+36,y+52,1,n===v.best?gold:ivory,'center');
         });
         if(n>=8&&s.prefs.motion)sparkle(x+16,y+13,2+Math.round(Math.sin(t*6)),lavender);
       }
       if(act||like||sel&&(n||selected>=0)){
         stroke(x+1,y+1,70,63,act?mint:like?aqua:gold,2);
         if(like)icon('key',x-1,y-1,19);
       }
     }
     const sx=357;
     panel(sx,92,135,280,'#211930ee',5);
     const k=selected>=0?v.slots[selected]:v.best;
     label(selected>=0?'选中的玩具':'最高级玩具',sx+67,111,12,dim,'center');
     glow(sx+48,148,44,29,'#ea8046',.3,11);
     toy(k,sx+31,122+Math.sin(t*2)*2,72,t);
     label(T.names[k-1],sx+67,210,14,gold,'center',ink,true);
     num('LV.'+k,sx+67,227,1,white,'center');
     if(selected>=0){
       label('动力 +'+T.plant(v,selected).toFixed(1),sx+67,255,12,mint,'center',ink,true);
     }else{
       label('全厂收益 +'+Math.round((game.toyBonus-1)*100)+'%',sx+67,255,12,mint,'center',ink,true,128);
     }
     box(sx+9,272,117,1,'#705477');
     icon('power',sx+10,282,22);label('每秒充能',sx+39,292,12,ivory);
     num('+'+game.gears.toFixed(1),sx+67,312,2,aqua,'center');
     modalButton('toyBook',sx+8,334,119,29,'玩具图鉴','purple','book');
     panel(45,380,448,26,ink,4);
     const prompt=selected<0?'拖动同级玩具合成，也能依次点击。中央四格动力翻倍。':
       k===12?'两座许愿塔可升空许愿，永久加成 25%，再获得 80 鱼干。':'移动到空格、交换位置，或合成 '+T.names[k]+'  LV.'+(k+1);
     label(prompt,269,393,12,ivory,'center',null,false,430);
   });
   art('frame',19,63);
   panel(141,58,258,22,ink,4);panel(143,60,254,16,'#78484d',3);
   icon('key',160,58,20);label('发 条 工 坊',270,68,12,gold,'center',ink,true);
   icon('key',356,58,20);
   panel(131,411,277,17,ink,3);
   label('累计合成 '+short(v.joins)+' 次   ·   许愿 '+short(v.wishes)+' 次',270,419,11,ivory,'center');
 }
 function side(t){
   const s=game.s,v=s.toys,a=T.skills[v.skill],x=544,y=155,w=226;
   edge(532,63,250,78,false);panel(537,68,240,66,'#2e2441',4);
   icon('lumber',544,75,24);num(short(s.village.wood),577,83,1,gold);
   icon('power',637,75,24);num(Math.floor(v.charge)+'/'+game.capacity,664,83,1,aqua);
   bar(545,108,166,14,v.charge/game.capacity,'teal');
   modalButton('leaveToys',720,76,50,49,'返回','honey');
   art('panel',532,148);
   const offers=T.offers(v),j=Math.min(ui.crate??0,offers.length-1),pack=offers[j];
   for(let i=0;i<5;i++){
     const px=x+46*i,chosen=j===i,hot=zone('crate'+i,px,y+2,42,40,'',i<offers.length);
     inset(px,y+2,42,40,chosen?'#775142':'#291e38',hot?gold:'#765a72');
     if(offers[i])toy(offers[i].level,px+3,y+2,36,t);
     else icon('lock',px+9,y+10,24);
     if(chosen)stroke(px,y+2,42,39,gold);
   }
   const afford=s.village.wood>=pack.price,room=v.slots.includes(0),pair=T.pair(v);
   label(T.names[pack.level-1]+'  LV.'+pack.level,x+2,y+55,12,gold,'left',ink,true);
   label('单价 '+pack.price+' 木材',x+w,y+55,11,ivory,'right');
   modalButton('toyBuy',x,y+68,92,29,room?'造一个':'已放满','green','lumber',!(afford&&room));
   modalButton('toyFill',x+95,y+68,57,29,'造 4 个','teal','',!(room&&s.village.wood>=4*pack.price&&v.slots.filter(a=>!a).length>=4));
   modalButton('mergeAll',x+155,y+68,71,29,'合成一对','honey','',!pair);
   box(x,y+104,w,1,'#744c68');
   label('弹珠机技能',x+2,y+119,12,gold,'left',ink,true);
   const auto=v.best>=8;
   modalButton('autoToy',x+101,y+108,w-101,23,auto?'自动释放  '+(v.auto?'开':'关'):'自动需玩具 8 级',v.auto?'green':'purple','',!auto);
   for(let i=0;i<T.skills.length;i++){
     const xx=x+114*(i%2),yy=y+136+Math.floor(i/2)*30,m=T.skills[i],on=i===v.skill,locked=v.best<m.unlock;
     const hot=zone('ability'+i,xx,yy,112,28,'',!locked&&!v.left);
     const off=plate(xx,yy,112,28,locked?'steel':on?'teal':hot?'blue':'purple',3,press('ability'+i));
     icon(locked?'lock':m.icon,xx+4,yy+3+off,21);
     label(locked?'玩具 '+m.unlock+' 级':m.name,xx+65,yy+13+off,11,on?ink:ivory,'center',on?null:ink,true);
   }
   const lines=[['同时向三扇上门发球，','投得越快，弹珠越多。'],['全场变金，糖珠会被吸向','倍率最高的收集槽。'],['所有加法门和乘法门','显示的数字都翻倍。'],['落袋的珠子从对侧下门','再掉一次，结算两次。']][v.skill];
   label(lines[0],x+2,y+211,11,a.color);label(lines[1],x+2,y+227,11,ivory);
   modalButton('skillGo',x+144,y+199,83,41,v.left?'生效中':v.charge>=100?'去释放':'充能中','green','',v.left>0||v.charge<100);
   modalButton('town',x,y+244,97,22,'去猫镇','purple','town');
   modalButton('leaveToys',x+102,y+244,124,22,'回弹珠机','honey','wrench');
   panel(11,431,779,18,'#241932ee',3);
   label('W 回弹珠机   ·   主厂持续生产中   ·   每 100 动力能释放一次技能，按 S 释放',20,440,11,ivory);
   label('持续 '+a.time+' 秒',768,440,11,mint,'right');
 }
 function workshop(t){
   board(t);side(t);
   const drag=ui.grab;
   if(drag?.moved){
     const k=game.s.toys.slots[drag.from];toy(k,clamp(ui.mx-26,0,748),clamp(ui.my-30,0,398),52,t);
   }
 }
 function book(t){
   const [x,y,w]=windowFrame('玩具图鉴','key',604,376),v=game.s.toys;
   label('收集 '+v.best+' / 12',x+w-47,y-26,12,gold,'right',ink,true);
   for(let i=0;i<12;i++){
     const xx=x+96*(i%6),yy=y+Math.floor(i/6)*98,n=i+1,owned=v.best>=n;
     inset(xx,yy,91,92,owned?'#41314c':'#241e36');
     if(owned)toy(n,xx+20,yy+6,52,t);
     else{alpha(.27,()=>toy(n,xx+20,yy+5,52,t));icon('lock',xx+34,yy+19,24)}
     label(T.names[i],xx+45,yy+65,12,owned?gold:muted,'center',ink,true);
     num('LV.'+n,xx+45,yy+79,1,owned?ivory:muted,'center');
   }
   label('每发现一种新玩具，全厂收益 +6%。6 级和 10 级各增加 100 点储能。',x+3,y+211,12,ivory);
   label('4、6、8、10 级解锁更高起始等级。到 8 级可开启自动释放。',x+3,y+234,12,ivory);
   label('两座许愿塔一起升空后消耗，永久 +25% 金币。',x+3,y+255,12,gold);
   label('合成、储能和许愿在扩建后都保留。',x+3,y+285,11,dim);
   modalButton('close',x+w-125,y+266,124,35,'继续合成','green');
 }
 return {sign,overlay,workshop,book};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryToysView;
