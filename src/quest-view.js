// Expedition is a separate view of the same saved game. The renderer keeps
// input, animation and inventory selections here, never a second game state.
const FactoryQuestView=(()=>{
'use strict';
const Q=FactoryQuest,F=FactoryGame;
const {ink,white,gold,ivory,orange,dim,muted,mint,aqua,red,lavender}=FactoryPixels.colors;
const night='#17152d',purple='#352c4e',deep='#211f3a',lilac='#ad9bc9';
const silver='#cbd5f2',peach='#ffb780',good='#87efad',bad='#ff9494';
const hot='#fff191',resources=['coin','ore','crystal','food','badge'];
const positions=['前排','中排','后排'];
const numbers=[1,10,Infinity];
const nav=[
 ['field','战场','5.0','V'],['atlas','地图','map','R'],['cats','队伍','heart','C'],['gear','装备','5.1','B'],
 ['gem','宝石','diamond','G'],['cards','牌组','5.2','K'],['camp','营地','5.3','T'],['book','图鉴','book','Y']
];
const guidePages=[
 ['出发','5.0',[
  ['map','挑地图','空格开始战斗。每张地图 10 关，第 5 关有精英，第 10 关挑战首领。'],
  ['5.4','集火','猫咪会自己攻击。点击一只怪物，队伍会优先攻击它，你还能补一次伤害。'],
  ['power','放技能','能量满了按 1、2、3 对应前、中、后排。打开自动技能也能手动操作。'],
  ['rainbow','合击','队伍能量满后按空格。看见敌人准备大招时，试试用合击扭转局面。'],
  ['cards','选卡','赢下一关，按 1～3 挑一张牌。升到三层触发进化，同色还能共鸣。'],
  ['5.3','补给','F2 回工厂，F3 打开工厂补给站。远征队的巡逻物资仍在营地领取。']
 ]],
 ['养成','heart',[
  ['heart','队伍','选一只猫咪，再点上阵位置。在队的两只会换位，战斗中不能更换队员。'],
  ['4.3','训练','升级、升星和上阵获胜都加熟练度。队伍页切换招式，选祝福时也能换。'],
  ['5.1','装备','锁定可防止误分解，满包时暂存 12 件优质掉落。工业园可定制装备。'],
  ['wrench','锻炼','升到稀有并锻炼后可铭刻。同色宝石强化属性，异色宝石追加技能效果。'],
  ['diamond','镶嵌','选择装备和孔位，再选宝石点镶嵌。拆下不损耗，同色同级的三颗能合成。'],
  ['starbit','星灵','首战胜利后按 I 查看星灵。星露升级、灵晶升阶，3 阶和 7 阶解锁新形态。']
 ]],
 ['进阶','5.3',[
  ['5.2','构筑','同系祝福在 3、5、7 点时共鸣。两系各有 3 点可激活组合，按 K 查看。'],
  ['auto','挂机','营地可以开自动技能、自动选牌和连续推进。在牌组页指定单系或组合。'],
  ['4.5','巡逻','通关后工厂后台也能累积巡逻物资。回到营地领取，用它们强化队伍。'],
  ['cup','任务','图鉴里可以领任务奖励，查看怪物特性和战斗记录。'],
  ['gift','奇遇','第 3、7 关后可选岔路，选牌时生效。完成两次稳妥或一次冒险就能拿到纪念品。'],
  ['5.5','无尽','前 3 张图各开一项星夜试炼。通过第 12 张图开启无尽和星环精炼。']
 ]],
 ['操作','gear',[
  ['5.0','战斗','空格开战或合击，1～3 放技能或选牌。Tab 切换自动技能，D 切换倍速。'],
  ['map','地图','V 战场，R 地图。方向键切关，回车进入已选关卡。'],
  ['heart','养成','C 队伍，I 星灵伙伴，B 装备，G 宝石，K 牌组，T 营地，Y 图鉴。'],
  ['5.3','准备','Q 出发准备，L 队伍方案，J 纪念册，E 奇遇详情。路口左右键选择路线。'],
  ['gear','常用','Esc 返回，H 手册，P 暂停，M 静音，F 全屏。F2 回厂，F3 补给站，F5 工业园。'],
  ['clock','存档','冒险进度随主厂一起保存。可在主厂设置里导出或恢复完整进度。']
 ]]
];
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const short=(n,d=1)=>F.short(Math.max(0,Math.floor(n||0)),d);
const signed=n=>(n>0?'+':n<0?'−':'')+short(Math.abs(n));
const pct=n=>Math.round(1000*n)/10+'%';
const clock=n=>Math.floor(Math.max(0,n)/60)+':'+String(Math.floor(Math.max(0,n))%60).padStart(2,'0');
const sum=a=>a.reduce((n,m)=>n+m,0);

const countGems=v=>v.gems.reduce((n,row)=>n+sum(row),0);

const inTrial=a=>!!a&&Number.isInteger(a.trial)&&a.trial>=0;
const active=a=>!!a&&(a.phase==='fight'||a.phase==='pick');
const capped=v=>v.phase==='win'||v.phase==='loss';
const gearName=m=>Q.itemName(m);
function create({game,p,ui,zone,glow,keycap,press}){
 const {g,images,box,panel,plate,inset,edge,slice,art,icon,bar,num,label,width,alpha,clip,tick,sparkle}=p;
 const v=game.s.quest;
 const state={
   page:'field',overlay:'',arts:false,h:0,slot:0,item:0,tab:0,bagPage:0,filter:-1,set:-1,order:0,
   map:0,step:0,cycle:0,qty:0,craftSet:0,craftSlot:0,threshold:0,
   gem:0,grade:1,hole:0,card:0,pairs:false,bookTab:0,bookPage:0,monster:0,guide:0,logPage:0
 };
 let t=0,dt=0,tip=null,toast=null,confirm=null,flash=0,shake=0,fanfare=0,lastTime=0;
 let hoverText='',hoverAt=0;
 let harvest=null,prize=0,mergeFlare=null;
 let battleClock=0,selectedStage='',preview=null,pulse=0,lastLoot=0,prevPhase='',pickGrace=0;
 const hits=[],shards=[],effects=[],sparks=[],trails=[];
 const moves=()=>game.s.prefs.motion;
 const rich=()=>game.s.prefs.graphics;
 const hue=k=>Q.colors[k]||gold;
 const id=k=>'q:'+k;
 function clearFx(){
   spirits?.reset();
   hits.length=shards.length=effects.length=sparks.length=trails.length=0;
   flash=shake=fanfare=pulse=0;
 }
 function message(text,color=gold,symbol='',life=1.9){
   if(text)toast={text:String(text),color,symbol,left:life,life};
 }
 function exec(ok,success='',iconName=''){
   if(!ok){message(game.qError||'暂时无法操作',bad,'lock',2.1);return false}
   bagCache=null;
   if(success)message(success,mint,iconName);
   return true;
 }
 function setOpt(k,x){return Q.option(game,k,x)}
 function mark(key,x,y,w,h,hint='',on=true){
   const high=zone(on?id(key):id('none'),x,y,w,h,'',on);
   if(high&&hint)tip=hint;
   return high;
 }
 function listen(x,y,w,h,hint){
   if(ui.mx>=x&&ui.mx<x+w&&ui.my>=y&&ui.my<y+h)tip=hint;
 }
 function text(txt,x,y,size=12,c=ivory,max=0,b=true,align='left',shadow=ink){
   return label(txt,x,y,size,c,align,shadow,b,max);
 }
 function mid(txt,x,y,size=12,c=ivory,max=0,b=true){return text(txt,x,y,size,c,max,b,'center')}
 function right(txt,x,y,size=12,c=ivory,max=0,b=true){return text(txt,x,y,size,c,max,b,'right')}
 function count(txt,x,y,scale,c=ivory,align='left',max=0){
   const s=String(txt);
   if(max&&width(s,scale)>max)scale=1;
   if(max&&width(s,scale)>max)return text(s,x,y,12,c,max,true,align);
   num(s,x,y-Math.round(3.5*scale),scale,c,align,ink,0);
 }
 function wrap(str,max,size,n){
   const rows=[];let part='',w=0;
   for(const ch of String(str||'')){
     const add=ch.charCodeAt(0)>255?size:ch===' '?size*.3:size*.61;
     if((w+add>max||ch==='\n')&&rows.length<n-1){
       rows.push(part.trim());part='';w=0;
     }
     if(ch!=='\n'&&(part.length||ch!==' ')){part+=ch;w+=add}
   }
   if(part)rows.push(part.trim());
   return rows;
 }
 function lines(str,x,y,max,step=17,c=silver,size=12,n=2,center=false){
   const rows=wrap(str,max,size,n);
   rows.forEach((part,i)=>{
     if(center)mid(part,x+max/2,y+i*step,size,c,max,false);
     else text(part,x,y+i*step,size,c,max,false);
   });
   return rows.length;
 }
 function sprite(file,col,row,cell,x,y,size){
   slice(file,col*cell,row*cell,cell,cell,x,y,size,size);
 }
 function badge(spriteId,x,y,size=24){
   if(!spriteId)return;
   const m=String(spriteId).split('.');
   if(m.length===2)sprite('qbadge',Number(m[1]),Number(m[0]),32,x,y,size);
   else icon(spriteId,x,y,size);
 }
 function skillPic(k,x,y,size=32){sprite('qbadge',k%6,1+Math.floor(k/6),32,x,y,size)}
 function techPic(k,id,x,y,size=32){
   if(id!==0&&id!==1)return skillPic(k,x,y,size);
   const j=k*2+id;
   sprite('qtech',j%6,Math.floor(j/6),32,x,y,size);
 }
 function itemPic(m,x,y,size=32){sprite('qitem',m.slot,m.set,32,x,y,size)}
 function gemPic(k,x,y,size=24){sprite('qbadge',k,0,32,x,y,size)}
 function cardPic(k,x,y,w,h){slice('qbadgecards',k%6*112,Math.floor(k/6)*64,112,64,x,y,w,h)}
 function portrait(k,x,y,z,pose=0,equip=true){
   const bare=equip&&v.cats[k]?.gear[0]&&images.qhero.height>=48*36;
   sprite('qhero',pose,k+(bare?18:0),48,x,y,z);
   if(!equip||!v.cats[k])return;
   for(const j of [2,3,1,4,0,5]){
     const key=v.cats[k].gear[j];
     if(!key)continue;
     const m=Q.item(v,key);
     if(m)sprite('qwear',j,m.set,48,x,y,z);
   }
 }
 function critter(k,x,y,z,pose=0){sprite('qmob',pose,k,96,x,y,z)}
 function idle(i=0){return moves()?Math.floor(t*5.4+i*1.8)%4:0}
 function pane(x,y,w,h,col=deep,trim='#725374',c=4){
   panel(x,y,w,h,night,c);
   panel(x+1,y+1,w-2,h-3,trim,c-1);
   panel(x+2,y+2,w-4,h-5,col,c-2);
   box(x+c,y+h-4,w-c*2,1,'#1a162c7d');
 }
 function head(x,y,w,title,sym='',status='',c=gold){
   panel(x,y,w,29,'#493650',3);box(x+3,y+27,w-6,1,'#8c6073');
   if(sym)badge(sym,x+5,y+2,24);
   text(title,x+(sym?34:10),y+14,14,c,status?w*.54:w-40);
   if(status)right(status,x+w-8,y+14,11,silver,w*.42);
 }
 function shine(x,y,w,c=gold){
   if(moves()){const k=.46+.43*Math.sin(t*5);alpha(k,()=>sparkle(x+w-6,y+6,3,c))}
 }
 function lamp(x,y,c=red){
   panel(x,y,10,10,ink,3);panel(x+1,y+1,8,7,c,2);box(x+3,y+2,4,1,white);
 }
 function button(key,x,y,w,h,txt,tone='purple',sym='',enabled=true,hint='',sz=13){
   const high=mark(key,x,y,w,h,hint,enabled);
   const selected=high&&enabled;
   const scheme=enabled?tone:'steel',off=plate(x,y,w,h,scheme,4,enabled&&press(id(key)));
   const dark=['green','honey','teal','ivory'].includes(scheme);
   if(!enabled)panel(x+2,y+2,w-4,h-6,'#19162c59',3);
   if(selected){
     panel(x+2,y+2,w-4,h-6,'#fff2ac28',3);
     box(x+6,y+2,w-12,1,white);
   }
   const si=Math.min(h-6,24),adj=sym&&txt?si+3:0;
   if(sym)badge(sym,x+(txt?6:Math.floor((w-si)/2)),y+(h-si-2)/2+off,si);
   if(txt)label(txt,x+(w+adj)/2,y+(h-2)/2+off,Math.min(sz,h>=28?sz:12),enabled?dark?ink:white:'#d4c9dc','center',dark?null:ink,true,w-10-adj);
   if(selected&&txt)shine(x,y,w,white);
   return high;
 }
 function tab(key,x,y,w,h,title,on=false,hint=''){
   const hi=mark(key,x,y,w,h,hint);
   pane(x,y,w,h,on?'#633c46':hi?'#4b3f63':'#28243e',on?gold:hi?ivory:'#5a4a70',4);
   if(on)box(x+5,y+h-5,w-10,2,orange);
   mid(title,x+w/2,y+h/2-1,12,on?hot:hi?white:silver,w-7);
 }
 function setting(key,x,y,w,txt,on){
   button(key,x,y,w,27,txt+(on?' 开':' 关'),on?'green':'purple','',true,'',12);
 }
 function meter(x,y,w,h,value,max,theme='green'){
   bar(x,y,w,h,max>0?clamp(value/max,0,1):0,theme);
 }
 function picture(x,y,w,h,color,high=false){
   pane(x,y,w,h,high?'#42334f':'#241d38',high?hot:color);
   box(x+4,y+h-5,w-8,1,color);
   if(high)shine(x,y,w);
 }
 function miniTag(x,y,w,text,c=white,bg='#19142ae8'){
   panel(x,y,w,18,bg,3);mid(text,x+w*.5,y+9,11,c,w-4);
 }
 function silhouette(fn,open=true){
   if(open)return fn();
   alpha(.38,fn);
 }
 function repeatBar(x,y){
   for(let i=0;i<3;i++)tab('qty:'+i,x+43*i,y,42,25,['×1','×10','MAX'][i],state.qty===i,'按本次设置购买，余额不足时只买付得起的等级。');
 }
 function pager(tag,x,y,w,page,count,h=26){
   button(tag+':-1',x,y,35,h,'<','purple','',page>0);
   count=Math.max(count,1);mid((page+1)+' / '+count+(count>1&&w>=235?'   ·   滚轮翻页':''),x+w/2,y+h/2-1,12,ivory,w-72);
   button(tag+':1',x+w-35,y,35,h,'>','purple','',page<count-1);
 }
 const resourcePic=k=>({'xp':'star','fish':'fish','sky':'starbit'}[k]||'4.'+resources.indexOf(k));
 function costs(q,x,y,w,check=true,size=18){
   if(!q)return;
   const keys=Object.keys(q).filter(k=>q[k]>0);
   const cell=Math.min(w/keys.length,size+59);
   keys.forEach((k,i)=>{
     const xx=x+i*cell;
     const star=spirits?.inventoryIcon(k,xx,y-size/2,size);
     if(!star)badge(resourcePic(k),xx,y-size/2,size);
     const have=star?v.spirits[k]:v[k];
     const enough=!check||have>=q[k];
     text(short(q[k]),xx+size+2,y,12,enough?ivory:bad,cell-size-5);
     listen(xx,y-10,cell,20,(Q.resources[k]||{xp:'经验',sky:'星砂',fish:'鱼干',dew:'星露',shards:'灵晶'}[k]||k)+'  '+q[k]+(check?'   ·   现有 '+short(have):''));
   });
 }
 function frame(title,sym,w,h,closer='back'){
   const x=Math.round((800-w)/2),y=Math.round((450-h)/2);
   mark('none',0,0,800,450,'',false);box(0,0,800,450,'#110e24bc');tip=null;
   edge(x,y,w,h,true,8);panel(x+5,y+5,w-10,h-11,'#30253f',5);
   panel(x+7,y+7,w-14,36,'#583949',5);box(x+10,y+8,w-20,1,'#996359');
   if(sym)badge(sym,x+15,y+12,26);
   text(title,x+(sym?48:16),y+26,16,gold,w-97);
   if(closer)button(closer,x+w-43,y+10,31,30,'×','rose','',true,'返回  Esc',16);
   return [x+15,y+51,w-30,h-67];
 }
 function hoverLabel(){
   if(!tip||ui.down){hoverText='';return}
   if(hoverText!==tip){hoverText=tip;hoverAt=t}
   if(t-hoverAt<(state.page==='field'?.38:.24))return;
   if(state.page==='field'&&!state.overlay&&ui.my>80&&ui.my<286&&['fight','ready'].includes(phase())){
     // Keep the hitboxes, party energy and current target visible while aiming.
     const w=clamp(p.raster(tip,12,ivory,false).width+21,110,539);
     pane(400-w/2,6,w,29,'#171329fb','#e5b670');
     mid(tip,400,19,12,ivory,w-16,false);
     return;
   }
   const w=clamp(p.raster(tip,12,ivory,false).width+21,82,357);
   const rows=wrap(tip,w-16,12,3),h=17*rows.length+10;
   const x=clamp(ui.mx-w/2,6,794-w),y=ui.my<190?ui.my+20:ui.my-h-15;
   pane(x,y,w,h,'#171329f9','#e5b670');
   rows.forEach((part,i)=>text(part,x+8,y+13+17*i,12,ivory,w-16,false));
 }
 function notice(){
   if(!toast||toast.left<=0)return;
   const {text:txt,left,symbol,color}=toast;
   const w=clamp(p.raster(txt,12,color,true).width+(symbol?45:25),118,530);
   const x=(800-w)/2,y=7;
   if(mark('dismiss',x,y,w,28))tip=null;
   alpha(Math.min(1,left*5),()=>{
     pane(x,y,w,28,'#171429f8',color,5);
     if(symbol)badge(symbol,x+6,y+2,23);
     mid(txt,400+(symbol?10:0),y+13,12,color,w-(symbol?42:20));
   });
 }
 // The header and travel rail remain in the same place across every room.
 function header(){
   box(0,0,800,41,'#191529');box(0,1,800,36,'#322641');box(0,2,800,1,'#70516b');
   box(0,37,800,2,'#9c644f');box(0,37,800,1,'#e9a85f');
   const over=mark('go:field',4,3,132,33,'返回远征战场  V');
   badge('5.0',7,2,35);
   text('猫爪远征',46,20,19,over?white:gold,86);
   if(over)box(46,32,78,1,gold);
   const reward=state.page==='field'&&v.run?.phase==='pick'?harvest?.reward:null;
   resources.forEach((key,i)=>{
     const x=137+85*i;
     const plus=reward?.[key]||0;
     const hi=mark('go:camp',x,5,83,29,Q.resources[key]+'  '+Math.floor(v[key])+(plus?'   ·   本关获得 '+plus:'')+'   ·   去营地收取巡逻补给');
     inset(x,5,83,29,hi?'#46374f':'#211c33');
     badge('4.'+i,x+2,6,26);
     if(plus&&!hi&&prize>.1){
       text('+'+short(plus),x+32,19,13,mint,46);
       if(prize>.5&&moves())sparkle(x+22,10,3,hot);
     }else right(short(v[key]),x+77,19,13,[gold,aqua,peach,ivory,lavender][i],48);
   });
   button('guide',565,4,36,31,'?','purple','',true,'远征手册  H',16);
   button('mute',603,4,36,31,'',game.s.prefs.sound?'purple':'steel','sound',true,'声音  M');
   if(!game.s.prefs.sound)for(let i=0;i<15;i++)box(614+i,26-i,2,2,bad);
   button('full',641,4,36,31,'','purple','expand',true,'全屏  F');
   button('exit',679,4,116,31,'回工厂  F2','honey','factory',true,'工厂继续生产，战斗暂存');
 }
 function barMenu(){
   box(0,405,800,45,'#1b162a');box(1,406,798,42,'#3b304e');box(1,406,798,2,'#8d6f79');
   nav.forEach(([section,word,symbol,shortcut],i)=>{
     const x=4+i*99,y=410,on=state.page===section;
     const key='go:'+section,hi=mark(key,x,y,97,36,word+'   '+shortcut);
     const off=plate(x,y,97,36,on?'honey':hi?'purple':'well',4,press(id(key)));
     badge(symbol,x+5,y+4+off,26);
     label(word,x+37,y+17+off,14,on?ink:hi?white:ivory,'left',on?null:ink,true);
     keycap(x+75,y+10+off,shortcut,16,on);
     const redDot=section==='book'&&readyTasks().length||section==='camp'&&Object.values(v.patrolBank).some(n=>n>=1)||section==='gear'&&lastLoot>0||section==='field'&&v.run?.phase==='pick';
     if(redDot&&!on)lamp(x+84,y-1,section==='camp'?mint:red);
   });
 }
 const readyTasks=()=>Q.tasks.map((task,i)=>!v.claimed[i]&&task.read(v)>=task.goal?i:-1).filter(i=>i>=0);
 const phase=()=>v.run?.phase||'ready';
 function previewAt(k){
   const a=v.run;
   const key=[k,v.runs,active(a),a?.event,a?.route,a?.path?.id,a?.path?.route].join('|');
   if(!preview||selectedStage!==key){selectedStage=key;preview=Q.preview(v,k)}
   return preview;
 }
 function setPage(page){
   bagCache=null;
   const old=state.page;
   if(old!==page){tip=null;toast=null;confirm=null}
   state.overlay='';state.page=page;
   if(page==='atlas'&&old!==page)jumpTo(inTrial(v.run)||!active(v.run)?v.stage:v.run.stage);
   if(page==='gear'||page==='gem'){
     if(!v.cats[state.h]?.open)state.h=v.team[0];
     if(page==='gear')lastLoot=0;
     syncItem();
   }
   if(page==='book'&&old!==page&&readyTasks().length){state.bookTab=0;state.bookPage=0}
   if(page==='cards'&&old!==page){
     const first=v.run?.cards.findIndex(Boolean)??-1;
     if(v.focus>=0)state.card=v.focus*6;
     else if(first>=0)state.card=first;
   }
   freeze();
 }
 function freeze(){ui.qPaused=state.page!=='field'||!!state.overlay}
 function overlay(kind){tip=null;toast=null;state.overlay=kind;freeze()}
 function open(){
   clearFx();toast=null;confirm=null;preview=null;prize=0;mergeFlare=null;
   const first=!v.known;
   Q.unlock(game);
   if(first)setOpt('known',true);
   if(!v.cats[state.h]?.open)state.h=v.team[0];
   setPage('field');
 }
 function close(){state.overlay='';clearFx();ui.qPaused=false;toast=null;confirm=null;tip=null}
 function ask(title,desc,call,yes='确认',style='rose',symbol='treasure',cost=null){
   confirm={title,desc,call,yes,style,symbol,cost,prev:state.overlay};
   overlay('confirm');
 }
 function confirmation(){
   const c=confirm;
   if(!c)return;
   const [x,y,w]=frame(c.title,c.symbol,461,218);
   lines(c.desc,x+6,y+18,w-12,20,ivory,13,3);
   if(c.cost)costs(c.cost,x+8,y+76,w-18,false,22);
   button('back',x+12,y+100,186,41,'取消   Esc','purple');
   button('confirm',x+w-220,y+100,208,41,c.yes,c.style,c.symbol);
 }
 function guide(){
   const [x,y,w]=frame('远征手册','book',688,397);
   guidePages.forEach(([title,sym],i)=>button('guidePage:'+i,x+160+112*i,y-40,108,29,title,i===state.guide?'honey':'purple',sym));
   guidePages[state.guide][2].forEach(([sym,title,desc],i)=>{
     const yy=y+45*i+1;
     if(i%2===0)panel(x,yy,w,44,'#211d36',4);
     badge(sym,x+5,yy+7,30);
     text(title,x+42,yy+22,13,gold,63);
     lines(desc,x+108,yy+(desc.length>40?14:22),w-116,17,ivory,12,2);
   });
   text('进度自动保存。F2 回厂，F3 可去补给站。',x+6,y+302,12,silver);
   button('save',x+w-326,y+284,132,36,'立即存档','teal','clock');
   button('back',x+w-187,y+284,187,36,'继续远征','green','5.0');
 }
 // Scene coordinates are target-relative, so foes do not swap positions
 // when another target disappears. All effect clocks are render-only.
 const heroPlace=i=>({x:[277,171,68][i],y:[245,263,239][i],size:96});
 function foePlace(i){
   const a=v.run,foes=a?.foes||previewAt(v.stage).foes,N=foes.length,m=foes[i]||{};
   const x=N===1?(m.boss?654:610):N===2?[503,685][i]:[439,577,716][i];
   const y=N===1?(m.boss?263:257):N===2?[259,238][i]:[248,257,236][i];
   return {x,y,size:m.boss?170:m.elite?150:N===3?132:148};
 }
 function addFx(at,k,size=92,delay=0){
   if(!moves())return;
   if(effects.some(e=>e.k===k&&e.x===at.x&&e.age<.14))return;
   if(effects.length>=20)effects.shift();
   effects.push({x:at.x,y:at.y-at.size*.5,k,size,age:-delay});
 }
 function particles(at,c,n=12,spread=95,cy=.53){
   if(!moves()||!rich())return;
   const x=at.x,y=at.y-at.size*cy;
   for(let i=0;i<n;i++){
     if(sparks.length>=135)sparks.shift();
     const a=(i+.43)*6.283/n+t;
     const r=spread*(.55+(i*13%7)/10);
     sparks.push({x,y,dx:Math.cos(a)*r,dy:Math.sin(a)*r-47,life:.29+(i*7%11)*.024,col:i%4?c:white,size:i%3+2,age:0});
   }
 }
 // Put totals in three separate lanes per target. Repeated hits arriving
 // in the same instant are one running number instead of overlapping labels.
 function float(at,n,col,kind,strong){
   if(!(n>0))return;
   const player=at.x<350;
   const local=hits.filter(e=>e.target===at.x);
   const same=local.find(e=>e.kind===kind&&e.age<.19);
   if(same){same.n+=n;same.age=0;same.strong||=strong;return}
   const lanes=player?2:3;
   let lane=0;
   while(lane<lanes&&local.some(e=>e.lane===lane))lane++;
   if(lane===lanes){
     const old=local.reduce((q,r)=>q.age>r.age?q:r);
     lane=old.lane;hits.splice(hits.indexOf(old),1);
   }
   const x=at.x+(player?0:at.size>=170?-82:0);
   const y=player?at.y-at.size-39-lane*18:at.y-27-lane*21;
   hits.push({target:at.x,x,y,n,col,kind,strong,lane,age:0,life:strong?.68:.57});
 }
 function hitMotion(side,index,tag,duration){
   if(index<0||!moves())return;
   const name=side+index+tag;
   const old=shards.find(e=>e.name===name);
   if(old){old.age=0;old.duration=duration}
   else shards.push({name,age:0,duration});
 }
 function progress(side,index,tag){
   const fx=shards.find(x=>x.name===side+index+tag);
   return fx?fx.age/fx.duration:1;
 }
 function link(from,to,col,fam,heavy=false){
   if(!moves())return;
   if(trails.length>=20)trails.shift();
   trails.push({x:from.x,y:from.y-.5*from.size,u:to.x,v:to.y-.5*to.size,col,fam,heavy,age:0,duration:.22});
 }
 function effect(k,d){
   if(k!=='quest'||!d||!ui.quest)return;
   const type=d.type;
   if(state.page==='gear'||state.page==='gem')bagCache=null;
   if(type==='alert'||type==='spirit')spirits?.effect(d);
   if(['battle','boss'].includes(type)){
     const phaseTwo=type==='boss'&&v.run?.foes.some(b=>b.boss&&b.phase>1);
     if(phaseTwo){fanfare=.78;return}
     clearFx();toast=null;harvest=null;prize=0;fanfare=type==='boss'?1.6:.75;
     return;
   }
   if(['hit','crit','foe','heal','guard'].includes(type)){
     const enemy=type==='foe',support=type==='guard'||type==='heal',heroTarget=enemy||support;
     if(!(d.j>=0&&d.j<3))return;
     const pos=heroTarget?heroPlace(d.j):foePlace(d.j);
     const col=support?(type==='heal'?mint:aqua):enemy?bad:type==='crit'?gold:white;
     const fxColor=d.fam>=0?hue(d.fam):col;
     const strong=type==='crit'||d.special;
     if(d.i>=0&&d.i<3){
       const from=enemy?foePlace(d.i):heroPlace(d.i);
       hitMotion(enemy?'f':'h',d.i,'attack',.28);
       if(!support||d.i!==d.j)link(from,pos,fxColor,d.fam,strong);
     }
     hitMotion(heroTarget?'h':'f',d.j,d.dead?'down':support?'rise':'hit',d.dead?.5:.25);
     if(strong&&moves()&&!support){shake=d.dead?.14:.08;flash=.13}
     if(d.dead||strong)particles(pos,fxColor,d.dead?21:12);
     const boss=enemy&&d.special&&v.run?.foes[d.i]?.boss;
     const fx=boss?22+v.run.map:support||d.special?clamp(d.fam||0,0,5):type==='crit'?7:6;
     addFx(pos,fx,boss?140:strong?105:74);
     float(pos,d.n,col,type,strong);
     return;
   }
   if(type==='skill'){
     const col=hue(d.fam);
     if(d.i<0){
       if(moves())pulse=.62;
       for(let i=0;i<3;i++)particles(heroPlace(i),hue(v.team[i]%6),15,105);
     }else{
       const at=heroPlace(d.i);
       const k=v.team[d.i],row=k<6?k:k+4;
       particles(at,col,14);addFx(at,row,122);hitMotion('h',d.i,'cast',.58);
     }
   }
   if(type==='loot'&&d.id)lastLoot=d.id;
   if(state.page==='field'&&!state.overlay&&['pick','win'].includes(phase())&&['reward','loot','gem','level','alert'].includes(type)){
     if(!harvest)harvest={run:v.runs,items:[],levels:[],gem:null,recruit:null,reward:null};
     if(type==='loot'&&d.id)harvest.items.push(d.id);
     if(type==='gem'&&d.level)harvest.gem={color:d.color,level:d.level};
     if(type==='level'&&Number.isInteger(d.k))harvest.levels.push(d.k);
     if(type==='alert'&&Number.isInteger(d.k))harvest.recruit=d.k;
     if(type==='alert'&&Number.isInteger(d.souvenir))harvest.souvenir=d.souvenir;
     if(type==='alert'&&Number.isInteger(d.spirit))harvest.spirit=d.spirit;
     if(type==='reward')harvest.reward=d.reward;
     prize=1;toast=null;
     return;
   }
   if(type==='gem'&&moves()&&Number.isInteger(d.color)&&d.level)mergeFlare={k:d.color,l:d.level,age:0};
   if(type==='level'&&Number.isInteger(d.k)){
     const i=v.team.indexOf(d.k);
     if(i>=0)addFx(heroPlace(i),8,112);
   }
   if(type==='victory'||type==='defeat'){
     if(type==='victory'){prize=1;for(let j=0;j<3;j++)particles(heroPlace(j),gold,14)}
     toast=null;return;
   }
   if(d.text&&!['hit','crit','foe','heal','guard','skill','battle','boss'].includes(type)){
     if(type==='alert'||type==='upgrade'||type==='equip'||type==='gem'||type==='reward'||type==='card'||type==='level'||type==='loot'){
       const sym={alert:'flag',equip:'5.1',gem:'diamond',reward:'4.5',level:'star',loot:'5.1',card:'5.2',upgrade:'wrench'}[type];
       message(d.text,type==='alert'?peach:type==='loot'?gold:mint,sym,type==='loot'?2.15:1.65);
     }
   }
 }
 function motionTick(){
   if(toast&&(toast.left-=dt)<=0)toast=null;
   if(mergeFlare&&(mergeFlare.age+=dt)>.39)mergeFlare=null;
   if(state.page!=='field'||state.overlay||ui.modal)return;
   battleClock+=dt;prize=Math.max(0,prize-dt);
   for(const arr of [effects,hits,shards,sparks,trails]){
     for(let i=arr.length-1;i>=0;i--){
       const e=arr[i];e.age+=dt;
       if(e.age>=(e.life||e.duration||.39))arr.splice(i,1);
     }
   }
   shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);
   fanfare=Math.max(0,fanfare-dt);pulse=Math.max(0,pulse-dt);
 }
 function weather(k,time){
   if(!moves())return;
   const palette=['#ffe682','#ffc5df','#caaafa','#fffadd','#ffe09c','#df90ff','#ffffff','#ff8546','#90fffb','#ffe1fb','#ffce8c','#a5ebff'];
   const col=palette[k];
   for(let j=0;j<(rich()?35:11);j++){
     const wind=(k===0||k===1||k===6||k===9),bubbles=k===8;
     const hot=k===7||k===5||k===11;
     const x=((249*j+time*(wind?42:9)+Math.sin(j+time*1.4)*12+840)%832)-16;
     let y=46+((j*57+(time*(bubbles?29:hot?45:wind?39:5)))%246);
     if(bubbles||hot)y=332-y;
     alpha(.32+.42*((j%4)/3),()=>{
       if(bubbles){panel(x,y,5,5,col,2);box(x+1,y+1,3,3,'#3e7a9f')}
       else if(wind){
         const z=k===6?2:3;
         box(x,y,z+1,z,col);box(x+2,y+Math.sin(j+time*4)*2,z,z,col);
       }else if(j%3===0)sparkle(x,y,1+(Math.floor(time*2+j)%4===0?1:0),col);
       else box(x,y,2,3,col);
     });
   }
 }
 function drawEffects(){
   for(const e of trails){
     const u=Math.min(1,e.age/e.duration);
     for(let i=0;i<7;i++){
       const f=clamp(u*1.45-.078*i,0,1),x=e.x+(e.u-e.x)*f,y=e.y+(e.v-e.y)*f-40*Math.sin(Math.PI*f);
       const r=(7-i)*(e.heavy?1.23:.85);
       alpha((1-i*.11)*(1-u*u),()=>{
         panel(x-r,y-r,r*2,r*2,e.col,Math.min(4,r));
         if(!i)sparkle(x,y,5,white);
       });
     }
   }
   for(const e of effects){
     if(e.age<0)continue;
     const j=clamp(Math.floor(e.age/.065),0,5);
     sprite('qfx',j,e.k,64,e.x-e.size/2,e.y-e.size/2,e.size);
   }
   for(const e of sparks){
     const u=e.age,n=e.size;
     alpha(1-u/e.life,()=>box(e.x+e.dx*u,e.y+e.dy*u+175*u*u,n,n,e.col));
   }
   for(const e of hits){
     const r=e.age/e.life;
     const str=(e.kind==='heal'||e.kind==='guard'?'+':e.kind==='foe'?'-':'')+short(e.n)+(e.kind==='crit'?'!':'');
     const scale=width(str,2)>93?1:2;
     const w=width(str,scale);
     const x=clamp(Math.round(e.x),w/2+4,796-w/2);
     const y=clamp(Math.round(e.y-(moves()?11*r:0)),88,245);
     alpha(Math.min(1,4*(1-r)),()=>{
       panel(x-w/2-4,y-2,w+8,scale*7+5,'#1f1536a8',3);
       num(str,x,y,scale,e.col,'center',ink,e.strong?1:0);
     });
   }
   if(flash&&moves())box(0,42,800,241,'rgba(255,234,179,'+flash*.46+')');
   if(pulse&&moves()){
     const u=1-pulse/.62;
     alpha(Math.min(1,4*u,4-4*u),()=>{
       for(let j=0;j<6;j++)box((u-.5)*500+j*136-180,82+j*6,186,2,hue(j));
       miniTag(316,78,168,'全队合击！',hot,'#3a1b40e8');
     });
   }
 }
 function marker(x,y,dir,color){
   const bounce=moves()?Math.round(Math.sin(8*t)*2):0;
   tick(x,y+bounce,8,ink,dir);tick(x,y+bounce,6,color,dir);
 }
 function statusIcons(b,x,y,w){
   const marks=[];
   if(b.shield>0)marks.push(['diamond',aqua]);
   if(b.burn>0)marks.push(['sun',orange]);
   if(b.stun>0)marks.push(['snow',white]);
   if(b.poison>0)marks.push(['leaf',mint]);
   for(let j=0;j<marks.length;j++){
     const xx=x+w-17-j*17;
     panel(xx,y,16,15,ink,2);icon(marks[j][0],xx,y,16);
   }
 }
 function fighter(b,i,enemy=false,battle=false){
   const pos=enemy?foePlace(i):heroPlace(i),z=pos.size;
   const gone=b.hp<=0,side=enemy?'f':'h',f=progress(side,i,'attack'),r=progress(side,i,'hit');
   const down=progress(side,i,'down'),thrust=f<1?Math.sin(f*Math.PI):0;
   const f0=progress(side,i,'cast'),glimmer=progress(side,i,'rise');
   const dir=enemy?-1:1;
   const downShift=gone?Math.min(1,down)*13:0;
   const flip=enemy&&b.boss&&b.phase>1;
   const bounce=moves()&&!gone?Math.round(Math.sin(t*5+i)*2):0;
   const dx=Math.round(dir*(thrust*(enemy?23:29)-Math.sin(r*Math.PI)*11));
   const x=pos.x+dx,y=pos.y+downShift-Math.round(thrust*9)+bounce;
   const u=x-z/2,top=y-z;
   let pose=gone?5:r<.74?5:thrust>.15||f0<.65?4:idle(i);
   const fam=enemy?(b.fam??Math.floor(b.id/4)%6):Q.heroes[b.id].fam,accent=hue(fam);
   const foe=enemy?Q.mobs[b.id]:null;
   const selected=battle&&enemy&&v.run.focus===i;
   const info=enemy?foe:Q.heroes[b.id];
   const clickable=!gone&&!state.overlay,can=enemy||!battle||b.energy>=100;
   const hint=enemy?(b.title?b.title+'·':'')+foe.name+'   '+foe.desc+(b.trait?'    '+b.trait:'')+'    ·    '+(battle?'点击集火':'点击出发'):info.name+'   '+info.role+'   ·   '+info.skill+'   '+info.desc;
   const hi=mark(enemy?'foe:'+i:'hero:'+i,pos.x-z*.46,Math.max(83,pos.y-z*.95),z*.92,Math.min(z*.98,pos.y-81),hint,clickable&&can);
   if(gone&&enemy&&down>=1)return;
   const shadowY=pos.y-Math.round(z*.072);
   panel(pos.x-z*.305,shadowY,z*.61,11,'#281c3667',5);
   panel(pos.x-z*.245,shadowY+2,z*.49,7,'#25193283',3);
   if(!gone&&(selected||hi||f0<.7||glimmer<1)){
     const color=f0<.7?accent:glimmer<1?mint:hi?white:gold;
     alpha(.92,()=>{
       box(x-z*.24,shadowY+8,z*.48,2,color);
       box(x-z*.22,shadowY-3,z*.44,2,color);
       for(let j of [-1,1]){
         box(x+j*z*.27-4,shadowY,9,2,color);
         box(x+j*z*.3-3,shadowY+3,6,3,color);
         box(x+j*z*.27-4,shadowY+6,9,2,color);
       }
     });
   }
   if(flip||f0<.75)glow(u+z*.26,top+z*.3,z*.48,z*.44,flip?red:accent,.65,14);
   const opacity=gone?(enemy?1-down:.45):r<.31?.64:1;
   alpha(opacity,()=>{
     if(enemy)critter(b.id,u,top,z,pose);
     else portrait(b.id,u,top,z,pose);
   });
   if(gone){
     if(!enemy)miniTag(pos.x-24,pos.y-12,48,'休息中',silver);
     return;
   }
   if(b.stun>0){
     for(let j=0;j<3;j++)sparkle(pos.x+Math.sin(t*5+j*2)*21,top+13+Math.cos(t*5+j*2)*7,3,gold);
   }
   if(!enemy&&f0<.82)miniTag(x-51,y-z-32,102,info.skill,accent);
   const by=b.boss?116:Math.max(105,pos.y-z+(enemy?2:-4)),w=enemy?(b.boss?192:b.elite?134:110):85;
   const cx=b.boss?455:pos.x,bx=cx-w/2;
   const title=(enemy?(b.title?b.title+'·':b.elite?'精英 · ':'')+foe.name:info.name);
   if(enemy){
     mark('foe:'+i,bx-1,by-16,w+2,35,hint,clickable);
     panel(bx-1,by-16,w+2,35,'#211832e3',4);
     if(b.boss||b.elite)badge('5.5',bx+1,by-19,22);
     mid(title+(flip?'  狂暴':''),cx+(b.elite?7:0),by-7,b.boss?14:12,flip?peach:b.boss||b.elite||b.title?gold:ivory,w-(b.boss||b.elite?24:6));
     meter(bx+1,by+1,w-2,12,b.hp,b.maxHp,'rose');
     count(short(b.hp)+' / '+short(b.maxHp),cx,by+7,1,white,'center',w-10);
     const z0=battle&&b.interval>0?clamp(1-b.charge/b.interval,0,1):0;
     box(bx+3,by+14,w-6,3,'#47334e');
     if(z0)box(bx+3,by+14,(w-6)*z0,3,z0>=.8?red:gold);
     statusIcons(b,bx,by+19,w);
     if(selected)marker(pos.x,b.boss?92:by-23,'d',orange);
     if(b.title==='招财'){
       badge('4.0',bx+w-11,by-18,18);
       if(moves()&&rich())sparkle(bx+4,by-9,2+Math.round(Math.sin(t*4)),gold);
     }
     if(battle&&z0>.84)miniTag(bx,by+20,65,'蓄力 '+Math.max(0,b.charge).toFixed(1),hot,'#6a223ce8');
   }else{
     panel(bx+2,by-13,w-4,26,'#211832db',3);
     mid(info.name,pos.x,by-5,11,ivory,w-6);
     meter(bx+2,by+2,w-4,10,b.hp,b.maxHp,'green');
     statusIcons(b,bx,by+13,w);
   }
   if(b.shield>0)box(bx+4,by+2,(w-8)*Math.min(1,b.shield/b.maxHp),2,aqua);
 }
 function encounter(delta=0){
   const a=v.run;
   return inTrial(a)||a?.event>=0||a?.path?Q.encounter(v,delta):previewAt((a?.stage??v.stage)+delta);
 }
 const stageName=a=>inTrial(a)?encounter().label:Q.label(a.stage);
 function stageStrip(info,a,combat){
   const map=Q.maps[info.map];
   const boss=info.boss,elite=info.elite;
   pane(6,45,258,39,'#18172dec','#b17b58',5);
   badge(boss?'5.5':elite?'flag':'5.0',11,48,32);
   const trial=inTrial(a)?Q.trials[a.trial]:null;
   const title=trial?info.label:Q.label(info.stage)+'   '+map.name;
   text(title,46,57,14,ivory,209);
   const rounds=trial?trial.rounds:10,step=trial?a.wave:info.step,gap=Math.floor(200/rounds);
   for(let k=0;k<rounds;k++){
     const x=46+gap*k;
     box(x,70,gap-3,6,k===step?hot:k<step?mint:k===rounds-1?'#a85859':k===4?'#9069a2':'#544761');
     if(k===step)box(x,69,gap-3,2,white);
   }
   mark('go:atlas',6,45,258,39,'查看地图  R    ·    '+map.desc);
   const main=trial?trial.detail:info.boss?map.rule:map.weather;
   panel(270,46,259,36,'#17162ee8',4);
   mid(trial?info.name:boss?'首领战':elite?'精英战':combat?'本关效果':'出发前',399,55,11,boss?hot:elite?lavender:aqua,236);
   mid(main,399,71,12,ivory,242);
   if(combat){
     const seconds=Math.max(0,a.limit-a.time);
     pane(537,45,122,38,'#211830e9',seconds<=6?red:'#856072');
     badge('clock',542,51,25);count(clock(Math.ceil(seconds)),611,62,2,seconds<6?bad:white,'center',82);
     box(544,76,108*(seconds/a.limit),2,seconds<=6?bad:mint);
     button('halt',664,47,59,34,'休整','purple','',true,'查看战报、卡组或结束本次远征');
     button('speed',727,47,66,34,'×'+v.speed,'honey','speed',true,'调整战斗速度  D');
   }else{
     pane(537,45,255,38,'#18172de9','#956455');
     text('队伍战力',547,63,12,ivory,60);const power=Q.partyPower(v);
     count(short(power),610,63,2,power>=info.power?mint:peach,'left',70);
     right('推荐 '+short(info.power),782,64,12,dim,95);
     mark('go:cats',537,45,255,38,'进队伍升级  C   ·   推荐战力仅供参考');
   }
 }
 function skillPanel(k,i,b,combat){
   const def=Q.heroes[k],c=v.cats[k],x=6+191*i,y=298,w=187,h=102;
   const dead=b.hp<=0,charged=combat&&!dead&&b.energy>=100;
   const ready=charged&&!b.stun,tipKey=combat?'skill:'+i:'hero:'+i;
   const move=Q.styleInfo(v,k);
   const hi=mark(tipKey,x,y,w,h,def.skill+'   ·   '+def.desc+(move?'   ·   '+move.name+' '+move.desc:'')+(combat?'':'   ·   点击培养'),combat?!dead:true);
   const col=hue(def.fam);
   if(ready)glow(x,y,w,h,col,.93,5);
   pane(x,y,w,h,ready?'#4d3155':hi?'#433850':'#2f2844',ready?hot:hi?white:'#745877',5);
   box(x+4,y+4,3,h-10,col);
   techPic(k,c.art,x+10,y+7,32);
   text(def.name,x+47,y+15,14,ivory,70);
   right('Lv.'+c.level,x+w-32,y+15,11,dim,52);
   keycap(x+w-26,y+8,''+(i+1),19,ready);
   text(def.skill+(move?' · '+move.name:''),x+47,y+33,12,col,95);
   right(positions[i],x+w-9,y+33,11,dim,39);
   meter(x+10,y+45,w-19,17,b.hp,b.maxHp,dead?'steel':'green');
   count(short(b.hp)+' / '+short(b.maxHp),x+w/2,y+53,1,white,'center',147);
   if(!combat){
     const maxed=c.level>=Q.maxCat;
     meter(x+10,y+64,w-19,12,maxed?1:c.xp,maxed?1:Q.need(c.level),'blue');
     text(def.style,x+11,y+85,11,col);
     right('培养  ›',x+w-10,y+85,12,mint,63);
     mid(maxed?'经验已满':'经验 '+short(c.xp)+'/'+short(Q.need(c.level)),x+91,y+86,11,silver,85,false);
   }else{
     meter(x+10,y+64,w-19,12,b.energy,100,charged?'honey':'blue');
     const tag=dead?'休息中':b.stun?'眩晕 '+b.stun.toFixed(1)+'s':charged?'技能就绪':b.shield?'护盾 '+short(b.shield):'能量 '+Math.floor(b.energy)+'/100';
     mid(tag,x+w/2,y+85,12,charged?hot:dead?muted:b.stun?bad:aqua,w-24);
     if(ready){sparkle(x+12,y+13,3,white);shine(x,y,w,col)}
   }
 }
 function battle(t){
   const a=v.run,mode=phase(),combat=mode==='fight';
   const info=encounter(),foes=a?a.foes:info.foes;
   const party=a?a.heroes:v.team.map(k=>Q.stats(v,k));
   const offsetX=moves()&&shake>0?Math.round(Math.cos(t*149)*shake*31):0;
   const offsetY=moves()&&shake>0?Math.round(Math.sin(t*192)*shake*18):0;
   clip(0,40,800,253,()=>{
     g.save();g.translate(offsetX,offsetY);
     art('qland'+info.map,0,18,800,288);
     weather(info.map,battleClock);
     if(combat||mode==='ready')spirits?.travel(a);
     for(let i=2;i>=0;i--)fighter(party[i],i,false,combat);
     for(let i=foes.length-1;i>=0;i--)fighter(foes[i],i,true,combat);
     if(combat){
       if(fanfare>1&&info.boss)miniTag(381,161,148,'首领登场！',hot,'#571d38ef');
       spirits?.paintCast();
       drawEffects();
     }
     g.restore();
   });
   stageStrip(info,a,combat);
   box(0,291,800,114,'#1b182e');box(0,292,800,2,'#aa685a');
   for(let j=0;j<3;j++)skillPanel(v.team[j],j,party[j],combat);
   const x=579;
   if(combat){
     const ready=a.burst>=100;
     pane(x,298,215,102,'#302746',ready?hot:'#866075');
     setting('auto',x+5,302,101,'技能',v.auto);
     setting('smart',x+108,302,101,'选牌',v.smart);
     meter(x+8,333,199,13,a.burst,100,'honey');
     const high=button('burst',x+5,350,205,44,ready?'空格  ·  全队合击':'合击  '+Math.floor(a.burst)+' / 100','honey','rainbow',ready,'合击会消耗全队积攒的 100 点能量');
     if(high&&ready)shine(x,350,205);
     const current=extra?.road();
     const msg=(current?a.notes?.find(line=>!line.includes(current.name)):a.notes?.[0])||'点击怪物集火，能量满后按 1、2、3 释放技能。';
     const routeWidth=extra?.routeTag(6,265,245)||0;
     panel(6+routeWidth,267,505-routeWidth,21,'#16132cde',3);
     text(msg,14+routeWidth,278,12,ivory,488-routeWidth);
     button('go:cards',515,265,117,24,'本局牌 '+sum(a.cards),'purple','5.2',true,'查看本局牌组与共鸣  K',11);
     button('halt',636,265,157,24,'战报与休整','purple','book',true,'',11);
   }else{
     pane(x,298,215,102,purple,'#825e78');
     text(info.name,x+10,314,14,ivory,151);
     right('×'+v.speed,x+202,314,12,gold,41);
     text(info.loot,x+10,334,11,dim,194,false);
     const idle=mode==='ready';
     button('start',x+6,348,202,45,'空格  ·  出发','green','5.4',idle);
     if(idle)shine(x+6,348,201);
     panel(6,265,434,24,'#151529e9',3);
     text(!v.runs?'按空格出发  ·  猫咪会自动攻击，点击怪物还能集火。':Q.maps[info.map].desc,15,277,12,ivory,417);
     button('prepare',444,264,131,27,'出发准备  Q','honey','5.3',true,'查看技能、选牌、奇遇和刷图设置。',12);
     setting('auto',578,264,106,'技能',v.auto);
     button('speed',687,264,107,27,'倍速 ×'+v.speed,'teal','speed',true,'按 D 切换',12);
   }
   if(mode==='pick')drawPick(a);
   else if(a&&capped(a))result(a);
 }

 function dots(x,y,n,max,w,col){
   for(let i=0;i<max;i++){
     const x0=Math.round(x+i*w/max);
     panel(x0,y,Math.floor(w/max)-2,7,night,2);
     box(x0+1,y+1,Math.floor(w/max)-4,4,i<n?col:'#5e4c66');
     if(i<n&&w>=max*8)box(x0+2,y+1,Math.floor(w/max)-7,1,white);
   }
 }
 function stageDialog(x,y,w,h){
   mark('none',0,40,800,365,'',false);tip=null;
   box(0,40,800,365,'#14122bbc');
   pane(x,y,w,h,'#27213ded','#935d59',6);
   panel(x+4,y+4,w-8,35,'#513249',4);
   box(x+10,y+4,w-20,1,'#b76f4c');
 }
 function drawPick(a){
   const next=encounter(1);
   stageDialog(24,47,752,352);
   badge('5.2',35,52,32);
   text('挑一张祝福',73,68,17,gold,130);
   mid(stageName(a)+' 已通过   ·   下一关  '+next.name,366,68,13,ivory,319);
   button('halt',543,55,80,28,'休整','purple');
   button('reroll',627,55,139,28,'重抽  '+a.rerolls+' / 2','honey','rebuild',a.rerolls>0,'每次出发共能重抽两次。');
   if(!extra?.drawSplit(a))for(let j=0;j<a.choices.length;j++){
     const idx=a.choices[j],d=Q.cards[idx],k=d.fam,col=hue(k);
     const stack=a.cards[idx],res=Q.previewResonance(a,k);
     const x=36+j*245,y=91,w=238,h=261,cx=x+w/2;
     const canPick=pickGrace<=0;
     const fit=Q.routeFit(v,idx);
     const hi=mark('pick:'+j,x,y,w,h,res.hint||(fit?'与当前奇遇路线效果契合。':''),canPick);
     if(hi||stack===2)glow(x,y,w,h,stack===2?gold:col,.32,6);
     picture(x,y,w,h,col,hi);
     cardPic(idx,x+7,y+7,224,128);
     panel(x+8,y+8,58,21,'#19162adf',3);
     mid(Q.families[k],x+36,y+19,12,col,48);
     keycap(x+w-31,y+12,''+(j+1),20,true);
     spirits?.blessing(k,x+11,y+109,88);
     const action=stack===2?'进化':stack?'升至 2 层':v.found[idx]?'获得':'新发现';
     miniTag(x+w-73,y+109,61,action,stack===2?hot:ivory,stack===2?'#703237f1':'#21182aef');
     text(d.name,x+13,y+151,16,ivory,151);
     dots(x+158,y+148,stack+1,3,69,col);
     mid(d.desc,cx,y+174,13,col,w-16);
     panel(x+8,y+187,w-16,39,stack===2?'#6f3c40':'#19192f',3);
     mid('三层进化',cx,y+197,11,stack===2?hot:lilac);
     mid(d.plus,cx,y+215,12,stack===2?gold:silver,w-22);
     
     mid(res.label,cx,y+241,11,res.tier?hot:col,w-14);
     if(fit){miniTag(x+74,y+8,65,'契合',hot);badge('star',x+75,y+8,18)}
     if(res.tier||hi)shine(x,y,w,gold);
   }
   button('go:cards',35,359,131,31,'本局牌 '+sum(a.cards),'purple','5.2');
   spoils(a);
   setting('smart',603,361,160,'自动选牌',v.smart);
 }
 function spoils(a){
   let x=171;
   const data=harvest?.run===v.runs?harvest:null;
   if(data){
     for(const id of data.items){
       const m=Q.item(v,id);
       if(!m)continue;
       const hi=mark('loot:'+id,x,355,40,39,'点开查看  ·  '+Q.ranks[m.rank]+'  '+gearName(m));
       picture(x,355,40,39,Q.rarity[m.rank],hi);itemPic(m,x+3,356,34);
       if(moves()&&prize>.61)sprite('qfx',Math.floor((1-prize)/.065),9,64,x-4,351,48);
       x+=43;
     }
     if(data.gem){
       const {color,level}=data.gem;
       const hi=mark('lootGem:'+color+':'+level,x,355,46,39,'获得 '+Q.gems[color].name+' Lv.'+level+'，点击镶嵌');
       picture(x,355,46,39,Q.gems[color].color,hi);gemPic(color,x+2,357,31);
       right(level+'级',x+42,381,10,ivory,29);
       x+=49;
     }
     if(data.spirit!=null&&spirits){
       const k=data.spirit,c=Q.companions.all[k];
       const hi=mark('spirits:'+k,x,355,136,39,c.name+' 加入！点击查看伙伴技能，按 I 随时培育。');
       picture(x,355,136,39,hue(c.fam),hi);spirits.avatar(k,0,x+2,356,35);
       text(c.name+' 加入！',x+41,366,12,gold,90);text('星灵伙伴  I',x+41,381,11,mint,89);
       x+=139;
     }else if(data.souvenir!=null){
       const e=Q.events[data.souvenir];
       const hi=mark('souvenirs:'+e.id,x,355,147,39,'已获得 '+e.souvenir+'   ·   '+e.bonus);
       picture(x,355,147,39,gold,hi);extra.bitmap(e.id,x+3,356,35);
       text(e.souvenir,x+42,366,12,gold,99);text(e.bonus,x+42,381,11,mint,100);
       x+=150;
     }else if(data.recruit!==null){
       const k=data.recruit,hi=mark('recruit:'+k,x,355,114,39,Q.heroes[k].name+' 加入队伍，点击查看');
       picture(x,355,114,39,gold,hi);portrait(k,x+1,355,36,idle(k));
       text(Q.heroes[k].name+' 加入！',x+39,374,12,gold,72);
       x+=117;
     }else for(const k of data.levels){
       const hi=mark('recruit:'+k,x,355,49,39,Q.heroes[k].name+' 升至 Lv.'+v.cats[k].level+'，点击培养');
       picture(x,355,49,39,mint,hi);portrait(k,x+4,356,35,idle(k));
       badge('star',x+28,354,19);
       x+=52;
     }
   }
   mid(v.smart?'自动挑选中  '+Math.ceil(a.drawDelay||0)+' 秒':x>171?'按 1、2、3 选牌':'按 1、2、3 选牌。祝福持续到本次挑战结束。',(x+597)/2,374,12,silver,595-x);
 }
 function reportRow(a,x,y,w){
   const fields=[['通过关卡',a.won,'5.0'],['总伤害',short(a.damage),'power'],['最高单击',short(a.best),'star'],['本局牌',sum(a.cards),'5.2']];
   fields.forEach(([key,value,sym],i)=>{
     const xx=x+Math.floor(w/4)*i;
     pane(xx,y,Math.floor(w/4)-3,48,night,'#574260');
     badge(sym,xx+6,y+9,28);
     text(key,xx+42,y+13,11,lilac,w/4-47);
     count(value,xx+42,y+31,2,ivory,'left',w/4-47);
   });
 }
 function result(a){
   const won=a.phase==='win',info=encounter(),trial=inTrial(a)?Q.trials[a.trial]:null;
   const done=trial&&won&&!Q.trialInfo(v,a.trial).open;
   const intro=won?info.name+' 已被击败':a.time>=a.limit?'时间耗尽，试试攻击和攻速加成':'猫咪们累了，训练后再出发';
   stageDialog(74,51,652,345);
   badge(won?'5.5':'5.3',87,57,30);
   text(won?'远征成功':'回营休整',125,72,18,won?gold:peach,146);
   right(stageName(a)+'   '+intro,711,72,13,ivory,422);
   reportRow(a,88,97,625);
   pane(88,150,624,65,'#1e1a31','#5d455c');
   text('本次收获',100,166,13,gold);
   const item=harvest?.run===v.runs&&harvest.souvenir!=null?Q.events[harvest.souvenir]:null;
   if(item){
     const hi=mark('souvenirs:'+item.id,217,151,335,27,'打开纪念册  J');
     extra.bitmap(item.id,224,151,27);
     text('获得 '+item.souvenir+'   ·   '+item.bonus,257,165,12,hi?white:mint,283);
   }
   const joined=harvest?.run===v.runs?harvest.recruit:null;
   right(joined!=null?Q.heroes[joined].name+' 加入了旅团！':'已收入背包',700,166,11,joined!=null?mint:silver,315);
   if(Object.values(a.reward).some(n=>n>0))costs(a.reward,98,193,606,false,23);
   else mid('这次没带回物资。试试升级队伍，或先打过往关卡。',400,193,12,silver,594);
   const got=a.loot.map(i=>Q.item(v,i)).filter(Boolean);
   pane(88,220,624,72,'#302440','#6b4c69');
   if(got.length){
     text('装备 ×'+got.length,99,238,13,gold,65);
     text('点开查看',99,260,11,lilac);
     got.slice(0,10).forEach((m,i)=>gearCell(m,170+53*i,228,51,54,'loot:'+m.id,false));
   }else{
     v.team.forEach((k,i)=>portrait(k,95+i*55,226,52,idle(i)));
     text(won?'下次远征会重新组牌，永久成长已保留。':'点击装备页的全队择优，快速提升队伍战力。',276,256,13,ivory,414);
   }
   const next=won?Math.min(a.stage+1,v.cleared):a.start;
   if(trial)mid(won?'第 '+a.floor+' 层完成    ·    '+trial.bonus:'试炼中的单关收获已保留，可以重新挑战第 '+a.floor+' 层。',400,311,13,won?mint:silver,586);
   else if(won&&v.loop)mid((v.farm?'重复本图':'继续推进')+'   ·   '+Math.max(.0,a.restart||0).toFixed(1)+' 秒后出发',400,311,13,mint,570);
   else mid(won?'下一关  '+Q.label(next)+'    ·    '+Q.maps[Math.floor(next/10)%12].name:'已领取的装备与材料保留，还可以从地图选择其他关卡。',400,311,12,silver,586);
   button('finish',88,329,127,49,'返回备战','purple','5.3');
   button('go:cats',219,329,123,49,'培养队伍','teal','heart');
   if(trial)button('trials',346,329,148,49,'选择试炼','honey','starbit');
   else button(won?'retry':'retryHere',346,329,148,49,won?'再刷一次':'从本关重试','honey','rebuild',true,won?'重回本次的起点':'将重新获得起步祝福');
   button(done?'trials':'start',498,329,214,49,done?'试炼已全部通过':trial?(won?'挑战下一层':'再战本层'):won?'下一张地图':'重新出发','green','5.0',true,'回车或空格开始');
   shine(498,329,214);
 }
 function halt(){
   const a=v.run;
   if(!a)return;
   const [x,y,w]=frame('行军记录   '+stageName(a),'5.3',658,359);
   reportRow(a,x,y,w);
   pane(x,y+55,w,116,night,'#72516d');
   text('最近战报',x+12,y+69,13,gold);
   right('当前关卡已用 '+clock(a.time),x+w-10,y+69,12,lilac);
   const road=extra?.routeBrief();
   if(road)mid(road,400,y+69,11,mint,283);
   const notes=a.notes.length?a.notes:['等待行动'];
   notes.slice(0,5).forEach((line,i)=>text(line,x+14,y+89+i*17,12,i===0?ivory:silver,w-26,false));
   text('累计收获',x+3,y+189,12,gold);
   if(Object.values(a.reward).some(n=>n>0))costs(a.reward,x+2,y+213,w-4,false);
   else text('每关胜利都会带回物资。',x+3,y+212,12,silver);
   button('retreat',x,y+238,135,42,'结束远征','rose','5.3');
   button('go:cards',x+139,y+238,139,42,'本局牌组','purple','5.2');
   button('prepare',x+282,y+238,138,42,'战斗设置','teal','gear');
   button('back',x+424,y+238,w-424,42,'继续冒险','green','5.4');
 }

 // The atlas keeps an uncommitted destination. Browsing a locked region
 // for its boss or weather never replaces the saved checkpoint.
 const mapStart=(map=state.map)=>state.cycle*120+map*10;
 const destination=()=>mapStart()+state.step;
 const maxLap=()=>Math.floor(v.cleared/120);
 function jumpTo(n){
   const stage=clamp(n,0,Math.min(100000,(maxLap()+1)*120-1));
   state.cycle=Math.floor(stage/120);
   state.map=Math.floor(stage/10)%12;
   state.step=stage%10;
 }
 function atlas(){
   pane(5,44,427,359);
   head(9,48,419,'远征地图','map');
   button('souvenirs',151,48,144,29,'奇遇纪念册','purple','gift',true,'浏览全部奇遇，查看永久加成。按 J 打开。',12);
   if(Q.trials)button('trials',298,48,128,29,'星夜试炼','purple','starbit',true,'第 1 张地图通关后，逐步解锁三条试炼路线。');
   const k=state.map,route=Q.maps[k],n=destination(),data=previewAt(n),start=mapStart();
   const enter=n<=v.cleared;
   for(let i=0;i<12;i++){
     const x=12+i%3*139,y=82+Math.floor(i/3)*68;
     const count=clamp(v.cleared-mapStart(i),0,10),on=k===i,open=v.cleared>=mapStart(i);
     const hi=mark('map:'+i,x,y,135,65,Q.maps[i].name+'   ·   '+(open?count+' / 10 已通过':'通过 '+Q.label(mapStart(i)-1)+' 后解锁'));
     picture(x,y,135,65,on?gold:open?'#8b5868':'#49405d',on||hi);
     art('qland'+i,x+3,y+3,129,47);
     if(!open)box(x+3,y+3,129,46,'#15132c65');
     panel(x+4,y+34,127,24,'#171428df',2);
     miniTag(x+6,y+5,25,''+(i+1),open?gold:ivory);
     if(!open)badge('lock',x+106,y+6,22);
     else if(count===10)badge('5.5',x+103,y+4,25);
     else badge('5.0',x+100,y+4,26);
     text(Q.maps[i].name,x+11,y+45,12,on?hot:open?ivory:silver,86);
     right(open?count+'/10':'未开放',x+126,y+45,11,open?mint:lilac,43);
     for(let j=0;j<10;j++)box(x+9+j*12,y+57,10,3,j<count?mint:open&&count===j?gold:'#66536a');
   }
   button('lap:-1',11,357,40,38,'<','purple','',state.cycle>0,'上一轮');
   mid(state.cycle?'无尽 '+state.cycle+' 轮':'初次远征',113,375,13,ivory,117);
   button('lap:1',177,357,40,38,'>','purple','',state.cycle<maxLap(),'通过本轮第 120 关解锁下一轮');
   button('latest',221,357,203,38,'最新关  '+Q.label(v.cleared),'teal','5.4');
   pane(435,44,360,359,purple,'#895971');
   art('qland'+k,440,49,350,126);
   panel(444,53,342,26,'#191729df',4);
   text(route.name,452,66,15,gold,133);
   right(route.weather,780,66,11,ivory,192);
   const foes=data.foes,spacing=foes.length>2?92:108;
   foes.forEach((b,i)=>{
     const size=b.boss?106:b.elite?96:84;
     const x=615+spacing*(i-(foes.length-1)/2);
     critter(b.id,x-size/2,173-size,size,idle(i));
     listen(x-size*.45,81,size*.9,92,(b.title?b.title+'·':'')+Q.mobs[b.id].name+'   ·   生命 '+short(b.maxHp)+'    攻击 '+short(b.atk)+'    防御 '+short(b.def)+'   ·   '+Q.mobs[b.id].desc+(b.trait?'   '+b.trait:''));
   });
   text(Q.label(n)+'  '+data.name,447,190,14,data.boss||data.elite?gold:ivory,247);
   right(data.boss?'首领':data.elite?'精英':'普通',781,190,12,data.boss?peach:data.elite?lavender:dim,75);
   text('首领  '+route.boss+'  ·  '+route.rule,447,211,11,peach,336);
   for(let i=0;i<10;i++){
     const ix=start+i,x=445+34*i,sel=i===state.step;
     const hi=mark('step:'+i,x,227,32,35,Q.label(ix)+'  '+(ix>v.cleared?'尚未开放':ix===v.cleared?'最新关卡':'已通过')+(i===9?'  ·  首领':i===4?'  ·  精英':''));
     const open=ix<=v.cleared;
     pane(x,227,32,35,sel?'#7f493b':hi?'#544461':open?'#233d47':'#211c33',sel?gold:open?mint:'#5c4c69');
     mid(i+1,x+16,243,14,sel?hot:open?ivory:lilac,27);
     const accent=i===9?red:i===4?lavender:ix<v.cleared?mint:ix===v.cleared?gold:null;
     if(accent)box(x+6,255,20,3,accent);
     if(extra&&Q.waypoint(ix))extra.bitmap(28,x+17,220,15);
   }
   const power=Q.partyPower(v);
   pane(444,268,342,50,night,'#614b69');
   text('队伍战力 '+short(power),454,282,12,power>=data.power?mint:peach,162);
   right('推荐 '+short(data.power),776,282,12,silver,153);
   text(data.loot,454,303,12,gold,233);
   right('起步卡 '+data.step,776,303,11,lavender,86);
   const e=extra&&Q.waypoint(n);
   if(e){
     const hi=mark('eventInfo:'+e.id,444,319,342,30,e.story);
     pane(444,319,342,30,hi?'#4f374c':'#2b233d',hi?gold:'#855966');
     extra.bitmap(e.id,450,320,26);
     text('奇遇  '+e.name,480,333,12,gold,149);
     right(v.souvenirs[e.id]?'已收藏  ·  查看路线':'查看故事与路线  ›',774,333,11,ivory,138);
   }else mid(enter?route.desc:'通过 '+Q.label(n-1)+' 后开放',615,333,12,enter?silver:peach,326);
   button('selectStage',444,351,94,43,'设为起点','purple','',enter&&!active(v.run),'返回战场备战，不会立即开打。');
   button('prepare:map',541,351,99,43,'准备  Q','honey','5.3',true,'查看本关与战斗设置');
   button('travel',643,351,143,43,enter?active(v.run)?'重新出发':'回车  ·  出发':'未开放','green',enter?'5.4':'lock',enter);
 }
 const trained=['攻击','生命','防御'];
 function statPair(x,y,w,title,value,c=ivory,hint=''){
   text(title,x,y,11,lilac,w*.47);
   right(value,x+w,y,12,c,w*.56);
   if(hint)listen(x,y-9,w,18,hint);
 }
 function raiseRow(x,y,w,op,i,title,desc,tag){
   const q=Q.catQuote(v,state.h,op,i,numbers[state.qty]);
   const h=30;
   panel(x,y,w,h,'#1a1830',3);
   text(title,x+8,y+15,12,ivory,102);
   listen(x+1,y+1,108,h-2,desc);
   if(q.cost)costs(q.cost,x+114,y+15,w-209,true);
   button('raise:'+op+':'+i,x+w-94,y,94,h,q.cost?tag+(q.n>1?' ×'+q.n:''):'已满级',op==='star'?'honey':'green','',q.can,q.cost?desc+'   ·   '+Q.costText(q.cost):desc,12);
 }
 function artBoard(k,c,h){
   const pts=Q.experience(c),lv=Q.expertise(c),goal=Q.lessons[lv];
   const wait=v.run?.phase==='fight'&&v.team.includes(k);
   text('熟练 '+lv+' 阶',319,224,12,gold,69);
   meter(392,217,158,14,goal?pts:1,goal||1,'teal');
   mid(goal?pts+' / '+goal:'研习圆满',471,224,11,white,150);
   right('升级 +1  升星 +8  胜利 +1 / 精英 +3 / 首领 +5',782,224,11,silver,227);
   for(let i=0;i<2;i++){
     const x=314+i*237,y=238,w=233,q=Q.styleInfo(v,k,i),col=i?mint:hue(h.fam);
     const hint=q.next&&lv?'下阶   '+q.next:lv?'已掌握最高阶招式':'熟练达到 '+Q.lessons[0]+' 点后解锁';
     const hotkey='['+(i+1)+']  ';
     pane(x,y,w,121,q.active?'#443550':night,q.active?gold:'#655374');
     techPic(k,i,x+9,y+4,40);
     if(q.active)shine(x+5,y+5,46,gold);
     text((i?'Ⅱ  ':'Ⅰ  ')+q.name,x+58,y+16,14,col,162);
     text(h.skill+'  ·  追加效果',x+58,y+33,12,lilac,166);
     lines(q.desc,x+10,y+56,w-20,16,ivory,12,2);
     listen(x,y,w,82,hint);
     const can=lv>0&&!wait;
     button('tech:'+i,x+7,y+84,w-14,31,can?hotkey+(q.active?'已选用 · 点击还原':'选用 '+q.name):!lv?'还差 '+(Q.lessons[0]-pts)+' 点熟练':'选祝福时再换招',q.active?'honey':'teal','',can,hint,12);
   }
 }
 function roster(){
   pane(5,44,298,359);
   const open=v.cats.filter(c=>c.open).length;
   head(9,48,290,'伙伴 '+open+'/'+v.cats.length,'');
   spirits?.switcher(116,48,88,29);
   button('presets',207,48,90,29,'方案  L','purple','5.3',true,'保存与启用阵容和远征偏好。',12);
   v.cats.forEach((c,i)=>{
     const x=11+i%3*96,y=81+Math.floor(i/3)*53,h=Q.heroes[i],f=hue(h.fam);
     const pick=i===state.h,idx=v.team.indexOf(i),unlocked=c.open;
     const hi=mark('cat:'+i,x,y,93,50,h.role+'   ·   '+(unlocked?h.skill+'   '+h.desc:'通关 '+h.unlock+' 关，或在工厂结识这位工头'));
     pane(x,y,93,50,pick?'#513444':hi?'#463655':unlocked?'#302949':'#1d1b35',pick?gold:hi?white:idx>=0?f:'#53425f');
     silhouette(()=>portrait(i,x+1,y+3,43,idle(i)),unlocked);
     if(!unlocked)badge('lock',x+4,y+22,20);
     text(h.name,x+45,y+15,12,pick?hot:unlocked?ivory:silver,42);
     text(unlocked?'Lv.'+c.level:h.unlock+' 关',x+45,y+32,11,unlocked?f:dim,42);
     if(idx>=0)miniTag(x+2,y+1,17,positions[idx][0],gold,'#1f1a31ec');
     if(c.open&&Q.expertise(c)&&c.art<0){box(x+83,y+5,5,5,ink);box(x+84,y+5,4,4,mint);listen(x+71,y+1,21,12,'可在招式页选择一项附加效果。')}
   });
   const k=state.h,h=Q.heroes[k],c=v.cats[k],f=hue(h.fam),stat=Q.stats(v,k),pos=v.team.indexOf(k);
   pane(306,44,489,359,purple);
   pane(312,50,119,129,'#221f37',f);
   box(317,55,109,90,'#352947');
   portrait(k,314,46,114,idle(k));
   miniTag(320,153,103,'战力 '+short(stat.power),gold);
   text(h.name+'   '+h.role,440,65,16,ivory,171);
   right(Q.families[h.fam]+'  ·  '+h.style,705,66,12,f,98);
   button('catGear',710,50,78,30,'装备','honey','5.1',c.open);
   for(let i=0;i<Q.maxStar;i++)silhouette(()=>badge('star',438+i*16,81,17),i<c.star);
   text('Lv.'+c.level,544,90,12,gold,59);
   const maxed=c.level>=Q.maxCat;
   meter(603,83,183,14,maxed?1:c.xp,maxed?1:Q.need(c.level),'blue');
   mid(maxed?'经验已满':'经验 '+short(c.xp)+' / '+short(Q.need(c.level)),695,90,11,white,172);
   [['攻击',short(stat.atk)],['生命',short(stat.maxHp)],['防御',short(stat.def)],
    ['暴击',pct(stat.crit)],['暴伤',pct(stat.critDmg)],['吸血',pct(stat.lifesteal)]].forEach(([key,value],i)=>{
     statPair(441+i%3*117,111+Math.floor(i/3)*19,106,key,value);
   });
   techPic(k,c.art,436,142,36);
   text(h.skill,474,151,12,f,73);
   text(h.desc,550,151,11,ivory,235);
   text('天赋',474,169,11,gold,52);
   text(h.trait,517,169,11,silver,268);
   if(c.open){
     const mv=Q.styleInfo(v,k),lv=Q.expertise(c);
     tab('catType:0',314,182,84,27,'培养',!state.arts);
     tab('catType:1',401,182,105,27,mv?'招式 · '+mv.name:lv?'招式 · 可选':'招式',state.arts,'招式随实战、升级和升星提高，可在选祝福时免费切换。');
     if(state.arts){
       right(mv?'已选用「'+mv.name+'」 · 点击还原可取消':'选择一项附加到原技能',783,195,11,mv?mint:gold,262);
       artBoard(k,c,h);
     }else{
     text('普攻每 '+stat.period.toFixed(2)+' 秒一次',516,195,11,lilac,135);
     repeatBar(657,183);
     const items=[
      ['level',0,'等级  '+c.level,'打怪积累经验升级，已招募的候补伙伴也能分到 40% 经验。','升级'],
      ...trained.map((name,i)=>['train',i,name+'训练  '+c.train[i],name+'训练每级增加 '+[4,5,5][i]+'% 基础属性。','训练']),
      ['star',0,'星级  '+c.star+' / '+Q.maxStar,'每颗星让攻击、生命和防御乘以 1.24。','升星']
     ];
     items.forEach((a,j)=>raiseRow(314,211+j*30,472,...a));
     }
   }else{
     pane(314,187,472,173,night,'#6b4f68');
     badge('lock',332,211,66);
     text('招募条件',416,218,16,gold,343);
     text('累计通过 '+h.unlock+' 关，或在工厂结识 '+h.name+'。',416,244,13,ivory,352);
     meter(417,266,347,12,v.cleared,h.unlock,'honey');
     mid('进度 '+v.cleared+' / '+h.unlock,590,294,13,peach,345);
     button('go:atlas',411,313,276,36,'选择远征地图','green','map');
   }
   for(let j=0;j<3;j++){
     const self=j===pos,locked=active(v.run);
     button('deploy:'+j,313+158*j,365,155,31,positions[j]+'  '+Q.heroes[v.team[j]].name+(self?'  ★':''),self?'green':'purple','',self||c.open&&!locked,
       self?'当前站位':locked?'本次远征结束后可交换站位':'将 '+h.name+' 放入'+positions[j]+(pos>=0?'，两只猫会交换位置。':'。'),12);
   }
 }

 // UID selections follow an item when moving it between a cat and the bag.
 // No action stores direct references to objects in the save.
 const wornAt=(i,k=state.h)=>Q.item(v,v.cats[k]?.gear[i]);
 const selected=()=>Q.item(v,state.item);
 const loose=()=>v.items.filter(m=>m.owner<0);
 const bagSize=16;
 // The gear page pauses combat. Sort and compare once per selection or
 // inventory change, including returning with a new item from the mill.
 let bagCache=null;
 function previewGear(m){
   let value=bagCache.comparisons.get(m.id);
   if(!value){value=Q.compare(v,state.h,m.id);bagCache.comparisons.set(m.id,value)}
   return value;
 }
 function bagItems(){
   const key=[state.h,state.filter,state.set,state.order,v.items.length,v.nextId].join('|');
   if(bagCache?.key===key)return bagCache.arr;
   const arr=loose().filter(m=>(state.filter<0||m.slot===state.filter)&&(state.set<0||m.set===state.set));
   bagCache={key,arr,comparisons:new Map(),power:Q.stats(v,state.h).power};
   const order=state.order;
   if(order===3){
     const score=new Map(arr.map(m=>[m.id,previewGear(m).power]));
     arr.sort((m,n)=>score.get(n.id)-score.get(m.id)||n.id-m.id);
   }else if(order===1){
     const cache=new Map(arr.map(m=>[m,Q.itemStats(m).power]));
     arr.sort((m,n)=>cache.get(n)-cache.get(m)||n.id-m.id);
   }else arr.sort((m,n)=>order===0?n.id-m.id:n.rank-m.rank||n.level-m.level||n.forge-m.forge||n.id-m.id);
   return arr;
 }
 function selectItem(m,reveal=false){
   state.item=m?.id||0;
   state.slot=m?.slot??state.slot;
   state.hole=m?Math.max(0,m.gems.slice(0,Q.sockets(m)).findIndex(g=>!g)):0;
   if(m?.owner>=0)state.h=m.owner;
   if(m?.owner===-1&&reveal){
     state.filter=-1;state.set=-1;
     state.bagPage=Math.max(0,Math.floor(bagItems().indexOf(m)/bagSize));
   }
 }
 function syncItem(){
   const m=selected();
   if(!m||m.owner>=0&&m.owner!==state.h){
     selectItem(wornAt(state.slot)||Q.item(v,v.cats[state.h].gear.find(Boolean))||bagItems()[0]||loose()[0]);
   }else state.hole=clamp(state.hole,0,Q.sockets(m)-1);
 }
 function switchCat(k){
   if(!v.cats[k])return;
   if(state.h!==k){
     state.h=k;state.item=0;state.hole=0;
     if(v.cats[k].open)syncItem();
   }
 }
 function adjacentCat(dir){
   for(let i=1;i<=v.cats.length;i++){
     const k=(state.h+v.cats.length+dir*i)%v.cats.length;
     if(v.cats[k].open||state.page==='cats'){switchCat(k);break}
   }
 }
 function gearCell(m,x,y,w,h,action,chosen,slot=-1){
   const c=m?Q.rarity[m.rank]:'#5a4866';
   const hint=m?(m.industry?'工业园制造   ·   ':'')+Q.ranks[m.rank]+'  '+gearName(m)+'    Lv.'+m.level+'  +'+m.forge+'   ·   '+Q.mods[m.mod].name+'  '+Q.mods[m.mod].desc:'没有'+Q.slots[slot]+'，点击查看对应部位。';
   const hi=mark(action,x,y,w,h,hint);
   if(chosen)glow(x,y,w,h,gold,.5,4);
   picture(x,y,w,h,c,hi||chosen);
   if(!m){
     alpha(.25,()=>itemPic({set:state.h%6,slot},x+(w-34)/2,y+1,34));
     mid(Q.slots[slot],x+w/2,y+h-13,11,lilac,w-6);return;
   }
   const z=Math.min(h-12,w-5);
   itemPic(m,x+(w-z)/2,y+1,z);
   if(m.industry)badge('factory',x+1,y+1,17);
   if(m.lock)badge('lock',x+(m.industry?17:1),y+1,17);
   if(m.forge>0)miniTag(x+w-25,y+1,23,'+'+m.forge,hot);
   panel(x+4,y+h-18,w-8,13,'#1f172ccf',2);
   mid('Lv.'+m.level,x+w/2,y+h-12,11,c,w-5);
   if(m.gems.some(Boolean)){
     m.gems.forEach((s,i)=>{if(s)box(x+4,y+17+6*i,4,4,Q.gems[s.color].color)});
   }
   if(chosen){box(x+5,y+3,w-10,1,gold);box(x+4,y+h-6,w-8,2,c)}
 }
 function gearCat(x,y,w){
   const k=state.h,c=v.cats[k],h=Q.heroes[k],b=Q.stats(v,k);
   const color=hue(h.fam);
   pane(x,y,w,359,purple);
   button('prevCat',x+6,y+7,33,30,'<','purple','',true,'上一位已招募的猫  ←');
   button('nextCat',x+w-39,y+7,33,30,'>','purple','',true,'下一位已招募的猫  →');
   const hi=mark('go:cats',x+41,y+7,w-82,126,'回到队伍页培养 '+h.name);
   mid(h.name+'   Lv.'+c.level,x+w/2,y+22,14,hi?white:color,w-87);
   panel(x+10,y+41,w-20,97,'#1d192f',4);
   for(let i=0;i<4;i++)box(x+25+i*10,y+118-i*3,w-50-i*20,3,['#302343','#382a4a','#47304c','#513550'][i]);
   portrait(k,x+(w-97)/2,y+27,97,idle(k));
   miniTag(x+13,y+44,37,v.team.includes(k)?positions[v.team.indexOf(k)]:'候补',color);
   miniTag(x+w-53,y+44,40,h.style,ivory);
   mid('战力 '+short(b.power),x+w/2,y+127,12,gold,w-30);
   for(let i=0;i<6;i++){
     const xx=x+7+i%3*60,yy=y+143+Math.floor(i/3)*60;
     const m=wornAt(i);
     gearCell(m,xx,yy,57,58,m?'item:'+m.id:'slot:'+i,!!m&&state.item===m.id,i);
   }
   const applied=b.sets.map((n,k)=>n>=2?Q.sets[k].name+'×'+n:'').filter(Boolean);
   mid(applied.length?applied.join('  ·  '):'同套装 2、4、6 件有加成',x+w/2,y+276,11,applied.length?mint:lilac,w-15);
   if(state.page==='gear'){
     button('best',x+6,y+291,w-12,28,'为 '+h.name+' 择优穿戴','teal','5.1',true,'从背包里挑选能提高战力的装备，不动其他猫身上的物品。',12);
     button('bestAll',x+6,y+322,w-12,29,'全队择优','honey','5.5',true,'为三名队员依次穿上背包中的合适装备。');
   }else{
     const open=Q.openSockets(v);
     button('socketAll',x+6,y+291,w-12,28,'全队补孔  '+open,'teal','gem',open>0&&countGems(v)>0,'给上阵队员空孔装入适合的宝石，不会替换原有宝石。',12);
     button('bag',x+6,y+322,w-12,29,'去背包选装备','honey','5.1',true,'可以从背包选择未穿戴的装备，再点装备页的镶嵌。');
   }
 }
 function backpack(){
   const x=200,y=44,w=272,items=bagItems();
   const count=Math.ceil(items.length/bagSize);
   state.bagPage=clamp(state.bagPage,0,Math.max(0,count-1));
   pane(x,y,w,359);
   const reserve=v.reserve.length;
   head(x+4,y+4,w-8,'背包','5.1',(reserve?'暂存 '+reserve+'    ':'含穿戴  ')+v.items.length+'/'+Q.capacity);
   button('filter',x+6,81,86,28,state.filter<0?'全部部位':Q.slots[state.filter],'purple','',true,'依次切换部位筛选，点击左侧空位也可定位部位。',12);
   button('set',x+94,81,83,28,state.set<0?'全部套装':Q.sets[state.set].name,'purple','',true,'依次切换套装筛选。',12);
   button('sort',x+179,81,87,28,['最新获得','单件战力','装备品阶','换装收益'][state.order],'teal','',true,'点击切换排序。绿色箭头表示换装战力上升。',12);
   if(!items.length){
     const any=loose().length;
     pane(x+7,116,w-14,209,night,'#503e59');
     badge('5.1',x+104,141,64);
     mid(any?'没有符合条件的装备':'背包里还没有闲置装备',x+w/2,222,13,silver,w-20);
     if(any)button('resetBag',x+47,252,w-94,40,'清空筛选','purple');
     else{
       mid('击败怪物有机会获得新装备。',x+w/2,249,11,lilac,w-20);
       button('craftMenu',x+47,271,w-94,36,'去打造','green','wrench');
     }
   }else{
     const power=bagCache.power;
     for(let i=0;i<bagSize;i++){
       const x0=x+7+i%4*65,y0=114+Math.floor(i/4)*54,m=items[state.bagPage*bagSize+i];
       if(m){
         gearCell(m,x0,y0,62,52,'item:'+m.id,state.item===m.id);
         const delta=previewGear(m).power-power;
         if(delta>0){
           tick(x0+52,y0+36,6,ink,'u');tick(x0+52,y0+35,4,mint,'u');
           listen(x0+43,y0+23,18,18,'穿戴后战力 +'+short(delta));
         }
       }
       else pane(x0,y0,62,52,'#1b182f','#352d47');
     }
   }
   pager('bagPage',x+8,332,w-16,state.bagPage,count,27);
   button('craftMenu',x+6,363,83,32,'定向打造','honey','',true,'选择套装与部位，在远征工坊打造装备。',12);
   button('mill',x+91,363,88,32,'定制装备','teal','',true,'前往工业园定制装备。完成后回到这里。',12);
   button('recycleMenu',x+181,363,85,32,'批量分解','purple','',true,'打开回收面板，预览可分解装备与所得材料。',12);
 }
 const attrs=[['atk','攻击'],['hp','生命'],['def','防御'],['crit','暴击'],['critDmg','暴伤'],['haste','攻速'],['lifesteal','吸血']];
 function wear(m,transfer){
   const k=state.h;
   const ok=m.owner>=0?Q.remove(game,m.id):transfer?Q.transfer(game,k,m.id):Q.equip(game,k,m.id);
   if(ok){overlay('');selectItem(m,true)}
   exec(ok);
   if(ok)message(m.owner>=0?Q.heroes[k].name+' 穿上 '+gearName(m)+(transfer?'，强化和宝石已转移。':'。'):'已取下 '+gearName(m),mint,'5.1');
 }
 function swapWindow(){
   const m=selected(),k=state.h;
   if(!m||m.owner>=0||!wornAt(m.slot)){overlay('');return}
   const tr=Q.transferPreview(v,k,m.id),old=wornAt(m.slot);
   const normal=Q.compare(v,k,m.id),current=Q.stats(v,k);
   const [x,y,w]=frame('更换'+Q.slots[m.slot]+'   ·   '+Q.heroes[k].name,'5.1',719,393);
   const comparisons=[['当前穿戴',old,current],['普通换装',m,normal],['接力换装',tr.can?tr.next:null,tr.can?tr.stats:null]];
   comparisons.forEach(([name,it,stats],i)=>{
     const xx=x+i*232,ww=225,p=stats?.power||0;
     pane(xx,y,ww,223,i===2?'#36273f':night,i===2&&tr.can?gold:'#6d4e68');
     text(name,xx+10,y+17,13,i===2?gold:ivory,111);
     if(!it||!stats){
       badge('lock',xx+82,y+35,60);
       lines(tr.reason||'该部位无法接力',xx+12,y+119,ww-24,18,peach,12,3,true);
       return;
     }
     const q=Q.rarity[it.rank];
     right(Q.ranks[it.rank],xx+ww-10,y+17,12,q,105);
     picture(xx+8,y+33,61,61,q);itemPic(it,xx+13,y+36,52);
     text(gearName(it),xx+75,y+44,14,q,ww-81);
     text('Lv.'+it.level+'   锻炼 +'+it.forge,xx+75,y+65,12,ivory,138);
     if(!it.gems.some(Boolean))text('空孔  '+Q.sockets(it),xx+75,y+85,11,lilac,140);
     else it.gems.forEach((z,index)=>{
       if(!z)return;
       const px=xx+73+index*46;
       gemPic(z.color,px,y+74,21);text(z.level+'级',px+20,y+85,10,silver,25);
     });
     const diff=p-current.power;
     text('战力  '+short(p),xx+10,y+114,14,gold,121);
     if(i)right(signed(diff),xx+ww-10,y+114,14,diff===0?ivory:diff>0?good:bad,87);
     [['atk','攻击'],['maxHp','生命'],['def','防御'],['crit','暴击']].forEach(([field,key],index)=>{
       const val=stats[field],delta=val-current[field],pctField=field==='crit';
       const py=y+140+index*18;
       text(key,xx+12,py,12,lilac,64);
       right(pctField?pct(val):short(val),xx+122,py,12,ivory,75);
       if(i)right(pctField?(delta>0?'+':'')+pct(delta):signed(delta),xx+ww-12,py,12,!delta?dim:delta>0?good:bad,73);
     });
   });
   const line1=tr.can?'交换两件装备的强化、锻炼和宝石，原有铭刻、品阶、词条和套装保留。':'普通换装保留原装备的培养等级与宝石，旧装备会在背包中。';
   mid(line1,400,y+239,12,silver,w-12);
   if(tr.can)mid('换下的 '+gearName(tr.replaced)+' 将变为 Lv.'+tr.replaced.level+'  锻炼 +'+tr.replaced.forge+'  携带 '+tr.replaced.gems.filter(Boolean).length+' 颗宝石。',400,y+259,11,peach,w-12);
   button('back',x,y+280,225,39,'返回','purple');
   button('swap:0',x+232,y+280,225,39,'普通换装','teal','5.1',true,'所有强化、锻炼和宝石仍随原装备。');
   button('swap:1',x+464,y+280,225,39,'接力换装','green','rebuild',tr.can,tr.reason||'免费交换培养等级和宝石。');
 }
 function gearInfo(m,x,y,w){
   const incoming=m.owner<0,curr=Q.stats(v,state.h),next=incoming?Q.compare(v,state.h,m.id):curr;
   const delta=next.power-curr.power,b=Q.itemStats(m),set=Q.sets[m.set],n=next.sets[m.set],col=hue(m.set);
   pane(x,y,w,75,night,'#61506e');
   attrs.forEach(([key,desc],i)=>{
     const px=x+10+(i%3)*97,py=y+13+Math.floor(i/3)*23;
     statPair(px,py,86,desc,i<3?'+'+short(b[key]):pct(b[key]),b[key]?ivory:dim);
   });
   text(incoming?'换装后战力':'猫咪战力',x+107,y+59,11,lilac,86);
   right(short(next.power)+(incoming?'  ('+signed(delta)+')':''),x+w-10,y+59,12,delta===0?ivory:delta>0?good:bad,117);
   const worn=wornAt(m.slot);
   let hint=incoming?'替换 '+(worn?gearName(worn):'空位')+'，含宝石与套装。攻击 '+signed(next.atk-curr.atk)+'，生命 '+signed(next.maxHp-curr.maxHp)+'，防御 '+signed(next.def-curr.def):'单件战力 '+short(b.power)+'，已计入各项属性。';
   listen(x+104,y+49,w-109,23,hint);
   text(set.name+'套装',x+3,y+88,13,col,126);
   right((incoming?'穿戴后 ':'已穿戴 ')+n+' / 6',x+w-3,y+88,11,silver,130);
   [set.two,set.four,set.six].forEach((desc,i)=>{
     const count=2*(i+1),py=y+106+i*17,active=n>=count;
     text(count+' 件',x+7,py,11,active?good:lilac,48);
     text(desc,x+53,py,12,active?good:silver,w-57);
   });
 }
 function growItem(m,x,y,w){
   text('培养数量',x+3,y+13,12,gold,107);
   repeatBar(x+w-129,y+1);
   const rows=[
    ['level','强化','当前 '+m.level+' / '+Q.maxLevel(m)+' 级。每级提高装备基础属性。'],
    ['forge','锻炼','当前 +'+m.forge+' / '+Q.maxForge+'。提高攻击、生命和防御，保留强化等级。'],
    ['ascend','升阶','从 '+Q.ranks[m.rank]+' 升到更高品阶，提升强化上限。稀有和传说各多开一孔。'],
    ['reroll','重铸','随机替换当前词条，锁定的装备无法重铸。']
   ];
   rows.forEach(([op,label,desc],i)=>{
     const py=y+29+i*30,q=Q.itemQuote(v,m.id,op,numbers[state.qty]);
     const allow=q.can&&!(op==='reroll'&&m.lock);
     const hint=desc+(q.cost?'   ·   '+Q.costText(q.cost):'');
     panel(x,py,w,28,'#1a172d',3);
     if(q.cost)costs(q.cost,x+4,py+14,w-88,true,17);
     else text('已达上限',x+9,py+14,11,lilac);
     button('grow:'+op,x+w-83,py,83,28,label+(q.n>1?' ×'+q.n:''),i===2?'honey':i===3?'purple':'green','',allow,hint,12);
   });
 }
 function gemSkills(m,x,y,w){
   const q=Q.etchQuote(v,m.id),e=q.effect,d=Q.prismArts[m.set];
   const own=m.owner>=0,b=own?Q.stats(v,m.owner):Q.compare(v,state.h,m.id);
   const points=b.prisms[m.set],total=points?d[1](points):'同一件装备至少镶 2 颗异色宝石。';
   const current=e.rainbow?d[0]+' +'+e.rainbow+' 点':e.same?'宝石属性 +'+e.amp+'%':'同色加属性，异色强化技能';
   text('铭刻 '+q.lv+' / '+Q.etchSteps.length,x+5,y+13,13,gold,99);
   for(let j=0;j<5;j++)silhouette(()=>badge('star',x+87+j*17,y+4,18),j<q.lv);
   for(let j=0;j<3;j++){
     const gem=m.gems[j],xx=x+w-85+j*28;
     if(gem)gemPic(gem.color,xx,y+1,25);
     else badge(j<Q.sockets(m)?'diamond':'lock',xx,y+3,21);
   }
   pane(x,y+27,w,64,night,e.rainbow?hue(m.set):e.same?mint:'#624e6e');
   text(e.name+'  ·  '+current,x+9,y+40,12,e.same?mint:hue(m.set),w-17);
   text((own?'当前':'穿上后')+'  ·  '+d[0]+' '+points+' 点  ·  释放技能时',x+9,y+60,11,ivory,w-16);
   text(total,x+9,y+77,11,points?mint:lilac,w-16);
   listen(x,y+27,w,64,'2 颗同色使宝石属性 +12%，3 颗同色 +24%。颜色全不同时获得 1 或 2 点套装技能。每阶再加 6% 或 1 点。');
   text(q.reason||'下一阶  ·  同辉 +6% 或虹光 +1 点',x+5,y+104,12,q.can?mint:!q.cost?gold:peach,w-10);
   if(q.cost)costs(q.cost,x+4,y+134,w-91,true,16);
   else text('铭刻跟随装备，接力不转移。',x+5,y+134,12,lilac,w-100);
   button('etch',x+w-88,y+118,86,31,q.cost?'铭刻':'已满阶','green','',q.can,'每阶自动适配当前宝石。'+(q.cost?'本次消耗 '+Q.costText(q.cost):''),12);
 }
 function gearDetails(){
   const m=selected(),x=475,w=320;
   pane(x,44,w,359,purple);
   tab('gearTab:0',x+7,51,67,28,'属性 1',!state.tab);
   tab('gearTab:1',x+77,51,67,28,'培养 2',state.tab===1,'在此强化、锻炼、升阶和重铸');
   tab('gearTab:2',x+147,51,70,28,'铭刻 3',state.tab===2,'查看同色宝石加成、虹光技能和铭刻培养。');
   if(!m){
     badge('5.1',x+111,131,97);
     mid('选择左侧装备或背包中的物品',x+w/2,244,14,ivory,290);
     mid('还可以打造指定套装与部位。',x+w/2,269,12,lilac,290);
     button('craftMenu',x+44,311,w-88,52,'打造装备','green','wrench');
     return;
   }
   button('lock',x+220,51,93,28,m.lock?'已锁定':'上锁',m.lock?'honey':'purple','lock',true,'锁定后不可分解或重铸。再次点击即可解锁。',12);
   const c=Q.rarity[m.rank],worn=m.owner>=0;
   picture(x+8,84,55,55,c);
   itemPic(m,x+12,87,48);
   text(gearName(m),x+71,98,15,c,m.industry?120:169);
   if(m.industry){
     miniTag(x+193,88,68,'工业园制造',aqua);
     listen(x+191,85,72,26,'来自工业园。分解可回收基础材料与后续养成投入的一部分。');
   }
   right(Q.ranks[m.rank],x+w-10,98,12,c,m.industry?46:70);
   const level='Lv.'+m.level+'/'+Q.maxLevel(m);
   text(level+'   锻炼 +'+m.forge,x+72,122,12,ivory,139);
   right(worn?Q.heroes[m.owner].name+' 已佩戴':'背包中',x+w-10,122,11,worn?mint:lilac,95);
   const mod=Q.mods[m.mod];
   text(mod.name+'   '+mod.desc,x+12,151,12,gold,295);
   if(state.tab===2)gemSkills(m,x+8,164,304);
   else if(state.tab===1)growItem(m,x+8,164,304);
   else gearInfo(m,x+8,164,304);
   button('equip',x+8,319,155,35,worn?'卸下':'穿给 '+Q.heroes[state.h].name,worn?'purple':'green','5.1');
   button('socket',x+166,319,146,35,'镶嵌 '+m.gems.filter(Boolean).length+'/'+Q.sockets(m),'teal','diamond');
   if(worn||m.lock){
     text(m.lock?'解锁后可分解':'卸下后可分解',x+14,378,11,lilac,152);
   }else button('scrap',x+8,359,155,36,'分解','rose','rebuild',true,(m.industry?'工业园预置强化不返还。':'')+'强化与锻炼返还实付的 75%，升阶与铭刻返还实付的 50%。宝石免费退回。');
   button('gearTab:'+(state.tab?0:1),x+166,359,146,36,state.tab?'查看属性':'去培养','honey',state.tab?'book':'wrench');
 }
 function equipment(){
   syncItem();gearCat(5,44,192);backpack();gearDetails();
 }

 function crafting(){
   const [x,y,w]=frame('工坊  ·  选择套装与部位','wrench',706,404);
   button('mill',x+w-218,y-40,171,29,'工业园定制装备','teal','factory',true,'去工业园定制装备，返回时保留当前工坊选项。',12);
   const rank=Q.craftRank(v),s=state.craftSet,slot=state.craftSlot,m={set:s,slot,rank};
   const set=Q.sets[s],color=hue(s),cost=Q.craftCost(v,s,slot);
   const full=v.items.length>=Q.capacity,can=Q.can(v,cost);
   Q.slots.forEach((name,i)=>mid(name,x+75+i*52,y+12,12,ivory,45));
   for(let i=0;i<6;i++){
     const yy=y+27+i*51;
     panel(x,yy,360,50,i===s?'#473144':'#201a33',3);
     text(Q.sets[i].name,x+7,yy+24,12,hue(i),40);
     for(let j=0;j<6;j++){
       const xx=x+50+52*j,chosen=i===s&&j===slot,obj={slot:j,set:i};
       const hi=mark('blueprint:'+i+':'+j,xx,yy,49,50,gearName(obj));
       picture(xx,yy,49,50,hue(i),hi||chosen);itemPic(obj,xx+4,yy+3,42);
       if(chosen)badge('star',xx+31,yy+1,17);
     }
   }
   const xx=x+368,pw=w-368;
   pane(xx,y+3,pw,331,night,'#7f5267');
   picture(xx+9,y+12,76,76,Q.rarity[rank]);itemPic(m,xx+12,y+13,70);
   text(gearName(m),xx+96,y+30,16,Q.rarity[rank],pw-102);
   text(Q.ranks[rank]+'  ·  '+Q.slots[slot]+'  ·  随机词条',xx+96,y+54,12,silver,pw-101);
   text('开放 '+Q.sockets(m)+' 孔   强化上限 '+Q.maxLevel(m),xx+96,y+74,11,lilac,pw-102);
   text(set.name+'套装',xx+12,y+109,14,color,pw-27);
   [set.two,set.four,set.six].forEach((desc,k)=>text((k+1)*2+' 件   '+desc,xx+13,y+134+k*20,12,silver,pw-22));
   text(rank<5?'通过 '+24*(rank+1)+' 关后，可打造'+Q.ranks[rank+1]+'装备。':'打造品阶已达到最高。',xx+12,y+202,12,peach,pw-24);
   text('所需材料',xx+13,y+228,12,ivory);
   costs(cost,xx+12,y+252,pw-20,true,23);
   button('craft',xx+9,y+277,pw-18,44,full?'背包已满':can?'打造这件装备':'材料不足','green','wrench',!full&&can,full?'可在装备页批量分解':Q.costText(cost));
 }
 function salvageTotal(arr){
   const res={};
   for(const m of arr)for(const [k,n] of Object.entries(Q.salvage(m)))res[k]=(res[k]||0)+n;
   return res;
 }
 function recycle(){
   const [x,y,w]=frame('工坊  ·  装备回收','rebuild',638,391);
   const arr=Q.recycleList(v,state.threshold),res=salvageTotal(arr);
   text('批量分解',x+4,y+12,14,gold);
   right('包含所选及以下品阶',x+w-6,y+12,12,silver,w-111);
   Q.ranks.forEach((name,i)=>tab('threshold:'+i,x+102*i,y+31,98,30,name,state.threshold===i));
   const sel=arr.slice(0,10);
   pane(x,y+68,w,66,night,'#654860');
   sel.forEach((m,i)=>{
     const xx=x+7+53*i;
     picture(xx,y+76,50,50,Q.rarity[m.rank]);itemPic(m,xx+3,y+78,44);
     listen(xx,y+76,50,50,Q.ranks[m.rank]+'  '+gearName(m));
   });
   if(!arr.length)mid('没有符合条件的装备',400,y+101,13,lilac,w-20);
   else if(arr.length>10)right('+'+(arr.length-10),x+w-11,y+99,13,ivory,48);
   text('可回收 '+arr.length+' 件',x+4,y+159,13,ivory,106);
   costs(res,x+112,y+160,w-274,false,22);
   button('batch',x+w-159,y+141,159,38,'查看分解确认','rose','rebuild',!!arr.length);
   lines('只回收闲置装备。已上锁、穿戴、培养或镶有宝石的装备都会保留，背包里每个部位还会留下一件战力最高的。',x+5,y+195,w-14,17,silver,12,2);
   text('满包后优质掉落会暂存，腾出空位时自动放入背包。',x+5,y+231,11,peach,w-172);
   right('暂存 '+(v.reserve?.length||0)+' / '+(Q.reserveCapacity||12),x+w-8,y+231,11,gold,147);
   text('新掉落自动分解',x+5,y+252,14,gold,w-203);
   right('只影响之后掉落的物品',x+w-6,y+252,11,lilac,200);
   ['关闭',...Q.ranks.slice(0,5)].forEach((name,i)=>tab('autoRecycle:'+(i-1),x+102*i,y+268,98,30,name,v.recycle===i-1));
   mid(v.recycle<0?'背包和暂存区都已满时，多出的装备会分解为材料。':(v.recycle?'普通至'+Q.ranks[v.recycle]:'普通')+'的新掉落将自动分解，不能恢复。',400,y+314,12,v.recycle<0?silver:peach,w-12);
 }
 function gemstone(){
   syncItem();gearCat(5,44,192);
   const x=200,w=353,m=selected(),color=state.gem,lv=state.grade,d=Q.gems[color],n=v.gems[color][lv-1];
   const mergeable=lv<Q.maxGem&&n>=3;
   pane(x,44,w,359);head(x+4,48,w-8,'宝石匣','diamond',short(countGems(v))+' 颗');
   for(let j=0;j<Q.maxGem;j++)mid(j+1+' 级',x+28+j*42,91,11,j+1===lv?hot:dim,40);
   for(let i=0;i<Q.gems.length;i++){
     for(let j=0;j<Q.maxGem;j++){
       const q=v.gems[i][j],xx=x+8+42*j,yy=104+i*35;
       const high=mark('gem:'+i+':'+(j+1),xx,yy,40,34,Q.gems[i].name+'  Lv.'+(j+1)+'   ·   '+Q.gemText(i,j+1)+'   ·   库存 '+short(q));
       const sel=color===i&&lv===j+1;
       pane(xx,yy,40,34,sel?'#563843':q?'#39304d':'#1d1b31',sel?gold:high?white:q?Q.gems[i].color:'#40344d');
       silhouette(()=>gemPic(i,xx+3,yy+1,28),q>0);
       if(q)miniTag(xx+16,yy+13,22,short(q),q>=3?mint:ivory);
       if(sel)sparkle(xx+6,yy+5,3,white);
       if(mergeFlare&&mergeFlare.k===i&&mergeFlare.l===j+1)sprite('qfx',Math.min(5,Math.floor(mergeFlare.age/.065)),8,64,xx-8,yy-12,56);
     }
   }
   text(d.name+'  Lv.'+lv+'   × '+short(n),x+11,327,13,d.color,170);
   right(Q.gemText(color,lv),x+w-9,327,12,ivory,171);
   text(lv===Q.maxGem?'已达最高等级':'同级 3 合 1   ·   下级 '+Q.gemText(color,Math.min(8,lv+1)),x+11,348,11,silver,w-20);
   button('merge',x+7,362,100,33,'合成 1 颗','green','',mergeable,'消耗同色同级宝石 3 颗');
   button('mergeMax',x+109,362,110,33,'同级全合','teal','',mergeable,'消耗这一格内每三颗宝石，合成更高一级。');
   button('mergeAll',x+221,362,124,33,'全部合成','honey','diamond',v.gems.some(row=>row.some((n,i)=>n>=3&&i<Q.maxGem-1)),'连续合成所有可用宝石，已镶嵌的宝石保持不变。');
   const xx=556,pw=239;
   pane(xx,44,pw,359,purple);
   head(xx+4,48,pw-8,'镶嵌','gem',m?(m.owner>=0?'已穿戴':'背包中'):'');
   if(!m){
     badge('diamond',xx+82,119,74);
     mid('请先选择一件装备',xx+pw/2,224,13,ivory,pw-16);
     button('go:gear',xx+13,266,pw-26,47,'从背包选择','teal','5.1');return;
   }
   picture(xx+9,82,50,50,Q.rarity[m.rank]);itemPic(m,xx+12,84,44);
   text(gearName(m),xx+67,95,14,Q.rarity[m.rank],157);
   text(Q.ranks[m.rank]+'   Lv.'+m.level+'   +'+m.forge,xx+67,117,12,silver,157);
   const i=state.hole,z=m.gems[i],open=Q.sockets(m);
   for(let j=0;j<3;j++){
     const yy=138+j*50,g=m.gems[j],avail=j<open,isSel=i===j;
     const hint=avail?g?'点击选中此孔位，可拆下或替换宝石。':'点击选中空孔，选宝石后点镶嵌。':'升至'+Q.ranks[j*2]+'品阶开放。';
     const hi=mark('hole:'+j,xx+8,yy,pw-16,48,hint,avail);
     pane(xx+8,yy,pw-16,48,isSel?'#4f3344':hi?'#3d3252':night,isSel?gold:avail?'#795e7a':'#49405b');
     if(g){
       gemPic(g.color,xx+14,yy+5,38);
       text(Q.gems[g.color].name+'   Lv.'+g.level,xx+59,yy+14,12,Q.gems[g.color].color,pw-72);
       text(Q.gemText(g.color,g.level),xx+59,yy+32,11,silver,pw-72);
     }else{
       silhouette(()=>badge(avail?'diamond':'lock',xx+18,yy+9,28),!avail);
       text(avail?'空孔位 '+(j+1):Q.ranks[j*2]+'品阶开放',xx+57,yy+23,12,avail?ivory:lilac,pw-71);
     }
   }
   const now=Q.facet(m),after={...m,gems:m.gems.slice()};after.gems[i]={color,level:lv};
   const next=Q.facet(after);
   const summary=e=>e.same?'同辉 +'+e.amp+'%':e.rainbow?Q.prismArts[m.set][0]+' '+e.rainbow+' 点':'无共鸣';
   mid(open<2?'稀有开放第二孔，激活宝石共鸣':summary(now)+(n?' → '+summary(next):''),xx+pw/2,299,11,n?mint:lilac,pw-16);
   listen(xx+8,288,pw-16,23,'同色强化宝石，异色增强套装技能。替换时自动退回原宝石。');
   button('detach',xx+8,315,76,38,'拆下','purple','',!!z,'免费取下，宝石不会损坏。');
   button('insert',xx+86,315,pw-94,38,z?'替换宝石':'镶嵌宝石','green','diamond',n>0,n?d.name+'  Lv.'+lv:'没有这一级的宝石');
   button('go:gear',xx+8,359,115,35,'查看装备','teal','5.1');
   button('gemEtch',xx+126,359,105,35,'铭刻共鸣','honey','diamond');
 }

 // Cards are permanent discoveries but only the current expedition supplies
 // their stack count. Locked artwork can be inspected for planning a run.
 function drawPairs(a,k,x,w){
   const n=a?Q.tally(a,k):0;
   text(Q.families[k]+' '+n+' 点',x+11,93,13,hue(k),80);
   right('两系各 3 点生效，可叠加',x+w-10,93,12,ivory,w-94);
   Q.partners(k).forEach(({i,j,name,desc},t)=>{
     const other=i===k?j:i,y=106+t*46,m=a?Q.tally(a,other):0;
     const on=v.focus===k&&v.secondary===other||v.focus===other&&v.secondary===k;
     const done=m>=3&&n>=3;
     const hover=mark('pair:'+other,x+8,y,w-16,44,on?'再次点击，恢复单系偏好。':'将 '+Q.families[k]+' ＋ '+Q.families[other]+' 设为选牌偏好。');
     pane(x+8,y,w-16,44,on?'#563445':night,on?gold:hover?ivory:done?good:'#624969',4);
     keycap(x+14,y+5,String(t+1),19,true);
     text(name,x+41,y+13,13,done?good:ivory,45);
     text(Q.families[other]+' '+m+' 点',x+91,y+13,12,hue(other),77);
     right((done?'已激活':'')+(on?'  ★ 偏好':''),x+w-15,y+13,11,on?gold:good,103);
     text(desc,x+16,y+32,12,done?good:silver,w-31);
   });
   mid('点击组合或按 1～5 设为偏好',x+w/2,345,11,lilac,w-18);
 }
 function cardRoom(){
   const a=v.run,idx=state.card,d=Q.cards[idx],fam=d.fam,stack=a?.cards[idx]||0,seen=v.found[idx],col=hue(fam);
   pane(5,44,500,359);head(9,48,492,'祝福牌册','5.2','已发现 '+v.found.filter(Boolean).length+' / 36');
   for(let i=0;i<6;i++){
     const y=81+i*44,n=a?Q.tally(a,i):0;
     const hi=mark('card:'+i*6,11,y,63,42,Q.resonanceSteps[i].join('，'));
     pane(11,y,63,42,fam===i?'#48324a':night,hi?white:fam===i?hue(i):'#574060');
     mid(Q.families[i]+' '+n,42,y+14,12,hue(i),57);
     dots(17,y+26,Math.min(n,7),7,52,hue(i));
     for(let j=0;j<6;j++){
       const k=i*6+j,x=77+71*j,n=a?.cards[k]||0,found=v.found[k],sel=k===idx;
       const hover=mark('card:'+k,x,y,69,42,Q.cards[k].name+'   ·   '+Q.cards[k].desc+(n?'   ·   本局 '+n+' 层':''));
       picture(x,y,69,42,sel?gold:n?hue(i):found?'#896583':'#544462',sel||hover);
       silhouette(()=>cardPic(k,x+3,y+2,63,36),found||n||sel||hover);
       if(sel)box(x+5,y+2,59,2,gold);
       if(n){
         miniTag(x+39,y+20,26,'×'+n,n===3?gold:white);
         if(n===3)sparkle(x+12,y+9,4,hot);
       }else if(!found)badge('lock',x+47,y+20,17);
     }
   }
   text('选牌偏好',15,357,12,gold);
   right(Q.preference(v)+'    ·    自动选牌与起步牌优先    /    空格切换组合',492,357,11,lilac,394);
   ['均衡',...Q.families].forEach((fam,k)=>tab('focus:'+(k-1),12+k*70,370,67,26,fam,v.focus===k-1||v.secondary>=0&&v.secondary===k-1));
   const x=508,w=287;
   pane(x,44,w,359,purple);
   text(d.name,x+11,64,15,ivory,150);
   button('mixBook',x+174,50,104,27,state.pairs?'查看卡面':'双系组合','teal','',true,'空格切换卡面与双系组合。',12);
   if(state.pairs)drawPairs(a,fam,x,w);
   else{
   picture(x+25,80,236,139,col);
   cardPic(idx,x+31,85,224,128);
   miniTag(x+37,92,54,Q.families[fam],col);
   if(!seen&&!stack)miniTag(x+171,185,74,'未收录',silver);
   else if(stack===3)miniTag(x+171,185,74,'已进化',gold);
   else if(stack)miniTag(x+171,185,74,'本局 ×'+stack,col);
   text('每层',x+11,233,12,col,45);
   right(d.desc,x+w-11,233,12,ivory,218);
   text('进化',x+11,255,12,gold,45);
   right(d.plus,x+w-11,255,12,silver,218);
   const tally=a?Q.tally(a,fam):0;
   pane(x+7,272,w-14,79,night,'#6c4d68');
   text('共鸣  '+tally+' 点',x+15,287,12,col,136);
   dots(x+154,284,Math.min(7,tally),7,115,col);
   Q.resonanceSteps[fam].forEach((line,i)=>text(line,x+15,305+i*18,12,tally>=3+2*i?good:lilac,w-27));
   }
   setting('smart',x+8,363,121,'自动选牌',v.smart);
   button('go:field',x+132,358,147,37,a?.phase==='pick'?'返回选牌':'回到战场','green','5.0');
 }
 const multiplier=n=>n<1000?Number(n.toFixed(3)):short(n,2);
 function starForge(){
   const [x,y,w]=frame('星环精炼','orbit',590,361);
   const unlocked=v.cleared>=120,maxed=v.ring>=Q.maxRing;
   const quote=Q.ringQuote(v,numbers[state.qty]);
   const now=Q.halo(v),next=Q.halo(v,quote.n||1);
   pane(x,y,w,132,night,'#8a6187');
   clip(x+3,y+3,w-6,125,()=>{
     art('qland11',x+3,y-37,w-6,200);
     box(x+3,y+3,w-6,125,'#20133883');
     const cx=x+98,cy=y+66;
     for(let i=0;i<48;i++){
       const a=i*Math.PI/24+(moves()?.32*t:0);
       box(cx+68*Math.cos(a)-1,cy+43*Math.sin(a)-1,3,3,hue(Math.floor(i/8)));
     }
     badge('orbit',cx-45,cy-45,90);
     for(let i=0;i<6;i++){
       const a=i*Math.PI/3+(moves()?.32*t:0);
       gemPic(i,cx+68*Math.cos(a)-13,cy+43*Math.sin(a)-13,26);
     }
     if(moves())sparkle(cx,cy,5+Math.round(2*Math.sin(6*t)),hot);
   });
   panel(x+193,y+10,w-204,111,'#17142be6',4);
   text('星环祝福   Lv.'+v.ring+' / '+Q.maxRing,x+209,y+29,16,gold,w-235);
   text('全队攻击、生命、防御',x+209,y+55,12,ivory,w-229);
   text('×'+multiplier(now)+(maxed?'':'   →   ×'+multiplier(next)),x+209,y+84,19,mint,w-238);
   meter(x+210,y+102,w-239,10,v.ring,Q.maxRing,'honey');
   text('每次精炼将三项属性乘以 1.04。无尽中每过一张新图另加 5%。',x+7,y+149,12,silver,w-13);
   if(!unlocked){
     text('先通过星环之城',x+7,y+185,15,peach,287);
     right(v.cleared+' / 120',x+w-8,y+185,14,ivory,158);
     meter(x+7,y+205,w-14,14,v.cleared,120,'blue');
     button('go:atlas',x+5,y+240,w-10,45,'前往远征地图','teal','map');return;
   }
   text(maxed?'星环已经达到最高等级':'精炼材料',x+7,y+183,13,gold,w-157);
   if(!maxed){
     repeatBar(x+w-136,y+171);
     costs(quote.cost,x+8,y+216,w-16,true,26);
   }
   button('back',x+6,y+242,160,43,'返回营地','purple','5.3');
   button('refine',x+170,y+242,w-176,43,maxed?'已达上限':quote.can?'精炼 '+quote.n+' 级':'材料不足','green','orbit',!!quote.can);
 }
 function provisions(){
   const x=5,y=44,w=405,has=Object.values(v.patrolBank).some(n=>n>0);
   const map=Math.floor((v.run?.stage??v.stage)/10)%12,rate=Q.patrolRate(v);
   pane(x,y,w,359);head(x+4,48,w-8,'巡逻营地','5.3',(v.cleared?'累计 '+clock(v.patrol):'首战胜利后开启'));
   spirits?.switcher(132,48,126,29);
   clip(x+5,79,w-10,102,()=>{
     art('qland'+map,x+5,52,w-10,142);
     badge('5.3',18,92,86);
     for(let i=0;i<3;i++){
       const k=v.team[2-i],dx=moves()?(t*24+i*9)%32:0;
       const xx=x+100+i*64+(moves()?Math.round(Math.sin(dx*.196)*6):0);
       const yy=103+(moves()?Math.round(Math.sin(t*6+i*3)*2):0);
       panel(xx+11,167,49,7,'#281c3657',3);
       portrait(k,xx,yy,71,idle(k));
     }
     badge('4.5',326,112,68);
     if(has)shine(346,119,34,hot);
   });
   text('巡逻物资',21,196,12,gold);
   right('每分钟产出',254,196,12,lilac,133);
   right('待领取',392,196,12,ivory,126);
   resources.forEach((k,i)=>{
     const yy=211+26*i,n=rate[k]||0;
     if(!(i%2))panel(13,yy,388,25,'#302744',3);
     badge(resourcePic(k),18,yy,24);
     text(Q.resources[k],49,yy+12,12,silver,92);
     right('+'+Number(n.toFixed(2)),254,yy+12,13,n?mint:dim,117);
     right(short(v.patrolBank[k]),392,yy+12,13,v.patrolBank[k]?gold:dim,118);
     listen(12,yy,388,25,'巡逻收集 '+Q.resources[k]+' '+Math.floor(v.patrolBank[k])+'，数量未满 1 时会继续累积。');
   });
   button('collect',13,350,388,44,has?'收取全部物资':v.cleared?'正在巡逻…':'通过第一关解锁巡逻','green','4.5',has,'回到工厂或离线时，巡逻队还会继续带回物资。');
   const xx=413,pw=382;
   pane(xx,44,pw,359,purple);
   head(xx+4,48,pw-8,'远征计划','auto');
   button('prepare',xx+139,48,113,29,'出发准备','purple','5.0',true,'出发准备  Q',12);
   button('souvenirs',xx+255,48,121,29,'奇遇收藏','purple','gift',true,'奇遇纪念册  J',12);
   const options=[
    ['auto','自动技能','能量满时释放猫咪技能和合击。'],
    ['smart','自动选牌','优先选择'+(v.focus<0?'适合当前牌组的':'「'+Q.preference(v)+'」')+'祝福。'],
    ['loop','连续推进',v.farm?'重复刷图时按本次起点重新出发。':'击败首领后自动开始下一张地图。'],
    ['farm','重复刷图','击败首领后，回到本次出发点重复挑战。']
   ];
   options.forEach(([key,title,desc],i)=>{
     const yy=83+i*35;
     setting(key,xx+8,yy,114,title,v[key]);
     text(desc,xx+132,yy+13,11,v[key]?ivory:lilac,237,false);
   });
   button('speed',xx+8,225,113,31,'倍速 ×'+v.speed,'honey','speed');
   button('go:cards',xx+124,225,124,31,'选牌偏好','purple','5.2');
   button('save',xx+251,225,123,31,'立即存档','teal','clock');
   pane(xx+7,263,pw-14,84,night,'#79516a');
   text('主厂金币',xx+17,280,12,gold,96);
   right('×'+Number(Q.bonus(v).toFixed(2)),xx+pw-18,280,14,hot,129);
   text('前 120 关每关 +2%，每张图通关 +6%，猫咪每星 +1%。',xx+17,299,11,silver,pw-36);
   if(Q.ringQuote){
     button('ring',xx+15,310,125,30,'星环精炼',v.cleared>=120?'honey':'purple','orbit',true,'穿过星环之城，消耗材料永久提升全队属性。');
     right(v.cleared>=120?'攻防生命  ×'+multiplier(Q.halo(v)):'通过第 120 关后可以精炼',xx+pw-17,325,11,ivory,206);
   }else{
     text('星环祝福',xx+17,322,12,lavender,99);
     right('无尽每通过一张新图，攻防生命 +5%',xx+pw-18,322,11,ivory,252);
   }
   if(active(v.run))button('retreat',xx+8,354,181,40,'结束本次远征','rose','5.3');
   else if(Q.trials)button('trials',xx+8,354,181,40,'星夜试炼','purple','starbit');
   else button('go:book',xx+8,354,181,40,'查看任务','purple','cup');
   button('go:field',xx+192,354,182,40,active(v.run)?'继续远征':'返回战场','green','5.0');
 }
 const perTask=6;
 function questRows(){
   const ready=readyTasks(),page=state.bookPage,n=Math.ceil(Q.tasks.length/perTask);
   const row=Q.tasks.map((task,i)=>({task,i,done:v.claimed[i],ok:ready.includes(i)}));
   row.sort((l,r)=>Number(l.done)-Number(r.done)||Number(r.ok)-Number(l.ok)||l.i-r.i);
   row.slice(page*perTask,(page+1)*perTask).forEach(({task,i,done,ok},j)=>{
     const y=88+j*44,num=done?task.goal:Math.min(task.read(v),task.goal);
     pane(13,y,774,42,ok?'#433141':j%2?'#231f39':'#2c2442',ok?gold:'#58465f');
     badge(done?'5.5':ok?'gift':'flag',20,y+5,29);
     text(task.name,55,y+13,13,ok?gold:done?good:ivory,239);
     text(task.desc,55,y+29,11,lilac,251);
     meter(311,y+15,111,13,num,task.goal,done?'teal':'green');
     mid(short(num)+' / '+short(task.goal),366,y+21,11,white,103);
     costs(task.reward,435,y+21,224,false,21);
     button('claim:'+i,665,y+5,115,32,done?'已领取':ok?'领取':'进行中','green','',ok);
   });
   text('已完成 '+v.claimed.filter(Boolean).length+' / '+Q.tasks.length,22,374,13,silver,203);
   pager('taskPage',237,358,259,page,n,34);
   button('claim:-1',584,357,202,35,'全部领取  '+ready.length,'honey','gift',ready.length>0);
 }
 function bestiary(){
   for(let k=0;k<48;k++){
     const x=13+k%8*61,y=89+Math.floor(k/8)*51,n=v.book[k],chief=k%4===3;
     const hi=mark('mob:'+k,x,y,59,49,Q.mobs[k].name+'   ·   '+Q.maps[Math.floor(k/4)].name+(n?'  击败 '+short(n)+' 次':'  尚未击败'));
     picture(x,y,59,49,chief?gold:n?mint:'#584260',hi||state.monster===k);
     silhouette(()=>critter(k,x+4,y-1,50,n?idle(k):0),n||hi||k===state.monster);
     if(chief)badge('5.5',x+2,y,16);
     if(!n&&!hi)badge('lock',x+40,y+29,16);
   }
   const k=state.monster,n=v.book[k],d=Q.mobs[k],map=Math.floor(k/4),chief=k%4===3,region=Q.maps[map];
   const x=503,w=283;
   pane(x,89,w,305,purple);
   art('qland'+map,x+5,94,w-10,98);
   critter(k,x+86,86,111,idle(k));
   text(d.name,x+11,208,15,chief?gold:ivory,154);
   right(n?'击败 '+short(n)+' 次':'尚未击败',x+w-11,208,11,n?mint:dim,98);
   text(region.name+'   ·   '+(chief?'首领':'小怪'),x+11,232,12,lavender,w-22);
   lines(d.desc,x+11,254,w-22,17,ivory,12,2);
   pane(x+8,283,w-16,53,night,'#6f536f');
   text('区域特性',x+17,296,11,peach,128);
   text(region.weather,x+17,318,12,silver,w-35);
   button('findMob',x+9,345,w-18,39,'前往遭遇地图','green','map');
 }
 function journal(){
   const logs=v.log,start=state.logPage*10;
   if(!logs.length){
     badge('book',362,142,76);
     mid('还没有行军记录',400,241,15,gold);
     mid('每次出发，都会在这里留下足迹。',400,270,12,lilac);
   }
   logs.slice(start,start+10).forEach((entry,j)=>{
     const yy=91+j*26;
     if(!(j%2))panel(14,yy,772,25,'#312843',3);
     text('#'+(start+j+1),25,yy+12,11,lilac,59);text(entry,77,yy+12,12,silver,690);
   });
   pager('logPage',250,357,300,state.logPage,Math.ceil(logs.length/10),34);
 }
 function logbook(){
   pane(5,44,790,359);
   ['任务','怪物','记录'].forEach((title,i)=>tab('book:'+i,13+99*i,51,97,31,title,state.bookTab===i));
   if(readyTasks().length&&state.bookTab!==0)lamp(98,49);
   const text0=['远征任务   ·   '+readyTasks().length+' 项可领取','怪物图鉴   ·   已击败 '+v.book.filter(Boolean).length+' / 48 种','累计出发 '+short(v.runs)+' 次   ·   击退怪物 '+short(v.kills)+' 只   ·   首领 '+short(v.bosses)+' 只'];
   button('souvenirs',311,51,98,31,'纪念册','purple','gift',true,'查看已获奇遇加成  J',12);
   right(text0[state.bookTab],781,67,13,gold,362);
   [questRows,bestiary,journal][state.bookTab]();
 }

 // Each trial is a self-contained run. Progress and bonuses outlive it.
 function trialMenu(){
   const [x,y,w]=frame('星夜试炼','starbit',772,417);
   const power=Q.partyPower(v);
   right('队伍战力  '+short(power),x+w-55,y-25,13,ivory,225);
   Q.trials.forEach((q,i)=>{
     const data=Q.trialInfo(v,i),c=hue(q.fam),xx=x+i*249,ww=244;
     const enabled=data.open,enemy=data.foes?.[0];
     pane(xx,y,ww,316,'#211d38',enabled?c:'#67506d');
     art('qland'+data.map,xx+4,y+4,ww-8,86);
     box(xx+4,y+4,ww-8,86,'#2211345e');
     if(enemy)critter(enemy.id,xx+129,y-3,98,idle(i));
     panel(xx+8,y+10,123,52,'#16152de3',4);
     text(q.name,xx+18,y+26,16,c,107);
     text('第 '+data.level+' 层   ·   '+q.rounds+' 战',xx+18,y+48,12,ivory,107);
     text(q.desc,xx+11,y+105,12,c,ww-22);
     lines(q.detail,xx+11,y+127,ww-22,16,silver,12,2);
     pane(xx+7,y+159,ww-14,47,night,'#674765');
     text('当前  +'+pct(data.boost-1),xx+14,y+172,12,gold,107);
     right('已过 '+v.trials[i]+' 层',xx+ww-14,y+172,11,ivory,105);
     text(q.bonus,xx+14,y+192,12,good,ww-28);
     text('通层奖励',xx+11,y+220,12,gold,96);
     right('推荐 '+short(data.power),xx+ww-11,y+220,11,power>=data.power?mint:peach,124);
     costs(data.reward,xx+10,y+244,ww-19,false,19);
     button('challenge:'+i,xx+8,y+264,ww-16,43,enabled?'挑战第 '+data.level+' 层':v.cleared>=q.unlock?'全部通过':'通关 '+q.unlock+' 关解锁',enabled?'green':'purple',enabled?'5.0':'lock',enabled,q.bonus);
     if(enabled)shine(xx+8,y+264,ww-16,c);
   });
   mid('每次挑战从第一战开始，通层后获得永久加成。试炼不会自动连续推进。',400,y+334,12,silver,w-26);
 }
 function enterTrial(n){
   const data=Q.trialInfo(v,n);
   if(!data?.open)return message(v.cleared>=Q.trials[n].unlock?'这项试炼已全部通过！':'请先通过对应地图。',peach,'lock');
   const start=()=>{
     if(active(v.run)&&!Q.abandon(game))return exec(false);
     if(exec(Q.challenge(game,n)))setPage('field');
   };
   if(active(v.run))ask('前往'+Q.trials[n].name,'会结束当前远征并清除本局祝福，已收获的物资、经验和装备都会保留。',start,'开始试炼','green','starbit');
   else start();
 }
 const rooms={field:battle,atlas,cats:roster,gear:equipment,gem:gemstone,cards:cardRoom,camp:provisions,book:logbook};
 const shared={
   Q,game,p,state,ui,mark,listen,text,mid,right,lines,count,pane,head,button,tab,setting,
   meter,picture,miniTag,frame,badge,portrait,critter,cardPic,skillPic,shine,lamp,icon,
   idle,nav,overlay,setPage,setOpt,ask,exec,message,selectCat:switchCat,launch,destination,jumpTo,
   short,clamp,pct,active,inTrial,hue,phase,dots,picking:()=>pickGrace<=0,paintTime:()=>t,
   heroPlace,foePlace,battleTime:()=>battleClock,
   colors:{ink,white,ivory,gold,dim,peach,mint,aqua,lavender,bad,lilac,silver,night,purple,good,hot}
 };
 const spirits=typeof FactoryQuestCompanionsView==='undefined'||!Q.companions?null:FactoryQuestCompanionsView.create(shared);
 const extra=typeof FactoryQuestEventsView==='undefined'||!Q.events?null:FactoryQuestEventsView.create({...shared,spirits});
 const popups={guide,halt,confirm:confirmation,craft:crafting,recycle,trials:trialMenu,transfer:swapWindow,ring:starForge,spirits:spirits?.show,...extra?.pages};
 function paint(time){
   t=time;
   dt=clamp(t-lastTime,0,.12);
   lastTime=t;
   const mode=phase();
   if(prevPhase!==mode){
     pickGrace=mode==='pick'?.18:0;
     prevPhase=mode;
   }else pickGrace=Math.max(0,pickGrace-dt);
   tip=null;
   motionTick();
   box(0,40,800,365,night);
   rooms[state.page](time);
   header();barMenu();
   if(state.overlay)popups[state.overlay]();
   if(!ui.modal){notice();hoverLabel()}
 }
 function back(){
   if(spirits?.back()||extra?.back())return;
   if(state.overlay){
     if(state.overlay==='confirm'){
       const prev=confirm?.prev;
       confirm=null;overlay(prev||'');
     }else overlay('');
   }else if(state.page!=='field')setPage('field');
   else return 'exit';
 }
 function retire(){
   ask('结束本次远征','已获得的经验、装备与物资都会保留。本次的祝福和共鸣会清除，返回备战后可以更换队员。',()=>{
     if(exec(Q.abandon(game)))setPage('field');
   },'结束并返回备战','rose','5.3');
 }
 function launch(stage){
   if(stage>v.cleared)return message('请先通过上一关',peach,'lock');
   const begin=()=>{
     if(active(v.run)&&!Q.abandon(game))return exec(false);
     if(exec(Q.start(game,stage)))setPage('field');
   };
   if(active(v.run)){
     ask('从 '+Q.label(stage)+' 重新出发','将结束当前远征并清除本局祝福。已获得的装备、经验和物资都会保留。',begin,'重新出发','green','5.0');
   }else begin();
 }
 function scrap(){
   const m=selected();
   if(!m||m.lock||m.owner!==-1)return;
   const value=Q.salvage(m),ref=m.id;
   const gems=m.gems.filter(Boolean).length;
   const what='将分解 '+Q.ranks[m.rank]+' '+gearName(m)+'  Lv.'+m.level+'  +'+m.forge+'。'+(gems?'已镶嵌的 '+gems+' 颗宝石将无损退回。':'')+'分解后无法找回。';
   ask('分解装备',what,()=>{
     if(exec(Q.scrap(game,ref))){state.item=0;syncItem()}
   },'确认分解','rose','rebuild',value);
 }
 function make(){
   const s=state.craftSet,j=state.craftSlot;
   if(exec(Q.craft(game,s,j))){
     overlay('');selectItem(v.items[v.items.length-1],true);
     lastLoot=0;state.tab=0;
     message('打造成功   '+gearName(selected()),gold,'wrench');
   }
 }
 function dismantle(){
   const max=state.threshold,items=Q.recycleList(v,max);
   if(!items.length)return;
   ask('批量分解 '+items.length+' 件装备','将分解'+Q.ranks[max]+'及以下的闲置装备。会跳过个人培养、上锁、镶嵌和穿戴的装备。此操作无法撤回。',()=>{
     if(exec(Q.batch(game,max))){syncItem();state.bagPage=0}
   },'分解 '+items.length+' 件','rose','rebuild',salvageTotal(items));
 }
 function changeAutoRecycle(rank){
   if(rank===v.recycle)return;
   if(rank<0||rank<v.recycle){setOpt('recycle',rank);return}
   ask('自动分解新掉落','之后获得的'+Q.ranks[rank]+'及以下装备会直接换成材料。已经放进背包的装备不受影响。',()=>{
     setOpt('recycle',rank);
     message('已开启自动分解',gold,'rebuild');
   },'开启自动分解','rose','rebuild');
 }
 function gemAction(key){
   const m=selected(),i=state.hole;
   const {gem,grade}=state;
   if(key==='merge'||key==='mergeMax'){
     if(exec(Q.merge(game,gem,grade,key==='merge'?1:Infinity)))state.grade=Math.min(Q.maxGem,grade+1);
   }else if(key==='mergeAll'){
     ask('合成全部宝石','所有库存中的宝石会按同色同级 3 合 1 的规则，自动合成到最高可达等级。已镶嵌的宝石不受影响。',()=>{
       if(exec(Q.mergeAll(game))){
         const level=v.gems[gem].reduce((last,n,i)=>n?i+1:last,grade);
         state.grade=level;
       }
     },'全部合成','honey','diamond');
   }else if(m&&key==='insert'){
     if(exec(Q.insert(game,m.id,i,gem,grade))){
       const empty=m.gems.slice(0,Q.sockets(m)).findIndex(g=>!g);
       if(empty>=0)state.hole=empty;
     }
   }else if(m&&key==='detach'){
     const z=m.gems[i];
     if(z&&exec(Q.detach(game,m.id,i))){state.grade=z.level;state.gem=z.color}
   }
 }
 function advanceGear(op){
   const m=selected(),n=numbers[state.qty];
   if(!m)return;
   const doIt=()=>exec(Q.improve(game,m.id,op,n));
   if(op==='reroll'){
     const mod=Q.mods[m.mod];
     ask('重铸词条','当前词条「'+mod.name+'」可提供 '+mod.desc+'。重铸将随机替换为新的词条，旧词条无法找回。',doIt,'重铸','honey','wrench',Q.itemCost(v,m.id,op));
   }else doIt();
 }
 function action(raw){
   if(!String(raw).includes('bagPage:'))bagCache=null;
   const [act,arg,opt]=String(raw).replace(/^q:/,'').split(':'),n=Number(arg),i=Number(opt);
   const a=v.run,m=selected(),page=state.page;
   if(spirits?.action(act,arg,n)||extra?.action(act,arg,n))return;
   switch(act){
     case 'none':break;
     case 'dismiss':toast=null;break;
     case 'back':return back();
     case 'confirm':{
       const choice=confirm;if(!choice)return;
       confirm=null;overlay(choice.prev);choice.call();break;
     }
     case 'guide':overlay('guide');break;
     case 'guidePage':state.guide=n;break;
     case 'go':if(Object.prototype.hasOwnProperty.call(rooms,arg))setPage(arg);break;
     case 'halt':if(a&&active(a))overlay('halt');break;
     case 'speed':setOpt('speed',v.speed%3+1);break;
     case 'auto':case 'smart':case 'farm':case 'loop':setOpt(act,!v[act]);break;
     case 'focus':
       setOpt('focus',n);setOpt('secondary',-1);
       if(page==='cards'&&n>=0)state.card=n*6+state.card%6;
       break;
     case 'mixBook':state.pairs=!state.pairs;break;
     case 'pair':{
       const fam=Q.cards[state.card].fam;
       if(fam===v.focus&&n===v.secondary||fam===v.secondary&&n===v.focus){
         setOpt('secondary',-1);
       }else{
         setOpt('focus',fam);setOpt('secondary',n);
       }
       break;
     }
     case 'start':{
       const target=a?.phase==='win'?Math.min(v.cleared,a.stage+1):a?.phase==='loss'?a.start:v.stage;
       if(!active(a)){
         if(inTrial(a))enterTrial(a.trial);
         else launch(target);
       }
       break;
     }
     case 'trials':if(Q.trials)overlay('trials');break;
     case 'challenge':enterTrial(n);break;
     case 'travel':launch(destination());break;
     case 'selectStage':
       if(!active(a)&&setOpt('stage',destination())){
         if(a)Q.abandon(game);
         setPage('field');
       }
       break;
     case 'map':jumpTo(mapStart(n)+clamp(v.cleared-mapStart(n),0,9));break;
     case 'step':state.step=n;break;
     case 'latest':jumpTo(v.cleared);break;
     case 'lap':jumpTo(destination()+120*n);break;
     case 'foe':
       if(!a)launch(v.stage);
       else if(a.phase==='fight')Q.tap(game,n);
       break;
     case 'skill':case 'hero':
       if(a?.phase==='fight')exec(Q.skill(game,n));
       else if(!a){switchCat(v.team[n]);setPage('cats')}
       break;
     case 'burst':if(a?.phase==='fight')exec(Q.burst(game));break;
     case 'pick':if(a?.phase==='pick'&&pickGrace<=0)exec(Q.pick(game,n));break;
     case 'reroll':if(a?.phase==='pick'&&exec(Q.reroll(game)))pickGrace=.12;break;
     case 'retreat':if(active(a))retire();break;
     case 'retry':if(a&&capped(a))launch(a.start);break;
     case 'retryHere':if(a&&capped(a))launch(a.stage);break;
     case 'finish':if(a&&capped(a)&&exec(Q.abandon(game)))setPage('field');break;
     case 'loot':{
       selectItem(Q.item(v,n),true);state.tab=0;setPage('gear');break;
     }
     case 'recruit':switchCat(n);setPage('cats');break;
     case 'lootGem':state.gem=n;state.grade=i;setPage('gem');break;
     case 'cat':switchCat(n);break;
     case 'prevCat':case 'nextCat':adjacentCat(act==='prevCat'?-1:1);break;
     case 'catType':state.arts=n===1;break;
     case 'tech':if(page==='cats'&&state.arts)exec(Q.setArt(game,state.h,n));break;
     case 'catGear':state.item=0;state.tab=0;setPage('gear');break;
     case 'qty':state.qty=n;break;
     case 'raise':exec(Q.raise(game,state.h,arg,i,numbers[state.qty]));break;
     case 'deploy':if(v.team[n]!==state.h)exec(Q.deploy(game,state.h,n));break;
     case 'item':selectItem(Q.item(v,n));break;
     case 'slot':{
       state.filter=n;state.set=-1;state.bagPage=0;state.slot=n;
       if(page==='gem')setPage('gear');
       const item=bagItems()[0];
       if(item)selectItem(item);
       else message('还没有'+Q.slots[n]+'，可在工坊打造。',gold,'wrench');
       break;
     }
     case 'bag':state.filter=state.set=-1;state.bagPage=0;setPage('gear');break;
     case 'filter':case 'set':state[act]=(state[act]+2)%7-1;state.bagPage=0;break;
     case 'sort':state.order=(state.order+1)%4;state.bagPage=0;break;
     case 'resetBag':state.filter=state.set=-1;state.bagPage=0;break;
     case 'bagPage':state.bagPage=clamp(state.bagPage+n,0,Math.max(0,Math.ceil(bagItems().length/bagSize)-1));break;
     case 'gearTab':state.tab=n;break;
     case 'etch':if(m&&page==='gear'&&state.tab===2)exec(Q.etch(game,m.id));break;
     case 'gemEtch':state.tab=2;setPage('gear');break;
     case 'equip':if(m){
       if(m.owner<0&&wornAt(m.slot))overlay('transfer');
       else wear(m,false);
       break;
     }break;
     case 'swap':if(m)wear(m,!!n);break;
     case 'lock':if(m)exec(Q.lock(game,m.id));break;
     case 'best':case 'bestAll':
       if(exec(act==='best'?Q.best(game,state.h):Q.bestAll(game))){state.item=0;syncItem()}
       break;
     case 'grow':advanceGear(arg);break;
     case 'scrap':scrap();break;
     case 'mill':return 'mill:forge';
     case 'craftMenu':
       state.craftSet=state.set>=0?state.set:m?.set??state.h%6;
       state.craftSlot=state.filter>=0?state.filter:m?.slot??state.slot;
       overlay('craft');break;
     case 'blueprint':state.craftSet=n;state.craftSlot=i;break;
     case 'craft':make();break;
     case 'recycleMenu':overlay('recycle');break;
     case 'threshold':state.threshold=n;break;
     case 'batch':dismantle();break;
     case 'autoRecycle':changeAutoRecycle(n);break;
     case 'socketAll':exec(Q.socketAll(game));syncItem();break;
     case 'socket':setPage('gem');break;
     case 'gem':state.gem=n;state.grade=i;break;
     case 'hole':state.hole=n;break;
     case 'insert':case 'detach':case 'merge':case 'mergeMax':case 'mergeAll':gemAction(act);break;
     case 'card':state.card=n;break;
     case 'ring':if(Q.ringQuote)overlay('ring');break;
     case 'refine':exec(Q.refineRing(game,numbers[state.qty]));break;
     case 'collect':exec(Q.collect(game));break;
     case 'book':state.bookTab=n;state.bookPage=0;state.logPage=0;break;
     case 'taskPage':state.bookPage=clamp(state.bookPage+n,0,Math.ceil(Q.tasks.length/perTask)-1);break;
     case 'logPage':state.logPage=clamp(state.logPage+n,0,Math.max(0,Math.ceil(v.log.length/10)-1));break;
     case 'mob':state.monster=n;break;
     case 'findMob':{
       const zone=Math.floor(state.monster/4),step=[0,1,2,9][state.monster%4];
       setPage('atlas');jumpTo(zone*10+step);break;
     }
     case 'claim':exec(Q.claim(game,n));break;
   }
 }
 function key(code){
   if(code==='Escape')return back();
   if(code==='NumpadEnter')code='Enter';
   else if(/^Numpad[123]$/.test(code))code='Digit'+code.slice(-1);
   if(spirits?.key(code)||extra?.key(code))return;
   if(state.overlay){
     if(code==='KeyH'&&state.overlay==='guide')back();
     else if(code==='Enter'&&state.overlay==='halt')back();
     else if(state.overlay==='guide'&&code.startsWith('Arrow'))state.guide=(state.guide+(code==='ArrowRight'||code==='ArrowDown'?1:3))%4;
     return;
   }
   if(code==='KeyH'){overlay('guide');return}
   const go=nav.find(p=>code==='Key'+p[3]);
   if(go){setPage(go[0]);return}
   const page=state.page,mode=phase();
   if(code==='KeyD')return action('speed');
   if(code==='Tab')return action('auto');
   if(code.startsWith('Arrow')){
     const step=code==='ArrowLeft'||code==='ArrowUp'?-1:1;
     const up=code==='ArrowUp'||code==='ArrowDown';
     if(page==='atlas')jumpTo(destination()+step*(up?10:1));
     else if(page==='gear'&&up)action('bagPage:'+step);
     else if(page==='cats'||page==='gear'||page==='gem')adjacentCat(step);
     else if(page==='cards')state.card=(state.card+36+step*(up?6:1))%36;
     else if(page==='book'){
       if(state.bookTab===1)state.monster=(state.monster+48+step*(up?8:1))%48;
       else action((state.bookTab?'logPage:':'taskPage:')+step);
     }
     return;
   }
   if(page==='cats'&&state.arts&&/^Digit[12]$/.test(code))return action('tech:'+(+code.slice(-1)-1));
   if(page==='gear'&&/^Digit[123]$/.test(code))return action('gearTab:'+(+code.slice(-1)-1));
   if(page==='cards'){
     if(code==='Space')return action('mixBook');
     if(code==='Enter')return action('go:field');
     if(state.pairs&&/^Digit[1-5]$/.test(code)){
       const fam=Q.cards[state.card].fam,d=Q.partners(fam)[+code.slice(-1)-1];
       return action('pair:'+(d.i===fam?d.j:d.i));
     }
   }
   if(page==='atlas'&&code==='Enter')return action('travel');
   if(page!=='field')return;
   if(code==='Space'||code==='Enter'){
     if(mode==='fight')return action(code==='Space'?'burst':'halt');
     if(mode!=='pick')return action('start');
   }
   if(/^Digit[123]$/.test(code)){
     const n=Number(code.slice(-1))-1;
     return action((mode==='pick'?'pick:':'skill:')+n);
   }
 }
 return {paint,effect,open,close,action,key,message,get confirming(){return state.overlay==='confirm'},invalidateBag(){bagCache=null}};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryQuestView;
