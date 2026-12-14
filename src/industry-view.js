const FactoryIndustryView=(()=>{
'use strict';
const I=FactoryIndustry,F=FactoryGame;
const {ink,white,gold,ivory,orange,dim,muted,mint,aqua,red,lavender}=FactoryPixels.colors;
const buyN=[1,10,Infinity];
const compact=(n,d=1)=>F.short(Math.floor(n),d);
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {art,panel,box,label,num,width,inset,plate,edge,slice,bar,sparkle,clip,tick,icon,cat,alpha}=p;
 function switcher(x,y){
   for(let j=0;j<3;j++)modalButton('branchQty'+j,x+j*46,y,43,26,['×1','×10','MAX'][j],(ui.branchQty||0)===j?'honey':'purple');
 }
 function banner(x,y,w,t,d){
   const s=game.s,v=s.industry,pick=ui.branchId;
   art('avenue'+d,x+1,y,w-2,104);
   clip(x,y,w,104,()=>{
     for(let i=0;i<6;i++){
       const k=d*6+i,xx=x+10+120*i,active=v.lv[k],lit=zone('branchShow'+k,xx,y+1,110,98,I.brands[k]);
       if(active){
         const smoke=k===0||[2,5,6,10,16].includes(k);
         if(smoke&&s.prefs.motion)for(let j=0;j<3;j++){
           const tick=(j/3+t*.47)%1;
           alpha(.6-tick*.56,()=>panel(xx+17+tick*18,y+22-tick*23,7+tick*6,6+tick*4,ivory,3));
         }
         if(pick===k||lit)glow(xx+9,y+27,75,57,gold,.8,9);
         slice('shops18',94*i,82*d,94,82,xx,y+12);
         icon(I.symbols[k],xx+36,y+30,22);
         const bob=s.prefs.motion&&Math.floor(t*2.7)%2;
         cat(k,Math.floor(t*2+i)%2,true,xx+61,y+48-bob,48);
         if(active>=10)for(let n=0;n<Math.floor(active/20)+1;n++)sparkle(xx+9+15*n,y+17-(n%2)*4,Math.floor(t*4+n)%5?1:2,n<3?gold:aqua);
         panel(xx+3,y+79,41,15,ink,3);
         num(active>=100?'MAX':'LV.'+active,xx+24,y+83,1,active>=100?gold:mint,'center',null);
         if(pick===k||lit)tick(xx+48,y+4+Math.round(Math.sin(t*7)),6,gold,'d');
       }else{
         alpha(.33,()=>slice('shops18',94*i,82*d,94,82,xx,y+12));
         icon('lock',xx+35,y+40,26);
         panel(xx+9,y+72,77,19,ink,2);label('第 '+(i+1)+' 站达标',xx+47,y+81,11,ivory,'center');
       }
     }
     if(I.size(v)){
       const speed=22+Math.min(I.total(v),400)/9;
       const xx=x+((t*speed)%(w+40))-34;
       icon('carticon',xx,y+83,24);
     }
   });
 }
 function head(x,y,w,n,bal){
   const text=n===1?compact(bal,2)+' 金币':compact(bal,2)+' 厂券';
   icon(n===1?'coin':'bond',x+w-200,y-40,26);
   label(text,x+w-45,y-27,13,n?gold:mint,'right',ink,true,132);
 }
 function list(t){
   const s=game.s,v=s.industry,d=ui.street??s.line,color=I.colors[d],sum=I.total(v),idx=I.rank(v);
   const [x,y,w]=windowFrame('连锁分厂','factory',752,434);
   modalButton('branchPerks',x+112,y-40,98,28,'奖励 '+idx+'/15','purple','cup');
   modalButton('overclock',x+213,y-40,91,28,'机台超频','honey','wrench');
   modalButton('mill',x+307,y-40,93,28,'工业园 F5','teal','factory');
   label('+'+compact(game.branchRate,2)+' / 秒',x+459,y-26,12,aqua,'center',ink,true,111);
   head(x,y,w,0,v.capital);
   banner(x,y,w,t,d);
   let left=x;
   for(let j=0;j<3;j++){
     const sector=I.sector(v,j);
     const open=v.lv.slice(j*6,j*6+6).filter(Boolean).length;
     modalButton('street'+j,left,y+107,132,26,I.streets[j]+' '+open+'/6',j===d?['honey','blue','teal'][j]:'purple');
     left+=136;
   }
   label('本街产量  ×'+I.factor(v,d).toFixed(2),x+491,y+120,12,color,'center',ink,true,155);
   switcher(x+w-136,y+107);
   let hovered=-1;
   for(let slot=0;slot<6;slot++){
     const k=slot+6*d,xx=x+365*(slot%2),yy=y+138+53*Math.floor(slot/2);
     const q=I.quote(s,k,buyN[ui.branchQty||0]),l=v.lv[k],locked=!l;
     const over=zone('branchShow'+k,xx,yy,357,50);
     const hi=over||ui.branchId===k;
     if(over)hovered=k;
     inset(xx,yy,357,50,locked?'#282232':hi?'#4d354c':'#2c243e',hi?color:'#775576');
     if(locked){
       icon('lock',xx+8,yy+10,30);
       label(I.brands[k],xx+44,yy+15,13,dim,'left',ink,true);
       label(F.shifts[d]+'第 '+(slot+1)+' 站达标后自动开业',xx+44,yy+34,11,muted);
       label(F.lines[d][slot].name,xx+346,yy+24,12,dim,'right',ink,true,106);
       continue;
     }
     icon(I.symbols[k],xx+5,yy+6,36);
     label(I.brands[k],xx+45,yy+15,13,ivory,'left',ink,true);
     label('Lv.'+l,xx+150,yy+15,11,l>=100?gold:color,'left',ink,true);
     label('+'+compact(I.rate(v,k),1)+' / 秒',xx+45,yy+33,11,mint,'left',ink,true,102);
     if(!q.capped){
       const next=Math.min(100,(Math.floor(l/10)+1)*10);
       label('Lv.'+next+' 翻倍',xx+152,yy+33,11,dim);
       box(xx+45,yy+43,180,2,'#5a4a63');box(xx+45,yy+43,180*(l%10)/10,2,color);
     }else label('产量 ×1024',xx+152,yy+33,11,gold);
     const text=q.capped?'已满级':(q.n>1?'+'+q.n+'    ':'')+compact(q.cost);
     modalButton('branchBuy'+k,xx+235,yy+6,116,38,text,'green',q.capped?'cup':'bond',!q.can);
     if(!q.can&&!q.capped)box(xx+243,yy+37,Math.min(1,v.capital/q.cost)*97,2,mint);
   }
   const selected=hovered>=0?hovered:ui.branchId,vv=v.lv[selected];
   const q=vv?I.quote(s,selected,buyN[ui.branchQty||0]):null;
   let line=sum===0?'在主厂完成第一个产值目标，自动开张第一家分厂。':idx<I.badges.length?'总等级 '+sum+' / '+I.badges[idx][0]+'   ·   下个奖励「'+I.badges[idx][1]+'」': '总等级已满，进入总厂奖励继续投资品牌。';
   if(vv&&q.n&&hovered>=0){
     line=I.brands[selected]+'    Lv.'+vv+' → '+(vv+q.n)+'     每秒 '+compact(I.rate(v,selected))+' → '+compact(I.value(selected,vv+q.n)*I.factor(v,d))+' 厂券';
   }
   label(line,x+3,y+309,12,idx===I.badges.length?gold:ivory,'left',ink,false,461);
   label('主厂收益 ×'+compactFloat(game.branchBoost),x+w-5,y+309,12,gold,'right',ink,true,224);
   modalButton('branchHelp',x,y+328,102,34,'说明','purple','book');
   modalButton('branchBulk',x+108,y+328,142,34,'一键投资','green','bond',!v.lv.some((l,i)=>l&&I.quote(s,i).can));
   modalButton('branchAuto',x+256,y+328,144,34,sum<15?'15 级请店长':v.auto?'店长  开':'店长  关',v.auto?'green':'purple','auto',sum<15);
   modalButton('branchPolicy',x+406,y+328,161,34,'投资  '+['全部','日班','夜班','海班'][v.opt],'teal','factory',sum<15);
   modalButton('close',x+w-149,y+328,149,34,'回主厂   =','honey','coin');
 }
 const compactFloat=n=>n<1000?String(Math.round(n*100)/100):F.short(n,2);
 function perks(t){
   const v=game.s.industry,sum=I.total(v),idx=I.rank(v);
   const [x,y,w]=windowFrame('总厂奖励','cup',748,432);
   label('已解锁 '+idx+'/15    总等级 '+sum+' / 1800',x+151,y-26,13,ivory,'left',ink,true);
   head(x,y,w,0,v.capital);
   for(let j=0;j<I.badges.length;j++){
     const [req,name,pic,desc]=I.badges[j];
     const xx=x+(j>=8?361:0),yy=y+j%8*38,have=sum>=req;
     const over=zone('perkHint'+j,xx,yy,357,36);
     inset(xx,yy,357,36,have?'#213940':over?'#50324b':'#29233c',over||j===idx?gold:have?'#458b83':'#664760');
     icon(pic,xx+6,yy+3,30);num(req,xx+44,yy+6,1,have?mint:gold);
     label(name,xx+91,yy+11,12,have?mint:ivory,'left',ink,true);
     label(have?'已生效':'总等级 '+req,xx+347,yy+11,11,have?mint:muted,'right',ink);
     label(desc,xx+44,yy+25,11,have?ivory:dim,'left',ink,false,304);
   }
   const cost=I.token(v);
   modalButton('brand',x+361,y+267,357,35,cost?'品牌 Lv.'+v.brand+'   升级 '+F.short(cost)+' 厂券':'连锁品牌已满级','honey','factory',sum<1800||!cost||v.capital<cost);
   label(sum<1800?'所有奖励自动生效，升满 18 家可继续投资品牌。':'品牌每级让主厂额外 +10% 金币，每条街 +5% 产量。',x+4,y+334,12,gold,'left',ink,true,420);
   modalButton('industry',x+w-231,y+316,231,39,'返回分厂','teal','factory');
 }
 function overclock(t){
   const s=game.s,v=s.industry,sum=I.total(v);
   const [x,y,w]=windowFrame('机台超频','wrench',691,423);
   head(x,y,w,1,s.money);switcher(x+155,y-39);
   label('用主厂金币升级。每项最高 '+I.limit+' 级，扩建后永久保留。',x+4,y+12,12,ivory);
   label('超频总等级 '+v.over.reduce((a,b)=>a+b,0),x+w-5,y+12,12,gold,'right',ink,true);
   const read=(i,l)=>['价值 ×'+compactFloat(1.16**l),'速度 +'+2*l+'%','每发 +'+l,'中门 +'+4*l,'金珠倍率 +'+3*l][i];
   for(let i=0;i<5;i++){
     const yy=y+30+52*i,[name,ic,desc]=I.machines[i];
     const q=I.quote(s,i,buyN[ui.branchQty||0],true);
     const hi=zone('noop',x,yy,w,49,'',false);
     inset(x,yy,w,49,hi?'#513450':'#29233d',hi?gold:'#7e5873');
     icon(ic,x+7,yy+5,37);
     label(name,x+50,yy+14,14,ivory,'left',ink,true);
     label('Lv.'+q.l,x+125,yy+14,12,aqua,'left',ink,true);
     label(desc,x+50,yy+34,12,dim,'left',ink,false,276);
     label(read(i,q.l),x+351,yy+14,12,gold,'left',ink,true,138);
     label(q.capped?'已达上限':'→  '+read(i,q.l+q.n),x+351,yy+33,12,mint,'left',ink,false,134);
     modalButton('clockBuy'+i,x+w-153,yy+5,146,39,q.capped?'已满级':q.locked?'首站达标开放':(q.n>1?'+'+q.n+'   ':'')+compact(q.cost,2),'green',q.capped?'cup':'coin',!q.can);
     if(!q.can&&!q.capped)box(x+w-143,yy+38,Math.min(1,s.money/Math.max(1,q.cost))*124,2,gold);
   }
   label('自动超频每秒买一级，单次花费不超过金币的 30%。 超频 4 级解锁第三阶专精。',x+4,y+301,12,dim,'left',null,false,w-6);
   modalButton('talents',x+219,y+317,128,34,'三阶专精',FactoryTalents.waiting(s.talents,v.over)?'green':'purple','diamond');
   modalButton('branchAssist',x,y+317,213,34,sum<560?'分厂总等级 560 解锁':v.assist?'自动超频  开':'自动超频  关',v.assist?'green':'purple','auto',sum<560);
   modalButton('industry',x+w-313,y+317,152,34,'连锁分厂','teal','factory');
   modalButton('close',x+w-155,y+317,155,34,'返回生产','honey','coin');
 }
 function guide(){
   const [x,y,w]=windowFrame('分厂账本','book',621,409),v=game.s.industry;
   const lines=[
   ['factory','开业','每个车间首次达标会开一家分厂。换班或扩建后照常经营。'],
   ['bond','厂券','所有分厂共用，升级只花厂券。每家开张时都会送一笔。'],
   ['cup','里程碑','每 10 级分厂自身产量翻倍。每条街每 100 级，全街产量 +25%。'],
   ['coin','分红','分厂总等级每 10 级，主厂金币收益 +2%。总厂还会送特殊奖励。'],
   ['auto','店长','开启后每秒用厂券为每家升一级。可选一条街专门投资。'],
   ['clock','离线','开启离线收益后，分厂离线也能全额赚厂券，店长照常投资。'],
   ['wrench','超频','超频单独花主厂金币，扩建保留。自动超频需要单独开启。'],
   ['rainbow','虹光珠','总等级 30 以后，投珠就能周期性触发。过门分裂仍有加成。']
   ];
   lines.forEach(([ic,name,txt],i)=>{
     const yy=y+i*34;
     if(i%2===0)panel(x,yy,w,33,'#251d34',3);icon(ic,x+5,yy+3,26);
     label(name,x+40,yy+16,13,gold,'left',ink,true);
     label(txt,x+102,yy+16,12,ivory,'left',null,false,w-111);
   });
   label('累计 '+compact(v.earned)+' 厂券   ·   已经发出 '+compact(v.prisms)+' 组虹光珠',x+6,y+305,12,mint,'left',ink,true,w-202);
   modalButton('industry',x+w-171,y+286,171,39,'返回分厂','honey','factory');
 }
 function show(t){
   if(ui.modal==='industry')list(t);
   if(ui.modal==='overclock')overclock(t);
   if(ui.modal==='branchPerks')perks(t);
   if(ui.modal==='branchHelp')guide();
 }
 return {show};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryIndustryView;
