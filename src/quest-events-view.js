// Adventure planning, route choices and permanent discoveries. The parent
// view owns the active overlay and renderer, the simulation owns all saves.
const FactoryQuestEventsView=(()=>{
'use strict';
function create(ctx){
 const {Q,game,p,state,ui,mark,listen,text,mid,right,lines,count,pane,head,button,tab,setting,
   meter,picture,miniTag,frame,badge,portrait,critter,cardPic,skillPic,shine,lamp,icon,
   idle,nav,overlay,setPage,setOpt,ask,exec,message,selectCat,launch,destination,jumpTo,
   short,clamp,pct,active,inTrial,hue,phase,paintTime}=ctx;
 const {images,box,panel,art,slice,clip,alpha,sparkle}=p;
 const v=game.s.quest;
 const {ink,white,ivory,gold,dim,peach,mint,aqua,lavender,bad,lilac,silver,night,purple,good,hot}=ctx.colors;
 const routeTitles=['稳妥','冒险','略过'];
 const routeColors=[mint,peach,lilac];
 const postNames=['前排','中排','后排'];
 const uiState={stage:0,newRun:false,event:0,detail:'',stack:[]};
 const enabled=()=>Array.isArray(Q.events)&&Array.isArray(v.souvenirs);
 const currentEvent=()=>enabled()&&phase()==='pick'&&v.run.event>=0?Q.events[v.run.event]:null;
 const road=()=>enabled()?Q.activeRoute(v):null;
 function bitmap(id,x,y,size=24){
   if(!images.qeventicons)return badge(id<24?'gift':'5.0',x,y,size);
   slice('qeventicons',id%6*32,Math.floor(id/6)*32,32,32,x,y,size,size);
 }
 function scene(id,x,y,w,h){
   if(!images.qevent)return art('qland'+Math.floor(id/2),x,y,w,h);
   slice('qevent',id%6*160,Math.floor(id/6)*80,160,80,x,y,w,h);
 }
 function push(name){
   if(!state.overlay||!['prepare','presets','souvenirs','eventDetail'].includes(state.overlay))uiState.stack.length=0;
   if(state.overlay===name)return;
   if(state.overlay==='souvenirs'&&name==='eventDetail'&&uiState.stack.at(-1)==='eventDetail')uiState.stack.pop();
   if(state.overlay==='eventDetail'&&name==='souvenirs'&&uiState.stack.at(-1)==='souvenirs'){pop();return}
   uiState.stack.push(state.overlay);
   overlay(name);
 }
 function pop(){
   overlay(uiState.stack.pop()||'');
 }
 function begin(){
   const a=v.run;
   if(active(a)&&!uiState.newRun)setPage('field');
   else launch(uiState.stage);
 }
 function prepare(map){
   const a=v.run;
   uiState.newRun=!!map;
   uiState.stage=map?destination():active(a)&&!inTrial(a)?a.stage:v.stage;
   push('prepare');
 }
 function selectSquad(i){
   if(exec(Q.loadSquad(game,i)))selectCat(v.team[0]);
 }
 function persistSquad(i){
   const save=()=>exec(Q.saveSquad(game,i));
   if(v.squads[i]){
     ask('覆盖「'+Q.squadNames[i]+'」方案','保存当前三名队员、站位、招式、随行星灵，以及技能、选牌、奇遇、倍速与刷图设置。装备仍跟随猫咪。',save,'覆盖保存','honey','5.3');
   }else save();
 }
 function presets(){
   const [x,y,w]=frame('队伍方案','5.3',766,410);
   right('当前  '+v.team.map(k=>Q.heroes[k].name).join('  ·  ')+'    战力 '+short(Q.partyPower(v)),x+w-55,y-26,13,ivory,w-243);
   const fighting=active(v.run);
   Q.squadNames.forEach((name,i)=>{
     const s=v.squads[i],yy=y+i*72,on=s&&s.team.every((k,j)=>k===v.team[j]);
     const matched=on&&(!s.arts||s.team.every((k,j)=>s.arts[j]===v.cats[k].art))&&(s.spirit??-1)===(v.spirits?.id??-1)&&['auto','smart','loop','farm','focus','secondary','speed','policy'].every(key=>v[key]===s[key]);
     pane(x,yy,w,69,on?'#383045':night,matched?gold:'#725475');
     bitmap(24+i,x+8,yy+13,38);
     text(name,x+51,yy+22,14,matched?gold:ivory,74);
     text(s?'战力 '+short(Q.squadPower(v,i)):'空位',x+50,yy+45,11,s?mint:lilac,91);
     if(s){
       s.team.forEach((k,j)=>{
         const xx=x+144+j*51;
         portrait(k,xx,yy+1,45,idle(j));
         const move=s.arts&&Q.styleInfo(v,k,s.arts[j]);
         if(move)text(s.arts[j]===0?'Ⅰ':'Ⅱ',xx+1,yy+13,13,gold,15);
         mid(Q.heroes[k].name,xx+22,yy+54,11,hue(Q.heroes[k].fam),49);
         listen(xx,yy+2,47,61,postNames[j]+'  '+Q.heroes[k].name+'  Lv.'+v.cats[k].level+'   ·   '+Q.heroes[k].role+(move?'  ·  '+move.name:''));
       });
       const companion=ctx.spirits&&Q.companions.open(v,s.spirit)?Q.companions.info(v,s.spirit):null;
       if(companion){
         ctx.spirits.avatar(s.spirit,companion.form,x+299,yy+2,43);
         mid(companion.name,x+320,yy+54,11,aqua,48);
         listen(x+298,yy+2,48,61,companion.name+'   Lv.'+companion.level+'   ·   '+companion.passive);
       }
       const dx=companion?348:304,limit=512-dx;
       text((s.auto?'自动技能':'手动技能')+'   '+(s.smart?'自动选牌':'手动选牌')+'   ×'+s.speed,x+dx,yy+21,12,silver,limit);
       text(Q.preference(s)+'  ·  '+Q.policies[s.policy].name+'  ·  '+(s.farm?'重复刷图':s.loop?'连续推进':'单次远征'),x+dx,yy+46,12,lavender,limit);
     }else{
       text('保存队伍、招式、星灵与战斗设置',x+154,yy+25,13,ivory,345);
       text('可以随时保存，远征结束后切换。',x+154,yy+47,11,lilac,345);
     }
     button('squadSave:'+i,x+w-219,yy+12,80,44,s?'覆盖':'保存','teal','',!matched,'保存阵容、星灵和战术，不会改动装备。');
     button('squadLoad:'+i,x+w-136,yy+12,83,44,matched?'使用中':'启用','green','',!!s&&!matched&&!fighting,fighting?'本次远征结束后可以切换方案。':'按此方案调整队员和设置。');
     button('squadDelete:'+i,x+w-50,yy+12,43,44,'×','rose','',!!s,'删除这份方案，不会移除队员和装备。',18);
   });
   text(fighting?'队伍正在远征，仍可保存当前方案。':'Ⅰ、Ⅱ 表示所选招式。切换方案时，装备依然跟随猫咪。',x+5,y+314,12,silver,w-143);
   button('back',x+w-140,y+295,140,39,'返回','purple','5.4');
 }

 const eventStage=e=>e.map*10+e.step;
 function eventEstimate(e){
   const a=v.run;
   if((currentEvent()?.id===e.id||road()?.id===e.id)&&a)return Math.floor(a.stage/120)*120+eventStage(e);
   const lap=Math.floor((state.page==='atlas'?destination():v.stage)/120);
   const pick=lap*120+eventStage(e);
   return pick<=v.cleared?pick:eventStage(e);
 }
 function eventSummary(e){
   const k=e.id;
   if(v.souvenirs[k])return '已收藏   ·   '+e.bonus;
   return v.visits[k]?'稳妥再完成一次即可收藏':'完成两次稳妥或一次冒险';
 }
 function choose(j){
   if(!currentEvent())return;
   exec(Q.chooseRoute(game,j));
 }
 function policyBar(x,y,w){
   const cell=Math.floor(w/4);
   for(let j=0;j<4;j++){
     const xx=x+j*cell,q=Q.policies[j],on=v.policy===j;
     const hi=mark('policy:'+j,xx,y,cell-3,33,q.desc);
     pane(xx,y,cell-3,33,on?'#5b3a47':hi?'#3f3855':night,on?gold:hi?ivory:'#67516c');
     bitmap(30+j,xx+5,y+2,27);
     mid(q.name,xx+(cell+23)/2,y+16,12,on?hot:ivory,cell-37);
   }
 }
 function eventStrip(a,e){
   const x=35,y=89,sel=a.route;
   const info=mark('eventInfo',x,y,164,84,'展开奇遇故事、挑战预览与纪念品条件。');
   picture(x,y,164,84,peach,info);
   scene(e.id,x+2,y+2,160,80);
   panel(x+4,y+56,156,24,'#19162adf',3);
   bitmap(34,x+5,y+56,23);
   text(e.name,x+30,y+68,13,gold,94);
   right('详情',x+153,y+68,11,ivory,34);
   const targets=[[203,199],[405,215],[623,140]];
   e.choices.forEach((c,j)=>{
     const [xx,w]=targets[j],chosen=sel===j;
     const hi=mark('route:'+j,xx,y,w,48,c.desc);
     const color=routeColors[j];
     pane(xx,y,w,48,chosen?(j===1?'#583042':j===0?'#1f4148':'#48354d'):hi?'#45395e':night,chosen?color:hi?ivory:'#665270');
     bitmap([30,31,33][j],xx+7,y+8,31);
     const label=j===2?'略过奇遇':routeTitles[j]+'  ·  '+c.name;
     text(label,xx+41,y+13,13,chosen?color:ivory,w-58);
     text(c.brief,xx+41,y+32,12,chosen?white:lilac,w-48);
     if(chosen){badge('star',xx+w-22,y+2,19);box(xx+7,y+43,w-14,2,color)}
   });
   pane(203,y+49,560,35,'#19162d','#5c435c');
   text('选牌后生效',211,y+66,11,routeColors[sel],71);
   const desc=e.choices[sel].desc;
   const tall=desc.length>=40;
   lines(desc,287,y+(tall?59:67),468,14,ivory,11,2);
 }
 function drawSplit(a){
   const e=currentEvent();
   if(!e)return false;
   eventStrip(a,e);
   a.choices.forEach((idx,j)=>{
     const d=Q.cards[idx],k=d.fam,c=hue(k),level=a.cards[idx],res=Q.previewResonance(a,k);
     const x=36+j*245,y=177,w=238,h=175,midx=x+w/2;
     const fit=Q.routeFit(v,idx);
     const hi=mark('pick:'+j,x,y,w,h,res.hint||(fit?'与当前奇遇路线效果契合。':''),ctx.picking());
     picture(x,y,w,h,c,hi);
     if(hi||level===2)shine(x,y,w,hot);
     cardPic(idx,x+6,y+6,123,70);
     miniTag(x+7,y+7,24,j+1,hot);
     if(fit){miniTag(x+75,y+7,50,'契合',hot);badge('star',x+72,y+8,17)}
     miniTag(x+76,y+54,49,Q.families[k],c);
     ctx.spirits?.blessing(k,x+8,y+54,59);
     text(d.name,x+136,y+20,15,ivory,94);
     text(level===2?'三层进化':level?'升级至 2 层':v.found[idx]?'获得 1 层':'新发现',x+137,y+42,12,level===2?gold:c,90);
     ctx.dots(x+137,y+58,level+1,3,87,c);
     mid(d.desc,midx,y+91,13,c,w-15);
     panel(x+8,y+106,w-16,36,level===2?'#753a3d':'#1a182e',3);
     mid('三层进化',midx,y+115,11,level===2?hot:lilac);
     mid(d.plus,midx,y+131,12,level===2?gold:silver,w-24);
     
     
     mid(res.label,midx,y+157,11,res.tier?gold:c,w-14);
   });
   return true;
 }
 function routeTag(x,y,w){
   const a=road(),pending=currentEvent();
   if(!a&&!pending)return 0;
   const e=pending||Q.events[a.id],j=pending?v.run.route:a.route,idx=e.id;
   const title=pending?'奇遇  '+e.name:e.name+'  ·  '+a.brief+'  ·  '+a.remaining+' 战';
   const hi=mark('eventInfo',x,y,w,24,'查看奇遇效果  E    ·    '+(pending?e.story:a.desc));
   pane(x,y,w,24,hi?'#48354e':night,hi?ivory:routeColors[j]);
   bitmap(idx,x+4,y+1,21);
   text(title,x+29,y+12,11,routeColors[j],w-39);
   return w+3;
 }
 function eventInfo(id){
   const pending=currentEvent(),current=road();
   const idx=Number.isInteger(id)?id:pending?.id??current?.id;
   if(!Q.events[idx])return;
   uiState.event=idx;
   uiState.detail=pending?.id===idx?'pending':current?.id===idx?'active':'preview';
   uiState.inspect=uiState.detail==='pending'?v.run.route:uiState.detail==='active'?current.route:v.policy===1?1:0;
   push('eventDetail');
 }
 function eventDetail(){
   const e=Q.events[uiState.event],k=e.id;
   const pending=uiState.detail==='pending',current=uiState.detail==='active';
   const j=pending?v.run.route:uiState.inspect,stage=eventEstimate(e);
   const q=Q.routePreview(v,stage,j),d=e.choices[j],col=routeColors[j];
   const [x,y,w]=frame('途中奇遇    '+e.name,'map',764,422);
   right(Q.maps[e.map].name+'    ·    第 '+(e.step+1)+' 关后',x+w-52,y-25,13,silver,259);
   picture(x,y,326,166,col);scene(k,x+3,y+3,320,160);
   panel(x+6,y+135,314,25,'#1a142bd9',3);
   text(e.name,x+15,y+148,14,ivory,154);
   right('完成 '+v.visits[k]+' 次',x+310,y+148,11,gold,125);
   lines(e.story,x+7,y+184,313,18,ivory,12,2);
   pane(x,y+219,326,74,night,'#74546a');
   bitmap(k,x+6,y+224,61);
   text(e.souvenir,x+75,y+236,15,gold,139);
   right(v.souvenirs[k]?'已收藏':'待收集',x+311,y+236,11,v.souvenirs[k]?mint:lilac,75);
   text(e.bonus,x+75,y+258,13,mint,240);
   text(v.souvenirs[k]?'已永久生效':eventSummary(e),x+75,y+278,11,silver,238);
   const xx=x+332,pw=w-332;
   e.choices.forEach((c,index)=>{
     const yy=y+index*68,chosen=index===j,color=routeColors[index];
     const hi=mark('inspectRoute:'+index,xx,yy,pw,65,'',!current);
     pane(xx,yy,pw,65,chosen?(index===1?'#492b3a':'#2a3948'):hi?'#433050':night,chosen?color:hi?ivory:'#624c69');
     bitmap([30,31,33][index],xx+5,yy+2,25);
     text(index===2?'略过奇遇':routeTitles[index]+'  ·  '+c.name,xx+35,yy+15,13,chosen?color:ivory,168);
     right(chosen?(current?'正在生效':pending?'已选择':'正在预览'):c.brief,xx+pw-8,yy+15,12,chosen?color:silver,184);
     lines(c.desc,xx+11,yy+35,pw-21,16,silver,12,2);
   });
   if(q){
     pane(xx,y+204,pw,89,night,'#634961');
     const m=q.foes[0],power=Q.partyPower(v);
     critter(m.id,xx+3,y+205,82,idle());
     text(Q.label(q.stage)+'   '+q.name,xx+86,y+222,14,col,pw-192);
     right('限时 '+q.limit+' 秒',xx+pw-10,y+222,11,lilac,90);
     text('生命 '+short(m.maxHp)+'    攻击 '+short(m.atk)+'    防御 '+short(m.def),xx+86,y+247,12,silver,pw-97);
     text('推荐战力 '+short(q.power)+'    队伍 '+short(power),xx+86,y+272,12,power>=q.power?mint:peach,pw-95);
   }
   if(current)text('持续到 '+Q.label(road().until)+' 战斗结束',x+6,y+324,12,col,316);
   else text(pending?'选好路线后，回到选牌界面挑一张祝福。':'路线效果从下一战持续到本段的精英或首领。',x+6,y+324,12,silver,319);
   button('souvenirs',xx,y+304,170,41,'纪念品册','purple','book');
   button('back',xx+174,y+304,pw-174,41,pending?'返回选牌':'返回','green','5.4');
 }

 function album(){
   const [x,y,w]=frame('奇遇纪念册','book',770,418);
   const E=Q.events,A=Q.collection(v),e=E[uiState.focus],k=e.id,owned=v.souvenirs[k];
   text('奇遇偏好',x+154,y-25,12,silver,83);
   policyBar(x+222,y-42,340);
   right('收集 '+A.owned+' / '+E.length,x+w-48,y-25,13,gold,117);
   for(let i=0;i<E.length;i++){
     const d=E[i],xx=x+i%6*64,yy=y+Math.floor(i/6)*61,has=v.souvenirs[i];
     const hi=mark('souvenir:'+i,xx,yy,61,59,d.name+'   ·   '+d.souvenir+'   ·   '+d.bonus);
     picture(xx,yy,61,59,has?mint:'#624968',k===i||hi);
     if(has||hi||i===k)bitmap(i,xx+8,yy+1,43);
     else alpha(.54,()=>bitmap(i,xx+8,yy+1,43));
     mid((d.map+1)+'-'+(d.step+1),xx+30,yy+47,11,has?mint:i===k?gold:lilac,52);
     if(has)badge('star',xx+43,yy+2,16);
     else if(v.visits[i])lamp(xx+47,yy+4,gold);
     if(k===i)box(xx+5,yy+3,51,2,gold);
   }
   pane(x,y+246,381,99,night,'#6b4d66');
   text('收藏加成',x+11,y+262,13,gold,125);
   right('资源加成只影响战斗掉落',x+367,y+262,11,lilac,230);
   const pairs=[['atk','攻击'],['hp','生命'],['def','防御'],['coin','冒险币'],['ore','星铁'],['food','鱼饼']];
   pairs.forEach(([field,title],j)=>{
     const xx=x+11+j%3*122,yy=y+290+Math.floor(j/3)*32,value=A[field]-1;
     text(title,xx,yy,12,silver,63);right('+'+pct(value),xx+105,yy,13,value?mint:dim,58);
   });
   const xx=x+389,pw=w-389;
   picture(xx,y,pw,178,owned?mint:gold);
   scene(k,xx+4,y+4,pw-8,169);
   panel(xx+5,y+141,pw-10,30,'#19152cdb',3);
   text(e.name,xx+14,y+155,14,gold,151);
   right(Q.maps[e.map].name+'   ·   第 '+(e.step+1)+' 关',xx+pw-12,y+155,12,ivory,172);
   bitmap(k,xx,y+184,63);
   text(e.souvenir,xx+66,y+199,16,ivory,179);
   right(owned?'已生效':'未获得',xx+pw-10,y+199,12,owned?mint:lilac,104);
   text(e.bonus,xx+66,y+223,13,owned?mint:silver,pw-79);
   text('完成 '+v.visits[k]+' 次   ·   冒险成功 '+v.daring[k]+' 次',xx+5,y+258,12,silver,pw-14);
   text(owned?'收集后仍能再次参与，享受本次路线加成。':eventSummary(e),xx+5,y+280,12,owned?lilac:peach,pw-14);
   button('eventInfo:'+k,xx,y+301,151,42,'故事与路线','purple','map');
   const accessible=eventStage(e)<=v.cleared;
   button('locateEvent:'+k,xx+154,y+301,pw-154,42,accessible?'前往地图':'查看未开放地图','teal',accessible?'5.4':'lock');
 }
 function planSelector(x,y,w){
   const onManual=!v.auto&&!v.smart&&!v.loop,onAuto=v.auto&&v.smart&&v.loop;
   const modes=[['手动',onManual,'自己释放技能和选牌，每次远征后停留在结算页。'],
    ['半自动',v.auto&&!v.smart&&!v.loop,'自动释放技能，自己挑选路线与祝福。'],
    ['全自动',onAuto,'自动释放技能、选牌、处理奇遇并持续推进。']];
   const cell=Math.floor(w/3);
   modes.forEach(([title,on,hint],j)=>tab('planMode:'+j,x+cell*j,y,cell-3,30,title,on,hint));
 }
 function chooseMode(j){
   setOpt('auto',j!==0);
   setOpt('smart',j===2);
   setOpt('loop',j===2);
   setOpt('farm',false);
 }
 function regionStage(){
   const a=v.run;
   if(active(a)&&!uiState.newRun)return Q.encounter(v);
   return Q.preview(v,uiState.stage);
 }
 function preparation(){
   const [x,y,w]=frame('出发准备','5.0',772,420);
   const data=regionStage(),stage=data.stage,m=Q.maps[data.map],power=Q.partyPower(v);
   const ongoing=active(v.run)&&!uiState.newRun,tabWidth=360;
   const trial=ongoing&&inTrial(v.run),q=trial?Q.trials[v.run.trial]:null;
   const available=stage<=v.cleared||ongoing;
   right('第 '+(data.map+1)+' 张地图  ·  '+m.name,x+w-51,y-25,14,gold,343);
   picture(x,y,tabWidth,110,'#9c655c');
   clip(x+4,y+4,tabWidth-8,100,()=>{
     art('qland'+data.map,x+4,y-12,352,127);
     for(let i=0;i<3;i++)portrait(v.team[2-i],x+5+i*57,y+37,65,idle(i));
     const b=data.foes[0];critter(b.id,x+239,y+9,98,idle(3));
   });
   panel(x+5,y+5,tabWidth-10,26,'#17142be8',3);
   text(data.label+'  '+data.name,x+12,y+18,13,ivory,227);
   right('推荐 '+short(data.power),x+349,y+18,12,power>=data.power?mint:peach,105);
   pane(x,y+113,tabWidth,76,night,'#665069');
   text('队伍战力 '+short(power),x+8,y+127,12,gold,150);
   right(v.team.map(k=>Q.heroes[k].name).join('   ·   '),x+350,y+127,12,ivory,189);
   text(trial?q.detail:m.weather,x+8,y+149,12,silver,340);
   text(trial?'星夜试炼中没有途中奇遇。':ongoing?'调整选项不会重新开始当前关卡。':'带上 '+data.step+' 张起步祝福    ·    '+data.loot,x+8,y+172,11,lavender,342);
   button('presets',x,y+193,115,35,'队伍方案','purple','heart');
   button('go:gear',x+118,y+193,112,35,'装备','purple','5.1');
   button('tasks',x+233,y+193,127,35,'远征任务','purple','cup');
   const routes=[Q.waypoint(stage-data.step+2),Q.waypoint(stage-data.step+6)];
   routes.forEach((e,index)=>{
     if(!e)return;
     const xx=x+181*index,yy=y+232,owned=v.souvenirs[e.id];
     const hi=mark('eventInfo:'+e.id,xx,yy,179,61,e.story);
     picture(xx,yy,179,61,owned?mint:lilac,hi);
     clip(xx+3,yy+3,173,53,()=>{
       scene(e.id,xx+3,yy-9,173,86);box(xx+3,yy+3,173,53,'#1512288b');
     });
     bitmap(e.id,xx+6,yy+8,43);
     text(e.name,xx+50,yy+19,13,gold,119);
     text(trial?'主线奇遇':'第 '+(e.step+1)+' 关  ·  '+(owned?'已收藏':e.step<data.step?'已过路口':'查看路线'),xx+50,yy+41,11,ivory,119);
   });
   const xx=x+366,pw=w-366;
   pane(xx,y,pw,293,purple,'#76607a');
   text('战斗偏好',xx+10,y+15,13,gold,107);
   right('选项即时保存，可单独切换',xx+pw-12,y+15,11,lilac,235);
   planSelector(xx+8,y+31,pw-13);
   const opts=[['auto','自动技能'],['smart','自动选牌'],['loop','连续推进'],['farm','重复刷图']];
   opts.forEach(([key,title],i)=>setting(key,xx+8+i%2*181,y+65+Math.floor(i/2)*29,178,title,v[key]));
   text('战斗速度',xx+10,y+142,12,silver,97);
   [1,2,3].forEach(s=>tab('speedSet:'+s,xx+98+90*(s-1),y+129,87,27,'×'+s,v.speed===s));
   text('选牌偏好',xx+10,y+171,12,silver,98);
   right(Q.preference(v)+'  ·  K 键牌组里可设双系',xx+pw-11,y+171,11,lilac,240);
   ['均衡',...Q.families].forEach((name,j)=>tab('focus:'+(j-1),xx+8+j*52,y+183,49,25,name,v.focus===j-1||v.secondary>=0&&v.secondary===j-1));
   text('奇遇偏好',xx+10,y+224,12,silver,98);
   right('路口仍可改选，选牌后一同生效',xx+pw-11,y+224,11,lilac,250);
   policyBar(xx+8,y+239,pw-13);
   mid(Q.policies[v.policy].desc,xx+pw/2,y+282,11,gold,pw-18);
   button('go:atlas',x,y+301,151,44,'远征地图','purple','map');
   button('souvenirs',x+155,y+301,150,44,'奇遇纪念册','purple','book');
   button('go:cats',x+309,y+301,150,44,'调整队伍','teal','heart');
   button('planBegin',x+464,y+301,w-464,44,!available?'通过前一关解锁':ongoing?'继续远征':active(v.run)?'从此关重新出发':'空格  ·  出发','green','5.4',available);
 }
 function routeBrief(){
   const roadNow=road();
   if(roadNow)return roadNow.name+'   ·   '+roadNow.brief+'   ·   至 '+Q.label(roadNow.until)+' 结束';
   const e=currentEvent();
   return e?e.name+'   ·   '+routeTitles[v.run.route]+'   ·   选牌后生效':'';
 }
 function locate(id){
   const n=eventEstimate(Q.events[id]);
   setPage('atlas');jumpTo(n);
 }

 const pages={prepare:preparation,presets,souvenirs:album,eventDetail};
 function enterAlbum(id){
   const fallback=currentEvent()?.id??road()?.id??Math.floor((v.run?.stage??v.stage)/10)%12*2;
   uiState.focus=Q.events[id]?id:state.overlay==='eventDetail'?uiState.event:fallback;
   push('souvenirs');
 }
 function action(act,arg,n){
   if(!enabled())return false;
   switch(act){
     case 'prepare':prepare(arg==='map');break;
     case 'planBegin':begin();break;
     case 'planMode':chooseMode(n);break;
     case 'speedSet':setOpt('speed',n);break;
     case 'presets':push('presets');break;
     case 'squadSave':persistSquad(n);break;
     case 'squadLoad':selectSquad(n);break;
     case 'squadDelete':{
       const name=Q.squadNames[n];
       ask('删除「'+name+'」方案','仅移除记录的阵容与偏好，猫咪、装备和成长都保留。',()=>exec(Q.clearSquad(game,n)),'删除方案','rose','5.3');
       break;
     }
     case 'policy':setOpt('policy',n);break;
     case 'eventInfo':eventInfo(n);break;
     case 'souvenirs':enterAlbum(n);break;
     case 'souvenir':if(Q.events[n])uiState.focus=n;break;
     case 'locateEvent':locate(n);break;
     case 'route':choose(n);break;
     case 'inspectRoute':
       if(uiState.detail==='pending')choose(n);
       else if(uiState.detail==='preview')uiState.inspect=n;
       break;
     case 'tasks':state.bookTab=state.bookPage=0;setPage('book');break;
     default:return false;
   }
   return true;
 }
 function back(){
   if(!pages[state.overlay])return false;
   pop();
   return true;
 }
 function key(code){
   if(!enabled())return false;
   if(state.overlay){
     const handled=!!pages[state.overlay];
     const left=code==='ArrowLeft',right=code==='ArrowRight';
     if(state.overlay==='souvenirs'){
       const offset=left?-1:right?1:code==='ArrowDown'?6:code==='ArrowUp'?-6:0;
       uiState.focus=(uiState.focus+offset+Q.events.length)%Q.events.length;
       if(code==='Enter')eventInfo(uiState.focus);
     }
     if(state.overlay==='eventDetail'){
       if(uiState.detail!=='active'&&(left||right)){
         const selected=uiState.detail==='pending'?v.run.route:uiState.inspect;
         action('inspectRoute',null,(selected+(right?1:2))%3);
       }
       if(code==='Enter')pop();
     }
     if(state.overlay==='prepare'){
       if(code==='Space'||code==='Enter')begin();
       if(code==='KeyD')setOpt('speed',v.speed%3+1);
       if(code==='KeyK')setPage('cards');
       if(code==='Tab')setOpt('auto',!v.auto);
     }
     const close=({KeyE:'eventDetail',KeyQ:'prepare',KeyJ:'souvenirs',KeyL:'presets'})[code];
     if(close===state.overlay)pop();
     return handled;
   }
   if(code==='KeyQ')prepare(state.page==='atlas');
   else if(code==='KeyL')push('presets');
   else if(code==='KeyJ')enterAlbum();
   else if(code==='KeyE'){
     if(currentEvent()||road())eventInfo();
     else enterAlbum();
   }else if(state.page==='field'&&currentEvent()&&['ArrowLeft','ArrowRight'].includes(code)){
     choose((v.run.route+(code==='ArrowLeft'?2:1))%3);
   }else return false;
   return true;
 }
 return {pages,action,key,back,enabled,drawSplit,routeTag,routeBrief,bitmap,scene,road,currentEvent};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryQuestEventsView;
