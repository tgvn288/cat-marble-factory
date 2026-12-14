const FactoryDraftView=(()=>{
'use strict';
const D=FactoryDraft;
const {ink,white,gold,ivory,orange,dim,muted,mint,aqua,red,lavender}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap}){
 const {box,panel,label,num,inset,slice,icon,cat,bar,alpha,sparkle}=p;
 const thresholds=[2,3,4,6];
 const traits=[D.pairs,D.triples,D.fours,D.sixes];
 const nextBonus=(n,j)=>{const i=thresholds.findIndex(x=>x>n);return i<0?'六张已集齐':thresholds[i]+' 张 · '+traits[i][j].replace(/^[两三]张时/,'')};
 function pack(t){
   const s=game.s,v=s.draft,n=v.held;
   const [x,y,w]=windowFrame('本轮强化  ·  DRAFT','cards',701,407);
   modalButton('draftShelf',x+194,y-40,130,28,'收藏 '+v.found.filter(Boolean).length+'/24','teal','book');
   modalButton('draftLineup',x+330,y-40,138,28,'已装备 '+v.stack.length+' 张','honey','cards');
   label('待选 '+n+' 张',x+w-50,y-26,13,mint,'right',ink,true);
   const text=n?'三选一   ·   本轮持续生效。同色 2、3、4、6 张各有加成。':!v.first?'本轮入袋 '+Math.min(350,Math.floor(s.stats.balls-v.startBalls))+' / 350 颗弹珠，满 350 颗获得一次三选一。':'车间达标可三选一。扩建时可带走 '+D.slots(v)+' 张，金标班能解锁更多传承位。';
   label(text,x+5,y+13,12,ivory);
   if(n)for(let i=0;i<3;i++){
     const k=v.choices[i],d=D.powers[k],j=D.suit(k),now=game.match[j],color=D.inks[j],x0=x+226*i,y0=y+32,w0=219;
     const hi=zone('draftPick'+i,x0,y0,w0,201);
     if(hi)glow(x0,y0,w0,203,color,.5);
     panel(x0,y0,w0,201,hi?white:color,6);panel(x0+2,y0+2,215,196,ink,5);
     const art=d[3];
     slice('postal',art%8*128,Math.floor(art/8)*78,128,78,x0+7,y0+7,205,85);
     keycap(x0+11,y0+12,''+(i+1),19,hi);
     panel(x0+11,y0+75,197,25,'#251730ec',3);
     label(D.suits[j]+'   ·   '+d[0],x0+109,y0+87,14,color,'center',ink,true);
     label(d[2],x0+109,y0+116,12,ivory,'center',ink,true,204);
     label(nextBonus(now,j),x0+109,y0+139,11.5,thresholds.includes(now+1)?gold:dim,'center',ink,false,205);
     modalButton('draftPick'+i,x0+10,y0+153,199,38,thresholds.includes(now+1)?'选取并激活组合':'选择这张牌',hi?'honey':'green',d[1]);
     if(hi)sparkle(x0+204,y0+6,3,white);
   }else{
     for(let j=0;j<4;j++){
       const yy=y+36+49*j,a=game.match[j];inset(x,yy,w,46);
       icon(D.powers[j*6][1],x+9,yy+6,32);
       label(D.suits[j]+'  '+a+' 张',x+48,yy+22,14,D.inks[j],'left',ink,true);
       label(D.pairs[j],x+147,yy+13,11.5,a>=2?mint:dim,'left',ink,false,210);
       label('4 张 · '+D.fours[j],x+147,yy+32,11.5,a>=4?mint:dim,'left',ink,false,224);
       label(D.triples[j],x+378,yy+13,11.5,a>=3?gold:dim,'left',ink,false,279);
       label('6 张 · '+D.sixes[j],x+378,yy+32,11.5,a>=6?gold:dim,'left',ink,false,279);
     }
   }
   label('优先选择',x+4,y+258,12,dim);
   for(let i=0;i<5;i++)modalButton('draftStyle'+i,x+65+i*81,y+243,76,29,i?D.suits[i-1]:'均衡',i===v.focus?'honey':'purple');
   modalButton('draftDelegate',x+w-193,y+242,193,31,v.auto?'工头代选  开':'工头代选  关',v.auto?'green':'purple','auto');
   label(ui.draftFrom==='prestige'?'返回扩建时可更改传承牌。':'本轮可累积，代选会优先凑组合。',x+4,y+307,12,dim);
   modalButton('draftAgain',x+w-360,y+288,178,39,v.redealt>=D.rerolls(v)?'本组重抽用完':'免费重抽  '+(D.rerolls(v)-v.redealt)+' / '+D.rerolls(v),'teal','rebuild',!n||v.redealt>=D.rerolls(v));
   modalButton(ui.draftFrom==='prestige'?'back':'close',x+w-176,y+288,176,39,ui.draftFrom==='prestige'?'回到扩建':'返回生产','green','factory');
 }
 function shelf(t,active){
   const s=game.s,v=s.draft,[x,y,w]=windowFrame(active?'本轮牌组':'强化收藏册','cards',724,416);
   const ids=active?v.stack:D.powers.map((_,i)=>i),picks=game.match;
   const chosen=ids.includes(ui.heir)?ui.heir:ids[0];
   const stored=D.inheritance(v);
   label(active?'传承 '+D.slots(v)+' 张，空位自动带走最近的牌。方向键选牌，回车固定。':'每一轮选到的新牌都会在这里留下记录。',x+145,y-26,12,dim,'left',null,false,372);
   modalButton(active?'draftShelf':'draftLineup',x+w-157,y-39,112,28,active?'全部收藏':'本轮牌组','honey');
   let hover=-1;
   for(let i=0;i<(active?Math.max(8,ids.length):24);i++){
     const k=ids[i],d=D.powers[k],xx=x+i%4*174,yy=y+Math.floor(i/4)*42;
     const hi=d&&zone('draftView'+k,xx,yy,169,40);
     if(hi)hover=k;
     const lit=chosen===k||hi;
     inset(xx,yy,169,40,lit?'#5c3b53':'#2b2338',lit?gold:'#745572');
     if(!d){label('未装备',xx+84,yy+20,12,muted,'center');continue}
     icon(d[1],xx+5,yy+4,31);
     label(d[0],xx+43,yy+12,12,D.inks[D.suit(k)],'left',ink,true,110);
     label(v.heirs.includes(k)?'已固定 '+(v.heirs.indexOf(k)+1):stored.includes(k)?'自动传承':v.stack.includes(k)?'本轮生效':v.found[k]?'已收集':'未收集',xx+43,yy+28,11,stored.includes(k)?gold:v.found[k]?mint:muted);
   }
   if(active)for(let j=0;j<4;j++){
     const yy=y+129+30*j,a=picks[j];inset(x,yy,w,28);
     label(D.suits[j]+'  '+a+' 张',x+14,yy+14,12,D.inks[j],'left',ink,true);
     label(a>=2?'当前 · '+traits[thresholds.findLastIndex(n=>a>=n)][j]:'等待同色组合',x+117,yy+14,11.5,a>=2?mint:dim,'left',ink,false,264);
     label(nextBonus(a,j),x+390,yy+14,11.5,a>=3?gold:dim,'left',ink,false,294);
   }
   const j=active?chosen:hover>=0?hover:chosen,power=D.powers[j];
   if(power){
     icon(power[1],x+2,y+252,30);label(power[0]+'   ·   '+power[2],x+41,y+268,13,D.inks[D.suit(j)],'left',ink,true,w-48);
   }else label('还没有装备本轮强化，先去生产弹珠。',x+4,y+268,12,dim);
   modalButton('draft',x,y+296,145,38,'回到三选一','purple','cards');
   if(active){
     const pinned=v.heirs.includes(j);
     const action=pinned?'取消固定':v.heirs.length>=D.slots(v)?'替换最早固定牌为':'固定';
     modalButton('draftPass',x+153,y+296,316,38,power?action+'「'+power[0]+'」':'尚未选牌','honey','treasure',!power);
     if(ids.length<=8)label('本轮将带走    '+(stored.map(i=>D.powers[i][0]).join('   ·   ')||'未选牌'),x+6,y+103,12,gold,'left',ink,true,w-20);
     else label('金标 '+D.total(v)+' 枚    传承 '+D.slots(v)+' 张',x+w-6,y+103,12,gold,'right',ink,true,326);
   }
   modalButton(ui.draftFrom==='prestige'?'back':'close',x+w-173,y+296,173,38,ui.draftFrom==='prestige'?'返回扩建':'回主厂','green','factory');
 }
 function sign(t){
   const v=game.s.draft;
   if(!v.held)return;
   const x=538,y=68;
   if(Math.floor(3*t)%2)glow(x,y,50,20,gold,.55);
   modalButton('draft',x,y,51,23,'+'+v.held,'honey','cards',false,'主厂三选一  ·  按 [ 选牌');
 }
 return {pack,shelf,sign};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryDraftView;
