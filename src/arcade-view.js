const FactoryArcadeView=(()=>{
'use strict';
const A=FactoryArcade;
const {ink,dim,muted,gold,ivory,orange,white,mint,red,aqua,lavender}=FactoryPixels.colors;
const {clamp,short}=FactoryGame;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,press}){
 const {g,box,panel,plate,inset,edge,art,slice,icon,cat,alpha,clip,num,label,bar,sparkle}=p;
 function skin(i,x,y,size,hot=false){
   slice('collection',i*20,hot?20:0,20,20,x,y,size,size);
 }
 function nav(sel,t){
   const [x,y,w,h]=windowFrame('猫爪街机厅','arcade',574,376);
   const count=A.skins.filter((s,n)=>A.owns(game.s,n)).length;
   let stars=0;
   game.s.records.forEach((v,k)=>stars+=A.medals(k,v));
   modalButton('arcade',x,y,145,30,'限时挑战  '+stars+'/12',sel===0?'honey':'purple','cup');
   modalButton('skins',x+153,y,165,30,'弹珠收藏  '+count+'/'+A.skins.length,sel===1?'honey':'purple','diamond');
   modalButton('rushMenu',x+326,y,143,30,game.s.rush.active?'续跑飞车  J':'倍率飞车  J','green','run');
   label('B 返回',x+w-3,y+14,11,dim,'right');
   return [x,y+38,w,h-38];
 }
 function starrow(x,y,numLit,size=18,sep=18){
   for(let i=0;i<3;i++){
     if(i<numLit)icon('star',x+i*sep,y,size);
     else alpha(.23,()=>icon('star',x+i*sep,y,size));
   }
 }
 function home(t){
   const s=game.s,[x,y,w]=nav(0,t);
   for(let k=0;k<4;k++){
     const def=A.games[k],xx=x+k%2*274,yy=y+Math.floor(k/2)*111;
     const high=zone('intro'+k,xx,yy,269,106,'');
     edge(xx,yy,269,106,high,6);
     slice('mini'+k,0,48,468,229,xx+4,yy+4,260,58);
     alpha(high?.12:.36,()=>box(xx+4,yy+4,260,58,ink));
     panel(xx+10,yy+11,125,25,'#20172def',3);
     icon(def.sym,xx+13,yy+13,20);label(def.title,xx+37,yy+23,14,ivory,'left',ink,true);
     panel(xx+10,yy+39,65,17,'#21162fcb',3);
     num(def.duration+' SEC',xx+43,yy+44,1,def.color,'center',ink);
     cat([0,2,4,1][k],high?2:Math.floor(t*2)%2,false,xx+191,yy+6+Math.round(Math.sin(t*3+k)),59);
     panel(xx+4,yy+62,260,37,'#2e233e',2);
     const record=s.records[k];
     starrow(xx+7,yy+70,A.medals(k,record),19);
     label('最高 '+record,xx+75,yy+80,12,dim,'left',null,false,80);
     modalButton('intro'+k,xx+175,yy+66,84,30,'去挑战',high?'honey':'teal');
   }
   modalButton('cardRoom',x+w-198,y+226,198,43,s.cards.run?'继续快递牌局  Tab':'快递牌局  Tab','honey','post');
   icon('fish',x+1,y+227,21);
   label('按星级奖励 1 到 3 条鱼干，每颗新星再送 2 条。',x+28,y+238,12,gold);
   label('游玩时主厂继续生产，随时退出，无需门票。',x+28,y+258,11,dim);
 }
 function collection(t){
   const s=game.s,[x,y,w]=nav(1,t);
   const page=ui.skinPage??Math.floor(A.skinId(s)/16);
   let preview=ui.skinPreview??A.skinId(s);
   for(let n=16*page;n<16*(page+1);n++){
     const xx=x+n%8*68,yy=y+Math.floor((n%16)/8)*86,owned=A.owns(s,n),selected=A.skinId(s)===n;
     const high=zone('skin'+n,xx,yy,65,82,'');
     if(high)preview=ui.skinPreview=n;
     inset(xx,yy,65,82,selected?'#405559':'#271d35',high?gold:'#775270');
     if(high||selected)stroke(xx+1,yy+1,63,79,high?gold:mint);
     if(owned)skin(n,xx+13,yy+7+Math.round(Math.sin(3*t+n)*1.5),40);
     else{alpha(.5,()=>skin(n,xx+15,yy+8,36));icon('lock',xx+37,yy+30,18)}
     label(A.skins[n][0],xx+32,yy+55,11,owned?ivory:dim,'center',ink,true);
     if(selected)label('使用中',xx+33,yy+70,10,mint,'center');
     else if(!owned)label('未解锁',xx+33,yy+70,10,muted,'center');
   }
   inset(x,y+175,w,72);
   const has=A.owns(s,preview);
   skin(preview,x+8,y+181,56);
   label(A.skins[preview][0],x+72,y+192,13,has?gold:ivory,'left',ink,true);
   label((has?'已解锁 · ':'解锁条件 · ')+A.skins[preview][1],x+72,y+217,12,has?mint:dim);
   const id='skin'+preview;
   modalButton(id,x+w-148,y+192,138,37,A.skinId(s)===preview?'正在使用':has?'换上这颗':'尚未解锁','green','',!has||preview===A.skinId(s));
   modalButton('cabinet0',x,y+248,98,25,'工厂与街机',page?'purple':'honey');
   modalButton('cabinet1',x+104,y+248,98,25,'冒险与飞车',page?'honey':'purple');
   label('点击换装，金珠仍会保留金色。',x+w-3,y+260,11,dim,'right');
 }
 function intro(k,t){
   const def=A.games[k],[x,y,w]=windowFrame(def.title,def.sym,464,344);
   slice('mini'+k,0,36,468,247,x,y,w,74);
   alpha(.35,()=>box(x,y,w,74,ink));
   cat([0,2,4,1][k],Math.floor(t*2)%2,true,x+13,y+5,66);
   panel(x+97,y+9,w-106,56,'#201631d6',3);
   label('限时 '+def.duration+' 秒',x+107,y+23,13,ivory,'left',ink,true);
   label('最高分 '+game.s.records[k],x+w-22,y+23,12,mint,'right',ink);
   for(let i=0;i<3;i++){
     icon('star',x+106+i*99,y+35,20);
     num(def.goals[i],x+132+i*99,y+41,1,gold,'left',ink);
   }
   def.how.forEach((s,i)=>{
     const yy=y+96+22*i;
     panel(x+18,yy-8,15,15,'#6d465b',2);num(i+1,x+26,yy-4,1,gold,'center');
     label(s,x+42,yy,13,ivory);
   });
   label('两星与三星奖励',x+17,y+190,11,dim);
   for(let i=0;i<2;i++){
     const n=8+2*k+i;
     skin(n,x+121+128*i,y+177,26);
     label(A.skins[n][0],x+155+128*i,y+190,11,A.owns(game.s,n)?mint:ivory);
   }
   modalButton('arcade',x+40,y+217,142,39,'返回街机厅','purple','arcade');
   modalButton('begin'+k,x+w-222,y+217,184,39,'开始挑战','honey','flag');
 }
 function result(t){
   const a=ui.round,def=a.def,r=a.result,[x,y,w]=windowFrame('挑战结束','cup',454,326);
   const better=a.score>r.old;
   label(def.title,x+w-42,y-26,12,def.color,'right',ink,true);
   inset(x,y,w,104);
   cat([0,2,4,1][a.k],a.rank===3?2:Math.floor(t*2)%2,false,x+16,y+15,76);
   num(a.score,x+w/2,y+17,3,gold,'center',ink,1);
   starrow(x+w/2-57,y+48,a.rank,37,39);
   label(better?'新纪录！':'最高 '+r.old,x+w-65,y+33,13,better?mint:dim,'center',ink,true);
   if(better)sparkle(x+w-98,y+14,3,gold);
   if(a.rank){
     label('本场获得',x+10,y+122,13,ivory,'left',ink,true);
     icon('fish',x+95,y+110,24);num('+'+r.fish,x+124,y+119,1,aqua);
     icon('coin',x+199,y+110,24);num('+'+short(r.amount),x+229,y+119,1,gold);
   }else label('再得 '+(def.goals[0]-a.score)+' 分就能拿到第一颗星。',x+w/2,y+125,13,ivory,'center');
   if(r.skin>=0){
     label('新弹珠已加入收藏',x+10,y+159,12,mint);
     for(let i=0;i<2;i++){
       const n=8+2*a.k+i;
       if(a.rank>=i+2&&r.old<def.goals[i+1]){
         skin(n,x+145+i*126,y+144,30);
         label(A.skins[n][0],x+182+i*126,y+159,12,ivory);
       }
     }
   }else label(a.rank===3?'三颗星都拿到了，去看看其他机台吧！':def.hint,x+w/2,y+160,12,dim,'center');
   modalButton('arcade',x+2,y+192,124,38,'换个游戏','purple','arcade');
   modalButton('skins',x+135,y+192,141,38,'弹珠收藏','teal','diamond');
   modalButton('begin'+a.k,x+285,y+192,137,38,'再来一次','honey','rebuild');
 }
 function items(a){
   const j=a.shake>0?Math.round(Math.sin(a.t*78)*4):0,u=Math.round(a.x)+j,v=A.basketY;
   for(let b of a.items){
     const {x,y,type}=b;
     if(type==='gold'){
       glow(x-10,y-9,20,17,gold,.58);
       icon('fish',x-14,y-14,27);
       icon('crown',x-9,y-21,18);
       sparkle(x+10,y-9,2,gold);
     }else icon(type,x-14,y-14,28);
   }
   cat(game.s.cat,a.bump>0?2:Math.floor(a.t*3)%2,false,u-21,v-33,43);
   const cy=v+Math.round(a.bump*12);
   panel(u-38,cy,76,26,ink,4);panel(u-35,cy+4,70,20,'#ad5937',3);
   for(let i=0;i<8;i++){
     box(u-33+i*8,cy+6,6,15,'#fa9e44');box(u-33+i*8,cy+7,2,13,'#ffcd61');
   }
   panel(u-39,cy-4,78,10,ink,2);box(u-37,cy-2,74,6,'#f08c33');box(u-37,cy-2,74,2,gold);
   icon('fish',u-12,cy+1,24);
   if(a.combo>=3)num('COMBO ×'+a.combo,u,v-48,1,gold,'center');
 }
 function rhythm(a){
   const {laneX,laneW,barY}=A;
   const palette=['blue','rose','green','honey'];
   for(let i=0;i<4;i++){
     const xx=laneX+laneW*i;
     panel(xx,42,laneW-2,278,'#1d1535d9',2);
     box(xx,42,1,272,'#a26494');box(xx+laneW-3,42,1,272,'#6e568b');
     if(a.lights[i]>0)alpha(a.lights[i]*2,()=>box(xx+1,44,laneW-4,270,FactoryPixels.ramps[palette[i]][3]));
     const off=plate(xx+5,281,laneW-12,33,palette[i],3,a.lights[i]>.12);
     num('DFJK'[i],xx+laneW/2,290+off,2,white,'center',ink);
     if(a.focus===i)stroke(xx+3,280,laneW-8,35,ivory);
   }
   const n=a.notes.find(n=>!n.done);
   for(let k=0;k<4;k++){
     const y=barY-117*((Math.max(0,(n?.when??a.t)-a.t))+.545*k);
     if(y>70)box(laneX,y,laneW*4-2,1,'#9072ad66');
   }
   box(laneX,barY-9,laneW*4-2,18,'#f1bffc2a');box(laneX,barY,laneW*4-2,2,white);
   for(const q of a.notes){
     if(q.done)continue;
     const y=barY-(q.when-a.t)*135;
     if(y<46||y>293)continue;
     const x=laneX+q.lane*laneW+7;
     plate(x,y-8,laneW-16,18,palette[q.lane],3);box(x+5,y-5,laneW-26,2,white);
   }
   if(a.labelLife>0){
     panel(174,64,118,29,ink,3);num(a.label,234,71,2,a.label==='MISS'?red:gold,'center');
   }
   if(a.combo>1){num('CHAIN',41,173,1,ivory,'center');num(a.combo,41,188,2,gold,'center')}
 }
 function cards(a){
   const {cardX,cardY,cardW,cardH}=A;
   a.cards.forEach((item,i)=>{
     const x=cardX+i%4*cardW+2,y=cardY+Math.floor(i/4)*cardH+1;
     const open=a.toStart>0||item.open,hot=a.focus===i;
     const d=Math.round(Math.sin(item.flip/.15*Math.PI)*23);
     plate(x+d,y,cardW-5-2*d,cardH-4,item.hit?'teal':open?'ivory':hot?'blue':'purple',4);
     if(d<19){
       if(open)icon(item.icon,x+18,y+9,38);
       else{
         panel(x+10,y+8,54,40,ink,4);panel(x+12,y+10,50,36,'#472757',3);
         num('?',x+37,y+19,2,hot?white:lavender,'center',ink);
         sparkle(x+20,y+16,2,gold);sparkle(x+54,y+38,2,gold);
       }
       if(item.hit){box(x+59,y+5,8,7,ink);box(x+60,y+6,6,5,mint)}
     }
   });
 }
 function soda(a){
   const {gridX,gridY,cell,cols,rows,bubbles}=A;
   const on=a.group(a.focus);
   panel(gridX-6,gridY-6,cols*cell+12,rows*cell+11,ink,4);
   panel(gridX-4,gridY-4,cols*cell+8,rows*cell+7,'#172649',4);
   for(let n=0;n<a.grid.length;n++){
     const x=gridX+n%cols*cell,y=gridY+Math.floor(n/cols)*cell;
     const picked=on.length>=2&&on.includes(n);
     panel(x+1,y+1,28,28,picked?'#6cbaba':'#263954',3);
     const d=picked?0:2;skin(bubbles[a.grid[n]],x+d,y+d,cell-d*2);
     if(picked)stroke(x,y,30,30,on.length>=7?gold:ivory);
   }
   for(let u of a.puff){
     alpha(1-u.age/.32,()=>{for(let j=0;j<4;j++){
      const angle=j*1.5708+u.age*Math.PI;
      sparkle(u.x+u.age*72*Math.cos(angle),u.y+u.age*72*Math.sin(angle),2,white);
     }});
   }
   if(on.length>=2){
     panel(386,125,78,57,'#171637c9',4);
     num('×'+on.length,424,135,2,gold,'center');
     num(on.length>=7?'BOOM!':'COMBO',424,160,1,ivory,'center');
   }
   if(a.labelLife>0)num(a.label,43,198,2,gold,'center');
 }
 function field(a,time){
   art('mini'+a.k,36,77);
   zone('playfield',36,77,468,337,'',a.k!==0);
   g.save();g.translate(36,77);
   clip(0,0,468,337,()=>{
     if(a.k===0)items(a);if(a.k===1)rhythm(a);if(a.k===2)cards(a);if(a.k===3)soda(a);
     for(const p of a.pops){
       const x=clamp(p.x,27,441);
       alpha(Math.min(1,p.life*4),()=>{
        const w=12*p.text.length+10;
        panel(x-w/2,p.y-10,w,20,'#22162cdc',3);
        num(p.text,x,p.y-7,2,p.color,'center',ink);
       });
     }
     panel(6,4,456,35,'#221630f0',4);
     icon(a.def.sym,13,8,25);
     label(a.def.title,44,20,14,ivory,'left',ink,true);
     num(a.score,203,14,2,gold,'center',ink);
     starrow(260,11,a.rank,20,21);
     icon('clock',359,9,22);num(Math.ceil(a.time)+'S',449,14,2,a.time<6?red:mint,'right');
     bar(9,34,450,9,a.time/a.def.duration,a.time<6?'rose':'honey');
     if(a.toStart>0){
       if(a.k===2){
         panel(124,4,220,27,'#261a34',3);label('记住它们的位置！',234,17,14,gold,'center',ink,true);
       }else{
         alpha(.25,()=>box(0,44,468,292,ink));panel(198,133,72,70,ink,7);
         num(Math.ceil(a.toStart*2),234,146,6,gold,'center');
       }
     }
   });
   g.restore();
   art('frame',19,63);
   panel(185,411,169,17,ink,3);
   num('ARCADE / 0'+(a.k+1),270,416,1,gold,'center');
   // Side scoreboard also supplies a keyboard-free exit and pause.
   art('panel',532,148);
   const x=545,y=160;
   label('挑战目标',x+2,y+8,15,gold,'left',ink,true);
   num('BEST '+game.s.records[a.k],x+222,y+5,1,mint,'right');
   for(let i=0;i<3;i++){
     const yy=y+24+i*23;
     if(i<a.rank)icon('star',x,yy,20);else alpha(.33,()=>icon('star',x,yy,20));
     bar(x+27,yy+4,138,12,Math.min(a.score/a.def.goals[i],1),i<a.rank?'green':'honey');
     num(a.def.goals[i],x+216,yy+6,1,ivory,'right');
   }
   box(x,y+99,223,1,'#6e4b6b');
   for(let i=0;i<4;i++)label(a.def.how[i],x+3,y+117+18*i,11,ivory,'left',null,false,219);
   modalButton('stopRound',x,y+195,104,35,'退出挑战','purple');
   modalButton('pause',x+114,y+195,108,35,'暂停','honey');
   label('主厂仍在生产',x+111,y+246,11,mint,'center');
   panel(11,431,779,18,'#251c36f0',3);
   label(a.def.hint,33,440,11,gold);
   label('P 暂停     Esc 退出挑战',765,440,11,ivory,'right');
 }
 function quit(){
   const [x,y,w]=windowFrame('退出挑战？','arcade',364,202);
   label('本局将结束，不会改写最高分。',x+w/2,y+20,14,gold,'center',ink,true);
   label('主厂里赚到的金币都会保留。',x+w/2,y+50,12,ivory,'center');
   modalButton('dropRound',x+13,y+85,136,35,'退出','purple');
   modalButton('close',x+174,y+85,145,35,'继续挑战','green');
 }
 return {home,collection,intro,result,field,quit,skin};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryArcadeView;
