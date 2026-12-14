const FactoryBeltsView=(()=>{
'use strict';
const B=FactoryBelts,F=FactoryGame;
const {ink,white,gold,ivory,dim,mint,aqua,red,lavender}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow}){
 const {box,edge,plate,panel,inset,icon,num,art,clip,alpha,cat,slice,bar,label,tick,sparkle}=p;
 const size=48;
 function machine(i,x,y,k,c){
   slice('packing',k*48,c*48,48,48,x,y,47,47);
 }
 function segment(a,b,x,y,c,t){
   const dx=B.x(b)-B.x(a),dy=B.y(b)-B.y(a);
   const xx=x+B.x(a)*size+24,yy=y+B.y(a)*size+24;
   const w=dx?50:22,h=dy?50:22,xx0=xx+24*dx-w/2,yy0=yy+24*dy-h/2;
   box(xx0,yy0,w,h,ink);
   box(xx0+2,yy0+2,w-4,h-4,c);
   box(xx0+4,yy0+4,w-8,h-8,'#273149');
   for(let u=0;u<4;u++){
     const step=(Math.floor(t*21)+12*u)%48;
     box(xx+dx*step-(dx?2:6),yy+dy*step-(dy?2:6),dx?4:12,dy?4:12,'#475070');
   }
   tick(xx+dx*23,yy+dy*23,4,c,dx===1?'r':dx===-1?'l':dy>0?'d':'u');
 }
 function store(t,x,y,r,w=254){
   slice('depot'+r,0,0,267,84,x,y,w,65);
   for(let j=0;j<4;j++){
     const xx=x+((j*51+Math.floor(t*28))%(w-32));
     icon('parcel',xx,y+19,32);
   }
   cat(game.s.cat,Math.floor(t*2)%2,true,x+w-66,y+1,56);
 }
 function plan(t){
   if(!game.bench)B.select(game,game.s.belts.index);
   const s=game.s,v=s.belts,k=v.index,b=game.bench,f=B.flows[k],paths=v.paths[k],data=B.stats(v);
   const [x,y,w]=windowFrame('弹珠包装厂','parcel',746,424),rr=Math.floor(k/6);
   modalButton('warehouses',x+141,y-40,148,28,'图纸  '+B.count(v)+'/24','purple','book');
   modalButton('assembly',x+295,y-40,164,28,'流水线升级','honey','speed');
   icon('lumber',x+w-195,y-36,21);num(F.short(s.village.wood),x+w-169,y-29,1,gold);
   icon('star',x+w-110,y-36,21);num(B.stars(v)+'/72',x+w-86,y-29,1,gold);
   const xx=x+5,yy=y+5,u=x+453;
   inset(x,y,442,298,'#201f39','#8d667e');
   for(let i=0;i<54;i++){
     const l=xx+B.x(i)*48,m=yy+B.y(i)*48;
     const hi=zone('belt:'+i,l,m,48,48);
     panel(l,m,47,47,hi?'#68517a':(B.x(i)+B.y(i))%2?'#383352':'#403858',3);
     box(l+4,m+1,39,1,'#564865');box(l+5,m+5,2,2,'#837294');box(l+39,m+38,2,2,'#29243c');
     if(f.blocks.includes(i))machine(i,l,m,5,rr);
     if(hi)stroke(l+1,m+1,45,45,B.parts[b.c][1]);
   }
   for(let c=0;c<paths.length;c++){
     const run=paths[c],col=B.parts[c][1];
     for(let j=1;j<run.length;j++)segment(run[j-1],run[j],xx,yy,col,t);
     for(let j=1;j<run.length;j++){
       const i=run[j],l=xx+B.x(i)*48+24,m=yy+B.y(i)*48+24;
       if(f.map[i])continue;
       panel(l-9,m-9,18,18,col,3);panel(l-8,m-8,16,16,'#25354d',2);
       if(j===run.length-1)icon(B.parts[c][2],l-9,m-9,18);
     }
     if(run.length>=2)for(let k0=0;k0<(run.length-1)/3;k0++){
       const p=(t*(2.1+v.levels[0]*.34)+3*k0)%(run.length-1),p0=Math.floor(p);
       const a=run[p0],d=run[p0+1],f=p-p0;
       const px=xx+24+(B.x(a)*(1-f)+B.x(d)*f)*48,py=yy+24+(B.y(a)*(1-f)+B.y(d)*f)*48;
       panel(px-6,py-6,13,13,ink,5);panel(px-5,py-5,11,11,col,4);box(px-3,py-4,5,2,white);
     }
   }
   for(let i=0;i<54;i++){
     const d=f.map[i];if(!d)continue;
     const l=xx+B.x(i)*48,m=yy+B.y(i)*48;
     const part=d.last?4:d.j,on=paths[d.c].includes(i);
     machine(i,l,m,part,d.c);
     panel(l+2,m+1,18,15,ink,2);
     if(d.j&&d.last)icon('parcel',l+4,m,15);
     else if(!d.j)num('IN',l+11,m+5,1,B.parts[d.c][1],'center');
     else num(d.j,l+11,m+5,1,ivory,'center');
     if(on){panel(l+34,m+35,10,10,ink,3);box(l+36,m+37,6,5,mint)}
     if(!d.j&&paths[d.c].length===1&&d.c===b.c&&Math.sin(6*t)>-.6)sparkle(l+37,m+5,4,gold);
   }
   for(let i of b.hint){
     const l=xx+B.x(i)*48,m=yy+B.y(i)*48;
     stroke(l+1,m+1,45,45,Math.sin(6*t)>0?gold:mint,3);
   }
   modalButton('undoBelts',x,y+305,76,37,'撤销','purple','',!b.history.length);
   modalButton('resetBelts',x+80,y+305,75,37,'重铺','purple');
   modalButton('hintBelts',x+159,y+305,96,37,'提示','teal','pin');
   modalButton('makeBelts',x+260,y+305,182,37,data.medal===3?'已达三星':'一键铺好并投产','green','auto',data.medal===3);
   store(t,u,y,rr,263);
   panel(u+5,y+5,171,49,'#1c162eee',4);
   label(B.roomNames[rr]+'  '+(k+1)+'/24',u+12,y+16,11,B.parts[rr][1],'left',ink);
   label(B.names[k],u+12,y+37,15,ivory,'left',ink,true);
   inset(u,y+69,263,95);
   label('从 IN 拖到同色木箱，依次经过数字。',u+7,y+84,12,white,'left',ink,false,249);
   label('右键擦除  ·  不能穿过货架或其他线',u+7,y+104,11,dim);
   for(let c=0;c<paths.length;c++){
     const a=paths[c],e=B.atEnd(f,c,a),xx=u+7+c*62;
     panel(xx,y+118,60,20,c===b.c?'#5c4061':'#301f38',3);
     icon(B.parts[c][2],xx,y+117,21);label(e?'接通':B.next(f,c,a)>=f.plan[c].stops.length-1?'到箱':B.next(f,c,a)+' 号',xx+23,y+128,11,e?mint:B.parts[c][1]);
   }
   label(b.warning||(data.full?'已开工！返回主厂也持续出货':'也可直接一键投产，奖励相同。'),u+8,y+150,11,b.warning?gold:data.full?mint:ivory,'left',ink,false,244);
   inset(u,y+168,263,68,'#332032');
   label('已用 '+data.total+' 格   ·   三星 ≤ '+f.target+' 格',u+9,y+184,12,gold);
   for(let j=0;j<3;j++)alpha(j<data.medal?1:.2,()=>icon('star',u+194+j*21,y+174,20));
   if(b.receipt)label('订单完成    鱼干 +'+b.receipt.fish+'   星砂 +'+b.receipt.dust,u+8,y+205,12,mint,'left',ink,true);
   else label('累计 '+F.short(v.boxes)+' 箱  ·  每分钟 '+(game.beltSpeed*60).toFixed(1)+' 箱',u+8,y+205,12,ivory);
   bar(u+8,y+218,246,11,v.carry,'honey');
   const z=B.count(v),auto=v.auto;
   modalButton('autoBelts',u,y+241,263,30,z===24?'24 条生产线已投产':z?auto?'自动铺设中   '+Math.ceil(B.buildTime(z)-v.build)+' 秒':'开启自动铺设后续图纸':'完成第一条线后可自动铺设',auto?'green':'purple','auto',z===0||z===24);
   modalButton('prevBelt',u,y+276,77,29,'上一张','purple','',k===0);
   modalButton('nextBelt',u+80,y+276,102,29,k===23?'已到末页':'下一张','honey','',!B.ready(v,k+1));
   modalButton('warehouses',u+185,y+276,78,29,'总览','purple');
   modalButton('close',u,y+310,263,32,'返回游戏   [ - ]','teal');
 }
 function list(t){
   const [x,y,w]=windowFrame('包装厂图纸','book',665,411);
   const v=game.s.belts,n=B.count(v);
   label('投产 '+n+'/24   ·   星级 '+B.stars(v)+'/72',x+w-44,y-26,13,gold,'right',ink,true);
   for(let i=0;i<4;i++){
     const yy=y+68*i;
     slice('depot'+i,0,0,267,84,x,yy,129,63);
     box(x,yy+37,129,24,'#241931ed');
     label(B.roomNames[i],x+65,yy+49,12,B.parts[i][1],'center',ink,true);
     for(let j=0;j<6;j++){
       const k=i*6+j,xx=x+134+j*84,ok=B.ready(v,k),m=v.best[k],lev=!m?0:1+Number(m<=B.flows[k].target+3)+Number(m<=B.flows[k].target);
       const high=zone('planAt'+k,xx,yy,80,63,'',ok);
       inset(xx,yy,80,63,k===v.index?'#593449':high&&ok?'#533354':'#2b223e',k===v.index?gold:'#75546d');
       num(('0'+(k+1)).slice(-2),xx+40,yy+7,1,ok?gold:dim,'center');
       label(B.names[k],xx+40,yy+28,11,ok?ivory:dim,'center',ink,true,74);
       if(ok&&lev)for(let a=0;a<3;a++)alpha(a<lev?1:.22,()=>icon('star',xx+12+a*19,yy+38,18));
       else if(ok)label('接单',xx+40,yy+47,11,mint,'center',ink);
       else icon('lock',xx+32,yy+40,16);
     }
   }
   label('每颗星全厂金币 +4.5%。切换图纸或扩建都保留成果。',x,y+296,12,dim);
   modalButton('packing',x+w-167,y+283,167,40,'返回包装厂','teal','parcel');
 }
 function upgrades(t){
   const [x,y,w]=windowFrame('包装厂 · 自动出货','parcel',574,393),s=game.s,v=s.belts;
   icon('lumber',x+w-135,y-38,24);num(F.short(s.village.wood),x+w-104,y-29,1,gold);
   store(t,x,y,Math.floor(v.index/6),244);
   label('生产线 '+B.count(v)+' 条  ·  '+(game.beltSpeed*60).toFixed(2)+' 箱 / 分',x+261,y+14,13,mint,'left',ink,true);
   label('每箱木材 +'+(1+v.levels[1])+'   ·  每 5 箱鱼干 +1',x+261,y+37,12,ivory);
   label('累计出货 '+F.short(v.boxes)+' 箱',x+261,y+58,11,dim);
   B.upgrades.forEach(([name,ic,desc,cost],i)=>{
     const yy=y+76+i*59,price=cost[v.levels[i]];
     inset(x,yy,w,55);icon(ic,x+7,yy+9,36);
     label(name,x+53,yy+16,13,gold,'left',ink,true);
     num('LV.'+v.levels[i],x+125,yy+13,1,aqua);
     label(desc,x+53,yy+36,12,dim);
     modalButton('lineUp'+i,x+w-172,yy+8,165,38,price?'升级   '+price+' 木材':'满级','green','lumber',!price||!B.count(v)||s.village.wood<price);
   });
   label(B.count(v)?'包装厂使主厂金币收益 ×'+game.beltWorth.toFixed(3):'接通第一条线后可升级设备。',x+1,y+275,13,gold,'left',ink,true);
   label('在其他车间和离线时继续出货。',x+1,y+300,12,dim);
   modalButton('packing',x+w-168,y+264,168,43,'回包装厂','honey','parcel');
 }
 return {plan,list,upgrades};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryBeltsView;
