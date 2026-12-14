// Only this adapter knows the WebView2 transport. The simulation, controls
// and pixel toolkit are shared unchanged by the native and offline editions.
(()=>{
'use strict';
const wire=window.chrome.webview;
const canvas=document.getElementById('cabinet'),loading=document.getElementById('start');
const make=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
const images={};
let art;
let selectionTime=0,titleTime=0,session=0,pixels,screens;
function loadScreens(){
 if(!screens)screens=new Promise((ok,fail)=>{
   const tag=document.createElement('script');
   tag.src='scripts/screens.js';tag.onload=ok;
   tag.onerror=()=>fail(Error('游戏界面未能载入'));
   document.head.appendChild(tag);
 });
 return screens;
}
function loadGroup(key){return art.load(key)}
function warmFactory(){
 // Hand the first paint to the title before competing with its image requests.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!dead&&title&&!selection){loadScreens().catch(report);loadGroup('factory').catch(()=>{})}
 }));
}
 
let title,app,selection,manifest,platform,testing=false,dead=false,leaving=false,skipClose=false,resolveShot;
const pendingSaves=[];
const handbook=FactoryHandbook.create(canvas,
 ()=>!!(title||app)&&!selection&&!leaving&&!skipClose&&!dead&&loading.hidden,
 open=>{if(app)platform.reading(open)});
function titleSend(type,data){
 if(type==='handbook')handbook.open();
 else send(type,data);
}
function send(type,data){wire.postMessage(type+(data==null?'':'\n'+data))}
function report(what){
 if(dead)return;
 const reason=String(what?.stack||what?.message||what||'启动失败').slice(0,350);
 send('problem',reason);dead=true;
 loading.hidden=false;
 loading.textContent='画面遇到了问题。请关闭并重新打开游戏，最近保存的进度仍在本机。 '+reason.split('\n')[0];
 if(testing)send('preview-done','ERROR '+reason);
}
window.addEventListener('error',e=>report(e.error||e.message));
window.addEventListener('unhandledrejection',e=>report(e.reason));
function begin(n){
 if(!selection||selection.index!==+n||app)throw Error('未找到所选存档');
 title.destroy();title=null;
 let {initial,protect,route}=selection;
 if(protect&&initial){initial.saved=0;initial.awayRate=0}
 platform={
   index:+n,initial,send,pixels,version:manifest.version,handbook,
   prepare:art.gate(()=>leaving||skipClose?null:app,loading,report),
   get leaving(){return leaving||skipClose},
   write(text,backup,manual=false){
     if(skipClose||leaving)return;
     pendingSaves.push(manual);
     send(backup||protect?'protect':'save',text);
     protect=false;
   },
   returnTitle(){
     if(!pendingSaves.length)return;
     leaving=true;
   }
 };
 app=FactoryApp.start(window,document,canvas,images,manifest.icons,make,Date.now,platform);
 app.save();
 selection=null;platform.initial=null;
 if(route!=='play'){
   const current=session;
   const enter=()=>{
     if(leaving||skipClose||current!==session)return;
     if(app.ui.modal==='away'){setTimeout(enter,100);return}
     if(!app.ui.modal){
       app.activate(route);
       if(!app.ui.quest&&!['cardRoom','supply','titan','mill'].includes(app.ui.modal))platform.notify('message','当前活动还在进行，完成或暂存后再出发。');
       app.redraw();
     }
   };
   enter();
 }
 canvas.focus();
 send('ready','存档 '+n+' · '+route+' · 已载入 '+Object.keys(images).length+' 张图集 · 选档至首帧 '+Math.round(performance.now()-selectionTime)+' ms');
}
function onmessage({data:{type,data}}){
 if(type==='catalog'){
   session++;leaving=skipClose=false;pendingSaves.length=0;
   if(app){app.destroy();app=null;platform=null;selection=null}
   pixels??=FactoryPixels.create(canvas,images,manifest.icons,make);
   pixels.setTheme(0);
   title=FactoryTitle.create(pixels,canvas,JSON.parse(data),titleSend,choice=>{
     selection=choice;selectionTime=performance.now();
     const groups=['factory'];
     if(choice.initial?.badges.style)groups.push('style:'+choice.initial.badges.style);
     const target=art.needed(choice.route);
     if(target)groups.push(target);
     Promise.all([loadScreens(),...groups.map(loadGroup)]).then(()=>send('slot',choice.index)).catch(report);
   },manifest.version);
   loading.hidden=true;
   warmFactory();
   send('ready',(titleTime?'返回标题 · 复用 ':'标题画面 · 首批 ')+Object.keys(images).length+' 张图集 · '+Math.round(performance.now()-titleTime)+' ms');
 }else if(type==='loaded')begin(data);
 else if(type==='close'){
   if(platform?.finish){
     skipClose=true;
     send('end',platform.finish());
   }
 }else if(type==='resume'){skipClose=false;leaving=false}
 else if(type==='preview'){
   testing=true;
   if(dead){send('preview-done','ERROR startup');return}
   verify(Number(data)).catch(report);
 }else if(type==='captured'&&testing){resolveShot?.(data)}
 else if(title){
   if(type==='import')title.accept(data);
   else if(type==='history')title.acceptHistory(JSON.parse(data));
   else if(type==='error'||type==='file-error'){selection=null;title.fail(data)}
 }else if(platform){
   const manual=(type==='error'||type==='saved')&&pendingSaves.shift();
   if(type==='error'){
     leaving=false;
     if(testing)throw Error(data);
   }
   if(type==='saved'){
     if(!pendingSaves.length&&leaving&&!skipClose){skipClose=true;titleTime=performance.now();send('title');return}
   }
   platform.notify(type,data,manual);
 }
}
wire.addEventListener('message',onmessage);
// The host starts previews in a separate test profile and never emits the
// preview message in the user's game. Captures are made by the native renderer.
async function verify(round){
 const later=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const need=(x,why)=>{if(!x)throw Error(why)};
 const shot=async name=>{
   if(dead)throw Error('画面中断');
   if(app)app.redraw();else title.draw();
   await later(160);
   const answer=await new Promise(resolve=>{resolveShot=resolve;send('preview-shot',name)});
   resolveShot=null;need(answer===name,'截图失败 '+name);
 };
 const until=async fn=>{for(let i=0;i<120;i++){if(fn())return;await later(40)}throw Error('等待存档响应超时')};
 const key=code=>{for(const ev of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(ev,{code,cancelable:true}))};
 const click=id=>{
   app.redraw();
   const a=app.view.areas.find(x=>x.id===id);need(a,'找不到按钮 '+id);
   const rect=canvas.getBoundingClientRect();
   const clientX=rect.left+(a.x+a.w/2)*rect.width/800,clientY=rect.top+(a.y+a.h/2)*rect.height/450;
   for(const type of ['pointerdown','pointerup'])canvas.dispatchEvent(new PointerEvent(type,{clientX,clientY,button:0,pointerId:42,isPrimary:true,cancelable:true}));
 };
 const measure=name=>{
   const draws=[];
   for(let i=0;i<16;i++){const start=performance.now();app.redraw();draws.push(performance.now()-start)}
   draws.sort((a,b)=>a-b);
   send('preview-log',name+' 绘制提交中位数 '+draws[8].toFixed(2)+' ms · 画布 '+canvas.width+' × '+canvas.height);
 };
 if(round>0){
   need(round===1,'重复返回标题');
   key('Digit2');key('KeyB');await until(()=>title.mode==='history');
   key('Digit1');need(title.mode==='confirm','没有读到上一次保存');
   key('Escape');key('Escape');await shot('resume');
   key('F5');await until(()=>app&&!pendingSaves.length);
   const s=app.game.s,m=s.mill,kit=FactoryQuest.item(s.quest,m.lastGear);
   need(app.ui.modal==='mill'&&kit?.industry&&kit.lock&&kit.owner>=0&&m.deck.includes(0)&&m.prints[0]===1&&s.cards.run?.deck.includes(56)&&m.orders.sent[0]>0,'回标题后的园区、订单、装备或印卡异常');
   key('F5');key('F3');
   need(app.ui.modal==='supply'&&app.game.s.quest.run&&app.game.s.cards.run&&app.game.s.titan.run&&FactorySupply.total(app.game.s.supply)>=1,'换档后玩法进度异常');
   // Mid- and late-game fixtures live only in the isolated preview profile.
   const f=s.supply;
   f.trip=null;f.sent.fill(100);f.stock=[4,4,4];f.extra=0;f.auto=0;f.route=10;
   for(let j=0;j<3;j++)key('KeyB');
   key('Space');need(f.trip?.loads===4,'加挂车厢未生效');await shot('wagons');key('F3');
   const cat=s.quest.cats[0];
   s.quest.run=null;cat.level=36;cat.victory=72;s.quest.cleared=87;
   kit.rank=4;kit.level=30;kit.forge=7;kit.gems=[{level:3,color:0},{level:3,color:1},{level:1,color:2}];
   s.quest.coin=s.quest.ore=s.quest.crystal=5000;
   key('F2');key('KeyC');click('q:catType:1');key('Digit2');
   need(cat.art===1,'切换猫咪招式异常');await shot('skills');
   app.activate('q:loot:'+kit.id);key('Digit3');click('q:etch');
   need(kit.etch===1&&FactoryQuest.facet(kit).rainbow===3,'宝石铭刻异常');await shot('etch');
   const Q=FactoryQuest;
   key('KeyK');click('q:card:0');key('Space');key('Digit4');
   need(s.quest.focus===0&&s.quest.secondary===4,'双系偏好异常');
   await shot('blessings');key('F2');
   s.cards.run=null;s.cards.studies.fill(25);s.cards.practiced=8;s.cards.foil=400;
   m.lv.fill(10);m.stock.fill(210);m.prints.fill(2);
   key('F5');key('Digit3');click('ms:grade:4');click('ms:max');key('Tab');
   await shot('tailor');key('Enter');
   const made=FactoryQuest.item(s.quest,m.lastGear);
   need(made?.design===0&&made.etchBase===2,'指定制造异常');
   key('Digit4');click('ms:card:0');key('Enter');need(m.prints[0]===3,'卡牌烫金异常');await shot('gilt');key('F5');
   key('Tab');click('openStyles');click('stylePick0');key('Enter');click('stylePick3');click('studyUp');
   need(s.cards.plates.length===2&&s.cards.styles[0]===1,'流派专精异常');await shot('styles');
   key('Escape');s.cards.season.medals.fill(3);app.activate('cardSeason');key('Digit4');
   need(s.cards.season.rank===3,'星级合约异常');await shot('star-contract');key('Escape');
   click('crewDeck0');click('cardStart');click('shipOrder0');
   const order=s.cards.run;
   order.points=order.quota;app.tick(.1);need(order.phase==='pick','快递选牌异常');
   order.picks=[0,24,163];
   const length=order.deck.length,stamps=order.money;
   await shot('combine');key('KeyR');need(app.ui.cardPreview,'换牌预览异常');
   await shot('exchange');key('Escape');need(!app.ui.cardPreview&&order.money===stamps,'换牌预览扣费');
   click('combine0');need(order.deck.length===length&&order.deck[0]===100,'牌组合成异常');
   app.activate('cardAway');
   s.titan.run=null;s.titan.cleared=s.titan.stage=21;
   key('F4');key('Space');need(s.titan.run?.coreState.rank===1,'巨像核心异常');
   await shot('core');key('F4');
   s.stage=5;s.cycle=5;s.cleared=6;s.line=0;s.draft.medals=[1,3,2];s.draft.stack=[0,1,4,9,22];
   s.industry.over=[16,20,8,28,9];s.talents.best=[24,18,18,18,16];app.game.setMachine();
   key('Digit0');click('mechanic1');click('loadout1');key('Digit4');key('ArrowLeft');key('Enter');
   need(s.talents.master[3]===1,'三阶超频改装异常');await shot('master');
   key('Tab');click('recordLine1');click('lineAuto');await shot('work-plans');
   key('Escape');app.activate('prestige');key('Tab');await shot('gold');click('restart');
   need(s.draft.grade===4&&s.draft.carry===3&&s.line===1,'金标传承异常');
   for(let i=0;i<24;i++)app.tick(.1);
   await shot('gold-play');
   const recovered=FactoryApp.parse(app.save());
   need(recovered.draft.charge>0&&recovered.talents.saved[1]?.master[3]===1&&recovered.talents.auto&&recovered.supply.trip?.loads===4&&
     recovered.quest.secondary===4&&recovered.cards.run?.deck[0]===100&&recovered.quest.cats[0].art===1&&FactoryQuest.item(recovered.quest,kit.id)?.etch===1&&recovered.mill.prints[0]===3&&recovered.cards.plates.length===2&&recovered.titan.run?.coreState.rank===1,'进阶存档恢复异常');
   send('preview-done','OK 手册与查找、旧档、主厂、工业园、订单、制造穿戴、印卡、牌局暂存、悬赏、补给、巨像、远征、星灵、换装、回标题、续玩、加挂、招式、铭刻、定制、烫金、流派、星级合约、核心、三阶超频、换班方案、双系祝福、换牌预览、合成强化、金标传承。存档 '+app.save().length+' 字符。');
   return;
 }
 await shot('title');
 key('F1');await until(()=>handbook.ready&&handbook.active);
 const manual=document.getElementById('manual'),field=manual.querySelector('input');
 const first=manual.querySelector('figure img');
 await until(()=>first.naturalWidth>0);
 need(manual.querySelectorAll('nav a').length>8&&first.naturalWidth>0&&first.naturalHeight>0,'图文说明目录或截图丢失');
 await shot('manual');
 field.value='星纹卷';field.dispatchEvent(new Event('input'));
 need(manual.querySelectorAll('mark').length>=2,'无法搜索材料');
 const oldMark=manual.querySelector('mark.current');
 key('F3');need(manual.querySelector('mark.current')!==oldMark,'搜索未跳转');
 field.value='';field.dispatchEvent(new Event('input'));
 manual.querySelector('nav a').click();key('Escape');
 need(!handbook.active&&!selection,'手册返回标题失败');
 key('Digit2');
 const seed=FactoryGame.defaults();seed.money=seed.earned=1789;delete seed.quest;delete seed.draft;delete seed.cards;delete seed.industry;delete seed.supply;delete seed.titan;delete seed.mill;
 title.accept(JSON.stringify(seed));await shot('slots');
 title.select('confirm');await until(()=>app&&!pendingSaves.length);
 need(app.game.s.money>=1789&&app.ui.slot===2,'旧进度导入失败');
 app.dialog();
 for(let k=0;k<72;k++)app.tick(1/60);
 await shot('factory');measure('主厂');
 need(!app.game.s.mill.known,'首次进园前提前生产');
 key('KeyH');need(app.ui.modal==='help'&&app.ui.guidePage===1,'导航入口异常');
 key('ArrowDown');key('ArrowLeft');need(app.ui.navFocus===4,'键盘导航异常');await shot('navigation');
 click('handbook');const bookTime=app.game.s.stats.seconds;
 key('F5');await later(100);
 need(handbook.active&&app.game.s.stats.seconds===bookTime&&app.ui.modal==='help','查阅手册时操作穿透');
 key('F1');need(!handbook.active&&app.ui.modal==='help','未回到游戏导航');
 need(app.ui.navFocus===4,'手册关闭后丢失导航选择');
 key('Enter');await until(()=>app.ui.modal==='mill');need(app.game.s.mill.known,'导航进工业园异常');
 await shot('mill');measure('车间');
 key('Digit3');await shot('mill-gear');key('Enter');
 const s=app.game.s,v=s.mill,kit=FactoryQuest.item(s.quest,v.lastGear);
 need(kit?.industry&&kit.lock&&v.crafted===1,'制造装备异常');await shot('atelier');
 key('KeyE');if(kit.owner<0)key('KeyE');need(kit.owner>=0,'装备穿戴失败');
 key('Digit4');key('Enter');key('KeyE');need(v.deck.includes(0)&&v.prints[0]===1,'印卡或携带失败');
 await shot('millcard');
 key('Digit1');key('Space');need(v.boost>0,'增压未启动');
 for(let k=0;k<48;k++)app.tick(.125);
 need(v.seconds>=6&&v.made[0]>0,'园区未产出');
 key('Digit5');await shot('orders');click('mo:mine:0');need(app.view.areas.some(a=>a.id==='mill:page:orders'),'查料后不能回订单');key('KeyR');key('Enter');key('Digit2');key('F5');
 need(app.ui.modal==='mill'&&app.view.mill.confirming,'订单确认被快捷键打断');key('Enter');
 need(v.orders.sent[0]===1,'客户交货异常');
 key('Digit6');await shot('research');key('KeyP');
 const frozen=v.seconds;app.tick(1);need(v.seconds===frozen,'暂停仍生产');key('KeyP');
 key('F5');need(!app.ui.modal,'未能离开工业园');
 key('Tab');need(app.ui.modal==='cardRoom','快递入口异常');
 await shot('deck');measure('快递');
 click('library');key('ArrowRight');need(app.ui.pickCard===1,'图鉴选卡异常');
 canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:120,cancelable:true}));
 need(app.ui.cardPage===1&&app.ui.pickCard===13,'滚轮翻页异常');key('Escape');
 app.activate('cardSeason');await until(()=>app.ui.modal==='cardSeason');
 key('Space');need(app.game.s.cards.season.plan.length===1,'悬赏未签约');await shot('contract');key('Escape');
 app.activate('cardStart');
 need(app.ui.modal==='mail'&&app.game.s.cards.run,'牌局开局异常');
 const run=s.cards.run;
 need(run.deck.includes(56),'新局没有所选装配牌');
 app.activate('shipOrder0');need(run.phase==='play','订单未出发');
 await shot('assembly');
 const seconds=run.seconds;key('F5');
 need(run.sleep&&app.ui.modal==='mill','牌局未自动暂存');
 app.tick(.25);need(run.seconds===seconds,'切页后牌局倒计时仍在走');
 key('F5');need(app.ui.modal==='cardRoom','没有回到快递大厅');
 key('Tab');need(!run.sleep&&!app.ui.modal,'没有继续原订单');
 app.activate('cardAway');key('F3');await until(()=>app.ui.modal==='supply');
 key('Space');await shot('supply');key('Space');need(FactorySupply.total(app.game.s.supply)===1,'补给首车未到站');
 key('F3');key('F2');await until(()=>app.ui.quest);
 await shot('expedition');
 key('KeyI');await shot('companion');
 key('F3');need(app.ui.modal==='supply'&&app.ui.quest,'远征切换补给站异常');
 key('Escape');need(app.ui.quest&&!app.ui.modal,'补给站未返回远征');key('KeyI');
 app.activate('q:mill');need(app.ui.quest&&app.ui.modal==='mill','远征进入装备车间异常');
 key('F5');need(app.ui.quest&&!app.ui.modal,'未能从工业园返回远征');
 key('Space');
 for(let i=0;i<62;i++)app.tick(1/60);
 need(app.game.s.quest.run,'远征未开战');await shot('combat');
 key('F2');need(!app.ui.quest,'远征回厂异常');
 key('F4');await until(()=>app.ui.titan&&app.ui.modal==='titan');key('Space');
 for(let i=0;i<25;i++)app.tick(.15);
 need(app.game.s.titan.run?.phase==='fight'&&app.game.s.titan.run.hp<app.game.s.titan.run.maxHp,'巨像战斗异常');
 await shot('titan');key('F4');need(!app.ui.titan,'巨像回厂异常');
 app.activate('badges');app.activate('badgeTab13');await shot('hub');app.activate('wardrobe');await until(()=>app.ui.modal==='wardrobe');await shot('wardrobe');app.activate('close');
 key('Comma');need(app.ui.modal==='settings','设置异常');await shot('settings');
 click('pref:sharpText');need(canvas.width===800,'切换像素文字异常');
 click('pref:sharpText');click('pref:largeText');
 need(canvas.width===1600&&app.game.s.prefs.largeText,'切换高清文字异常');await shot('bigger');
 app.activate('pref:largeText');
 const record=app.save();await until(()=>!pendingSaves.length);
 const after=FactoryApp.parse(record);
 need(after.quest.run&&after.cards.run&&after.money>=1789,'跨玩法存档丢失');
 app.activate('title');
 key('Escape');key('F5');need(app.ui.modal==='settings','返回标题时仍可进行操作');
}
async function launch(){
 const data=await fetch('assets/art.json');
 if(!data.ok)throw Error('没有收到图集清单');
 manifest=await data.json();
 art=FactoryArt.create(images,manifest.images,name=>'assets/'+name+'.png');
 await loadGroup('title');
 send('hello');
}
launch().catch(report);
})();
