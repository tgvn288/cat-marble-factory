// Native edition foyer. Only validated save summaries reach the drawing code.
const FactoryTitle=(()=>{
'use strict';
const {ink,white,gold,ivory,orange,dim,mint,aqua,lavender}=FactoryPixels.colors;
const FG=FactoryGame;
const keys=['previous','checkpoint','before'];
const sources=['上一次保存','进入本次游戏前','上次导入或重置前'];
const ports=[['工厂开工','factory','ENTER','honey','play'],['猫爪远征','map','F2','teal','quest'],['猫爪快递','post','TAB','purple','cardRoom'],['星轨补给','train','F3','green','supply'],['巨像讨伐','pulse','F4','purple','titan'],['工业园','gear','F5','teal','mill']];
const Z=n=>String(n).padStart(2,'0');
function date(s){
 if(!s?.saved)return '刚刚创建';
 const h=new Date(s.saved);
 return (h.getFullYear()===new Date().getFullYear()?'':h.getFullYear()+' / ')+Z(h.getMonth()+1)+'/'+Z(h.getDate())+'   '+Z(h.getHours())+':'+Z(h.getMinutes());
}
function readable(txt){
 if(!txt)return null;
 try{return FactoryApp.parse(txt)}catch{return false}
}
function where(s){return '第 '+(s.cycle+1)+' 轮  ·  '+FG.lineFor(s)[s.stage].name}
function create(p,canvas,catalog,send,go,version){
 const {art,box,clip,cat,tick,num,edge,inset,icon,panel,plate,slice,label,sparkle,g}=p;
 let index=Math.max(0,Math.min(2,catalog.last-1)),mode='',incoming=null,from='',pending='',toast='',until=0,ready=true;
 const slots=catalog.slots.map(s=>({current:readable(s.current),history:s.history}));
 function acceptHistory(data){
   if(mode!=='reading'||data.index!==index+1)return;
   const slot=slots[index];
   for(const k of keys)slot[k]=readable(data[k]);
   slot.checked=true;mode='history';hot='';draw();
 }
 let resizeTimer,t=0,mx=-10,my=-10,hot='',down='',hits=[];
 const abort=new AbortController();
 const listen=(o,key,f)=>o.addEventListener(key,f,{signal:abort.signal});
 function notice(s){toast=s;until=performance.now()+4200}
 function add(id,x,y,w,h,ok=true){
   if(!ok)return false;
   hits.push({id,x,y,w,h});
   return hot===id;
 }
 function outline(x,y,w,h,c=gold){
   for(const dx of [0,1])for(const dy of [0,1]){
     const a=x+dx*(w-2),b=y+dy*(h-2);
     box(a-5*dx,b,7,2,c);box(a,b-5*dy,2,7,c);
   }
 }
 function button(key,x,y,w,h,text,kind='purple',pic='',active=true,sz=13){
   const hover=add(key,x,y,w,h,active),off=plate(x,y,w,h,active?kind:'well',4,down===key);
   if(hover)outline(x,y,w,h);
   const dark=['honey','green','teal','ivory'].includes(kind)&&active;
   const col=dark?ink:active?white:'#9b869e';
   const mid=y+h/2-1+off;
   if(pic)icon(pic,x+8,mid-11,22);
   label(text,x+w/2+(pic?10:0),mid,sz,col,'center',dark?null:ink,true,w-(pic?37:10));
 }
 function pet(n,x,y,size,line=0,flip=false){
   const f=Math.floor(t*5+line)%4,party=slots[index].current?.quest,gear=party?.known&&party.cats[n].gear;
   g.save();g.translate(x,y+Math.round(Math.sin(t*3+line)*1.65));if(flip)g.scale(-1,1);
   slice('qhero',f*48,(n+(!gear||gear[0]?18:0))*48,48,48,-size/2,-size,size,size);
   for(const slot of [2,3,1,4,0,5]){
     const set=gear?party.items.find(m=>m.id===gear[slot])?.set:line;
     if(set!==undefined)slice('qwear',slot*48,set*48,48,48,-size/2,-size,size,size);
   }
   g.restore();
 }
 function scene(){
   art('concourse',0,0,800,450);
   // Steam rises above the clock tower.
   for(const [x,y] of [[21,156],[174,157],[141,179]]){
     for(let i=0;i<8;i++){
       const u=(t*.32+i*.125)%1,rr=3+Math.floor(6*u);
       panel(x+u*26-rr+Math.sin(t*2+i)*1.8,y-u*41-rr,rr*2+1,rr*2+1,'#fff8d4'+Z(Math.round(90-85*u)),rr-1);
     }
   }
   const wagon=Math.round((t*40+340)%956)-396;
   g.save();g.translate(wagon,0);
   for(let i=0;i<4;i++){
     slice('train',96*i,0,96,58,-i*78-15,195,84,50);
     if(i>0){
       const frame=(i*7)%18;
       cat(frame,Math.floor(t*3+i)%2,0,-i*78+12,179,31);
       slice('train',96*i,9,96,10,-i*78-15,203,84,9);
     }
   }
   g.restore();
   for(let i=0;i<6;i++){
     const u=(t*1.2+i/6)%1;
     panel(wagon+44-24*u,197-23*u,5+u*5,5+u*5,'#ffefc0aa',3);
   }
   for(let i=0;i<10;i++){
     const x=(i*73+t*9)%476-12,y=160+Math.sin(t*1.3+i*2)*18+i%4*38;
     if(i%3===0)sparkle(x,y,Math.round(2+Math.sin(i+t*4)),white);
   }
   // Each save supplies the portrait and the travelling party.
   const s=slots[index].current,team=s?.quest?.team||[0,1,2];
   for(const [x,w] of [[101,41],[228,54],[360,44]])panel(x-w,316,w*2,12,'#452338a0',6);
   pet(team[1]??1,103,333,110,1);
   pet(team[2]??2,359,331,106,5,true);
   pet(team[0]??0,231,337,143,0);
   for(const [x,delta,id] of [[53,0,1],[152,1,4],[309,2,3],[411,4,2]]){
     const y=314-Math.abs(Math.sin(t*1.6+delta))*(22+5*id);
     panel(x-8,319,16,4,'#5d3456',2);
     slice('marbles',id*28,28,28,28,x-17,y-17,34,34);
     sparkle(x+6,y-8,2,ivory);
   }
   const yy=Math.round(2+Math.sin(t*1.9)*2);
   art('logo',10,yy,446,137);
   panel(112,134,249,26,ink,5);panel(114,136,245,22,'#803951',4);
   box(121,136,231,1,'#fca764');box(121,156,231,1,'#bd5e62');
   label('金 标 传 承    ·    开 工 啦',236,146,13,ivory,'center',ink,true);
   for(const x of [131,341])sparkle(x,146,3,gold);
   for(const [x,y] of [[53,38],[216,26],[429,63],[337,112]]){
     const r=Math.round(2+2*Math.sin(t*3+x));
     if(r>0)sparkle(x,yy+y,r,'#fffbdd');
   }
 }
 function saveTicket(n){
   const id='slot'+n,x=482,y=79+n*77,w=278,h=70;
   const s=slots[n].current,sel=index===n,hover=add(id,x,y,w,h);
   panel(x,y,w,h,sel?gold:hover?aqua:'#745570',4);
   panel(x+2,y+2,w-4,h-4,sel?'#5b3b57':hover?'#44345a':'#302642',3);
   box(x+5,y+3,w-10,1,sel?'#995350':'#4d395a');
   panel(x+7,y+7,54,56,sel?'#342342':'#251e39',3);
   if(s){
     cat(s.cat,sel&&Math.floor(t*1.4)%5===3?1:0,true,x+8,y+10,51);
     label(where(s),x+71,y+16,13,sel?gold:ivory,'left',ink,true,153);
     label(date(s),x+w-10,y+38,11,dim,'right');
     icon('coin',x+68,y+29,18);label(FG.short(s.money),x+90,y+38,11,ivory,'left',null,true,79);
     label('远征 '+FG.short(s.quest.cleared)+' 关   快递 '+FG.short(s.cards.wins)+' 胜   送达 '+FG.short(FactorySupply.total(s.supply))+' 趟',x+71,y+55,11,mint,'left',null,false,w-77);
   }else{
     icon(s===false?'lock':'gift',x+16,y+18,36);
     label(s===false?'进度无法读取':'空存档',x+72,y+24,14,s===false?'#ff9994':sel?gold:ivory,'left',ink,true);
     label(s===false?'请选择可用的备份恢复':'选择下方任一玩法开始',x+72,y+47,11,s===false?'#ffbca1':dim);
   }
   plate(x+w-43,y+6,35,20,sel?'honey':'purple',3);
   num('0'+(n+1),x+w-26,y+12,1,sel?ink:ivory,'center',sel?null:ink,1);
   if(sel)tick(x-8+Math.sin(t*4)*1.3,y+35,6,gold);
   if(hover)outline(x-1,y-1,w+2,h+2,sel?white:aqua);
 }
 function main(){
   const s=slots[index].current;
   edge(462,22,318,390,true,9);
   panel(469,29,303,373,'#2b213e',5);
   panel(471,31,299,39,'#442d50',5);
   box(475,68,291,1,'#81566c');
   icon('book',481,34,31);
   label('选择存档',522,50,17,ivory,'left',ink,true);
   label('本机自动保存',754,51,11,mint,'right');
   
   
   for(let i=0;i<3;i++)saveTicket(i);
   button('import',482,316,134,39,'导入旧存档','teal','parcel',true,13);
   const back=slots[index].history;
   button('history',623,316,137,39,'恢复备份','purple','clock',back,13);
   label('已选存档 0'+(index+1)+'    ·    选左侧玩法出发',621,371,12,gold,'center',ink,true);
   label('换电脑前，可在游戏设置中导出进度',621,390,11.5,dim,'center');
   for(const [i,[name,pic,key,palette,id]] of ports.entries()){
     const x=10+(i%3)*149,y=337+Math.floor(i/3)*38,w=145,h=36,ok=s!==false;
     const hover=add(id,x,y,w,h,ok),dy=plate(x,y,w,h,ok?palette:'steel',5,down===id);
     const dark=ok&&palette!=='purple',kc=key==='ENTER'?37:28;
     if(hover)outline(x-1,y-1,w+2,h+2);
     icon(pic,x+6,y+5+dy,24);
     label(!i&&s?'继续经营':name,x+34,y+16+dy,14,dark?ink:ivory,'left',dark?null:ink,true,w-kc-44);
     panel(x+w-kc-7,y+9+dy,kc,16,'#291d38de',3);
     num(key,x+w-7-kc/2,y+13+dy,1,ivory,'center',null);
   }
   box(0,417,800,33,'#1a162b');
   box(0,417,800,1,'#7d5466');
   num('V'+version,18,430,1,orange,'left',null,1);
   label('1 / 2 / 3  选档      I  导入      B  备份      H  主厂导航',88,434,12,dim,'left',null,false,353);
   button('handbook',451,421,131,26,'图文说明  F1','teal','book',true,11);
   button('full',591,421,96,26,'全屏  F','well','expand',true,11);
   button('quit',696,421,82,26,'退出','well','',true,12);
 }
 function popup(){
   hits=[];box(0,0,800,450,'#120e23bb');
   if(mode==='reading'){
     edge(252,200,296,50,true);label('正在读取存档 0'+(index+1)+' 的备份…',400,225,14,ivory,'center',ink,true);
     return;
   }
   edge(166,61,468,330,true,8);panel(174,69,452,312,'#302540',4);
   const h=mode==='history';
   icon(h?'clock':'book',193,78,31);
   label((h?'恢复备份':'核对导入进度')+'   ·   存档 0'+(index+1),233,94,16,gold,'left',ink,true);
   if(h){
     keys.forEach((k,i)=>{
       const s=slots[index][k],y=125+60*i;
       inset(191,y,417,56);
       label(sources[i],204,y+16,12,s?ivory:dim,'left',ink,true);
       if(s){
         label(date(s),483,y+16,11,dim,'right');
         label(where(s)+'    远征 '+s.quest.cleared+' 关    '+FG.short(s.money)+' 金币',204,y+37,12,mint,'left',null,false,276);
       }else label(s===false?'此备份无法读取':'还没有这份备份',204,y+37,11,dim);
       button('restore'+i,501,y+8,97,40,'查看','purple','',!!s);
     });
     label('查看后可以再决定是否恢复。',193,346,12,dim);
     button('back',493,325,112,43,'返回','teal');
   }else{
     const s=incoming;
     inset(191,124,417,119);
     cat(s.cat,0,true,202,142,80);
     label(from,293,144,12,dim);
     label(where(s)+'    '+FG.short(s.money)+' 金币',293,171,14,gold,'left',ink,true,296);
     label('远征 '+s.quest.cleared+' 关    快递 '+s.cards.wins+' 胜    '+FG.short(s.stats.balls)+' 颗弹珠',293,198,12,ivory,'left',null,false,297);
     label('保存时间    '+date(s),293,222,11,mint);
     const current=slots[index].current;
     label(current?'将替换 '+where(current)+' 的进度。':current===false?'将替换当前无法读取的进度。':'此存档位为空，可以直接开始。',400,267,14,ivory,'center',ink,true);
     label(current?'原进度可从「恢复备份」找回。':'其余存档位不受影响。',400,292,12,dim,'center');
     button('back',192,322,161,43,'取消','purple');
     button('confirm',366,322,242,43,'写入存档 0'+(index+1)+' 并开始','honey');
   }
 }
 function draw(){
   p.beginFrame();t=performance.now()/1000;
   if(slots[index].current?.prefs.motion===false)t=0;
   hits=[];scene();main();if(mode)popup();
   if(performance.now()<until){
     panel(130,404,540,40,ink,5);
     label(toast,400,424,13,ivory,'center',ink,true,511);
   }
   if(pending){box(0,0,800,450,'#1b132883');panel(288,195,224,58,ink,5);label('正在打开存档 0'+(index+1)+'…',400,223,16,gold,'center',ink,true)}
 }
 function hit(){return hits.find(h=>mx>=h.x&&mx<h.x+h.w&&my>=h.y&&my<h.y+h.h)?.id||''}
 function hover(e){
   const r=canvas.getBoundingClientRect();
   mx=800*(e.clientX-r.left)/r.width;my=450*(e.clientY-r.top)/r.height;
   hot=hit();canvas.style.cursor=hot?'pointer':'default';
 }
 function accept(txt){
   const item=readable(txt);
   if(!item){notice('这个文件不是有效的猫猫弹珠厂存档，原进度没有更改。');return}
   incoming=item;from='导入文件';mode='confirm';hot='';draw();
 }
 function select(id){
   if(!ready||pending||!id)return;
   down='';hot='';
   if(id==='full'){send('fullscreen');return}
   if(id==='handbook'){send('handbook');return}
   if(id==='quit'){send('exit');return}
   if(id==='back'){mode=mode==='confirm'&&from!=='导入文件'?'history':'';incoming=null;from=''}
   else if(!mode&&/^slot[0-2]$/.test(id)){index=+id.slice(-1);p.fit(slots[index].current?.prefs,window.devicePixelRatio||1)}
   else if(!mode&&id==='history'){
     if(!slots[index].history){notice('游玩并保存后，这里会保留你的备份。');return}
     if(slots[index].checked)mode='history';
     else{mode='reading';send('history',index+1)}
   }
   else if(!mode&&id==='import'){send('import');return}
   else if(mode==='history'&&id.startsWith('restore')){
     const k=+id.at(-1),s=slots[index][keys[k]];
     if(s){mode='confirm';incoming=s;from=sources[k]}
   }
   else if(!mode&&ports.some(a=>a[4]===id)||mode==='confirm'&&id==='confirm'){
     const data=mode?incoming:slots[index].current;
     if(data===false){notice('当前进度无法读取，可以恢复备份或导入存档。');return}
     pending=id;
     go({index:index+1,initial:data||undefined,protect:!!mode,route:mode?'play':id});
   }
   draw();
 }
 function key(e){
   if(e.altKey||e.metaKey||e.ctrlKey||pending||!ready||e.repeat)return;
   const k=e.code,enter=['Enter','NumpadEnter','Space'].includes(k);
   let id='';
   if(k==='KeyF'||k==='F11')id='full';
   else if(mode){
     if(k==='Escape')id='back';
     if(mode==='history'&&/^(Digit|Numpad)[1-3]$/.test(k))id='restore'+(+k.at(-1)-1);
     // Overwriting a save requires an explicit click, never a held Enter.
   }else if(/^((Digit)|(Numpad))[123]$/.test(k))id='slot'+(+k.at(-1)-1);
   else if(k==='ArrowDown'||k==='ArrowUp')id='slot'+(index+(k==='ArrowDown'?1:2))%3;
   else if(k==='KeyI')id='import';
   else if(k==='KeyB')id='history';
   else if(k==='F2')id='quest';
   else if(k==='F3')id='supply';
   else if(k==='F4')id='titan';
   else if(k==='F5')id='mill';
   else if(k==='Tab')id='cardRoom';
   else if(enter)id='play';
   if(id){e.preventDefault();select(id)}
 }
 p.fit(slots[index].current?.prefs,window.devicePixelRatio||1);
 listen(window,'resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(ready){p.fit(slots[index].current?.prefs,window.devicePixelRatio||1);draw()}},95)});
 listen(window,'keydown',key);
 listen(canvas,'pointermove',hover);
 listen(canvas,'pointerleave',()=>{hot=down=''});
 listen(canvas,'pointerdown',e=>{if(e.button===0){hover(e);down=hot;draw()}});
 listen(canvas,'pointerup',e=>{if(e.button===0){hover(e);if(hot===down)select(hot);down=''}});
 listen(window,'blur',()=>{hot=down=''});
 canvas.focus();canvas.style.cursor='default';
 const timer=setInterval(()=>{if(!document.hidden&&ready&&!pending&&!document.getElementById('manual')?.open)draw()},1000/30);
 draw();
 return {draw,select,accept,acceptHistory,notice,get mode(){return mode},
   fail(s){if(mode==='reading')mode='';pending='';notice(s)},
   destroy(){ready=false;clearTimeout(resizeTimer);abort.abort();clearInterval(timer);canvas.style.cursor='crosshair'}};
}
return {create};
})();
