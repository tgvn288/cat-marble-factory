const FactoryPlugsView=(()=>{
'use strict';
const F=FactoryPlugs;
const {ink,dim,muted,mint,white,ivory,aqua,lavender,red,orange,gold}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {edge,plate,inset,art,slice,icon,cat,panel,box,bar,num,label,alpha,sparkle,clip,tick}=p;
 function peg(k,x,y,lit=false,t=0){
   x=Math.round(x);y=Math.round(y);
   const m=F.parts[k];
   if(lit)glow(x-10,y-10,20,20,m.color,.67);
   panel(x-11,y-10,23,22,ink,6);panel(x-9,y-9,19,18,m.color,5);
   panel(x-7,y-7,15,14,lit?'#6e4569':'#301f43',3);
   box(x-6,y-8,9,1,white);box(x-9,y-4,1,3,white);
   if(k===5||k===1||k===4){
     icon(k===5?'ghost':k===1?'coin':'star',x-8,y-8,16);
   }else if(k>=2){
     for(let yaw of [-3,3])tick(x+yaw,y,4,m.color,k===2?'l':'r');
   }else num('×2',x+1,y-4,1,m.color,'center',ink);
   if(lit)sparkle(x+7,y-7,3,white);
 }
 function board(t){
   const s=game.s,v=s.plugs,b=ui.draft||[],cap=F.sockets(s),tool=ui.tool??0,count=b.length;
   const [x,y,w]=windowFrame('弹钉改造台','wrench',752,403);
   label(game.zone.name+'   ·   每座车间可以保存三张图纸',x+w-50,y-25,12,ivory,'right',ink);
   const ox=x+4,oy=y+4;
   edge(x,y,476,273,false,6);
   clip(ox,oy,468,262,()=>{
     const name=['deck','night','sea'][s.line]+s.stage;
     slice(name,0,46,468,262,ox,oy);
     alpha(.14,()=>box(ox,oy,468,262,ink));
     for(let i=0;i<6;i++){
       const q=game.gates[i],xx=Math.round(ox+q.x-36),yy=Math.round(oy+q.y-123);
       const hue=q.mult?(i===0||i===4?'blue':'rose'):'green';
       plate(xx-q.w/2,yy-9,q.w,19,hue,3);
       num((q.mult?'×':'+')+q.num,xx,yy-5,1,ivory,'center',ink,1);
     }
     for(let i=0;i<9;i++){
       const xx=ox+52*i+2;
       plate(xx,oy+236,48,27,game.bins[i]>=5?'honey':'purple',3);
       num('×'+game.bins[i],xx+24,oy+245,1,game.bins[i]>=5?ink:ivory,'center',null);
     }
     for(let j=0;j<game.pins.length;j++){
       const pin=game.pins[j],xx=ox+pin.x-36,yy=oy+pin.y-123;
       if(pin.special){
         slice('marbles',28,56,28,28,xx-12,yy-12,24,24);
         if(game.zone.mark)icon(game.zone.mark,xx-8,yy-8,16);
         continue;
       }
       const slot=b.find(a=>a[0]===j);
       const hi=zone('peg'+j,xx-12,yy-12,25,25,'');
       if(slot)peg(slot[1],xx,yy,hi,t);
       else{
         panel(xx-8,yy-8,17,17,ink,4);
         panel(xx-7,yy-7,15,15,'#645a8f',4);panel(xx-6,yy-6,13,13,'#2b2e5a',3);
         num('+',xx,yy-4,1,aqua,'center');
         if(hi&&tool>=0)alpha(.8,()=>peg(tool,xx,yy,true,t));
       }
     }
   });
   const a=x+486,u=y;
   label('配件   '+count+' / '+cap,a+3,u+12,13,gold,'left',ink,true);
   label('每种效果每颗只算一次',a+235,u+12,11,dim,'right');
   for(let j=0;j<6;j++){
     const d=F.parts[j],xx=a+119*(j%2),yy=u+28+Math.floor(j/2)*40,live=tool===j,locked=d.need>s.unlocked;
     const hi=zone('tool'+j,xx,yy,115,37,'',!locked);
     inset(xx,yy,115,37,live?'#315454':hi?'#4b3150':'#2b2038',live?mint:'#815977');
     if(locked)icon('lock',xx+4,yy+6,23);else peg(j,xx+18,yy+17,live);
     label(locked?'通过 '+d.need+' 站':d.name,xx+38,yy+17,12,live?mint:locked?dim:ivory,'left',ink,true);
     if(live)stroke(xx+1,yy+1,113,34,mint);
   }
   inset(a,u+152,234,51);
   const item=F.parts[tool]||F.parts[0];
   label(item.desc,a+9,u+166,12,ivory,'left',null,true,219);
   label('已触发 '+FactoryGame.short(v.hits[tool]||0)+' 颗',a+9,u+187,11,item.color);
   const price=F.price(s);
   modalButton('socketPlus',a,u+208,235,33,price?'增加一个位置   '+price+' 鱼干':'位置已全部扩建','teal','fish',price===undefined||price>s.fish);
   label('先选配件，再点左边的 + 号安装。',a+2,u+257,11,dim);
   label('图纸',x+3,y+290,11,ivory);
   for(let i=0;i<3;i++)modalButton('scheme'+i,x+33+i*43,y+278,41,25,['A','B','C'][i],i===ui.scheme?'honey':'purple');
   for(let i=0;i<3;i++)modalButton('pattern'+i,x+168+i*102,y+278,99,25,['均衡布局','聚拢中心','左右分流'][i],'purple');
   label('重复点同一个配件即可拆下。切图自动记住当前摆法。',x+3,y+319,11,dim);
   modalButton('wipeScheme',a,u+278,78,49,'清空','rose');
   modalButton('applyScheme',a+84,u+278,151,49,'保存并开工','green','wrench');
 }
 return {board,peg};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryPlugsView;
