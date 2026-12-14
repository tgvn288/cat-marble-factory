const FactorySeaView=(()=>{
'use strict';
const {ink,ivory,muted,mint,gold,dim,orange,white,aqua,lavender,red}=FactoryPixels.colors;
function create({game,p,glow}){
 const {g,box,panel,icon,clip,alpha,num,label,bar,sparkle,tick}=p;
 function decor(t,back){
   const s=game.s,u=s.sea,k=s.stage,r=s.stageTime;
   if(back){
     if(k===5){
       const x=62+52*game.lightPos;
       const bright=u.hold>0;
       for(let y=86;y<373;y+=2){
         const a=(y-86)/287,n=Math.floor(a*46);
         box(270+a*(x-270)-n,y,n*2,2,bright?'#fff8a135':'#fffcb823');
       }
       box(38+game.litBin*52,353,48,17,'#fbed986f');
       if(s.prefs.motion)for(let z=0;z<12;z++){
         const y=348-((z*71+r*27)%248),a=(y-86)/287;
         sparkle(270+(x-270)*a+Math.sin(z*81)*a*38,y,2,bright?white:gold);
       }
     }
     if(k===1||k===3){
       for(let j=0;j<24;j++){
         const x=54+j*147%431+Math.sin(1.42*r+j)*4,y=350-((r*(12+j*.44)+j*63)%259);
         alpha(.39,()=>{
           panel(x-3,y-3,7,7,aqua,2);panel(x-2,y-2,5,5,'#304772',2);
           box(x-1,y-2,2,1,ivory);
         });
       }
     }
     if(k===3){
       for(let j=0;j<3;j++){
         const a=game.jellies[j],lit=u.glow||u.jelly&(1<<j);
         if(lit)glow(a.x-17,a.y-17,34,34,lavender,.75,9);
         alpha(lit?1:.68,()=>icon('jelly',a.x-19,a.y-18,38));
         if(lit){sparkle(a.x+13,a.y-11,3,white);sparkle(a.x-14,a.y-6,2,aqua)}
       }
     }
     if(k===0){
       for(let j=0;j<14;j++){
         const x=55+(r*65+145*j)%410,y=106+(j*43)%235;
         box(x,y,19,1,'#8de7f077');box(x+13,y+3,9,1,'#8de7f04e');
       }
     }
   }else{
     if(k===5){
       const xx=game.specials[Math.floor(u.beam*.5)%game.specials.length];
       if(!u.cool)icon('beacon',xx.x-10,xx.y-29,20);
       for(let j=0;j<3;j++)tick(62+game.litBin*52,358-7*j,5,j===1?gold:ivory,'d');
     }else if(k===1){
       const x=game.shellIndex*52+62;
       glow(x-16,337,32,24,'#ffa4bf',.68);
       icon('shell',x-17,327+Math.sin(t*3)*2,34);
       bar(x-21,357,42,10,u.opened?u.opened/3:u.shell,'rose');
     }else if(k===2){
       const xx=game.gates[game.orangeIndex].x;
       if(!u.juice){
         icon('citrus',xx+10,112+Math.sin(t*4),24);
         tick(xx+22,132,4,gold,'d');
       }
     }else if(k===4){
       for(let j=0;j<2;j++){
         const x=114+j*312;
         icon('treasure',x-17,329,34);
         bar(x-40,358,80,10,u.rush?u.rush/8:u.treasure[j],'honey');
         if(u.treasure[j]>=1)sparkle(x+16,333,4,gold);
       }
     }
   }
 }
 function status(){
   const s=game.s,u=s.sea,id=s.stage;
   const txt=['下门 +'+Math.floor(u.fan),u.opened?'珍珠喷泉':'珍珠 '+Math.floor(u.shell*100)+'%',u.juice?'橘汁 ×3':'鲜橘 '+u.citrus+'/6',u.glow?'发光 ×2':'水母 '+[1,2,4].filter(n=>n&u.jelly).length+'/3',u.rush?'寻宝 ×2':'装满宝箱',u.hold?'灯塔停留':'光束 ×24'][id];
   const x=s.aim<212?386:45;
   panel(x,92,103,26,'#17132aeb',3);icon(game.zone.mark,x+3,94,21);
   label(txt,x+30,104,12,game.zone.hue,'left',ink,true,67);
   const ratio=[u.fan/4,u.opened?u.opened/3:u.shell,u.juice?u.juice/7:u.citrus/6,u.glow/6,u.rush/8,u.hold/2.5][id];
   box(x+6,115,Math.round(91*ratio),2,game.zone.hue);
 }
 return {decor,status};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactorySeaView;
