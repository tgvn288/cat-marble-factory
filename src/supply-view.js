const FactorySupplyView=(()=>{
'use strict';
const S=FactorySupply,{short}=FactoryGame;
const {gold,mint,dim,white,ink,ivory,aqua,lavender,muted,red,orange}=FactoryPixels.colors;
const tabs=['发车台','选线路','改造库','回执簿','指南'];
const shades=[gold,mint,lavender],gauges=['honey','teal','purple'],mode=['手动','往返','环游','集章'];
const dark='#251c36',cool='#20233e',plum='#442c47',edge='#765370';
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow}){
 const {box,label,panel,bar,num,icon,cat,slice,inset,alpha,clip,sparkle}=p;
 const s=game.s,v=s.supply;
 let tab=0,k=0,clock=0,toast='',until=0,celebrate=0;
 const note=(text,seconds=2.4)=>{toast=text;until=clock+seconds};
 const open=()=>{S.collect(s);k=v.route;toast='';tab=0;v.known=true};
 function enter(i){tab=i;toast='';until=0;if(i===1)k=v.route}
 function arrive(d){
   const a=v.history[0];celebrate=clock+1.2;
   note(S.routes[a.k][0]+' 到站！ '+(d.seals?'新站章  ·  ':'')+line(a.box,a),3.3);
 }
 function line(prize,a){
   return Object.keys(prize).filter(i=>Math.floor(prize[i])>0).map(i=>{
     const n=short(Math.floor(prize[i]));
     if(i==='pay')return n+' 秒金币';
     if(i==='gem'&&a)return FactoryQuest.gems[a.color].name+' Lv.'+(a.rank+1)+' ×'+n;
     return S.names[i]+' +'+n;
   }).join('   ');
 }
 function action(id){
   const [,cmd,arg]=id.split(':'),j=+arg;
   if(cmd==='tab')enter(j);
   else if(cmd==='pick')k=j;
   else if(cmd==='next'){
     if(!S.routes[j]||j>=S.unlocked(v))return 'no';
     v.route=k=j;v.pinned=true;tab=0;
     if(v.trip){note('下一趟开往 '+S.routes[j][0]+'。当前货物继续按原计划送达。');return 'bell'}
     if(S.start(v)){note('驶向 '+S.routes[j][0]+'，可以关掉窗口继续玩。');return 'express'}
     note('已选好去处，再攒几箱货就能出发。');return 'bell';
   }else if(cmd==='drive'){
     if(v.trip){
       if(!S.whistle(game))return 'no';
       if(v.cd>0&&celebrate<=clock)note('汽笛响了，前进 '+S.whistleTime(v)+' 秒路程！',1.5);
       return 'bell';
     }
     if(!S.start(v)){note('货物还没装够，玩任意模式都能攒箱子。');return 'no'}
     note(S.total(v)?'列车开动了，回到工厂也会自动收货。':'首趟特快只需 7 秒。按空格鸣笛，立刻到站。');
     return 'express';
   }else if(cmd==='mode'){
     v.auto=(v.auto+1)%4;v.pinned=false;
     note(['送达后停车，等你安排下一趟。','有货就自动往返选中的站点。','按顺序前往所有已解锁的站点。','优先前往离下一枚站章最近且货箱够用的站点。'][v.auto]);
     return 'bell';
   }else if(cmd==='loads'){
     v.extra=(v.extra+1)%4;
     note(v.extra?'下趟起最多装 '+(1+v.extra)+' 车。每加 1 车，行程延长 20%，物资和车票多拿一份。':'下趟恢复单车运输，当前货物保持不变。');
     return 'bell';
   }else if(cmd==='buy'){
     if(!S.buy(game,j))return 'no';
     note(S.upgrades[j][0]+'  改造至 Lv.'+v.up[j]);return 'reward';
   }
   return 'click';
 }
 function key(code){
   if(code==='Space')return action('supply:drive');
   if(code==='Tab')return action('supply:tab:'+((tab+1)%tabs.length));
   if(code==='KeyB')return action('supply:loads');
   if(code==='KeyR')return action('supply:mode');
   if(/^((Digit)|(Numpad))[1-5]$/.test(code))return action('supply:tab:'+(Number(code.slice(-1))-1));
   if(tab===1&&(code==='ArrowUp'||code==='ArrowDown')){k=(k+(code==='ArrowUp'?8:4))%12;return 'click'}
   if(code==='ArrowLeft'||code==='ArrowRight'){
     const move=code==='ArrowLeft'?-1:1;
     if(tab===1)k=(k+move+S.routes.length)%S.routes.length;
     else enter((tab+move+tabs.length)%tabs.length);
     return 'click';
   }
   if(code==='Enter'||code==='NumpadEnter')return action(tab===1?'supply:next:'+k:'supply:drive');
 }
 function sky(x,y,i,mini=false){
   const a=v.trip,run=a&&a.k===i,t=s.prefs.motion?clock:0,width=mini?368:736,h=mini?60:120;
   slice('freightlands',0,i*60,368,60,x,y,width,h);
   const n=mini?1:2;
   const progress=run?1-a.left/a.duration:0;
   if(!mini||run){
     clip(x,y,width,h,()=>{
       const extra=(run?a.loads:S.loadsFor(i,S.plan(v,i)))-1;
       const px=x+n*Math.round(!run?87+16*extra:8+extra*31+(180-31*extra)*progress);
       const anim=run?Math.floor(t*10)%4:0;
       const py=y+6*n+Number(anim===2);
       for(let j=1;j<=extra;j++)slice('freight',0,44*anim,31,44,px-31*j*n,py,31*n,44*n);
       slice('freight',0,44*anim,160,44,px,py,160*n,44*n);
       if(t&&run){
         for(let j=0;j<5;j++){
           const w=(j/5+t*.72)%1;
           alpha(.86-.78*w,()=>panel(px+n*(138-39*w),y+n*(10-14*w),n*(5+7*w),n*(4+4*w),white,3));
         }
         for(let j=0;j<8;j++){
           const d=(j/8+clock*.96)%1;
           box(px+n*(2-31*extra-24*d),y+(33+j%4*4)*n,3+8*d,n,d>.6?gold:white);
         }
       }
       if(t&&celebrate>clock){
         for(let j=0;j<32;j++){
           const phase=(clock*1.24+j/32)%1;
           sparkle(x+((j*47)%width),y+8+phase*h,2+(j%2),shades[j%3]);
         }
       }
     });
   }
   stroke(x,y,width,h,'#22182f',1);
 }
 function scene(x,y,w){
   const a=v.trip,i=a?.k??v.route,r=S.routes[i],match=S.matches(i,a?.used||S.plan(v,i));
   sky(x,y,i);
   panel(x+7,y+7,196,27,'#241a39e8',4);
   icon('train',x+12,y+9,22);
   label(r[0],x+40,y+21,14,gold,'left',ink,true);
   label(a?'行驶中':S.plan(v)?'待发车':'装箱中',x+192,y+21,12,a?mint:ivory,'right',ink,true);
   panel(x+w-177,y+7,169,27,'#241a39e8',4);
   label('第 '+short(S.total(v)+1)+' 趟',x+w-165,y+21,12,ivory);
   label(match?'满载加成':'混装运输',x+w-18,y+21,12,match?mint:dim,'right',ink,true);
   if(toast&&clock<until){
     panel(x+7,y+86,w-14,27,'#19162bee',3);icon('gift',x+15,y+88,22);
     label(toast,x+45,y+100,13,gold,'left',ink,true,w-66);
   }
   for(let j=0;j<3;j++){
     const xx=x+j*247,yy=y+125;
     inset(xx,yy,242,42,dark,edge);
     icon(S.icons[j],xx+7,yy+6,29);
     label(S.goods[j],xx+41,yy+13,13,shades[j],'left',ink,true);
     label(v.stock[j]+' / '+S.capacity(v),xx+102,yy+13,12,white);
     label(['接珠','击敌','出牌'][j]+' ×'+S.units[j],xx+232,yy+13,11,dim,'right',null,false,82);
     bar(xx+39,yy+25,194,11,v.stock[j]===S.capacity(v)?1:v.meter[j],gauges[j]);
   }
   const yy=y+173;
   inset(x,yy,444,150,cool,edge);inset(x+450,yy,286,150,plum,edge);
   label(a?'本次送货':'发车计划',x+13,yy+19,14,gold,'left',ink,true);
   const stock=a?.used||S.plan(v,i),loads=S.loadsFor(i,stock);
   const extra=S.maxExtra(v,i);
   if(extra||v.extra){
     const status='加挂 '+(loads-1)+' / '+extra+' 车';
     panel(x+7,y+39,138,21,'#201832dc',3);
     label(status,x+76,y+50,12,loads>1?mint:dim,'center',ink,true);
   }
   modalButton('supply:loads',x+269,y+6,192,29,'B  装载上限 ×'+(v.extra+1),v.extra?'teal':'purple','parcel',false,'各站送达 20、50、100 趟可加挂。加挂自动按库存减少，不会多扣。');
   label(stock?stock.map((n,j)=>n?S.goods[j]+' ×'+n:'').filter(Boolean).join('   '):'需要任意 '+r[2]+' 箱',x+103,yy+19,12,white,'left',null,true,223);
   label(a?Math.ceil(a.left/S.speed(v,s))+' 秒后到站':S.total(v)?Math.ceil(S.length(v,i,loads)/S.speed(v,s))+' 秒':'首趟 7 秒',x+430,yy+19,12,mint,'right',ink,true);
   bar(x+12,yy+35,420,14,a?1-a.left/a.duration:0,'honey');
   label(line(S.quote(v,i,stock,s.quest.cleared)),x+13,yy+64,12,ivory,'left',ink,true,417);
   label('偏好 '+(r[3]===-1?'不同种的货物':S.goods[r[3]])+'   ·   '+(match?'物资 +25%   车票 +'+(2*loads):'满足偏好可多领 25% 物资和 '+(2*loads)+' 张车票'),x+13,yy+86,12,match?mint:dim,'left',null,false,417);
   const ready=a?v.cd<=0:!!stock;
   modalButton('supply:drive',x+10,yy+104,196,37,a?v.cd>0?'鸣笛冷却 '+Math.ceil(v.cd)+' 秒':'空格  鸣笛 +'+S.whistleTime(v)+' 秒':stock?'空格  立即发车':'等候装箱',a?'honey':'green',a?'bell':'train',!ready);
   modalButton('supply:mode',x+211,yy+104,102,37,'R  '+mode[v.auto],v.auto?'teal':'purple','auto');
   modalButton('supply:tab:1',x+318,yy+104,115,37,'更换线路','purple','map');
   const xx=x+463;
   label(v.auto===3?'预计':'下一趟',xx,yy+19,13,ivory,'left',ink,true);
   const next=v.pinned?v.route:v.auto===3&&S.total(v)?S.dispatch(v):v.auto===2&&a&&v.route===i?(i+1)%S.routes.filter(r=>r[1]<=S.total(v)+1).length:v.route;
   label(S.routes[next][0],xx+62,yy+19,13,mint,'left',ink,true);
   label('已开 '+S.unlocked(v)+' / 12 站',xx+260,yy+19,11,dim,'right');
   const st=S.seals(v),n=S.unlocked(v),f=S.total(v);
   bar(xx,yy+35,260,11,n===12?1:f/S.routes[n][1],'teal');
   label(n===12?'全线通车  ·  站章 '+st+'/60  ·  R 切换集章':'再送 '+(S.routes[n][1]-f)+' 趟，开通「'+S.routes[n][0]+'」',xx,yy+61,12,ivory,'left',ink,false,260);
   icon('stamp',xx,yy+73,24);
   label(st+' 枚站章   ·   全厂金币 +'+4*st+'%',xx+28,yy+86,12,gold,'left',ink,true);
   modalButton('supply:tab:2',xx,yy+104,126,37,'列车改造','honey','wrench');
   modalButton('supply:tab:3',xx+131,yy+104,128,37,'查看回执','purple','book');
 }
 function map(x,y,w){
   const n=S.unlocked(v);
   S.routes.forEach(([title,req,,id],i)=>{
     const xx=x+i%4*185,yy=y+Math.floor(i/4)*60,hot=zone('supply:pick:'+i,xx,yy,181,56);
     inset(xx,yy,181,56,i===k?'#6a3c48':hot?'#543a56':i>=n?'#30283e':cool,i===k?gold:hot?mint:edge);
     icon(i>=n?'lock':v.route===i?'train':id===-1?'rainbow':S.icons[id],xx+6,yy+10,32);
     label(title,xx+45,yy+17,13,i===k?gold:i>=n?muted:ivory,'left',ink,true);
     label(i>=n?'送达 '+req+' 趟开通':(id===-1?'拼箱':S.goods[id])+'  ·  '+v.sent[i]+' 趟',xx+45,yy+38,11,i>=n?muted:dim,'left',null,false,125);
     for(let j=0;j<5;j++)sparkle(xx+119+j*13,yy+16,4,j<S.level(v.sent[i])?j<3?gold:mint:'#734d61');
   });
   const r=S.routes[k],yy=y+183,xx=x+378,used=S.plan(v,k);
   inset(x,yy,w,140,dark,edge);
   sky(x+5,yy+5,k,true);
   cat(r[8],Math.floor(clock*1.4)%2,true,x+10,yy+67,59);
   label(v.sent[k]?'来自 '+r[0]+' 的明信片':'送达首趟，收到站长的明信片',x+76,yy+87,12,gold,'left',ink,true);
   label(v.sent[k]?r[7]:'送达 1、6、20、50 和 100 趟各获一枚章。',x+76,yy+110,12,ivory,'left',null,false,290);
   label(r[0],xx+7,yy+21,15,gold,'left',ink,true);
   const loads=S.loadsFor(k,used),lv=S.level(v.sent[k]),next=S.marks[lv];
   label((r[3]===-1?'拼箱':S.goods[r[3]])+' ×'+r[2]+'   ·   '+loads+' 车   ·   '+Math.ceil(S.length(v,k,loads)/S.speed(v,s))+' 秒',x+w-16,yy+21,12,ivory,'right',ink,true,228);
   label(line(S.quote(v,k,used,s.quest.cleared,true)),xx+7,yy+47,12,mint,'left',ink,true,333);
   label(k>=n?'还差 '+(r[1]-S.total(v))+' 趟开通。':!used?'库存不足，选好后可继续装箱。':(next?'再送 '+(next-v.sent[k])+' 趟得章':'五章齐全')+'   ·   可加挂 '+S.maxExtra(v,k)+' 车    B 调上限 ×'+(1+v.extra),xx+7,yy+73,12,dim,'left',null,false,333);
   modalButton('supply:next:'+k,xx+6,yy+93,203,37,k>=n?'尚未开通':v.trip?'设为下趟目的地':used?'确认并发车':'设为目的地','green','train',k>=n);
   modalButton('supply:tab:0',xx+214,yy+93,127,37,'回发车台','purple');
 }
 function workshop(x,y,w){
   S.upgrades.forEach(([title,pic,desc,cap],i)=>{
     const xx=x+i%2*371,yy=y+Math.floor(i/2)*82,c=S.cost(v,i);
     inset(xx,yy,365,77,i%4===0||i%4===3?cool:dark,edge);
     icon(pic,xx+8,yy+13,36);
     label(title,xx+50,yy+19,14,ivory,'left',ink,true);
     label('Lv.'+v.up[i]+' / '+cap,xx+215,yy+19,12,v.up[i]===cap?gold:mint,'right',ink,true);
     label(desc,xx+50,yy+42,12,dim,'left',null,false,195);
     bar(xx+10,yy+58,345,11,v.up[i]/cap,'teal');
     const can=c>0&&v.ticket>=c;
     modalButton('supply:buy:'+i,xx+247,yy+11,107,39,c?short(c)+' 票':'已满级','honey',c?'ticket':'cup',!can);
   });
 }
 function records(x,y,w){
   inset(x,y,w,70,plum,edge);
   const cols=[['train','累计送达',S.total(v)+' 趟'],['stamp','站章',S.seals(v)+' / 60'],['ticket','累计车票',short(v.earned)+' 张'],['coin','全厂金币','+'+4*S.seals(v)+'%']];
   cols.forEach(([iconName,caption,val],i)=>{
     const xx=x+8+i*183;icon(iconName,xx+7,y+14,39);
     label(caption,xx+57,y+21,12,dim);label(val,xx+57,y+46,16,i%2?mint:gold,'left',ink,true);
   });
   label('最近 6 份回执   ·   到站即入账',x+4,y+90,13,ivory,'left',ink,true);
   label('「选线路」中可翻阅已开通车站的明信片',x+w-3,y+90,12,dim,'right');
   if(!v.history.length){
     cat(3,Math.floor(clock)%2,true,x+324,y+118,87);
     label('发出第一趟车，站长会把回执送到这里。',400,y+227,14,ivory,'center',ink,true);
     modalButton('supply:tab:0',x+288,y+254,160,38,'前往发车台','green','train');
   }
   v.history.forEach((a,i)=>{
     const yy=y+108+i*36;
     panel(x,yy,w,33,i%2?dark:cool,3);icon(a.seal?'stamp':a.match?'gift':'train',x+6,yy+3,27);
     label('#'+short(a.id),x+41,yy+17,11,dim,'left',null,false,56);
     label(S.routes[a.k][0],x+103,yy+17,13,a.seal?gold:ivory,'left',ink,true);
     label(a.seal?'新站章':a.loads>1?a.loads+' 车':a.match?'满载':'混装',x+177,yy+17,11,a.seal?gold:a.match?mint:dim);
     label(line(a.box,a),x+229,yy+17,12,ivory,'left',null,false,497);
   });
 }
 function guide(x,y,w){
   const rows=[
    ['parcel','攒箱子','每接住 1,200 颗珠、击倒 10 只怪或打出 7 张牌，就能攒 1 个对应的货箱。'],
    ['clock','自动装箱','每种货箱还会每 '+Math.ceil(1/S.pace(v))+' 秒自动攒 1 箱。每种最多存 '+S.capacity(v)+' 箱，满仓会暂停装箱。'],
    ['train','首趟特快','选好站点，按空格发车。之后按空格鸣笛加速，每 32 秒可用一次。货款自动到账。'],
    ['gift','装车规则','优先装偏好货物，不够就混装。全部符合偏好时每车多得 25% 物资和 2 张车票，小数累积到下趟。'],
    ['auto','自动驾驶','按 R 切换。往返固定站点，环游逐站前进，集章优先送快要得章的站点。离线同样生效。'],
    ['stamp','收集站章','每站送达 1、6、20、50、100 趟各获一枚章。每枚全厂金币 +4%，另奖 4～20 张票。'],
    ['crown','跨区补给','鱼饼、星铁、宝石等直接放入远征背包，印箔在快递工坊使用。金币按到站时的挂机秒产折算。'],
    ['parcel','加挂车厢','20、50、100 趟各开一节，B 调上限。每节消耗一份货，多得一份收益，耗时增加 20%，仍算一趟。']
   ];
   rows.forEach(([pic,name,txt],i)=>{
     const yy=y+41*i;
     panel(x,yy,w,37,i%2?dark:cool,3);icon(pic,x+6,yy+5,28);
     label(name,x+45,yy+19,13,gold,'left',ink,true);label(txt,x+133,yy+19,12,ivory,'left',null,false,w-145);
   });
 }
 function paint(t){
   clock=t;
   const [x,y,w]=windowFrame('星轨补给站','train',766,430);
   tabs.forEach((name,i)=>modalButton('supply:tab:'+i,x+128+85*i,y-40,81,28,name,tab===i?'honey':'purple'));
   icon('ticket',x+566,y-38,24);
   label(short(v.ticket)+' 车票',x+695,y-25,14,gold,'right',ink,true,98);
   [scene,map,workshop,records,guide][tab](x,y,w);
   const yy=y+330;
   panel(x,yy,w,34,'#211932',3);
   const a=v.trip;
   if(tab&&toast&&clock<until){
     icon('gift',x+4,yy+4,25);label(toast,x+36,yy+17,12,gold,'left',ink,true,w-48);
   }else{
     const status=tab===0?v.history.length?'上次到站  '+S.routes[v.history[0].k][0]+'    '+line(v.history[0].box,v.history[0]):'箱子单独积攒，不消耗已有的物资。先发一趟车试试吧。':a?'正开往 '+S.routes[a.k][0]+'   ·   还有 '+Math.ceil(a.left/S.speed(v,s))+' 秒   ·   '+mode[v.auto]+'模式':'货箱 '+v.stock.join(' / ')+'   ·   '+mode[v.auto]+'模式';
     label(status,x+10,yy+17,12,ivory,'left',null,false,tab===1?460:521);
     label(tab===1?'← → 预览   回车选择   F3 返回':'1–5 切换页面    F3 返回',x+w-10,yy+17,12,dim,'right');
   }
 }
 return {paint,action,key,arrive,open};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactorySupplyView;
