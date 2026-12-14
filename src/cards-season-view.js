// Optional mail contracts. This view only changes new-run selections using
// the season API. A journey always shows its own immutable signed terms.
const FactoryCardSeasonView=(()=>{
'use strict';
function create({game,p,ui,zone,windowFrame,modalButton,glow,press,C,F,colors}){
 const {slice,box,panel,inset,label,icon,bar,alpha,plate,sparkle}=p;
 const {ink,white,gold,ivory,orange,dim,muted,mint,aqua,red}=colors;
 const B=C.season,v=game.s.cards,z=v.season;
 const night='#1b162f',grape='#4b3251',pale='#dfd5e7',silver='#cedaf0',sun='#ffeb90';
 const medals=['#ffb781','#bfe9ff','#ffe969','#76f5ff'];
 const state={inspect:0,tab:0,feedback:'',warning:false,stamp:0,loaded:undefined,touched:false,showRewards:false};
 let t=0;
 const short=n=>F.short(n,1);
 const snap=()=>B.preview(v,v.run);
 const run=()=>v.run?.contract;
 const frozen=()=>!!v.run;
 const editable=()=>!v.run;
 const medalTitle=n=>n?B.ranks[n-1]+'徽':'未获得';

 const back=()=>ui.seasonParent==='scrapRun'?'返回结算':ui.seasonParent==='mail'?'返回旅程':ui.seasonParent==='hand'?'返回手牌':'返回大厅';
 function stamp(id,x,y,n=24){
   if(!p.images.postcontracticons){icon('stamp',x,y,n);return}
   slice('postcontracticons',id%6*32,Math.floor(id/6)*32,32,32,x,y,n,n);
 }
 function poster(id,x,y,w,h){
   if(!p.images.postcontract){slice('mailroute'+id%3,139,0,252,119,x,y,w,h);return}
   slice('postcontract',id%4*128,Math.floor(id/4)*72,128,72,x,y,w,h);
 }
 function text(str,x,y,max=0,c=ivory,s=12,align='left',b=true){
   label(str,x,y,s,c,align,ink,b,max);
 }
 function right(str,x,y,max,c=ivory,s=12){text(str,x,y,max,c,s,'right')}
 function mid(str,x,y,max,c=ivory,s=12){text(str,x,y,max,c,s,'center')}
 function wrap(str,x,y,w,c=ivory,font=12,limit=2,spacing=16,center=false){
   const chars=Array.from(String(str||''));
   if(!chars.length)return;
   const widths=chars.map(ch=>ch.charCodeAt(0)>255?font:ch===' '?font*.31:font*.61);
   const n=widths.reduce((s,x)=>s+x,0),count=Math.min(limit,Math.ceil(n/w));
   let offset=0,left=n;
   for(let i=0;i<count;i++){
     let end=offset,used=0,max=left/(count-i);
     while(end<chars.length&&(used<max||i===count-1))used+=widths[end++];
     while(end<chars.length&&/[，。；、！？%）]/.test(chars[end]))used+=widths[end++];
     const line=chars.slice(offset,end).join('').trim();
     text(line,x,y+i*spacing+(center?(limit-count)*spacing/2:0),w,c,font,'left',false);
     offset=end;left-=used;
   }
 }
 function pane(x,y,w,h,body=night,border='#7f5a71'){
   panel(x,y,w,h,ink,5);panel(x+1,y+1,w-2,h-3,border,4);
   panel(x+2,y+2,w-4,h-5,body,3);
 }
 function act(k,x,y,w,h,txt,style='purple',sym='',on=true,hint=''){
   return modalButton('season:'+k,x,y,w,h,txt,style,sym,!on,hint);
 }
 function tab(k,x,y,w,h,txt,on,ico=-1,lock=false,tip=''){
   const hi=zone('season:'+k,x,y,w,h,tip);
   pane(x,y,w,h,on?'#613d48':hi?'#49385a':night,on?gold:hi?ivory:'#755770');
   if(on)box(x+6,y+h-5,w-12,2,orange);
   if(ico>=0)stamp(ico,x+4,y+Math.round((h-25)/2),24);
   if(lock)icon('lock',x+w-20,y+6,15);
   mid(txt,x+w/2+(ico>=0?11:0)-(lock?7:0),y+h/2-1,w-8-(ico>=0?22:0)-(lock?14:0),on?sun:lock?dim:ivory,12);
 }
 function tip(str,failure=false){
   state.feedback=str;state.warning=failure;state.stamp=t;
 }
 function result(ok,success=''){
   if(!ok){tip(game.contractError||'当前尚不能签署',true);return false}
   tip(success);return true;
 }
 function title(q){
   return q.ids.length?B.ranks[q.rank]+'级  ·  '+q.ids.length+' 份合约':'普通送货';
 }
 function activeNames(q){
   return q.ids.map(n=>B.contracts[n].name).join('  ·  ');
 }

 function countBonus(x,y,w,iconId,labelText,n,col,help){
   inset(x,y,w,47,'#21192f');
   icon(iconId,x+3,y+10,24);
   text(labelText,x+31,y+13,w-35,dim,11);
   text('+'+short(n),x+31,y+31,w-35,col,13);
   if(help)zone('noop',x,y,w,47,help,false);
 }
 function tile(k,x,y,w,h,q,album){
   const d=B.contracts[k],medal=z.medals[k],selected=q.ids.includes(k);
   const locked=!B.available(v,k,q.rank),on=k===state.inspect;
   const tipTxt=album?d.badge+'  ·  '+medalTitle(medal):d.name+'    ·    '+d.desc[q.rank];
   const hi=zone('season:inspect:'+k,x,y,w,h,tipTxt);
   if(selected&&!album)glow(x,y,w,h,medals[q.rank],.45,3);
   pane(x,y,w,h,on?'#593540':hi?'#523751':night,on?gold:hi?white:album?medal?medals[medal-1]:'#584461':selected?mint:'#776276');
   if(album){
     const bright=medal>0||hi||on;
     alpha(bright?1:.35,()=>stamp(k,x+7,y+2,49));
     if(medal)stamp(12+medal,x+w-39,y+7,31);
     else icon('lock',x+w-32,y+12,21);
     if(v.run?.phase==='win'&&run()?.medals.includes(k)){
       panel(x+5,y+5,22,17,'#922944',2);
       mid('新',x+16,y+13,21,ivory,11);
       if(game.s.prefs.motion)sparkle(x+w-14,y+36,2+Math.round(Math.sin(t*5)),gold);
     }
     mid(d.badge,x+w/2,y+h-13,w-8,medal?medals[medal-1]:on?ivory:dim,11);
   }else{
     alpha(locked?.48:1,()=>poster(k,x+4,y+4,w-8,h-24));
     if(selected){
       panel(x+5,y+5,33,18,'#183b39e0',3);
       mid('已签',x+21,y+14,31,mint,11);
       stamp(17,x+w-31,y+3,27);
     }else if(locked){
       panel(x+w-29,y+4,24,23,'#211630c9',3);
       icon('lock',x+w-27,y+5,20);
     }else if(medal)stamp(12+medal,x+w-27,y+4,23);
     mid(d.name,x+w/2,y+h-13,w-8,on?sun:selected?mint:locked?dim:ivory,12);
   }
   if(on)box(x+7,y+h-5,w-14,2,gold);
 }
 function previewBox(x,y,w,q,album){
   const k=state.inspect,d=B.contracts[k],rank=q.rank,medal=z.medals[k],selected=q.ids.includes(k);
   const unavailable=!B.available(v,k,rank),full=q.ids.length>=3&&!selected;
   pane(x,y,w,222,'#30233d','#815568');
   pane(x+7,y+7,139,84,night,medals[rank]);
   poster(k,x+12,y+12,128,72);
   text(d.name,x+157,y+21,w-166,gold,15);
   wrap(d.story,x+157,y+44,w-167,pale,11,3,15);
   text(d.brief,x+11,y+104,w-155,aqua,13);
   const adding=!album&&!frozen()&&!selected&&!unavailable&&!full;
   const target=adding?B.preview(v,{contract:{ids:[...q.ids,k],rank}}).target:q.target;
   if(!album)right((adding?'签下后':'当前')+' 目标 ×'+target,x+w-12,y+104,143,orange,12);
   if(album){
     for(let i=0;i<B.ranks.length;i++){
       const yy=y+124+i*21;
       stamp(i+13,x+10,yy-10,19);
       text(B.ranks[i],x+36,yy,26,medals[i],12);
       text(d.desc[i],x+59,yy,w-92,i<medal?mint:silver,11);
       if(i<medal)icon('star',x+w-26,yy-9,18);
     }
     mid(d.badge+'   ·   '+medalTitle(medal),x+w/2,y+208,w-18,medal?medals[medal-1]:dim,12);
     return;
   }
   panel(x+8,y+118,w-16,43,night,3);
   stamp(13+rank,x+12,y+121,33);
   wrap(d.desc[rank],x+51,y+131,w-69,medals[rank],12,2,16,true);
   if(frozen()){
     text(selected?'本局已签订':'未在本局启用',x+12,y+178,w-128,selected?mint:dim,13);
     right(medalTitle(medal),x+w-11,y+178,111,medal?medals[medal-1]:dim,11);
     text(d.tip,x+12,y+203,w-24,silver,11);
   }else{
     text(d.tip,x+11,y+174,w-23,pale,11);
     const note=selected?'撤下此合约':unavailable?'先取得本约'+B.ranks[rank-1]+'徽':full?'最多签三份':'签下此合约';
     act('toggle:'+k,x+8,y+186,w-16,30,note,selected?'purple':'green',selected?'rebuild':'stamp',selected||!unavailable&&!full);
   }
 }

 function optionsPanel(x,y,w,q){
   const signed=q.ids.length>0,read=frozen();
   if(read){
     pane(x,y,w,38,'#282039','#684865');
     stamp(signed?13+q.rank:12,x+5,y+4,29);
     text(title(q),x+39,y+18,130,medals[q.rank],13);
     right(signed?'本局已签约，点击图卡查看条款':'普通局，结束后可签新约',x+w-8,y+18,w-174,pale,11);
   }else{
     B.ranks.forEach((name,i)=>{
       const allowed=B.canRank(v,i);
       tab('rank:'+i,x+i*67,y,64,38,name+'级',q.rank===i,allowed?13+i:-1,!allowed,allowed?'切换到'+name+'级':'要先取得所选合约的上一档邮徽。');
     });
     act('clear',x+268,y,w-268,38,'恢复普通','purple','',signed||q.rank>0,'清空所选合约，仍保留全部邮徽福利。');
   }
   for(let i=0;i<3;i++){
     const xx=x+Math.floor(w/3)*i,ww=Math.floor(w/3)-3,k=q.ids[i];
     if(k==null){
       pane(xx,y+43,ww,38,night,'#5a4360');
       mid(read?'未签约':'空位 '+(i+1),xx+ww/2,y+61,ww-4,muted,11);
       continue;
     }
     const info=B.contracts[k];
     const hi=zone('season:inspect:'+k,xx,y+43,ww,38,info.desc[q.rank]);
     pane(xx,y+43,ww,38,hi?grape:night,medals[q.rank]);
     stamp(k,xx+3,y+48,26);
     text(info.name,xx+32,y+61,ww-(read?36:55),ivory,11);
     if(!read){
       const del=zone('season:toggle:'+k,xx+ww-23,y+44,22,34,'撤下「'+info.name+'」');
       mid('×',xx+ww-12,y+61,18,del?white:red,16);
     }
   }
   if(read){
     const a=run();
     const paid=[['foil','本局额外印箔',a.foil],['ticket','额外邮票',a.stamps],['cup','通关次数',a.clears]];
     for(let j=0;j<3;j++)countBonus(x+j*119,y+88,115,paid[j][0],paid[j][1],paid[j][2],mint);
   }else{
     countBonus(x,y+87,112,'foil','每单印箔',q.bonus,mint,'成功订单额外奖励。印箔用于永久升级。');
     countBonus(x+116,y+87,112,'ticket','每单邮票',q.extra,ivory,'只在本趟旅程中花费的临时货币。');
     countBonus(x+232,y+87,w-232,'gift','通关印箔',q.total,gold,'每次通过第 12 站额外 +'+q.finish+'，新邮徽另加 '+q.first+'。');
   }
 }
 function albumSummary(x,y,w){
   const b=B.progress(v);
   pane(x,y,w,133,night,'#765367');
   text('收集 '+b.owned+' / 12',x+12,y+17,117,gold,13);
   right('邮徽等级 '+b.points+' / '+b.max,x+w-11,y+17,164,ivory,12);
   bar(x+11,y+32,w-22,11,b.points/b.max,'honey');
   const buffs=[['coin','主厂金币','×'+Number(b.boost.toFixed(3))],['ticket','开局邮票','+'+b.stamps],['foil','每单印箔','+'+b.order]];
   buffs.forEach(([sym,name,n],i)=>{
     const xx=x+9+i*Math.floor((w-18)/3);
     icon(sym,xx,y+49,23);text(name,xx+24,y+61,85,dim,11);
     text(n,xx+24,y+83,80,mint,14);
   });
   mid('通关 '+z.wins+' 趟    ·    最多同时 '+z.best+' 份    ·    额外印箔 '+short(z.earned),x+w/2,y+111,w-16,pale,11);
 }
 function selectionGrid(x,y,q,album){
   B.contracts.forEach((d,k)=>tile(k,x+k%4*94,y+Math.floor(k/4)*77,91,74,q,album));
 }
 function header(t0){
   t=t0;
   if(v.run!==state.loaded){state.loaded=v.run;state.inspect=snap().ids[0]??0;state.tab=0;state.feedback='';state.touched=false}
   if(state.showRewards){
     if(ui.seasonParent==='mail'&&v.run?.phase==='win'&&run().medals.length){
       state.tab=1;state.inspect=run().medals[0];
     }
     state.showRewards=false;
   }
   const q=snap(),album=state.tab===1;
   const [x,y,w]=windowFrame('邮局悬赏','stamp',774,430);
   tab('tab:0',x+139,y-40,117,29,frozen()?'本局合约':'签订合约',!album,17);
   tab('tab:1',x+261,y-40,113,29,'邮徽册',album,12);
   text(frozen()||album?'方向键浏览   H 切换':'空格签约  1–4 切档',x+387,y-25,122,pale,11);
   const progress=B.progress(v);
   right('邮徽 '+progress.owned+' / 12  ·  印箔 '+short(v.foil),x+w-50,y-25,180,gold,12);
   selectionGrid(x,y,q,album);
   previewBox(x+379,y,w-379,q,album);
   if(album)albumSummary(x+380,y+228,w-380);
   else optionsPanel(x+380,y+226,w-380,q);
   const yy=y+231;
   pane(x,yy,373,78,'#271f34','#76556c');
   if(album){
     text('同一枚邮徽只取最高档。铜、银、金、星依次计 1 到 4 级。',x+10,yy+15,350,pale,11);
     text('每级主厂金币 +1%。每 3 级开局多带 2 张邮票。',x+10,yy+38,350,mint,12);
     text('每 12 级，每单多得 1 印箔。普通送货同样享受加成。',x+10,yy+60,350,pale,11);
   }else{
     const line=frozen()?activeNames(q)||'无合约条件。下一趟可自由搭配。':q.ids.length?'目标 ×'+q.target+'   ·   '+activeNames(q):'普通模式   ·   不签合约也能直接出发';
     text(line,x+9,yy+16,354,q.ids.length?mint:ivory,12);
     const help=q.rank===3?'星级特单要达标并验收。各章依次追亮门、换门、送金珠或星珠。':frozen()?'选择图卡查看规则。挑战中的条款固定。':q.ids.length?'同一趟通过 12 站，获得所签合约的邮徽。':'点选上方图卡，查看条款并签约。最多搭配三份。';
     text(help,x+9,yy+39,354,silver,11);
     const note=frozen()?q.ids.length?'目标 ×'+q.target+'   ·   奖励已计入本局总收益。':'通过悬赏得到邮徽，金币加成永久保留。':q.ids.length?'通关 +'+q.finish+' 印箔   ·   '+(q.first?'首次晋档另得 +'+q.first+' 印箔':'已达成此档，可重复领通关奖励。'):'每份合约从铜级开始，依次挑战银、金、星级。';
     text(note,x+9,yy+61,354,dim,11);
   }
   const read=frozen(),pilot=ui.pilot??v.last;
   const enabled=C.unlocked(v,pilot);
   modalButton('close',x,y+315,read||album?373:119,42,back(),'purple','');
   if(!read&&!album)act('start',x+122,y+315,251,42,enabled?(q.ids.length?'签约出发':'普通送货')+'  ·  '+C.pilots[pilot][0]:C.lockNote(v,pilot),'green','post',enabled);
   if(state.feedback&&t-state.stamp<2.3){
     const c=state.warning?red:mint;
     pane(x,yy+24,373,52,'#1f192f',c);
     mid(state.feedback,x+186,yy+50,349,c,12);
   }
 }

 function perform(action,arg){
   const i=Number(arg),q=snap();
   if(action==='tab'){
     state.tab=i;state.feedback='';
   }else if(action==='inspect'){
     if(!B.contracts[i])return;
     if(state.inspect===i&&state.tab===0&&editable()&&state.touched)perform('toggle',i);
     else{state.inspect=i;state.feedback='';state.touched=true}
   }else if(action==='start'){
     if(editable()&&C.unlocked(v,ui.pilot??v.last))return 'start';
     tip('请返回大厅选择已解锁的队伍。',true);
   }else if(action==='clear'&&editable()){
     if(result(B.clear(game),'已恢复普通模式。')&&z.rank!==0)B.selectRank(game,0);
   }else if(action==='toggle'&&editable()){
     if(!B.contracts[i])return;
     const on=q.ids.includes(i);
     state.inspect=i;
     result(B.toggle(game,i),B.contracts[i].name+(on?'  已撤下':'  已签订'));
   }else if(action==='rank'&&editable()){
     result(B.selectRank(game,i),'当前档位  '+B.ranks[i]+'级');
   }
 }
 function action(id){
   const [what,arg]=String(id).replace(/^season:/,'').split(':');
   return perform(what,arg);
 }
 function key(code){
   if(code==='Escape'||code==='Tab')return 'close';
   if(code==='ArrowLeft'||code==='ArrowRight'||code==='ArrowUp'||code==='ArrowDown'){
     const delta=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4})[code];
     state.inspect=(state.inspect+delta+12)%12;state.feedback='';
   }else if((code==='Space'||code==='Enter'||code==='NumpadEnter')&&editable()&&!state.tab){
     return perform('toggle',state.inspect);
   }else if(/^(Digit|Numpad)[1234]$/.test(code)&&editable()&&!state.tab){
     return perform('rank',Number(code.slice(-1))-1);
   }else if(code==='KeyH')perform('tab',1-state.tab);
 }
 // Compact summaries leave the original one-button delivery flow available.
 function overview(x,y,w,t0){
   const q=snap(),signed=q.ids.length>0,active=run(),progress=B.progress(v);
   const hi=zone('cardSeason',x,y,w,69,'查看悬赏规则和永久邮徽福利');
   pane(x,y,w,69,hi?'#4b3554':'#211d34',hi?sun:'#76506a');
   stamp(signed?13+q.rank:12,x+7,y+12,45);
   if(signed){
     text(title(q),x+57,y+18,164,medals[q.rank],14);
     text(activeNames(q),x+57,y+43,305,ivory,12);
     if(active){
       text('额外印箔 +'+short(active.foil),x+331,y+18,152,mint,12);
       text('已送 '+active.orders+' 单',x+331,y+44,145,dim,12);
     }else{
       text('每单额外 +'+q.bonus+' 印箔',x+326,y+18,153,mint,12);
       text('目标 ×'+q.target+'   通关 +'+short(q.total),x+326,y+44,147,gold,12);
     }
   }else{
     text('普通送货',x+56,y+18,92,ivory,14);
     text(active?'邮徽加成始终有效':'接受悬赏，收集永久邮徽',x+137,y+18,180,mint,11);
     text('空格加速  ·  Z X C 追亮门  ·  1～4 出牌  ·  右键换牌  ·  Tab 暂停',x+56,y+44,w-247,pale,12);
     right('邮徽 '+progress.owned+' / 12',x+w-202,y+18,148,gold,12);
   }
   const btn=modalButton('cardSeason',x+w-182,y+9,172,48,active?(signed?'查看本局合约':'邮徽与悬赏'):'邮局悬赏','honey','stamp');
   if((hi||btn||!progress.owned)&&game.s.prefs.motion)sparkle(x+w-18,y+10,Math.round(2+Math.sin(t0*5)),white);
 }
 function seat(x,y,w,h=37){
   const q=snap();
   const n=q.ids.length;
   const title=n?B.ranks[q.rank]+'级合约 ×'+n:'邮局悬赏';
   const hi=zone('cardSeason',x,y,w,h,n?activeNames(q):'查看邮徽册与额外挑战');
   const off=plate(x,y,w,h,n?'honey':'purple',4,press('cardSeason'));
   if(hi)alpha(.18,()=>panel(x+2,y+2,w-4,h-6,white,3));
   stamp(n?13+q.rank:12,x+5,y+(h-24)/2-1+off,24);
   label(title,x+(w+26)/2,y+(h-2)/2+off,12,n?ink:ivory,'center',n?null:ink,true,w-37);
 }
 function running(a,x,y,w){
   const q=a.contract;
   if(!q?.ids.length)return;
   const hint='查看合约  ·  '+q.ids.map(i=>B.contracts[i].name).join('  ·  ');
   const hi=zone('cardSeason',x,y,w,22,hint);
   panel(x,y,w,22,hi?'#613c4a':'#24172bf5',3);
   stamp(13+q.rank,x+2,y,22);
   text(B.status(a)||B.ranks[q.rank]+'级悬赏  ×'+q.ids.length,x+27,y+11,w-32,medals[q.rank],11);
 }
 function receipt(a,x,y,w,win){
   const q=a.contract;
   if(!q?.ids.length)return;
   const hi=zone('cardSeason',x,y,w,54,'查看当前合约和邮徽进度。');
   pane(x,y,w,54,hi?'#4b3554':'#231c33',hi?gold:'#80596b');
   stamp(q.rank+13,x+6,y+4,44);
   text(B.ranks[q.rank]+'级悬赏   ·   '+q.ids.length+' 份',x+57,y+15,181,medals[q.rank],13);
   text('本局额外  '+short(q.foil)+' 印箔   ·   '+short(q.stamps)+' 邮票',x+57,y+36,229,mint,11);
   const earned=win&&q.medals?.length;
   state.showRewards=!!earned;
   const note=earned?'新邮徽  '+q.medals.map(k=>B.contracts[k].badge).join('  ·  '):win?'合约完成，奖励已计入印箔。':'送达三章特单即可领取邮徽。';
   text(note,x+287,y+17,w-298,earned?gold:ivory,11);
   if(earned){
     q.medals.forEach((k,i)=>stamp(k,x+287+i*25,y+25,24));
     right('查看邮徽册  ›',x+w-11,y+38,w-368,pale,11);
   }else text(activeNames(snap()),x+287,y+37,w-298,pale,11);
 }
 function show(t0){header(t0)}
 return {show,action,key,overview,seat,running,receipt};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryCardSeasonView;
