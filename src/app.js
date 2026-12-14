// Input, audio, persistence and game loop. The browser file needs no server.
const FactoryApp=(()=>{
'use strict';
const {Game,step,clamp,short,stops,sanitize}=FactoryGame;
const PRIMARY='cat.marble.factory.v1',FALLBACK=PRIMARY+'.backup';
const C=FactoryCards,I=FactoryIndustry,D=FactoryDraft;
const atBranch=md=>['industry','branchPerks','branchHelp','overclock'].includes(md);
const livePanel=md=>md==='mill'||md==='supply'||atBranch(md);
const KEYS=['Comma','F2','F3','F4','F5','BracketLeft','Tab','Equal','NumpadAdd','ArrowLeft','ArrowRight','KeyA','KeyD','Enter','NumpadEnter','Space','KeyP','KeyQ','KeyH','KeyM','KeyF','Escape','KeyU','KeyR','KeyL','KeyE','KeyW','KeyV','KeyN','KeyO','KeyY','KeyI','KeyS','KeyG','KeyB','KeyT','KeyJ','KeyK','KeyZ','KeyX','KeyC','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Numpad6','Digit7','Numpad7','Digit8','Numpad8','Digit9','Numpad9','Digit0','Numpad0','Minus','NumpadSubtract','Backspace','ShiftLeft','ShiftRight','Numpad1','Numpad2','Numpad3','Numpad4','Numpad5'];
function parse(text){
 if(!text||typeof text!=='string'||text.length>1024*1024)throw Error('存档大小不对');
 const item=JSON.parse(text.replace(/^\uFEFF/,''));
 if(!item||typeof item!=='object'||!Number.isInteger(item.stage)||!Array.isArray(item.lab)||
     !Number.isFinite(item.money)||item.money<0||!Number.isFinite(item.earned)||item.earned<0||
     typeof item.prefs!=='object'||typeof item.stats!=='object'||item.lab.length!==5||
     !item.production||item.production.length!==6)throw Error('文件内容不完整');
 return sanitize(item);
}
function readLocal(host){
 const result={};
 try{
   result.storage=host.localStorage;
   for(const key of [PRIMARY,FALLBACK]){
     const data=result.storage.getItem(key);
     if(!data)continue;
     try{
       result.state=parse(data);result.backup=key===FALLBACK;
       break;
     }catch{result.corrupt=true}
   }
 }catch{result.failed=true}
 return result;
}
function start(host,doc,canvas,images,icons,make,clock=()=>Date.now(),platform=null,prepare=platform?.prepare,progress=null){
 let game,view,bannerQueue=[],timer=0,runTime=0,lastFrame=-1,nextDraw=0,drawInterval=0,saveClock=0,sleptAt=0,pointer=null,mousePressed=false,lastShop=null;
 const lifecycle=new AbortController();
 const listen=(target,name,handler,options={})=>target.addEventListener(name,handler,{...options,signal:lifecycle.signal});
 let animation,rect,resizeTimer,previousDraw='',wasHidden=!!doc.hidden,accumulator=0,dirtySince=0,notified=false;
 let aimPreview=null,aimDelay=0,previewPending=false;
 let storage=null;
 const keys=new Set(),r=platform?.pixels||FactoryPixels.create(canvas,images,icons,make);
 const ui={desktop:!!platform,version:platform?.version||canvas.dataset?.version||'',slot:platform?.index||0,mx:-99,my:-99,modal:null,insideModal:false,paused:false,quantity:0,tab:0,down:null,boardHeld:false,left:false,right:false,savedFlash:0,
   storageFailed:false,away:null,incoming:null,banner:null,round:null,choice:0,town:false,rush:false,plot:0,toys:false,mine:false,socket:-1,crate:0,grab:null,toyFx:null};
 function banner(text,icon='star',duration=1.95,color=null,queue=false){
   if(livePanel(ui.modal)||ui.titan)return;
   if((ui.rush||ui.round&&!ui.round.over||game&&(FactoryTour.busy(game.s)||C.playing(game.s)))&&!ui.modal)return;
   const b={text,icon,duration,color,time:0};
   if(queue&&ui.banner){bannerQueue.push(b);if(bannerQueue.length>4)bannerQueue.shift()}
   else ui.banner=b;
 }
 // A direct response to the player needs to be visible even on screens
 // that mute the main factory's stream of automatic production events.
 function feedback(text,error=false,blocked=false){
   if(ui.modal==='mill'){view.mill.notice(text,error);return}
   if(ui.quest&&!ui.modal){view.quest.message(text,error?'#ffb889':'#a4ffce',error?'lock':'heart');return}
   ui.feedback={text,error,blocked,left:error?2.6:1.55};
 }
 function busyHint(){
   const s=game.s;
   const reason=ui.rush?'按 J 暂存飞车，再切换区域':ui.round?'请先结束本轮街机挑战':
     FactoryTour.busy(s)?'按 Esc 打开巡演，暂存后可切换区域':
     s.rail.trip?'列车正在行驶，到站后可切换区域':s.isles.flight?'请先结束空岛航行':
     s.hatch.active?'请先完成扭蛋挑战':s.diner.active?'请先完成这桌餐点':
     C.playing(s)?'按 Tab 打开手牌，暂存后可切换区域':'请先返回主厂';
   audio.cue('no');feedback(reason,true,true);
 }
 function read(){
   if(platform)return platform.initial;
   const incoming=progress||readLocal(host);
   storage=incoming.storage;notified=!!incoming.corrupt;ui.storageFailed=!!incoming.failed;
   progress=null;
   if(incoming.backup)banner('已从上一次备份恢复','clock');
   return incoming.state;
 }
 function save(show=false,backup=true,protect=false){
   const record=JSON.stringify(game.saveData(clock(),ui.modal==='paused'||!!platform?.handbook?.active));
   if(platform){
     platform.write(record,protect||!backup,show);
     saveClock=0;
     return record;
   }
   try{
     if(!storage)storage=host.localStorage;
     const prev=storage.getItem(PRIMARY);
     if(backup&&prev){
       let valid=false;
       try{parse(prev);valid=true}catch(e){}
       if(valid)storage.setItem(FALLBACK,prev);
     }
     storage.setItem(PRIMARY,record);
     ui.storageFailed=false;ui.savedFlash=1.6;saveClock=0;
     if(show)feedback('进度已保存');
   }catch(e){
     ui.storageFailed=true;
     if(show)feedback('浏览器存档不可用，请导出文件',true);
   }
   return record;
 }
 const audio=FactoryAudio.create(()=>game.s,ui);
 function event(k,d){
   if(k==='titan'){
     if(ui.titan){view?.effect(k,d);audio.cue(k,d)}
     if(['upgrade','win','loss','pick','card'].includes(d.type))dirtySince=.15;
     return;
   }
   if(k==='freight'){
     dirtySince=.3;
     if(ui.modal==='supply'){audio.cue(d.seals?'clear':'reward');view?.supply.arrive(d)}
     return;
   }
   if(ui.modal==='mill'){
     if(k==='newTheme')view?.mill.notice('解锁外观「'+FactoryBadges.themes[d.k][0]+'」，回主厂按 8 可以换装。');
     if(k==='unlockCloud')ui.cloudTip=true;
     if(['clear','draftReady','draftCard','newTheme','branchTier','boxed','quest'].includes(k))dirtySince=.25;
     return;
   }
   if(k==='quest'){
     if(ui.quest){view?.effect(k,d);audio.cue(k,d)}
     if(['victory','defeat','loot','equip','upgrade','level','gem','reward','card'].includes(d.type))dirtySince=.18;
     return;
   }
   if(ui.quest)return;
   if((atBranch(ui.modal)||ui.modal==='supply')&&['pin','gate','land','fire','portal','star','spectrum','shine','highWater'].includes(k))return;
   if((!ui.round||ui.round.over)&&!ui.rush&&!ui.pond&&!ui.town&&!ui.toys&&!ui.mine){view?.effect(k,d);audio.cue(k,d)}
   if((ui.rush||ui.pond||ui.town||ui.toys||ui.mine)&&['night','delivery','heat','switch','rain','travel','pin','fire','land','gate','portal'].includes(k))return;
   switch(k){
    case 'boxed':audio.cue('clear');dirtySince=.12;break;
    case 'lineDone':audio.cue('chime',{count:d.c+1});break;
    case 'fullPack':banner('24 条包装线全部投产！按 - 查看收益','parcel',2.2);break;
    case 'draftReady':banner('三选一强化！点车间左上角的牌，或按 [','cards',2.7,null,true);audio.cue('reward');dirtySince=.25;break;
    case 'draftCard':if(!d.auto)audio.cue('clear');dirtySince=.2;break;
    case 'branchTier':ui.branchPop=timer;audio.cue('chime',{count:3});banner('分厂奖励 '+I.badges[d.rank-1][1]+'  ·  按 = 查看','factory',2.25,null,true);dirtySince=.2;break;
    case 'branchBuy':ui.branchPop=timer;audio.cue('upgrade',{lab:true});dirtySince=.25;break;
    case 'highWater':audio.cue('chime',{count:3});break;
    case 'league':audio.cue(d.what==='pitch'?'click':'reward');dirtySince=.25;break;
    case 'dispatch':audio.cue('express');break;
    case 'cardOrder':ui.banner=null;bannerQueue=[];audio.cue(d.clear?'clear':'no');dialog('mail');save();break;
    case 'cardCast':dirtySince=.25;break;
    case 'tourStart':audio.cue('express');break;
    case 'tourEnd':
      if(d.stars)audio.cue('clear');else audio.cue('click');
      ui.banner=null;bannerQueue=[];dialog('tourResult');save();break;
    case 'specialty':if(!ui.round&&!ui.rush&&!ui.pond&&!ui.town&&!ui.toys&&!ui.mine)banner('专精解锁！点升级图标或按 0 免费改装','wrench',2.8,null,true);break;
    case 'station':audio.cue('clear');break;
    case 'curtain':dialog('photo');audio.cue('clear');save();break;
    case 'whistle':audio.cue('express');break;
    case 'firework':audio.cue('firework',d);break;

    case 'dayBonus':{
      const info=FactoryDay.skills[d.k];
      if(!ui.pond&&!ui.toys&&!ui.town&&!ui.mine&&!ui.rush&&!ui.round){
        if(d.first)banner(info[0]+'！'+info[4]+' · '+info[5]+' 秒',info[1],1.52,null,true);
      }break;
    }
    case 'cast':case 'hook':case 'splash':case 'reeled':
      audio.cue(k,d);if(k==='reeled'){ui.fishIndex=game.pool.i;dirtySince=.1}
      break;
    case 'newTheme':
      if(!ui.round&&!ui.rush&&!game.s.hatch.active&&!game.s.isles.flight&&!game.s.diner.active&&!game.s.rail.trip)banner('机台外观「'+FactoryBadges.themes[d.k][0]+'」已解锁！按 8 换装','paint',2.8,null,true);
      break;
    case 'unlockCloud':ui.cloudTip=true;break;
    case 'ring':audio.cue('chime',{count:d.n%5});break;
    case 'takeoff':audio.cue('express');break;
    case 'slow':audio.cue('reward');break;
    case 'touchdown':
      ui.banner=null;bannerQueue=[];ui.isle=game.s.isles.flag;audio.cue(d.grade?'clear':'reward');
      dialog('isleResult');save();break;
    case 'newRecipe':
      if(!ui.modal&&!ui.round&&!ui.rush)banner('解锁「'+FactoryRecipe.types[d.j][0]+'」彩珠！按 6 '+(d.j===1?'试试双珠混合':'打开配方'),'recipe',2.3,null,true);
      break;
    case 'eggReady':banner('有小伙伴想跟着你！按 K 开巨型扭蛋','egg',2.5);break;
    case 'eggStart':audio.cue('cat');break;
    case 'lit':audio.cue('chime',{count:d.n});break;
    case 'rollEgg':audio.cue('bell');break;
    case 'eggEnd':
      ui.friend=d.i;ui.banner=null;bannerQueue=[];audio.cue(d.k?'clear':'no');
      dialog('eggResult');save();break;
    case 'raceGate':audio.cue('arcade',{name:d.good?'hit':'miss',v:d.n%7});break;
    case 'raceCard':audio.cue('merge',{level:2+d.k%6});dirtySince=.2;break;
    case 'draft':audio.cue('reward');dirtySince=.2;break;
    case 'candyStart':audio.cue('powerOn');dirtySince=.05;break;
    case 'candyStep':audio.cue('candyStep',d);dirtySince=.15;break;
    case 'candyEnd':audio.cue('no');break;
    case 'raceEnd':
      ui.rush=false;ui.banner=null;bannerQueue=[];audio.cue(d.win?'clear':'reward');
      dialog('rushResult');save();break;
    case 'constellation':audio.cue('reward');break;
    case 'arrival':ui.banner=null;bannerQueue=[];audio.cue('clear');dialog('arrival');save();break;
    case 'miningUpgrade':audio.cue('upgrade',{lab:true});break;
    case 'dig':case 'chip':case 'blast':case 'floor':audio.cue(k,d);break;
    case 'guard':audio.cue('reward');banner('找到了 '+FactoryMine.guards[d.id]+'  •  全厂收益 +10%','geode',2.4);break;
    case 'toyBuy':audio.cue('gate',{upper:true});ui.toyFx={index:d.last,start:game.age};break;
    case 'toyMove':audio.cue('click');break;
    case 'merge':{
      const ability=FactoryToys.skills.find(a=>a.unlock===d.level);
      audio.cue('merge',d);ui.toyFx={index:d.b,start:game.age};
      if(d.high)banner('发现 '+FactoryToys.names[d.level-1]+(ability?'！解锁 '+ability.name:'   全厂收益 +6%'),'key',2.1);
      break;
    }
    case 'wish':audio.cue('clear');banner('许愿塔升空！全厂收益 +25%  鱼干 +80','star',2.35);break;
    case 'powerOn':if(!ui.mine&&!ui.toys&&!ui.town){const m=FactoryToys.skills[d.k];banner(m.name+'！'+m.tip,m.icon,1.6,m.color)}break;
    case 'bond':
      if(!ui.modal&&game.s.team.bond[d.i]>0){
        const cat=FactoryGame.lines[Math.floor(d.i/6)][d.i%6];
        banner(cat.cat+' 好感 '+d.n+' 心！全厂金币永久 +1%','heart',1.65,null,true);
      }break;
    case 'dinerReady':banner('大福来吃饭啦！按 G 接第一单','bowl',2.8);break;
    case 'serve':audio.cue('cat');break;
    case 'dishStar':audio.cue('reward');break;
    case 'served':
      ui.banner=null;bannerQueue=[];audio.cue(d.count?'clear':'cat');
      dialog('meal');save();break;
    case 'townReady':banner('木材够了！按 T 去猫镇建木工坊','town',2.8);break;
    case 'build':audio.cue('upgrade',{lab:true});banner(FactoryVillage.buildings[d.k].name+' 升至 '+d.level+' 级','town',1.75);break;
    case 'staff':audio.cue('cat');break;
    case 'depart':audio.cue('delivery');banner('货船出发啦！','carticon',1.35);break;
    case 'dock':audio.cue('delivery');banner('货船靠岸，按 T 到码头收货','carticon',2.5);break;
    case 'unload':audio.cue('reward');banner((d.big?'双倍！ ':'')+'木材 +'+d.w+'   鱼干 +'+d.f,'gift',2.05);break;
    case 'goldReady':dirtySince=.24;audio.cue('chime',{count:2});break;
    case 'clear':
      banner(d.gold?D.routes[game.s.line][0]+' '+d.gold+' 阶完成！+'+(1+d.extraStars)+' 星砂  ·  可传承 '+D.slots(game.s.draft)+' 张':d.zone===5?(game.s.cycle>=70?'六站达标！可以重游其他路线':'六站达标！点右侧猫咪扩建工厂'):'达标！+'+d.award+' 鱼干  +'+(1+d.extraStars)+' 星砂 · 按 O 点亮星图','flag',3.25);
      if(d.newBranch)banner('「'+I.brands[game.s.line*6+d.zone]+'」开始经营  ·  按 = 投资','factory',2.65,null,true);
      if(ui.cloudTip){ui.cloudTip=false;banner('空岛航线开放！按 7 出发收集星环','island',2.3,null,true)}
      if(d.unlocked)banner((game.mod(d.zone)?'已装上':'已解锁')+FactoryGame.modules[d.zone].name+' · 按 E 查看改造',FactoryGame.modules[d.zone].icon,2.8,null,true);
      break;
    case 'reward':banner('委托完成   +'+d.amount+' 鱼干','fish',1.6);break;
    case 'heat':banner('狂热开始！'+d.time+' 秒内收入 ×'+game.feverFactor,'power',1.85,undefined,true);break;
    case 'delivery':banner('礼物来了，快点它！','gift',1.55);break;
    case 'rain':banner('三连命中！金珠雨 +'+d.bonus+' 鱼干','bell',1.68);break;
    case 'catch':banner('收到 '+d.amount+' 条鱼干和 '+short(d.gold)+' 金币','gift',2.1);break;
    case 'travel':banner(game.zone.name+'  ·  '+game.zone.desc,'map',3.2);break;
    case 'night':banner(d.name+'  ·  '+d.txt,d.icon,1.85);audio.cue('reward');break;
    case 'prestige':banner('扩建完成！全厂收入 ×'+short(game.factor)+'   +20 鱼干  +'+d.stars+' 星砂','rebuild',2.7);break;
    case 'switch':banner(d.on?'已开启自动采购':'已暂停自动采购','auto',1.4);break;
    case 'equip':audio.cue('upgrade',{lab:true});break;
   }
   if(['upgrade','clear','reward','travel','prestige','switch','catch'].includes(k))dirtySince=.35;
 }
 function init(data,offline=true){
   ui.pond=ui.rush=ui.town=ui.toys=ui.mine=false;ui.stamp=null;ui.guidePage=0;ui.specialty=-1;ui.floatId=0;ui.banner=null;ui.cloudTip=false;ui.isle=null;ui.trainPick=0;ui.toyFx=null;ui.socket=-1;ui.crate=0;ui.round=null;ui.plot=0;bannerQueue=[];
   ui.millPaused=false;ui.millFrom='';ui.quest=false;ui.titan=false;ui.qPaused=false;view=null;game=new Game(data,event);ui.street=game.s.line;ui.branchQty=0;ui.branchPop=-1;ui.branchId=game.s.line*6;ui.pilot=game.s.cards.last;ui.cardParent='cardRoom';ui.cardPage=ui.pickCard=0;
   game.prefill();
   r.fit(game.s.prefs,host.devicePixelRatio||1);
   view=FactoryView.create(game,r,ui);
   if(data&&offline){
     const away=game.offline(clock());
     if(away){ui.away=away;dialog('away');save()}
   }
   if(ui.storageFailed)banner('存档受限，请在设置中导出进度','lock',4);
   else if(notified&&!data)banner('无法读取旧存档，已创建新进度','clock',4);
   syncAudio();
 }
 function syncAudio(){
   if(platform?.handbook?.active){audio.setPlaying(false,true);return}
   audio.setPlaying((!ui.modal||livePanel(ui.modal)||ui.modal==='titan'||ui.modal==='jukebox'||['packing','assembly','warehouses'].includes(ui.modal)||ui.modal==='lastRide'&&!game.parade?.held)&&!doc.hidden&&ui.round?.k!==1,!!doc.hidden);audio.update();
 }
 function stopControl(){
   if(game?.bench?.drawing){FactoryBelts.end(game);dirtySince=.25}
   aimPreview=null;
   keys.clear();ui.grab=null;ui.boardHeld=false;ui.down=null;ui.left=false;ui.right=false;
   pointer=null;mousePressed=false;lastShop=null;if(game)game.boost=false;
 }
 function dialog(name){
   ui.feedback=null;
   ui.cardPreview=false;
   if(name==='mail')ui.mailReady=timer+.25;
   stopControl();previousDraw='';ui.modalBefore=ui.modal;ui.modal=name||null;ui.paused=ui.modal==='paused';
   if(atBranch(name)&&!atBranch(ui.modalBefore)&&ui.modalBefore!=='mill'){
     ui.street=game.s.line;ui.branchId=game.s.line*6+game.s.stage;ui.banner=null;bannerQueue=[];
     game.s.industry.visits++;
   }
   if(['draft','draftLineup','draftShelf'].includes(name)){
     if(!['draft','draftLineup','draftShelf'].includes(ui.modalBefore))ui.draftFrom=ui.modalBefore;
     ui.banner=null;bannerQueue=[];
     if(name==='draftLineup')ui.heir=game.s.draft.passed>=0?game.s.draft.passed:game.s.draft.stack.slice(-1)[0];
     else ui.heir=0;
   }
   if(name==='talents'){
     const v=game.s.talents,levels=game.s.industry.over,ready=k=>FactoryTalents.rank(levels[k])&&!v.master[k];
     const focus=ui.specialty>=0?ui.specialty:levels.findIndex((_,k)=>ready(k));
     ui.planReplace=-1;ui.techRow=Math.max(0,focus);ui.techSide=Math.max(0,v.master[ui.techRow]-1);
     ui.mechanic=ui.modalBefore==='overclock'||focus>=0&&ready(focus)&&!FactoryTalents.ready(v,focus)?1:0;
   }
   if(name==='branchPerks')game.s.industry.stars=I.rank(game.s.industry);
   if(name==='cardRoom'&&ui.modalBefore!=='mill'&&ui.modalBefore!=='cardSeason'&&ui.modalBefore!=='cardHelp'&&!['library','inkShop','relicBook'].includes(ui.modalBefore))ui.pilot=game.s.cards.last;
   if(name==='relicBook'||name==='relicCase')ui.relicPage=0;
   if(name==='inkShop'){
     ui.inkStyles=false;
     ui.studyPick=C.pilotColor[ui.pilot??game.s.cards.last]||0;
   }
   if(['mail','deck','library','thin'].includes(name)&&!(name==='library'&&ui.modalBefore==='relicBook'||name==='deck'&&ui.modalBefore==='relicCase'))ui.pickCard=ui.cardPage=0;
   if(name==='hand'&&C.playing(game.s))game.s.cards.run.delay=0;
   if(['cardRoom','hand','mail'].includes(name)){ui.cardParent=name;ui.banner=null;bannerQueue=[]}
   if(name==='manager')ui.managerFrom=ui.modalBefore;
   if(name==='jukebox')ui.recordPage=Math.floor(FactorySongs.scene(game.s,ui)/9);
   if(name==='photo'){FactoryBadges.update(game.s);previewPending=false}
   if(name==='fishBook')ui.fishIndex=game.pool?.i??game.s.pond.lake*5;
   if(name==='help'){ui.guidePage=1;ui.navFocus=-1}
   if(name==='badges'||name==='wardrobe'||name==='jobs'||name==='help')FactoryBadges.update(game.s);
   if(name==='wardrobe'){ui.paintId=game.s.badges.style;game.s.badges.seen=FactoryBadges.rank(game.s.badges.total)}
   if(name==='isles'&&ui.modalBefore!=='skyPrizes')ui.isle=game.s.isles.flag;
   if(name==='egg'&&ui.modalBefore!=='eggResult'&&ui.modalBefore!=='egg')ui.friend=FactoryHatch.id(game.s);
   if(name==='skins'){
     ui.skinPreview=ui.modalBefore==='rushResult'&&game.race?.end?(game.race.end.win?[28,29,31][game.race.end.mode]:27):FactoryArcade.skinId(game.s);
     ui.skinPage=Math.floor(ui.skinPreview/16);
   }
   if(name==='skyMap'){ui.skyTab=ui.skyTab??0;ui.node=ui.node??0}
   if(name==='rail')ui.page=Math.min(11,game.s.rail.chapter);
   if(name==='diner')ui.order=FactoryDiner.maxIndex(game.s.diner);
   if(name==='recipe'){
     const r=game.s.recipe;
     ui.mixSlot=FactoryRecipe.slots(game.s)===2&&r.slots[0]>=0&&r.slots[1]===-1?1:0;
     ui.pigment=r.slots[ui.mixSlot]>=0?r.slots[ui.mixSlot]:ui.mixSlot===1?(r.slots[0]===1?0:1):0;
     r.visited=true;
   }
   if(name==='mods')game.s.workshopSeen=game.s.unlocked;
   if(name==='plugs'){
     const v=game.s.plugs,id=FactoryPlugs.index(game.s);
     ui.scheme=v.active[id];ui.draft=v.boards[id][ui.scheme].map(a=>a.slice());ui.tool=0;
   }
   if(name==='packing'&&!game.bench)FactoryBelts.select(game,game.s.belts.index);
   if(name==='tour'&&ui.modalBefore!=='tourPrizes')ui.floatId=game.s.tour.trip?.k??game.s.tour.pick;
   if(name==='cats')ui.crewLine=game.s.line;
   if(name==='prestige'&&!['draftLineup','draftShelf','draft'].includes(ui.modalBefore)){
     ui.newRoute=(game.s.line+1)%3;ui.goldRoute=false;
   }
   accumulator=0;lastFrame=-1;
   if(!ui.modal)ui.incoming=null;
   if(ui.round){ui.round.left=ui.round.right=false;if(ui.round.over&&!['result','intro'].includes(ui.modal))ui.round=null}
   syncAudio();
 }
 function togglePause(){
   if(ui.modal==='paused'&&ui.millPaused){ui.millPaused=false;dialog('mill')}
   else if(ui.modal==='paused')dialog(null);
   else if(!ui.modal)dialog('paused');
 }
 function close(back=false){
   if(ui.modal==='mail'&&ui.cardPreview){ui.cardPreview=false;return}
   if(ui.modal==='mill'){exitMill();return}
   if(ui.modal==='paused'&&ui.millPaused){togglePause();return}
   if(ui.modal==='titan'){titanResult(view.titan.action('titan:back'));return}
   if(ui.modal==='cardSeason'){dialog(ui.seasonParent||'cardRoom');return}
   if(ui.modal==='supply'){dialog();save();return}
   if(back&&ui.modal==='talents'&&ui.planReplace>=0){ui.planReplace=-1;return}
   if(back&&ui.modal==='talents'&&ui.modalBefore==='overclock'){dialog('overclock');return}
   if(back&&ui.modal==='overclock'&&ui.modalBefore==='talents'){dialog('talents');ui.modalBefore=null;return}
   if(back&&ui.modal==='dropGold'){dialog('map');return}
   if(back&&['draftLineup','draftShelf','draft'].includes(ui.modal)){
     if(ui.draftFrom==='prestige')dialog('prestige');
     else if(ui.modal!=='draft')dialog('draft');
     else dialog(ui.draftFrom==='map'?'map':null);
     return;
   }
   if(back&&atBranch(ui.modal)&&ui.modal!=='industry'){dialog('industry');return}
   if(ui.modal==='cardRoom'||ui.modal==='mail'){leaveCards();return}
   if(['cardHelp','deck','inkShop','library','relicBook','relicCase','scrapRun','thin'].includes(ui.modal)){
     dialog(ui.modal==='scrapRun'?'cardRoom':ui.modal==='thin'?'mail':ui.cardParent||'cardRoom');return;
   }
   if(back&&['intro','skins','result'].includes(ui.modal)){dialog('arcade');return}
   if(back&&ui.modal==='manager'&&ui.managerFrom==='settings'){dialog('settings');return}
   if(back&&['reset','importConfirm','jukebox'].includes(ui.modal)){dialog('settings');return}
   if(back&&['skyPrizes','isleResult'].includes(ui.modal)){dialog('isles');return}
   if(back&&['warehouses','assembly'].includes(ui.modal)){dialog('packing');return}
   if(back&&['tourDiscard','tourPrizes','tourResult'].includes(ui.modal)){dialog('tour');return}
   if(back&&ui.modal==='candyShop'){dialog('rushMenu');return}
   if(back&&ui.modal==='rushAbandon'){dialog('rushMenu');return}
   if(back&&ui.modal==='rushResult'){dialog('rushMenu');return}
   if(back&&ui.modal==='colorBook'){dialog('recipe');return}
   if(back&&ui.modal==='plugs'){dialog('mods');return}
   if(back&&ui.modal==='photo'){dialog('rail');return}
   if(back&&ui.modal==='wardrobe'){dialog('badges');return}
   if(back&&ui.modal==='prestige'){dialog('map');return}
   if(back&&ui.modal==='cats'){dialog('map');return}
   dialog(null);
 }
 function changePref(key){
   const s=game.s;
   if(!Object.prototype.hasOwnProperty.call(s.prefs,key)||key==='auto'&&!s.lab[4])return;
   s.prefs[key]=!s.prefs[key];
   if(key==='sharpText'||key==='largeText')r.fit(s.prefs,host.devicePixelRatio||1);
   else if(key==='auto')game.refresh();
   if(key==='sound'||key==='music'){
     if(key==='music'&&s.prefs.music)s.prefs.sound=true;
     audio.touch();syncAudio();
     if(!audio.supported)banner(ui.desktop?'当前无法启动声音，请检查播放设备。':'此浏览器暂不支持游戏音频','sound',2);
   }
   save();
 }
 function adjustRadio(action){
   const s=game.s,v=s.radio;
   if(action==='quietFX')v.soft=!v.soft;
   else if(action==='followSong')v.tune=v.tune<0?FactorySongs.scene(s,ui):-1;
   else if(action.startsWith('track')){
      v.tune=Number(action.slice(5));s.prefs.sound=s.prefs.music=true;
      if(!v.music)v.music=6;
   }else{
      const channel=action.startsWith('volume')?(+action[6]===1?'fx':'music'):action.startsWith('fx')?'fx':'music';
      v[channel]=action.startsWith('volume')?clamp(+action.slice(8),0,10):clamp(v[channel]+(action.endsWith('Up')?1:-1),0,10);
      if(v[channel]){
         s.prefs.sound=true;
         if(channel==='music')s.prefs.music=true;
      }
   }
   audio.touch();syncAudio();
   if(action.startsWith('fx')||action.startsWith('volume1'))audio.cue('switch',{on:true});
   save();
 }
 function purchase(i,repeat=false){
   const lab=ui.tab===1;
   if(repeat&&(lab||ui.quantity!==0))return false;
   const amount=lab?1:[1,5,Infinity][ui.quantity];
   const q=FactoryGame.quote(game.s,i,amount,lab);
   if(!repeat&&!lab&&q.capped&&FactoryView.canOverclock(game.s)){
     activate('overclock');redraw();return false;
   }
   if(game.buy(i,amount,lab)){
     if(lab&&i===4&&!q.capped)banner('自动采购已开启，每秒最多购买 '+(1+2*game.s.sky.levels[17])+' 次','auto',2.15);
     return true;
   }
   if(!repeat){
     audio.cue('no');
     if(q.capped)banner('这项升级已经满级','cup',1.4);
     else{
       const gap=Math.ceil(q.cost-(lab?game.s.fish:game.s.money));
       banner('还差 '+short(gap)+(lab?' 鱼干，点奖杯交委托':' 金币'),lab?'fish':'coin',1.22);
     }
   }
   return false;
 }
 function downloadPhoto(){
   if(previewPending||ui.modal!=='photo')return;
   const index=game.s.festival.post;
   const out=view.snapshot(3);
   if(platform){
     platform.send('photo',out.toDataURL('image/png').split(',')[1]);return;
   }
   previewPending=true;
   out.toBlob(blob=>{
     previewPending=false;
     if(!blob){banner('生成图片失败，可用系统截图保留','camera');return}
     const url=host.URL.createObjectURL(blob);
     const link=doc.createElement('a');link.href=url;link.download='猫猫弹珠厂-'+FactoryFestival.scenes[index][0]+'-第'+(game.s.cycle+1)+'轮.png';
     doc.body.appendChild(link);link.click();link.remove();
     host.setTimeout(()=>host.URL.revokeObjectURL(url),6000);
     banner('已生成本地合影，请查看浏览器下载','camera',1.6);
   },'image/png');
 }
 function exportSave(){
   const data=save(false);
   if(platform){platform.send('export',data);return}
   const b=new host.Blob([data],{type:'application/json;charset=utf-8'});
   const a=doc.createElement('a');
   const url=host.URL.createObjectURL(b);a.href=url;
   const d=new Date(clock()),stamp=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
   a.download='猫猫弹珠厂-'+stamp+'.json';doc.body.appendChild(a);a.click();a.remove();
   host.setTimeout(()=>host.URL.revokeObjectURL(url),5000);
   banner('已生成本地存档文件','map',1.8);
 }
 const upload=doc.getElementById('restore');
 listen(upload,'change',async()=>{
   const file=upload.files?.[0];upload.value='';if(!file)return;
   try{
     if(file.size>1024*1024)throw Error('too big');
     const state=parse(await file.text());
     if(ui.modal!=='settings')return;
     ui.incoming=state;dialog('importConfirm');
   }catch(e){banner('存档格式不正确，原有进度已保留','lock',2.4)}
 });
 function screen(){
   if(platform){platform.send('fullscreen');return}
   try{
     const res=doc.fullscreenElement?doc.exitFullscreen():doc.documentElement.requestFullscreen();
     res?.catch(()=>banner('可以用 F11 切换浏览器全屏','expand',2));
   }catch(e){banner('可以用 F11 切换浏览器全屏','expand',2)}
 }
 function startOrder(k){
   if(!FactoryDiner.start(game,k===6?5:k,k===6))return;
   ui.mine=ui.toys=ui.town=false;ui.banner=null;bannerQueue=[];dialog();save();
 }
 function toyAction(a,b){
   if(FactoryToys.move(game,a,b)){ui.socket=-1;save()}
 }
 function useAbility(){
   const v=game.s.toys;
   if(FactoryToys.use(game)){stopControl();ui.town=ui.toys=false;save()}
   else banner(v.left?'技能生效中':'还需 '+Math.ceil((100-v.charge)/game.gears)+' 秒充满动力','power',1.2);
 }
 function beginRace(k){
   const R=FactoryRush,a=game.s.rush.active;
   if(game.s.diner.active||game.s.isles.flight||game.s.hatch.active||game.s.rail.trip||ui.round&&!ui.round.over)return;
   if(k==null){
     if(!a)return;
     R.prepare(game);
   }else if(!R.start(game,k))return;
   ui.rush=true;ui.round=null;ui.pond=ui.town=ui.toys=ui.mine=false;
   ui.banner=null;bannerQueue=[];dialog();save();audio.cue('express');
 }
 function aimRace(){
   const tower=game.s.rush.active?.phase==='tower';
   FactoryRush.lane(game,ui.mx<(tower?199:210)?0:ui.mx<(tower?341:330)?1:2);
 }
 function leaveCards(){
   const a=game.s.cards.run;
   if(a)C.pause(game,true);
   dialog();save();
   if(a&&a.phase!=='loss')banner('牌局已暂存，按 Tab 继续','post',1.8);
 }
 function afterCard(ok){
   if(!ok){audio.cue('no');return}
   ui.town=ui.pond=ui.mine=ui.toys=false;ui.banner=null;bannerQueue=[];
   dialog(C.playing(game.s)?null:'mail');save();
 }
 function enterQuest(){
   ui.pond=ui.mine=ui.town=ui.toys=false;
   ui.quest=true;ui.banner=null;ui.qPaused=false;bannerQueue=[];dialog();
   view.quest.open();save();syncAudio();
 }
 function exitQuest(){
   view.quest.close();ui.quest=false;ui.qPaused=false;
   ui.banner=null;bannerQueue=[];dialog();save();syncAudio();
 }
 function enterMill(page='mine'){
   const s=game.s;
   if(ui.titan||ui.rush||ui.round&&!ui.round.over||FactoryTour.busy(s)||s.isles.flight||s.rail.trip||s.diner.active||s.hatch.active){
     busyHint();return;
   }
   if(prepare?.('mill',()=>{enterMill(page);redraw()}))return;
   const live=C.playing(s),card=live||['cardRoom','mail','hand'].includes(ui.modal);
   ui.millFrom=ui.quest?'quest':card?'cardRoom':atBranch(ui.modal)?ui.modal:'';
   if(live)C.pause(game,true);
   ui.banner=null;bannerQueue=[];ui.millPaused=false;
   FactoryMill.enter(s);dialog('mill');view.mill.open(page);
   if(live)view.mill.notice('已暂存本单。离开园区后，可在快递大厅按 Tab 继续。');
   save();
 }
 function exitMill(target=''){
   if(target==='nextQuest'&&prepare?.('quest',()=>{exitMill(target);redraw()}))return;
   const dest=target==='nextQuest'?'quest':target==='nextCards'?'cardRoom':ui.millFrom;
   ui.millPaused=false;ui.millFrom='';ui.banner=null;bannerQueue=[];
   if(dest==='quest'){
     if(ui.quest){view.quest.invalidateBag();dialog()}else enterQuest();
     if(target==='nextQuest'){
       const id=game.s.mill.lastGear;
       view.quest.action(FactoryQuest.item(game.s.quest,id)?'q:loot:'+id:'q:go:gear');
     }
   }else{
     if(ui.quest){view.quest.close();ui.quest=false;ui.qPaused=false}
     dialog(dest||null);
   }
   save();
 }
 function millResult(result){
   if(['close','nextQuest','nextCards'].includes(result)){exitMill(result);return}
   if(result==='pause'){ui.millPaused=true;dialog('paused');return}
   if(result==='save'){save(true);return}
   if(result){audio.cue(result);dirtySince=.18}
 }
 function titanResult(result){
   if(result==='fight'||result==='panel'){
     dialog(result==='fight'?null:'titan');save();
     return;
   }
   if(result==='exit'){
     view.titan.exit();ui.banner=null;bannerQueue=[];dialog();save();return;
   }
   if(result&&result!=='choice')audio.cue(result);
   if(result)dirtySince=.18;
 }
 function seasonResult(result){
   if(result==='start'){afterCard(C.start(game,ui.pilot??game.s.cards.last));return}
   if(result==='close'){close();return}
   dirtySince=.22;
 }
 function freightResult(result){
   if(result==='close'){close();return}
   if(result)audio.cue(result);
   dirtySince=.22;
 }
 function activate(id){
   if(!id||id==='noop'||id==='board')return;
   if(prepare?.(id,()=>{activate(id);redraw()}))return;
   if(ui.modal==='mill'&&/^(mill|ms|mo):/.test(id)){millResult(view.mill.action(id));return}
   if(id==='mill'||id==='millPress'||id==='millForge'||id==='millOrders'||id==='millLab'){
     enterMill(({millPress:'press',millForge:'forge',millOrders:'orders',millLab:'lab'})[id]||'mine');return;
   }
   if(id==='spirits'){
     if(prepare?.('quest',()=>{activate(id);redraw()}))return;
     activate('quest');if(ui.quest)view.quest.action('q:spirits');return;
   }
   if(ui.titan&&(id.startsWith('titan:')||id.startsWith('tome:'))){
     titanResult(view.titan.action(id));return;
   }
   if(id.startsWith('supply:')&&ui.modal==='supply'){freightResult(view.supply.action(id));return}
   if(id.startsWith('season:')&&ui.modal==='cardSeason'){seasonResult(view.cards.season.action(id));return}
   if(ui.quest&&id.startsWith('q:')){
     if(id==='q:exit'){exitQuest();return}
     if(id==='q:full'){screen();return}
     if(id==='q:mute'){activate('mute');return}
     if(id==='q:save'){save(true);return}
     const result=view.quest.action(id);
     if(result==='mill:forge'){enterMill('forge');return}
     dirtySince=.4;return;
   }
   const onTour=FactoryTour.busy(game.s);
   if(onTour&&['isles','pond','egg','rail','town','toys','mine','arcade','rushMenu','diner','showMap','map','restart','prestige','mods','plugs','rushResume'].includes(id)){
     dialog('tour');return;
   }
   const busy=ui.rush||ui.round&&!ui.round.over||game.s.hatch.active||game.s.isles.flight||game.s.rail.trip||game.s.diner.active;
   if(id==='titan'){
     if(ui.quest||busy||onTour||C.playing(game.s)){busyHint();return}
     ui.town=ui.pond=ui.mine=ui.toys=false;ui.banner=null;bannerQueue=[];
     view.titan.open();dialog('titan');return;
   }
   if(id==='supply'){
     if(busy||onTour||C.playing(game.s)){busyHint();return}
     ui.banner=null;bannerQueue=[];view.supply.open();dialog('supply');dirtySince=.28;return;
   }
   if(id==='quest'){
     if(busy||onTour||C.playing(game.s)){busyHint();return}
     enterQuest();return;
   }
   if((busy||onTour||C.playing(game.s))&&atBranch(id)||(busy||onTour)&&['cardRoom','cardStart','cardResume'].includes(id)){busyHint();return}
   if(C.playing(game.s)&&!ui.modal&&['isles','pond','egg','rail','town','toys','mine','arcade','rushMenu','diner','showMap','map','restart','prestige','mods','plugs','rushResume','lab','jobs','skyMap','talents','stats','help','packing','tour','badges','cats','recipe'].includes(id)){
     dialog('hand');return;
   }
   const start=id.startsWith('begin')||id.startsWith('startRace')||['tourStart','tourNext','tourReplay','tourLoop','isleStart','isleLoop','startMeal','hatchNow','startTrain','lastRide'].includes(id);
   if((busy||onTour)&&start||busy&&['tour','tourResume'].includes(id)){
     audio.cue('no');return;
   }
   if(game.s.isles.flight&&['pond','egg','rail','town','toys','mine','arcade','rushMenu','diner','mods','plugs','map','showMap','restart','prestige'].includes(id)){
     dialog('isles');return;
   }
   if(game.s.hatch.active&&['pond','isles','rail','egg','diner','arcade','mine','town','rushMenu','toys','map','showMap','restart','prestige'].includes(id)){
     dialog('egg');return;
   }
   if(game.s.rail.trip&&['pond','isles','egg','rail','town','toys','mine','arcade','rushMenu','diner','map','showMap','restart','prestige'].includes(id)){
     dialog('paused');return;
   }
   if(game.s.diner.active&&['pond','isles','egg','rail','town','toys','mine','arcade','rushMenu','map','showMap','restart','prestige'].includes(id)){
     dialog('diner');return;
   }
   if(ui.rush&&!ui.modal&&['egg','rail','town','arcade','lab','jobs','map','showMap','stats','skyMap','mods','cats'].includes(id)){
     if(id==='arcade')dialog('rushMenu');
     else if(id==='jobs')dialog(id);
     return;
   }
   if(ui.round&&!ui.round.over&&!ui.modal&&['egg','rail','town','arcade','lab','jobs','map','showMap','help','stats','settings','skyMap','mods','cats'].includes(id)){
     if(id==='arcade')dialog('stopRound');
     else if(id==='settings'||id==='help')dialog(id);
     return;
   }
   if(ui.pond&&['town','mine','toys','factory','hatchNow','startTrain','isleStart','isleLoop','startMeal','lab','skill','applyScheme'].includes(id))ui.pond=false;
   if(!id.startsWith('buy')&&!id.startsWith('job')&&!['drop','close','outside'].includes(id))audio.cue('click');
   switch(id){
    case 'outside':case 'backWindow':close(true);break;
    case 'close':close();break;
    case 'back':close(true);break;
    case 'shop':ui.tab=0;break;
    case 'photo':dialog('photo');break;
    case 'downloadPhoto':downloadPhoto();break;
    case 'lastRide':
      if(FactoryFestival.start(game)){ui.banner=null;bannerQueue=[];dialog('lastRide');audio.cue('express')}
      break;
    case 'firework':if(!game.parade.held)FactoryFestival.shoot(game,ui.mx,ui.my);break;
    case 'rideNext':if(game.parade.held){game.parade.held=false;syncAudio()}else{FactoryFestival.next(game);save()}break;
    case 'holdRide':game.parade.held=!game.parade.held;syncAudio();break;
    case 'rideQuit':dialog('photo');save();break;
    case 'draft':case 'draftLineup':case 'draftShelf':if(!C.playing(game.s))dialog(id);break;
    case 'draftDelegate':game.s.draft.auto=!game.s.draft.auto;D.delegate(game);save();break;
    case 'draftAgain':if(D.redraw(game))save();break;
    case 'draftPass':if(D.pass(game,ui.heir)){audio.cue('reward');save()}break;
    case 'normalRoute':ui.goldRoute=false;break;
    case 'goldRoute':ui.goldRoute=game.s.draft.medals[ui.newRoute]<D.grades;break;
    case 'dropGold':if(game.s.draft.grade&&ui.modal==='map')dialog('dropGold');break;
    case 'keepNormal':
      if(ui.modal==='dropGold'&&D.cancel(game)){
        dialog();save();banner('已转为普通班，保留金币和车间进度','factory');
      }
      break;
    case 'industry':case 'branchPerks':case 'branchHelp':case 'overclock':dialog(id);break;
    case 'branchBulk':if(!I.bulk(game))audio.cue('no');break;
    case 'branchPolicy':game.s.industry.opt=(game.s.industry.opt+1)%4;save();break;
    case 'branchAuto':case 'branchAssist':{
      const key=id==='branchAuto'?'auto':'assist',v=game.s.industry;
      if(game.industrySize>=(key==='auto'?15:560)){v[key]=!v[key];audio.cue('switch',{on:v[key]});save()}
      break;
    }
    case 'brand':I.trademark(game);break;
    case 'cardRoom':case 'hand':case 'deck':case 'relicCase':case 'inkShop':case 'library':
    case 'thin':case 'relicBook':case 'cardHelp':case 'scrapRun':dialog(id);break;
    case 'cardSeason':ui.seasonParent=ui.modal||'hand';dialog('cardSeason');break;
    case 'openStyles':dialog('inkShop');ui.inkStyles=true;break;
    case 'inkStyles':case 'inkCommon':ui.inkStyles=id==='inkStyles';break;
    case 'studyUp':case 'styleFit':{
      if(ui.modal==='inkShop'&&ui.inkStyles&&(id==='studyUp'?C.study(game,ui.studyPick):C.fitPlate(game,ui.studyPick))){
        audio.cue(id==='studyUp'?'upgrade':'switch',{lab:true,on:true});save();
      }
      break;
    }
    case 'cardBack':close(true);break;
    case 'cardAway':leaveCards();break;
    case 'cardAuto':{
      const v=game.s.cards;v.auto=!v.auto;audio.cue('switch',{on:v.auto});save();break;
    }
    case 'cardStart':afterCard(C.start(game,ui.pilot??game.s.cards.last));break;
    case 'cardResume':afterCard(C.pause(game,false));break;
    case 'skipCard':afterCard(C.choice(game,-1));break;
    case 'previewCards':ui.cardPreview=!!C.alternate(game.s.cards.run);break;
    case 'cancelCards':ui.cardPreview=false;break;
    case 'acceptCards':if(ui.cardPreview)afterCard(C.exchange(game));break;
    case 'temper':afterCard(C.choice(game,ui.pickCard));break;
    case 'removeCard':game.shopRemoval=ui.pickCard;afterCard(C.choice(game,4));game.shopRemoval=-1;break;
    case 'endRun':case 'returnFactory':{
      if(ui.modal!=='scrapRun'&&!['loss','win'].includes(game.s.cards.run?.phase))break;
      game.s.cards.run=null;game.refresh();game.motion();game.changeDelay=3.5;
      dialog(id==='endRun'?'cardRoom':null);save();break;
    }
    case 'relicNext':case 'relicPrev':ui.relicPage=id==='relicNext'?1:0;break;
    case 'pageBack':case 'pageNext':{
      const n=ui.modal==='library'?C.pool.length:game.s.cards.run.deck.length;
      ui.cardPage=clamp(ui.cardPage+(id==='pageBack'?-1:1),0,Math.ceil(n/12)-1);ui.pickCard=ui.cardPage*12;break;
    }
    case 'packing':case 'warehouses':case 'assembly':dialog(id);break;
    case 'undoBelts':case 'resetBelts':FactoryBelts.reset(game,id==='undoBelts');save();break;
    case 'makeBelts':FactoryBelts.automate(game);save();break;
    case 'hintBelts':FactoryBelts.hint(game);break;
    case 'prevBelt':case 'nextBelt':
      if(FactoryBelts.select(game,game.s.belts.index+(id==='nextBelt'?1:-1)))save();
      break;
    case 'autoBelts':{
      const v=game.s.belts,n=FactoryBelts.count(v);
      if(n>0&&n<24){v.auto=!v.auto;audio.cue('switch',{on:v.auto});save()}
      break;
    }
    case 'tour':case 'tourPrizes':case 'tourDiscard':dialog(id);break;
    case 'tourStart':case 'tourLoop':case 'tourReplay':case 'tourNext':case 'tourResume':{
      const k=id==='tourNext'?game.tourResult.k+1:id==='tourReplay'?game.tourResult.k:ui.floatId;
      if(id==='tourResume'?FactoryTour.pause(game,false):FactoryTour.start(game,k,id==='tourLoop')){
        ui.pond=ui.mine=ui.town=ui.toys=false;ui.banner=null;bannerQueue=[];dialog();save();
      }
      break;
    }
    case 'tourForget':
      if(ui.modal==='tourDiscard'){game.s.tour.trip=null;game.changeDelay=3.5;dialog('tour');save()}
      break;
    case 'tourPause':FactoryTour.pause(game,true);dialog();save();banner('巡演已暂存，按回车可继续','blossom',1.8);break;
    case 'lineAuto':{
      const v=game.s.talents;
      if(ui.modal==='talents'&&v.saved.some(Boolean)){v.auto=!v.auto;ui.planReplace=-1;audio.cue('switch',{on:v.auto});save()}
      break;
    }
    case 'talents':ui.specialty=-1;dialog('talents');break;
    case 'dayRules':ui.workTip=game.s.stage;dialog('dayRules');break;
    case 'pond':
      if(ui.rush||ui.round)return;
      stopControl();ui.pond=true;ui.town=ui.mine=ui.toys=false;ui.banner=null;bannerQueue=[];
      FactoryPond.prepare(game);save();break;
    case 'leavePond':ui.pond=false;stopControl();ui.banner=null;bannerQueue=[];save();break;
    case 'pondTown':ui.pond=false;activate('town');break;
    case 'fishBook':dialog('fishBook');break;
    case 'cast':FactoryPond.cast(game);break;
    case 'rodUp':if(FactoryPond.improve(game)){audio.cue('reward');save()}break;
    case 'guideNav':dialog('help');ui.guidePage=1;break;
    case 'handbook':platform?.handbook?.open();break;
    case 'factory':dialog();ui.pond=ui.mine=ui.toys=ui.town=false;break;
    case 'badges':case 'wardrobe':case 'isles':case 'skyPrizes':dialog(id);break;
    case 'isleStart':case 'isleLoop':case 'isleNext':case 'isleRetry':{
      const k=id==='isleRetry'?game.airmail.k:id==='isleNext'?game.airmail.k+1:ui.isle;
      if(FactoryIsles.start(game,k,id==='isleLoop')){
         ui.mine=ui.toys=ui.town=false;ui.banner=null;bannerQueue=[];dialog();save();
      }break;
    }
    case 'returnAir':FactoryIsles.cancel(game);dialog('isles');save();break;
    case 'slowAir':if(!FactoryIsles.focus(game))audio.cue('no');break;
    case 'recipe':case 'colorBook':dialog(id);break;
    case 'mixEquip':
      if(FactoryRecipe.choose(game,ui.pigment,ui.mixSlot)){audio.cue('reward');save()}
      break;
    case 'mixToggle':game.s.recipe.auto=!game.s.recipe.auto;save();break;
    case 'mixUpgrade':
      if(FactoryRecipe.improve(game,ui.pigment)){audio.cue('upgrade',{lab:true});save()}break;
    case 'jukebox':dialog('jukebox');break;
    case 'bgUp':case 'bgDown':case 'fxUp':case 'fxDown':case 'quietFX':case 'followSong':adjustRadio(id);break;
    case 'egg':dialog('egg');break;
    case 'friendEquip':case 'takeFriend':
      if(FactoryHatch.choose(game,ui.friend)){
        save();audio.cue('cat');if(id==='takeFriend')dialog();
      }break;
    case 'hatchNow':
      if(FactoryHatch.start(game,ui.friend)){
        ui.mine=ui.toys=ui.town=false;ui.banner=null;bannerQueue=[];dialog();save();
      }break;
    case 'hatchStop':
      if(game.s.hatch.active){
        ui.friend=game.s.hatch.active.i;game.s.hatch.active=null;dialog('egg');save();
      }break;
    case 'rushFast':FactoryRush.finishFast(game);break;
    case 'rushMenu':case 'candyShop':case 'rushAbandon':dialog(id);break;
    case 'rushExit':
      ui.rush=false;dialog();save();banner('已保留飞车进度，下次按 J 继续','run',1.6);break;
    case 'rushResume':beginRace();break;
    case 'rushDiscard':
      if(ui.modal==='rushAbandon'){
        game.s.rush.active=null;game.race=null;ui.rush=false;dialog('rushMenu');save();
      }break;
    case 'rail':case 'trains':case 'skyMap':case 'manager':dialog(id);break;
    case 'skyBuy':
      if(FactorySky.buy(game,ui.node+ui.skyTab*7))save();
      break;
    case 'skyRefund':
      FactorySky.reset(game,ui.skyTab);audio.cue('switch',{on:false});save();break;
    case 'exchange':
      if(FactorySky.ascend(game)){audio.cue('reward');save()}
      break;
    case 'motorChart':ui.skyTab=2;ui.node=0;dialog('skyMap');break;
    case 'labJump':dialog();activate('lab');break;
    case 'sky':{
      const r=game.s.rail;
      r.skies=(r.skies+2)%5-1;save();break;
    }
    case 'prevLetter':case 'nextLetter':
      ui.page=clamp(ui.page+(id==='prevLetter'?-1:1),0,Math.min(11,game.s.rail.chapter));break;
    case 'currentLetter':ui.page=Math.min(11,game.s.rail.chapter);break;
    case 'repair':
      if(ui.page===game.s.rail.chapter&&FactoryRail.claim(game)){
        ui.page=Math.min(11,game.s.rail.chapter);save();ui.banner=null;
        ui.stamp={at:timer,id:game.s.rail.chapter-1};
      }break;
    case 'objective':{
      const task=FactoryRail.chapters[game.s.rail.chapter];
      if(!task)return;
      dialog();ui.pond=ui.town=ui.toys=ui.mine=false;
      if(task.go==='port'){activate('town');dialog('harbor')}
      else if(task.go!=='factory')activate(task.go);
      break;
    }
    case 'startTrain':
      if(FactoryRail.launch(game,ui.trainPick??0)){
        ui.town=ui.toys=ui.mine=false;dialog();ui.banner=null;bannerQueue=[];save();
      }break;
    case 'lab':ui.tab=1;ui.mine=ui.town=ui.toys=false;break;
    case 'mine':case 'leaveMine':
      ui.mine=id==='mine'?!ui.mine:false;
      if(ui.mine){
        ui.town=ui.toys=false;
        if(!game.shaft)FactoryMine.prepare(game);
        game.s.mine.opened=true;
      }
      stopControl();save();ui.banner=null;break;
    case 'fossils':dialog('fossils');break;
    case 'strike':if(!FactoryMine.strike(game))audio.cue('no');break;
    case 'mineAuto':
      if(game.s.mine.foes){game.s.mine.auto=!game.s.mine.auto;save()}
      break;
    case 'toys':case 'leaveToys':
      ui.toys=id==='toys'?!ui.toys:false;
      if(ui.toys){ui.mine=false;game.s.toys.opened=true;ui.socket=-1;ui.town=false;save()}
      stopControl();ui.banner=null;break;
    case 'toyBook':dialog('toyBook');break;
    case 'skill':case 'skillGo':useAbility();break;
    case 'toyBuy':case 'toyFill':
      if(FactoryToys.purchase(game,ui.crate,id==='toyFill'?4:1)){ui.socket=-1;save()}
      break;
    case 'mergeAll':{
      const p=FactoryToys.pair(game.s.toys);
      if(p)toyAction(...p);break;
    }
    case 'autoToy':
      if(game.s.toys.best>=8){game.s.toys.auto=!game.s.toys.auto;save()}break;
    case 'town':case 'leaveTown':
      ui.mine=ui.toys=false;ui.town=id==='town'?!ui.town:false;
      if(ui.town){game.s.village.visited=true;ui.plot=0;save()}
      stopControl();ui.banner=null;break;
    case 'workers':case 'harbor':case 'diner':dialog(id);break;
    case 'startMeal':startOrder(ui.order);break;
    case 'nextMeal':startOrder(game.lastMeal.k+1);break;
    case 'againMeal':startOrder(game.lastMeal.tour?6:game.lastMeal.k);break;
    case 'endMeal':
      game.s.diner.active=null;game.serving=null;dialog('diner');save();break;
    case 'build':if(FactoryVillage.build(game,ui.plot))save();break;
    case 'unassign':if(FactoryVillage.assign(game,ui.plot,-1)){save();dialog()}break;
    case 'unload':if(FactoryVillage.unload(game))save();break;
    case 'pause':togglePause();break;
    case 'settings':case 'help':case 'jobs':case 'stats':case 'cats':case 'reset':case 'prestige':dialog(id);break;
    case 'mute':changePref('sound');if(game.s.prefs.sound)audio.cue('click');break;
    case 'screen':screen();break;
    case 'showMap':dialog('map');break;
    case 'mods':case 'plugs':dialog(id);break;
    case 'holdCat':game.s.team.focus=!game.s.team.focus;save();break;
    case 'snack':if(FactoryTeam.snack(game)){audio.cue('cat');save()}break;
    case 'wipeScheme':ui.draft=[];break;
    case 'socketPlus':if(FactoryPlugs.addSlot(game)){audio.cue('reward');save()}break;
    case 'applyScheme':
      FactoryPlugs.save(game,ui.scheme,ui.draft);
      dialog();ui.pond=ui.mine=ui.toys=ui.town=false;save();
      banner('已装上 '+ui.draft.length+' 枚配件','wrench',1.6);break;
    case 'map':
      if(game.end)dialog('prestige');
      else if(game.done&&game.s.stage===game.s.cleared-1&&game.s.stage<5)game.travel(game.s.stage+1);
      else dialog('map');
      break;
    case 'lock':toggleLock(game.nearestGate(game.aim));break;
    case 'auto':changePref('auto');break;
    case 'arcade':case 'skins':case 'stopRound':dialog(id);break;
    case 'dropRound':ui.round=null;dialog('arcade');break;
    case 'playfield':break;
    case 'advance':changePref('advance');break;
    case 'drop':game.catchDrop();break;
    case 'allJobs':game.redeemAll();break;
    case 'restart':
      if(ui.modal==='prestige'&&game.restart(ui.newRoute,ui.goldRoute?D.next(game.s.draft,ui.newRoute):0)){
        ui.tab=0;ui.quantity=0;dialog();save();
        if(game.s.draft.grade)banner(D.routes[game.s.line][0]+'  ·  '+D.routes[game.s.line][2]+'，每次 +5','star',3,null,true);
      }
      break;
    case 'title':
      if(platform&&ui.modal==='settings')platform.returnTitle(save(false));break;
    case 'save':save(true);break;
    case 'import':if(platform)platform.send('import');else upload.click();break;
    case 'export':exportSave();break;
    case 'erase':
      if(ui.modal==='reset'){
        const fresh=FactoryGame.defaults();fresh.prefs={...game.s.prefs,auto:false};
        ui.round=null;dialog();init(fresh,false);ui.tab=ui.quantity=0;
        try{storage?.removeItem(FALLBACK)}catch(e){}
        save(false,false);banner('新车间开工啦','flag');
      }break;
    case 'load':
      if(ui.modal==='importConfirm'&&ui.incoming){
        const incoming=ui.incoming;ui.round=null;dialog();init(incoming,false);ui.tab=ui.quantity=0;
        save(false,true,true);banner('进度已导入','map');
      }break;
    default:
      if(id.startsWith('pref:'))changePref(id.slice(5));
      else if(id.startsWith('draftPick')){
        if(D.choose(game,+id.slice(-1))){if(!game.s.draft.held)dialog(ui.draftFrom==='prestige'?'prestige':null);save()}
      }
      else if(id.startsWith('draftView'))ui.heir=+id.slice(9);
      else if(id.startsWith('draftStyle')){game.s.draft.focus=+id.slice(-1);save()}
      else if(id.startsWith('branchShow'))ui.branchId=+id.slice(10);
      else if(id.startsWith('street')){ui.street=+id.slice(-1);ui.branchId=ui.street*6}
      else if(id.startsWith('branchQty'))ui.branchQty=+id.slice(-1);
      else if(id.startsWith('branchBuy')||id.startsWith('clockBuy')){
        const over=id.startsWith('clock'),k=+id.slice(over?8:9);
        if(!over)ui.branchId=k;
        if(!I.buy(game,k,[1,10,Infinity][ui.branchQty],over))audio.cue('no');
      }
      else if(id.startsWith('shipOrder'))afterCard(C.dispatch(game,+id.slice(-1)));
      else if(id.startsWith('prizePick'))afterCard(C.choice(game,+id.slice(-1)));
      else if(id.startsWith('combine'))afterCard(C.choice(game,+id.slice(-1),true));
      else if(id.startsWith('castCard')){
        if(!C.use(game,+id.slice(-1)))audio.cue('no');
        else if(ui.modal==='hand')dialog();
      }
      else if(id.startsWith('stylePick')&&ui.modal==='inkShop')ui.studyPick=+id.slice(-1);
      else if(id.startsWith('crewDeck'))ui.pilot=+id.slice(-1);
      else if(id.startsWith('viewCard'))ui.pickCard=Number(id.slice(8));
      else if(id.startsWith('foilUp')){if(C.improve(game,+id.slice(-1))){audio.cue('upgrade',{lab:true});save()}}
      else if(id.startsWith('planAt')){if(FactoryBelts.select(game,+id.slice(6)))dialog('packing')}
      else if(id.startsWith('lineUp')){if(FactoryBelts.improve(game,+id.slice(-1))){audio.cue('upgrade',{lab:true});save()}}
      else if(id.startsWith('tourRow'))ui.floatId=6*(+id.slice(-1))+ui.floatId%6;
      else if(id.startsWith('tourFloat')){ui.floatId=Number(id.slice(9));game.s.tour.pick=ui.floatId}
      else if(id.startsWith('tourTrail')){
        const j=+id.slice(-1),v=game.s.tour;
        if(FactoryTour.decorated(v,j)===6){v.trail=v.trail===j?-1:j;save()}
      }
      else if(id.startsWith('specialize')){ui.specialty=+id.slice(-1);dialog('talents')}
      else if(id.startsWith('mechanic')&&ui.modal==='talents'){ui.mechanic=+id.slice(-1);ui.planReplace=-1}
      else if(id.startsWith('master')&&ui.modal==='talents'){
        const [k,j]=id.slice(-2).split('').map(Number);
        ui.techRow=k;ui.techSide=j;
        if(FactoryTalents.setMaster(game,k,j+1)){audio.cue('upgrade',{lab:true});save()}
      }
      else if(id.startsWith('recordLine')&&ui.modal==='talents'){
        const k=+id.slice(-1),v=game.s.talents;
        if(v.saved[k]&&ui.planReplace!==k)ui.planReplace=k;
        else if(FactoryTalents.record(game.s,k)){ui.planReplace=-1;audio.cue('reward');save()}
      }
      else if(id.startsWith('recallLine')&&ui.modal==='talents'){
        if(FactoryTalents.recall(game.s,+id.slice(-1))){game.refresh();game.motion();ui.planReplace=-1;audio.cue('clear');save()}
      }
      else if(id.startsWith('fork')){
        if(FactoryTalents.equip(game,+id[4],+id[5])){audio.cue('upgrade',{lab:true});ui.specialty=-1;save()}
      }
      else if(id.startsWith('loadout')){
        if(FactoryTalents.layout(game,+id.slice(-1))){audio.cue('clear');ui.specialty=-1;save()}
      }
      else if(id.startsWith('track')||id.startsWith('volume'))adjustRadio(id);
      else if(id.startsWith('islePick'))ui.isle=+id.slice(8);
      else if(id.startsWith('mixSlot')){
        const k=+id.slice(-1);
        if(k<FactoryRecipe.slots(game.s)){ui.mixSlot=k;if(game.s.recipe.slots[k]>=0)ui.pigment=game.s.recipe.slots[k]}
        else banner('累计落袋 1000 颗即可装入第二种彩珠','lock',1.5);
      }
      else if(id.startsWith('pigment'))ui.pigment=+id.slice(-1);
      else if(id.startsWith('blend')){
        const s=game.s,p=FactoryRecipe.pairs[Number(id.slice(5))];
        if(FactoryRecipe.unlocked(s,p[2])&&FactoryRecipe.unlocked(s,p[3])){
          s.recipe.slots=p.slice(2);s.recipe.auto=true;
          s.recipe.timer=Math.min(s.recipe.timer,FactoryRecipe.period(s.recipe)-1);
          save();dialog('recipe');audio.cue('reward');
        }else banner('先解锁'+p.slice(2).filter(k=>!FactoryRecipe.unlocked(s,k)).map(k=>FactoryRecipe.types[k][0]).join('和')+'珠','lock',1.4);
      }
      else if(id.startsWith('friend'))ui.friend=Number(id.slice(6));
      else if(id.startsWith('candyBuy')){if(FactoryRush.buy(game,+id.slice(-1))){audio.cue('upgrade',{lab:true});save()}}
      else if(id.startsWith('startRace'))beginRace(+id.slice(-1));
      else if(id.startsWith('pickCard'))FactoryRush.choose(game,+id.slice(-1));
      else if(id.startsWith('raceLane'))FactoryRush.lane(game,+id.slice(-1));
      else if(id.startsWith('cabinet')){
        ui.skinPage=+id.slice(-1);const n=FactoryArcade.skinId(game.s);
        ui.skinPreview=Math.floor(n/16)===ui.skinPage?n:ui.skinPage*16;
      }
      else if(id.startsWith('skyTab')){ui.skyTab=Number(id.slice(6));ui.node=0}
      else if(id.startsWith('skyNode'))ui.node=Number(id.slice(7));
      else if(id.startsWith('priority')){game.s.sky.priority=Number(id.slice(8));save()}
      else if(id.startsWith('ai')){
        const index=Number(id.slice(2)),v=game.s.sky;v.prefs[index]=!v.prefs[index];save();
      }
      else if(id.startsWith('photoScene')){game.s.festival.post=+id.slice(-1);save()}
      else if(id.startsWith('workTip'))ui.workTip=+id.slice(-1);
      else if(id.startsWith('castLane')){FactoryPond.aim(game,+id.slice(-1));FactoryPond.cast(game)}
      else if(id.startsWith('lake')){if(FactoryPond.change(game,+id.slice(-1)))save()}
      else if(id.startsWith('fishHere')){if(FactoryPond.change(game,+id.slice(-1))){dialog();save()}}
      else if(id.startsWith('fishIndex'))ui.fishIndex=Number(id.slice(9));
      else if(id.startsWith('badgeTab'))ui.badgeTab=Number(id.slice(8));
      else if(id.startsWith('lacquer')){
        const k=Number(id.slice(7));ui.paintId=k;
        if(FactoryBadges.apply(game.s,k)){audio.cue('reward');save()}
      }
      else if(id.startsWith('musicPage'))ui.recordPage=Number(id.slice(9));
      else if(id.startsWith('manual')){ui.guidePage=Number(id.slice(6));ui.navFocus=-1}
      else if(id.startsWith('jump:')){
        if(ui.rush||ui.round||C.playing(game.s)||FactoryTour.busy(game.s)||game.s.diner.active||game.s.isles.flight||game.s.hatch.active||game.s.rail.trip){busyHint();return}
        dialog();ui.pond=ui.mine=ui.toys=ui.town=false;
        activate(id.slice(5));
      }
      else if(id.startsWith('scheme')){
        FactoryPlugs.save(game,ui.scheme,ui.draft);
        ui.scheme=Number(id.slice(6));
        ui.draft=game.s.plugs.boards[FactoryPlugs.index(game.s)][ui.scheme].map(a=>a.slice());
        save();
      }
      else if(id.startsWith('pattern')){ui.draft=FactoryPlugs.auto(game,Number(id.slice(7)))}
      else if(id.startsWith('tool')){
        const k=Number(id.slice(4)),n=FactoryPlugs.parts[k].need;
        if(n<=game.s.unlocked)ui.tool=k;
        else banner('通过 '+n+' 座日班车间即可使用','lock',1.3);
      }
      else if(id.startsWith('peg')){
        const p=Number(id.slice(3)),i=ui.draft.findIndex(a=>a[0]===p);
        if(i>=0){
          if(ui.draft[i][1]===ui.tool)ui.draft.splice(i,1);
          else ui.draft[i][1]=ui.tool;
        }else if(ui.draft.length<FactoryPlugs.sockets(game.s))ui.draft.push([p,ui.tool]);
        else banner('位置已满，可以换装或扩建位置','wrench',1.4);
      }
      else if(id.startsWith('letter'))ui.page=clamp(Number(id.slice(6)),0,Math.min(11,game.s.rail.chapter));
      else if(id.startsWith('trainPick'))ui.trainPick=Number(id.slice(9));
      else if(id.startsWith('mineBuy')){
        if(FactoryMine.buy(game,Number(id.slice(7))))save();else audio.cue('no');
      }
      else if(id.startsWith('slot')){
        const b=Number(id.slice(4));
        if(ui.socket===b)ui.socket=-1;
        else if(ui.socket<0)ui.socket=game.s.toys.slots[b]?b:-1;
        else toyAction(ui.socket,b);
      }
      else if(id.startsWith('crate')){
        const j=Number(id.slice(5));
        if(j<FactoryToys.offers(game.s.toys).length)ui.crate=j;
        else banner('合成 '+(FactoryToys.bench[j].level+1)+' 级玩具后开放','key',1.4);
      }
      else if(id.startsWith('ability')){
        const j=Number(id.slice(7)),ability=FactoryToys.skills[j];
        if(FactoryToys.choose(game,j)){audio.cue('chime',{count:j});save()}
        else banner(game.s.toys.left?'等本次技能结束后就能切换':'合出 '+ability.unlock+' 级玩具后解锁','key',1.4);
      }
      else if(id.startsWith('order')){
        const k=Number(id.slice(5)),d=game.s.diner;
        if(k<=FactoryDiner.maxIndex(d)||k===6&&FactoryDiner.stars(d)===18)ui.order=k;
        else banner('上一桌拿到一星即可解锁','lock',1.4);
      }
      else if(id.startsWith('plot'))ui.plot=Number(id.slice(4));
      else if(id.startsWith('depart')){if(FactoryVillage.embark(game,Number(id.slice(6))))save()}
      else if(id.startsWith('route')){
        ui.newRoute=Number(id.slice(5));
        if(game.s.draft.medals[ui.newRoute]>=D.grades)ui.goldRoute=false;
      }
      else if(id.startsWith('crewTab'))ui.crewLine=Number(id.slice(7));
      else if(id.startsWith('crew')){
        if(FactoryVillage.assign(game,ui.plot,Number(id.slice(4)))){save();dialog()}
        else banner('先在车间遇见这位工头','lock',1.4);
      }
      else if(id.startsWith('intro')){
        ui.choice=Number(id.slice(5));dialog('intro');
      }else if(id.startsWith('begin')){
        const k=Number(id.slice(5));
        ui.pond=ui.mine=ui.town=ui.toys=false;ui.round=new FactoryArcade.Round(k,(name,v)=>audio.cue('arcade',{name,v}));
        dialog();ui.banner=null;bannerQueue=[];
      }else if(id.startsWith('skin')){
        const n=Number(id.slice(4));
        if(FactoryArcade.owns(game.s,n)){game.s.skin=n;audio.cue('reward');save()}
        else banner('解锁条件 · '+FactoryArcade.skins[n][1],'lock',1.5);
      }
      else if(id.startsWith('mod')){
        const k=Number(id.slice(3));
        if(!game.equip(k)){
          if(game.s.unlocked<=k)banner('完成'+stops[k].name+'后解锁','lock',1.45);
          else banner('两个槽位都满了，先点已装的零件将它卸下','wrench',2.2);
        }else save();
      }
      else if(id.startsWith('buy'))purchase(Number(id[3]));
      else if(id.startsWith('job'))game.redeem(+id[3]);
      else if(id.startsWith('count'))ui.quantity=clamp(+id[5],0,2);
      else if(id.startsWith('cat')){
        let k=Number(id.slice(3));
        if(FactoryTeam.change(game,k)){audio.cue('cat');save()}
        else banner('抵达'+FactoryGame.lines[Math.floor(k/6)][k%6].name+'后解锁','lock',1.4);
      }else if(id.startsWith('go')){
        const w=+id[2];
        if(w===game.s.stage||game.travel(w)){dialog();save()}
        else banner('完成上一座车间后解锁','lock',1.3);
      }
   }
 }
 function setCoords(e){
   const r=rect||(rect=canvas.getBoundingClientRect());
   ui.mx=(e.clientX-r.left)*800/r.width;ui.my=(e.clientY-r.top)*450/r.height;
   return view.hit(ui.mx,ui.my);
 }
 function steer(x){
   game.lockGate(-1);game.aimAt(x);game.manual=1.6;aimPreview=null;
 }
 function toggleLock(k,force=false){
   const key=game.s.lock===k&&!force?-1:k;
   game.lockGate(key);game.manual=1.4;aimPreview=null;
   audio.cue('click');
   if(!force||key<0)banner(key>=0?'锁定'+['左','中','右'][key]+'门，左键恢复跟随':'恢复自由瞄准','pin',1.22);
 }
 function move(e){
   if(platform?.leaving)return;
   if(ui.modal==='help'&&ui.guidePage===1)ui.navFocus=-1;
   const a=setCoords(e);
   if(ui.modal==='packing'&&mousePressed&&game.bench?.drawing&&a?.id.startsWith('belt:')){
     FactoryBelts.move(game,+a.id.slice(5));return;
   }
   if(ui.modal)return;
   if(ui.pond||ui.quest)return;
   if(FactoryTour.busy(game.s)&&game.s.tour.trip.act>0){if(a?.id==='tourCart')game.s.tour.trip.aim=ui.mx;return}
   if(ui.rush){if(a?.id==='raceField')aimRace();return}
   if(ui.mine){if(ui.boardHeld||a?.id==='shaft')game.shaft.target=clamp(ui.mx,61,479);return}
   if(ui.round){if(a?.id==='playfield')ui.round.aim(ui.mx-36,ui.my-77);return}
   if(ui.toys){
     const g=ui.grab;
     if(g&&Math.hypot(ui.mx-g.x,ui.my-g.y)>5){g.moved=true;ui.socket=g.from}
     return;
   }
   if(ui.boardHeld)steer(ui.mx);
   else if(a?.id==='board'&&!mousePressed&&game.s.lock<0){
     // Ignore fast pointer crossings on the way to the shop. A short dwell
     // commits the destination. Drag to track continuously.
     aimPreview=ui.mx;aimDelay=.068;
   }else aimPreview=null;
 }
 const staticDialog=new Set(['help','settings','jobs','stats','stopRound','cardHelp','reset','importConfirm','away','paused','relicBook','relicCase']);
 function drawState(){
   const a=view.hit(ui.mx,ui.my);
   return [ui.modal,a?.id||'',ui.down,ui.storageFailed,ui.savedFlash>0,ui.guidePage,ui.navFocus,ui.relicPage].join('|');
 }
 function redraw(){
   const focus=view.paint(timer);
   previousDraw=staticDialog.has(ui.modal)&&!ui.banner&&!ui.feedback?drawState():'';
   const cursor=ui.boardHeld||ui.grab?.moved?'grabbing':['board','shaft'].includes(focus?.id)?'crosshair':focus?.pointer?'pointer':'default';
   if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor;
 }
 listen(host,'resize',()=>{
   rect=null;clearTimeout(resizeTimer);
   resizeTimer=setTimeout(()=>{if(game&&r.fit(game.s.prefs,host.devicePixelRatio||1))redraw()},95);
 });
 function mailKey(code,shift){
   const a=game.s.cards.run;
   if(!a||ui.modal!=='mail')return false;
   const enter=code==='Enter'||code==='NumpadEnter',j=/^(Digit|Numpad)[1-5]$/.test(code)?+code.slice(-1)-1:-1;
   if(ui.cardPreview){
     if(code==='KeyR')activate('cancelCards');
     else if(enter)activate('acceptCards');
     return !['KeyM','KeyF'].includes(code);
   }
   if(a.phase!=='forge'&&code==='KeyB'){activate('deck');return true}
   if(a.phase!=='forge'&&code==='KeyK'){activate('relicCase');return true}
   if(code==='KeyR'&&a.phase==='pick'){activate('previewCards');return true}
   if(j<0&&!enter)return false;
   // Ignore leftover play keys as the order transitions to its reward.
   if(timer<ui.mailReady)return true;
   if(a.phase==='map'){
     const list=C.route(a),room=list[enter&&list.length===1?0:j];
     if(room!==undefined)activate('shipOrder'+room);
   }else if(['pick','event','relic'].includes(a.phase)&&j>=0&&j<3){
     if(!shift||a.phase==='pick')activate((shift?'combine':'prizePick')+j);
   }else if(a.phase==='forge'&&enter)activate('temper');
   else if(a.phase==='retry'&&enter)activate('prizePick0');
   return true;
 }
 function menuBrowse(code){
   const md=ui.modal,run=game.s.cards.run;
   const dx=code==='ArrowRight'?1:code==='ArrowLeft'?-1:0;
   const dy=code==='ArrowDown'?1:code==='ArrowUp'?-1:0;
   const page=code==='PageDown'?1:code==='PageUp'?-1:0;
   if(!md||!dx&&!dy&&!page)return false;
   if(md==='library'||md==='deck'||md==='thin'||md==='mail'&&run?.phase==='forge'){
     const n=md==='library'?C.pool.length:run.deck.length;
     if(page){
       const next=clamp(ui.cardPage+page,0,Math.ceil(n/12)-1);
       if(next!==ui.cardPage)ui.pickCard=Math.min(n-1,next*12+ui.pickCard%12);
     }else ui.pickCard=clamp(ui.pickCard+dx+dy*3,0,n-1);
     ui.cardPage=Math.floor(ui.pickCard/12);return true;
   }
   if(md==='relicCase'||md==='relicBook'){
     const n=md==='relicBook'?C.relics.length:run.relics.length;
     ui.relicPage=clamp(ui.relicPage+(dx||dy||page),0,Math.max(0,Math.ceil(n/18)-1));return true;
   }
   if(md==='cardRoom'&&!run){
     const n=C.pilots.length;
     ui.pilot=((ui.pilot??game.s.cards.last)+n+(dx||4*(dy||page)))%n;
     return true;
   }
   if(md==='badges'||md==='jukebox'||md==='help'&&page){
     const key=md==='badges'?'badgeTab':md==='jukebox'?'recordPage':'guidePage';
     const n=md==='badges'?FactoryBadges.groups.length:md==='jukebox'?Math.ceil(FactorySongs.tracks.length/9):4;
     ui[key]=((ui[key]||0)+n+(dx||dy||page))%n;
     if(md==='help')ui.navFocus=-1;
     return true;
   }
   return false;
 }
 let lastScroll=-Infinity,scrollAmount=0;
 listen(canvas,'wheel',e=>{
   if(platform?.leaving)return;
   if(e.ctrlKey||e.metaKey||e.altKey||mousePressed||!e.deltaY||ui.millPaused||ui.modal==='mill'&&view.mill.confirming)return;
   const md=ui.modal;
   if(!md&&!ui.quest)return;
   e.preventDefault();setCoords(e);
   const direction=e.deltaY>0?1:-1,now=e.timeStamp;
   if(now-lastScroll>230||Math.sign(scrollAmount)!==direction)scrollAmount=0;
   scrollAmount+=e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?120:1);
   if(now-lastScroll<95||Math.abs(scrollAmount)<35)return;
   scrollAmount=0;lastScroll=now;
   const column=direction>0?'ArrowRight':'ArrowLeft',row=direction>0?'ArrowDown':'ArrowUp';
   const page=direction>0?'PageDown':'PageUp';
   if(md==='mill')view.mill.scroll(direction);
   else if(md==='supply')view.supply.key(column);
   else if(md==='cardSeason')view.cards.season.key(row);
   else if(md==='titan')view.titan.key(page);
   else if(ui.quest&&!md)view.quest.key(row);
   else if(!menuBrowse(page))return;
   redraw();
 },{passive:false});
 listen(canvas,'pointermove',move);
 listen(canvas,'pointerleave',()=>{if(!mousePressed){ui.mx=-99;ui.my=-99;aimPreview=null}});
 listen(canvas,'contextmenu',e=>e.preventDefault());
 listen(canvas,'pointerdown',e=>{
   if(platform?.leaving)return;
   if(e.button===2&&C.playing(game.s)&&(!ui.modal||ui.modal==='hand')){
     const a=setCoords(e);
     if(a?.id.startsWith('castCard')){
       e.preventDefault();audio.touch();
       if(!C.pitch(game,+a.id.slice(-1)))audio.cue('no');
       redraw();return;
     }
   }
   if(ui.modal==='packing'&&(e.button===0||e.button===2)){
     const a=setCoords(e);
     if(a?.id.startsWith('belt:')){
       audio.touch();e.preventDefault();
       if(FactoryBelts.begin(game,Number(a.id.slice(5)),e.button===2)){
         if(e.button===0){mousePressed=true;pointer=e.pointerId;try{canvas.setPointerCapture(e.pointerId)}catch(err){}}
         else dirtySince=.35;
         audio.cue('click');redraw();
       }
       return;
     }
   }
   if(e.button===2&&!ui.modal&&setCoords(e)?.id==='board'){
     e.preventDefault();audio.touch();toggleLock(game.nearestGate(ui.mx));return;
   }
   if(e.button!==0||mousePressed)return;
   e.preventDefault();audio.touch();
   if(!e.isPrimary&&e.pointerType==='touch')return;
   const a=setCoords(e);
   if(!a)return;
   ui.down=a.id;mousePressed=true;pointer=e.pointerId;
   try{canvas.setPointerCapture(e.pointerId)}catch(e){}
   if(a.id==='tourToss'){FactoryTour.toss(game);ui.down=null}
   else if(a.id==='tourCart'){game.s.tour.trip.aim=ui.mx;ui.down=null}
   else if(a.id==='raceField'){aimRace();ui.down=null}
   else if(a.id==='reel'){ui.boardHeld=true;ui.down=null}
   else if(a.id==='shaft'){
     ui.boardHeld=true;game.shaft.target=clamp(ui.mx,61,479);
   }else if(a.id.startsWith('slot')){
     const from=Number(a.id.slice(4));
     if(game.s.toys.slots[from])ui.grab={from,x:ui.mx,y:ui.my,moved:false};
   }else if(a.id==='playfield'&&ui.round){
     ui.round.aim(ui.mx-36,ui.my-77);ui.round.tap();ui.down=null;
   }else if(a.id==='board'){
     ui.boardHeld=true;steer(ui.mx);
   }else if(a.id==='drop'){
     activate('drop');ui.down=null;
   }else if(a.id.startsWith('buy')){
     const j=+a.id[3];
     purchase(j);
     if(ui.tab===0&&ui.quantity===0)lastShop={i:j,wait:.45};
   }
 });
 function pointerUp(e){
   if(platform?.leaving||pointer!==e.pointerId)return;
   if(ui.modal==='packing'&&game.bench?.drawing){FactoryBelts.end(game);dirtySince=.24;mousePressed=false;pointer=null;ui.down=null;redraw();return}
   const a=setCoords(e),id=ui.down;
   mousePressed=false;pointer=null;ui.down=null;lastShop=null;ui.boardHeld=false;
   const grab=ui.grab;ui.grab=null;
   if(grab?.moved){
     if(a?.id.startsWith('slot'))toyAction(grab.from,Number(a.id.slice(4)));
     else ui.socket=-1;
   }else if(id&&a?.id===id&&!id.startsWith('buy'))activate(id);
   redraw();
 }
 listen(canvas,'pointerup',pointerUp);
 listen(canvas,'pointercancel',stopControl);
 listen(canvas,'lostpointercapture',()=>{if(mousePressed)stopControl()});
 listen(host,'keydown',e=>{
   if(platform?.leaving){e.preventDefault();return}
   if(platform&&e.code==='F11'){e.preventDefault();if(!e.repeat)screen();return}
   if(e.ctrlKey&&e.code==='KeyS'){e.preventDefault();if(!e.repeat)save(true);return}
   if(e.altKey||e.ctrlKey||e.metaKey||!KEYS.includes(e.code)&&!(ui.modal&&['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.code))&&!(ui.modal==='mill'&&/^(Key[A-Z]|Arrow(Up|Down)|BracketRight|Home|End|PageUp|PageDown|Delete|Backquote)$/.test(e.code))&&!(ui.titan&&['PageUp','PageDown','Home','End','BracketRight','ArrowUp','ArrowDown'].includes(e.code))&&!(ui.modal==='cardSeason'&&['ArrowUp','ArrowDown'].includes(e.code))&&!(ui.quest&&/^(Key[A-Z]|Arrow(Up|Down)|Backquote|BracketRight|Delete)$/.test(e.code)))return;
   if(e.code.startsWith('Shift')&&(!game.s.isles.flight||ui.modal))return;
   e.preventDefault();
   if(e.repeat)return;
   audio.touch();const code=e.code;
   if(ui.quest&&!ui.modal&&view.quest.confirming&&['F2','F3','F5','KeyP'].includes(code)){
     feedback('请先确认操作，或按 Esc 取消',true,true);redraw();return;
   }
   if(ui.millPaused){
     if(['KeyP','Space','Escape','Enter','NumpadEnter'].includes(code))togglePause();
     else if(code==='KeyF')screen();
     else if(code==='KeyM')activate('mute');
     redraw();return;
   }
   if(ui.modal==='mill'){
     if(code==='KeyF')screen();
     else if(code==='KeyM')activate('mute');
     else if(code==='KeyP'&&!view.mill.confirming)millResult('pause');
     else if(code==='F5'&&!view.mill.confirming)exitMill();
     else millResult(view.mill.key(code));
     redraw();return;
   }
   if(code==='F5'){
     if(!ui.titan&&(!ui.modal||atBranch(ui.modal)||['help','mail','hand','cardRoom'].includes(ui.modal))){
       enterMill(['cardRoom','mail','hand'].includes(ui.modal)||C.playing(game.s)?'press':'mine');
     }
     redraw();return;
   }
   if(ui.titan){
     if(code==='KeyF')screen();
     else if(code==='KeyM')activate('mute');
     else if(ui.modal==='paused'){
       if(['Space','Escape','KeyP','Enter','NumpadEnter'].includes(code))dialog();
       else if(code==='F4')titanResult('exit');
     }else if(!ui.modal&&code==='KeyP')togglePause();
     else if(!ui.modal&&game.s.titan.run?.phase==='fight'&&['KeyZ','KeyX','KeyC'].includes(code))toggleLock(['KeyZ','KeyX','KeyC'].indexOf(code),true);
     else if(!ui.modal&&game.s.titan.run?.phase==='fight'&&['KeyA','KeyD','ArrowLeft','ArrowRight','Space'].includes(code))keys.add(code);
     else titanResult(view.titan.key(code));
     redraw();return;
   }
   if(code==='F4'&&!ui.quest&&(!ui.modal||ui.modal==='help')){activate('titan');redraw();return}
   if(ui.modal==='supply'||ui.modal==='cardSeason'){
     if(code==='KeyF')screen();
     else if(code==='KeyM')activate('mute');
     else if(code==='Escape'||code==='F3'&&ui.modal==='supply')close(true);
     else if(ui.modal==='supply')freightResult(view.supply.key(code));
     else seasonResult(view.cards.season.key(code));
     redraw();return;
   }
   if(code==='F3'&&(!ui.modal||ui.modal==='help')){activate('supply');redraw();return}
   if(ui.quest&&!ui.modal){
     if(code==='KeyF')screen();
     else if(code==='KeyP')togglePause();
     else if(code==='KeyM')activate('mute');
     else if(code==='F2'||view.quest.key(code)==='exit')exitQuest();
     else dirtySince=.36;
     redraw();return;
   }
   if(code==='F2'&&(!ui.modal||ui.modal==='help')){activate('quest');redraw();return}
   if(ui.modal==='lastRide'){
     if(code==='Escape')activate('rideQuit');
     else if(code==='KeyP')activate('holdRide');
     else if(code==='Space'||code==='ArrowRight')activate('rideNext');
     else if(code==='KeyF')screen();
     else if(code==='KeyM')activate('mute');
     else if(!game.parade.held&&/^(Digit|Numpad)[123]$/.test(code))FactoryFestival.shoot(game,...FactoryFestival.targets[game.parade.index][+code.slice(-1)-1]);
     redraw();return;
   }
   if(code==='Escape'){if(ui.modal)close(true);else if(ui.round)dialog('stopRound');else if(ui.rush)dialog('rushMenu');else if(C.playing(game.s))dialog('hand');else if(FactoryTour.busy(game.s))dialog('tour');else if(game.s.isles.flight)dialog('isles');else if(ui.pond)activate('leavePond');else if(ui.mine)activate('leaveMine');else if(ui.toys)activate('leaveToys');else if(ui.town)activate('leaveTown');else togglePause();redraw();return}
   if(ui.modal==='away'&&['Enter','NumpadEnter','Space'].includes(code)){close();redraw();return}
   if(ui.modal==='paused'&&['Enter','NumpadEnter'].includes(code)){togglePause();redraw();return}
   if(code==='Comma'&&(!ui.modal||ui.modal==='settings')){dialog(ui.modal?null:'settings');redraw();return}
   if(code==='KeyP'||(ui.modal==='paused'&&code==='Space')){togglePause();redraw();return}
   if(ui.round&&!ui.round.over&&!ui.modal){
      if(ui.round.k===1&&['KeyD','KeyF','KeyJ','KeyK'].includes(code)){ui.round.tap(['KeyD','KeyF','KeyJ','KeyK'].indexOf(code));return}
      if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){keys.add(code);return}
      if(code==='KeyB'){dialog('stopRound');redraw();return}
      if(code!=='KeyM'&&code!=='KeyF')return;
   }
   if(ui.modal==='help'&&ui.guidePage===1){
     const list=FactoryView.navIds,focus=ui.navFocus??-1;
     if(code.startsWith('Arrow')){
       const i=Math.max(0,focus);
       const dx=code==='ArrowLeft'?-1:code==='ArrowRight'?1:0;
       const dy=code==='ArrowUp'?-5:5;
       ui.navFocus=focus<0?0:dx?i-i%5+(i%5+dx+5)%5:(i+dy+list.length)%list.length;
       redraw();return;
     }
     const target=focus>=0&&(code==='Enter'||code==='NumpadEnter')?list[focus]:FactoryView.navTarget(code);
     if(target){activate('jump:'+target);redraw();return}
   }
   if(ui.modal==='inkShop'&&['Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','NumpadEnter'].includes(code)){
     const dx=({ArrowLeft:-1,ArrowRight:1,ArrowUp:4,ArrowDown:4})[code];
     if(code==='Tab')activate(ui.inkStyles?'inkCommon':'inkStyles');
     else if(ui.inkStyles&&dx)ui.studyPick=(ui.studyPick+8+dx)%8;
     else if(ui.inkStyles)activate(code==='Space'?'styleFit':'studyUp');
     redraw();return;
   }
   if(mailKey(code,e.shiftKey)||menuBrowse(code)){redraw();return}
   if(code==='KeyF'){screen();return}

   if(code==='KeyM'){activate('mute');redraw();return}
   if(ui.modal==='talents'){
     if(code==='Tab')activate('mechanic'+((ui.mechanic+1)%3));
     else if(code==='Digit0'||code==='Numpad0')dialog();
     else if(ui.mechanic===1){
       const dx=code==='ArrowLeft'?0:code==='ArrowRight'?1:-1;
       if(code==='ArrowUp'||code==='ArrowDown'||/^(Digit|Numpad)[1-5]$/.test(code)){
         ui.techRow=code.startsWith('Arrow')?(ui.techRow+(code==='ArrowUp'?4:1))%5:+code.slice(-1)-1;
         ui.techSide=Math.max(0,game.s.talents.master[ui.techRow]-1);
       }else if(dx>=0)ui.techSide=dx;
       else if(['Enter','NumpadEnter','Space'].includes(code))activate('master'+ui.techRow+ui.techSide);
     }
     redraw();return;
   }
   if(ui.modal==='prestige'){
     if(code==='ArrowLeft'||code==='ArrowRight')activate('route'+((ui.newRoute+(code==='ArrowRight'?1:2))%3));
     if(code==='ArrowUp'||code==='ArrowDown'||code==='Tab')activate(ui.goldRoute?'normalRoute':'goldRoute');
     if(code==='BracketLeft')dialog('draftLineup');
     redraw();return;
   }
   if(ui.modal==='draftLineup'||ui.modal==='draftShelf'){
     const active=ui.modal==='draftLineup',ids=active?game.s.draft.stack:D.powers.map((_,i)=>i);
     const n=ids.length,dx=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4})[code];
     if(n&&dx)ui.heir=ids[(Math.max(0,ids.indexOf(ui.heir))+n*5+dx)%n];
     else if(n&&active&&['Enter','NumpadEnter','Space'].includes(code))activate('draftPass');
     else if(code==='Tab')dialog(active?'draftShelf':'draftLineup');
     else if(code==='BracketLeft')close(true);
     redraw();return;
   }
   if(code==='Tab'){
     if(!ui.modal)activate(C.playing(game.s)?'hand':'cardRoom');
     else if(ui.modal==='hand')dialog();
     else if(ui.modal==='cardRoom')activate(game.s.cards.run?'cardResume':'cardStart');
     else if(ui.modal==='mail'||ui.modal==='arcade')activate('cardRoom');
     redraw();return;
   }
   if(C.playing(game.s)&&(!ui.modal||ui.modal==='hand')){
     if(/^(Digit|Numpad)[1-4]$/.test(code)){
       const i=+code.slice(-1)-1;
       if(e.shiftKey){if(!C.pitch(game,i))audio.cue('no')}
       else activate('castCard'+i);
       redraw();return;
     }
     if(ui.modal||!['KeyS','KeyZ','KeyX','KeyC','KeyA','KeyD','KeyL','ArrowLeft','ArrowRight','Space'].includes(code))return;
   }
   if(ui.rush&&!ui.modal){
     const a=game.s.rush.active;
     const j=/^(Digit|Numpad)[123]$/.test(code)?+code.slice(-1)-1:['KeyZ','KeyX','KeyC'].indexOf(code);
     if(code==='KeyJ')activate('rushExit');
     else if(code==='KeyB')dialog('rushMenu');
     else if(code==='KeyH')dialog('help');
     else if(a&&a.phase==='tower'&&code==='Space'){if(a.count>0)a.count=0;else FactoryRush.tackle(game)}
     else if(a&&a.phase==='pick'){if(j>=0)FactoryRush.choose(game,j)}
     else if(a&&j>=0)FactoryRush.lane(game,j);
     else if(a&&['KeyA','ArrowLeft'].includes(code))FactoryRush.lane(game,a.lane-1);
     else if(a&&['KeyD','ArrowRight'].includes(code))FactoryRush.lane(game,a.lane+1);
     redraw();return;
   }
   if(code==='BracketLeft'){
     if(!ui.modal||ui.modal==='map')activate('draft');else if(['draft','draftShelf','draftLineup'].includes(ui.modal))dialog();
     redraw();return;
   }
   if(ui.modal==='draft'&&/^(Digit|Numpad)[123]$/.test(code)){activate('draftPick'+(+code.slice(-1)-1));redraw();return}
   if(code==='Equal'||code==='NumpadAdd'){
     if(atBranch(ui.modal))dialog();
     else if(!ui.modal||ui.modal==='stats')activate('industry');
     redraw();return;
   }
   if(atBranch(ui.modal)){
     if(code==='KeyH')dialog('branchHelp');
     if(ui.modal==='industry'){
       if(code==='Space')activate('branchBulk');
       if(code==='ArrowLeft'||code==='ArrowRight')activate('street'+((ui.street+(code==='ArrowLeft'?2:1))%3));
     }else if(ui.modal==='overclock'&&/^(Digit|Numpad)[1-5]$/.test(code))activate('clockBuy'+(+code.slice(-1)-1));
     redraw();return;
   }
   if(code==='Minus'||code==='NumpadSubtract'){
     if(['packing','warehouses','assembly'].includes(ui.modal))dialog();
     else if(!ui.modal)dialog('packing');
     redraw();return;
   }
   if(ui.modal==='packing'){
     const action={ArrowRight:'nextBelt',ArrowLeft:'prevBelt',Backspace:'undoBelts',KeyH:'hintBelts',Space:'makeBelts'}[code];
     if(action)activate(action);redraw();return;
   }
   if(code==='Enter'||code==='NumpadEnter'){
     if(!ui.modal||ui.modal==='map'||ui.modal==='tourResult')activate('tour');
     else if(ui.modal==='tour')activate(game.s.tour.trip?'tourResume':'tourStart');
     redraw();return;
   }
   if(FactoryTour.busy(game.s)&&!ui.modal){
     const a=game.s.tour.trip;
     if(['KeyR','KeyG','KeyN','KeyW','KeyT','KeyI','KeyE','KeyK','KeyJ','KeyB','KeyV','Digit9','Numpad9','Digit7','Numpad7'].includes(code)){dialog('tour');redraw();return}
     if(a.act>0){
       if(code==='Space'){if(a.act===2)FactoryTour.toss(game);return}
       if(['KeyZ','KeyX','KeyC'].includes(code)){a.aim=137+133*['KeyZ','KeyX','KeyC'].indexOf(code);return}
       if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){keys.add(code);return}
     }
   }
   if(code==='Digit9'||code==='Numpad9'){
     if(!ui.modal)activate(ui.pond?'leavePond':'pond');else if(ui.modal==='fishBook')dialog();
     redraw();return;
   }
   if(ui.pond&&!ui.modal){
     const a=game.pool;
     if(code==='Space'){keys.add(code);FactoryPond.cast(game)}
     else if(/^(Digit|Numpad)[123]$/.test(code))FactoryPond.aim(game,+code.slice(-1)-1);
     else if(code==='KeyA'||code==='ArrowLeft')FactoryPond.aim(game,a.lane-1);
     else if(code==='KeyD'||code==='ArrowRight')FactoryPond.aim(game,a.lane+1);
     else if(code==='KeyT')activate('pondTown');
     else if(code==='KeyH')dialog('help');
     else if(code==='KeyB'&&['idle','done','lost'].includes(a.phase))dialog('fishBook');
     redraw();return;
   }
   if(code==='Digit0'||code==='Numpad0'){
     if(!ui.modal)activate('talents');else if(ui.modal==='talents')dialog();
     redraw();return;
   }
   if(code==='Digit8'||code==='Numpad8'){
     if(!ui.modal||ui.modal==='jobs')dialog('badges');
     else if(ui.modal==='badges'||ui.modal==='wardrobe')dialog();
     redraw();return;
   }
   if(code==='Digit7'||code==='Numpad7'){
     if(!ui.modal||ui.modal==='map'||ui.modal==='isleResult')activate('isles');
     else if(ui.modal==='isles'||ui.modal==='skyPrizes')dialog();
     redraw();return;
   }
   if(game.s.isles.flight&&!ui.modal){
     if(code.startsWith('Shift')){activate('slowAir');redraw();return}
     if(['KeyG','KeyB','KeyV','KeyW','KeyR','KeyJ','KeyT','KeyN','KeyK','KeyI','KeyE'].includes(code)){
       dialog('isles');redraw();return;
     }
   }
   if(code==='KeyK'){
     if(!ui.modal||ui.modal==='eggResult')activate('egg');
     else if(ui.modal==='egg')dialog();
     redraw();return;
   }
   if(game.s.hatch.active&&!ui.modal&&['KeyG','KeyB','KeyV','KeyW','KeyR','KeyJ','KeyT','KeyN'].includes(code)){
     dialog('egg');redraw();return;
   }
   if(code==='KeyJ'){
     if(!ui.modal||['rushResult','arcade','skins'].includes(ui.modal))activate('rushMenu');
     else if(ui.modal==='rushMenu')dialog();
     redraw();return;
   }
   if(code==='Digit6'||code==='Numpad6'){
     if(!ui.modal||ui.modal==='mods')dialog('recipe');
     else if(['recipe','colorBook'].includes(ui.modal))dialog();
     redraw();return;
   }
   if(code==='KeyI'){
     if(!ui.modal||ui.modal==='mods')dialog('plugs');
     else if(ui.modal==='plugs')activate('applyScheme');
     redraw();return;
   }
   if(code==='KeyO'){if(!ui.modal||['skyMap','manager'].includes(ui.modal))dialog(ui.modal?null:'skyMap');redraw();return}
   if(code==='KeyY'){if(!ui.modal||ui.modal==='cats')dialog(ui.modal?null:'cats');redraw();return}
   if(code==='KeyN'){
     if(!ui.modal)activate('rail');
     else if(['rail','arrival','trains'].includes(ui.modal))dialog();
     redraw();return;
   }
   if(game.s.rail.trip&&!ui.modal&&['KeyT','KeyG','KeyB','KeyV','KeyR','KeyW'].includes(code)){togglePause();redraw();return}
   if(code==='KeyV'&&!ui.modal){activate('mine');redraw();return}
   if(code==='KeyW'&&!ui.modal){activate('toys');redraw();return}
   if(code==='KeyS'&&!ui.modal){activate(ui.mine?'strike':'skill');redraw();return}
   if(code==='KeyG'){
     if(!ui.modal||ui.modal==='meal')dialog('diner');
     else if(ui.modal==='diner')dialog();
     redraw();return;
   }
   if(!ui.modal&&game.s.diner.active&&['KeyB','KeyT','KeyR'].includes(code)){dialog('diner');redraw();return}
   if(code==='KeyT'){
     if(!ui.modal){activate('town');redraw()}return;
   }
   if(code==='KeyB'){
     if(!ui.modal)dialog('arcade');
     else if(['arcade','skins','result','intro'].includes(ui.modal))dialog();
     redraw();return;
   }
   if(code==='KeyQ'||code==='KeyH'||code==='KeyR'||code==='KeyE'){
      const target=code==='KeyQ'?'jobs':code==='KeyH'?'help':code==='KeyE'?'mods':'map';
      if(!ui.modal||ui.modal===target)dialog(ui.modal?null:target);
      redraw();return;
   }
   if(ui.modal)return;
   if(code==='KeyU'){ui.tab=1-ui.tab;ui.pond=ui.mine=ui.toys=ui.town=false;redraw();return}
   if(ui.town||ui.toys)return;
   if(ui.mine){
      if(/^(Digit|Numpad)/.test(code))activate('mineBuy'+(+code.slice(-1)-1));
      else keys.add(code);
      return;
   }
   if(code==='KeyL'){toggleLock(game.nearestGate(game.aim));return}
   if(['KeyZ','KeyX','KeyC'].includes(code)){
     toggleLock(['KeyZ','KeyX','KeyC'].indexOf(code),true);return;
   }
   if(/^(Digit|Numpad)/.test(code)){purchase(+code.slice(-1)-1);return}
   keys.add(code);
 });
 listen(host,'keyup',e=>{keys.delete(e.code)});
 listen(host,'blur',()=>{stopControl();ui.mx=ui.my=-99;if(!platform?.handbook?.active&&!ui.modal&&(ui.pond&&['cast','reel'].includes(game.pool?.phase)||C.playing(game.s)||FactoryTour.busy(game.s)||ui.rush||ui.round&&!ui.round.over||game.s.hatch.active||game.s.isles.flight||game.s.diner.active||game.s.rail.trip))dialog('paused')});
 function hide(){
   if(wasHidden)return;
   stopControl();wasHidden=true;sleptAt=clock();save();syncAudio();
 }
 function resume(){
   if(!wasHidden||doc.hidden)return;
   wasHidden=false;lastFrame=-1;accumulator=0;
   if(sleptAt&&ui.modal!=='paused'&&!platform?.handbook?.active){
      const grant=game.offline(clock());
      if(grant){
        ui.away=grant;
        if(!ui.modal)dialog('away');
        else if(ui.modal==='mill'&&grant.mill)view.mill.notice('离线生产  +'+short(grant.mill.made)+' 件物资   ·   +'+short(grant.mill.cash)+' 园币   ·   交货 '+grant.mill.orders+' 单');
        else banner('离线生产 +'+short(grant.n)+' 金币','coin',2.1);
        save();
      }
   }
   sleptAt=0;syncAudio();redraw();
 }
 listen(doc,'visibilitychange',()=>doc.hidden?hide():resume());
 listen(host,'pagehide',hide);listen(host,'pageshow',resume);
 function tick(delta){
   timer+=delta;
   if(ui.feedback&&(ui.feedback.left-=delta)<=0)ui.feedback=null;
   if(ui.banner){
     ui.banner.time+=delta;
     if(ui.banner.time>ui.banner.duration)ui.banner=bannerQueue.shift()||null;
   }
   ui.savedFlash=Math.max(0,ui.savedFlash-delta);
   if(!ui.modal){
     runTime+=delta;saveClock+=delta;
     FactoryQuest.tick(game,delta,ui.quest&&!ui.qPaused);
     ui.left=keys.has('KeyA')||keys.has('ArrowLeft');ui.right=keys.has('KeyD')||keys.has('ArrowRight');
     const cartMode=FactoryTour.busy(game.s)&&game.s.tour.trip.act>0;
     game.boost=!ui.pond&&!ui.mine&&!ui.rush&&!ui.round&&!cartMode&&(ui.boardHeld||keys.has('Space'));
     if(cartMode){aimPreview=null;if(ui.left!==ui.right)game.s.tour.trip.aim=game.s.tour.trip.cart+(ui.left?-1:1)*457*delta}
     if(!cartMode&&!ui.pond&&!ui.mine&&!ui.rush&&!ui.round&&ui.left!==ui.right)steer(game.aim+(ui.left?-1:1)*292*delta);
     if(aimPreview!==null&&(aimDelay-=delta)<=0)steer(aimPreview);
     if(lastShop&&ui.down==='buy'+lastShop.i&&view.hit(ui.mx,ui.my)?.id===ui.down){
       if((lastShop.wait-=delta)<=0){lastShop.wait+=.135;purchase(lastShop.i,true)}
     }
     accumulator+=delta;
     while(accumulator>=step){
       accumulator-=step;game.advance(step);
       if(ui.rush)FactoryRush.tick(game,step);
       if(ui.pond)FactoryPond.tick(game,step,ui.boardHeld||keys.has('Space'));
       if(ui.mine)FactoryMine.tick(game,step,ui.boardHeld||keys.has('Space'),Number(ui.right)-Number(ui.left));
       const a=ui.round;
       if(a&&!a.over){
         a.left=ui.left;a.right=ui.right;a.tick(step);
         if(a.over){
           a.settle(game);audio.cue(a.rank?'clear':'click');
           dialog('result');save();ui.banner=null;bannerQueue=[];
         }
       }
     }
     view.tickFx(delta);audio.schedule();
   }
   if(livePanel(ui.modal)){
     // Management screens keep the table and offline companions producing.
     FactoryQuest.tick(game,delta,false);saveClock+=delta;accumulator+=delta;
     while(accumulator>=step&&livePanel(ui.modal)){accumulator-=step;game.advance(step)}
     view.tickFx(delta);audio.schedule();
   }
   if(ui.modal==='lastRide')FactoryFestival.tick(game,delta);
   if(ui.modal==='titan'||ui.modal==='jukebox'||['packing','assembly','warehouses'].includes(ui.modal)||ui.modal==='lastRide')audio.schedule();
   if(['harbor','packing','assembly','warehouses'].includes(ui.modal)){FactoryVillage.tick(game,delta);FactoryBelts.tick(game,delta);I.tick(game,delta);FactorySupply.tick(game,delta);FactoryMill.tick(game,delta);FactoryQuest.tick(game,delta,false);saveClock+=delta}
   if(ui.modal==='trains')game.s.rail.rest=Math.max(0,game.s.rail.rest-delta);
   if(saveClock>=6||(dirtySince>0&&(dirtySince-=delta)<=0)){save();dirtySince=0}
 }
 function frame(ms){
   if(lifecycle.signal.aborted)return;
   if(!doc.hidden&&!wasHidden&&!platform?.leaving&&!platform?.handbook?.active){
     const raw=lastFrame<0?0:Math.max(0,(ms-lastFrame)/1000);
     lastFrame=ms;
     tick(Math.min(.25,raw));
     const limit=ui.modal&&ui.modal!=='lastRide'||ui.quest&&ui.qPaused?1000/30:game.s.prefs.graphics?1000/60:1000/45;
     // Keep fractional time when the display runs at 90, 120 or 144 Hz.
     // Discard long gaps so a slow frame never triggers a catch-up render.
     if(!raw||drawInterval!==limit||ms-nextDraw>=limit)nextDraw=ms;
     drawInterval=limit;
     if(ms>=nextDraw-.8){
       // A static dialog has no animation clock. Its controls still redraw on
       // input, status changes, resize or a new save acknowledgement.
       if(!staticDialog.has(ui.modal)||ui.banner||ui.feedback||!raw||previousDraw!==drawState())redraw();
       nextDraw+=limit;
     }
   }
   animation=host.requestAnimationFrame(frame);
 }
 if(platform){
   platform.notify=(type,text,manual=false)=>{
     if(type==='saved'){
       ui.savedFlash=1.6;ui.storageFailed=false;
       if(manual)feedback('已保存到存档 '+ui.slot);
     }else if(type==='file-error')banner(text,'lock',3.5);
     else if(type==='error'){
       if(!ui.storageFailed)feedback(text,true);
       ui.storageFailed=true;
     }else if(type==='import'&&ui.modal==='settings'){
       try{ui.incoming=parse(text);dialog('importConfirm')}
       catch{banner('无法读取这个存档，原有进度未更改。','lock',3)}
     }else if(type==='notice')banner(text,'map',2);
     else if(type==='message')banner(text,'clock',2.6);
   };
   platform.reading=open=>{
     stopControl();ui.mx=ui.my=-99;
     if(open){save();audio.setPlaying(false,true)}
     else{
       lastFrame=-1;previousDraw='';accumulator=0;
       syncAudio();redraw();save();
     }
   };
   platform.finish=()=>{
     stopControl();
     if(wasHidden&&sleptAt)return JSON.stringify(game.s);
     return JSON.stringify(game.saveData(clock(),ui.modal==='paused'||!!platform.handbook?.active));
   };
 }
 init(read());redraw();animation=host.requestAnimationFrame(frame);
 function destroy(){
   stopControl();lifecycle.abort();clearTimeout(resizeTimer);
   host.cancelAnimationFrame?.(animation);audio.destroy();
 }
 return {get game(){return game},get view(){return view},ui,save,tick,redraw,activate,dialog,destroy};
}
return {start,parse,readLocal,PRIMARY,FALLBACK};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryApp;
