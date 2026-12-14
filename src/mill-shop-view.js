// Industrial park workbenches. The simulation owns inventory, item rolls,
// the active delivery run and the persistent loadout. Only selections live here.
const FactoryMillShopView=(()=>{
'use strict';
function create({game,p,ui,zone,modalButton,goods,tip,notice,go}){
 const M=FactoryMill,Q=FactoryQuest,C=FactoryCards,F=FactoryGame;
 const {box,panel,label,icon,slice,cat,clip,alpha,sparkle,tick}=p;
 const {ink,white,gold,ivory,dim,mint,aqua,lavender}=FactoryPixels.colors;
 const dark='#19182d',paper='#302644',edge='#79576e',pale='#e3d6e6',melon='#ff9d89',copper='#f5ac73';
 const s=game.s,v=s.mill,q=s.quest;
 const recipe={slot:0,set:0,grade:0,level:1,mod:-1};
 const state={page:'',id:0,hero:0,card:0,replace:-1,fx:'',at:-4};
 let t=0;
 const moving=()=>s.prefs.motion;
 const total=a=>a.filter(Boolean).length;
 const fmt=n=>n<100000?String(Math.floor(n)):F.short(n,2);
 const diff=n=>n===0?'持平':(n<0?'−':'+')+fmt(Math.abs(n));
 const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
 const card=i=>C.pool[56+i];
 const item=id=>Q.item(q,id);
 const last=()=>item(v.lastGear);
 const mx=(x,y,w,h)=>ui.mx>=x&&ui.my>=y&&ui.mx<x+w&&ui.my<y+h;
 const openCats=()=>q.team.concat(q.cats.map((c,k)=>k).filter(k=>q.cats[k].open&&!q.team.includes(k)));
 const plan=z=>({set:z.set,slot:z.slot,grade:z.rank,level:z.level,mod:z.design??-1});
 function note(str){notice(str,true);return 'no'}
 function play(fx){state.fx=fx;state.at=t}
 function age(fx){return state.fx===fx&&moving()?t-state.at:10}
 function text(str,x,y,w,col=ivory,n=12,align='left',bold=true){
   return label(str,x,y,n,col,align,ink,bold,w);
 }
 function mid(str,x,y,w,col,n){text(str,x,y,w,col,n,'center')}
 function right(str,x,y,w,col,n){text(str,x,y,w,col,n,'right')}
 function pane(x,y,w,h,fill=paper,line=edge){
   panel(x,y,w,h,ink,5);panel(x+1,y+1,w-2,h-3,line,4);
   panel(x+2,y+2,w-4,h-5,fill,3);
 }
 function tag(str,x,y,w,col=gold,bg='#1a1530ee'){
   panel(x,y,w,19,bg,3);mid(str,x+w/2,y+9,w-7,col,11);
 }
 function hint(x,y,w,h,str){if(mx(x,y,w,h))tip(str)}
 function area(id,x,y,w,h,info=''){
   const high=zone('ms:'+id,x,y,w,h);
   if(high&&info)tip(info);
   return high;
 }
 function button(id,x,y,w,h,title,style='purple',symbol='',can=true,info=''){
   const high=modalButton('ms:'+id,x,y,w,h,title,style,symbol,!can);
   if(high&&info)tip(info);
 }
 function stamp(i,x,y,w,h){slice('millcards',i*128,0,128,78,x,y,w,h)}
 function gear(o,x,y,size){slice('qitem',o.slot*32,o.set*32,32,32,x,y,size,size)}
 function spark(cx,cy,when,col){
   if(when<0||when>=.86)return;
   const r=when/.86;
   for(let i=0;i<(s.prefs.graphics?22:10);i++){
     const a=i*2.4,m=15+r*(55+i%4*9),y=cy+Math.sin(a)*m*.78-20*r+30*r*r;
     sparkle(cx+Math.cos(a)*m,y,Math.round(3*(1-r)),i%3===0?white:i%3===1?col:gold);
   }
 }
 // Tiny workshop machinery, built with integer pixel primitives so both
 // the idle machine and freshly minted items work without additional assets.
 function machine(x,y,press,obj,col,fx){
   const time=moving()?t:0,elapsed=age(fx),pulse=elapsed<.65;
   const a=press?'#23627a':'#ad3e37',b=press?'#184358':'#5f2f3b',c=press?aqua:'#ffbb63';
   pane(x,y,168,126,dark,col);
   clip(x+3,y+3,162,119,()=>{
     const cx=x+84;
     for(let j=0;j<11;j++)for(let i=-1;i<8;i++){
       const xx=x+i*23+(j%2?11:0),yy=y+j*12;
       box(xx,yy,22,11,(i+j)%3?'#402a42':'#513145');
       box(xx+1,yy+1,20,1,'#643948');
     }
     panel(x+9,y+6,150,103,'#20182f',14);
     panel(x+12,y+10,144,96,b,12);
     panel(x+21,y+18,126,91,a,10);
     if(press){
       for(let j=0;j<2;j++){
         const yy=y+9+j*90;
         box(x+13,yy,142,16,ink);box(x+13,yy+2,142,11,'#67758d');
         box(x+13,yy+3,142,2,'#bed0de');
         for(let i=0;i<12;i++)box(x+15+Math.floor((i*12+time*14)%137),yy+2,2,10,'#394969');
       }
       for(let i=0;i<2;i++){
         const xx=x+6+i*147;
         box(xx,y+8,10,107,'#8a4c57');box(xx,y+8,3,107,copper);
         for(let j=0;j<4;j++)icon('gear',xx-5,y+11+j*28,19);
       }
       const lift=pulse?Math.round(21*(1-elapsed/.65)**3):0;
       panel(x+16,y+20+lift,136,86,col,4);
       panel(x+18,y+22+lift,132,82,ink,3);
       stamp(obj,x+20,y+24+lift,128,78);
       if(moving()){
         const scan=Math.floor(time*38%130);
         box(x+20+scan,y+24+lift,2,78,'#fff9da49');
         box(x+23+scan,y+24+lift,4,78,'#fff9da24');
       }
     }else{
       for(let i=0;i<5;i++){
         const yy=y+98;
         box(x+23+24*i,y+33,5,66,'#642d3b');
         for(let j=0;j<6;j++){
           const xx=x+21+24*i+j*4,dy=Math.round(10+7*Math.cos(time*5+i*4+j*.45)+12*(j%2));
           box(xx,yy-dy,4,dy,'#fa6534');box(xx,yy-dy*.6,4,dy*.6,'#ffac3b');
         }
       }
       for(let i=0;i<2;i++){
         const xx=x+7+i*135;
         box(xx,y+4,18,93,ink);box(xx+2,y+6,14,90,'#75405a');
         for(let j=0;j<5;j++){
           const yy=y+9+18*j;
           panel(xx+1,yy,16,9,'#c37559',2);box(xx+2,yy+1,13,1,'#ffcd89');
           box(xx+6,yy+3,4,3,'#78434e');
         }
         icon('gear',xx-5,y+56,28);
         for(let j=0;j<5;j++){
           const yy=y+3+8*j;
           panel(xx+(i?-11:22),yy,6,10,'#bc825c',1);
           box(xx+(i?-9:24),yy+2,2,6,ink);
         }
       }
       for(let j=0;j<(s.prefs.graphics?15:5);j++){
         const z=(time*.38+j*.38)%1;
         box(x+30+((j*37+Math.round(z*9))%104),y+92-z*84,2,3,j%2?gold:copper);
       }
       panel(x+3,y+93,162,28,ink,4);box(x+5,y+96,158,19,'#774350');
       box(x+5,y+96,158,3,copper);
       for(let i=0;i<10;i++)box(x+8+i*16,y+104,7,6,'#a55b50');
       panel(x+34,y+87,100,15,ink,4);panel(x+37,y+89,94,9,'#787090',3);
       box(x+43,y+89,82,2,'#d8efff');
       const rise=Math.sin(time*3)*2+(pulse?7*Math.sin(elapsed/.65*Math.PI):0);
       panel(x+50,y+86,68,5,'#311629bb',2);
       gear(obj,x+46,y+10-rise,76);
     }
     if(pulse&&elapsed<.18)alpha((.18-elapsed)*2.4,()=>box(x,y,168,126,white));
     spark(cx,y+57,elapsed,c);
   });
 }
 function costTiles(quote,x,y,w,h){
   const needs=quote.cost.map((n,i)=>n?i:-1).filter(i=>i>=0);
   const available=quote.grade==null||quote.grade<=quote.maxGrade&&quote.level<=quote.maxLevel;
   if(!needs.length)return;
   const cell=Math.floor((w+3)/needs.length);
   needs.forEach((i,j)=>{
     const xx=x+j*cell,need=quote.cost[i],have=v.stock[i],open=M.open(v,i),ok=open&&have>=need;
     const hint=M.buildings[i]+'  ·  '+M.goods[i]+' '+fmt(have)+' / '+need+'，'+(!open?'先建造车间':ok?'材料充足':'还差 '+(need-have))+(available?'。查看产线，可一键预留本配方。':'。品阶或等级未解锁，仅查看车间。');
     const hot=area('source:'+i,xx,y,cell-3,h,hint);
     pane(xx,y,cell-3,h,hot?'#483551':ok?dark:'#432539',hot?gold:ok?'#49576e':'#a95b5e');
     const width=cell-3;
     if(width<109){
       const midX=xx+width/2;
       goods(i,xx+4,y+3,23);
       mid(M.goods[i],xx+(width+21)/2,y+15,width-30,ok?pale:melon,11);
       mid(open?fmt(have)+' / '+need:'待建 ×'+need,midX,y+h-15,width-9,ok?mint:melon,12);
     }else{
       const size=Math.min(32,h-10);
       goods(i,xx+6,y+(h-size)/2-1,size);
       text(M.goods[i],xx+size+11,y+14,width-size-20,ivory,12);
       text(open?fmt(have)+' / '+need:'待建 ×'+need,xx+size+11,y+h-15,width-size-18,ok?mint:melon,12);
     }
   });
 }
 function open(page,saved){
   state.page=page;state.replace=-1;state.fx='';state.id=0;
   if(!q.cats[state.hero]?.open)state.hero=q.team[0];
   if(page==='press'&&Number.isInteger(saved)&&v.prints[saved]!==undefined)state.card=saved;
   if(page==='forge'&&saved&&Q.sets[saved.set]&&Q.slots[saved.slot]&&Q.ranks[saved.grade]){
     const {set,slot,grade,level}=saved;
     const z=Q.manufactureInfo(q,saved);
     Object.assign(recipe,{set,slot,grade,mod:saved.mod??-1,level:clamp(Math.round(level)||1,1,z.maxLevel)});
   }
 }
 function paint(page,time){
   t=time;state.page=page;
   if(page==='forge')forgePage();
   if(page==='press')pressPage();
 }
 function blueprint(){
   const n=total(v.blueprints),accent=Q.colors[recipe.set];
   pane(12,58,353,340);
   goods(11,19,63,27);
   text('装备图纸',50,77,91,gold,15);
   right('已制作 '+n+'/36    ·    主厂 +'+n*2+'%',354,77,203,mint);
   hint(16,63,341,28,'每种图纸首次制造为主厂金币加成增加 2 个百分点。图纸上的小星标记最高制作品阶。');
   box(21,94,334,1,'#75506b');
   Q.slots.forEach((slot,i)=>{
     const x=67+48*i,on=i===recipe.slot;
     const hot=area('slot:'+i,x,96,47,24,'选择'+slot+'。左右方向键切换部位。');
     if(on)panel(x,97,46,22,'#59344b',3);
     mid(slot,x+23,108,43,on?gold:hot?white:pale,12);
   });
   Q.sets.forEach((set,k)=>{
     const col=Q.colors[k],y=121+41*k,on=k===recipe.set;
     const hot=area('set:'+k,19,y,45,40,set.name+'套装  ·  2 件 '+set.two+'，4 件 '+set.four+'。');
     pane(19,y,45,40,on?'#533b4a':hot?'#483956':dark,on?col:edge);
     mid(set.name,41,y+19,39,col,13);
     Q.slots.forEach((slot,i)=>{
       const j=k*6+i,x=67+i*48,rank=v.blueprints[j],chosen=on&&recipe.slot===i;
       const name=Q.itemName({set:k,slot:i});
       const hi=area('blueprint:'+j,x,y,46,40,name+'  ·  '+(rank?'已制造，最高 '+Q.ranks[rank-1]:'首次制作解锁图纸，主厂金币 +2%'));
       pane(x,y,46,40,chosen?'#594037':hi?'#493851':on||i===recipe.slot?'#352842':dark,chosen?gold:hi?white:'#60445e');
       gear({slot:i,set:k},x+7,y+3,32);
       if(rank){
         panel(x+32,y+23,13,13,ink,3);
         sparkle(x+38,y+29,4,Q.rarity[rank-1]);
       }
       if(chosen){box(x+6,y+35,34,2,col);tick(x+5,y+19,3,gold)}
     });
   });
   const rank=v.blueprints[recipe.set*6+recipe.slot];
   text('方向键选图纸',23,381,120,dim);
   right(rank?'最高制成  '+Q.ranks[rank-1]:'首次制造   主厂 +2%',352,381,200,rank?Q.rarity[rank-1]:accent);
 }
 function summary(m,x,y,actual){
   const set=Q.sets[m.set],col=Q.colors[m.set],grade=Q.rarity[m.rank],a=Q.itemStats(m);
   machine(x,y,false,m,grade,'forge');
   tag((actual?'装备战力 ':m.mod>=0?'预计战力 ':'基础战力 ')+fmt(a.power),x+18,y+101,132,gold);
   hint(x+3,y+4,162,117,'攻击 '+fmt(a.atk)+'   生命 '+fmt(a.hp)+'   防御 '+fmt(a.def)+(actual?'。':m.mod>=0?'。预览已计算指定词条。':'。仅列基础数值，出炉附带一个随机词条。'));
   const xx=x+177,w=actual?149:218;
   text(Q.itemName(m),xx,y+14,w,col,16);
   text(Q.ranks[m.rank]+'   Lv.'+m.level+'   '+Q.sockets(m)+' 孔'+(m.etch?'   铭刻 '+m.etch:''),xx,y+39,w,grade,13);
   box(xx,y+54,w,1,edge);
   if(actual){
     text('词条  '+Q.mods[m.mod].name,xx,y+72,w,gold,13);
     text(Q.mods[m.mod].desc,xx,y+94,w,pale,12);
     if(m.lock)icon('lock',xx,y+105,19);
     text(m.lock?'已锁定保护':'已解除锁定',xx+(m.lock?22:0),y+115,w-22,m.lock?mint:dim,11);
   }else{
     const what='2 件 '+set.two+'，4 件 '+set.four+'，6 件 '+set.six;
     hint(xx,y,w,53,what);
     hint(x+3,y+4,162,117,'攻击 '+fmt(a.atk)+'   生命 '+fmt(a.hp)+'   防御 '+fmt(a.def)+(m.mod>=0?'   ·   含指定词条':'   ·   不含随机词条'));
   }
 }
 function grades(z,x,y){
   Q.ranks.forEach((name,i)=>{
     const xx=x+68*i,on=i===recipe.grade,col=Q.rarity[i],lock=i>z.maxGrade;
     const hot=area('grade:'+i,xx,y,64,32,lock?Q.manufactureInfo(q,{...recipe,grade:i}).reason:'选用'+name+'品阶。按 Q / E 调整。');
     pane(xx,y,64,32,on?'#553947':hot?'#44374e':dark,on?col:hot?ivory:edge);
     if(lock)icon('lock',xx+4,y+6,18);
     mid(name,xx+(lock?40:32),y+15,lock?34:56,on||!lock?col:dim,13);
     if(on)box(xx+8,y+27,48,2,col);
   });
 }
 function levels(z,x,y){
   const lv=recipe.level,max=z.maxLevel;
   pane(x,y,107,32,dark);
   mid('Lv.'+lv+' / '+max,x+53,y+15,94,ivory,14);
   hint(x,y,107,32,'远征每通过 3 关，出厂上限提高 1 级，最高达到当前品阶的强化上限。');
   const controls=[[-5,'−5'],[-1,'−1'],[1,'+1'],[5,'+5']];
   controls.forEach(([n,title],j)=>{
     button('bump:'+n,x+110+42*j,y,40,32,title,'purple','',n<0?lv>1:lv<max,'按 − / + 微调出厂等级。');
   });
   button('max',x+279,y,57,32,'最高','teal','',lv<max,'按品阶和远征进度选择最高出厂等级。');
   button('fit',x+339,y,65,32,'可制上限','teal','',true,'按当前库存选择能制成的最高等级。');
 }
 function forgePage(){
   const result=state.id&&item(state.id);
   if(result){finished(result);return}
   const z=M.gearQuote(s,recipe);
   blueprint();
   pane(369,58,418,340);
   summary({...recipe,rank:recipe.grade,mod:z.mod,etch:z.stamp,forge:0,gems:[]},376,65,false);
   const mod=z.custom?Q.mods[z.mod]:null;
   const detail=mod?mod.name+'  ·  '+mod.desc:'随机词条';
   const hint=z.known?'点击或按 Tab 切换词条。指定词条消耗星纹卷，稀有 Lv.10 附送铭刻 1 阶，史诗 Lv.18 附送 2 阶。':'先造过一次，之后可消耗星纹卷指定词条。';

   button('mod:-1',552,124,33,31,'‹','purple','',z.known,hint);
   button('mod:1',587,124,155,31,z.known?mod?'指定 · '+mod.name:'随机词条  Tab':'首制随机词条',mod?'honey':'teal','',z.known,hint);
   button('nextMod',744,124,33,31,'›','purple','',z.known,hint);
   text(!z.known?'再制时可指定词条':mod?mod.desc+'  ·  '+(z.stamp?'预置铭刻 '+z.stamp+' 阶':'无预置铭刻'):'指定词条额外消耗星纹卷',554,174,222,mod?gold:pale,12);
   if(mx(552,159,224,31))tip(hint);


   grades(z,376,197);levels(z,376,233);
   text('库存 / 用量',378,284,91,dim,12);
   right(z.can?'点击材料备料   ·   可用预留库存':z.reason+(z.grade<=z.maxGrade&&q.items.length<Q.capacity?'   ·   点击材料备料':''),778,284,304,z.can?pale:melon,12);
   costTiles(z,376,300,404,48);
   const prev=last();
   button('last',376,352,90,38,'上件成品','purple','',!!prev,prev?'查看上次制成的 '+Q.itemName(prev):'制作后可查看最新成品。');
   button('bag',469,352,129,38,'背包 '+q.items.length+'/'+Q.capacity,'teal','basket',true,'打开远征装备页，可穿戴、强化和回收。');
   button('forge',601,352,179,38,'制造  Enter','honey','wrench',z.can,z.can?'消耗所列材料，'+detail+'。成品会锁定并存入远征背包。':z.reason);
 }
 const statLabels=[['atk','攻击'],['maxHp','生命'],['def','防御'],['crit','暴击'],['critDmg','暴伤'],['period','攻速'],['lifesteal','吸血']];
 const percent=n=>Number((n*100).toFixed(1))+'%';
 function product(m,z){
   const a=Q.itemStats(m),x=20;
   pane(12,58,353,340);
   summary(m,x,65,true);
   const info=[['攻击',fmt(a.atk)],['生命',fmt(a.hp)],['防御',fmt(a.def)]];
   info.forEach(([name,n],i)=>{
     const xx=x+i*113;
     pane(xx,198,110,32,dark);
     text(name,xx+8,213,39,pale);right(n,xx+101,213,61,mint,13);
   });
   const special=[['crit','暴击'],['critDmg','暴伤'],['haste','攻速'],['lifesteal','吸血']].filter(([k])=>a[k]>0);
   text(special.map(([k,d])=>d+' +'+percent(a[k])).join('   ')||'可在远征背包中镶嵌宝石',x+3,245,330,lavender,12);
   box(x+3,260,331,1,edge);
   text(m.design!=null?'再制 · '+Q.mods[m.design].name:'同款再制',x+3,277,105,gold,13);
   right(z.can?'库存 / 用量    含预留':z.reason,353,277,241,z.can?pale:melon,11);
   costTiles(z,x,295,337,49);
   button('design',x,350,139,40,'修改图纸','purple','recipe',true,'返回配方  Esc');
   button('again',x+142,350,195,40,'再造一件  R','honey','wrench',z.can,z.can?m.design!=null?'同款再制依然使用原先指定的词条。':'消耗同样的材料再造一件，重新抽取词条。':z.reason);
 }
 function compareFor(k,m){
   const before=Q.stats(q,k),after=Q.compare(q,k,m.id);
   return {before,after,power:after.power-before.power,old:item(q.cats[k].gear[m.slot])};
 }
 function selectHero(m){
   const ids=openCats(),which=ids.indexOf(state.hero),page=Math.floor(which/3),pages=Math.ceil(ids.length/3);
   text(page?'后备队员':'出战队员',380,78,100,gold,15);
   right('选择试穿  ·  '+(page+1)+' / '+pages,694,78,191,pale);
   button('cycle:-1',701,64,37,29,'<','purple','',pages>1,'上一组猫咪');
   button('cycle:1',741,64,37,29,'>','purple','',pages>1,'下一组猫咪');
   ids.slice(page*3,page*3+3).forEach((k,j)=>{
     const x=376+136*j,y=97,on=state.hero===k,hero=Q.heroes[k],delta=compareFor(k,m).power;
     const hi=area('hero:'+k,x,y,131,56,hero.role+'    '+hero.name+'  Lv.'+q.cats[k].level+'    ·    试穿后战力 '+diff(delta));
     pane(x,y,131,56,on?'#54374c':hi?'#463753':dark,on?gold:hi?white:edge);
     cat(k,moving()?Math.floor(t*4+j)%4:0,false,x+4,y+3,46);
     text(hero.name,x+55,y+16,69,on?gold:ivory,13);
     text(m.owner===k?'已穿戴':diff(delta),x+55,y+36,70,m.owner===k||delta>=0?mint:melon,12);
   });
 }
 function comparison(m){
   const k=state.hero,{before,after,power,old}=compareFor(k,m);
   const hero=Q.heroes[k],x=377;
   const previous=old?Q.itemName(old)+'  Lv.'+old.level:'暂无'+Q.slots[m.slot];
   text(hero.name+'现穿',x+4,170,81,dim);
   if(old)gear(old,x+85,154,29);
   text(previous,x+118,170,202,old?Q.rarity[old.rank]:pale,12);
   right('套装 '+after.sets[m.set]+'/6',775,170,87,Q.colors[m.set]);
   pane(x,189,402,35,dark);
   text('战力',x+11,205,40,pale,13);
   text(fmt(before.power)+'   →   '+fmt(after.power),x+66,205,203,ivory,15);
   right(diff(power),767,205,119,power>=0?mint:melon,15);
   const changes=[];
   before.sets.forEach((n,i)=>{
     const features=['two','four','six'];
     for(let j=0;j<3;j++){
       const req=(j+1)*2,a=n>=req,b=after.sets[i]>=req;
       if(a!==b)changes.push((b?'获得':'失去')+Q.sets[i].name+req+'件 '+Q.sets[i][features[j]]);
     }
   });
   statLabels.forEach(([key,name],i)=>{
     const xx=x+4+i%3*134,yy=240+Math.floor(i/3)*23;
     const numeric=i<3,delta=key==='period'?before.period/after.period-1:after[key]-before[key];
     const out=numeric?diff(delta):Math.abs(delta)<.0001?'持平':(delta>0?'+':'')+percent(delta);
     text(name,xx,yy,42,dim,12);
     text(out,xx+40,yy,84,delta>0?mint:delta<0?melon:pale,12);
   });
   const change=changes.length?changes.join('  ·  '):'套装效果不变';
   text(change,515,286,258,changes.length?gold:dim,11);
   hint(x,275,401,24,change);
   const taken=m.owner>=0,confirm=state.replace===k;
   const info=taken?'已穿在'+Q.heroes[m.owner].name+'身上，可在远征背包卸下。':confirm?'确认换下 '+previous+' ？原件保留在背包。':old?'换装会保留原件及其培养进度。':'穿戴后战力立即生效。';
   pane(x,302,402,39,confirm?'#593743':dark,confirm?copper:edge);
   mid(info,578,321,381,confirm?gold:pale,12);
   if(confirm)button('cancel',x,348,156,42,'取消','purple');
   else button('bag',x,348,156,42,'远征装备','teal','basket',true,'在远征中查看、镶嵌、强化或分解。');
   button(confirm?'replace':'equip',x+159,348,243,42,taken?'已穿戴':confirm?'确认换装  E':'穿给 '+hero.name+'  E',confirm?'honey':'green','heart',!taken,'左右方向键切换队员');
 }
 function finished(m){
   if(ui.my>=58||ui.my<0)tip('左右换队员    上下翻页    E 穿戴    R 再制    Esc 返回图纸');
   product(m,M.gearQuote(s,plan(m)));
   pane(369,58,418,340);
   selectHero(m);comparison(m);
 }
 const rarity=['常规','稀有','闪耀'],rareColor=[aqua,lavender,gold];
 function cardRack(){
   const n=total(v.prints),cap=M.cardSlots(v),next=cap*4;
   pane(12,58,411,340);
   icon('stamp',20,64,26);
   text('装配卡  '+n+'/8',50,78,114,gold,15);
   text('主厂 +'+Number((n*2.5).toFixed(1))+'%',166,78,101,mint,12);
   button('cards',283,64,132,31,s.cards.run?'返回本局':'快递大厅','teal','cards',true,s.cards.run?'继续原牌局，携带设置将在下一局生效。':'进入弹珠快递，选择领队并开始新局。');
   hint(19,63,257,29,'每印出一种新牌，主厂金币加成增加 2.5 个百分点。');
   text('打出装配卡先得 1 零件，最多 16。送达可回收彩晶墨和园币。',23,108,391,pale,12);
   v.prints.forEach((level,i)=>{
     const x=20+99*(i%4),y=123+87*Math.floor(i/4),on=state.card===i;
     const d=card(i),col=rareColor[d.rare],worn=v.deck.includes(i);
     const hi=area('card:'+i,x,y,97,85,d.name+'   ·   '+d.text+'。'+(level>=2?d.plus:d.base)+(level===3?'。每单首用 · '+C.giltBonus[i]:''));
     pane(x,y,97,85,on?'#57374a':hi?'#493355':dark,on?gold:hi?ivory:worn?mint:edge);
     stamp(i,x+5,y+5,87,53);
     panel(x+5,y+5,19,18,'#182341f5',3);
     mid(d.cost,x+14,y+14,15,aqua,12);
     if(worn)tag('携带',x+56,y+5,36,mint,'#144235ee');
     if(level>=2)icon(level===3?'crown':'star',x+70,y+35,22);
     else if(!level)icon('lock',x+70,y+35,22);
     mid(d.name,x+48,y+69,88,on?gold:level?ivory:pale,13);
     if(on)box(x+8,y+80,81,2,col);
   });
   text('下局携带  '+v.deck.length+'/'+cap,22,313,135,ivory,13);
   right(cap<3?'印出 '+next+' 种后增加一个卡槽':'所有卡槽已开启',412,313,246,mint,12);
   for(let i=0;i<3;i++){
     const x=20+i*132,y=331,k=v.deck[i],used=Number.isInteger(k),locked=i>=cap;
     const info=used?'点击切换到这张牌，右侧可卸下。':locked?'累计印出 '+(i*4)+' 种装配牌后开启。':'选择一张印好的牌，点击携带。';
     const hi=used?area('card:'+k,x,y,130,58,info):false;
     if(!used)hint(x,y,130,58,info);
     pane(x,y,130,58,hi?'#493857':dark,used?mint:edge);
     if(used){
       const d=card(k);
       stamp(k,x+5,y+7,44,27);
       mid(['','普通','强化','烫金'][v.prints[k]],x+27,y+43,44,v.prints[k]>=2?gold:pale,11);
       mid(d.name,x+88,y+17,73,ivory,12);
       button('unload:'+k,x+57,y+29,62,23,'卸下','purple','',true,'从下局的额外卡槽移除，印制进度保留。');
     }else{
       icon(locked?'lock':'cards',x+9,y+15,26);
       mid(locked?'印出 '+(i*4)+' 种':'空卡槽',x+80,y+28,81,locked?dim:mint);
     }
   }
 }
 function cardFace(i){
   const d=card(i),lv=v.prints[i],col=rareColor[d.rare],x=435;
   machine(x,65,true,i,col,'print');
   hint(x,65,168,126,'印制后可携带，强化后从工业园带出的这张牌永久使用强化效果。牌局中也能随机遇见装配牌。');
   text(d.name,x+177,80,160,col,16);
   icon('power',x+175,94,20);
   text(d.cost+' 费   ·   '+rarity[d.rare],x+197,104,138,aqua,12);
   const split=d.text.indexOf('，');
   if(split>2&&d.text.length>12){
     text(d.text.slice(0,split),x+178,129,159,ivory);
     text(d.text.slice(split+1),x+178,147,159,ivory);
   }else text(d.text,x+178,136,159,ivory);
   const status=['尚未印制','已印制','永久强化','永久烫金'][lv];
   tag(status,x+176,165,80,lv?lv>=2?gold:mint:pale);
   if(v.deck.includes(i))tag('下局携带',x+260,165,82,mint,'#154334');
   [d.base,d.plus].forEach((desc,j)=>{
     const y=198+j*32,active=lv===1+j||lv===3&&j===1,col=j?gold:aqua;
     pane(x,y,344,30,active?'#443345':dark,active?col:edge);
     text(!j&&lv>=2?'首用':j?'强化':'普通',x+8,y+14,45,!j&&lv>=2?lavender:col);
     text(!j&&lv>=2?(lv===3?'每单首次 · ':'烫金后每单首次 · ')+C.giltBonus[i]:desc,x+58,y+14,253,ivory,12);
     if(active)icon('star',x+316,y+3,21);
   });
 }
 function pressPage(){
   const i=state.card,z=M.printQuote(s,i),lv=v.prints[i],max=lv>=3,worn=v.deck.includes(i);
   const room=v.deck.length<M.cardSlots(v),load=lv>0&&(worn||room);
   cardRack();
   pane(427,58,360,340);
   cardFace(i);
   if(max){
     pane(435,267,344,77,dark);
     icon('crown',448,281,43);
     text('烫金完成 · 每单首用',503,285,261,gold,14);
     text(C.giltBonus[i]+'，同时保留强化效果。',503,309,266,pale);
     text(s.cards.run?'本局牌组保持不变。':'拆下后也会保留印制进度。',503,329,265,mint);
   }else{
     text(lv===2?'送达 '+s.cards.studies[7]+'/'+z.need:'库存 / 用量',438,278,88,dim);
     right(z.can?'点击材料备料   ·   可用预留库存':z.reason+'   ·   点击材料备料',775,278,246,z.can?pale:melon,12);
     costTiles(z,435,294,344,50);
   }
   const hint=max?'这张装配牌已满级。':z.can&&lv===2?'完成烫金，来自工业园的这张牌在新牌局中每单首用额外生效。':z.can?'消耗列出的材料。强化后手动携带的这张牌将永久使用强化效果。':z.reason;
   const help=!lv?'请先印制。':!load?'卡槽已满，请先卸下一张牌。':worn?'从下局起不再携带，已有牌局不受影响。':'带进每一局的起始牌组，已有牌局不变。';
   button('print',435,350,171,40,['印制  Enter','强化  Enter','烫金  Enter','已烫金'][lv],'honey','stamp',!max&&z.can,hint);
   button('deck',609,350,170,40,worn?'下局卸下  E':lv&&!room?'卡槽已满':'下局携带  E',worn?'purple':'green','cards',load,help);
 }
 function toWorkshop(i){
   if(!M.goods[i])return '';
   const m=item(state.id);
   const target=state.page==='press'?state.card:m?plan(m):{...recipe};
   const z=M.prepare(s,state.page,target);
   if(z&&z.cost[i])go('mine',i,z.cost,z.name,target);
   else go('mine',i);
   return 'click';
 }
 function adjustLevel(value){
   recipe.level=clamp(value,1,Q.manufactureInfo(q,recipe).maxLevel);
   return 'click';
 }
 function affordable(){
   const z=M.gearQuote(s,{...recipe,level:1});
   if(!z.can)return note(z.reason);
   let low=1,high=z.maxLevel;
   while(low<high){
     const mid=Math.ceil((low+high)/2);
     if(M.gearQuote(s,{...recipe,level:mid}).can)low=mid;
     else high=mid-1;
   }
   return adjustLevel(low);
 }
 function showFinished(m){
   state.id=m.id;state.replace=-1;
   if(m.owner>=0)state.hero=m.owner;
   else state.hero=q.team.reduce((best,k)=>compareFor(k,m).power>compareFor(best,m).power?k:best,q.team[0]);
 }
 function make(r){
   if(state.fx==='forge'&&t-state.at<.36)return '';
   const id=M.forge(game,r);
   if(!id)return note(game.millError);
   const m=item(id);
   showFinished(m);play('forge');
   notice(Q.ranks[m.rank]+' '+Q.itemName(m)+' 已存入背包并锁定');
   return 'reward';
 }
 function dress(m,confirm){
   const k=state.hero;
   if(m.owner>=0)return note('这件装备已穿戴，可在远征背包卸下');
   const old=item(q.cats[k].gear[m.slot]);
   if(old&&(!confirm||state.replace!==k)){state.replace=k;return 'click'}
   state.replace=-1;
   if(!Q.equip(game,k,m.id))return note(game.qError);
   notice(Q.heroes[k].name+' 穿上了 '+Q.itemName(m)+(old?'，原件已放回背包':''));
   return 'clear';
 }
 function chooseHero(k){
   if(!q.cats[k]?.open)return '';
   state.hero=k;state.replace=-1;
   return 'click';
 }
 function cycle(delta,page=false){
   const ids=openCats(),i=ids.indexOf(state.hero);
   if(!page)return chooseHero(ids[(i+ids.length+delta)%ids.length]);
   const pages=Math.ceil(ids.length/3),dest=(Math.floor(i/3)+pages+delta)%pages;
   return chooseHero(ids[Math.min(ids.length-1,dest*3+i%3)]);
 }
 function print(){
   if(state.fx==='print'&&t-state.at<.45)return '';
   const i=state.card,n=M.cardSlots(v);
   if(!M.print(game,i))return note(game.millError);
   play('print');
   const more=M.cardSlots(v)>n?'，增加 1 个卡槽':'';
   notice(card(i).name+['',' 印制完成',' 已永久强化',' 已烫金'][v.prints[i]]+more+(v.deck.includes(i)?'，下局生效':'，按 E 携带'));
   return 'reward';
 }
 function carry(i){
   if(!M.equipCard(game,i))return note(game.millError);
   const on=v.deck.includes(i);
   notice(card(i).name+(on?' 已加入下局牌组':' 已从下局牌组卸下')+(s.cards.run?'，当前牌局保持不变':''));
   return on?'bell':'click';
 }
 function design(){
   state.id=0;state.replace=-1;state.fx='';
   return 'click';
 }
 function action(id){
   if(typeof id!=='string'||!id.startsWith('ms:'))return '';
   const [,op,arg]=id.split(':'),n=Number(arg);
   if(state.replace>=0&&!['cancel','replace','hero','cycle'].includes(op))return '';
   if(op==='source')return toWorkshop(n);
   if(state.page==='press'){
     if(op==='cards')return 'nextCards';
     if(op==='card'&&card(n)&&n>=0&&n<8){state.card=n;state.fx='';return 'click'}
     if(op==='print')return print();
     if(op==='deck')return carry(state.card);
     if(op==='unload'&&v.deck.includes(n))return carry(n);
     return '';
   }
   if(state.page!=='forge')return '';
   if(op==='bag')return 'nextQuest';
   const m=item(state.id);
   if(m){
     switch(op){
       case 'hero':return chooseHero(n);
       case 'cycle':return cycle(n,true);
       case 'equip':case 'replace':return dress(m,op==='replace');
       case 'cancel':state.replace=-1;return 'click';
       case 'design':return design();
       case 'again':return make(plan(m));
       default:return '';
     }
   }
   switch(op){
     case 'nextMod':return action('ms:mod:1');
     case 'mod':
       if(!v.blueprints[recipe.set*6+recipe.slot]||![-1,1].includes(n))return '';
       recipe.mod=(recipe.mod+1+n+Q.mods.length+1)%(Q.mods.length+1)-1;
       break;
     case 'forge':return make(recipe);
     case 'last':if(!last())return '';showFinished(last());break;
     case 'slot':if(Q.slots[n]){recipe.slot=n;recipe.mod=-1}break;
     case 'set':if(Q.sets[n]){recipe.set=n;recipe.mod=-1}break;
     case 'blueprint':
       if(!Number.isInteger(n)||n<0||n>=36)return '';
       recipe.slot=n%6;recipe.set=Math.floor(n/6);recipe.mod=-1;break;
     case 'grade':
       if(!Q.ranks[n])return '';
       recipe.grade=n;return adjustLevel(recipe.level);
     case 'bump':if(Number.isInteger(n))return adjustLevel(recipe.level+n);return '';
     case 'max':return adjustLevel(60);
     case 'fit':return affordable();
     default:return '';
   }
   return 'click';
 }
 function key(code){
   const enter=code==='Enter'||code==='NumpadEnter';
   const dx=code==='ArrowLeft'?-1:code==='ArrowRight'?1:0;
   const dy=code==='ArrowUp'?-1:code==='ArrowDown'?1:0;
   if(state.page==='forge'){
     const m=item(state.id);
     if(m){
       if(code==='Escape'||code==='Backspace')return state.replace>=0?action('ms:cancel'):design();
       if(dx||dy)return cycle(dx||dy,!!dy);
       if(code==='KeyE')return dress(m,state.replace===state.hero);
       if(state.replace>=0)return '';
       if(code==='KeyR')return make(plan(m));
       if(code==='KeyB')return 'nextQuest';
       return '';
     }
     if(dx||dy){
       recipe.slot=(recipe.slot+dx+6)%6;recipe.set=(recipe.set+dy+6)%6;recipe.mod=-1;
       return 'click';
     }
     if(code==='Tab')return action('ms:mod:1');
     if(code==='KeyQ'||code==='KeyE')return action('ms:grade:'+clamp(recipe.grade+(code==='KeyQ'?-1:1),0,5));
     if(code==='Equal'||code==='NumpadAdd')return adjustLevel(recipe.level+1);
     if(code==='Minus'||code==='NumpadSubtract')return adjustLevel(recipe.level-1);
     if(code==='Home'||code==='End')return adjustLevel(code==='Home'?1:60);
     if(enter)return make(recipe);
     if(code==='KeyB')return 'nextQuest';
   }
   if(state.page==='press'){
     if(dx||dy)return action('ms:card:'+((state.card+8+dx+dy*4)%8));
     if(enter)return print();
     if(code==='KeyE')return carry(state.card);
   }
   return code==='Escape'||code==='Backspace'?'close':'';
 }
 return {open,paint,action,key,get confirming(){return state.replace>=0}};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryMillShopView;
