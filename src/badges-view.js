const FactoryBadgesView=(()=>{
'use strict';
function create({game,p,ui,zone,windowFrame,modalButton,stroke}){
 const {box,panel,inset,edge,art,slice,icon,cat,alpha,label,num,bar,sparkle}=p;
 const {ink,dim,muted,gold,ivory,white,mint,aqua,lavender}=FactoryPixels.colors;
 const {themes,groups,goals,rank}=FactoryBadges;
 const count=(v,j)=>v.marks.slice(j*8,j*8+8).filter(Boolean).length;
 function book(t){
   const s=game.s,v=s.badges,r=rank(v.total);
   const [x,y,w]=windowFrame('工厂成就册','stamp',662,420);
   const tab=ui.badgeTab||0,locked=ui.round||ui.rush||s.cards.run?.phase==='play'&&!s.cards.run.sleep||s.tour.trip&&!s.tour.trip.sleep||s.diner.active||s.rail.trip||s.isles.flight||s.hatch.active;
   label('已盖章  '+v.total+' / '+goals.length,x+159,y-26,13,ivory,'left',ink,true);
   bar(x+257,y-33,182,14,v.total/goals.length,'green');
   modalButton('wardrobe',x+w-173,y-40,128,28,'机台外观 '+(r+1)+'/'+themes.length,'honey','paint');
   groups.forEach((title,i)=>{
     const c=count(v,i);
     const a=Math.floor(i*w/groups.length),b=Math.floor((i+1)*w/groups.length),cell=b-a-3;
     modalButton('badgeTab'+i,x+a,y,cell,26,title,tab===i?'honey':c===8?'teal':'purple');
     for(let j=0;j<8;j++)box(x+a+2+j*4,y+27,3,3,v.marks[i*8+j]?tab===i?gold:mint:'#594460');
   });
   for(let j=0;j<8;j++){
     const k=tab*8+j,[title,symAbout,sym,goal,read,go]=goals[k],value=read(s);
     const xx=x+j%2*318,yy=y+35+(j>>1)*64,won=v.marks[k];
     const hot=zone(locked?'noop':'jump:'+go,xx,yy,313,60,locked?'挑战结束后可以直接前往':'点击前往'+({factory:'机台',cats:'工头图鉴',lab:'研究',mill:'工业园',millPress:'印卡',millForge:'装备定制',millLab:'工业园研究',millOrders:'常客订单',spirits:'星灵伙伴',titan:'巨像讨伐'}[go]||'相关地点'),!locked);
     inset(xx,yy,313,60,won?'#244349':hot?'#503653':'#292039',won?'#49a190':hot?gold:'#75546d');
     if(!locked&&hot)stroke(xx+1,yy+1,311,57,gold);
     const cx=xx+29,cy=yy+29;
     if(won){
       panel(cx-16,cy-17,33,38,'#b04d4c',7);
       panel(cx-19,cy-19,39,38,'#f48c42',10);
       panel(cx-18,cy-18,37,35,'#ffe681',10);
       panel(cx-16,cy-16,33,31,'#7d433b',9);
       if(Math.floor(t*2+j)%5===1)sparkle(cx+12,cy-15,3,white);
     }else{
       panel(cx-17,cy-17,34,34,'#51405e',7);panel(cx-15,cy-15,30,30,ink,6);
     }
     alpha(won?1:.72,()=>icon(sym,cx-13,cy-13,26));
     label(title,xx+57,yy+14,13,won?gold:ivory,'left',ink,true);
     if(won)label('已盖章',xx+299,yy+14,11,mint,'right',ink,true);
     else label(FactoryGame.short(value)+' / '+FactoryGame.short(goal),xx+299,yy+14,11,lavender,'right',ink,false,104);
     label(symAbout,xx+57,yy+33,11,won?ivory:dim,'left',null,false,240);
     bar(xx+57,yy+44,242,9,won?1:value/goal,won?'green':'honey');
   }
   const next=themes[r+1]||themes[r];
   icon(next[2],x+3,y+302,31);
   label(r===themes.length-1?(v.total===goals.length?'全册盖满！':'全部机台外观已解锁 · ')+next[0]:'再集 '+(next[1]-v.total)+' 枚章  ·  解锁「'+next[0]+'」',x+43,y+308,13,gold,'left',ink,true);
   label(locked?'本局结束后可以从成就页前往。':'左右键切换分类，点击卡片直接前往。',x+43,y+330,11,dim);
   modalButton('jobs',x+w-248,y+301,112,37,'委托 Q','purple','cup');
   modalButton('wardrobe',x+w-129,y+301,128,37,'去换装','teal','paint');
 }
 function wardrobe(t){
   const s=game.s,v=s.badges,r=rank(v.total);
   const [x,y,w]=windowFrame('机台外观','paint',664,421);
   let show=ui.paintId??v.style;
   label('已拥有  '+(r+1)+' / '+themes.length,x+148,y-26,13,ivory,'left',ink,true);
   modalButton('badges',x+w-178,y-40,137,28,'成就册  '+v.total+'/'+goals.length,'teal','stamp');
   for(let n=0;n<themes.length;n++){
     const xx=x+n%3*102,yy=y+Math.floor(n/3)*41,def=themes[n],on=n===v.style;
     const hot=zone('lacquer'+n,xx,yy,98,41,n<=r?'点击装上「'+def[0]+'」':'预览「'+def[0]+'」');
     if(hot)show=n;
     inset(xx,yy,98,41,on?'#265255':'#281f38',hot?gold:on?mint:'#83546e');
     if(on||hot)stroke(xx+1,yy+1,96,39,hot?gold:mint);
     box(xx+5,yy+4,88,2,def[3]);box(xx+9,yy+4,27,1,def[4]);box(xx+67,yy+4,23,1,def[4]);
     panel(xx+5,yy+9,27,27,def[3]+'65',6);
     icon(def[2],xx+6,yy+10,25);
     label(def[0],xx+63,yy+15,12,n<=r?ivory:dim,'center',ink,true,57);
     if(n>r)icon('lock',xx+34,yy+22,15);
     label(n>r?def[1]+' 章':on?'使用中':'可使用',xx+(n>r?69:63),yy+30,11,n>r?muted:on?mint:gold,'center',ink);
   }
   const d=themes[show],xx=x+312,yy=y;
   inset(xx,yy,320,253,'#201931','#82647a');
   art(['deck','night','sea'][s.line]+s.stage,xx+22,yy+19,276,199);
   slice('frame'+(show||''),0,0,502,367,xx+11,yy+11,297,217);
   for(let i=0;i<5;i++){
     const sx=xx+52+i*54,sy=yy+79+Math.floor(Math.sin(i+2*t)*3);
     for(let k=0;k<4;k++)panel(sx-4,sy+k*35,9,9,(k+i)%2?d[3]:d[4],3);
   }
   const tx=xx+160+Math.round(52*Math.sin(t*1.25));
   for(let i=0;i<16;i++){
     const k=((t*.7+i/16)%1);
     const sx=tx+Math.sin(i*14.3+k*9)*k*80,sy=yy+51+k*145;
     panel(sx-4,sy-4,10,10,ink,3);panel(sx-3,sy-3,8,8,i%2?d[3]:d[4],3);box(sx-2,sy-2,3,2,white);
   }
   slice('cart'+(show||''),0,0,68,44,tx-30,yy+20,60,39);
   cat(s.cat,Math.floor(t*1.5)%2,true,tx-18,yy+16,36);
   panel(xx+59,yy+162,202,39,'#211833ef',4);
   icon(d[2],xx+75,yy+166,28);
   label(d[0],xx+178,yy+181,18,d[4],'center',ink,true);
   label(d[5],xx+160,yy+237,12,dim,'center',ink);
   label('点击已解锁的外观即可换装。',x+4,y+306,13,gold,'left',ink,true);
   label('会改变机台、灯带、小车和升级面板。',x+4,y+328,12,dim);
   label(show>r?'还差 '+(d[1]-v.total)+' 枚章':v.style===show?'当前外观':'已解锁',xx+9,y+290,13,show>r?lavender:mint,'left',ink,true,109);
   modalButton('close',x+w-118,y+272,118,38,'回到游戏','green');
   modalButton('skins',x+w-225,y+272,101,38,'弹珠','purple','burst');
 }
 return {book,wardrobe};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryBadgesView;
