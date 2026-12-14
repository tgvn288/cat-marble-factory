const FactorySkyView=(()=>{
'use strict';
const C=FactorySky,F=FactoryGame;
const {ink,ivory,gold,dim,lavender,orange,aqua,white,mint,red,muted}=FactoryPixels.colors;
const coords=[
 [[39,165],[103,89],[114,213],[237,45],[229,222],[187,127],[317,139]],
 [[178,231],[93,174],[263,183],[54,82],[305,70],[174,120],[177,35]],
 [[52,140],[99,63],[133,221],[209,39],[244,216],[228,126],[319,101]]
];
const col=['#ff965b','#60f7e8','#df9bff'];
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {g,box,plate,inset,panel,art,slice,icon,cat,num,label,alpha,clip,bar,sparkle,tick,edge}=p;
 function line(x1,y1,x2,y2,connected,c){
   const len=Math.ceil(Math.hypot(x2-x1,y2-y1));
   for(let j=0;j<len;j++){
     if(!connected&&j%8>4)continue;
     const x=x1+(x2-x1)*j/len|0,y=y1+(y2-y1)*j/len|0;
     box(x-1,y-1,3,3,connected?c:'#837698');
     if(connected)box(x,y,1,1,'#fff3ce');
   }
 }
 function windowSky(t){
   const s=game.s,v=s.sky;
   const [x,y,w]=windowFrame('扩建星图','orbit',654,416);
   const tab=ui.skyTab??0,sel=ui.node??0,set=C.charts[tab],selected=set[sel];
   icon('starbit',x+w-140,y-40,26);
   num(v.stars,x+w-90,y-32,2,gold,'center',ink,1);
   for(let j=0;j<3;j++){
     const total=C.charts[j].filter(e=>v.levels[e.id]>0).length;
     modalButton('skyTab'+j,x+j*123,y,119,29,C.names[j]+'  '+total+'/7',j===tab?'honey':'purple');
   }
   modalButton('manager',x+377,y,245,29,'自动化与采购策略','teal','auto');
   const yy=y+34;
   slice('charts',0,275*tab,365,275,x,yy);
   stroke(x,yy,365,275,ink,2);
   for(let i=0;i<7;i++){
     const e=set[i],point=coords[tab][i];
     for(let prev of e.req){
       const a=coords[tab][prev];
       line(x+a[0],yy+a[1],x+point[0],yy+point[1],v.levels[set[prev].id]>0,col[tab]);
     }
   }
   for(let i=0;i<7;i++){
     const e=set[i],pt=coords[tab][i],px=x+pt[0],py=yy+pt[1];
     const lvl=v.levels[e.id],open=C.unlocked(v,e.id),on=sel===i;
     const hot=zone('skyNode'+i,px-24,py-24,48,53,'');
     if(on||hot||lvl)glow(px-18,py-18,36,36,on?gold:col[tab],on?.78:.43,9);
     panel(px-22,py-22,45,44,ink,11);panel(px-20,py-20,41,40,on?gold:lvl?col[tab]:open?'#a88bb3':'#5b486f',10);
     panel(px-18,py-18,37,36,open?'#322453':'#29203e',9);
     icon(open?e.icon:'lock',px-12,py-15,25);
     panel(px-15,py+10,31,13,ink,2);
     num(lvl+'/'+e.cap,px,py+13,1,lvl===e.cap?mint:ivory,'center');
     if(lvl>=1)sparkle(px+13,py-15,Math.floor(3+Math.sin(t*5+e.id)),white);
     if(on){tick(px-27,py,4,gold,'r');tick(px+27,py,4,gold,'l')}
   }
   const r=x+377,item=selected,lv=v.levels[item.id],max=lv===item.cap,unlocked=C.unlocked(v,item.id);
   inset(r,yy,245,160,'#281e3d');
   icon(item.icon,r+10,yy+8,32);
   label(item.name,r+49,yy+25,15,col[tab],'left',ink,true);
   num('LV.'+lv+'/'+item.cap,r+233,yy+21,1,ivory,'right');
   label(item.desc,r+11,yy+59,12,ivory,'left',null,false,222);
   if(item.extra)label(item.extra,r+11,yy+80,11,dim,'left',null,false,222);
   else if(item.req.length)label('前置  '+item.req.map(z=>set[z].name).join('、'),r+11,yy+80,11,unlocked?mint:dim,'left',null,false,222);
   else label('起点 · 无需点亮其他星星',r+11,yy+80,11,dim);
   const text=max?'已点满':!unlocked?'先点亮上游星星':'点亮   '+item.cost+' 星砂';
   modalButton('skyBuy',r+9,yy+105,226,41,text,'honey','starbit',!unlocked||max||v.stars<item.cost);
   inset(r,yy+165,245,110,'#2d233e');
   label('每站达标 +1 星砂',r+10,yy+181,12,gold,'left',ink,true);
   label('扩建 +'+C.bonusStars(v)+' 星砂，也可以用鱼干兑换。',r+10,yy+202,11,ivory);
   label('每兑换 3 次，扩建多送 1 份，最多多送 4 份。',r+10,yy+219,10,dim,'left',null,false,226);
   modalButton('exchange',r+9,yy+234,226,32,v.tracks>=25?'兑换完毕':F.short(C.price(v))+' 鱼干换 1 星砂','teal','fish',v.tracks>=25||s.fish<C.price(v));
   modalButton('skyRefund',x,y+314,154,32,'重置这张星图','purple','rebuild',!set.some(e=>v.levels[e.id]));
   label('免费返还本图全部星砂',x+170,y+329,11,dim);
   modalButton('showMap',x+w-241,y+314,114,32,'地图','teal','map');
   modalButton('close',x+w-120,y+314,118,32,'继续生产','green');
 }
 function manager(t){
   const s=game.s,v=s.sky,[x,y,w]=windowFrame('管理室','auto',518,378);
   label('自动采购策略',x+3,y+12,13,gold,'left',ink,true);
   label(s.lab[4]?'每秒最多买 '+(1+v.levels[17]*2)+' 项普通升级':'需在研究页解锁自动采购',x+w-7,y+12,11,dim,'right');
   for(let i=0;i<4;i++)modalButton('priority'+i,x+122*i,y+29,119,31,C.strategies[i],v.priority===i?'honey':'purple');
   const rows=[
     ['auto','自动采购','用金币买升级，不会花鱼干。','pref:auto',s.lab[4],s.prefs.auto,'研究'],
     ['flag','自动换站','达标后前往下一车间，不会自动扩建。','pref:advance',true,s.prefs.advance,''],
     ['bell','自动追铃','优先跟随铃铛，手动瞄准可暂时接管。','ai0',v.levels[15],v.prefs[0],'铃声追踪'],
     ['gift','自动收礼','收礼时再送 1 条鱼干。','ai1',v.levels[16],v.prefs[1],'空中快递'],
     ['book','自动委托','委托达标就领鱼干。','ai2',v.levels[18],v.prefs[2],'值班主任'],
     ['pin','自动瞄准','选高产门，金标日班追光、海班换门。','ai3',v.levels[20],v.prefs[3],'智能导航']
   ];
   for(let i=0;i<6;i++){
     const [sym,name,desc,id,owned,on,lock]=rows[i],yy=y+68+33*i;
     inset(x,yy,w,31);
     icon(sym,x+4,yy+4,22);label(name,x+32,yy+15,12,ivory,'left',ink,true);
     label(owned?desc:'需要 '+lock+(i?' · 在发条座点亮':' · 用 8 鱼干解锁'),x+101,yy+15,11,owned?dim:muted,'left',null,false,w-185);
     modalButton(id,x+w-64,yy+2,58,27,owned?on?'开':'关':'锁定',on?'green':'purple','',!owned);
   }
   modalButton('motorChart',x+2,y+271,147,35,'发条座','purple','orbit');
   modalButton('labJump',x+156,y+271,156,35,'永久研究','teal','lab');
   modalButton('close',x+319,y+271,166,35,'回去生产','green','wrench');
 }
 function sign(t){
   const v=game.s.sky;
   if(!v.total||ui.town||ui.toys||ui.mine||ui.round)return;
   const high=zone('skyMap',155,58,42,22,'扩建星图和管理室  O');
   panel(155,59,42,20,ink,4);panel(157,60,38,16,high?'#904994':'#563d6e',2);
   icon('orbit',156,58,20);keycap(177,61,'O',16,high);
   if(v.stars&&Math.sin(4*t)>.15)sparkle(158,61,3,gold);
 }
 function star(b,x,y,size){icon('starbit',x-9,y-9,18)}
 return {windowSky,manager,sign,star};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactorySkyView;
