// Catworks shares the real production clock with the arcade cabinet.
// The operating desk keeps transient selections only. All costs, gifts and
// reservations are calculated in FactoryMill or FactoryMillOrders.
const FactoryMillView=(()=>{
'use strict';
const M=FactoryMill,O=FactoryMillOrders,F=FactoryGame;
const {ink,white,gold,ivory,orange,dim,mint,aqua,lavender}=FactoryPixels.colors;
const deep='#1c1930',cool='#27233c',edge='#775472',plum='#49304d',green='#23515b',soft='#e3d6ed',rose='#ff9b9d',peach='#ffbc7c';
const goodsNames=M.goods,accent=[peach,ivory,aqua,'#9ad7ff',lavender,mint,gold,'#ffacdb','#abf6ff'];
const tabs=['mine','roster','forge','press','orders','lab','help'],heads=['车间','排班','装备','印卡','订单','研究','指南'];
const cells=[0,3,6,1,4,7,2,5,8],prices=[1,10,100],rows=['赤铁线','云棉线','萤砂线'];
const fmt=n=>n<1e5?String(Math.floor(n)):F.short(n,2);
const decimal=n=>n>=1e4?F.short(n,1):String(Number(n.toFixed(2)));
const signed=n=>(n>0?'+':'')+decimal(n);
const percent=n=>decimal(n*100)+'%';
const add=(a,n)=>a+n;
const valid=(n,len)=>Number.isInteger(n)&&n>=0&&n<len;
const spin=(n,d,len)=>(n+d+len)%len;
function create(ctx){
 const {game,p,ui,zone,modalButton,stroke,glow,keycap,press}=ctx;
 const {box,panel,plate,label,num,icon,slice,cat,bar,sparkle,clip,alpha,inset,tick}=p;
 const s=game.s,v=s.mill;
 let time=0,page='mine',pick=0,qty=0,project=0,finance=0,trade=0,how=0,sub=0;
 let msg='',bad=false,until=-1,hover='',lastTime=0,flash=-1,shine=-1,plan=null,confirm=null,plansFrom='',openAt=0;
 let fromOrders=false,previous=0,oldReady=false,predict=[],sample='',focusPreset=-1;
 const animate=()=>s.prefs.motion;
 const goods=(i,x,y,w=24)=>slice('millgoods',i%6*32,Math.floor(i/6)*32,32,32,x,y,w,w);
 function tip(text){if(text)hover=text}
 function notice(text,fail=false){msg=text;until=time+2.65;bad=fail}
 const shared={...ctx,goods,tip,notice,go};
 const shop=FactoryMillShopView.create(shared),orders=FactoryMillOrdersView.create(shared);
 const txt=(str,x,y,z=12,c=ivory,w=0,align='left',bold=true)=>label(str,x,y,z,c,align,ink,bold,w);
 const mid=(str,x,y,z=12,c=ivory,w=0,bold=true)=>txt(str,x,y,z,c,w,'center',bold);
 const right=(str,x,y,z=12,c=ivory,w=0,bold=true)=>txt(str,x,y,z,c,w,'right',bold);
 function pane(x,y,w,h,fill=cool,line=edge,r=4){
   panel(x,y,w,h,ink,r);panel(x+1,y+1,w-2,h-3,line,r-1);panel(x+2,y+2,w-4,h-5,fill,r-1);
 }
 function hit(id,x,y,w,h,hint='',enabled=true){
   const hot=zone(enabled?'mill:'+id:'noop',x,y,w,h,hint,enabled);
   if(hot)tip(hint);return hot;
 }
 function btn(id,x,y,w,h,str,style='purple',pic='',off=false,hint=''){
   const hot=modalButton('mill:'+id,x,y,w,h,str,style,pic,off,hint);
   if(hot)tip(hint);
   return hot;
 }
 function go(to,i=-1,cost=null,name='',target=undefined){
   if(!tabs.includes(to))return '';
   const leavingHelp=page==='help'&&plansFrom===to;
   if(to==='mine'&&page==='orders'&&valid(i,9))fromOrders=true;
   else if(to!=='mine'&&to!=='help')fromOrders=false;
   if(to!=='mine'&&to!=='help')plan=null;
   if(to==='help'&&page!=='help')plansFrom=page;
   if(to==='mine'&&valid(i,9)){
     pick=i;
     if(cost&&target!==undefined)plan=M.prepare(s,page,target);
   }
   if(to==='roster'&&valid(i,9))pick=i;
   if(to==='lab'&&valid(i,3))sub=i;
   confirm=null;msg='';until=-1;sample='';hover='';focusPreset=-1;page=to;

   if((page==='forge'||page==='press')&&!leavingHelp)shop.open(page,target);
   return 'click';
 }
 function open(to='mine'){
   M.enter(s);plan=null;confirm=null;plansFrom='';fromOrders=false;orders.open();previous=O.total(v.orders);
   oldReady=M.ready(v)&&!M.blocker(s);openAt=-1;flash=-1;
   if(to==='mine'&&v.plan)pick=shortage(v.plan);
   go(to);
 }
 function source(plan){
   if(!plan)return '';
   if(plan.type==='lab'){project=plan.target;sub=0}
   return go(plan.type,-1,null,'',plan.target);
 }
 function shortage(job){
   const i=M.remaining(v,job).findIndex(n=>n>0);
   if(i>=0)return i;
   return Math.max(0,job.cost.findIndex(Boolean));
 }
 function done(ok,success,snd='bell'){
   sample='';
   if(!ok){notice(game.millError||'暂时无法完成。',true);return 'no'}
   if(success)notice(success);
   return snd;
 }
 function update(){
   const key=(page==='mine'||page==='roster')?[v.seconds,v.lv.join(),v.crew.join(),v.paused.join(),v.stock.join(),v.keep.join(),v.boost,M.bought(v),v.plan?.name].join('|'):null;
   if(key&&key!==sample){sample=key;predict=M.forecast(v)}
   const ready=M.ready(v)&&!M.blocker(s);
   if(ready&&!oldReady)notice('材料到齐！'+v.plan.name+' 可以开工了');
   oldReady=ready;
   if(previous!==O.total(v.orders)){
     previous=O.total(v.orders);
     if(page==='mine'&&v.orders.receipts[0]?.auto&&time>until+10){
       const a=v.orders.receipts[0];notice(O.clients[a.id].name+' 自动交货  +'+fmt(a.cash)+' 园币');
     }
   }
 }
 function header(){
   box(0,0,800,450,'#221d33');
   for(let i=0;i<800;i+=8)box(i,0,4,450,'#251f38');
   pane(5,4,790,49,'#402e48','#a26764',6);
   panel(10,9,780,37,'#33243f',3);
   icon('factory',13,10,34);txt('工业园',51,28,17,gold,62);
   const account=hit('lab:2',116,11,116,34,'经营账本   ·   园币 '+fmt(v.cash)+'   ·   主厂金币 ×'+decimal(game.parkBonus));
   inset(116,11,116,34,account?'#553a48':deep,account?gold:edge);
   goods(9,120,14,26);right(fmt(v.cash),224,28,15,gold,76);
   tabs.slice(0,6).forEach((name,i)=>{
     const x=238+i*71,on=name===page;
     btn('page:'+name,x,11,69,35,(i+1)+' '+heads[i],on?'honey':'purple','',false,'切到'+heads[i]+'   ·   数字 '+(i+1));
     if(on)box(x+15,46,39,2,gold);
     if(name==='orders'&&!on&&[0,1,2].some(j=>O.info(v,j)?.can&&!v.orders.auto[j])){
       panel(x+57,10,9,9,ink,2);panel(x+58,11,7,6,mint,1);box(x+59,12,3,1,white);
     }
     if(v.plan?.type===name&&!on){
       const ok=M.ready(v)&&!M.blocker(s);sparkle(x+60,15,4,ok?mint:gold);
     }
   });
   const sound=modalButton('mute',666,11,34,35,'',s.prefs.sound?'teal':'purple','sound');
   if(!s.prefs.sound)for(let i=0;i<17;i++)box(674+i,34-i,3,2,rose);
   if(sound)tip((s.prefs.sound?'关闭声音':'打开声音')+'   ·   M');
   const back=ui.millFrom==='quest'?'远征':ui.millFrom==='cardRoom'?'快递':ui.millFrom?'分厂':'返回';
   btn('close',704,11,82,35,back+' F5','rose','','','关闭工业园，保留生产安排');
 }
 function footer(){
   pane(9,403,782,40,'#261f36','#65465e');
   const line={mine:'点选车间  ·  方向键换产线  ·  回车升级  ·  空格增压  ·  2 排班',roster:'↑ ↓ 选车间   ← → 调猫工   Q / E 调预留   空格停工或复工',
     forge:'方向键选图纸   Q / E 品阶   − / + 等级    Tab 词条    回车定制',
     press:'方向键选卡    回车印制、强化或烫金    E 携带或卸下    新牌局生效',
     orders:'Tab 切换    方向键选单    回车交货    A 自动    B 数量    R 换单',
     lab:['方向键选项目    回车研究    Tab 翻页    点击材料可去备料','方向键选物资    B 切数量    回车查看明细    确认后才扣除','查看工业园的累计收入和各玩法贡献    Tab 返回研究'][sub],
     help:'左右键翻页    点击条目直达对应页面    H 返回'}[page];
   const has=msg&&time<until;
   icon(has?bad?'lock':'gift':hover?'pin':'book',14,409,25);
   txt(has?msg:hover||line,44,423,12,has?bad?rose:mint:hover?gold:soft,525,'left',!!has);
   btn('pause',578,408,58,30,'暂停 P','purple');
   btn('save',640,408,79,30,ui.storageFailed?'保存失败':ui.savedFlash>0?'已保存':'保存',ui.storageFailed?'rose':ui.savedFlash>0?'teal':'purple','heart');
   btn('help',723,408,62,30,page==='help'?'返回 H':'指南 H',page==='help'?'honey':'teal');
 }
 function outline(x,y,w,h,c){
   for(const i of [0,1])for(const j of [0,1]){
     const dx=x+i*(w-2),dy=y+j*(h-2);
     box(dx-i*9-1,dy-1,13,4,ink);box(dx-1,dy-j*9-1,4,13,ink);
     box(dx-i*9,dy,11,2,c);box(dx,dy-j*9,2,11,c);
   }
 }
 function district(){
   const dx=12,dy=58,moving=animate(),z=moving?time:0,phase=s.line;
   pane(dx-3,dy-3,492,345,deep,'#b98468',5);
   slice('millriver',0,339*phase,486,339,dx,dy);
   clip(dx,dy,486,339,()=>{
     for(let row=0;row<3;row++){
       const y=dy+row*110;
       for(let col=0;col<2;col++){
         const i=col*3+row,x=dx+126+col*160;
         const feed=M.open(v,i+3)&&!v.paused[i+3]&&!v.paused[i];
         for(let b=0;b<7;b++){
           const a=x+((b*8+Math.floor((feed?z:0)*17))%56);
           box(a,y+58,4,2,feed?'#fbcb8d':'#937180');
         }
         if(feed){
           const u=(z*.48+row*.32+col*.41)%1;
           goods(i,x-1+u*40,y+38,20);
           tick(x+50,y+49,4,ink);tick(x+51,y+49,3,ivory);
         }
       }
       for(let j=0;j<13;j++){
         const x=dx+((j*43+row*21+Math.floor(21*z))%485);
         box(x,y+106+j%3,4+j%7,1,phase===1?'#ffcf9a':'#8de8ea');
       }
     }
     for(const [n,i] of cells.entries()){
       const col=n%3,row=Math.floor(n/3),x=dx+3+col*160,y=dy+row*110,cx=x+80;
       const live=M.open(v,i),off=v.paused[i],gap=predict[i].gap,ok=live&&!off&&(gap<0||predict[i].rate>0);
       const available=M.upgradeQuote(v,i),selected=pick===i;
       const hot=hit('select:'+i,x+4,y+2,152,103,live?M.buildings[i]+'   '+M.mode(v,i,gap)+'   ·   '+fmt(v.stock[i])+' / '+fmt(M.capacity(v,i))+'   ·   '+M.crewCap(v)+' 位猫工可调度':M.buildings[i]+'  ·  '+(available.can?'可以开工了':available.reason));
       if(selected||hot)panel(x+9,y+3,142,101,selected?'#ffdd6423':'#fceeb525',5);
       if(selected)glow(cx-39,y+20,78,52,'#ffd375',.38,7);
       const frame=Math.floor(z*5+2*i)%4;
       if(!live){
         alpha(.3,()=>slice('millworks',0,70*i,96,70,cx-48,y+7));
         panel(cx-23,y+20,46,41,'#201830c9',5);
         icon(available.can?'wrench':'lock',cx-16,y+23,32);
         if(available.can&&moving)sparkle(cx+19,y+18,3+Math.sin(z*7),gold);
       }else{
         if(ok&&s.prefs.graphics&&[0,3,6,8].includes(i))for(let j=0;j<3;j++){
           const u=(z*.78+j/3)%1;
           alpha((1-u)*.7,()=>panel(cx+15+j*3+6*Math.sin(u*4),y+18-18*u,5+7*u,4+5*u,'#fff1d6',3));
         }
         slice('millworks',(Number(v.lv[i]>=10)*4+(ok?frame:0))*96,70*i,96,70,cx-48,y+7);
         if(v.crew[i]){
           const walk=Math.floor(5*Math.sin(z*1.26+i)),sz=31;
           cat((i*7+Math.floor(i/3))%18,ok&&Math.floor(z*3+i)%6===2?1:0,true,cx+32+(ok?walk:0),y+48+(ok?Math.round(Math.sin(z*5+i)):0),sz);
           if(v.crew[i]>1){panel(cx+51,y+61,16,12,ink,2);num('×'+v.crew[i],cx+59,y+63,1,gold,'center',null)}
         }
         panel(x+14,y+10,36,15,'#1c1a33ec',3);
         num('L'+v.lv[i],x+32,y+14,1,v.lv[i]>=10?gold:white,'center',null);
         if(off||gap>=0){
           const state=off?'停工':ok?'限产':'缺料';
           panel(cx+24,y+10,38,17,ink,3);mid(state,cx+43,y+18,11,off?dim:rose,35);
         }
         if(v.plan?.cost[i]>0)icon(v.stock[i]>=v.plan.cost[i]?'stamp':'pin',x+8,y+41,22);
       }
       const border=selected?gold:hot?white:live?'#65495d':'#624964';
       panel(x+12,y+76,136,27,border,4);panel(x+13,y+77,134,24,selected?'#553344':'#211932',3);
       goods(i,x+13,y+76,22);
       txt(goodsNames[i],x+39,y+87,12,selected?gold:live?ivory:dim,52);
       right(live?fmt(v.stock[i]):available.price?fmt(available.price)+' 币':'待建',x+140,y+87,12,live?accent[i]:available.can?mint:dim,46);
       if(live){
         const k=Math.min(1,v.stock[i]/M.capacity(v,i));
         box(x+18,y+96,123,3,'#503856');box(x+18,y+96,Math.floor(123*k),3,accent[i]);
         if(M.reserve(v,i))box(x+18+Math.min(122,Math.floor(123*M.reserve(v,i)/M.capacity(v,i))),y+95,1,5,gold);
       }
       if(hot||selected)outline(x+6,y+3,148,101,selected?gold:white);
       if(animate()&&flash===i&&shine>time){
         const u=(shine-time)/.92;
         alpha(Math.min(1,u*3),()=>{for(let j=0;j<8;j++)sparkle(x+20+(j*31)%120,y+12+((j*11)%41)+u*22,2+j%3,j%2?gold:ivory)});
       }
     }
   });
 }
 function ingredients(i,y){
   const own=M.recipes[i],incoming=own.length>0;
   const parts=incoming?own:M.recipes.map((list,k)=>[k,list.find(([id])=>id===i)?.[1]]).filter(([,n])=>n);
   const x=514;
   txt(incoming?'消耗':'送往',x,y+16,12,dim);
   for(let j=0;j<parts.length;j++){
     const [k,n]=parts[j],w=Math.floor(229/parts.length),xx=x+34+j*w;
     const gap=incoming&&v.stock[k]<n+M.reserve(v,k);
     const hint=(incoming?'每件需要 '+n+' '+goodsNames[k]+'，可用 '+fmt(Math.max(0,v.stock[k]-M.reserve(v,k))):'每 '+n+' 份可炼成 1 份'+goodsNames[k])+'   ·   点击查看'+M.buildings[k];
     const h=hit('select:'+k,xx,y,w-3,32,hint);
     pane(xx,y,w-3,32,h?'#53435c':deep,h?white:gap?'#cc7968':edge,3);
     goods(k,xx+4,y+4,23);
     txt(parts.length>2?'×'+n:incoming?goodsNames[k]+' ×'+n:goodsNames[k]+'   '+n+' → 1',xx+31,y+15,12,gap?rose:accent[k],w-38);
   }
 }
 function guideStep(){
   if(!v.crafted)return ['forge','第一件装备',v.stock[3]>=2&&v.stock[4]>=2?'钢和布已经备好，给猫咪定制一件。':'备好 2 份百炼钢和 2 份云织布就能开工。'];
   if(!v.prints.some(Boolean))return ['press','印一张牌','用云织布和彩晶墨印出第一张装配牌。'];
   if(!v.deck.length)return ['press','带入牌局','选择印好的卡，点携带，新牌局生效。'];
   if(!O.total(v.orders))return ['orders','接订单','把多余的物资卖给常客，换取园币。'];
   if(!v.lv[6])return ['build','建发条厂','集齐 180 园币后，开启精密产线。'];
   if(!M.bought(v))return ['lab','研究技术','园区研究能给主厂和冒险带来增益。'];
   if(M.next(v)>=0)return ['build','扩建产线','下一个车间  '+M.buildings[M.next(v)]];
   if(!v.parcels)return ['press','装配送货','带牌完成快递，可收到彩晶墨与园币。'];
   return ['ledger','经营账本','查看产量、营业收入和主厂收益加成。'];
 }
 function planStrip(){
   const job=plan||v.plan;
   pane(505,335,284,63,'#32283f','#89606a',5);
   if(fromOrders){
     goods(pick,514,340,24);txt('订单备料',543,352,12,gold);
     btn('page:orders',652,341,129,27,'回订单   R','teal','parcel');
     txt(goodsNames[pick]+'  库存 '+fmt(v.stock[pick])+'   ·   预留 '+fmt(M.reserve(v,pick)),517,380,12,ivory,257,'left',false);
     return;
   }
   if(!job){
     const [id,name,help]=guideStep();
     goods(11,513,339,23);txt('工头建议',541,352,12,gold);
     btn('next:'+id,664,341,117,25,name+'  →','teal');
     txt(help,517,380,12,ivory,258,'left',false);
     return;
   }
   const on=job===v.plan||job.name===v.plan?.name,stocked=M.ready(v,job),block=stocked&&M.blocker(s,job),ready=stocked&&!block;
   const label=ready?'备齐':on?'预留':'备料';
   txt(label+'   '+job.name,514,351,12,ready?mint:gold,222);
   if(on)btn('cancelPlan',746,340,34,22,'×','rose','',false,'取消配方预留，各仓原有手动预留量不变');
   else btn('discardPlan',746,340,34,22,'×','purple','',false,'收起这份配方');
   const needs=M.remaining(v,job),i=shortage(job),j=needs.findIndex(n=>n>0);
   const desc=block||(ready?'材料已备齐':j<0?'还差 '+fmt(Math.ceil(job.cash-v.cash))+' 币':'还缺 '+goodsNames[i]+' ×'+fmt(needs[i]));
   if(block)txt(block,516,378,12,peach,128);
   else if(ready){icon('stamp',516,366,23);txt(desc,544,378,13,mint,97)}
   else btn('select:'+i,513,365,132,27,desc,'purple','',j<0);
   if(on||stocked)btn('returnPlan',648,365,132,27,'回'+heads[tabs.indexOf(job.type)]+'  →',ready?'green':'teal');
   else btn('track',648,365,132,27,v.plan?'更换预留配方':'一键预留配方','honey');
 }
 function inspector(){
   const i=pick,q=M.upgradeQuote(v,i,prices[qty]),live=M.open(v,i),f=predict[i],state=M.mode(v,i,f.gap),cap=M.capacity(v,i);
   const level=v.lv[i],color=accent[i];
   pane(505,57,284,222,'#302640','#976b6d',6);
   panel(510,62,274,39,'#43324e',4);
   goods(i,513,64,33);
   txt(M.buildings[i],551,82,15,color,89);
   txt(live?'Lv.'+level:'待建',643,82,12,ivory,43);
   btn('stop:'+i,694,66,85,30,live?v.paused[i]?'复工 S':'停工 S':state,live?v.paused[i]?'green':'purple':'well','',!live,live?v.paused[i]?'恢复生产，使用本来的猫工配置':'暂停这座车间，已经生产的物资都会保留':'建设完成后自动投产');
   if(live){
     txt('库存  '+fmt(v.stock[i])+' / '+fmt(cap),516,115,13,ivory,174);
     right('预留 '+fmt(M.reserve(v,i)),778,115,12,gold,88);
     bar(514,126,266,11,v.stock[i]/cap,['honey','teal','blue'][i%3]);
     if(M.reserve(v,i))box(516+Math.floor(261*M.reserve(v,i)/cap),126,2,10,white);
     const blocked=state.startsWith('缺');
     txt('产能 '+decimal(M.speed(v,i))+'/秒',516,149,12,soft,119);
     right(blocked?state+' · '+decimal(f.rate)+'/秒':state==='满仓转售'?'满仓 · 余货转售':v.paused[i]?'车间已停工':'预计产出 '+decimal(f.rate)+'/秒',778,149,12,blocked?rose:mint,140);
     hit('page:roster',514,102,264,56,'未来 10 秒按当前配置预计净存 '+signed(f.net)+'/秒，未计订单   ·   点此排班');
   }else{
     txt('建成后产出   '+goodsNames[i],517,118,13,color,251);
     txt('初始每分钟 '+decimal(M.base[i]*60)+' 件   ·   增加 1 位猫工',517,144,12,soft,258);
   }
   ingredients(i,161);
   if(live){
     const j=v.crew[i];txt('猫工 '+j,516,213,12,soft);
     btn('staff:'+i+':-1',563,199,31,27,'−','purple','',!j,'调出一位猫工');
     btn('staff:'+i+':1',596,199,31,27,'+','teal','',j>=6||!M.free(v),staffHint(i));
     for(let k=0;k<3;k++)btn('qty:'+k,636+k*49,199,46,27,['×1','×10','最大'][k],qty===k?'honey':'purple');
   }else mid(q.can?'园币已备齐，可直接建造':q.reason,647,212,12,q.can?mint:peach,256);
   const title=level===100?'车间满级':q.price?(live?'升级 '+(q.n?'+'+q.n:''):'建造')+'    '+fmt(q.price)+' 园币':q.reason;
   btn('upgrade:'+i,514,232,190,37,title,q.can?'green':'purple',level===100?'cup':'wrench',!q.can,q.reason||'回车升级。每逢 10 级效率再提升 18%，10 级换新外观');
   btn('page:roster',708,232,72,37,'排班 2','teal');
   steamPanel();planStrip();
 }
 function steamPanel(){
   const active=v.boost>0;
   pane(505,282,284,50,active?'#583441':'#25233a',active?'#ee944d':edge);
   goods(10,512,290,30);
   txt((active?'产速 ×2  '+v.boost+'s':'蒸汽  '+intSteam()+'/100'),548,299,12,active?gold:aqua,97);
   bar(547,310,96,11,active?v.boost/15:v.steam/100,active?'honey':'teal');
   hit('lab:2',511,286,135,39,'主厂、战斗、出牌和补给都能提供蒸汽   ·   查看经营账本');
   btn('steam',649,290,65,34,active?'增压中':'增压 25','honey','',active||v.steam<25,'空格   ·   消耗 25 点蒸汽，全部产线提速一倍，持续 15 秒');
   btn('auto',717,290,63,34,v.auto?'自动开':'自动关',v.auto?'teal':'purple','','','存够 25 点蒸汽时自动增压，关闭游戏后仍可使用剩余蒸汽');
 }
 const intSteam=()=>Math.floor(v.steam);
 function paint(t){
   if(!ui.millPaused)time=t;
   if(openAt<0)openAt=time;
   if(lastTime>time)until=0;lastTime=time;hover='';
   update();header();
   if(page==='mine'){district();inspector()}
   if(page==='roster')roster();
   if(page==='forge'||page==='press')shop.paint(page,time);
   if(page==='orders')orders.paint(time);
   if(page==='lab')lab();
   if(page==='help')help();
   footer();
   if(confirm)popup();
 }
 function staffHint(i){
   return v.crew[i]>=6?'本站已有 6 位猫工，人数已满':!M.free(v)?'没有空闲猫工，可在排班页从其他车间调出一位':'每位猫工使该车间的产能增加 35%';
 }
 function roster(){
   pane(12,58,520,340,'#2d243e','#7a5876');
   panel(17,63,510,29,'#51334a',3);icon('heart',20,65,24);
   txt('猫工排班',48,78,15,gold);
   right('空闲 '+M.free(v)+' / '+M.crewCap(v)+' 位    ·    每位产能 +35%',519,78,12,ivory,320);
   for(const [x,name] of [[71,'车间'],[175,'猫工'],[262,'件 / 秒'],[349,'预留件数'],[444,'库存'],[495,'操作']])mid(name,x,105,11,dim);
   for(let i=0;i<9;i++){
     const y=117+30.5*i,k=v.crew[i],live=M.open(v,i),select=pick===i,stay=M.reserve(v,i);
     const hot=hit('worker:'+i,18,y,508,29,live?'选择 '+M.buildings[i]+'   ·   回车回到对应车间':'点击右侧建造按钮查看建厂条件');
     panel(18,y,508,29,select?'#5a3a4b':hot?'#443452':i%2?cool:deep,2);
     if(select)box(18,y+3,3,23,gold);
     goods(i,23,y+2,24);txt(goodsNames[i],50,y+14,12,live?accent[i]:dim,61);
     if(!live){
       icon('lock',137,y+3,20);txt(M.next(v)===i?'解锁新产线，额外招募一位猫工':'先建设'+M.buildings[M.next(v)],165,y+14,12,dim,252);
       btn('select:'+i,440,y+1,81,27,'去建造','purple');
       continue;
     }
     const colors=focusPreset>=0?mint:ivory;
     btn('staff:'+i+':-1',128,y+1,27,27,'−','purple','',!k,'调出一位'+M.buildings[i]+'的猫工');
     mid(k+' / 6',175,y+14,12,colors);
     btn('staff:'+i+':1',196,y+1,27,27,'+','teal','',!M.free(v)||k>=6,staffHint(i));
     mid(decimal(M.speed(v,i)),262,y+14,12,v.paused[i]?dim:mint,63);
     const manual=M.manualReserve(v,i),byPlan=manual<stay;
     btn('keep:'+i+':-1',295,y+1,27,27,'−','purple','',manual===0,'降低手动预留。配方预留有单独的开关');
     mid(fmt(stay),351,y+14,12,byPlan?gold:ivory,51);
     if(byPlan)box(334,y+23,34,2,gold);
     btn('keep:'+i+':1',381,y+1,27,27,'+','purple','',v.keep[i]===M.amounts.length-1||manual>=Math.floor(.8*M.capacity(v,i)),'加大手动预留，下游和自动交货会保留此数量');
     mid(fmt(v.stock[i]),439,y+14,11,soft,50);
     const off=v.paused[i],gap=predict[i].gap;
     btn('stop:'+i,469,y+1,53,27,off?'复工':'停工',off?'green':gap>=0?'rose':'purple','',false,off?'恢复生产':(gap>=0?'未来 10 秒缺少'+goodsNames[gap]+'。':'')+'停工保留猫工和库存');
   }
   pane(538,58,250,164,'#2b293f','#705579');
   icon('auto',546,65,24);txt('快速调度',574,78,14,gold);
   right('按现有猫工分配',778,78,11,dim);
   const match=M.plans.map((_,k)=>M.distribution(v,k).every((x,i)=>x===v.crew[i]));
   const choose=match[focusPreset]?focusPreset:match.indexOf(true);
   for(let k=0;k<M.plans.length;k++){
     const x=547+k%2*118,y=96+Math.floor(k/2)*34;
     const target=M.distribution(v,k);
     const order=target.map((n,i)=>[i,n]).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
     const planText=order.map(([i,n])=>goodsNames[i]+n).join('   ');
     btn('preset:'+k,x,y,114,32,M.plans[k][0],k===choose?'honey':'purple',['auto','wrench','post','gear'][k],!order.length,planText||'没有可用的车间');
   }
   const n=M.total(v),r=M.rank(v),threshold=(r+1)*10+6;
   txt('园区等级 '+(r+1),549,177,12,mint);
   right(r===30?'猫工已全部到岗':'再升 '+(threshold-n)+' 级招 1 位',777,177,11,ivory,126);
   bar(549,191,228,16,r===30?1:((n-6)%10)/10,'teal');
   mid('车间总等级  '+n+' / 900',663,198,11,white);
   const i=pick,gap=predict[i].gap,k=M.reserve(v,i),auto=v.plan?.cost[i]||0,active=M.open(v,i);
   pane(538,226,250,172,'#32263d','#96636d');
   panel(544,232,238,43,plum,3);
   cat(i*5%18,animate()&&Math.floor(time*3)%6===0?1:0,true,547,232,40);
   txt(M.buildings[i],591,245,14,accent[i]);
   txt(active?'手动留 '+M.manualReserve(v,i)+'   配方留 '+auto:'建成后自动运转',591,264,11,soft,185);
   if(active){
     const f=predict[i];
     txt('估算 10 秒后库存',550,292,12,dim);right(fmt(f.stock)+' 件',776,292,12,ivory,95);
     txt('下游需求 '+decimal(f.need)+'/秒',550,313,12,dim,119);
     right('净变化 '+signed(f.net)+'/秒',776,313,12,f.net<0?rose:mint,110);
     const warning=v.paused[i]?'已停工，猫工仍在原岗位':gap>=0?'缺 '+goodsNames[gap]+'，优先调整上游':k?'自动交货与下游至少保留 '+k+' 件':'排班预测暂不含自动交单';
     txt(warning,550,335,11,gap>=0?peach:soft,225);
   }else{
     txt('建成后新增 1 位猫工。',551,296,12,ivory);
     txt('停工保留岗位，调度只分配给开工车间。',551,324,12,dim,224);
   }
   btn('select:'+i,547,354,112,34,active?'查看车间':'去建造','teal','factory');
   btn(gap>=0?'select:'+gap:'guide:0',663,354,116,34,gap>=0?'前往上游':'预留说明','purple',gap>=0?'map':'book');
 }
 function lab(){
   pane(12,58,776,41,'#2d233c');
   const names=['研究工坊','资源入资','经营账本'];
   for(let i=0;i<3;i++)btn('lab:'+i,18+123*i,63,119,30,names[i],i===sub?'honey':'purple',['lab','bond','book'][i]);
   txt('研究 '+M.bought(v)+'/80',413,78,12,lavender,111);
   right('工业园提供   主厂金币 ×'+decimal(game.parkBonus),774,78,13,gold,237);
   if(sub===0)projects();
   else if(sub===1)financeDesk();
   else ledger();
 }
 function projects(){
   for(let i=0;i<M.projects.length;i++){
     const x=12+i%2*242,y=104+Math.floor(i/2)*74,[name,pic,description]=M.projects[i],q=M.researchQuote(v,i),lv=v.research[i];
     const hot=hit('project:'+i,x,y,237,70,description);
     const on=project===i;
     pane(x,y,237,70,on?'#513347':hot?'#433357':cool,on?gold:hot?lavender:edge);
     icon(pic,x+8,y+7,28);txt(name,x+43,y+20,14,on?gold:ivory,116);right('Lv.'+lv,x+224,y+20,12,lv===10?mint:dim);
     for(let j=0;j<10;j++)box(x+44+18*j,y+32,16,3,j<lv?mint:'#72546b');
     txt(description,x+10,y+50,11,q.can?mint:soft,217,'left',false);
     if(q.can)sparkle(x+219,y+8,3,gold);
   }
   const i=project,d=M.projects[i],q=M.researchQuote(v,i),lv=v.research[i],k=d[3];
   pane(499,104,289,294,'#302740','#895975');
   panel(505,110,277,64,plum,3);
   icon(d[1],514,115,50);
   txt(d[0],574,131,16,gold);right('等级 '+lv+' / 10',772,132,12,soft);
   txt(d[2],574,156,12,ivory,193);
   const effects=[
     x=>'产速  +'+10*x+'%',x=>'容量  +'+55*x+'%',x=>x?'每 '+(28-2*x)+' 发一颗':'未启用',
     x=>'车速  +'+6*x+'%',x=>'零件  +'+x,x=>'伤害  +'+8*x+'%',x=>'灵晶  '+x+'/分',x=>'主厂  ×'+decimal(1.12**x)
   ][i];
   mid(effects(lv),570,194,12,soft,119);tick(637,194,5,peach);
   mid(lv===10?'已完成':effects(lv+1),711,194,12,mint,121);
   if(lv===10){
     panel(511,215,265,132,deep,4);
     icon('cup',616,221,54);mid('研究全部阶段已完成',643,295,14,gold);
     mid('扩建主厂后继续生效',643,320,12,soft);
     btn('lab:2',512,355,263,34,'经营账本','teal','book');return;
   }
   const hot=hit('need:'+k,511,213,265,50,'点此查看'+M.buildings[k]+'，可为研究预留所需物资。');
   pane(511,213,265,50,hot?'#47304c':deep,hot?gold:edge);
   goods(k,518,220,34);txt(goodsNames[k],560,228,12,accent[k]);
   right(fmt(v.stock[k])+' / '+fmt(q.cost[k]),760,228,12,q.cost[k]<=v.stock[k]?mint:rose,115);
   bar(560,241,204,12,v.stock[k]/q.cost[k],'teal');
   goods(9,517,268,29);txt('园币',550,283,12,ivory);right(fmt(v.cash)+' / '+fmt(q.cash),766,283,13,v.cash>=q.cash?gold:rose,161);
   const note=i===6&&!s.quest.cleared?'远征过第一关后开始自动产出':i===2?'金星珠同时具备金珠和星珠的特性':'手动研究会使用预留的物资';
   mid(note,643,311,11,dim,251);
   mid(q.can?'材料齐全，升级后永久生效':q.reason,643,334,12,q.can?mint:peach,253);
   btn('need:'+k,510,354,109,35,'查看产线','purple','map');
   btn('learn:'+i,623,354,153,35,'研究  Enter','green','lab',!q.can,q.reason);
 }
 function financeDesk(){
   for(const [i,d] of M.deposits.entries()){
     const x=12+i%2*241,y=104+Math.floor(i/2)*83,q=M.exchangeQuote(s,i,prices[trade]);
     const hot=hit('money:'+i,x,y,236,79,'选择'+d[0]+'。只有在确认窗口点「确认入资」才扣除物资。');
     pane(x,y,236,79,i===finance?'#58374d':hot?plum:cool,i===finance?gold:edge);
     icon(d[1],x+8,y+10,35);
     txt(d[0],x+49,y+21,14,ivory);
     right('持有 '+fmt(q.held),x+222,y+21,12,soft,114);
     panel(x+47,y+38,178,28,deep,3);
     txt(fmt(q.need)+' '+d[0],x+55,y+52,12,q.need>q.held?rose:ivory,77);
     tick(x+133,y+52,4,peach);goods(9,x+142,y+40,24);
     right('+'+fmt(q.cash),x+218,y+52,12,gold,56);
   }
   txt('数量',21,375,12,dim);
   prices.forEach((n,k)=>btn('trade:'+k,65+k*84,358,80,34,'×'+n,trade===k?'honey':'purple'));
   right('B  切换投入数量',480,375,12,soft);
   pane(499,104,289,294,'#2f263f','#926274');
   const d=M.deposits[finance],n=prices[trade],q=M.exchangeQuote(s,finance,n);
   panel(506,111,275,76,plum,4);
   cat([1,8,3,15,2,11][finance],animate()&&Math.floor(time*3)%7===1?1:0,true,511,114,68);
   txt('投资商谈',588,134,16,gold);
   txt('自愿投入，可直接靠生产赚园币。',588,165,12,ivory,180);
   txt('本次投入',517,210,12,dim);right(fmt(q.need)+' '+d[0],770,210,14,peach,172);
   txt('预计到账',517,239,12,dim);right(fmt(q.cash)+' 园币',770,239,14,mint,172);
   txt('交易后余量',517,268,12,dim);right(q.can?fmt(q.held-q.need)+' '+d[0]:q.reason,770,268,12,q.can?ivory:rose,170);
   box(516,287,250,1,edge);
   mid('入资会消耗其他玩法中已攒下的物资。',643,308,12,soft,261);
   mid('每次单独确认，园区不会自动扣除。',643,330,12,soft);
   btn('invest:'+finance,511,350,264,38,'查看入资明细','honey','book',!q.can,q.reason);
 }
 function ledger(){
   pane(12,104,376,294,cool);
   pane(395,104,393,294,cool);
   txt('累计经营',26,125,15,gold);right('生产 '+Math.floor(v.seconds/3600)+' 时 '+Math.floor(v.seconds%3600/60)+' 分',376,125,12,soft);
   const lines=[['bond','园币总收入',fmt(v.earned)],['parcel','已生产 / 溢出转售',fmt(v.made.reduce(add,0))+' / '+fmt(v.spill)],
     ['ticket','交付订单 / 常客好感',fmt(O.total(v.orders))+' / '+O.hearts(v.orders)+' 心'],
     ['wrench','定制 / 不同图纸',fmt(v.crafted)+' 件 / '+v.blueprints.filter(Boolean).length+' 种'],
     ['post','装配送达 / 返还彩晶墨',fmt(v.parcels)+' 单 / '+fmt(v.ink)+' 瓶'],
     ['gold','主厂已发射金星珠',fmt(v.shines)+' 发']];
   lines.forEach(([ic,name,val],i)=>{
     const y=144+i*34;
     panel(20,y,360,31,i%2?'#332941':deep,3);icon(ic,24,y+3,24);
     txt(name,55,y+16,12,soft,148);right(val,370,y+16,13,ivory,157);
   });
   txt('基础园币每秒 +'+decimal(M.salary(v)),26,372,12,mint);
   right('升级车间可提高',374,372,11,dim);
   txt('主厂金币倍率',409,125,15,gold);right('×'+decimal(game.parkBonus),774,125,16,mint);
   const bonus=[['园区升级、印卡及图纸',M.boost(v)],['黄金总装研究',1.12**v.research[7]],['常客好感',O.bonus(v.orders)]];
   bonus.forEach(([title,val],i)=>{
     const y=145+32*i;
     panel(403,y,377,29,i%2?'#332941':deep,3);
     txt(title,415,y+14,12,ivory);
     right('×'+decimal(val),770,y+14,13,mint);
   });
   txt('蒸汽来源',409,260,14,aqua);
   right('累计增压 '+fmt(v.bursts)+' 次',774,260,12,soft);
   const names=['弹珠入袋','远征击杀','快递出牌','列车到站','巨像击破'];
   const all=Math.max(1,...v.source);
   v.source.forEach((n,i)=>{
     const y=282+i*21;
     txt(names[i],409,y,12,soft);bar(476,y-5,204,11,n/all,['honey','rose','purple','teal','blue'][i]);right(decimal(n),773,y,12,aqua,84);
   });
   mid('显示累计供汽量，超过储罐上限的蒸汽无法存入。',590,386,11,dim,371);
 }
 function help(){
   const titles=['怎么开工','跨玩法收益','快捷操作'];
   titles.forEach((name,k)=>btn('guide:'+k,12+146*k,58,141,32,name,how===k?'honey':'purple',['factory','gift','book'][k]));
   right('点下方任意一行，直接前往对应区域。',779,74,12,soft);
   const sections=[
     [
       ['factory','开工','前六座自动生产。园币够了就建造发条工厂、星纹绣坊和星核高塔。','page:mine'],
       ['gear','预留','预留限制下游和自动交货。手动作业可以取用，配方和手动预留取较大值。','page:roster'],
       ['wrench','定制装备','图纸首次制成后，Tab 可选词条。指定词条的稀有 10 级、史诗 18 级附送铭刻。','page:forge'],
       ['post','印制卡牌','印制、强化后，带装配牌送货解锁烫金。印出 4、8 种时各多一个卡槽。','page:press'],
       ['parcel','客户订单','交货赚园币。升心或达到精选里程碑可得回礼，第 1 和第 10 心还有额外礼。','page:orders'],
       ['power','蒸汽加速','按空格花 25 蒸汽，产速翻倍 15 秒。满仓溢出物资折价卖，缺料则等待上游。','page:mine'],
       ['clock','后台生产','主厂和园区同时生产。离线按主厂设置计算，P 暂停后不生产。','lab:2']
     ],[
       ['split','主厂入袋','弹珠入袋产生蒸汽。车间每升 10 级总等级增加一档成长，新增 1 位猫工，最多 30 档。','page:roster'],
       ['crown','猫爪远征','击败怪物可供汽，过关后提高定制品阶与等级上限。研究暖巢后能产星灵材料。','page:forge'],
       ['post','猫爪快递','打出装配牌积攒零件。成功送达后返还彩晶墨和园币，仓库满了会折成园币。','page:press'],
       ['train','星轨补给','列车到站供应 9 点蒸汽。研究护航车厢，送货更快，新牌局也有额外邮票。','lab:0'],
       ['pulse','巨像讨伐','击破巨像供应 12 点蒸汽。精密发条能研究破甲轴承，强化全部讨伐伤害。','lab:0'],
       ['bond','分厂投资','鱼干、厂券、印箔、车票、星铁或碎晶能换园币。只有你确认后才会扣除。','lab:1'],
       ['stamp','长期加成','常客每心让主厂金币增加 0.5%。首次印出一种牌或制造一张新图纸也有加成。','lab:2']
     ],[
       ['map','换页','数字 1 到 6 切换园区页面。H 打开或收起指南。F5 返回进入园区前的地方。','page:mine'],
       ['factory','车间','方向键选车间，B 切升级数量，回车升级或建造，S 停工或复工，A 自动增压。','page:mine'],
       ['heart','排班','上下选车间，左右调猫工，Q / E 调预留，空格停工或复工，回车回到产线。','page:roster'],
       ['wrench','装备','方向键挑选，Q / E 调品阶，加减键调等级，回车定制。成品用左右选猫、E 穿戴。','page:forge'],
       ['cards','印卡','方向键选牌，回车印制，E 携带或卸下。已有牌局不变，下次开局带上所选牌。','page:press'],
       ['ticket','订单','Tab 切页，方向键选择，回车交货，B 切单量，R 换客户，A 切换自动交货。','page:orders'],
       ['lab','研究','Tab 切换研究、入资与账本。方向键选择项目，回车执行。Esc 取消或返回。','lab:0']
     ]
   ];
   sections[how].forEach(([pic,name,txt1,act],i)=>{
     const y=97+i*43;
     const hi=hit(act,12,y,776,40,'前往'+name);
     pane(12,y,776,40,hi?plum:i%2?cool:deep,hi?gold:edge);
     icon(pic,20,y+6,26);txt(name,55,y+20,13,hi?white:gold,86);
     txt(txt1,150,y+20,12,ivory,595,'left',false);tick(767,y+19,4,hi?gold:dim);
   });
 }
 function popup(){
   zone('noop',0,0,800,450,'',false);box(0,0,800,450,'#0e0b22be');
   pane(171,117,458,215,cool,'#d88c64',8);
   panel(178,124,444,41,plum,4);const trade=confirm.kind==='trade';
   icon(trade?'bond':'pin',187,129,30);
   txt(trade?'确认入资':'更换预留配方',227,145,16,gold);
   if(trade){
     const n=confirm.id,d=M.deposits[n],q=M.exchangeQuote(s,n,confirm.n);
     mid('消耗 '+fmt(q.need)+' '+d[0]+'，换取 '+fmt(q.cash)+' 园币',400,187,16,ivory,409);
     mid(d[0]+'余额   '+fmt(q.held)+'  →  '+fmt(Math.max(0,q.held-q.need)),400,219,13,soft,399);
     mid(q.can?'仅执行本次交易，不能撤回。':q.reason,400,249,12,rose);
   }else{
     mid('原配方   '+v.plan.name,400,188,14,dim,395);
     mid('新配方   '+plan.name,400,218,15,mint,396);
     mid('仓库材料保留，只有自动预留规则会变化。',400,248,12,soft);
   }
   btn('cancel',196,272,170,42,'取消  Esc','purple');
   btn('accept',378,272,224,42,trade?'确认入资  Enter':'确认更换  Enter','honey','',trade&&!M.exchangeQuote(s,confirm.id,confirm.n).can);
 }
 function operate(i){
   const start=!v.lv[i],lastRank=M.rank(v),lastLv=v.lv[i];
   if(!M.upgrade(game,i,prices[qty]))return done(false);
   flash=i;shine=time+.92;
   const name=M.buildings[i];
   const promotion=M.rank(v)>lastRank?'    新猫工入职！':Math.floor(lastLv/10)<Math.floor(v.lv[i]/10)?'    产速额外 +18%':'';
   return done(true,(start?name+' 开工！  猫工 +1':name+'  升至 Lv.'+v.lv[i])+promotion,start?'clear':'reward');
 }
 function changeStaff(k,d){
   pick=k;
   return done(M.assign(game,k,d),M.buildings[k]+' 已分配 '+v.crew[k]+' 位猫工','click');
 }
 function changeStock(k,d){
   pick=k;
   if(!M.open(v,k)){notice('先建好车间，再设置预留数量。',true);return 'no'}
   const before=M.manualReserve(v,k);
   do{
     const index=v.keep[k];
     M.adjust(game,k,'reserve',d);
     if(v.keep[k]===index)break;
   }while(M.manualReserve(v,k)===before);
   const n=M.manualReserve(v,k);
   if(n===before){notice(d>0?'预留最多为仓库容量的 80%':'手动预留已经是 0',true);return 'no'}
   return done(true,goodsNames[k]+'  手动预留 '+n+' 件'+(n<M.reserve(v,k)?'，配方优先预留 '+M.reserve(v,k)+' 件':'')+'   ·   仅限制下游和自动交货','click');
 }
 function accept(){
   const task=confirm;
   if(!task)return '';
   confirm=null;
   if(task.kind==='trade'){
     const q=M.exchangeQuote(s,task.id,task.n);
     if(!q.can||q.cash!==task.cash||q.need!==task.need){notice(q.reason||'金额变化，请重新查看',true);return 'no'}
     return done(M.exchange(game,task.id,task.n),'投入 '+fmt(q.need)+' '+M.deposits[task.id][0]+'，园币 +'+fmt(q.cash),'reward');
   }
   if(task.kind==='track')return setPlan();
   return '';
 }
 function setPlan(){
   if(!plan)return '';
   const ok=M.track(game,plan.type,plan.target);
   plan=null;oldReady=M.ready(v)&&!M.blocker(s);
   return done(ok,'已为这份配方预留材料，订单和下游会优先避让。');
 }
 function invest(k){
   const n=prices[trade],q=M.exchangeQuote(s,k,n);
   if(!q.can){notice(q.reason,true);return 'no'}
   finance=k;confirm={kind:'trade',id:k,n,...q};return 'click';
 }
 function learn(k){
   project=k;
   return done(M.research(game,k),M.projects[k][0]+' 已升至 Lv.'+v.research[k],'reward');
 }
 function action(id){
   if(confirm){
     if(id==='mill:cancel'){confirm=null;return 'click'}
     if(id==='mill:accept')return accept();
     return '';
   }
   if(page==='orders'&&orders.pending)return id.startsWith('mo:')?orders.action(id):'';
   if(page==='forge'&&shop.confirming&&!id.startsWith('ms:'))return shop.action('ms:cancel');
   if(id.startsWith('ms:')&&(page==='forge'||page==='press'))return shop.action(id);
   if(id.startsWith('mo:')&&page==='orders')return orders.action(id);
   const [,act,a,b]=id.split(':'),i=+a;
   switch(act){
    case 'page':return go(a);
    case 'help':return page==='help'?go(plansFrom||'mine'):go('help');
    case 'save':return 'save';
    case 'close':return 'close';
    case 'pause':return 'pause';
    case 'select':return go('mine',i);
    case 'qty':qty=i;return 'click';
    case 'upgrade':return operate(i);
    case 'stop':{
      pick=i;
      const ok=M.adjust(game,i,'pause');
      return done(ok,M.buildings[i]+(v.paused[i]?' 已停工，原猫工保留':' 恢复生产'),'click');
    }
    case 'staff':focusPreset=-1;return changeStaff(i,+b);
    case 'keep':return changeStock(i,+b);
    case 'worker':pick=i;return 'click';
    case 'preset':focusPreset=i;return done(M.arrange(game,i),'按「'+M.plans[i][0]+'」重新安排猫工');
    case 'steam':return done(M.steam(game),'蒸汽增压！所有产线提速一倍，持续 15 秒。','reward');
    case 'auto':v.auto=!v.auto;return done(true,'自动增压已'+(v.auto?'开启':'关闭'),'click');
    case 'next':
      if(a==='build')return go('mine',M.next(v));
      if(a==='ledger')return go('lab',2);
      return go(a);
    case 'discardPlan':plan=null;return 'click';
    case 'returnPlan':{const prev=plan||v.plan;plan=null;return source(prev)}
    case 'cancelPlan':plan=null;return done(M.track(game,null),'已取消配方预留。手动预留数量不变。','click');
    case 'track':if(!plan)return '';if(!v.plan)return setPlan();confirm={kind:'track'};return 'click';
    case 'lab':return go('lab',i);
    case 'project':project=i;return 'click';
    case 'learn':return learn(i);
    case 'need':{
      const q=M.researchQuote(v,project);
      return go('mine',i,q.cost,M.projects[project][0],project);
    }
    case 'trade':trade=i;return 'click';
    case 'money':finance=i;return 'click';
    case 'invest':return invest(i);
    case 'guide':how=i;return page==='help'?'click':go('help');
    case 'journey':return a==='quest'?'nextQuest':'nextCards';
   }
   return '';
 }
 function key(code){
   const yes=['Enter','NumpadEnter'].includes(code),escape=code==='Escape',back=escape||code==='Backspace';
   if(confirm){
     if(back)return action('mill:cancel');
     return yes?accept():'';
   }
   if(page==='orders'&&orders.pending)return orders.key(code);
   if(page==='forge'&&shop.confirming)return shop.key(code);
   if(code==='KeyH')return action('mill:help');
   if(/^(Digit|Numpad)[1-6]$/.test(code))return go(tabs[+code.slice(-1)-1]);
   if(page==='forge'||page==='press')return shop.key(code);
   if(page==='orders')return orders.key(code);
   if(back){
     if(page==='help')return go(plansFrom||'mine');
     if(page==='mine'&&fromOrders)return go('orders');
     if(page==='mine'&&plan){const prev=plan;plan=null;return source(prev)}
     if(page==='lab'&&sub)return go('lab',0);
     return 'close';
   }
   const step=code==='ArrowLeft'?-1:code==='ArrowRight'?1:0;
   const row=code==='ArrowUp'?-1:code==='ArrowDown'?1:0;
   const delta=step||row;
   if(page==='mine'){
     if(delta)return go('mine',Math.floor(pick/3+step+3)%3*3+spin(pick%3,row,3));
     if(yes)return operate(pick);
     if(code==='Space')return action('mill:steam');
     if(code==='KeyA')return action('mill:auto');
     if(code==='Tab')return go('roster');
     if(code==='KeyB')return action('mill:qty:'+spin(qty,1,3));
     if(code==='KeyR'&&fromOrders)return go('orders');
     if(code==='KeyR'&&(plan||v.plan))return action('mill:returnPlan');
     if(code==='KeyS')return action('mill:stop:'+pick);
   }else if(page==='roster'){
     if(row){pick=spin(pick,row,9);return 'click'}
     if(step)return changeStaff(pick,step);
     if(code==='KeyQ'||code==='KeyE')return changeStock(pick,code==='KeyQ'?-1:1);
     if(code==='Space')return action('mill:stop:'+pick);
     if(yes||code==='Tab')return go('mine',pick);
   }else if(page==='help'){
     if(delta||code==='Tab'){how=spin(how,delta||1,3);return 'click'}
     if(yes)return go('mine');
   }else if(page==='lab'){
     if(code==='Tab')return go('lab',spin(sub,1,3));
     if(sub===0){
       if(delta){project=spin(project,step+2*row,M.projects.length);return 'click'}
       if(yes)return learn(project);
     }
     if(sub===1){
       if(delta){finance=spin(finance,step+2*row,M.deposits.length);return 'click'}
       if(code==='KeyB'){trade=spin(trade,1,3);return 'click'}
       if(yes)return invest(finance);
     }
   }
   return '';
 }
 function scroll(direction){
   if(confirm||page==='orders'&&orders.pending||page==='forge'&&shop.confirming)return;
   if(page==='mine'||page==='roster'){
     const pos=page==='mine'?pick%3*3+Math.floor(pick/3):pick;
     const next=spin(pos,direction,9);
     pick=page==='mine'?next%3*3+Math.floor(next/3):next;
     return;
   }
   if(page==='lab'&&!sub){project=spin(project,direction,M.projects.length);return}
   if(page==='forge')shop.key(direction>0?'ArrowDown':'ArrowUp');
   else if(page==='orders')orders.key(direction>0?'ArrowDown':'ArrowUp');
   else key(direction>0?'ArrowRight':'ArrowLeft');
 }
 return {open,paint,action,key,go,notice,scroll,get confirming(){return !!confirm||page==='orders'&&orders.pending||page==='forge'&&shop.confirming}};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryMillView;
