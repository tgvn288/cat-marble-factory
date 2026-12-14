// The workshop, field guide and blessings book share their navigation.
// Only deliberate selections reach the simulation. Browsing a route never
// changes the selected stage, the current encounter or the next reward.
const FactoryTitanBookView=(()=>{
'use strict';
function create({game,p,zone,windowFrame,modalButton,glow}){
 const T=FactoryTitan,F=FactoryGame,v=game.s.titan;
 const {box,panel,label,icon,slice,alpha,clip,tick,sparkle}=p;
 const {ink,white,gold,ivory,dim,muted,mint,aqua}=FactoryPixels.colors;
 const silver='#e4dce9',lilac='#c4accd',deep='#1c1931',ruby='#ff9687',peach='#ffb484';
 const tabs=['forge','book','build'],titles=['成长树','巨像图鉴','祝福构筑'];
 const symbols=['wrench','map','cards'],quantities=[1,10,Infinity];
 const runes=[0,1,2,5,8,7,10,11,13,15,16,17];
 const c={page:'',node:0,qty:0,boss:0,cycle:0,pose:0,rune:0,report:false,local:false,growth:false,log:0,msg:'',until:0,error:false,flash:-1,last:-5};
 let time=0;
 const stage=()=>c.cycle*12+c.boss;
 const maxCycle=()=>Math.floor(v.cleared/12);
 const cut=(n,min,max)=>Math.max(min,Math.min(max,n));
 const number=n=>n<1e6?String(Math.floor(n)):F.short(n,2);
 const scale=n=>'×'+(n>=1e6?F.short(n,2):Number(n.toFixed(n>=1e4?1:3)));
 const total=list=>list.reduce((a,n)=>a+n,0);
 const motions=()=>!!game.s.prefs.motion;
 function note(s,error=false){c.msg=s;c.error=error;c.until=time+2.2}
 function outcome(ok,msg){
   if(!ok){note(game.titanError||'当前不能进行此操作',true);return 'no'}
   if(msg)note(msg);
   return 'ok';
 }
 function locate(n){
   const k=cut(n,0,maxCycle()*12+11);
   c.boss=k%12;c.cycle=Math.floor(k/12);
 }
 function open(page){
   c.page=page;c.msg='';c.report=c.local=c.growth=false;c.pose=c.log=0;
   if(page==='book')locate(v.stage);
   if(page==='build'&&v.run?.cards.some(Boolean)&&!v.run.cards[c.rune])c.rune=v.run.cards.findIndex(Boolean);
 }
 function text(s,x,y,w=0,color=ivory,size=12,align='left',bold=true){
   return label(s,x,y,size,color,align,ink,bold,w);
 }
 function mid(s,x,y,w,color=ivory,size=12){return text(s,x,y,w,color,size,'center')}
 function right(s,x,y,w,color=ivory,size=12){return text(s,x,y,w,color,size,'right')}
 function pair(s,x,y,w,col=silver,font=12){
   const str=String(s);
   if(p.raster(str,font,col,false).width-4<=w){
     text(str,x,y+8,w,col,font,'left',false);return;
   }
   let split=Math.ceil(str.length/2);
   for(let i=1;i<str.length-1;i++)if('，。；、'.includes(str[i])&&Math.abs(i+1-split)<=4){split=i+1;break}
   if(/[，。%、！]/.test(str[split]))split++;
   text(str.slice(0,split),x,y,w,col,font,'left',false);
   text(str.slice(split),x,y+16,w,col,font,'left',false);
 }
 function pane(x,y,w,h,body=deep,border='#76506b'){
   panel(x,y,w,h,ink,5);
   panel(x+1,y+1,w-2,h-3,border,4);
   panel(x+2,y+2,w-4,h-5,body,3);
 }
 function sprite(k,x,y,size){
   if(p.images.titanrunes)slice('titanrunes',k%5*36,Math.floor(k/5)*36,36,36,x,y,size,size);
   else icon(symbols[k%3],x,y,size);
 }
 function scene(k,x,y,w,h){
   if(p.images.titanland)slice('titanland',0,k*124,240,124,x,y,w,h);
   else panel(x,y,w,h,deep,3);
 }
 function titan(k,x,y,w,frame=0){
   if(p.images.titans)slice('titans',112*frame,100*k,112,100,x,y,w,Math.round(w*100/112));
   else icon('gear',x,y,Math.round(w*.85));
 }
 function tab(id,x,y,w,h,txt,on,color=gold,tip=''){
   const hot=zone('tome:'+id,x,y,w,h,tip);
   pane(x,y,w,h,on?'#55384a':hot?'#493553':deep,on?color:hot?ivory:'#805b76');
   if(on)box(x+6,y+h-5,w-12,2,color);
   mid(txt,x+w/2,y+Math.floor((h-3)/2),w-9,on?color:hot?white:silver,h>30?13:12);
 }
 function btn(id,x,y,w,h,txt,style='purple',sym='',on=true){
   return modalButton('tome:'+id,x,y,w,h,txt,style,sym,!on);
 }
 function header(page){
   const [x,y,w]=windowFrame('巨像讨伐','crown',776,430);
   tabs.forEach((k,i)=>modalButton('titan:'+k,x+122+99*i,y-40,96,29,titles[i],page===k?'honey':'purple',symbols[i]));
   icon('geode',x+428,y-37,23);
   text('碎晶 '+number(v.bank),x+454,y-25,121,aqua,12);
   icon('pulse',x+580,y-37,23);
   text('巨核 '+number(v.core),x+605,y-25,98,peach,12);
   return [x,y,w];
 }
 function footer(x,y,w,info,back='返回'){
   modalButton('titan:back',x,y+318,140,42,back,'purple','');
   const warn=c.msg&&time<c.until;
   text(warn?c.msg:info,x+150,y+338,w-(c.page==='forge'?443:404),warn?c.error?ruby:mint:silver,12);
 }

 function branch(x,y,k){
   const color=T.colors[k],selected=T.nodes[c.node].fam===k;
   const fill=['#58343d','#1a3b4d','#452642','#254140'][k];
   pane(x,y,56,64,selected?fill:'#282138',selected?color:'#694668');
   mid(T.families[k],x+28,y+20,45,color,15);
   const n=total(v.levels.slice(k*3,k*3+3));
   mid(n+' 级',x+28,y+44,48,n?ivory:dim,12);
   for(let j=0;j<3;j++){
     const i=k*3+j,d=T.nodes[i],lv=v.levels[i],q=T.quote(v,i);
     const xx=x+63+j*133,ww=124,on=c.node===i;
     box(xx-10,y+28,11,6,ink);box(xx-10,y+30,11,2,q.locked?'#60445d':color);
     tick(xx-5,y+31,3,q.locked?'#916785':color);
     const hi=zone('tome:node:'+i,xx,y,ww,64,d.desc);
     if(on)glow(xx,y,ww,64,color,.45,3);
     pane(xx,y,ww,64,on?fill:hi?'#493358':deep,on?color:hi?ivory:q.locked?'#523e56':'#805973');
     alpha(q.locked?.55:1,()=>sprite(runes[i],xx+6,y+10,36));
     text(d.name,xx+48,y+17,53,on?color:q.locked?dim:ivory,14);
     if(q.locked)icon('lock',xx+99,y+6,19);
     else if(q.maxed)icon('crown',xx+97,y+6,20);
     else if(q.can){
       panel(xx+99,y+9,15,15,'#23554b',3);
       tick(xx+106,y+16,5,mint,'u');box(xx+105,y+16,3,4,mint);
     }
     text(q.locked?'待开放':lv+' / '+d.max,xx+48,y+38,ww-54,q.maxed?gold:q.locked?muted:lv?mint:silver,12);
     box(xx+8,y+51,ww-16,5,'#140f27');
     if(lv)box(xx+9,y+52,Math.max(2,(ww-18)*lv/d.max),3,color);
     if(motions()&&c.flash===i&&time-c.last<.7){
       const dt=(time-c.last)/.7;
       for(let m=0;m<4;m++)sparkle(xx+20+26*m,y+15+(m%2)*16-16*dt,1+Math.round(3*(1-dt)),m%2?ivory:gold);
     }
   }
 }
 function cost(x,y,sym,name,n,stock){
   const ok=stock>=n;
   pane(x,y,127,50,'#211930',ok?'#68506d':'#9a4854');
   icon(sym,x+6,y+9,30);
   text(name,x+41,y+13,78,silver,12);
   text(number(n),x+41,y+33,78,ok?sym==='geode'?aqua:peach:ruby,14);
 }
 function forge(x,y,w){
   const details=zone('tome:growth',x,y,454,36,'查看永久收益明细与里程碑。');
   pane(x,y,454,36,details?'#473a52':'#2a263f',details?gold:'#75607c');
   const score=total(v.levels);
   icon('wrench',x+8,y+5,24);
   text('总等级 '+score,x+38,y+18,86,ivory,12);
   text('伤害 '+scale(T.power(v)),x+123,y+18,105,aqua,12);
   right('金币 '+scale(T.bonus(v)),x+338,y+18,103,gold,12);
   panel(x+347,y+5,99,24,details?'#a96d3e':'#523857',3);
   mid('收益明细  Tab',x+396,y+17,90,ivory,12);
   T.families.forEach((_,k)=>branch(x,y+42+k*69,k));
   const i=c.node,lv=v.levels[i],d=T.nodes[i],q=T.quote(v,i,quantities[c.qty]);
   const xx=x+462,pw=w-462,col=T.colors[d.fam];
   pane(xx,y,pw,312,'#2b2039','#936177');
   pane(xx+8,y+9,63,63,deep,col);sprite(runes[i],xx+12,y+13,54);
   text(d.name,xx+81,y+23,100,ivory,17);
   right(T.families[d.fam]+'系',xx+pw-13,y+23,92,col,12);
   text('等级  '+lv+' / '+d.max,xx+81,y+51,pw-94,gold,14);
   text(d.desc,xx+12,y+88,pw-24,silver,13);
   pane(xx+9,y+105,pw-18,62,deep,'#5a4663');
   text('当前',xx+20,y+122,57,dim,12);
   right(T.nodeEffect(v,i),xx+pw-18,y+122,pw-83,ivory,13);
   text(q.maxed?'已满级':'升 '+(q.n||1)+' 级',xx+20,y+147,71,q.maxed?gold:mint,12);
   right(T.nodeEffect(v,i,q.n||1),xx+pw-18,y+147,pw-97,q.maxed?gold:mint,13);
   ['×1','×10','最大'].forEach((name,j)=>tab('qty:'+j,xx+9+89*j,y+172,86,32,name,c.qty===j,col));
   cost(xx+9,y+209,'geode','碎晶',q.bank,v.bank);
   cost(xx+144,y+209,'pulse','巨核',q.core,v.core);
   const next=i%3<2?T.nodes[i+1]:null;
   const nextText=next&&lv<next.need?d.name+'达到 '+next.need+' 级开放「'+next.name+'」':'每级永久提升 0.5% 主厂金币。';
   const missing=v.bank<q.bank?'还差 '+number(q.bank-v.bank)+' 碎晶':'还差 '+number(q.core-v.core)+' 巨核';
   const hint=q.locked?q.reason:q.maxed?'此项已满级，试试其他分支。':q.can?nextText:missing+'，击破巨像可获得。';
   mid(hint,xx+pw/2,y+274,pw-18,q.locked||!q.can&&!q.maxed?ruby:silver,12);
   if(q.can){
     const levels=v.levels.slice();levels[i]+=q.n;
     mid('升级后主厂金币 '+scale(T.bonus({...v,levels})),xx+pw/2,y+295,pw-18,gold,12);
   }else mid('每级永久提升 0.5% 主厂金币',xx+pw/2,y+295,pw-18,dim,11);
   footer(x,y,w,'方向键选择  ·  数字 1 / 2 / 3 切换数量');
   btn('up',xx,y+318,pw,42,q.can?'回车  ·  '+d.name+'  +'+q.n+' 级':q.reason,'green','wrench',q.can);
 }
 function growth(x,y,w){
   const score=total(v.levels),zero=v.levels.map(()=>0),cleared=v.cleared;
   const all=total(T.nodes.map(d=>d.max)),lap=Math.floor(cleared/12),areas=Math.floor(cleared/3);
   const first=Math.min(12,cleared);
   const pct=n=>'+'+n+'%';
   const next=cleared+3-cleared%3;
   const upcoming=T.preview(v,next).stage===next;
   const cols=[
     {title:'主厂金币',amt:scale(T.bonus(v)),col:gold,land:0,icon:'coin',items:[
       ['flag','首轮击破',first+' / 12',pct(first*4)],
       ['crown','完整通关',number(lap)+' 轮',pct(lap*6)],
       ['wrench','成长总级',score+' / '+all,pct(score*.5)]
     ],body:'核心星印 '+T.markTotal(v)+' / '+T.maxMarks+'  ·  金币 +'+T.markTotal(v)+'%。每只巨像在第 2、3、5、8、11 轮有新星印。'},
     {title:'常驻伤害',amt:scale(T.power(v)),col:aqua,land:3,icon:'burst',items:[
       ['wrench','锤纹',v.levels[0]+' 级',scale(T.power({...v,cleared:0}))],
       ['map','突破地区',number(areas)+' 个',scale(T.power({...v,levels:zero}))],
       upcoming?['flag','下一地区','再首通 '+(next-cleared)+' 关',scale(T.power({...v,cleared:next}))]:['flag','进度上限','已到尽头','已达成']
     ],body:'锤纹每级伤害乘以 1.07。每突破一个地区，地区加成增加 8%，与锤纹相乘。'}
   ];
   cols.forEach(({title,amt,col,land,icon:ic,items,body},k)=>{
     const xx=x+378*k,pw=368;
     pane(xx,y,pw,312,'#292139',col);
     clip(xx+4,y+4,pw-8,92,()=>{
       scene(land,xx+4,y-63,pw-8,186);
       panel(xx+12,y+13,203,74,'#17132de9',4);
       icon(ic,xx+18,y+24,43);
       text(title,xx+68,y+33,130,col,14);
       text(amt,xx+68,y+61,134,white,18);
       titan(land*3+(k?2:0),xx+236,y,109,motions()?Math.floor(time*5)%4:0);
     });
     items.forEach(([symbol,name,lv,n],j)=>{
       const yy=y+103+j*47;
       pane(xx+8,yy,pw-16,43,'#201b33','#66465f');
       icon(symbol,xx+17,yy+8,24);
       text(name,xx+48,yy+21,88,silver,13);
       text(lv,xx+141,yy+21,100,ivory,12);
       right(n,xx+pw-19,yy+21,105,col,13);
     });
     pair(body,xx+14,y+265,pw-28,ivory,12);
   });
   footer(x,y,w,'常驻加成在击破巨像或升级时立即生效。');
   btn('growth',x+w-250,y+318,250,42,'返回成长树    Tab','teal','wrench');
 }
 function bossRow(x,y,k){
   const region=T.regions[k],col=region.color;
   const ids=[3*k,3*k+1,3*k+2];
   const n=ids.filter(i=>c.cycle*12+i<v.cleared).length;
   pane(x,y,73,65,Math.floor(c.boss/3)===k?'#46334d':'#2a2238',Math.floor(c.boss/3)===k?col:'#76516b');
   mid(region.name,x+36,y+18,66,col,13);
   mid(n===3?'已突破':n+' / 3',x+36,y+40,66,n===3?mint:lilac,11);
   for(let j=0;j<3;j++)box(x+11+18*j,y+52,14,3,j<n?col:'#604b69');
   ids.forEach((i,j)=>{
     const xx=x+78+112*j,ww=108,cur=c.boss===i,n=c.cycle*12+i;
     const locked=n>v.cleared,done=n<v.cleared;
     const hi=zone('tome:boss:'+i,xx,y,ww,65,T.bosses[i].move);
     pane(xx,y,ww,65,deep,cur?gold:hi?white:done?col:'#72506c');
     clip(xx+3,y+3,ww-6,57,()=>{
       scene(k,xx+3,y+3,102,53);
       box(xx+3,y+3,102,53,cur?'#100e240a':'#100e2444');
       titan(i,xx+24,y-3,60,cur&&motions()?Math.floor(time*5)%4:0);
       if(locked&&!cur&&!hi)box(xx+3,y+3,102,54,'#1d162975');
       panel(xx+3,y+42,102,18,'#15122be8',2);
     });
     mid(T.bosses[i].name,xx+54,y+51,100,cur?gold:locked&&!hi?dim:ivory,12);
     if(locked)icon('lock',xx+4,y+5,18);
     else if(done)icon('star',xx+4,y+5,18);
     else icon('flag',xx+4,y+5,19);
     if(c.cycle&&v.marks[i]){
       panel(xx+5,y+23,34,16,'#181738da',3);icon('cup',xx+5,y+22,17);text(v.marks[i]+'',xx+25,y+31,14,gold,11);
     }
     if(cur)box(xx+8,y+60,ww-16,2,gold);
     if(!locked&&v.stage===n)icon('pin',xx+ww-23,y+5,19);
   });
 }
 function book(x,y,w){
   const n=stage(),q=T.preview(n>v.cleared?{...v,cleared:n}:v,n),d=T.bosses[c.boss],reg=T.regions[d.region],col=reg.color;
   if(q.stage!==n)Object.assign(q,{label:T.label(n),name:d.name,maxHp:'—',maxArmor:'—',limit:'—',bank:0,core:0});
   const available=n<=v.cleared,first=n===v.cleared;
   btn('cycleFirst',x,y,34,36,'<<','purple','',c.cycle>0);
   btn('cycle:-1',x+38,y,34,36,'<','purple','',c.cycle>0);
   mid('第 '+(c.cycle+1)+' 轮',x+125,y+17,99,ivory,14);
   btn('cycle:1',x+178,y,34,36,'>','purple','',c.cycle<maxCycle());
   btn('cycleLast',x+216,y,34,36,'>>','purple','',c.cycle<maxCycle());
   btn('latest',x+254,y,156,36,'最新  '+T.label(v.cleared),'teal','flag');
   T.regions.forEach((_,k)=>bossRow(x,y+41+k*69,k));
   const xx=x+418,pw=w-418;
   pane(xx,y,pw,312,'#292139','#92657c');
   const inspecting=zone('tome:pose',xx+4,y+4,pw-8,124,'切换待机、蓄力和破甲姿态。');
   clip(xx+4,y+4,pw-8,124,()=>{
     scene(d.region,xx+4,y-8,pw-8,166);
     panel(xx+9,y+10,158,111,'#1c152be0',4);
     text(q.label,xx+18,y+26,139,col,12);
     text(q.name,xx+18,y+51,139,ivory,17);
     text('累计击破  '+number(v.book[c.boss])+' 次',xx+18,y+79,139,silver,12);
     text(!available?'未开放':first?'首胜奖励':'可重复挑战',xx+18,y+103,139,!available?ruby:first?gold:mint,13);
     const phase=c.pose?3+c.pose:motions()?Math.floor(time*5)%4:0;
     titan(c.boss,xx+172,y-1,145,phase);
     panel(xx+pw-68,y+100,60,21,inspecting?'#573445f2':'#18132dc9',3);
     mid(['待机','蓄力','破甲'][c.pose]+'  ›',xx+pw-38,y+110,51,inspecting?gold:ivory,11);
   });
   const traits=[['heart',q.maxHp,ruby],['stamp',q.maxArmor,aqua],['clock',q.limit+' 秒',silver]];
   traits.forEach(([sym,val,color],j)=>{
     const nx=xx+8+109*j;
     icon(sym,nx,y+132,21);
     text(typeof val==='string'?val:number(val),nx+24,y+143,j===2?67:82,color,12);
   });
   const divider=xx+pw-11;
   text(d.move,xx+12,y+173,112,gold,14);
   const core=T.coreInfo(v,q);
   right(q.cycle?'星印 '+core.got+'/5   本轮可得 +'+core.extra:'半血后出招和换位更快',divider,y+173,pw-132,lilac,11);
   pair(d.desc,xx+12,y+194,pw-24,ivory);
   panel(xx+8,y+223,pw-16,42,'#1b2637',3);
   icon('pin',xx+11,y+231,24);
   pair(q.cycle?core.name+' '+core.lv+' 阶  ·  '+core.rule+' '+core.need+' 次。半血后可再补 6 秒。':d.tip,xx+40,y+236,pw-54,mint);
   text(available?'击破获得':'首胜奖励',xx+13,y+286,75,silver,12);
   icon('geode',xx+90,y+274,23);
   text('+'+number(q.bank),xx+118,y+286,93,aqua,13);
   icon('pulse',xx+212,y+274,23);
   text('+'+number(q.core),xx+240,y+286,pw-250,peach,13);
   const advice=q.stage!==n?'已超出当前最高轮数。':available?'方向键浏览    [ ] 切轮    E 切姿态   ·   图鉴 '+v.book.filter(Boolean).length+'/12':'先击破 '+T.label(n-1)+' 的'+T.bosses[(c.boss+11)%12].name;
   footer(x,y,w,available&&q.cycle?'第 2、3、5、8、11 轮进阶，一枚星印永久 +1% 全厂金币。':advice);
   const live=v.run&&v.run.phase!=='win';
   btn('start',x+w-245,y+318,245,42,available?(live?'重新挑战  ·  ':v.farm?'单刷  ·  ':'挑战  ·  ')+d.name:'尚未开放','green',available?'flag':'lock',available);
 }
 function blessing(i,x,y){
   const a=v.run,k=T.cards[i],col=T.colors[k.fam],own=a?.cards[i]||0,seen=v.found[i],cur=i===c.rune;
   const hi=zone('tome:rune:'+i,x,y,80,65,k.desc);
   pane(x,y,80,65,cur?'#543746':hi?'#493755':own?'#352942':deep,cur?gold:hi?white:own?col:'#60445f');
   alpha(own||cur||hi||seen?1:.62,()=>sprite(i,x+22,y+4,36));
   if(own===3)icon('crown',x+57,y+2,21);
   else if(own)for(let j=0;j<own;j++)box(x+64,y+31-j*7,7,5,col);
   if(seen)box(x+7,y+8,4,4,mint);
   mid(k.name,x+40,y+50,73,cur?gold:own?col:seen?ivory:dim,12);
   if(cur)box(x+8,y+59,64,2,gold);
 }
 function build(x,y,w){
   const a=v.run,b=c.rune,k=T.cards[b],fam=k.fam,col=T.colors[fam],lv=a?.cards[b]||0;
   const layers=a?total(a.cards):0,selections=v.found.filter(Boolean).length;
   text('本轮祝福 '+layers+' 层',x+5,y+17,140,ivory,14);
   mid('同牌三层进化',x+201,y+17,119,gold,12);
   right('已选过 '+selections+' / 20',x+409,y+17,137,mint,12);
   T.cards.forEach((_,i)=>blessing(i,x+i%5*83,y+40+Math.floor(i/5)*69));
   const xx=x+418,pw=w-418;
   pane(xx,y,pw,312,'#29213a','#805b77');
   sprite(b,xx+10,y+10,60);
   text(k.name,xx+79,y+24,114,ivory,16);
   right(T.families[fam]+'系',xx+pw-12,y+24,105,col,13);
   text(lv===3?'本轮已进化':lv?'本轮 '+lv+' 层':'本轮未持有',xx+79,y+51,129,lv?mint:lilac,12);
   for(let j=0;j<3;j++){
     const at=xx+pw-101+30*j;
     panel(at,y+43,28,13,ink,3);
     panel(at+2,y+45,24,8,j<lv?col:'#5f4865',2);
   }
   pane(xx+8,y+78,pw-16,57,deep,'#654563');
   text('每层',xx+17,y+94,51,dim,12);
   text(k.desc,xx+73,y+94,pw-91,ivory,12);
   text('三层',xx+17,y+117,51,lv===3?gold:dim,12);
   text(k.plus,xx+73,y+117,pw-91,lv===3?gold:col,12);
   text(T.families[fam]+'共鸣',xx+12,y+155,88,gold,14);
   const count=a?T.tally(a,fam):0;
   right('当前 '+count+' 层  ·  效果累积',xx+pw-13,y+155,pw-100,dim,12);
   [T.resonance,T.deep,T.peak].forEach((effects,j)=>{
     const yy=y+173+j*31,lv=3+j*2,on=count>=lv;
     panel(xx+9,yy,pw-18,28,on?'#393447':'#241b35',3);
     text(lv+' 层',xx+16,yy+14,40,col,12);
     text(effects[fam],xx+63,yy+14,pw-97,on?white:dim,12);
     if(on)icon('star',xx+pw-34,yy+3,20);
   });
   T.families.forEach((name,j)=>{
     const n=a?T.tally(a,j):0;
     mid(name+' '+n,xx+pw*(.125+.25*j),y+289,pw/4-3,T.colors[j],12);
   });
   modalButton('titan:back',x,y+318,112,42,'返回','purple');
   text('选牌偏好',x+122,y+339,68,silver,12);
   ['均衡',...T.families].forEach((name,i)=>tab('focus:'+(i-1),x+187+i*76,y+319,72,40,name,v.focus===i-1,i===0?gold:T.colors[i-1]));
   btn('report',x+571,y+318,w-571,42,'讨伐战报','teal','book');
 }
 function statistics(x,y,values){
   values.forEach(([title,value,color],i)=>{
     const col=i%2,row=Math.floor(i/2),xx=x+col*152,yy=y+row*42;
     pane(xx,yy,148,39,'#251f35','#594465');
     text(title,xx+8,yy+18,64,silver,12);
     right(value,xx+139,yy+18,72,color||mint,13);
   });
 }
 function report(x,y,w){
   const a=v.run,n=Math.max(1,Math.ceil(v.log.length/8));
   const local=c.local&&!!a,rows=local?a.notes:v.log.slice(c.log*8,c.log*8+8);
   text('讨伐战报',x+4,y+18,117,gold,15);
   if(a){
     tab('recent:0',x+130,y+1,142,32,'成长与击破',!local,gold);
     tab('recent:1',x+276,y+1,153,32,'本轮进展  Tab',local,aqua);
   }else right('最近 16 条    ·    最新在前',x+428,y+18,248,lilac,12);
   if(!rows.length){
     pane(x,y+40,429,270);
     scene(0,x+7,y+47,415,208);
     titan(0,x+139,y+87,154,motions()?Math.floor(time*5)%4:0);
     mid(local?'本轮战况会在这里记下。':'击破巨像或升级后，会在这里留下记录。',x+214,y+282,405,silver,13);
   }else rows.forEach((line,i)=>{
     const yy=y+39+i*34,win=line.startsWith('击破');
     pane(x,yy,429,32,i%2?'#2a233b':'#251d36','#57405c');
     icon(win?'flag':local?'clock':'wrench',x+6,yy+4,23);
     text(line,x+34,yy+15,385,win?ivory:silver,12);
   });
   if(local&&rows.length){
     pane(x,y+214,429,96,'#201b31','#6b5069');
     text('连击最佳  '+number(a.best),x+11,y+233,204,aqua,13);
     text('本场最高伤害  '+number(a.peak),x+214,y+233,203,gold,13);
     text('落袋  '+number(a.hits),x+11,y+260,204,silver,12);
     text('命中弱点  '+number(a.weakHits),x+214,y+260,203,silver,12);
     text('保存最近五条战况，最新记录在上方。',x+11,y+289,388,lilac,12);
   }
   const xx=x+441;
   text('本轮',xx+3,y+18,96,ivory,14);
   right(a?T.label(a.stage)+'  ·  '+T.bosses[a.id].name:'备战中',xx+297,y+18,184,aqua,12);
   const ratio=(n,m)=>m?Math.round(n/m*1000)/10+'%':'—';
   statistics(xx,y+40,[['连战',a?.streak||0,gold],['总伤害',number(a?.total||0)],['破甲',number(a?.breaks||0)],['弱点率',ratio(a?.weakHits,a?.hits)],['碎晶','+'+number(a?.bank||0),aqua],['巨核','+'+number(a?.core||0),peach]]);
   text('累计',xx+3,y+182,83,ivory,14);
   right('主厂金币 '+scale(T.bonus(v)),xx+297,y+182,211,gold,12);
   statistics(xx,y+198,[['击破',number(v.kills),gold],['连战最佳',number(v.best)],['连击最佳',number(v.topCombo)],['弱点率',ratio(v.weakHits,v.hits)],['碎晶',number(v.earned),aqua],['巨核',number(v.cores),peach]]);
   modalButton('titan:back',x,y+318,144,42,'返回','purple');
   if(local)btn('recent:0',x+161,y+318,267,42,'查看成长与击破记录','purple','flag');
   else{
     btn('log:-1',x+161,y+318,88,42,'上一页','purple','',c.log>0);
     mid((c.log+1)+' / '+n,x+291,y+338,71,silver,13);
     btn('log:1',x+332,y+318,96,42,'下一页','purple','',c.log<n-1);
   }
   btn('report',xx,y+327,301,33,'返回祝福构筑','teal','cards');
 }
 function action(id){
   const [what,arg]=String(id).replace(/^tome:/,'').split(':'),n=Number(arg);
   const valid=(x,len)=>Number.isInteger(x)&&x>=0&&x<len;
   if(what==='back')return 'back';
   if(what==='growth'){c.growth=!c.growth;c.msg='';return 'ok'}
   if(what==='node'&&valid(n,T.nodes.length)){c.node=n;c.msg='';return 'ok'}
   if(what==='qty'&&valid(n,3)){c.qty=n;c.msg='';return 'ok'}
   if(what==='up'&&c.page==='forge'){
     const i=c.node,prev=v.levels[i],ok=T.upgrade(game,i,quantities[c.qty]);
     if(!ok)return outcome(false);
     c.flash=i;c.last=time;
     const next=i%3===2?null:T.nodes[i+1];
     const unlocked=next&&prev<next.need&&v.levels[i]>=next.need;
     const name=T.nodes[i].name+' 已升至 '+v.levels[i]+' 级';
     return outcome(ok,unlocked?name+'   ·   '+next.name+' 已开放':name);
   }
   if(what==='pose'){c.pose=(c.pose+1)%3;return 'ok'}
   if(what==='boss'&&valid(n,T.bosses.length)){c.boss=n;c.msg='';return 'ok'}
   if(what==='cycleFirst'||what==='cycleLast'){c.cycle=what==='cycleLast'?maxCycle():0;return 'ok'}
   if(what==='cycle'&&Math.abs(n)===1){c.cycle=cut(c.cycle+n,0,maxCycle());return 'ok'}
   if(what==='latest'){locate(v.cleared);return 'ok'}
   if(what==='start'&&c.page==='book'){
     if(stage()>v.cleared){note('先击破前一只巨像。',true);return 'no'}
     return T.option(game,'stage',stage())?'start':outcome(false);
   }
   if(what==='rune'&&valid(n,T.cards.length)){c.rune=n;return 'ok'}
   if(what==='focus'&&valid(n+1,5))return outcome(T.option(game,'focus',n));
   if(what==='report'){c.report=!c.report;c.local=false;c.log=0;return 'ok'}
   if(what==='recent'&&v.run){c.local=arg===undefined?!c.local:n===1;return 'ok'}
   if(what==='log'&&Math.abs(n)===1&&!c.local){
     c.log=cut(c.log+n,0,Math.max(0,Math.ceil(v.log.length/8)-1));return 'ok';
   }
 }
 function shift(code,stride){
   return ({ArrowLeft:-1,ArrowRight:1,ArrowUp:-stride,ArrowDown:stride})[code]||0;
 }
 function key(code){
   if(code==='Escape'||code==='Backspace')return c.growth?action('growth'):c.report?action('report'):'back';
   const enter=['Enter','NumpadEnter','Space'].includes(code);
   const num=/^(Digit|Numpad)[0-9]$/.test(code)?Number(code.slice(-1)):-1;
   const page=['PageDown','BracketRight'].includes(code)?1:['PageUp','BracketLeft'].includes(code)?-1:0;
   const delta=shift(code,c.page==='build'?5:3);
   if(c.page==='forge'){
     if(code==='Tab'||c.growth&&enter)return action('growth');
     if(c.growth)return;
     if(enter)return action('up');
     if(num>0&&num<=3)return action('qty:'+(num-1));
     if(delta)return action('node:'+((c.node+delta+12)%12));
   }else if(c.page==='book'){
     if(enter)return action('start');
     if(page)return action('cycle:'+page);
     if(code==='Home')return action('cycleFirst');
     if(code==='KeyE')return action('pose');
     if(delta)return action('boss:'+((c.boss+delta+12)%12));
     if(code==='KeyL'||code==='End')return action('latest');
   }else if(c.page==='build'){
     if(enter)return action('report');
     if(c.report){
       if(code==='Tab')return action('recent');
       if(delta&&v.run&&(code==='ArrowLeft'||code==='ArrowRight'))return action('recent:'+(delta>0?1:0));
       if(page||delta)return action('log:'+Math.sign(page||delta));
       return;
     }
     if(num>=0&&num<=4)return action('focus:'+(num-1));
     if(delta)return action('rune:'+((c.rune+delta+20)%20));
   }
 }
 function paint(page,t){
   if(!tabs.includes(page))return;
   if(c.page!==page)open(page);
   time=t;
   const [x,y,w]=header(page);
   if(page==='forge')c.growth?growth(x,y,w):forge(x,y,w);
   else if(page==='book')book(x,y,w);
   else if(c.report)report(x,y,w);
   else build(x,y,w);
 }
 return {paint,action,key,open};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryTitanBookView;
