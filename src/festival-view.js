const FactoryFestivalView=(()=>{
'use strict';
const L=FactoryFestival,F=FactoryGame;
const {ink,ivory,white,dim,gold,orange,aqua,mint,lavender,muted}=FactoryPixels.colors;
const tones=['#ffbef6','#ffe18c','#8ff4ef','#ff8170','#b1afff'];
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap}){
 const {g,box,panel,slice,art,icon,cat,clip,alpha,tick,sparkle,label,num,bar,inset,edge}=p;
 function bloom(ctx,x,y,parts,age,k,s=1){
    const hue=tones[k%tones.length],a=Math.min(1,age/1.25);
    const distance=(1-(1-a)**3)*51*s;
    ctx.alpha(Math.max(0,1-a**1.35),()=>{
      for(let i=0;i<parts;i++){
        const angle=i*Math.PI*2/parts+Math.PI*k/4;
        const len=distance*(i%2?.78:1);
        const u=Math.cos(angle)*len,v=Math.sin(angle)*len;
        if(a<.75)ctx.box(x+u*.82,y+v*.82+a*a*48,2,2,hue);
        const xx=x+u,yy=y+v+a*a*52;
        if(i%4===0)ctx.sparkle(xx,yy,3,white);
        else ctx.box(xx,yy,3,3,i%3===1?gold:hue);
      }
    });
 }
 function carriage(x,y,j,t){
   const which=j===0?0:1+(j-1)%3,dy=Math.round(Math.sin(11*t+j));
   slice('train',which*96,0,96,58,x,y+dy);
   if(j===0){
     cat(game.s.cat,Math.floor(t*2.7)%2,true,x+10,y+4+dy,30);
     for(let n=0;n<6;n++){
       const f=(t*1.3+n/6)%1,w=6+Math.round(14*f);
       alpha(.7*(1-f),()=>panel(x+62-60*f,y+6-f*38,w,w,'#fff3e0',4));
     }
     for(let k=0;k<21;k++){
       const length=7+k*3;
       box(x+89+k*4,y+27-k*1.2,4,5+length*.7,'#ffff8e36');
     }
   }else{
     for(let i=0;i<3;i++){
       const id=(j-1)*3+i;
       const yy=y+13+dy+Math.round(Math.sin(t*2+i+j));
       box(x+11+i*24,yy-1,23,24,'#543754');
       cat(id,Math.floor(t*2+i)%2,false,x+11+i*24,yy-3,25);
       box(x+11+i*24,yy+19,24,4,'#924349');box(x+12+i*24,yy+19,22,1,'#f4aa65');
     }
   }
   for(let i=0;i<2;i++){
     const dx=x+22+51*i,dy1=y+47+dy;
     for(let j=0;j<4;j++){
       const a=j*Math.PI/2-t*6;
       box(dx+4*Math.cos(a),dy1+4*Math.sin(a),2,2,'#fff28b');
     }
   }
 }
 function ride(t){
   const f=game.parade;if(!f)return;
   const n=f.index,u=f.time/L.duration,d=L.script[n],s=game.s;
   const phase=n*L.duration+f.time;
   const travel=s.prefs.motion?Math.round(phase*88):0;
   zone('firework',0,0,800,450,'',!f.held);
   box(0,0,800,450,ink);
   art('journey'+n,0,0);
   for(let q=0;q<43;q++){
     const x=795-((q*79+travel*.12)%790),y=48+((q*61+(n===3||n===4?phase*22:0))%212);
     if(n===0||n===1||n===5){
       if(q%3===0)sparkle(x,y,Math.max(1,Math.floor(2+1.5*Math.cos(phase*3+q))),ivory);
     }else if(n===3)box(x,y,2,2,white);
     else if(n===4){box(x,y,4,2,'#ffadd5');box(x+2,y+1,2,2,white)}
     else if(q%4===0){box(x-4,y-1,4,2,ivory);box(x,y+1,2,2,white);box(x+2,y-1,5,2,ivory)}
   }
   if(n===2){
     const x=112+(phase*43)%490,y=252-Math.round(82*Math.sin(u*Math.PI));
     slice('fishbook',19*40,Math.floor(phase*4)%2*32,40,32,x,y,94,75);
     for(let k=0;k<8;k++){
       box(x+44+(k%4-2)*(k+1),y+23-(k*5+phase*71)%34,3,4,'#c9fcff');
     }
   }
   for(let j=0;j<6;j++)art('trestle'+n,160*j-travel%160,312);
   let x=649+17*Math.sin(phase*.44);
   if(n===0&&s.prefs.motion)x=649-774*(1-Math.min(1,u*1.3))**2;
   for(let j=6;j>=0;j--)carriage(x-93*j,254,j,s.prefs.motion?phase:0);
   for(let j=0;j<3;j++){
     const xx=860-(travel*1.35+j*315)%945;
     box(xx-3,295,7,63,ink);box(xx+1,297,2,40,'#bb7f6a');
     panel(xx-8,284,17,17,ink,3);box(xx-6,288,13,10,'#ffad65');box(xx-4,289,9,7,'#ffe9a4');sparkle(xx,292,3,white);
   }
   const live=L.targets[n];
   for(let j=0;j<3;j++){
     const [xx,yy]=live[j],lit=f.mask&(1<<j);
     if(lit){
       icon('star',xx-10,yy-10,21);
       if(s.prefs.motion)sparkle(xx+11,yy-7,2,white);
     }else{
       const dy=Math.round(2*Math.cos(phase*3+j));
       glow(xx-14,yy-14,29,29,'#ffe382',.66);
       for(let a=0;a<12;a++)box(xx+23*Math.cos(a*Math.PI/6+phase*.81),yy+23*Math.sin(a*Math.PI/6+phase*.81),2,2,white);
       icon('balloon',xx-17,yy-17+dy,34);panel(xx-7,yy+16,15,13,ink,2);num(j+1,xx,yy+19,1,white,'center');
     }
   }
   for(const v of f.burst)bloom(p,v.x,v.y,26,v.age,v.color,v.id<0?.77:1.34);
   if(f.mask===7)for(let j=0;j<4;j++)bloom(p,107+j*185,90+Math.sin(j*7)*26,22,(f.time*1.12+.5*j)%1.48,j+n);
   if(s.prefs.motion&&n&&f.time<.29)alpha(1-f.time/.29,()=>box(0,0,800,350,'#120f29'));
   panel(12,11,234,33,'#231732eb',4);icon('ticket',16,13,29);label('末班车 0'+(n+1)+'/06   '+d[0],51,27,14,gold,'left',ink,true);
   panel(256,11,249,33,'#231732eb',4);label('点击灯笼放烟花，也可按 1 / 2 / 3',380,27,12,ivory,'center',ink);
   panel(515,11,107,33,'#231732eb',4);icon('star',524,16,22);num(f.stars+'/18',576,22,1,gold,'center',ink,1);
   modalButton('holdRide',633,12,62,32,f.held?'继续':'暂停','teal');
   modalButton('rideQuit',700,12,87,32,'去合影','purple','camera');
   box(0,347,800,103,'#1e1830');box(0,347,800,2,'#ffd278');box(0,350,800,2,'#923e53');
   cat([0,9,12,8,1,0][n],Math.floor(phase*2)%2,true,20,359,77);
   label(d[2],114,371,13,gold,'left',ink,true);label(d[3],114,393,14,ivory,'left',ink,true);
   label(d[4],114,417,14,white,'left',ink,true);
   modalButton('rideNext',647,374,133,45,n===5?'到站合影':'下一站  →','honey',n===5?'camera':'train');
   for(let i=0;i<6;i++)bar(14+i*129,435,126,10,i<n?1:i===n?u:0,game.s.festival.panels[i]?'green':'honey');
 }
 function print(ctx,k){
   const s=game.s,f=s.festival,passport=F.lines[Math.floor(s.cat/6)][s.cat%6].cat;
   const {box,panel,art,slice,icon,cat,num,label,alpha,sparkle}=ctx;
   box(0,0,640,323,'#ffe3a7');
   box(3,3,634,317,'#a05449');box(5,5,630,313,'#fff0c9');
   for(let j=0;j<52;j++){
     const col=j%2?'#c14b48':'#51899c';
     for(let i=0;i<5;i++){box(8+j*12+i,8+i,6,1,col);box(8+j*12+i,311+i,6,1,col)}
   }
   ctx.clip(10,17,620,195,()=>{
     slice('journey'+k,0,0,800,312,10,17,620,229);
     for(let j=0;j<3;j++)bloom(ctx,90+j*236,49+(j%2)*20,22,.47,j+k,.78);
     art('platform',10,154,620,64);
     art('logo',217,29,201,59);
     const ids=Array.from({length:18},(_,i)=>i).filter(i=>F.met(s,i));
     const many=ids.length>9;
     const order=ids.filter(i=>i!==s.cat);
     order.splice(many?Math.floor(order.length/2)+4:Math.floor(order.length/2),0,s.cat);
     const rows=many?[order.slice(0,Math.floor(order.length/2)),order.slice(Math.floor(order.length/2))]:[order];
     for(let j=0;j<rows.length;j++){
       const group=rows[j],size=many?56:80,step=Math.min(many?59:84,590/group.length);
       const y=many?101+j*44:127;
       for(let i=0;i<group.length;i++){
         const id=group[i],xx=320+step*(i-(group.length-1)/2);
         const isLead=id===s.cat;
         if(isLead){icon('crown',xx-13,y-12,26);sparkle(xx+15,y-5,3,white)}
         cat(id,isLead?2:0,(id+j)%3!==0||isLead,xx-size/2,y+2,size);
       }
     }
     if(s.hatch.selected>=0){
       const id=s.hatch.selected;panel(541,30,60,55,'#36274fd9',8);
       slice('friends',(id%6)*44,(Math.floor(id/6)*3+2)*44,44,44,546,31,50,50);
     }
     if(f.panels[k])icon('stamp',31,33,44);
     panel(49,89,542,18,'#211831ab',3);
     label(L.scenes[k][2],320,98,12,white,'center',ink,true);
   });
   const c='#542d41',sz='#8c4645';
   const hours=Math.floor(s.stats.seconds/3600),min=Math.floor((s.stats.seconds%3600)/60);
   label('猫爪站  ·  '+L.scenes[k][0],22,231,16,c,'left',null,true);
   label('值班工头  '+passport+'     第 '+(s.cycle+1)+' 轮     '+hours+' 时 '+min+' 分',613,231,12,c,'right',null,true);
   box(22,245,590,1,'#d4976c');
   const stats=[['cat','工头',s.seen+s.nightSeen+s.seaSeen+3,'/18'],['egg','跟班',FactoryHatch.count(s.hatch),'/18'],['stamp','成就',s.badges.total,'/'+FactoryBadges.goals.length],['island','空岛星',FactoryIsles.medals(s.isles),'/36'],['angler','鱼类',FactoryPond.kinds(s.pond),'/20']];
   for(let i=0;i<5;i++){
     const [sym,name,val,suffix]=stats[i],x=22+i*121;
     if(i===0)cat(s.cat,0,false,x,249,28);else icon(sym,x,249,28);
     label(name+' '+val+suffix,x+32,264,12,c,'left',null,true);
   }
   label('弹珠入袋 '+F.short(s.stats.balls,2)+'     累计金币 '+F.short(s.earned,2)+'     站台来信 '+s.rail.chapter+'/12',23,292,12,sz,'left',null,true,396);
   label('猫猫弹珠厂  /  纪念车票 0'+(k+1),615,292,12,c,'right',null,true);
 }
 let preview=null,previewId='';
 function snapshot(mult=1){
   const k=game.s.festival.post;
   const base=p.make(640,323);
   print(FactoryPixels.create(base,p.images,p.icons,p.make),k);
   if(mult===1)return base;
   const enlarged=p.make(640*mult,323*mult),c=enlarged.getContext('2d');c.imageSmoothingEnabled=false;
   c.drawImage(base,0,0,640*mult,323*mult);return enlarged;
 }
 function photo(t){
   const s=game.s,v=s.festival,k=v.post,ready=game.s.rail.chapter>=12;
   const [x,y,w]=windowFrame('猫爪照相馆','camera',742,433);
   label(ready?'已点亮 '+v.panels.filter(Boolean).length+' / 6 枚烟花印章   ·   单趟最高 '+v.best+'/18':'修好车站后，乘末班车点亮烟花印章。',x+178,y-26,12,ivory,'left',ink,true,332);
   modalButton('lastRide',x+w-180,y-40,137,28,ready?'乘坐末班车':'完成 12 封信','teal','train',!ready);
   const key=[s.stats.balls,k,s.cat,s.rail.chapter,s.cycle,s.hatch.selected,s.earned,s.badges.total,Math.floor(s.stats.seconds/60),s.seen,s.nightSeen,s.seaSeen,s.hatch.total,s.isles.total,FactoryPond.kinds(s.pond),v.panels.join('.')].join(':');
   if(!preview||key!==previewId){previewId=key;preview=snapshot()}
   inset(x,y,577,298,'#1d1830');
   g.drawImage(preview,x+4,y+5,569,287);
   for(let j=0;j<6;j++){
     const xx=x+584,yy=y+50*j,def=L.scenes[j],hot=zone('photoScene'+j,xx,yy,128,46);
     inset(xx,yy,128,46,k===j?'#704445':hot?'#533951':'#291f38',k===j?gold:'#785670');
     slice('journey'+j,480,33,295,194,xx+4,yy+4,43,36);
     label(def[0],xx+85,yy+16,12,k===j?gold:ivory,'center',ink,true);
     label(v.panels[j]?'已盖章':'0'+(j+1),xx+85,yy+32,10,v.panels[j]?mint:dim,'center');
     if(v.panels[j])icon('stamp',xx+30,yy+20,18);
   }
   label('见过的猫都会来拍照，戴王冠的是当前工头。',x+3,y+318,12,gold,'left',ink,true);
   label('保存为本地图片  ·  1920 × 969 像素',x+3,y+340,11,dim);
   modalButton('rail',x+w-365,y+310,104,39,'猫爪站','purple','train');
   modalButton('downloadPhoto',x+w-254,y+310,147,39,'保存合影','honey','camera');
   modalButton('close',x+w-100,y+310,100,39,'回游戏','green');
 }
 return {photo,ride,snapshot};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryFestivalView;
