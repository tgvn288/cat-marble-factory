// Star companions travel above the rear formation. Position, sparkles and
// the short cast sequences are visual only. All growth uses companion data.
const FactoryQuestCompanionsView=(()=>{
'use strict';
function create(ctx){
 const {Q,game,p,ui,state,mark,listen,text,mid,right,lines,pane,button,tab,meter,picture,
   frame,badge,lamp,miniTag,idle,overlay,setPage,ask,exec,message,short,pct,active,hue,phase,
   jumpTo,heroPlace,foePlace,paintTime,battleTime}=ctx;
 const {images,box,panel,slice,art,alpha,clip,sparkle,tick}=p;
 const {ink,white,ivory,gold,dim,peach,mint,aqua,lavender,bad,lilac,silver,night,purple,hot}=ctx.colors;
 const P=Q.companions,v=game.s.quest;
 const modes=['育成','进化图谱','同行指南'],qty=[1,10,Infinity];
 const shades=['#72e6ff','#ff9ad5'],currency=['星露','灵晶'];
 const here={k:0,tab:0,qty:0,preview:0,from:'',last:-3,event:'',old:0,arrival:-3};
 const fx={start:-3,k:-1,form:0,name:'',aim:'',targets:[]};
 let arrival=-1;
 const enabled=()=>!!P&&!!v.spirits;
 const motions=()=>game.s.prefs.motion;
 const rich=()=>game.s.prefs.graphics;
 const open=k=>P.open(v,k);
 const current=()=>v.spirits.id;
 const num=n=>n<1e5?String(Math.floor(n)):short(n,2);
 const frac=n=>Number(n.toFixed(2));
 const label=n=>frac(n)+'%';
 const kform=(k,form)=>k*3+form;
 const color=k=>hue(P.all[k].fam);
 function drawIcon(i,x,y,size=24){
   if(images.qspiriticon)slice('qspiriticon',32*i,0,32,32,x,y,size,size);
   else badge(['gem','diamond','bowl','rainbow','heart','starbit'][i],x,y,size);
 }
 function avatar(k,form,x,y,size){
   if(!images.qspiritface)return badge('starbit',x,y,size);
   const n=kform(k,form);
   slice('qspiritface',n%6*48,Math.floor(n/6)*48,48,48,x,y,size,size);
 }
 function body(k,form,x,y,size,pose){
   if(!images.qspirit)return avatar(k,form,x,y,size);
   slice('qspirit',pose*48,kform(k,form)*48,48,48,x,y,size,size);
 }
 function aura(k,cx,cy,size){
   if(!images.qspiritaura)return;
   slice('qspiritaura',k%3*96,Math.floor(k/3)*96,96,96,cx-size/2,cy-size/2,size,size);
 }
 function impact(k,x,y,size,progress){
   if(progress<0||progress>=1||!motions())return;
   const j=Math.min(5,Math.floor(progress*6));
   if(images.qspiritfx)slice('qspiritfx',j*96,k*96,96,96,x-size/2,y-size/2,size,size);
   else sparkle(x,y,5,color(k));
 }
 function flares(cx,cy,rx,ry,col,time,n=8){
   if(!motions())return;
   const particles=rich()?n:Math.ceil(n/2);
   for(let j=0;j<particles;j++){
     const angle=j*6.283/particles+time*(.53+.1*(j%3)),r=.83+.2*Math.cos(j*3+time*1.7);
     const x=cx+Math.cos(angle)*rx*r,y=cy+Math.sin(angle)*ry*r;
     const size=Math.round(1.5+Math.sin(time*3.3+j*2.8));
     if(size>0)sparkle(x,y,size,j%3?col:white);
   }
 }
 function portrait(k,form,x,y,w,h,large=false){
   const t=paintTime(),z=motions()?t:0,col=color(k);
   const xx=x+w/2,yy=y+h/2+(large?3:0)+Math.round(Math.sin(z*3.2+k)*3);
   const size=large?114:84;
   const changed=here.k===k&&t-here.last<.95,arrival=here.k===k&&t-here.arrival<.35;
   const age=t-here.last;
   picture(x,y,w,h,col);
   clip(x+3,y+3,w-6,h-7,()=>{
     const ww=Math.max(w,Math.ceil(h*400/144));
     art('qland'+k,x+(w-ww)/2,y,ww,h);
     box(x+2,y+2,w-4,h-4,'#22172559');
     panel(xx-size*.35,y+h-25,size*.7,12,'#23163472',5);
     const span=large?153:110;
     aura(k,xx,yy,span);
     flares(xx,yy,span*.48,span*.39,col,z,large?15:9);
     let pose=idle(k),real=form;
     if(changed&&motions()){
       if(age<.23&&here.event==='rank')real=here.old;
       pose=age<.23?4:age<.61?5:pose;
     }else if(arrival&&motions())pose=4;
     body(k,real,xx-size/2,yy-size/2,size,pose);
     if(changed&&motions()){
       const a=age/.95;
       alpha(Math.max(0,.8-a),()=>impact(k,xx,yy,span+14,age/.7));
       for(let m=0;m<13;m++){
         const x0=xx+Math.cos(m*2.4)*a*99,y0=yy-20*a+Math.sin(m*2.4)*a*65;
         sparkle(x0,y0,1+Math.round((1-a)*2),m%3?hot:col);
       }
       if(age<.48&&age>.2)box(x,y,w,h,'#fff5c921');
     }
   });
 }
 function inventoryIcon(key,x,y,size){
   if(key!=='dew'&&key!=='shards')return false;
   drawIcon(key==='dew'?0:1,x,y,size);
   return true;
 }
 function rate(n){return n>0&&n<.01?'<0.01':String(frac(n))}
 function inspect(k){
   if(!P.all[k])return;
   here.k=k;here.preview=P.info(v,k).form;here.arrival=paintTime();
   here.last=-3;
 }
 function enter(k){
   here.from=state.overlay==='spirits'?here.from:state.overlay;
   here.tab=0;
   inspect(P.all[k]?k:arrival>=0?arrival:Math.max(0,current()));
   arrival=-1;overlay('spirits');
 }
 function leave(){
   if(state.overlay!=='spirits')return false;
   overlay(here.from||'');
   return true;
 }
 function currencyCell(i,x,y,w){
   const n=i?v.spirits.shards:v.spirits.dew;
   pane(x,y,w,29,night,'#84596f');
   drawIcon(i,x+2,y+1,25);
   text(currency[i],x+30,y+14,12,shades[i],32);
   right(num(n),x+w-6,y+14,12,ivory,w-65);
   listen(x,y,w,29,currency[i]+'   '+Math.floor(n)+'   ·   '+(i?'升阶所需':'提升等级所需'));
 }

 function list(x,y){
   const s=v.spirits,a=P.collection(v),r=P.rate(v);
   P.all.forEach((d,k)=>{
     const xx=x+k%3*94,yy=y+Math.floor(k/3)*64,can=open(k),chosen=here.k===k;
     const info=P.info(v,k),on=s.id===k;
     const col=color(k);
     const hint=can?info.name+'  ·  '+info.passive+'。'+d.trait+'。':d.name+'  ·  通过 '+Q.label(d.unlock-1)+' 解锁。';
     const hi=mark('spSelect:'+k,xx,yy,91,61,hint);
     const ready=can&&(info.level<info.cap?P.quote(v,k).n>0:P.ready(v,k));
     pane(xx,yy,91,61,chosen?'#584053':hi?'#453758':can?'#2f2947':night,chosen?gold:on?mint:hi?ivory:'#735470');
     alpha(can||chosen||hi?1:.58,()=>avatar(k,info.form,xx+4,yy+1,40));
     if(on)drawIcon(4,xx+1,yy+1,18);
     if(!can)badge('lock',xx+54,yy+7,22);
     else{
       text('Lv.'+info.level,xx+45,yy+14,11,ivory,43);
       text(info.rank+' 阶',xx+45,yy+31,11,col,39);
     }
     if(ready)lamp(xx+78,yy+2,mint);
     mid(info.name,xx+45,yy+47,12,chosen?gold:can?ivory:silver,83);
     if(chosen)box(xx+8,yy+55,75,2,gold);
   });
   pane(x,y+256,279,56,night,'#795774');
   text('全队攻防生命',x+9,y+271,12,ivory,86);
   const power=current()>=0?P.info(v,current()).power:0;
   right('+'+label(a.buff+power),x+266,y+271,13,mint,137);
   text('每分',x+9,y+296,11,silver,39);
   drawIcon(0,x+45,y+283,23);text('+'+rate(r.dew),x+70,y+295,12,aqua,77);
   drawIcon(1,x+154,y+283,23);text('+'+rate(r.shards),x+181,y+295,12,shades[1],85);
   listen(x,y+256,279,56,'收藏 +'+label(a.buff)+'，随行 +'+label(power)+'。星露和灵晶自动入账，离线也有收益。');
 }
 function formName(i){return ['初遇','成长','觉醒'][i]}
 function getInfo(k){
   const c=P.all[k],info=P.info(v,k),f=info.form,joined=open(k),on=current()===k;
   const a=v.run?.spirit,cd=on&&a?.id===k&&active(v.run)?a.period:info.period;
   return {c,info,f,joined,on,cd,col:color(k)};
 }
 function unlocked(x,y,w,d){
   const {c,info,col}=d;
   pane(x,y,w,151,night,'#76506f');
   badge('lock',x+12,y+10,32);
   text('在'+Q.maps[c.id].name+'相遇',x+52,y+26,15,ivory,w-212);
   right('通过 '+Q.label(c.unlock-1)+' 解锁',x+w-12,y+26,12,peach,164);
   lines(c.story,x+14,y+57,w-29,17,silver,12,2);
   meter(x+14,y+88,w-28,13,v.cleared,c.unlock,'honey');
   text('远征进度  '+v.cleared+' / '+c.unlock,x+16,y+124,12,col,w-200);
   button('spLocate',x+w-171,y+107,157,35,'前往地图','teal','map');
 }
 function upgradeRow(which,x,y,w,title,value,amount,afford,txt,enabled,hint){
   const sym=which?'spRank':'spFeed',col=shades[which];
   pane(x,y,w,46,night,'#665078');
   text(title,x+9,y+13,12,col,144);
   text(value,x+9,y+31,12,silver,w-226);
   if(amount>0){
     drawIcon(which,x+w-205,y+8,29);
     text(num(amount),x+w-173,y+22,13,afford?ivory:bad,78);
   }
   button(sym,x+w-120,y+5,114,36,txt,which?'honey':'green','',enabled,hint,12);
   listen(x,y,w-120,46,hint);
 }
 function training(x,y,w){
   const k=here.k,d=getInfo(k),{info,c,f,joined,on,col,cd}=d;
   const a=v.run?.spirit,s=v.spirits,slot=s.list[k];
   const xx=x+177,pw=w-177;
   portrait(k,f,x,y,172,157,true);
   panel(x+6,y+129,160,21,'#17142de7',3);
   mid(info.name+'   ·   '+formName(f),x+86,y+139,13,ivory,154);
   miniTag(x+6,y+6,48,Q.families[c.fam],col);
   if(on)miniTag(x+114,y+6,52,'同行中',mint);
   listen(x,y,172,157,c.story);
   pane(xx,y,pw,157,'#28223c','#7c5975');
   text(c.skill,xx+11,y+18,16,col,pw-111);
   right(frac(cd)+' 秒一次',xx+pw-10,y+18,12,ivory,100);
   lines(info.active,xx+11,y+43,pw-21,16,ivory,12,2);
   const match=on&&a&&a.id===k&&active(v.run)?a.match||0:0;
   text('同系祝福 '+match+' / 5   ·   冷却 −'+(match*4)+'%',xx+11,y+74,11,match?mint:lilac,pw-22);
   box(xx+10,y+88,pw-20,1,'#74566e');
   text('随行特性',xx+11,y+105,12,gold,77);
   right(info.passive,xx+pw-10,y+105,12,ivory,pw-83);
   text('全队攻防生命',xx+11,y+132,12,silver,100);
   right('+'+label(info.power),xx+pw-11,y+132,13,mint,pw-122);
   listen(xx,y,pw,87,c.desc+'。自动释放，前 5 层同系祝福每层缩短 4% 冷却。');
   listen(xx,y+88,pw,61,c.trait+'。只在随行时生效。'+(joined?'累计施放技能 '+num(slot.casts)+' 次。':''));
   const yy=y+161;
   if(!joined){unlocked(x,yy,w,d);return}
   const quote=P.quote(v,k,qty[here.qty]),price=P.rankCost(v,k);
   const full=info.level>=info.cap,maxed=info.rank>=P.maxRank,ready=P.ready(v,k);
   const feeding=P.info(v,k,quote.n||1),rising=P.info(v,k,0,1);
   const change=rising.form!==f;
   pane(x,yy,w,151,purple,'#755576');
   text('Lv.'+info.level+'/'+info.cap+'   ·   '+info.rank+' 阶',x+11,yy+17,14,ivory,145);
   if(info.nextFormRank)text(info.nextFormRank+' 阶进化',x+181,yy+17,12,peach,96);
   else text('最终形态',x+181,yy+17,12,gold,96);
   ['×1','×10','最大'].forEach((title,j)=>tab('spQty:'+j,x+w-175+j*56,yy+5,53,26,title,here.qty===j,'选择一次培育的等级数。余额不足只提升可负担的等级。'));
   meter(x+10,yy+35,w-20,10,info.level,info.cap,full?'honey':'blue');
   const offer=full?maxed?'已达到最高等级':'升阶后可继续升级':'等级 '+info.level+' → '+feeding.level;
   const after=full?'随行加成 +'+label(info.power):'随行 +'+label(info.power)+' → +'+label(feeding.power);
   const feedHint=full?offer:'花费 '+num(quote.cost)+' 星露。升级后 '+feeding.active+'，'+feeding.passive+'。';
   upgradeRow(0,x+7,yy+49,w-14,offer,after,quote.cost,s.dew>=quote.cost,full?'等级上限':quote.n?'升级  +'+quote.n:'星露不足',quote.n>0,feedHint);
   const nextLevel=info.rankLevel||info.cap;
   const rankTitle=maxed?'星灵已满阶':change?'进化为'+rising.name:'阶位 '+info.rank+' → '+rising.rank;
   const requirement=maxed?'共 '+num(slot.casts)+' 次施放':!full?'升至 '+nextLevel+' 级可升阶':'等级上限 '+info.cap+' → '+rising.cap;
   const rankHint=maxed?'星灵形态已全部开放。':'升阶消耗 '+num(price)+' 灵晶。升阶后 '+rising.active+'，随行加成 +'+label(rising.power)+'。';
   const rankLabel=maxed?'已满阶':!full?'需 Lv.'+nextLevel:!ready?'灵晶不足':change?'升阶进化':'升阶';
   upgradeRow(1,x+7,yy+98,w-14,rankTitle,requirement,price,s.shards>=price,rankLabel,ready,rankHint);
 }
 function album(x,y,w){
   const k=here.k,s=P.info(v,k),d=P.all[k],col=color(k);
   const panelW=Math.floor((w-6)/3);
   const ranks=[0,3,7],rank=ranks[here.preview],known=open(k);
   const preview=rank<=s.rank?s:P.info(v,k,Math.max(0,20*rank-s.level),rank-s.rank);
   for(let j=0;j<3;j++){
     const xx=x+j*(panelW+3),can=known&&s.form>=j,on=j===here.preview;
     const hi=mark('spForm:'+j,xx,y,panelW,146,'查看'+d.forms[j]+'形态。');
     portrait(k,j,xx,y,panelW,110);
     panel(xx+4,y+5,panelW-8,18,'#17142ddd',3);
     mid(j===0?'初遇':ranks[j]+' 阶进化',xx+panelW/2,y+14,11,on?hot:ivory,panelW-14);
     if(can)badge('star',xx+6,y+83,20);
     else badge('lock',xx+6,y+83,20);
     pane(xx,y+111,panelW,35,on?'#553345':hi?'#443959':night,on?gold:'#795468');
     mid(d.forms[j],xx+panelW/2,y+127,13,on?gold:can?ivory:silver,panelW-10);
     if(on)box(xx+8,y+141,panelW-16,2,col);
   }
   pane(x,y+151,w,161,'#241c35','#73516a');
   const index=here.preview;
   text(d.forms[index],x+12,y+169,15,col,167);
   right(!known?'未结识':index<s.form?'已解锁的形态':index===s.form?'当前形态':'升到 '+rank+' 阶后进化',x+w-12,y+169,12,known&&s.form>=index?mint:peach,213);
   lines(d.story,x+13,y+194,w-24,17,ivory,12,2);
   box(x+10,y+231,w-20,1,'#6b486c');
   text(d.skill,x+13,y+250,13,gold,121);
   const note=rank>s.rank?'预览 '+rank+' 阶 Lv.'+preview.level:'目前技能';
   right(note,x+w-12,y+250,11,lilac,w-150);
   text(preview.active,x+13,y+273,12,ivory,w-26);
   text('随行   '+preview.passive+'   ·   攻防生命 +'+label(preview.power),x+13,y+295,12,mint,w-25);
   listen(x,y+237,w,71,d.desc+'。'+d.trait+'。');
 }
 function manual(x,y,w){
   const data=P.collection(v),power=current()>=0?P.info(v,current()).power:0;
   const rows=[
     ['同行',4,'首次通过风车草原第 1 关，麦穗鼠会跟上队伍。其余星灵在各张地图的第 2 关后加入。'],
     ['技能',5,'星灵自动施法，进度跨关保留。同系祝福每层缩短 4% 冷却，最高 20%。伤害按最强攻击计算，治疗和护盾看目标生命。'],
     ['培育',2,'星露升级，达到当前上限用灵晶升阶。每阶提高 20 级上限，第 3 阶和第 7 阶进化。'],
     ['补给',0,'战胜敌人或在营地巡逻都会获得星露和灵晶，精英和首领掉落更多。离线收益直接入账。'],
     ['远游',3,'开启自动培育并让 12 只星灵满级后，每 '+num(P.passage.dew)+' 星露与 '+num(P.passage.shards)+' 灵晶可自动换回星铁、焰晶和星章。']
   ];
   pane(x,y,w,76,night,'#845b79');
   text('收藏 '+data.count+'/12    ·    进化 '+data.forms+'/24',x+12,y+17,13,gold,w-155);
   right('远游 '+num(v.spirits.voyages||0)+' 次',x+w-12,y+17,12,aqua,139);
   text('攻防生命   收藏 +'+label(data.buff)+'   ·   同行 +'+label(power),x+12,y+39,12,ivory,w-24);
   text('每结识 +0.5%，每升一级 +0.01%，每阶 +0.12%，每次进化 +0.45%。',x+12,y+60,11,silver,w-24);
   rows.forEach(([title,ico,desc],j)=>{
     const yy=y+80+j*46;
     if(!(j%2))panel(x,yy,w,45,'#221e37',3);
     drawIcon(ico,x+5,yy+7,29);
     text(title,x+38,yy+23,13,shades[j%2],40);
     lines(desc,x+79,yy+13,w-88,17,ivory,12,2);
   });
 }
 function show(){
   if(!enabled())return;
   const [x,y,w]=frame('星灵伙伴','starbit',778,432);
   const k=here.k,d=P.all[k],s=v.spirits,info=P.info(v,k),can=open(k);
   currencyCell(0,x+143,y-41,144);
   currencyCell(1,x+291,y-41,135);
   const a=P.collection(v);
   right('结识 '+a.count+'/12    ·    进化 '+a.forms+'/24',x+w-53,y-26,13,ivory,w-486);
   list(x,y);
   const xx=x+285,pw=w-285;
   [training,album,manual][here.tab](xx,y,pw);
   button('back',x,y+318,104,43,'返回','purple','',true,'按 Esc 或 I 返回');
   const autoHint='优先培养随行星灵，之后按地图顺序培养，满级后结伴远游。现有及今后获得的星露、灵晶都会自动使用。';
   button('spAuto',x+107,y+318,172,43,'自动培育  '+(s.auto?'开':'关'),s.auto?'green':'purple','auto',a.count>0,a.count?autoHint:'通过第 1 关后解锁');
   const widths=[75,105,102];
   let u=xx;
   modes.forEach((title,j)=>{
     tab('spTab:'+j,u,y+318,widths[j],43,title,j===here.tab);
     u+=widths[j]+3;
   });
   const on=current()===k,ready=!active(v.run);
   const msg=on?'正在同行':!can?'未结识':!ready?'远征后可换':'携带 '+info.name;
   const hint=on?'当前星灵会自动释放技能。方向键选择星灵，Tab 切换页面，数字 1～3 切换升级数量，回车培养，E 携带。':!can?'通过 '+Q.label(d.unlock-1)+' 后可携带。':!ready?'进行中的远征结束后可更换伙伴。':'按 E 携带。替换后仍保留原伙伴的培养进度。';
   button('spEquip',u,y+318,x+w-u,43,msg,'green','starbit',!on&&can&&ready,hint,13);
 }
 function switcher(x,y,w,h){
   if(!enabled())return;
   const k=current(),info=k>=0?P.info(v,k):null;
   const title=w>=120?'星灵伙伴  I':'星灵  I';
   const high=button('spirits',x,y,w,h,'','teal','',true,'星灵伙伴  I    ·    '+(info?info.name+'   '+info.passive:'通过第 1 关可结识第一只星灵。'));
   const size=Math.min(h-1,32);
   if(info)avatar(k,info.form,x+3,y-1,size);
   else drawIcon(5,x+4,y-1,size);
   text(title,x+(w+size)/2,y+h/2-1,12,ink,w-size-5,true,'center',null);
   if(arrival>=0||info&&P.ready(v,k))lamp(x+w-8,y-1,gold);
   if(high)listen(x,y,w,h,'星灵伙伴  I    ·    '+(info?info.name+'   '+info.passive:'通过第 1 关可结识第一只星灵。'));
 }



 function blessing(fam,x,y,w){
   const s=v.run?.spirit;
   if(!s||P.all[s.id].fam!==fam||s.match>=5)return;
   const info=P.info(v,s.id);
   panel(x,y,w,19,'#18152beb',3);
   avatar(s.id,info.form,x,y-2,22);
   mid(w>80?'冷却 −4%':'−4%',x+(w+20)/2,y+9,11,mint,w-22);
   listen(x,y,w,19,info.name+' 属于'+Q.families[fam]+'系。选取后技能冷却共缩短 '+((s.match+1)*4)+'%。');
 }
 function train(act){
   const k=here.k,old=P.info(v,k);
   let ok=false;
   if(act==='spRank')ok=P.rank(game,k);
   else if(act==='spFeed')ok=P.feed(game,k,qty[here.qty]);
   else if(act==='spEquip')ok=P.equip(game,k);
   else if(act==='spAuto')ok=P.automate(game,!v.spirits.auto);
   if(!exec(ok))return;
   const next=P.info(v,k);
   here.preview=next.form;
   if(act!=='spAuto'||next.rank!==old.rank||next.level!==old.level){
     here.last=paintTime();here.old=old.form;
     here.event=act==='spRank'||next.form!==old.form?'rank':'feed';
   }
 }
 function action(act,arg,n){
   if(!enabled())return false;
   if(act==='spirits'){enter(n);return true}
   if(state.overlay!=='spirits')return false;
   switch(act){
     case 'spSelect':inspect(n);break;
     case 'spTab':if(modes[n])here.tab=n;break;
     case 'spForm':if(n>=0&&n<3)here.preview=n;break;
     case 'spQty':if(qty[n])here.qty=n;break;
     case 'spLocate':setPage('atlas');jumpTo(P.all[here.k].unlock-1);break;
     case 'spRank':case 'spFeed':case 'spEquip':train(act);break;
     case 'spAuto':
       if(v.spirits.auto)train(act);
       else ask('开启自动培育','立刻用现有和新获得的星露、灵晶培育随行星灵，满级后按地图顺序培养其他星灵。全部满级后自动结伴远游。随时可以关闭。',()=>train(act),'开启培育','green','starbit');
       break;
     default:return false;
   }
   return true;
 }
 function key(code){
   if(!enabled())return false;
   if(code==='KeyI'&&!state.overlay){enter();return true}
   if(state.overlay!=='spirits')return false;
   const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[code];
   if(code==='KeyI')leave();
   else if(step)inspect((here.k+step+P.all.length)%P.all.length);
   else if(code==='Tab')here.tab=(here.tab+1)%modes.length;
   else if(/^Digit[123]$/.test(code)){
     if(here.tab===0)here.qty=Number(code.slice(-1))-1;
     if(here.tab===1)here.preview=Number(code.slice(-1))-1;
   }else if(code==='KeyE'&&current()!==here.k)train('spEquip');
   else if((code==='Enter'||code==='Space')&&here.tab===0){
     const s=P.info(v,here.k);
     train(s.level>=s.cap?'spRank':'spFeed');
   }
   return true;
 }
 const anchor={x:142,y:110};
 function travel(a){
   if(!enabled())return;
   const u=a?.spirit,k=u?u.id:current();
   if(!P.all[k]||!open(k))return;
   const entry=P.all[k],info=P.info(v,k),col=color(k),t=battleTime();
   const flying=motions(),age=t-fx.start,casting=fx.k===k&&age>=0&&age<.61;
   const lift=casting&&flying?Math.sin(age/.61*Math.PI):0;
   const cx=anchor.x+(flying?Math.round(3*Math.sin(t*2+k)+10*lift):0);
   const cy=anchor.y+(flying?Math.round(3*Math.sin(t*3.4+k)-5*lift):0);
   const pose=casting&&flying?age<.12?4:5:idle(k);
   const charge=u?Math.min(1,Math.max(0,1-u.cd/u.period)):1;
   const note=info.name+'  ·  '+entry.skill+'  '+(u?Math.max(0,u.cd).toFixed(1)+' 秒后施放，已施放 '+u.casts+' 次。':info.passive+'。')+'按 I 培育星灵。';
   const hi=mark('spirits:'+k,anchor.x-27,83,56,64,note);
   if(rich()||hi||casting)aura(k,cx,cy,61);
   flares(cx,cy,26,19,col,t,5);
   body(k,info.form,cx-24,cy-24,48,pose);
   const xx=anchor.x-25;
   panel(xx-1,135,52,9,hi?ivory:ink,2);
   box(xx+1,137,48,5,'#3d2a52');
   const fill=Math.round(charge*48);
   if(fill){box(xx+1,137,fill,5,col);box(xx+1,137,fill,1,white)}
   if(hi||casting)miniTag(183,88,112,casting?fx.name:info.name,col);
   if(arrival>=0||P.ready(v,k))lamp(anchor.x+17,86,gold);
 }
 function effect(d){
   if(!enabled())return;
   if(d.type==='alert'&&P.all[d.spirit])arrival=d.spirit;
   if(d.type!=='spirit'||!P.all[d.id])return;
   fx.k=d.id;fx.start=battleTime();fx.form=d.form;
   fx.name=d.name;fx.aim=d.aim;fx.targets=d.targets.slice();
 }
 function reset(){fx.start=-3;fx.k=-1;fx.targets=[]}
 function paintCast(){
   const age=battleTime()-fx.start;
   if(!motions()||fx.k<0||age<0||age>=.65)return;
   const ally=fx.aim==='team'||fx.aim==='cat',col=color(fx.k);
   const trail=(age-.03)/.21;
   for(const i of fx.targets){
     const pos=ally?heroPlace(i):foePlace(i);
     const x=pos.x,y=pos.y-pos.size*.43;
     const dots=rich()?7:3;
     for(let j=0;j<dots;j++){
       const ratio=trail-j*.055;
       if(ratio<0||ratio>=1)continue;
       const px=anchor.x+(x-anchor.x)*ratio,py=anchor.y+(y-anchor.y)*ratio-Math.sin(ratio*Math.PI)*27;
       if(j===0)sparkle(px,py,4,white);
       else box(px-1,py-1,j<3?4:2,j<3?4:2,col);
     }
     impact(fx.k,x,y,ally?108:Math.min(pos.size,136),(age-.205)/.445);
   }
 }
 return {enabled,show,action,key,back:leave,drawIcon,avatar,inventoryIcon,switcher,travel,effect,reset,paintCast,blessing};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryQuestCompanionsView;
