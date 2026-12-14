const FactorySongsView=(()=>{
'use strict';
const S=FactorySongs;
const {ink,ivory,gold,dim,mint,aqua,red,white}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow}){
 const {panel,box,art,label,num,icon,alpha,tick,sparkle,inset,bar}=p;
 function radio(t){
   const [x,y,w]=windowFrame('猫爪唱片机','disc',744,411),s=game.s,v=s.radio;
   const id=S.scene(s,ui),page=ui.recordPage??Math.floor(id/9),on=s.prefs.sound&&s.prefs.music&&v.music>0&&ui.round?.k!==1;
   label('原创曲库  '+(id+1)+' / '+S.tracks.length,x+w-44,y-25,12,ivory,'right',ink,true);
   inset(x,y,209,227,'#241f38');
   art('jukebox',x+19,y+10);
   if(on){
     const a=t*3,xx=x+84,yy=y+72;
     for(let j=0;j<2;j++){
       for(let u=0;u<14;u++){
         const f=a+j*Math.PI+u*.02;
         for(let r=21;r<=41;r+=3){
           const dx=Math.cos(f)*r,dy=Math.sin(f)*r;
           box(xx+dx,yy+dy,2,2,j?'#ffdb804a':'#ffcfc855');
         }
       }
     }
     sparkle(xx+Math.sin(a)*11,yy+Math.cos(a)*11,2,white);
   }
   label(S.titles[id],x+105,y+159,16,gold,'center',ink,true);
   for(let j=0;j<24;j++){
     const amp=on?Math.sin(t*9+j*1.38)*.47+Math.cos(t*7.3+j*.72)*.28+.83:0;
     const xx=x+23+7*j;
     for(let k=0;k<Math.floor(amp*3)+1;k++){
       box(xx,y+196-k*5,5,3,!on?'#684865':k<2?mint:k<4?gold:red);
     }
   }
   label(ui.round?.k===1?'节拍挑战中，曲库暂时静音':on?'正在播放 · '+S.tracks[id].tempo+' BPM':'点击右侧歌名试听',x+104,y+214,11,dim,'center');
   for(let k=page*9;k<Math.min(S.tracks.length,(page+1)*9);k++){
     const xx=x+218+166*(k%3),yy=y+Math.floor((k%9)/3)*47;
     const selected=id===k,hot=zone('track'+k,xx,yy,162,44,'选择并循环播放');
     inset(xx,yy,162,44,selected?'#304752':hot?'#54344f':'#2b2039',selected?mint:'#775475');
     if(hot)stroke(xx+1,yy+1,160,41,gold);
     icon(S.symbols[k],xx+5,yy+7,29);
     label(S.titles[k],xx+39,yy+13,13,selected?mint:ivory,'left',ink,true);
     label(S.places[k],xx+39,yy+30,10,dim);
     if(selected&&on)for(let j=0;j<3;j++){
       const h=6+Math.round(7*Math.abs(Math.sin(t*6+j)));
       box(xx+140+j*5,yy+28-h,3,h,mint);
     }
     else tick(xx+141,yy+21,5,hot?gold:dim,'r');
   }
   if(page===3){
     for(let k=0;k<3;k++){
       const xx=x+218+166*k,yy=y+46,active=id===27+k;
       const hot=zone('track'+(27+k),xx,yy,162,93,'试听「'+S.titles[27+k]+'」');
       inset(xx,yy,162,93,'#251e35',active?mint:hot?gold:'#715471');
       p.slice('millriver',0,339*k+15,486,264,xx+2,yy+2,158,87);
       const at=s.prefs.motion?Math.floor(t*4)%4:0;
       for(let j=0;j<3;j++){
         const idx=[[0,3,6],[1,4,7],[2,5,8]][k][j];
         p.slice('millworks',96*(at+(j===1?4:0)),70*idx,96,70,xx+4+48*j,yy+(j===1?11:40),57,42);
       }
       if(hot||active)stroke(xx+1,yy+1,160,90,active?mint:gold);
     }
   }
   const tabs=['工厂与小镇','远征与旅途','巨像与车站','工业园三班'];
   const count=Math.ceil(S.tracks.length/9),cw=496/count;
   for(let i=0;i<count;i++){
     const title=tabs[i]||('唱片 '+(i+1));
     modalButton('musicPage'+i,x+218+i*cw,y+143,cw-3,36,title+(Math.floor(id/9)===i&&on?'  ♪':''),i===page?'honey':'purple',i?'map':'disc');
   }
   modalButton('followSong',x+218,y+188,244,37,v.tune===-1?'跟随场景  开':'跟随场景  关',v.tune===-1?'teal':'purple','map');
   modalButton('pref:music',x+468,y+188,246,37,s.prefs.music?'背景音乐  开':'背景音乐  关',s.prefs.music?'green':'purple','disc');
   for(let j=0;j<2;j++){
     const xx=x+359*j,yy=y+233,val=j?v.fx:v.music;
     inset(xx,yy,355,50);
     label(j?'音效':'音乐',xx+9,yy+24,13,ivory,'left',ink,true);
     modalButton(j?'fxDown':'bgDown',xx+44,yy+8,32,33,'−','purple');
     for(let i=0;i<10;i++){
       const px=xx+81+19*i;
       const hot=zone('volume'+j+'_'+(i+1),px,yy+6,19,37);
       const height=10+Math.round(i*1.5);
       box(px+1,yy+35-height,17,height,hot?white:i<val?(j?aqua:gold):'#594059');
       box(px+1,yy+35-height,17,2,i<val?ivory:'#84647b');
     }
     modalButton(j?'fxUp':'bgUp',xx+276,yy+8,32,33,'+','purple');
     num(val*10+'%',xx+330,yy+21,1,ivory,'center');
   }
   modalButton('pref:sound',x,y+292,116,38,s.prefs.sound?'总声音 开':'总声音 关',s.prefs.sound?'teal':'purple','sound');
   modalButton('quietFX',x+122,y+292,154,38,v.soft?'轻声生产  开':'轻声生产  关',v.soft?'green':'purple');
   label('轻声生产只保留重要音效',x+288,y+311,11,dim);
   modalButton('settings',x+w-120,y+292,120,38,'返回设置','honey','gear');
 }
 return {radio};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactorySongsView;
