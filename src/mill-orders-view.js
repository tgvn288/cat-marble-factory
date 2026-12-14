// The park owns the surrounding frame. This view only keeps selections,
// transient animations and the invoice awaiting explicit confirmation.
const FactoryMillOrdersView=(()=>{
'use strict';
function create({game,p,zone,modalButton,glow,goods,tip,notice,go}){
 const O=FactoryMillOrders,M=FactoryMill,{short}=FactoryGame;
 const {ink,white,ivory,gold,mint,aqua,lavender,dim}=FactoryPixels.colors;
 const {label,box,panel,bar,icon,cat,slice,clip,sparkle}=p;
 const v=game.s.mill,o=v.orders;
 const rose='#ff9bb3',peach='#ffbc80',silver='#e1d9ed',edge='#74536d',night='#211c35';
 const hue=[aqua,peach,lavender],dark=['#173747','#4b2b40','#30284c'],line=['#49869a','#ac6d66','#8162a4'];
 const tabs=['交货台','常客簿','回执'],glyph=['parcel','bond','stamp'],counts=[1,10,O.batchLimit];
 const giftKey=Object.keys(O.names);
 const uses={
   fish:'主厂研发、礼物与机器改造',wood:'猫村建设',mine:'糖晶矿洞改造',coin:'远征训练与强化',ore:'远征装备打造与强化',
   food:'远征猫咪训练',crystal:'远征装备锻炼与升阶',badge:'远征升星与星环精炼',foil:'快递邮局的永久升级',capital:'分厂开店与扩建',
   sky:'星图研究',ticket:'星轨补给站改造',dew:'喂养远征星灵',shards:'远征星灵升阶',bank:'巨像讨伐成长树',core:'巨像讨伐成长树'
 };
 let tab=0,band=0,client=0,qty=0,time=0,pending=null;
 const prev=o.sent.slice(),flash=[-3,-3,-3];
 const num=n=>n<100000?String(Math.floor(n)):short(n,2);
 const motion=()=>game.s.prefs.motion;
 const txt=(s,x,y,w,col=ivory,size=12,align='left',bold=true)=>label(s,x,y,size,col,align,ink,bold,w);
 const mid=(s,x,y,w,c,z)=>txt(s,x,y,w,c,z,'center');
 const right=(s,x,y,w,c,z)=>txt(s,x,y,w,c,z,'right');
 const product=(k,n)=>O.names[k]+' +'+num(n);
 const goodsLine=need=>need.map(a=>M.goods[a.i]+' ×'+num(a.n)).join('  ');
 const giftLine=gift=>Object.keys(gift).map(k=>product(k,gift[k])).join('   ');
 const reputation=id=>O.level(o.rep[id]);
 const funds=()=>Number(((O.bonus(o)-1)*100).toFixed(1))+'%';
 const kin=k=>k==='dew'||k==='shards';
 const stored=gift=>!game.s.quest.cleared&&(gift.dew||gift.shards);
 const resultHint=q=>num(q.cash)+' 园币   '+giftLine(q.gift);
 function nextGift(id){
   const c=O.clients[id],next=O.nextHeart(o,id);
   const need=O.nextFeatured(o,id)-o.featured[id];
   return (next?'到 '+next+' 心或':'')+'再交 '+num(need)+' 份精选送'+O.names[c.gift];
 }
 function giftRule(id){
   const c=O.clients[id],g=c.gift==='sky'?'1、5、10 心':'每次升心';
   return g+'或该客户第 3、9、21、45…单精选送'+c.amount+' '+O.names[c.gift]+'，首心和满心另送'+c.more+' '+O.names[c.extra]+'。';
 }
 function pane(x,y,w,h,body=night,border=edge){
   panel(x,y,w,h,ink,5);
   panel(x+1,y+1,w-2,h-3,border,4);
   panel(x+2,y+2,w-4,h-5,body,3);
 }
 function area(id,x,y,w,h,hint=''){
   const hot=zone(id?'mo:'+id:'noop',x,y,w,h,hint,!!id);
   if(hot&&hint&&!pending)tip(hint);
   return hot;
 }
 function button(id,x,y,w,h,s,style='purple',sym='',enabled=true,hint=''){
   const hot=modalButton('mo:'+id,x,y,w,h,s,style,sym,!enabled,hint);
   if(hot&&hint&&(!pending||id==='ok'||id==='back'))tip(hint);
 }
 function tag(x,y,w,s,c,back=night){
   panel(x,y,w,20,back,3);mid(s,x+w/2,y+10,w-6,c,11);
 }
 function twoLines(s,x,y,w,col=silver){
   const n=Math.ceil(s.length/2);
   let cut=s.indexOf('，');
   cut=cut>=0&&Math.abs(cut-n)<5?cut+1:n;
   txt(s.slice(0,cut),x,y,w,col);txt(s.slice(cut),x,y+17,w,col);
 }
 function gift(k,n,x,y,w,hot=true){
   icon(O.icons[k],x,y-11,22);
   txt(product(k,n),x+25,y,w-26,n?ivory:dim);
   if(hot)area('',x,y-12,w,25,O.names[k]+'用于'+uses[k]+(kin(k)&&!game.s.quest.cleared?'，远征通过首关后入账。':'。'));
 }
 function counter(x,y,w,level,rep,color){
   const next=O.marks[level],base=O.marks[level-1]||0;
   const pct=next?(rep-base)/(next-base):1;
   panel(x,y,w,7,ink,2);
   box(x+1,y+1,w-2,5,'#533e5c');
   const n=Math.round((w-2)*pct);
   box(x+1,y+1,n,5,color);box(x+1,y+1,n,1,white);
 }
 function flags(x,y,j){
   const k=o.sent[j]%5;
   for(let i=0;i<5;i++){
     const xx=x+12*i,col=i<k?mint:i===k?gold:'#79596a';
     panel(xx,y,10,10,ink,2);
     if(i===4)sparkle(xx+5,y+5,3,col);
     else{
       panel(xx+1,y+1,8,8,col,1);
       box(xx+2,y+2,6,1,i<k?white:i===k?gold:'#b1868a');
       if(i>=k)box(xx+2,y+3,6,5,night);
     }
   }
 }
 function header(){
   pane(12,58,776,37,'#282039','#835b72');
   for(let i=0;i<3;i++){
     const x=16+88*i;
     button('tab:'+i,x,61,86,29,tabs[i],tab===i?'honey':'purple',glyph[i],true,'Tab 切换交货台、常客簿和回执。');
   }
   icon('stamp',287,64,23);txt('已交 '+num(O.total(o))+' 单',314,76,103,silver);
   icon('heart',420,64,23);txt('主厂金币 +'+funds(),448,76,125,mint);
   area('tab:1',417,60,158,31,'好感 '+O.hearts(o)+' / '+O.clients.length*O.marks.length+' 心，每心主厂金币永久 +0.5%，该客户出价 +4%。');
   if(tab===0){
     txt('批量',584,76,32,silver);
     for(let i=0;i<3;i++)button('qty:'+i,616+i*55,62,54,27,'×'+counts[i],qty===i?'teal':'purple','',true,'B 切数量，按当前库存预览连续交货，确认后才扣料。');
   }else{
     goods(9,590,63,25);txt('累计 '+num(o.cash)+' 园币',619,76,158,gold,13);
   }
 }
 // Each buyer stands at their loading dock. The horizon comes from the
 // corresponding panel in the industrial park's three-scene river atlas.
 function scene(x,y,w,h,j,id,building=false){
   clip(x,y,w,h,()=>{
     const t=motion()?time:0;
     if(p.images.millriver)slice('millriver',0,j*339,486,108,x,y,w,h);
     else panel(x,y,w,h,dark[j],2);
     box(x,y+h-9,w,9,'#2b2136');box(x,y+h-10,w,3,'#da8864');
     for(let i=0;i<w;i+=16)box(x+i,y+h-7,2,5,'#724b58');
     if(building&&p.images.millworks){
       const frame=Math.floor(t*6)%4;
       slice('millworks',frame*96,6*70,96,70,x+Math.floor((w-134)/2),y+h-105,134,98);
       return;
     }
     const c=O.clients[id],size=Math.min(62,h-2);
     const hop=t?Math.round(Math.sin(t*3+c.cat)*1.2):0;
     const pose=t&&time-flash[j]<.75?2:t&&((t+c.cat*.2)%4.3)<.15?1:0;
     panel(x+7,y+h-12,size-4,7,'#17162c88',3);
     cat(c.cat,pose,true,x+5,y+h-size-2+hop,size);
     panel(x+60,y+4,w-66,h-11,'#16162ae7',4);
     txt(c.name,x+69,y+19,w-127,white,15);
     icon('heart',x+w-58,y+8,20);right(reputation(id),x+w-17,y+18,23,rose,13);
     const rep=o.rep[id],lv=reputation(id),next=O.marks[lv];
     counter(x+69,y+33,w-86,lv,rep,rose);
     txt(next?'好感 '+rep+'/'+next:'好感已满',x+69,y+50,93,silver);
     right('出价 +'+4*lv+'%',x+w-16,y+50,77,gold);
   });
 }
 function material(row,x,y,w){
   const {i,n,stock,reserve}=row,safe=stock-n>=reserve,can=stock>=n;
   const need=Math.max(0,n-stock),color=can?safe?mint:gold:rose;
   const detail=need?'还缺 '+need+' 份。':safe?'材料充足。':'手动交货会动用预留库存。';
   const hint=M.goods[i]+' 现有 '+stock+'，需要 '+n+'，预留 '+reserve+'。'+detail+'点此前往'+M.buildings[i]+'。';
   const hot=area('mine:'+i,x,y,w,35,hint);
   panel(x,y,w,34,hot?'#4a3852':'#1d1a30',3);
   goods(i,x+3,y+1,30);
   txt(M.goods[i],x+36,y+13,66,ivory);
   right(num(stock)+' / '+num(n),x+w-65,y+13,91,color);
   right('留 '+num(reserve),x+w-7,y+13,55,silver,11);
   const start=x+36,track=w-44;
   box(start,y+24,track,5,'#46314d');
   box(start,y+24,Math.round(track*Math.min(1,stock/n)),5,color);
   if(!safe&&reserve>0){
     const length=Math.round(track*Math.min(1,Math.max(0,stock-reserve)/n));
     box(start,y+24,length,5,mint);
   }
 }
 function closed(x,y,w,j){
   const q=M.upgradeQuote(v,6),price=q.price||180;
   scene(x+4,y+31,w-8,105,j,-1,true);
   icon('lock',x+23,y+149,25);
   txt('先建造发条工厂',x+55,y+162,w-74,ivory,15);
   mid('开工后，精密件订单就会送来。',x+w/2,y+191,w-18,silver);
   goods(9,x+36,y+206,28);
   txt(num(v.cash)+' / '+price+' 园币',x+69,y+219,w-89,q.can?mint:gold,14);
   bar(x+22,y+238,w-44,10,v.cash/price,'honey');
   button('mine:6',x+11,y+256,w-22,35,q.can?'前往建造':'查看发条工厂','honey','factory',true,'前往生产页查看发条工厂的建造条件。');
 }
 function ticket(j){
   const x=12+j*261,y=97,w=254,h=300,q=O.info(v,j);
   const border=q?.featured?gold:band===j?ivory:line[j];
   if(band===j)glow(x+2,y+1,w-4,h-4,border,.29,3);
   pane(x,y,w,h,dark[j],border);
   if(band===j)box(x+7,y+4,4,21,hue[j]);
   txt(O.bands[j],x+17,y+15,78,hue[j],15);
   area('band:'+j,x+2,y+2,w-4,27,'左右键选档，回车查看交货清单。每档第 5 单为精选大单，换单不重置进度。');
   if(!q){right('待开工',x+w-12,y+15,86,silver);closed(x,y,w,j);return}
   flags(x+100,y+10,j);
   right(q.featured?'精选大单':'第 '+(o.sent[j]%5+1)+' / 5 单',x+w-11,y+15,80,q.featured?gold:silver);
   scene(x+4,y+30,w-8,70,j,q.id);
   area('client:'+q.id,x+4,y+30,w-8,70,O.clients[q.id].story+'  点击查看常客簿。');
   txt('交货清单',x+12,y+112,70,silver);
   right('库存 / 需求',x+w-73,y+112,98,silver,11);right('预留',x+w-17,y+112,49,silver,11);
   q.need.forEach((row,k)=>material(row,x+8,y+123+k*37,w-16));
   if(q.need.length===1){
     const desc=q.featured?'精选价 +25%  ·  好感 +3':'这份订单只需要一种材料';
     mid(desc,x+w/2,y+177,w-23,q.featured?gold:silver);
   }
   for(let i=0;i<24;i++)box(x+9+i*10,y+199,5,1,line[j]);
   goods(9,x+8,y+202,26);txt('+'+num(q.cash)+' 园币',x+38,y+215,128,gold,14);
   right(q.up?'升至 '+(q.heart+q.up)+' 心':q.loyalty?'精选礼物':q.featured?'好感 +3':'好感 +1',x+w-13,y+215,87,q.up?rose:hue[j]);
   area('',x+9,y+201,w-18,27,q.featured?'精选单出价 +25%，好感 +3。'+giftRule(q.id):'每升一心该客户出价 +4%，主厂金币 +0.5%。');
   Object.entries(q.gift).forEach(([k,n],i)=>gift(k,n,x+10+i*116,y+241,114));
   if(!Object.keys(q.gift).length){
     icon(O.icons[O.clients[q.id].gift],x+9,y+230,22);
     txt(nextGift(q.id),x+34,y+241,w-43,silver);
     area('client:'+q.id,x+8,y+228,w-16,26,giftRule(q.id));
   }
   const swap=q.cool>0?Math.ceil(q.cool)+' 秒':'换单';
   const autoTip=q.auto?'停止本档自动交货，保留已领回礼。':'按 A 开启本档自动交货。在线与离线均保护预留库存。';
   button('auto:'+j,x+7,y+259,73,34,'自动'+(q.auto?'开':'关'),q.auto?'green':'purple','',true,autoTip);
   button('swap:'+j,x+81,y+259,54,34,swap,'purple','',!q.cool,'R 自选同档客户，换单免费，间隔 '+O.delay+' 秒。');
   const title=!q.can?'备货中':!q.safe?'用预留交货':qty?'批量交货':'交货';
   const text=q.can?'查看用料和回礼后再确认。手动可使用预留库存。':'还缺 '+q.need.filter(r=>r.n>r.stock).map(r=>(r.n-r.stock)+' '+M.goods[r.i]).join('、')+'，点击材料查看产线。';
   button('sell:'+j,x+136,y+259,w-143,34,title,!q.safe?'honey':'green','',q.can,text);
   const age=time-flash[j];
   if(age<.8&&motion())for(let i=0;i<7;i++){
     const a=(age/.8+i*.11)%1;
     sparkle(x+13+i*34,y+86-Math.round(50*a),1+Math.round((1-a)*2),i%2?gold:mint);
   }
 }

 function book(){
   for(let j=0;j<3;j++){
     const x=12+155*j;
     pane(x,97,153,300,dark[j],line[j]);
     mid(O.bands[j],x+76,113,131,hue[j],14);
     for(let r=0;r<6;r++){
       const id=j*6+r,c=O.clients[id],y=128+r*44,lv=reputation(id);
       const hot=area('client:'+id,x+4,y,145,43,giftRule(id));
       const current=o.client[j]===id&&!!v.lv[j*3];
       const picked=id===client;
       if(picked)pane(x+4,y,145,43,'#513347',gold);
       else panel(x+4,y,145,41,hot?'#4b3555':night,3);
       cat(c.cat,current?2:0,false,x+6,y+2,37);
       txt(c.name,x+45,y+12,96,picked?gold:ivory,12);
       icon('heart',x+44,y+21,17);txt(lv,x+63,y+29,25,rose);
       icon(O.icons[c.gift],x+88,y+19,20);
       right('+'+num(c.amount),x+142,y+29,32,silver);
       if(current)box(x+4,y+4,3,32,mint);
     }
   }
   const c=O.clients[client],j=c.band,x=478,w=310,q=O.offer(v,client),on=o.client[j]===client;
   pane(x,97,w,300,dark[j],line[j]);
   scene(x+4,102,w-8,70,j,client);
   twoLines(c.story,x+14,186,w-28,ivory);
   box(x+13,215,w-26,1,line[j]);
   txt(c.gift==='sky'?'1、5、10 心或精选达标':'升心或精选达标',x+14,230,140,silver);
   txt('1、10 心额外礼',x+157,230,138,rose);
   gift(c.gift,c.amount,x+12,253,138);
   gift(c.extra,c.more,x+155,253,143);
   area('',x+9,217,w-18,26,giftRule(client));
   pane(x+7,268,w-14,79,night,line[j]);
   if(q){
     txt((on?'当前订单':'换单预览')+(q.featured?' · 精选':''),x+17,282,135,q.featured?gold:hue[j],13);
     right('+'+num(q.cash)+' 园币',x+w-16,282,127,gold,13);
     txt(goodsLine(q.need),x+17,306,w-32,ivory,13);
     const a='精选回礼进度  '+num(o.featured[client])+' / '+num(O.nextFeatured(o,client));
     txt(a,x+17,332,176,dim);
     right(q.auto?'自动交货开':'手动交货',x+w-16,332,100,q.auto?mint:silver);
     const reward=giftLine(q.gift);
     area('',x+8,268,w-16,80,(reward?'本单回礼 '+reward+'。':'')+'普通单好感 +1，精选单好感 +3。换单间隔 '+O.delay+' 秒。');
   }else{
     mid('建造发条工厂后开放精密件订单',x+w/2,294,w-32,hue[j],14);
     mid('届时可指定这六位常客中的任意一位。',x+w/2,323,w-34,silver);
   }
   button('tab:0',x+7,353,103,36,'回交货台','purple');
   const wait=q&&!on&&q.cool>0;
   const act=q?on?'tab:0':'pick:'+client:'mine:6';
   const name=!q?'前往建造':on?'查看本单':wait?'换单冷却 '+Math.ceil(q.cool)+' 秒':'换成这份订单';
   button(act,x+112,353,w-119,36,name,on?'teal':'honey','',!wait,'换单不消耗材料，也不影响本档精选进度。');
 }
 function receipts(){
   pane(12,97,442,300,'#282139','#a37172');
   icon('stamp',21,103,22);txt('最近交货',47,114,104,ivory,14);
   right('手动与自动合计  '+num(O.total(o))+' 单',441,114,274,gold);
   if(o.receipts.length){
     o.receipts.forEach((r,i)=>{
       const c=O.clients[r.id],j=c.band,x=18,y=131+i*32;
       const hot=area('client:'+r.id,x,y,430,32,'第 '+num(r.n)+' 单   '+resultHint(r)+'。点此查看客户。');
       panel(x,y,430,31,hot?'#4d3751':i%2?'#241e35':night,2);
       cat(c.cat,2,false,x+1,y,30);
       txt(c.name,x+35,y+15,79,hue[j]);
       tag(x+116,y+5,35,r.auto?'自动':'手动',r.auto?mint:dim,dark[j]);
       if(r.big)icon('crown',x+154,y+4,21);
       if(r.up)icon('heart',x+(r.big?172:155),y+5,19);
       right('+'+num(r.cash),x+249,y+15,59,gold);
       goods(9,x+249,y+5,20);
       if(!Object.keys(r.gift).length)txt('好感 +'+(r.big?3:1),x+279,y+15,110,rose);
       Object.entries(r.gift).slice(0,2).forEach(([k,n],index)=>{
         const xx=x+271+index*79;
         icon(O.icons[k],xx,y+5,20);txt('+'+num(n),xx+23,y+15,51,ivory);
       });
     });
   }else{
     pane(29,139,407,238,night,edge);
     if(p.images.millriver)slice('millriver',0,0,486,112,36,147,393,90);
     const t=motion()?time:0;
     cat(0,Math.floor(t*2)%2,true,168,175,62);
     cat(3,2,true,238,175,62);icon('parcel',218,201,34);
     mid('第一张回执，等你来盖章',232,266,378,gold,17);
     mid('备齐材料，回交货台选择一位客户。',232,294,381,silver,13);
     button('tab:0',149,316,168,40,'查看待交订单','teal','parcel');
   }
   const x=458,w=330;
   pane(x,97,w,300,'#26243e','#70628a');
   icon('gift',x+10,102,25);txt('累计回礼',x+40,114,114,lavender,14);
   right('好感 '+O.hearts(o)+' / 180 心',x+w-11,114,143,rose);
   const waiting=o.saved.dew||o.saved.shards;
   const missing=Math.max(0,O.clients.length-o.rep.filter(n=>n>0).length);
   for(let j=0;j<8;j++){
     const yy=130+j*28;
     if(!(j%2))panel(x+7,yy,w-14,28,night,2);
     for(let t=0;t<2;t++){
       const xx=x+12+t*158,k=giftKey[j+t*8],n=o.ledger[k]||0;
       const saved=kin(k)?o.saved[k]:0;
       icon(O.icons[k],xx,yy+2,23);
       txt(O.names[k],xx+27,yy+14,55,n?ivory:dim);
       right(num(n),xx+143,yy+14,69,saved?gold:n?mint:dim,13);
       const hold=saved?'，其中 '+num(saved)+' 份将在远征首胜后发放':'';
       area('',xx,yy,148,28,O.names[k]+'用于'+uses[k]+'。累计收到 '+n+hold+'。');
     }
   }
   box(x+11,357,w-22,1,edge);
   const line1=waiting?'星灵回礼暂存，远征首胜后到账。':missing?'尚有 '+missing+' 位常客未合作，去常客簿看看。':'已和 18 位常客完成交易。';
   txt(line1,x+12,376,w-22,waiting?gold:mint);
 }
 // A preview is valid only for the pictured rotation. Production may continue
 // while the slip is open, so both stock and forecast are checked at handoff.
 function stamp(j){return [o.sent[j],o.skipped[j],o.client[j]].join('/')}
 function stale(a){return a.stamp!==stamp(a.j)}
 function drawDialog(){
   const a=pending,j=a.j,automatic=a.type==='auto',q=a.bill;
   const x=113,w=574,y=94,h=302,color=hue[j];
   zone('noop',12,58,776,340,'',false);
   box(12,58,776,340,'#100d22cd');
   glow(x,y,w,h,color,.55,7);pane(x,y,w,h,'#2c233e',color);
   panel(x+5,y+5,w-10,34,dark[j],4);
   icon(automatic?'auto':'parcel',x+13,y+8,27);
   txt((automatic?'开启自动交货':'确认交货')+'   ·   '+O.bands[j],x+49,y+21,249,color,16);
   right(automatic?'离线也会交货':'共 '+q.n+' 单   ·   精选 '+q.big+' 单',x+w-17,y+22,216,silver,13);
   if(automatic){
     const ids=[3*j,3*j+1,3*j+2];
     mid('此档每秒最多交一单，按顺序自动更换客户。',400,y+61,w-38,white,14);
     ids.forEach((i,k)=>{
       const xx=x+19+k*180;
       pane(xx,y+82,174,78,night,line[j]);
       goods(i,xx+8,y+97,46);
       txt(M.goods[i],xx+57,y+103,106,ivory,14);
       txt(v.lv[i]?'预留 '+num(M.reserve(v,i)):'尚未建造',xx+57,y+133,108,v.lv[i]?mint:dim,13);
     });
     mid('只使用超出预留数量的园区库存，余量不足时暂停交货。',400,y+184,w-31,ivory,13);
     mid('生产页可调整预留。想留料给装备、印卡或下游车间，请先提高预留。',400,y+210,w-28,peach,13);
   }else{
     const warning=stale(a);
     const rows=q.cost.map((n,i)=>({i,n})).filter(r=>r.n>0);
     const col=Math.floor((w-26)/rows.length);
     rows.forEach((r,k)=>{
       const xx=x+14+k*col,i=r.i,after=v.stock[i]-r.n,keep=M.reserve(v,i);
       pane(xx,y+46,col-4,69,night,line[j]);
       goods(i,xx+7,y+59,40);
       txt(M.goods[i]+' −'+num(r.n),xx+50,y+65,col-63,ivory,13);
       txt('余 '+num(Math.max(0,after))+'  ·  留 '+num(keep),xx+50,y+92,col-62,after<keep?peach:mint,12);
     });
     goods(9,x+14,y+116,28);txt('获得 '+num(q.cash)+' 园币',x+47,y+131,246,gold,15);
     const hasGifts=Object.keys(q.gift).length>0;
     right(q.up?'好感提升 '+q.up+' 心，主厂金币 +'+q.up*.5+'%':'好感 +'+(q.n+q.big*2),x+w-18,y+131,267,rose,13);
     if(!hasGifts){
       const id=o.client[j],c=O.clients[id];
       icon(O.icons[c.gift],x+20,y+154,35);
       txt(c.name+'   '+nextGift(id),x+63,y+170,w-83,hue[j],14);
       txt('本批只结算园币与好感。常客簿中可查看每位客户的回礼条件。',x+20,y+203,w-40,silver);
     }
     Object.entries(q.gift).forEach(([k,n],i)=>{
       const xx=x+16+i%4*136,yy=y+157+Math.floor(i/4)*24;
       gift(k,n,xx,yy,133,false);
     });
     const reserve=rows.some(({i,n})=>v.stock[i]-n<M.reserve(v,i));
     const held=stored(q.gift)?'星灵材料暂存至远征首胜。':'';
     const status=warning?'此单已自动交付，返回查看下一张。':reserve?'本次交货会动用预留库存。'+held:held||'交货后直接入账，明细可在回执中查看。';
     mid(status,400,y+234,w-28,warning||reserve?peach:mint,13);
   }
   button('back',x+15,y+254,202,39,'取消   Esc','purple');
   const title=automatic?'确认开启':stale(a)?'订单已变化':'确认交货   Enter';
   button('ok',x+222,y+254,w-237,39,title,automatic?'teal':'green','',automatic||!stale(a));
 }

 function open(){
   tab=band=qty=0;client=o.client[0];pending=null;
   for(let i=0;i<3;i++){prev[i]=o.sent[i];flash[i]=-3}
 }
 function choose(id){
   client=id;band=O.clients[id].band;tab=1;
   return 'click';
 }
 function switchTab(to){
   if(to===1&&tab!==1)client=o.client[band];
   tab=to;return 'click';
 }
 function fail(s){notice(s||'请先检查交货清单。',true);return 'no'}
 function prepare(j){
   band=j;
   const q=O.info(v,j);
   if(!q){go('mine',6);return 'click'}
   if(!q.can){
     const need=q.need.filter(d=>d.stock<d.n).map(d=>M.goods[d.i]+' ×'+(d.n-d.stock)).join('   ');
     return fail('还需 '+need+'，点击材料可查看对应车间。');
   }
   const bill=O.quote(v,j,counts[qty]);
   if(!bill)return fail('材料已被产线使用，请重新查看。');
   pending={type:'deliver',j,bill,stamp:stamp(j)};
   return 'click';
 }
 function confirm(){
   const a=pending;
   if(!a)return '';
   const j=a.j;
   if(a.type==='auto'){
     pending=null;
     if(!o.auto[j]&&!O.auto(game,j))return fail('请先建造对应车间。');
     notice(O.bands[j]+'已开启自动交货，预留数量不变。');
     return 'bell';
   }
   if(stale(a)){pending=null;return fail('客户已换单，原清单失效。请重新选择。')}
   const q=O.quote(v,j,a.bill.n);
   if(!q||q.n!==a.bill.n){pending=null;return fail('库存变化，无法按原数量交货。请重新核对。')}
   if(q.cash!==a.bill.cash||q.cost.some((n,i)=>n!==a.bill.cost[i])||q.usedReserve&&!a.bill.usedReserve){
     a.bill=q;
     return fail('最新用料或报价有变化，请重新核对。');
   }
   pending=null;
   const receipt=O.deliver(game,j,q.n);
   if(!receipt)return fail(game.millError);
   const note=receipt.n===1?giftLine(receipt.gift):'精选 '+receipt.big+' 单，明细已记入回执';
   notice('已交 '+receipt.n+' 单  +'+num(receipt.cash)+' 园币   '+note+(receipt.up?'   好感 +'+receipt.up+' 心':''));
   return receipt.up?'clear':'reward';
 }
 function action(id){
   if(typeof id!=='string'||!id.startsWith('mo:'))return '';
   const [,act,arg]=id.split(':'),k=Number(arg);
   if(pending){
     if(act==='ok')return confirm();
     if(act==='back'){pending=null;return 'click'}
     return '';
   }
   if(act==='tab'&&tabs[k])return switchTab(k);
   if(act==='band'&&O.bands[k])band=k;
   else if(act==='client'&&O.clients[k])return choose(k);
   else if(act==='qty'&&counts[k])qty=k;
   else if(act==='mine'&&M.goods[k]){
     if(tab===0)band=Math.floor(k/3);
     go('mine',k);
   }
   else if(act==='sell'&&O.bands[k])return prepare(k);
   else if(act==='swap'&&O.bands[k]){
     if(!O.info(v,k)){go('mine',6);return 'click'}
     const next=k*6+(o.client[k]%6+1)%6;
     return choose(next);
   }else if(act==='pick'&&O.clients[k]){
     const j=O.clients[k].band;
     if(!O.info(v,j)){go('mine',6);return 'click'}
     if(o.client[j]!==k){
       if(!O.swap(game,j,k))return fail(game.millError);
       notice('已换成'+O.clients[k].name+'的订单，精选进度保留。');
     }
     band=j;tab=0;return 'bell';
   }else if(act==='auto'&&O.bands[k]){
     band=k;
     if(!O.info(v,k)){go('mine',6);return 'click'}
     if(o.auto[k]){
       O.auto(game,k);notice('已关闭'+O.bands[k]+'自动交货。');
     }else pending={type:'auto',j:k};
   }else return '';
   return 'click';
 }
 function key(code){
   const accept=code==='Enter'||code==='NumpadEnter';
   if(pending){
     if(code==='Escape'||code==='Backspace')return action('mo:back');
     if(accept)return confirm();
     return '';
   }
   if(code==='Escape'||code==='Backspace')return tab?switchTab(0):'close';
   if(code==='Tab')return switchTab((tab+1)%3);
   if(tab===2)return accept?switchTab(0):'';
   const dx=code==='ArrowLeft'?-1:code==='ArrowRight'?1:0;
   const dy=code==='ArrowUp'?-1:code==='ArrowDown'?1:0;
   if(tab===1){
     if(dx||dy)return choose(((band+dx+3)%3)*6+(client%6+dy+6)%6);
     if(accept)return action('mo:pick:'+client);
     if(code==='KeyR')return choose(band*6+(client%6+1)%6);
     return '';
   }
   if(dx||dy)return action('mo:band:'+((band+dx+dy+3)%3));
   if(accept)return prepare(band);
   if(code==='KeyR')return action('mo:swap:'+band);
   if(code==='KeyB')return action('mo:qty:'+((qty+1)%3));
   if(code==='KeyA')return action('mo:auto:'+band);
   return '';
 }
 function paint(t){
   time=t;
   for(let j=0;j<3;j++)if(prev[j]!==o.sent[j]){prev[j]=o.sent[j];flash[j]=time}
   header();
   if(tab===0)for(let j=0;j<3;j++)ticket(j);
   else if(tab===1)book();
   else receipts();
   if(pending)drawDialog();
 }
 return {open,paint,action,key,get pending(){return !!pending}};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryMillOrdersView;
