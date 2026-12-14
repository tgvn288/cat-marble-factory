const FactoryCardsView=(()=>{
'use strict';
const C=FactoryCards,F=FactoryGame;
const {ink,white,gold,ivory,orange,dim,muted,mint,aqua,red,lavender}=FactoryPixels.colors;
const rarities=['常规','稀有','闪耀'];
const fast=['每发翻倍','中门 +18','下门翻倍','两侧 +5','连发永久加','三轨并发','周期复制','连发叠加','全部镀金','金珠 ×3','能量与邮票','亮门金珠','鎏金叠加','纯金爆发','邮票增收','金珠 ×5','增加电荷','星珠连发','电荷得分','电荷翻倍','换门充电','星珠 ×4','星雷返能','满电爆发','补给能量','速度提升','开启狂热','效果延时','全部换牌','延长本单','加速充能','三张返能','多色增收','七发星珠','立即涨分','全门点亮','限时三倍','两种效果','全槽 ×3','三轨星金','播种','结出果实','收果换分','种子翻倍','镀金结果','种子生电','果实增幅','生长充能','积攒潮水','换牌蓄潮','加速蓄潮','涨潮三轨','潮汐邮票','涨潮加速','立刻涨潮','涨潮播种','零件返能','周期翻倍','加速装配','装配蓄电','回收手牌','零件收果','三轨星珠','零件冲分'];
const phaseTxt={map:'选择订单',play:'继续送货',pick:'选择奖励',shop:'街角商店',event:'路边奇遇',forge:'精工台',retry:'再次尝试',win:'继续远行',loss:'结算本局',relic:'领取遗物'};
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {art,panel,box,label,num,width,inset,plate,edge,slice,bar,sparkle,clip,tick,icon,cat,alpha}=p;
 const season=FactoryCardSeasonView.create({game,p,ui,zone,windowFrame,modalButton,glow,press,C,F,colors:FactoryPixels.colors});
 const illustration=(n,x,y,w,h)=>C.key(n)>=56?slice('millcards',(C.key(n)-56)*128,0,128,78,x,y,w,h):slice('postal',C.key(n)%8*128,Math.floor(C.key(n)/8)*78,128,78,x,y,w,h);
 const score=n=>n<1e7?Math.floor(n).toString():F.short(n,2);
 const multiplier=n=>n>=10000?F.short(n):Number(n.toFixed(2));
 const price=(n,x,y,w=18)=>{
   panel(x,y,w,w,ink,4);panel(x+1,y+1,w-2,w-3,'#11718d',4);
   box(x+4,y+1,w-8,2,'#95f8ff');num(n,x+w/2,y+Math.floor((w-8)/2),1,white,'center');
 };
 function portrait(x,y,w,h,t,k){
   slice('mailroute'+k,0,0,660,119,x,y,w,h);
   clip(x,y,w,h,()=>{
     for(let i=0;i<3;i++){
       const xx=x+Math.floor((t*25+i*89)%(w+120))-60;
       const u=y+h*.23+i%2*16;
       box(xx-15,u+9,14,2,ivory);box(xx-9,u+13,10,1,orange);
       icon('post',xx,u,22);
     }
   });
 }
 function corner(x,y,w,show=true){
   const v=game.s.cards,a=v.run;
   if(!show||!a){
     icon('foil',x+w-148,y-38,23);
     label(F.short(v.foil)+' 印箔',x+w-44,y-26,12,gold,'right',ink,true,81);
     return;
   }
   for(let i=0;i<3;i++)alpha(i<a.hp?1:.21,()=>icon('heart',x+w-209+19*i,y-36,20));
   icon('ticket',x+w-134,y-37,21);
   num(F.short(a.money),x+w-109,y-30,1,ivory);
   icon('foil',x+w-81,y-36,19);
   num(F.short(a.earned),x+w-58,y-30,1,gold);
 }
 function framed(n,x,y,w,h,t,high=false,cost=C.card(n).cost){
   const d=C.card(n),c=C.colors[d.fam],q=C.up(n);
   panel(x+2,y+3,w,h,ink,6);
   if(high)glow(x,y,w,h,c,.33);
   panel(x,y,w,h,high?white:q?gold:c,6);
   panel(x+2,y+2,w-4,h-4,ink,5);panel(x+4,y+4,w-8,h-9,'#34273e',3);
   label(d.name+(C.gilt(n)?' ★':q?' +':''),x+w/2+5,y+18,14,high?white:q?gold:c,'center',ink,true,w-60);
   price(cost,x+8,y+7,22);
   const a=(h>=210?94:70)-(C.gilt(n)?10:0);
   illustration(n,x+8,y+33,w-16,a);
   const v=y+33+a;
   panel(x+13,v-15,w-26,22,'#17152fef',3);
   label(C.families[d.fam]+'    ·    '+rarities[d.rare]+(q?'  +':''),x+w/2,v-4,11,c,'center',ink,true);
   label(d.text,x+w/2,v+(C.gilt(n)?31:24),12,ivory,'center',ink,true,w-17);
   label(q?d.plus:d.base,x+w/2,v+(C.gilt(n)?50:46),12,q?gold:mint,'center',ink,true,w-17);
   if(C.gilt(n)){
     const txt=game.s.cards.run?.phase!=='play'||C.readyGilt(game.s.cards.run,n)?'首用 · '+C.giltBonus[d.i-56]:'本单烫金已触发';
     panel(x+8,v+5,w-16,15,'#211629ef',2);
     label(txt,x+w/2,v+12,11,gold,'center',ink,true,w-22);
   }
   if(q||high){
     const u=Math.floor(t*37)%(w-20);
     sparkle(x+11+u,y+1,3,white);
     sparkle(x+w-10-u,y+h-1,3,white);
   }
 }
 function home(t){
   const v=game.s.cards,a=v.run;
   const [x,y,w]=windowFrame('猫爪快递 · 牌局','post',702,420);
   modalButton('inkShop',x+158,y-40,113,28,'印箔专精','honey','foil');
   modalButton('library',x+274,y-40,109,28,'卡牌图鉴','teal','book');
   modalButton('millPress',x+387,y-40,123,28,'印卡 '+game.s.mill.deck.length+'/'+FactoryMill.cardSlots(game.s.mill)+'  F5','green','factory');
   corner(x,y,w,false);
   if(a){
     portrait(x,y,w,114,t,C.act(a));
     panel(x+9,y+11,305,86,'#251531e8',4);
     cat(C.pilots[a.i][1],Math.floor(t*2)%2,true,x+13,y+18,73);
     label(C.pilots[a.i][0],x+95,y+30,15,gold,'left',ink,true);
     label('第 '+(a.floor+1)+' 站   ·   '+(a.phase==='win'?'三章完成':C.chapters[C.act(a)]),x+95,y+54,13,ivory);
     label(a.deck.length+' 张牌    '+a.relics.length+' 件遗物    '+a.hp+' 颗心',x+95,y+77,12,mint);
     modalButton('cardResume',x+w-232,y+63,216,39,phaseTxt[a.phase]+'   Tab','green','post');
     const summary=[['parcel','完成订单',a.completed],['cards','出牌',a.played],['foil','本局印箔',a.earned],['fish','鱼干',a.fish],['starbit','星砂',a.stars]];
     summary.forEach(([ic,txt,n],i)=>{
       const u=x+i*135;inset(u,y+120,131,54);icon(ic,u+5,y+132,28);label(txt,u+42,y+135,11,dim);
       num(F.short(n),u+43,y+150,2,gold);
     });
     modalButton('deck',x,y+180,210,37,'查看牌组','purple','cards');
     modalButton('relicCase',x+216,y+180,218,37,'随身遗物','purple','treasure');
     modalButton('scrapRun',x+440,y+180,231,37,'结束本次旅程','rose');
   }else{
     const chosen=ui.pilot??v.last,group=Math.floor(chosen/4);
     C.pilots.forEach(([name,catId,desc,list,relic],i)=>{
       if(Math.floor(i/4)!==group)return;
       const xx=x+169*(i%4),pick=i===chosen,locked=!C.unlocked(v,i);
       const high=zone('crewDeck'+i,xx,y,164,174);
       edge(xx,y,164,174,pick||high,6);
       slice('mailroute'+(i%3),270,0,235,119,xx+4,y+4,156,85);
       panel(xx+4,y+86,156,83,pick?'#463344':'#292139',3);
       for(let j=0;j<2;j++){
         const px=xx+10+j*98;
         panel(px,y+28,46,61,ink,4);
         illustration(list[j*2],px+2,y+31,42,33);
         icon(C.card(list[j*2]).icon,px+12,y+62,21);
       }
       cat(catId,Math.floor(t*2)%2,true,xx+48,y+19,70);
       if(locked){box(xx+4,y+4,156,85,'#100b29a0');icon('lock',xx+67,y+27,31)}
       label(name,xx+82,y+102,14,locked?dim:C.colors[C.pilotColor[i]],'center',ink,true);
       icon(C.relics[relic][1],xx+15,y+113,23);label(C.relics[relic][0],xx+44,y+125,12,ivory,'left',ink);
       label(locked?C.lockNote(v,i):pick?'已选中':v.clear[i]?'通关 '+v.clear[i]+' 次':'点击选用',xx+81,y+151,12,pick?mint:dim,'center',ink,true);
       if(pick)stroke(xx+3,y+3,158,163,gold,2);
     });
     const q=C.pilots[chosen];
     label(q[2],x+4,y+191,13,gold,'left',ink,true);
     label(C.relics[q[4]][2],x+4,y+212,11,dim);
     modalButton('crewDeck'+(group?0:4),x+w-335,y+182,131,40,group?'前四队  2/2':'后四队  1/2','purple',group?'cards':'leaf');
     modalButton('cardStart',x+w-198,y+182,198,40,C.unlocked(v,chosen)?v.season.plan.length?'签约送货  ·  '+v.season.plan.length+' 份':'开始送货  ·  3 章':C.lockNote(v,chosen),'green','post',!C.unlocked(v,chosen));
   }
   season.overview(x,y+230,w,t);
   modalButton('cardAuto',x,y+306,168,37,v.auto?'自动出牌   开':'自动出牌   关',v.auto?'green':'purple','auto');
   modalButton('cardHelp',x+174,y+306,124,37,'玩法','purple','book');
   const fitted=a?C.families.filter((_,i)=>a.plates[i]):v.plates.map(i=>C.families[i]);
   const learn=C.families.filter((_,i)=>C.studyQuote(v,i).ready).length;
   modalButton('openStyles',x+304,y+306,205,37,fitted.length?(a?'本局 ':'下局 ')+fitted.join(' · '):learn?'可研习 '+learn+' 种专精':'流派专精',learn?'teal':'purple','cards');
   modalButton('cardAway',x+w-157,y+306,157,37,a?'暂存并返回':'返回主厂','honey');
 }
 function navigation(t){
   const s=game.s,a=s.cards.run,m=C.act(a),pt=C.bosses[m],list=C.route(a),end=list[0]===6;
   const [x,y,w]=windowFrame('第 '+(a.floor+1)+' 站 · '+C.chapters[m],'post',697,410);
   modalButton('deck',x+218,y-40,115,28,'牌组 '+a.deck.length,'teal','cards');
   modalButton('relicCase',x+339,y-40,107,28,'遗物 '+a.relics.length,'purple','treasure');
   corner(x,y,w);
   portrait(x,y,w,119,t,m);
   for(let i=0;i<4;i++){
     const xx=x+77+170*i,yy=y+63+(i%2?8:-5),now=C.turn(a)-1;
     if(i<3)for(let n=0;n<17;n++){
       const u=xx+10*n+7,v=yy+Math.round((i%2?-13:13)*n/17);
       box(u-1,v-1,8,5,ink);box(u,v,6,3,i<now?mint:ivory);
     }
     const lit=i===now;
     if(lit)glow(xx-25,yy-23,50,46,gold,.8,9);
     plate(xx-23,yy-22,46,47,lit?'honey':i<now?'teal':'purple',6);
     if(lit)cat(C.pilots[a.i][1],Math.floor(t*3)%2,true,xx-26,yy-39,54);
     else icon(i<now?'stamp':i===3?'crown':i===2?'basket':'post',xx-15,yy-15,30);
     panel(xx-43,yy+19,86,19,ink,3);
     label(i<now?'已送达':lit?'选择路线':i===3?pt[0]:i===2?'补给点':'下一单',xx,yy+28,11,lit?gold:ivory,'center',ink,true);
   }
   label('第 '+(Math.floor(a.floor/12)+1)+' 趟  ·  章节 '+(m+1)+'/3',x+4,y+137,12,dim);
   const contract=C.season.preview(s.cards,a);
   const proof=end?C.season.proof(a,6):null;
   const goal=contract.ids.length?'悬赏目标 ×'+contract.target+'    ·    ':'';
   label(goal+(proof?'同时验收 · '+proof.hint:a.note||(a.ribbon?'无尽运输  ·  目标 ×'+F.short(Math.min(1e25,1.72**a.ribbon)):'剩余爱心用完时本局结算，已拿的奖励都保留。')),x+w-4,y+137,12,a.note?gold:mint,'right',ink,false,w-220);
   list.forEach((room,j)=>{
     const d=C.rooms[room],ww=end?w:330,xx=x+337*j,yy=y+154;
     const high=zone('shipOrder'+room,xx,yy,ww,122,'');
     inset(xx,yy,ww,122,high?'#56334d':end?'#43273c':'#28223b',high?gold:'#875670');
     if(end)cat(pt[3],Math.floor(t*2)%2,true,xx+6,yy+10,99);
     else icon(d[1],xx+11,yy+9,36);
     label(end?'章末特单  ·  '+pt[0]:d[0],xx+(end?115:54),yy+26,16,end?gold:j?lavender:mint,'left',ink,true);
     const offer=C.quote(game,room),offset=end?115:12;
     const fare=offer.detour?'邮票不足 · 目标提高':offer.postage?'发车 -'+offer.postage+' 邮票':'';
     if(fare)label(fare,xx+ww-13,yy+26,12,orange,'right',ink,true,ww-(end?359:150));
     const rule=m===0?pt[2].replace('3 秒',Number(C.season.period(a,3).toFixed(2))+' 秒'):pt[2];
     label(end?pt[1]+'  '+rule:d[2],xx+offset,yy+53,12,ivory,'left',ink,false,ww-offset-12);
     if(offer.seconds>0){
       label('目标 '+score(offer.quota)+' 分    ·    '+offer.seconds+' 秒',xx+offset,yy+77,12,gold,'left',ink,true,ww-offset-134);
       label('+'+offer.stamps+' 邮票    ·    +'+offer.foil+' 印箔',xx+offset,yy+100,12,mint,'left',ink,true,ww-offset-134);
     }else label('不耗时间，领取后去下一站',xx+offset,yy+89,12,dim,'left',ink,false,173);
     modalButton('shipOrder'+room,xx+ww-127,yy+73,115,36,'['+(j+1)+']  '+(end?'去送货':room>=3?'前往':'接单'),end?'honey':j?'teal':'green',d[1]);
   });
   modalButton('cardRoom',x,y+288,142,38,'牌局大厅','purple','post');
   modalButton('cardAuto',x+148,y+288,175,38,'自动出牌  '+(s.cards.auto?'开':'关'),s.cards.auto?'green':'purple','auto');
   season.seat(x+329,y+288,150,38);
   modalButton('cardAway',x+w-182,y+288,182,38,'暂存并回工厂','teal','clock');
 }
 function choices(t){
   const s=game.s,a=s.cards.run,b=a.phase==='relic',offer=C.quote(game,a.room);
   const alt=ui.cardPreview&&C.alternate(a),list=alt||a.picks;
   const [x,y,w]=windowFrame(b?'挑选一件遗物':alt?'预览 · 另一组牌':'订单送达 · 选一张牌',b?'treasure':'post',732,430);
   corner(x,y,w);season.seat(x+282,y-40,155,28);
   const receipt=a.cargo?'装配送达   彩晶墨 +'+a.cargo.ink+'    园币 +'+a.cargo.cash:b?'已有的遗物会换成 3 印箔。':'同名普通牌可合成，强化原牌且不增加张数。';
   label(alt?'还没扣邮票。确认后，原来的三张牌会被替换。':receipt,x+4,y+12,12,alt?gold:a.cargo?mint:dim,'left',ink,false,355);
   label('本单 '+score(a.points)+' 分   +'+offer.stamps+' 邮票   +'+offer.foil+' 印箔',x+w-5,y+12,12,gold,'right',ink,true,329);
   let detail='';
   for(let j=0;j<3;j++){
     const n=list[j],xx=x+j*236,yy=y+30,cx=xx+115;
     const full=!b&&C.cap(a),hi=zone(alt||full?'noop':'prizePick'+j,xx,yy,230,249,'',!alt&&!full);
     if(b){
       const r=C.relics[n];
       edge(xx,yy,230,249,hi,7);
       slice('mailroute'+j,276,0,274,119,xx+5,yy+5,220,96);
       glow(xx+80,yy+17,70,67,gold,.75,18);
       panel(xx+79,yy+16,72,70,'#28132beb',9);icon(r[1],xx+86,yy+20+Math.sin(t*4+j)*2,58);
       label(r[0],cx,yy+118,15,gold,'center',ink,true);
       const s0=r[2],cut=s0.length>15?Math.ceil(s0.length/2):s0.length;
       label(s0.slice(0,cut),cx,yy+148,12,ivory,'center',ink,false,211);
       label(s0.slice(cut),cx,yy+170,12,ivory,'center',ink,false,211);
       modalButton('prizePick'+j,xx+15,yy+199,200,38,'['+(j+1)+']  '+(C.has(a,n)?'换成 3 印箔':'收下遗物'),hi?'honey':'green','diamond');
       continue;
     }
     const d=C.card(n),f=d.fam,c=C.colors[f],lv=a.plates[f],merge=C.duplicate(a,n)>=0;
     const count=a.deck.reduce((z,m)=>z+Number(C.card(m).fam===f),0);
     const copies=a.deck.reduce((z,m)=>z+Number(C.key(m)===d.i),0);
     framed(n,xx,yy,230,249,t,hi);
     if(lv){
       panel(xx+13,yy+39,88,19,'#19152bed',3);
       label('专精 '+lv+' 级',xx+57,yy+49,12,c,'center',ink,true,81);
     }
     if(!s.cards.seen[d.i]){
       panel(xx+163,yy+39,54,19,'#19152bed',3);
       label('未收录',xx+190,yy+49,11,gold,'center',ink,true);
     }
     label('牌组内同系 '+count+' 张   ·   同名 '+copies+' 张',cx,yy+193,11,lv?c:dim,'center',ink,false,207);
     if(alt)label(merge?'可合成  ·  '+d.plus:lv?C.styles[f][2](lv):'确认换牌后可选',cx,yy+222,12,merge?gold:lv?c:muted,'center',ink,true,209);
     else{
       modalButton('prizePick'+j,xx+9,yy+208,merge?101:212,33,full?'牌组已满':'['+(j+1)+']  加入牌组',hi?'honey':'green','',full);
       if(merge)modalButton('combine'+j,xx+115,yy+208,106,33,'Shift+'+(j+1)+' 合成','honey');
     }
     if(hi)detail=merge?'合成「'+d.name+'」   '+d.plus+'   ·   牌组张数不变':lv?'每打 3 张'+C.families[f]+'牌   ·   '+C.styles[f][2](lv):C.up(n)?'':'「'+d.name+'」   ·   强化后 '+d.plus;
   }
   const proof=!b&&C.season.proof(a,6);
   const chapter=b?'遗物在本局持续生效。':proof?'章末验收   '+proof.hint:'章末   '+C.bosses[C.act(a)][0]+'  ·  '+C.bosses[C.act(a)][2];
   label(detail||chapter,x+4,y+296,12,detail?gold:mint,'left',ink,true,w-12);
   if(alt){
     modalButton('cancelCards',x,y+314,210,36,'保留原牌  ·  Esc','purple');
     label('仅此一次   ·   余票 '+score(a.money),x+339,y+331,12,dim,'center',ink,false,230);
     modalButton('acceptCards',x+w-232,y+314,232,36,a.money<C.changeCost?'需要 '+C.changeCost+' 邮票':'确认换牌  −'+C.changeCost+' 邮票   回车','honey','ticket',a.money<C.changeCost);
   }else{
     modalButton('deck',x,y+314,135,36,'牌组 '+a.deck.length+' / 36','purple','cards');
     modalButton('relicCase',x+141,y+314,128,36,'随身遗物','purple','treasure');
     if(!b){
       modalButton('previewCards',x+275,y+314,210,36,a.replaced?'本单已换牌':'R   预览换牌  ·  '+C.changeCost+' 邮票','purple','rebuild',a.replaced);
       modalButton('skipCard',x+w-211,y+314,211,36,'跳过 · 收下 10 邮票','teal','ticket');
     }else modalButton('cardAway',x+w-177,y+314,177,36,'暂存并返回','teal','clock');
   }
 }
 function pile(t,mode){
   const v=game.s.cards,a=v.run,library=mode==='library',forge=mode==='forge',sell=mode==='thin';
   const pile=library?C.pool.map(d=>d.i):a.deck;
   const [x,y,w]=windowFrame(library?'卡牌图鉴':forge?'精工台 · 免费强化':sell?'取出一张牌':'本局牌组','cards',704,414);
   const selected=Gbound(ui.pickCard,0,pile.length),count=Math.ceil(pile.length/12),page=Gbound(ui.cardPage,0,count);
   corner(x,y,w,!library);
   label(library?'已收藏 '+v.seen.filter(Boolean).length+' / '+C.pool.length+' 张    ·    每种都可强化':forge?'选择一张普通牌，本局永久变为强化版。':sell?'花 14 邮票移除一张牌，本局至少保留 5 张。':'共 '+a.deck.length+' 张，出过的牌会洗回抽牌堆。',x+3,y+12,12,dim);
   const n=pile[selected],d=C.card(n);
   for(let j=page*12;j<Math.min(pile.length,page*12+12);j++){
     const q=pile[j],def=C.card(q),o=j===selected,xx=x+4+(j%3)*147,yy=y+32+Math.floor(j%12/3)*59;
     const high=zone('viewCard'+j,xx,yy,142,55);
     inset(xx,yy,142,55,high?'#56344c':o?'#45304a':'#231e36',o?gold:'#855b79');
     illustration(q,xx+4,yy+5,46,43);
     if(o)stroke(xx+1,yy+1,140,51,gold);
     label(def.name+(C.gilt(q)?'★':C.up(q)?'+':''),xx+54,yy+16,12,C.up(q)?gold:C.colors[def.fam],'left',ink,true,83);
     price(def.cost,xx+55,yy+26,19);
     label(library?v.seen[j]?'已收藏':'未收藏':C.gilt(q)?'已烫金':C.up(q)?'已强化':rarities[def.rare],xx+79,yy+36,11,library&&!v.seen[j]?muted:dim);
   }
   const u=x+w-219;
   framed(n,u,y+10,218,201,t);
   label(C.gilt(n)?'每单首用 · 烫金':C.up(n)?'已强化':'强化后',u+6,y+231,12,gold,'left',ink,true);
   label(C.gilt(n)?C.giltBonus[d.i-56]:d.plus,u+6,y+253,12,mint,'left',ink,false,212);
   modalButton('pageBack',x+4,y+274,54,26,'<','purple','',!page);
   label('方向键选牌  ·  滚轮翻页',x+4,y+316,11.5,dim,'left',null,false,201);
   label((page+1)+' / '+count,x+102,y+287,12,ivory,'center',ink,true);
   modalButton('pageNext',x+146,y+274,54,26,'>','purple','',page===count-1);
   if(forge){
     modalButton('skipCard',x+244,y+281,186,41,'改为休息  ·  回 1 心','purple','heart');
     modalButton('temper',u,y+281,218,41,C.up(n)?'此牌已强化':'强化「'+d.name+'」','green','wrench',C.up(n));
   }else if(sell){
     modalButton('cardBack',x+244,y+281,186,41,'取消','purple');
     modalButton('removeCard',u,y+281,218,41,'移除 · 14 邮票','rose','ticket',a.money<14||a.deck.length<=5);
   }else{
     if(library)modalButton('relicBook',x+253,y+281,179,41,'遗物图鉴','purple','treasure');
     else modalButton('relicCase',x+253,y+281,179,41,'随身遗物','purple','treasure');
     modalButton('cardBack',u,y+281,218,41,'返回','teal');
   }
 }
 function Gbound(n,lo,len){return Math.max(lo,Math.min(len-1,n||0))}
 function relics(t,library){
   const v=game.s.cards,a=v.run,r=library?C.relics.map((_,i)=>i):a.relics;
   const [x,y,w]=windowFrame(library?'遗物图鉴':'随身遗物','treasure',717,426);
   label(library?'已发现 '+v.found.filter(Boolean).length+' / '+C.relics.length+' 件':'本局获得 '+r.length+' 件     ·     所有效果自动生效',x+w-43,y-26,12,dim,'right',ink,true);
   const pages=Math.ceil(r.length/18),page=Math.max(0,Math.min(ui.relicPage||0,pages-1));
   for(let j=0;j<Math.min(18,r.length-page*18);j++){
     const i=r[j+page*18],d=C.relics[i],xx=x+(j%3)*230,yy=y+Math.floor(j/3)*51;
     inset(xx,yy,225,48,'#292139');
     icon(d[1],xx+5,yy+6,30);
     label(d[0],xx+40,yy+13,12,ivory,'left',ink,true);
     if(library)label(v.found[i]?'已发现':'未发现',xx+216,yy+13,10,v.found[i]?mint:muted,'right');
     label(d[2],xx+10,yy+33,11,dim,'left',null,false,207);
   }
   if(pages>1){
     modalButton('relicPrev',x+206,y+311,84,36,'上一页','purple','',!page);
     label((page+1)+' / '+pages,x+w/2,y+329,13,ivory,'center',ink,true);
     modalButton('relicNext',x+w-290,y+311,84,36,'下一页','purple','',page===pages-1);
   }
   modalButton(library?'library':'deck',x,y+311,172,36,library?'卡牌图鉴':'查看牌组','purple','cards');
   modalButton('cardBack',x+w-172,y+311,172,36,'返回','teal');
 }
 function shop(t){
   const a=game.s.cards.run,[x,y,w]=windowFrame('街角商店','basket',660,402);
   corner(x,y,w);
   for(let j=0;j<3;j++){
     const n=a.picks[j],xx=x+212*j,price=a.prices[j],off=a.sold[j]||a.money<price||j<2&&C.cap(a);
     if(j<2)framed(n,xx,y,205,207,t);
     else {
       inset(xx,y,205,207);
       portrait(xx+5,y+6,195,73,t,C.act(a));icon(C.relics[n][1],xx+71,y+17,62);
       const d=C.relics[n];
       label(d[0],xx+102,y+100,15,gold,'center',ink,true);
       label(d[2].slice(0,14),xx+103,y+126,12,ivory,'center',ink,false,188);
       label(d[2].slice(14),xx+103,y+146,12,ivory,'center',ink,false,188);
     }
     modalButton('prizePick'+j,xx+12,y+163,181,35,a.sold[j]?'已售出':j===2&&C.has(a,n)?'换 3 印箔 · '+price+' 票':'购买  '+price+' 邮票','green','ticket',off);
   }
   modalButton('prizePick3',x,y+216,258,38,a.sold[3]?'已售出':'恢复 1 心  ·  24 邮票','rose','heart',a.sold[3]||a.hp>=3||a.money<24);
   modalButton('thin',x+264,y+216,366,38,a.sold[4]?'已精简':'从牌组中移除 1 张  ·  14 邮票','purple','cards',a.sold[4]||a.money<14||a.deck.length<=5);
   modalButton('deck',x,y+271,153,40,'查看牌组','purple','cards');
   label('邮票只在这趟旅途中使用。',x+173,y+291,12,dim);
   modalButton('skipCard',x+w-197,y+271,197,40,'离店 · 前往下一站','honey','post');
 }
 function studyBoard(t){
   const v=game.s.cards,a=v.run,chosen=ui.studyPick??0;
   const [x,y,w]=windowFrame('印箔工坊','foil',706,424);
   corner(x,y,w,false);
   modalButton('inkCommon',x+143,y-40,123,28,'永久升级','purple','factory');
   modalButton('inkStyles',x+273,y-40,128,28,'流派专精','honey','cards');
   label('送达后累计出牌次数，每单打出第 3、6、9… 张同色牌时触发。',x+4,y+11,12,ivory,'left',ink,false,421);
   label('方向键选色  ·  空格装卸  ·  Tab 切页',x+w-6,y+11,11,dim,'right',ink);
   for(let i=0;i<C.families.length;i++){
     const xx=x+i%4*170,yy=y+25+Math.floor(i/4)*81;
     const q=C.studyQuote(v,i),c=C.colors[i],picked=chosen===i;
     const high=zone('stylePick'+i,xx,yy,166,77,C.styles[i][0]+'  ·  '+C.styles[i][2](q.level||1));
     panel(xx,yy,166,77,picked?gold:high?white:q.used?c:'#674961',4);
     panel(xx+2,yy+2,162,73,picked?'#533447':'#281f37',3);
     illustration(i*8+[5,1,5,1,3,2,3,6][i],xx+5,yy+6,59,41);
     if(q.used){panel(xx+4,yy+4,35,18,'#163e3eec',2);label('装入',xx+21,yy+13,11,mint,'center',ink,true)}
     if(q.ready)icon('star',xx+45,yy+25,19);
     label(C.families[i]+'  '+q.level+' / 4',xx+71,yy+16,13,c,'left',ink,true,90);
     label(C.styles[i][0],xx+71,yy+37,12,ivory,'left',ink,true,91);
     const used=v.studies[i];
     bar(xx+7,yy+56,78,10,q.goal?used/q.goal:1,q.ready?'honey':'teal');
     label(q.goal?F.short(used)+' / '+q.goal:'已精通',xx+156,yy+61,11,q.goal&&used<q.goal?dim:mint,'right',ink,true,70);
   }
   const [title,pic,desc]=C.styles[chosen],q=C.studyQuote(v,chosen),lv=q.level,c=C.colors[chosen];
   inset(x,y+190,w,93);
   icon(pic,x+9,y+197,28);
   label(title+'  ·  '+C.families[chosen]+' '+lv+' 级',x+44,y+211,14,c,'left',ink,true);
   label(lv?'当前  '+desc(lv):'送达时用过这类牌，即可消耗印箔研习。',x+13,y+235,12,ivory,'left',ink,false,368);
   label(q.cost?'下级  '+q.desc:'已达到最高等级',x+13,y+258,12,mint,'left',ink,true,371);
   const need=q.cost?Math.max(0,q.goal-v.studies[chosen]):0;
   const reason=need?'还需打出 '+need+' 张并送达':!q.cost?'研习完毕':q.cost>v.foil?'还差 '+(q.cost-v.foil)+' 印箔':!lv&&v.plates.length<C.plateCount(v)?'研习后自动装入':'研习效果下局生效';
   label(reason,x+w-12,y+211,12,q.ready?mint:dim,'right',ink,true,251);
   modalButton('studyUp',x+w-283,y+228,138,40,q.cost?(lv?'升级  ':'研习  ')+q.cost:'已精通','green','foil',!q.ready,reason);
   modalButton('styleFit',x+w-138,y+228,128,40,q.used?'卸下':!lv?'尚未研习':q.canFit?'装入下局':'请先卸下',q.used?'purple':'teal','cards',!q.canFit,'空格切换，下局出发时生效');
   const panelText=v.plates.map(i=>C.families[i]+' '+v.styles[i]+'级').join('  ·  ')||'未装入';
   label('下局 '+v.plates.length+' / '+C.plateCount(v)+'    '+panelText,x+3,y+300,13,gold,'left',ink,true,333);
   if(a)label('本局    '+(C.families.map((name,j)=>a.plates[j]?name+' '+a.plates[j]+'级':'').filter(Boolean).join('  ·  ')||'未装入'),x+w-5,y+300,12,aqua,'right',ink,true,306);
   label(C.plateCount(v)===1?'用牌送达 '+v.practiced+'/8 单或通关，解锁第二个专精位。':'两种专精交替触发时，返还 1 能量，额外完成 5% 进度。',x+3,y+332,12,ivory,'left',ink,false,w-166);
   modalButton('cardRoom',x+w-149,y+315,149,37,'牌局大厅','honey','post');
 }
 function printer(t){
   if(ui.inkStyles){studyBoard(t);return}
   const v=game.s.cards,[x,y,w]=windowFrame('印箔工坊','foil',629,392);
   modalButton('inkCommon',x+133,y-40,124,28,'永久升级','honey','factory');
   const ready=C.families.filter((_,i)=>C.studyQuote(v,i).ready).length;
   modalButton('inkStyles',x+264,y-40,136,28,'流派专精'+(ready?'  '+ready:''),'teal','cards');
   corner(x,y,w,false);
   label('永久生效   ·   通关 +'+v.wins*8+'%   ·   邮徽 ×'+C.season.progress(v).boost,x+4,y+12,12,ivory,'left',ink,true,w-201);
   label('累计收集 '+F.short(v.earned)+' 印箔',x+w-2,y+12,12,gold,'right',ink);
   for(let j=0;j<6;j++){
     const [name,ic,desc,costs]=C.upgrades[j];
     const xx=x+j%2*302,yy=y+29+Math.floor(j/2)*78,lv=v.levels[j],cost=costs[lv];
     inset(xx,yy,297,73);
     icon(ic,xx+7,yy+12,34);
     label(name,xx+49,yy+16,13,gold,'left',ink,true);
     num('LV.'+lv+'/'+costs.length,xx+125,yy+12,1,mint);
     label(desc,xx+50,yy+43,12,ivory,'left',ink,false,144);
     modalButton('foilUp'+j,xx+198,yy+16,92,40,cost?''+cost:'满级','green','foil',!cost||cost>v.foil);
   }
   label('能量、目标和起始邮票升级从下局生效。',x+5,y+286,12,dim);
   modalButton('cardRoom',x+w-175,y+269,175,39,'牌局大厅','honey');
 }
 function surprise(t){
   const a=game.s.cards.run;
   const [x,y,w]=windowFrame('路边奇遇','balloon',562,355);corner(x,y,w);
   const entry=[['打瞌睡的站长','我收到了两份一模一样的报纸。','另一份，你们想拿去换什么？',0],['雨夜留宿','列车晚点了。街角还有一家亮着灯的裁缝铺。','你想给随身的邮包添点什么？',10],['鲸鱼的谢礼','有个大箱子漂到了岸上。','箱子里还有一张写着你名字的纸条。',16]][a.mode];
   portrait(x,y,w,101,t,C.act(a));
   cat(entry[3],Math.floor(t*2)%2,true,x+9,y+8,92);
   panel(x+108,y+9,w-117,83,'#1e132ce8',4);
   label(entry[0],x+126,y+27,15,gold,'left',ink,true);
   label(entry[1],x+126,y+51,12,ivory);label(entry[2],x+126,y+74,12,ivory);
   const opts=['领走 '+(25+5*a.mode)+' 张邮票','用 1 颗心交换一件随机遗物',a.deck.some(n=>!C.up(n))?'免费强化一张随机牌':'收下 4 个印箔'];
   opts.forEach((q,i)=>modalButton('prizePick'+i,x+26,y+118+i*54,w-52,46,q,['purple','rose','green'][i],['ticket','heart','wrench'][i],i===1&&a.hp===1));
 }
 function manual(){
   const [x,y,w]=windowFrame('快递工头手册','book',582,422);
   const list=[
    ['post','每章四站，共三章。订单结束后选新牌、遗物或前往商店。'],
    ['burst','按住空格加速，Z / X / C 锁门，跟着信封瞄准亮门得分。'],
    ['cards','按 1～4 出牌，Shift 加数字键或右键换牌。能量默认每 1.9 秒回 1 点。'],
    ['gear','每打装配牌先得 1 零件，最多 16 件。工业园开工后，装配送达返墨和园币。'],
    ['clock','Tab 暂停看牌。选奖励时 R 预览换牌，Shift 加数字键把同名普通牌合成。'],
    ['leaf','每颗种子每秒长一颗果实。上限 8 粒种子、40 颗果实，能用牌收获。'],
    ['shell','每换一张牌加 1 潮水。满 6 格涨潮 5 秒，金币和得分翻倍，牌费 -1。'],
    ['foil','完成订单获得鱼干和印箔。印箔可永久升级主厂和起始牌组。'],
    ['star','3 颗心用完结算。每次通关，全厂金币永久 +8%，可继续无尽。']
   ];
   list.forEach(([ic,txt],i)=>{const yy=y+i*33;if(i%2===0)panel(x,yy,w,32,'#241e33',3);icon(ic,x+4,yy+3,26);label(txt,x+38,yy+16,12,ivory,'left',ink,false,w-46)});
   label('可在邮局悬赏中签 1～3 份合约。完成三章，集邮徽添永久加成。',x+5,y+326,12,mint,'left',ink,false,w-161);
   modalButton('cardBack',x+w-147,y+307,147,38,'返回','honey');
 }
 function final(t,reason){
   const a=game.s.cards.run,retry=reason==='retry',win=reason==='win',scrap=reason==='scrap';
   const signed=!!a.contract?.ids?.length;
   const [x,y,w]=windowFrame(scrap?'提前结束这趟旅程？':retry?'这单差了一点':win?'三章送达！':'本次旅程结束',win?'crown':'post',584,signed?427:371);
   portrait(x,y,w,98,t,C.act(a));cat(C.pilots[a.i][1],win?2:Math.floor(t*2)%2,true,x+18,y+4,93);
   panel(x+116,y+12,w-134,73,'#1e1432eb',3);
   label(C.pilots[a.i][0]+'   ·   完成 '+a.completed+' 单',x+128,y+33,16,gold,'left',ink,true);
   label('出牌 '+a.played+' 次    最高 '+score(a.record)+' 分    通关 '+a.ribbon+' 次',x+128,y+62,12,ivory,'left',ink,false,w-153);
   const items=[['foil','印箔',a.earned],['fish','鱼干',a.fish],['starbit','星砂',a.stars]];
   items.forEach(([ic,tx,n],j)=>{
     const xx=x+186*j;inset(xx,y+108,181,46);icon(ic,xx+4,y+112,35);
     label(tx,xx+45,y+131,12,ivory);num('+'+F.short(n),xx+169,y+124,2,mint,'right');
   });
   label(!scrap&&!win&&a.note?.startsWith('分数已够')?a.note:scrap?'会清空这趟牌组、遗物和邮票，已经赚到的奖励全部保留。':win?'全厂金币永久 +8%，并已开放奇迹小队。':retry?'消耗了 1 颗心。重试目标降低 16%，保留牌组和遗物。':'爱心已用完。收下的印箔和永久升级都保留。',x+5,y+178,13,gold,'left',ink,true,w-11);
   const again=retry?C.quote(game,a.room,true):null;
   label(retry?'本单 '+score(a.points)+' / '+score(a.quota)+' 分    ·    重试目标 '+score(again.quota)+' 分    ·    还剩 '+a.hp+' 颗心':win?'继续无尽会回满爱心，保留牌组与遗物，下一轮目标 ×1.72。':'奖励已经自动计入主厂。',x+5,y+205,12,dim,'left',ink,false,w-10);
   if(signed)season.receipt(a,x,y+223,w,win);
   const row=y+(signed?296:240);
   if(retry){
     modalButton('cardAway',x,row,150,40,'暂存并返回','purple');
     if(!C.boss(a))modalButton('prizePick1',x+158,row,186,40,'跳过这单','teal');
     modalButton('prizePick0',x+w-202,row,202,40,'再试一次','green','post');
   }else if(scrap){
     modalButton('cardRoom',x+15,row,250,40,'保留进度','teal');
     modalButton('endRun',x+w-265,row,250,40,'结束本局','rose');
   }else{
     modalButton('endRun',x+4,row,176,40,'回大厅开新局','honey','post');
     modalButton('inkShop',x+188,row,168,40,'印箔工坊','teal','foil');
     if(win)modalButton('prizePick0',x+w-190,row,190,40,a.floor>=3996?'已到终站':'继续无尽','green','flag',a.floor>=3996);
     else modalButton('returnFactory',x+w-190,row,190,40,'回主厂','green','flag');
   }
 }
 function status(a){
   if(C.boss(a)&&C.act(a)===2&&a.points>=.6*a.quota)return '白鲸只收亮门或星珠';
   if(C.boss(a)&&C.act(a)===1&&a.age%6>4)return '月影 · 只收亮门或金珠';
   if(a.surge)return '涨潮 ×2    费用 -1    '+Math.ceil(a.surge)+' 秒';
   if(C.boss(a)&&C.act(a)===0)return '亮门 ×2.5 · Z X C 追门';
   if(a.gift)return '下一张付费牌免能量';
   if(C.extra(a,35))return '全部上门已点亮';
   return '瞄准'+['左','中','右'][C.lane(a)]+'门    '+C.countdown(a).toFixed(1)+' 秒换位';
 }
 function inside(t){
   const s=game.s,a=s.cards.run,m=C.act(a),id=C.lane(a);
   for(let i=0;i<3;i++){
     if(!C.extra(a,35)&&i!==id)continue;
     const gate=game.gates[i],xx=gate.x-gate.w/2,yy=130;
     stroke(xx-3,yy,gate.w+6,37,ink,3);stroke(xx-2,yy+1,gate.w+4,35,gold,2);
     for(let j=0;j<9;j++)box(xx+6+j*(gate.w-12)/8,yy,3,3,Math.floor(t*6+j)%2?white:orange);
     icon('post',xx-14,yy-10,28);tick(gate.x+18,173+Math.sin(t*7),4,gold,'u');
     box(xx+4,yy+34,(gate.w-8)*(C.countdown(a)/C.period(a)),2,mint);
   }
   const x=s.aim<270?305:47;
   panel(x,87,188,27,a.surge?'#164586f2':'#19112be9',4);
   icon(a.surge?'shell':C.boss(a)?'crown':'post',x+2,87,24);label(status(a),x+31,100,12,gold,'left',ink,true,150);
   const z=s.aim<270?46:327;
   if(Math.abs(z+65-s.aim)>122){
     const active=a.time.map((n,j)=>n>0?j:-1).filter(j=>j>=0).sort((i,j)=>a.time[i]-a.time[j]);
     for(let j=0;j<Math.min(active.length,4);j++){
       const xx=z+36*j,v=active[j];
       panel(xx,83,34,34,'#211432de',4);
       icon(C.pool[v].icon,xx+5,83,23);
       num(a.time[v]>=60?'ON':Math.ceil(a.time[v])+'S',xx+17,107,1,C.colors[C.pool[v].fam],'center');
     }
   }
   for(let i=0;i<3;i++){
     const q=game.gates[i];
     keycap(q.x-10,166,'ZXC'[i],20,id===i);
   }
   const requirement=C.season.proof(a);
   if(requirement){
     const done=requirement.done;
     panel(43,388,232,22,done?'#143c36f2':'#35213ef2',3);
     icon(done?'stamp':'star',45,389,19);
     label(done?'星级特单已验收':'验收  '+requirement.hint,68,399,12,done?mint:gold,'left',ink,true,200);
   }
   if(a.parts||a.count[7]){
     panel(376,389,119,21,'#261831ec',3);icon('gear',379,389,20);
     label('装配件  '+a.parts+'/16',402,400,12,orange,'left',ink,true,90);
   }
   const wear=C.season.fragile(a);
   if(wear&&wear.gate>=0){
     const gx=game.gates[wear.gate].x,warn=wear.chain>=wear.limit;
     const msg=warn?'换门':wear.chain+'/'+wear.limit;
     panel(gx-20,188,40,17,'#221430f0',3);
     label(msg,gx,196,11,warn?red:mint,'center',ink,true,34);
   }
   const f=game.shootFx;
   if(f?.plate&&a.age-f.age<1.25){
     const {f:k,relay}=f.plate,yy=223;
     panel(157,yy,224,26,'#1e1332eb',4);
     icon(C.styles[k][1],161,yy+2,22);
     label(C.styles[k][0]+(relay?'  ·  接力 +1 能量 +5%':'  ·  专精触发'),186,yy+13,12,C.colors[k],'left',ink,true,190);
   }
   if(f?.n!=null&&a.age-f.age<.72&&s.prefs.motion){
     const dt=(a.age-f.age)/.72,c=C.colors[C.card(f.n).fam],x=463-79*dt,y=327-59*dt;
     alpha(Math.min(1,(1-dt)*3),()=>{panel(x-55,y-15,111,27,ink,4);icon(C.card(f.n).icon,x-54,y-13,23);label(C.card(f.n).name,x-26,y-2,12,c,'left',ink,true)});
   }
 }
 function conditions(a,i,xx,yy,w,compact){
   const fam=C.card(a.hand[i]).fam,lv=a.plates[fam];
   if(lv){
     const count=a.count[fam]%3,c=C.colors[fam],ready=count===2,relay=ready&&a.lastPlate>=0&&a.lastPlate!==fam;
     const tx=xx+(compact?6:10),ty=yy+(compact?32:63),msg=ready?(relay?'接力':'触发'):(count+1)+'/3';
     panel(tx,ty,compact?42:99,17,ready?'#68443cee':'#19162cec',3);
     label(compact?msg:C.styles[fam][0]+' '+msg,tx+(compact?21:49),ty+9,11,ready?gold:c,'center',ink,true,compact?38:95);
   }
   if(!a.contract?.ids.length)return;
   const d=C.card(a.hand[i]),swap=C.season.nextSwap(a);
   const repeat=!a.gift&&C.season.surcharge(a,d.fam)>0;
   const swapping=swap&&swap.slot===i;
   if(repeat){
     const px=compact?xx+31:xx+9,py=compact?yy+6:yy+35;
     panel(px,py,compact?31:70,17,'#56263df2',2);
     label(compact?'+1费':'同色 +1 费',px+(compact?15:35),py+8,11,'#ffbe95','center',ink,true,compact?29:66);
   }
   if(swapping){
     const soon=swap.left<=3,px=xx+w-(compact?63:86),py=yy+(compact?32:35);
     panel(px,py,compact?59:77,17,soon?'#842841f5':'#251b36ef',3);
     label((soon?swap.left.toFixed(1):Math.ceil(swap.left))+(compact?'秒换':' 秒后轮换'),px+(compact?29:38),py+8,11,soon?white:gold,'center',ink,true,compact?55:73);
     if(soon)stroke(xx,yy,w,compact?96:229,orange,2);
   }
 }
 function field(t){
   const s=game.s,v=s.cards,a=v.run,k=C.act(a),x=532,y=63;
   edge(x,y,250,78,true);
   portrait(x+4,y+4,242,69,t,k);box(x+4,y+4,242,69,'#27102dce');
   label(C.boss(a)?C.bosses[k][0]:C.rooms[a.room][0],x+10,y+17,13,gold,'left',ink,true);
   label('第 '+(a.floor+1)+' 站',x+87,y+17,11,ivory);
   for(let j=0;j<3;j++)alpha(j<a.hp?1:.25,()=>icon('heart',x+177+21*j,y+8,18));
   const progress=score(a.points)+' / '+score(a.quota);
   if(width(progress,2)<=171)num(progress,x+12,y+32,2,white,'left',ink);
   else label(progress,x+12,y+39,14,white,'left',ink,true,173);
   num(Math.ceil(a.seconds)+'S',x+237,y+32,2,a.seconds<6?red:mint,'right',ink);
   bar(x+10,y+52,230,14,a.points/a.quota,'honey');
   if(C.season.active(a,11)){
     const at=x+170,col=a.contract.bell?red:white;
     box(at-1,y+50,4,16,ink);box(at,y+50,2,16,col);
     tick(at,y+49,4,col,'d');
   }
   zone('hand',x,y,250,78,'Tab · 暂停选牌，查看所有效果');
   art('panel',532,148);
   const u=x+10;
   icon('power',u,155,21);
   const limit=C.limit(a),step=Math.min(13,Math.floor(137/limit));
   for(let i=0;i<limit;i++){
     const xx=u+23+i*step;
     panel(xx,157,step-1,16,ink,2);
     box(xx+2,159,step-5,11,i<a.energy?'#258fbb':'#442b4a');
     if(i<a.energy){box(xx+2,159,step-5,3,aqua);box(xx+3,160,1,7,white)}
     if(i===a.energy)box(xx+2,170-10*a.reload,step-5,10*a.reload,aqua);
   }
   modalButton('cardAuto',x+174,154,66,23,v.auto?'自动 开':'自动 关',v.auto?'green':'purple');
   let hover=-1;
   for(let i=0;i<4;i++){
     const n=a.hand[i],d=C.card(n),c=C.colors[d.fam],cost=C.fee(a,n),ok=a.energy>=cost;
     const xx=u+i%2*117,yy=180+Math.floor(i/2)*99;
     const high=zone('castCard'+i,xx,yy,114,96);
     if(high)hover=i;
     const lit=high||game.shootFx?.slot===i&&a.age-game.shootFx.age<.37;
     panel(xx,yy,114,96,lit?white:ok?c:'#776476',4);
     panel(xx+2,yy+2,110,92,'#291f38',3);
     illustration(n,xx+4,yy+5,106,46);
     if(!ok)box(xx+4,yy+5,106,46,'#16172e91');
     keycap(xx+89,yy+6,''+(i+1),19,high);
     price(cost,xx+6,yy+6,22);
     conditions(a,i,xx,yy,114,true);
     label(d.name+(C.gilt(n)?'★':C.up(n)?'+':''),xx+57,yy+63,12,ok?c:muted,'center',ink,true,107);
     const shine=C.readyGilt(a,n);
     if(shine)icon('crown',xx+67,yy+6,21);
     label(fast[d.i],xx+57,yy+81,11,shine?gold:ok?ivory:dim,'center',ink,false,107);
   }
   modalButton('hand',u,380,125,36,'看牌  TAB','teal','cards');
   modalButton('cardRoom',u+129,380,101,36,'暂存','purple','post');
   if(hover>=0&&!ui.modal){
     const n=a.hand[hover],d=C.card(n),c=C.colors[d.fam],q=C.up(n);
     const xx=302,yy=hover<2?272:186;
     const l=a.plates[d.fam],sign=C.readyGilt(a,n),hh=78+23*(Number(!!l)+Number(sign));
     panel(xx,yy,219,hh,ink,5);stroke(xx+1,yy+1,217,hh-3,c);
     if(sign)label('烫金  '+C.giltBonus[d.i-56],xx+10,yy+(l?102:80),11,gold,'left',ink,true,198);
     if(l)label(C.styles[d.fam][2](l),xx+10,yy+80,11,c,'left',ink,true,198);
     label(d.name+(q?' +':''),xx+10,yy+14,13,c,'left',ink,true);
     label(d.text,xx+10,yy+35,12,ivory,'left',ink,false,197);
     label(q?d.plus:d.base,xx+10,yy+57,12,mint,'left',ink,true,198);
   }
   panel(12,431,777,18,'#1f1833f5',3);
   label('Z X C 锁门  ·  空格加速  ·  1～4 出牌',20,440,11,ivory,'left',ink,false,198);
   icon('shell',221,429,20);label(a.surge?'涨潮 '+Math.ceil(a.surge)+' 秒  费用 -1':a.reroll?'换牌 '+a.reroll.toFixed(1)+' 秒':'右键换牌  潮水',244,440,11,a.surge?aqua:ivory,'left',ink,false,92);
   for(let i=0;i<6;i++)panel(339+8*i,435,7,10,i<a.water?aqua:'#594e71',1);
   icon('leaf',396,429,20);label(a.seeds+'/8',418,440,11,mint);
   icon('citrus',447,429,20);label(a.fruit+'/40',468,440,11,gold);
   zone('hand',14,431,772,18);
   icon('pulse',520,429,20);label('电荷 '+a.charges+'/30',542,440,11,lavender,'left',ink,false,62);
   if(a.contract?.ids?.length)season.running(a,606,428,183);
   else label('基础增幅 ×'+multiplier(C.scale(a)),779,440,12,gold,'right',ink,true);
 }
 function hand(t){
   const v=game.s.cards,a=v.run,[x,y,w]=windowFrame('暂停 · 选一张打出','cards',756,410);
   season.seat(x+384,y-40,123,28);
   corner(x,y,w);icon('power',x+185,y-37,23);
   label('能量 '+a.energy+'/'+C.limit(a)+'   电荷 '+a.charges+'/30',x+212,y-26,13,mint,'left',ink,true,163);
   for(let i=0;i<4;i++){
     const xx=x+183*i,yy=y+3,n=a.hand[i],cost=C.fee(a,n),ok=a.energy>=cost;
     const hi=zone('castCard'+i,xx,yy,176,229);
     framed(n,xx,yy,176,229,t,hi,cost);
     conditions(a,i,xx,yy,176,false);
     modalButton('castCard'+i,xx+8,yy+186,160,35,ok?'['+(i+1)+']   出牌  -'+cost:'能量不足','green','',!ok);
     if(!ok)zone('castCard'+i,xx+8,yy+186,160,35,'右键换牌');
   }
   label('右键或 Shift 加数字换牌  '+(a.reroll?a.reroll.toFixed(1)+' 秒':'已就绪')+'    '+(a.surge?'涨潮 '+Math.ceil(a.surge)+' 秒 · 费用 -1':'潮水 '+a.water+'/6，满后费用 -1')+'    装配 '+a.parts+'/16    种子 '+a.seeds+'/8    果实 '+a.fruit+'/40    得分 '+score(a.points)+' / '+score(a.quota),x+5,y+248,12,ivory,'left',ink,false,w-10);
   const buffs=a.time.map((n,i)=>n?C.pool[i].name+(n<60?' '+Math.ceil(n)+'秒':''):'').filter(Boolean);
   const proof=C.season.proof(a);
   const passive=a.contract?.ids.length?C.season.status(a):'亮门得分更高，连续命中可叠加。';
   const summary='基础增幅 ×'+multiplier(C.scale(a))+'    ·    能量每 '+Number((1.9/(1+a.ease)).toFixed(2))+' 秒 +1';
   label(proof&&!proof.done?'星级验收  '+proof.hint:buffs.length?'生效中    '+buffs.join('    '):passive,x+5,y+271,12,gold,'left',ink,false,w-264);
   label(summary,x+w-4,y+271,12,mint,'right',ink,false,249);
   modalButton('deck',x,y+289,129,37,'牌组 '+a.deck.length,'purple','cards');
   modalButton('relicCase',x+135,y+289,129,37,'随身遗物','purple','treasure');
   modalButton('cardAuto',x+270,y+289,143,37,v.auto?'自动出牌 开':'自动出牌 关',v.auto?'green':'purple','auto');
   modalButton('cardAway',x+419,y+289,134,37,'暂存并返回','purple');
   modalButton('close',x+w-167,y+289,167,37,'继续   Tab','honey','post');
 }
 function show(t){
   const md=ui.modal;
   if(md==='cardSeason')season.show(t);
   if(md==='cardRoom')home(t);
   if(md==='hand')hand(t);
   if(md==='deck'||md==='library'||md==='thin')pile(t,md);
   if(md==='inkShop')printer(t);
   if(md==='relicCase'||md==='relicBook')relics(t,md==='relicBook');
   if(md==='scrapRun')final(t,'scrap');
   if(md==='cardHelp')manual();
   if(md==='mail'){
     const a=game.s.cards.run;
     if(a.phase==='map')navigation(t);
     else if(a.phase==='play')hand(t);
     else if(a.phase==='pick'||a.phase==='relic')choices(t);
     else if(a.phase==='shop')shop(t);
     else if(a.phase==='forge')pile(t,'forge');
     else if(a.phase==='event')surprise(t);
     else final(t,a.phase);
   }
 }
 return {field,inside,show,season};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryCardsView;
