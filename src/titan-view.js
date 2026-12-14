// Clockwork hunt. It uses the same board and balls as production.
// Drawing, short-lived particles and page navigation are local to this view.
const FactoryTitanView=(()=>{
'use strict';
const T=FactoryTitan,F=FactoryGame;
const {ink,white,gold,ivory,orange,dim,muted,mint,aqua,red,lavender}=FactoryPixels.colors;
const deep='#211930',violet='#352a4b',peach='#ffb484',lilac='#cbbedb',frost='#c8f5ff',good='#aeff91';
const cores=[[56,64],[70,48],[65,58],[58,57],[62,58],[54,62],[67,58],[70,50],[50,60],[53,63],[58,56],[54,61]];
const offsets=[[0,0],[-1,-1],[0,-2],[1,-1],[-2,-3],[3,1]];
const lanes=['左','中','右'],letters=['Z','X','C'],modes=['smart','loop','farm','follow'];
const modeNames=['自动选牌','通关连战','单只重复','自动追门'];
const sprite=(p,id,x,y,w=36)=>p.slice('titanrunes',id%5*36,Math.floor(id/5)*36,36,36,x,y,w,w);
const fmt=n=>F.short(Math.round(n||0),1);
const percentage=n=>Math.round(n*1000)/10+'%';
const times=n=>'×'+(n<1e4?Number(n.toFixed(2)):fmt(n));
const active=a=>a&&a.phase!=='win';
const childPages=['forge','book','build'];
function create(ctx){
 const {game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}=ctx;
 const {box,panel,bar,label,num,slice,plate,icon,inset,edge,alpha,clip,sparkle,cat,tick}=p;
 const s=game.s,v=s.titan,archive=FactoryTitanBookView.create(ctx);
 let page='home',parent='home',lastPage='',t=0,hoverText='',error='',until=0,latest='',last=0,wait=0;
 let rattle=0,flare=0,slam=0,rings=0,phaseAge=0,phaseKey='',confirmStage=0,oldLock=-1;
 const numbers=[],sparks=[],links=[];
 let coreX=657,coreY=135,popId=0;
 const enabled=()=>s.prefs.motion;
 function frame(x,y,w,h,c=deep,line='#79516a'){
   panel(x,y,w,h,ink,4);panel(x+1,y+1,w-2,h-3,line,3);panel(x+2,y+2,w-4,h-5,c,3);
 }
 function text(str,x,y,size=12,col=ivory,max=0,align='left',bold=true){label(str,x,y,size,col,align,ink,bold,max)}
 const mid=(str,x,y,size=12,col=ivory,max=0,bold=true)=>text(str,x,y,size,col,max,'center',bold);
 const right=(str,x,y,size=12,col=ivory,max=0,bold=true)=>text(str,x,y,size,col,max,'right',bold);
 function button(action,x,y,w,h,txt,style='purple',sym='',disabled=false,tip=''){
   const hot=modalButton('titan:'+action,x,y,w,h,txt,style,sym,disabled,tip);
   if(hot&&tip)hoverText=tip;
   return hot;
 }
 function scene(k,x,y,w=240,h=124){
   slice('titanland',0,k*124,240,124,x,y,w,h);
   if(!enabled())return;
   clip(x,y,w,h,()=>{
     const z=t*(k===2?.63:1),count=s.prefs.graphics?22:9;
     for(let j=0;j<count;j++){
       const drift=k===0||k===2?1:-1;
       const xx=x+(w*2+j*47+Math.floor(z*(j%4+4)))%w,yy=y+(h+(j*7.3+drift*z*(j%5+9))%h)%h;
       if(k===3&&j%3===0)sparkle(xx,yy,1+j%2,nova(j));else box(xx,yy,(j%4?2:3),k===1?1:2,k===0?'#ffe67fc9':'#fff9edc0');
     }
   });
 }
 const nova=i=>[gold,lilac,white,aqua][i%4];
 function giant(id,cx,y,w=112,pose=null,battle=false){
   const z=enabled()?t:0,h=Math.round(w*100/112),a=battle?v.run:null;
   const k=pose??(a?.broken>0&&a.phase==='fight'?5:a?.cast<1&&a.phase==='fight'||slam>0?4:Math.floor(z*4)%4);
   const kick=battle&&enabled()?Math.sin(rattle*77)*rattle*32:0;
   const x=cx-w/2+kick+(battle?flare*16:0);
   if(battle){
     coreX=x+(cores[id][0]+offsets[k][0])*w/112;
     coreY=y+(cores[id][1]+offsets[k][1])*h/100;
   }
   if(enabled()&&a?.rage)glow(x+w*.21,y+17,w*.62,h*.75,'#ff5432',.55,7);
   if(p.images.titans)slice('titans',k*112,id*100,112,100,x,y,w,h);
   else cat(id%18,k%2,true,x,y,h);
   if(k===4&&enabled())sparkle(x+w*.31,y+h*.51,3+Math.floor(2*Math.sin(t*21)),white);
 }
 function clearFx(){
   links.length=sparks.length=numbers.length=0;
   rattle=flare=slam=rings=phaseAge=0;phaseKey='';latest='';last=0;
 }
 function open(){
   page='home';parent='home';lastPage='';oldLock=s.lock;
   until=0;error='';clearFx();
   ui.titan=true;T.pause(game);
   if(v.follow&&v.book[0]&&s.lock>=0)game.lockGate(-1);
 }
 function exit(){
   if(ui.titan&&s.lock!==oldLock)game.lockGate(oldLock);
   clearFx();T.pause(game);ui.titan=false;
 }
 function change(next){
   error='';until=0;
   if(childPages.includes(next))archive.open(next);
   page=next;return 'panel';
 }
 function message(str,sec=2.1){error=str;until=t+sec}
 function fail(){message(game.titanError||'请先选择一个可用的目标。');return 'no'}
 function run(){
   if(!T.resume(game))return fail();

   page='';phaseAge=0;phaseKey='';error='';latest='';return 'fight';
 }
 function start(n){
   if(!Number.isInteger(n)||n<0||n>v.cleared)return 'no';
   if(active(v.run)){confirmStage=n;lastPage=page;return change('confirm')}
   if(!T.start(game,n))return fail();
   return run();
 }
 function back(){
   if(page==='confirm')return change(lastPage||'home');
   if(!page){parent='home';return change('home')}
   if(page==='home')return 'exit';
   if(parent==='home')return change('home');
   return run();
 }
 function bookResult(result){
   if(result==='start')return start(v.stage);
   if(result==='back')return back();
   if(result==='ok')return 'click';
   return result||'';
 }
 function action(id){
   if(id.startsWith('tome:'))return bookResult(archive.action(id));
   const [,cmd,value]=id.split(':'),a=v.run;
   if(cmd==='back')return back();
   if(cmd==='exit')return 'exit';
   if(cmd==='confirm'){
     T.retreat(game);clearFx();return start(confirmStage);
   }
   if(cmd==='home'){parent='home';return change('home')}
   if(cmd==='help'||childPages.includes(cmd)){
     if(page==='home'||!page)parent=page;
     return change(cmd);
   }
   if(cmd==='start')return start(v.stage);
   if(cmd==='main'){
     if(!a||a.phase==='win')return start(v.stage);
     if(a.phase==='loss'&&!T.retry(game))return fail();
     return run();
   }
   if(cmd==='pick'){
     if(wait>0||!T.pick(game,+value))return 'no';
     return 'choice';
   }
   if(cmd==='reroll'){if(!T.reroll(game))return fail();wait=.12;return 'bell'}
   if(cmd==='focus')return T.option(game,'focus',+value)?'click':fail();
   if(cmd==='toggle'&&modes.includes(value)){
     if(!T.option(game,value,!v[value]))return fail();
     if(value==='follow'&&v.follow)game.lockGate(-1);
     return 'bell';
   }
   if(cmd==='lock'&&a?.phase==='fight'){
     game.lockGate(s.lock===a.weak?-1:a.weak);game.manual=.15;return 'click';
   }
   return '';
 }
 function key(code){
   const fire=code==='Enter'||code==='NumpadEnter',a=v.run;
   if(code==='Escape'&&!childPages.includes(page))return back();
   if(code==='F4')return 'exit';
   if(page==='confirm')return '';
   if(childPages.includes(page)&&!['KeyB','KeyR','KeyK'].includes(code))return bookResult(archive.key(code));
   if(code==='KeyH')return page==='help'?back():action('titan:help');
   if(page==='help')return fire||code==='Space'?back():'';
   if(code==='KeyB')return action('titan:forge');
   if(code==='KeyR')return action('titan:book');
   if(code==='KeyK')return action('titan:build');
   if(code==='KeyT')return action('titan:home');
   if(code==='KeyG')return action('titan:toggle:follow');
   if(code==='Tab')return action('titan:toggle:smart');
   if(page==='home')return fire||code==='Space'?action('titan:main'):'';
   if(a?.phase==='pick'){
     if(/^(Digit|Numpad)[123]$/.test(code))return action('titan:pick:'+(+code.slice(-1)-1));
     if(code==='KeyE')return action('titan:reroll');
   }else if(a&&a.phase!=='fight'&&fire)return action('titan:main');
   else if(a?.phase==='fight'&&code==='KeyL')return action('titan:lock');
   return '';
 }
 function fx(d){
   if(!d)return;
   if(d.type==='start'){clearFx();latest=d.text;last=t+1.18}
   if(!enabled()&&['break','move','rage','card'].includes(d.type)){latest=d.text;last=t+1.17}
   if(d.type==='pick'||d.type==='win'||d.type==='loss'){
     wait=.25;phaseAge=0;phaseKey='';latest=d.text;last=t+2.1;
   }
   if(!enabled())return;
   if(d.type==='hit'){
     const id=popId++%4;
     if(numbers.length>=4)numbers.shift();
     numbers.push({x:id%2?736:578,y:134+Math.floor(id/2)*24,n:d.n,crit:d.crit,weak:d.weak,age:0});
     rattle=d.crit?.12:.055;flare=d.weak?.12:.05;
     if(s.prefs.graphics){
       const i=d.lane??4;
       links.push({x:62+52*i,y:380,age:0,k:d.weak?1:d.crit?0:2});
       if(links.length>3)links.shift();
     }
   }else if(['break','move','rage','card'].includes(d.type)){
     if(d.type==='break')rings=.35;
     if(d.type==='move')slam=.35;
     latest=d.text;last=t+1.17;
     const amount=d.type==='break'?16:8;
     for(let i=0;i<amount;i++){
       const u=2*Math.PI*i/amount;
       sparks.push({x:coreX,y:coreY,dx:Math.sin(u)*(50+i*9),dy:Math.cos(u)*65-55,age:0,col:nova(i)});
     }
   }
 }
 function update(dt){
   if(!ui.titan||ui.modal)return;
   phaseAge+=dt;wait=Math.max(0,wait-dt);
   rattle=Math.max(0,rattle-dt);flare=Math.max(0,flare-dt);slam=Math.max(0,slam-dt);rings=Math.max(0,rings-dt);
   for(const list of [sparks,numbers,links])for(let i=list.length-1;i>=0;i--){
      const a=list[i];a.age+=dt;
      if(a.age>(list===links?.21:list===numbers?.57:.52)){list.splice(i,1);continue}
      if(list===sparks){a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=440*dt}
   }
 }
 function markGate(){
   const a=v.run;if(a?.phase!=='fight')return;
   const gate=game.gates[a.weak],w=gate.w,x=gate.x-w/2,y=gate.y;
   const color=a.broken>0?gold:a.rage?'#ff734d':mint;
   stroke(x-5,y-18,w+10,38,'#160f2a',2);stroke(x-4,y-17,w+8,36,color,2);
   const dx=enabled()?Math.sin(t*6)*2:0;
   for(let j=0;j<2;j++){
     const xx=j?x+w+11+dx:x-12-dx;
     tick(xx,y,6,ink,j?'l':'r');tick(xx+(j?-1:1),y,5,color,j?'l':'r');
   }
   panel(gate.x-38,y+21,76,19,ink,3);
   mid(letters[a.weak]+'  弱点  '+Math.ceil(a.shift)+'s',gate.x,y+30,11,color,72);
   if(s.lock===a.weak||game.tracking===a.weak)sparkle(gate.x-34,y+23,3,white);
 }
 function streaks(){
   if(!enabled())return;
   for(const u of links){
     const col=[gold,aqua,lavender][u.k];
     for(let n=0;n<9;n++){
       const progress=Math.max(0,Math.min(1,u.age/.2-.018*n));
       const x=u.x+(coreX-u.x)*progress,y=u.y+(coreY-u.y)*progress-80*Math.sin(progress*Math.PI);
       const size=6-n*.52;
       panel(x-size/2,y-size/2,size,size,col,2);
       if(n<3)box(x-1,y-1,3,3,white);
     }
   }
 }
 function top(time){
   t=time;hoverText='';
   edge(15,6,770,50,true,6);panel(20,11,760,39,'#29213e',3);
   icon('pulse',25,14,32);text('巨像讨伐',62,31,17,gold);
   const a=v.run;
   if(a)text(T.label(a.stage),143,31,12,ivory,79);
   icon('geode',228,18,25);text(fmt(v.bank),257,31,13,aqua,79);
   icon('pulse',332,18,25);text(fmt(v.core),361,31,13,peach,64);
   button('forge',423,15,86,32,'成长 B','honey','wrench');
   button('book',512,15,78,32,'图鉴 R','purple');
   button('build',593,15,78,32,'构筑 K','purple');
   button('exit',674,15,100,32,'回厂 F4','teal','factory');
 }
 function deck(){
   for(const [i,config] of [['home',[28,'营地 T','purple','flag']],['help',[401,'规则 H','purple','book']]]){
     const [x,name,c,pic]=config;
     panel(x-1,61,104,21,ink,2);
     const hot=zone('titan:'+i,x,61,102,21);
     panel(x,62,102,18,hot?'#815371':'#543850',2);
     icon(pic,x+4,61,20);text(name,x+30,71,12,hot?gold:ivory);
   }
   const a=v.run;
   if(a?.phase==='fight'){
     panel(183,60,175,20,ink,3);panel(185,61,171,17,'#3b2442',3);
     icon('coin',192,60,18);mid('同步生产   '+fmt(s.money),279,70,12,gold,138);
     panel(20,411,149,19,ink,2);panel(372,411,149,19,ink,2);
     const k=a.weak,col=a.broken?gold:mint;
     mid('弱点  '+letters[k]+'  '+lanes[k]+'门',91,420,12,col);
     const z=a.bell>0?'铜铃增伤 '+a.bell.toFixed(1)+'s':a.skill>0?'招式生效 '+a.skill.toFixed(1)+'s':a.rage?'半血狂暴':'穿过两门 +16%';
     mid(z,447,420,11,a.bell>0?gold:a.skill>0?peach:ivory,138);
   }
 }
 function side(a){
   const b=T.bosses[a.id],d=T.regions[a.region];
   const x=532,y=62;
   edge(x,y,250,368,true,7);
   panel(x+5,y+5,240,357,'#29213c',3);
   scene(a.region,x+5,y+6);
   giant(a.id,x+125,y+10,116,null,true);
   clip(x+5,y+6,240,124,()=>{
     if(rings>0){
       for(let i=0;i<22;i++){
         const r=(.36-rings)*182,u=i*2*Math.PI/22;
         sparkle(coreX+Math.cos(u)*r,coreY+Math.sin(u)*r,3,i%2?white:gold);
       }
     }
     for(const q of sparks)sparkle(q.x,q.y,2,q.col);
     for(const pop of numbers){
       const yy=pop.y-48*pop.age;
       alpha(Math.min(1,(.58-pop.age)*5),()=>mid('-'+fmt(pop.n)+(pop.crit?'!':''),pop.x,yy,pop.crit?16:12,pop.crit?gold:pop.weak?mint:white,76));
     }
     if(a.cycle){
       const m=a.coreState,ready=m.count>=m.goal,col=m.phase==='open'?mint:m.phase==='miss'?dim:ready?gold:d.color;
       const text=m.phase==='miss'?'核心消退  ·  继续讨伐':m.phase==='open'?'核心击破   碎晶 +25%  巨核 +'+m.rank:
         ready?'已就绪  ·  半血时击破核心':(m.phase==='hold'?m.left.toFixed(1)+'秒  ':'')+T.coreShort[a.region]+'  '+m.count+'/'+m.goal;
       panel(x+12,y+103,226,24,'#211530ef',3);
       if(m.phase!=='miss'){
         const on=ready||m.phase==='hold'&&enabled()&&Math.floor(t*4)%2;
         if(ready&&enabled())glow(x+14,y+50,36,36,col,.75,4);
         slice('titancores',a.region*32,on?32:0,32,32,x+14,y+48,36,36);
         for(let i=0;i<5;i++)box(x+13+8*i,y+88,6,3,i<m.rank?col:'#5a405c');
       }
       mid(text,x+125,y+114,12,col,216);
       if(m.phase==='build'||m.phase==='hold'){
         box(x+15,y+122,220,2,'#704865');box(x+15,y+122,Math.round(220*m.count/m.goal),2,col);
       }
     }else if(t<last&&latest){panel(x+15,y+101,220,23,'#241733ed',3);mid(latest,x+125,y+113,12,gold,211)}
   });
   panel(x+9,y+10,111,23,'#241d37ed',4);text(b.name,x+15,y+22,14,gold,101);
   const seconds=Math.ceil(Math.max(0,a.limit-a.time));
   panel(x+181,y+10,59,23,'#241d37ed',3);icon('clock',x+182,y+11,21);
   right(seconds+'s',x+234,y+22,13,seconds<=10?red:white,35);
   if(a.rage){panel(x+191,y+36,49,18,'#861d37',3);mid('狂暴',x+215,y+45,11,white)}
   const xx=x+13;
   function metric(row,cap,now,max,ramp=0){
     const yy=y+138+row*24;
     icon(row?'stamp':'heart',xx-3,yy-3,20);
     bar(xx+18,yy-1,206,17,now/max,ramp||'rose');
     mid(cap||fmt(now)+' / '+fmt(max),xx+121,yy+7,11,white,196);
   }
   metric(0,'',a.hp,a.maxHp);
   if(a.cycle&&!a.rage){
     const px=xx+121;
     tick(px,y+136,4,ivory,'d');tick(px,y+155,4,ivory,'u');
   }
   metric(1,a.broken>0?'破甲  '+a.broken.toFixed(1)+'s  ·  增伤中':'护甲   '+fmt(a.armor)+' / '+fmt(a.maxArmor),a.broken>0?a.broken:a.armor,a.broken>0?T.breakTime(a)+(a.coreState.phase==='open'?1.5:0):a.maxArmor,a.broken?'honey':'blue');
   frame(x+10,y+185,230,48,'#1e1a30','#61455c');
   text('连击',xx+7,y+199,11,dim);mid('秒伤',xx+112,y+199,11,dim);right('击破',xx+212,y+199,11,dim);
   text(fmt(a.combo),xx+8,y+219,15,aqua,60);mid(fmt(a.dps),xx+112,y+219,15,gold,75);right(fmt(a.streak),xx+211,y+219,15,mint);
   text(b.move,x+16,y+248,13,a.cast<1.5?red:peach,132);
   right('蓄力 '+a.cast.toFixed(1)+'s',x+232,y+248,12,ivory,81);
   bar(x+13,y+259,224,9,1-a.cast/a.interval,'purple');
   const hold=a.coreState.phase==='hold';
   mid(hold?'核心保护中，伤害降低 45%':a.cycle&&t<last&&latest?latest:b.tip,x+125,y+281,11,hold?peach:lilac,220,false);
   const tracking=v.follow&&s.lock<0;
   button('toggle:follow',x+11,y+296,111,28,v.book[0]?v.follow?s.lock>=0?'追门 · 手动中':'追门  开':'追门  关':'首胜开追门',tracking?'green':'purple',v.book[0]?'auto':'lock',!v.book[0],v.book[0]?'自动瞄准弱点，手动锁门优先。':'初次击败发条河狸后解锁自动追门。');
   button('toggle:smart',x+126,y+296,112,28,v.smart?'自动选牌  开':'自动选牌  关',v.smart?'green':'purple','cards');
   button('lock',x+11,y+328,140,30,(s.lock===a.weak?'松开锁定':'锁定 '+lanes[a.weak]+'门')+'   L','teal','pin',false,'L 锁定当前弱点门或解锁');
   button('home',x+156,y+328,82,30,'营地 T','honey','flag');
 }
 function footer(){
   box(12,431,776,18,'#241d38');
   const z=v.run,info=s.lock>=0?'固定'+lanes[s.lock]+'门  ·  左键解锁':v.follow?'自动追踪中   ·   鼠标可接管':'追着弱点门打，破甲后趁机多发弹珠';
   const tip=hoverText||'A / D 瞄准    按住空格加速    Z X C 锁门    '+info;
   text(until>t?error:tip,22,440,12,until>t?peach:ivory,615,'left',false);
   const color=ui.storageFailed?red:ui.savedFlash>0?mint:dim;
   right(ui.storageFailed?'存档写入失败':ui.savedFlash>0?'已保存':'自动保存',778,440,11,color,118);
   zone('save',685,431,96,19,'立即保存');
 }
 function field(time){
   t=time;const a=v.run;if(!a)return;
   markGate();deck();side(a);streaks();footer();
   if(a.phase==='fight')return;
   const key=a.phase+':'+a.stage;
   if(key!==phaseKey){phaseKey=key;phaseAge=0}
   if(ui.modal==='titan')return;
   // A battle resolves between pointer-down and release. All underlying
   // hotspots are discarded, so the final aim cannot double as a card pick.
   zone('noop',0,0,800,450,'',false);
   box(0,0,800,450,'#130e25a2');
   if(a.phase==='pick')choices(a);else end(a);
 }
 function choices(a){
   const b=T.bosses[a.id],next=T.bosses[(a.id+1)%12],nxt=T.preview(v,a.stage+1);
   const [x,y,w]=windowFrame('击破 '+b.name+'  ·  选一张祝福','cards',724,399,true);
   icon('geode',x+332,y-36,23);text('+'+fmt(a.bank)+' 碎晶',x+360,y-25,12,aqua,100);
   icon('pulse',x+470,y-36,23);text('+'+fmt(a.core)+' 巨核',x+500,y-25,12,peach,94);
   button('exit',x+w-91,y-40,91,28,'暂存回厂','purple');
   text('下一只  '+nxt.label+'  '+next.name,x+2,y+11,13,ivory,219);
   const progress=v.smart?'自动选择  '+a.delay.toFixed(1)+'s':'同系 3 / 5 / 7 层共鸣   ·   同牌 3 层进化';
   right(progress,x+w-3,y+11,12,v.smart?mint:dim,264);
   for(let j=0;j<3;j++){
     const id=a.choices[j],d=T.cards[id],r=d.fam,c=T.colors[r],lv=a.cards[id],n=T.tally(a,r);
     const xx=x+j*233,yy=y+29,hot=zone(wait>0?'noop':'titan:pick:'+j,xx,yy,226,205,'',wait<=0);
     if(hot)glow(xx,yy,226,205,c,.44);
     frame(xx,yy,226,205,hot?'#403450':'#241e38',hot?white:c);
     panel(xx+6,yy+6,214,77,c+'24',4);
     clip(xx+6,yy+6,214,77,()=>{
       for(let i=0;i<18;i++){
         const dx=(i*73+15)%207,dy=Math.round(33+Math.sin(i*4+(enabled()?t:0))*31);
         if(dx<75||dx>141)sparkle(xx+10+dx,yy+10+dy,i%3===0?2:1,i%2?c:ivory);
       }
       sprite(p,id,xx+81,yy+13,64);keycap(xx+12,yy+12,''+(j+1),20,hot);
       if(!v.found[id]){panel(xx+176,yy+12,38,16,'#241e38',3);mid('NEW',xx+195,yy+20,10,mint)}
     });
     mid(T.families[r]+'  ·  '+d.name,xx+113,yy+97,15,c);
     mid(d.desc,xx+113,yy+121,12,white,210);
     mid('进化  '+d.plus,xx+113,yy+143,11,lv===2?gold:lilac,208,false);
     const trigger=[2,4,6].includes(n);
     const title=trigger?(n+1)+' 层 · '+T.echo(r,n):lv===2?'进化至 3 层':n===2?'激活 '+T.families[r]+' 共鸣':(lv?'叠加至 '+(lv+1)+' 层':'收下祝福')+'   '+n+' → '+(n+1);
     button('pick:'+j,xx+9,yy+158,208,37,title,lv===2||trigger?'honey':'teal','',wait>0,trigger?T.echo(r,n):'同系 3、5、7 层均可获得持续加成');
   }
   for(let i=0;i<4;i++){
     const n=T.tally(a,i),xx=x+i*175;
     frame(xx,y+240,170,36,deep,n>=3?T.colors[i]:'#61415e');
     sprite(p,5*i,xx+6,y+245,24);
     text(T.families[i]+' '+n+' 层',xx+37,y+257,12,T.colors[i]);
     right(n>=7?'三重共鸣':n>=5?'双重共鸣':n>=3?'共鸣中':(3-n)+' 层后共鸣',xx+161,y+257,11,n>=3?mint:dim,66);
   }
   if(a.winnings){
     const bonus=a.winnings;
     mid('核心 +'+fmt(bonus.bank)+' 碎晶  +'+bonus.core+' 巨核'+(bonus.stars?'  星印 +'+bonus.stars:''),x+330,y+11,11,gold,185);
   }
   button('forge',x,y+285,131,37,'成长树  B','honey','wrench');
   button('build',x+136,y+285,124,37,'构筑 K','purple','cards');
   button('toggle:follow',x+265,y+285,126,37,v.follow?'自动追门 开':'自动追门 关',v.follow?'green':'purple','auto',!v.book[0]);
   button('toggle:smart',x+396,y+285,135,37,v.smart?'代选 开 Tab':'代选 关 Tab',v.smart?'green':'purple','post');
   button('reroll',x+536,y+285,158,37,'重抽 '+a.rerolls+' / 2   E','teal','rebuild',!a.rerolls);
 }
 function end(a){
   const win=a.phase==='win',b=T.bosses[a.id],d=T.regions[a.region];
   const [x,y,w]=windowFrame(win?(v.farm?'单刷完成':'本轮通关'):'时间到，战绩已保留',win?'cup':'clock',639,366,true);
   right(T.label(a.stage)+'  '+b.name,x+w-9,y-25,14,d.color);
   frame(x,y,251,184,deep);
   scene(a.region,x+5,y+5,241,124);giant(a.id,x+126,y+7,119,win?5:0);
   mid(win?'已击破 '+b.name:'剩余 '+percentage(a.hp/a.maxHp)+' 生命',x+126,y+146,14,win?gold:peach,228);
   mid(win?(v.loop?(v.farm?'自动重打':'自动前进')+'  '+a.delay.toFixed(1)+'s':'前往营地可改为单刷'):'续战会保留本体伤害和祝福',x+126,y+169,12,ivory,237);
   const stats=[['本轮击破',a.streak+' 只'],['本轮伤害',fmt(a.total)],['最高连击',fmt(a.best)],['弱点命中',percentage(a.weakHits/Math.max(1,a.hits))],['本轮碎晶','+'+fmt(a.bank)],['本轮巨核','+'+fmt(a.core)]];
   stats.forEach(([l,val],j)=>{
     const xx=x+260+175*(j%2),yy=y+Math.floor(j/2)*63;
     frame(xx,yy,171,58,j%2?deep:violet);
     text(l,xx+11,yy+15,11,dim);
     right(val,xx+159,yy+39,16,j===4?aqua:j===5?peach:gold,142);
   });
   mid(a.winnings?'击破核心  ·  额外 '+fmt(a.winnings.bank)+' 碎晶  '+a.winnings.core+' 巨核    星印 +'+a.winnings.stars+'    全厂金币 +'+T.markTotal(v)+'%':win?'碎晶和巨核已经入库。去成长树改造机台，或继续挑战。':'可以先升级成长树，或按 F4 回厂。下次再来时，巨像就等在原处。',400,y+204,12,ivory,w-6);
   if(win&&v.loop)bar(x+5,y+218,w-10,10,a.delay/2.5,'green');
   button('exit',x,y+239,111,43,'回厂 F4','purple','factory');
   button('home',x+117,y+239,107,43,'营地 T','purple','flag');
   button('forge',x+230,y+239,140,43,'成长树 B','honey','wrench');
   button('main',x+376,y+239,w-376,43,(win?v.farm?'再刷一次':'开始下一轮':'保留伤害续战')+'   回车','green','power',wait>0);
 }
 function lobby(x,y,w){
   const a=v.run,cont=active(a),stage=cont?a.stage:v.stage,d=T.preview(v,stage),b=T.bosses[d.id],r=T.regions[d.region],locked=!v.book[0];
   const left=361,xx=x+left+8,rw=w-left-8;
   frame(x,y,left,299,'#211b36','#805269');
   scene(d.region,x+5,y+5,351,181);giant(d.id,x+179,y+9,184);
   panel(x+10,y+10,112,25,'#201832e6',4);mid(d.label,x+66,y+23,13,gold,100);
   panel(x+left-120,y+10,110,25,'#201832e6',4);mid(r.name,x+left-65,y+23,13,r.color);
   if(a&&cont){
     const msg=a.phase==='fight'?'战斗已暂存':a.phase==='loss'?'可保留伤害续战':'有一张祝福待选';
     panel(x+10,y+152,341,27,'#211632ed',4);
     text(msg,x+20,y+165,12,gold,158);right('本轮已击破 '+a.streak+' 只',x+335,y+165,12,ivory);
   }
   text(d.name,x+15,y+206,17,gold);right(b.move,x+left-15,y+206,13,peach,151);
   text(b.desc,x+15,y+231,12,ivory,left-30,'left',false);
   text('应对  '+b.tip,x+15,y+254,12,mint,left-30,'left',false);
   const hp=cont?a.hp:d.maxHp,armor=cont?a.armor:d.maxArmor;
   icon('heart',x+14,y+266,21);text(fmt(hp),x+41,y+278,12,ivory,76);
   icon('stamp',x+122,y+266,21);text(fmt(armor),x+149,y+278,12,aqua,72);
   icon('clock',x+245,y+266,21);text(Math.ceil(cont&&a.phase==='fight'?a.limit-a.time:d.limit)+' 秒',x+272,y+278,12,ivory,65);
   frame(xx,y,rw,86,deep);
   if(d.cycle){
     const m=T.coreInfo(v,d);
     slice('titancores',d.region*32,m.got>=m.lv?32:0,32,32,xx+7,y+3,26,26);
     text(m.name+'  ·  核心 '+m.lv+' 阶',xx+37,y+17,14,gold,rw-158);
     right('星印 '+T.markTotal(v)+' / '+T.maxMarks,xx+rw-10,y+17,12,mint,120);
     text('开局累计 '+m.need+' 次  ·  '+m.rule,xx+12,y+40,12,ivory,rw-24,'left',false);
     text('半血后有 6 秒补齐。击破多得 25% 碎晶和 '+m.lv+' 巨核。',xx+12,y+63,12,lilac,rw-24,'left',false);
   }else{
   text('主厂弹珠直接挑战巨像',xx+12,y+17,14,gold,rw-24);
   text('落袋就能造成伤害。按住空格加速，Z X C 追着弱点门打。',xx+12,y+40,12,ivory,rw-24,'left',false);
   text('出珠和金币照常结算。击破巨像后选牌，祝福保留至本轮结束。',xx+12,y+63,12,lilac,rw-24,'left',false);
   }
   frame(xx,y+92,rw,116,'#2a213b');
   modes.forEach((name,i)=>{
     const x1=xx+9+(i%2)*(rw-13)/2,y1=y+101+Math.floor(i/2)*34;
     button('toggle:'+name,x1,y1,(rw-24)/2,31,i===3&&locked?'首胜解锁追门':modeNames[i]+'  '+(v[name]?'开':'关'),v[name]?'green':'purple',i===3&&locked?'lock':['cards','rebuild','flag','auto'][i],i===3&&locked,
       ['代选会优先凑齐同色共鸣和三层进化。','一轮结束后自动进入下一轮。','反复挑战同一只巨像，获胜后直接结算。','自动瞄准弱点，可以手动接管。'][i]);
   });
   text('偏好',xx+12,y+185,12,dim);
   for(let j=-1;j<4;j++)button('focus:'+j,xx+46+(j+1)*62,y+172,59,26,j<0?'均衡':T.families[j],j===v.focus?'honey':'purple','',false,j<0?'从四个流派中均衡选牌。':T.resonance[j]);
   frame(xx,y+214,rw,85,'#211f37');
   const stats=[['巨像击破',fmt(v.kills)+' 只',gold],['最远进度',T.label(v.cleared),aqua],['全厂金币',times(T.bonus(v)),mint],['讨伐伤害',times(T.power(v)),peach]];
   stats.forEach(([cap,n,col],j)=>{
     const x0=xx+11+j%2*(rw-8)/2,y0=y+237+Math.floor(j/2)*35;
     text(cap,x0,y0,11,dim);right(n,x0+(rw-40)/2,y0,13,col,101);
   });
   const overview=d.cycle?'单只最高星印 '+v.marks[d.id]+' / 5    ·    每枚星印为全厂永久增加 1% 金币。R 查各轮要求。':'';
   text(until>t?error:hoverText||overview||(cont?'按回车继续本轮。也可以打开图鉴，重新选择对手。':'首次击败发条河狸可解锁自动追门，每三只巨像进入下一个地区。'),x+5,y+314,12,until>t?peach:lilac,w-15,'left',false);
   button('book',x,y+329,118,36,'图鉴  R','purple','map');
   button('forge',x+123,y+329,118,36,'成长树 B','honey','wrench');
   button('build',x+246,y+329,109,36,'构筑 K','purple','cards');
   button('help',x+360,y+329,93,36,'规则 H','purple','book');
   button('main',x+458,y+329,w-458,36,(cont?a.phase==='loss'?'保留伤害续战':a.phase==='pick'?'继续选祝福':'继续讨伐':v.farm?'单刷该巨像':'出发讨伐')+'    空格','green','power');
 }
 function manual(x,y,w){
   const data=[
     ['factory','普通开局','按空格出发，落袋就能造成伤害。鼠标或 A / D 移动，按住左键或空格可加速。'],
     ['pin','跟随弱点','按 Z / X / C 锁定左、中、右门，L 锁定当前弱点。亮门增伤且更易破甲，换位后记得跟上。'],
     ['stamp','破甲机会','护甲耗尽时，巨像露出核心。破甲期间伤害提高。生命降至一半后，巨像出招和换门会更快。'],
     ['bell','工厂铜铃','铃响后会额外增伤 4 秒。金珠、星珠、虹光珠、弹簧标记与狂热都能提高伤害。'],
     ['cards','本轮祝福','击破后按 1、2、3 选一张，E 重抽。同系 3、5、7 层共鸣，同牌三层进化。'],
     ['wrench','永久成长','每次击破都拿碎晶和巨核。B 打开成长树，改造永久生效，每级还给主厂 +0.5% 金币。'],
     ['power','超时续战','超时按回车续战，目标损失的生命和护甲会保留。F4 暂存回厂，之后可从营地继续。'],
     ['auto','交给猫猫','首胜后按 G 自动追门。Tab 开自动选牌。第二轮起，核心在半血时开启，达标额外破甲。']
   ];
   data.forEach(([pic,cap,body],i)=>{
     const yy=y+i*39;
     panel(x,yy,w,36,i%2?deep:'#29233f',3);icon(pic,x+7,yy+4,27);
     text(cap,x+42,yy+18,13,gold,80);text(body,x+128,yy+18,12,ivory,w-139,'left',false);
   });
   text('K 构筑与战报    R 图鉴选关    P 暂停    T 营地    F4 暂存回厂',x+3,y+343,12,dim,530);
   button('back',x+w-151,y+326,151,37,'返回','teal');
 }
 function overlay(time){
   t=time;hoverText='';
   if(childPages.includes(page)){archive.paint(page,t);return}
   if(page==='confirm'){
     const [x,y,w]=windowFrame('重新出发','flag',500,247,true);
     const d=T.preview(v,confirmStage);
     text('改为挑战 '+d.label+'  '+d.name,x+12,y+19,16,gold);
     text('会结束当前连战，并清除本轮祝福和已造成的伤害。',x+12,y+58,13,ivory);
     text('已获得的碎晶、巨核和成长树等级全部保留。',x+12,y+83,13,mint);
     button('back',x+11,y+124,195,42,'保留当前进度','purple');
     button('confirm',x+222,y+124,237,42,'结束本轮并出发','rose','flag');
     return;
   }
   const [x,y,w]=windowFrame(page==='help'?'讨伐手册':'巨像讨伐  ·  营地','pulse',776,430);
   icon('geode',x+239,y-36,23);text(fmt(v.bank)+' 碎晶',x+268,y-25,12,aqua,124);
   icon('pulse',x+403,y-36,23);text(fmt(v.core)+' 巨核',x+431,y-25,12,peach,119);
   button('exit',x+w-152,y-40,103,28,'回厂  F4','teal','factory');
   if(page==='help')manual(x,y,w);else lobby(x,y,w);
 }
 return {open,exit,action,key,top,field,overlay,fx,update,get page(){return page}};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryTitanView;
