// Tiny bitmap face, plus the pixel primitives used by the whole control desk.
const FactoryPixels=(()=>{
'use strict';
const glyph={
 '0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0608101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01020c',
 'A':'0e11111f111111','B':'1e11111e11111e','C':'0e11101010110e','D':'1e11111111111e','E':'1f10101e10101f','F':'1f10101e101010','G':'0e11101711110e','H':'1111111f111111','I':'0e04040404040e','J':'0702020212120c','K':'11121418141211','L':'1010101010101f','M':'111b1515111111','N':'11111915131111','O':'0e11111111110e','P':'1e11111e101010','Q':'0e11111115120d','R':'1e11111e141211','S':'0f10100e01011e','T':'1f040404040404','U':'1111111111110e','V':'11111111110a04','W':'1111111515150a','X':'11110a040a1111','Y':'11110a04040404','Z':'1f01020408101f',
 '[':'0e08080808080e',']':'0e02020202020e','÷':'0004001f000400','×':'00110a040a1100','+':'0004041f040400','-':'0000001f000000','/':'01010204081010','.':'00000000000c0c',',':'000000000c0c08','%':'19190204081313','!':'04040404040004','?':'0e110102040004',':':'000c0c000c0c00','>':'00100804081000','<':'00010204020100','=':'00001f001f0000','#':'0a0a1f0a1f0a0a',' ':'00000000000000','(':'02040808080402',')':'08040202020408','→':'0004021f020400','★':'04041f0e0e1111'
};
const bitmaps={};
for(const [char,hex] of Object.entries(glyph)){
 let bits=hex.match(/../g).map(b=>parseInt(b,16)),min=4,max=0;
 if(!'.!, :()'.includes(char)){min=0;max=4}
 for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(bits[y]&(16>>x)){min=Math.min(x,min);max=Math.max(x,max)}
 const rows=[];
 for(let y=0;y<7;y++){
   for(let x=0;x<5;x++)if(bits[y]&(16>>x)){
     const a=x;while(x<5&&bits[y]&(16>>x))x++;
     rows.push([a-min,y,x-a]);
   }
 }
 bitmaps[char]={rows,w:char===' '?3:max-min+1};
}
const colors={
 ink:'#1b162d',case:'#302440',edge:'#62445c',ivory:'#fff2c9',white:'#fffbef',
 dim:'#d5c4dc',muted:'#bcaac5',gold:'#ffe06b',orange:'#ff9e49',red:'#ff6771',mint:'#74f1ae',aqua:'#68eaff',lavender:'#ddb3ff'
};
const ramps={
 purple:['#201932','#422e56','#634476','#886391','#bc90ac'],
 steel:['#1d1931','#413852','#6d5d7a','#91839a','#d1b6b1'],
 blue:['#14244b','#225798','#358acc','#58c8ec','#a1fbff'],
 green:['#132934','#126552','#20a561','#57d865','#c5fa87'],
 teal:['#112638','#175768','#168891','#36ccbd','#89ffeb'],
 honey:['#442338','#9b3e37','#e57433','#ffad3a','#ffe977'],
 rose:['#331838','#8e3154','#d44461','#fa7182','#ffc39a'],
 walnut:['#221933','#3d2943','#613c51','#845565','#bf7770'],
 well:['#15132b','#211b34','#2e2643','#423353','#68506a'],
 ivory:['#4e3047','#a46755','#efaa64','#ffda91','#fff2ba']
};
function create(canvas,images,icons,make){
 const g=canvas.getContext('2d',{alpha:false});
 g.imageSmoothingEnabled=false;
 const {ink}=colors;
 const rnd=Math.round;
 const cache=new Map(),metrics=new Map(),queue=new Map();
 let density=1,enlarge=false;
 const measure=make(1,1).getContext('2d');
 const atlases=[];

 // Physical text resolution is separate from simulation and hit-test space.
 // The logical 800 x 450 artwork, masks and physics stay on their old grid.
 function resolution(scale,large=false){
   const next=scale>=2?2:1;
   if(density===next&&canvas.width===800*next&&canvas.height===450*next&&enlarge===large)return false;
   if(density!==next||canvas.width!==800*next||canvas.height!==450*next){
     canvas.width=800*next;canvas.height=450*next;
     g.setTransform(next,0,0,next,0,0);g.imageSmoothingEnabled=false;
   }
   density=next;enlarge=large;
   atlases.length=0;cache.clear();metrics.clear();queue.clear();pages.clear();
   return true;
 }
 function fit(prefs,ratio=1){
   if(!canvas.getBoundingClientRect)return;
   const width=canvas.getBoundingClientRect().width*ratio;
   const scale=prefs?.sharpText!==false&&width>912?2:1;
   if(canvas.style)canvas.style.imageRendering=width<scale*800-2?'auto':'pixelated';
   return resolution(scale,!!prefs?.largeText);
 }
 const named={};
 for(let i=0;i<icons.length;i++)named[icons[i]]=i;
 function box(x,y,w,h,color){
   if(w<=0||h<=0||color===null)return;
   g.fillStyle=color;g.fillRect(rnd(x),rnd(y),rnd(w),rnd(h));
 }
 function panel(x,y,w,h,color,q=2){
   x=rnd(x);y=rnd(y);w=rnd(w);h=rnd(h);q=Math.min(q,Math.floor(h/2),Math.floor(w/2));
   if(w<=0||h<=0||color===null)return;
   g.fillStyle=color;
   if(h>2*q)g.fillRect(x,y+q,w,h-2*q);
   for(let i=0;i<q;i++){
     const span=w-2*(q-i);
     if(span<=0)continue;
     g.fillRect(x+q-i,y+i,span,1);
     g.fillRect(x+q-i,y+h-1-i,span,1);
   }
 }
 function plate(x,y,w,h,type='purple',corner=3,pressed=false){
   const r=typeof type==='string'?ramps[type]:type;
   const deep=h<18?2:3;
   x=rnd(x);y=rnd(y);
   panel(x,y,w,h,ink,corner);
   const off=pressed?deep-1:0;
   y+=off;h-=off;
   panel(x+1,y+1,w-2,h-2,r[1],corner-1);
   panel(x+1,y+1,w-2,h-deep-1,r[2],corner-1);
   panel(x+2,y+2,w-4,h-deep-3,r[3],Math.max(1,corner-2));
   box(x+corner,y+1,w-2*corner,1,r[4]);
   box(x+1,y+corner,1,h-deep-corner-2,r[4]);
   box(x+w-2,y+corner,1,h-deep-corner-1,r[1]);
   box(x+corner,y+h-deep-1,w-corner*2,1,r[2]);
   return off;
 }
 function inset(x,y,w,h,color='#231c35',c='#7b5572'){
   panel(x,y,w,h,c,3);
   panel(x,y,w,h-1,ink,3);
   panel(x+1,y+1,w-2,h-3,color,2);
   box(x+3,y+1,w-6,1,'#18142d');
 }
 function edge(x,y,w,h,hot=false,q=5){
   panel(x,y,w,h,ink,q);
   panel(x+2,y+2,w-4,h-4,hot?'#e4823b':'#70485e',q-2);
   panel(x+2,y+2,w-5,h-6,hot?'#ffbf50':'#9a6969',q-2);
   panel(x+3,y+3,w-7,h-8,ink,q-3);
   box(x+q+1,y+2,w-2*q-3,1,hot?'#fff19a':'#efb577');
 }
 let theme=0;
 function setTheme(n){theme=n}
 function art(name,x,y,w,h){
   const themed=theme&&(name==='frame'||name==='cart'||name==='panel');
   const src=themed?images[name+theme]:images[name];g.drawImage(src,rnd(x),rnd(y),w||src.width,h||src.height);
 }
 function slice(name,sx,sy,sw,sh,x,y,w=sw,h=sh){
   g.drawImage(images[name],sx,sy,sw,sh,rnd(x),rnd(y),rnd(w),rnd(h));
 }
 function icon(name,x,y,size=26){
   if(named[name]===undefined)return;
   slice('icons',named[name]*26,0,26,26,x,y,size,size);
 }
 function cat(k,pose,hat,x,y,size){
   slice(k>=12?'seacats':k>=6?'nightcats':'cats',(k%6)*44,(pose+(hat?4:0))*44,44,44,x,y,size,size);
 }
 function tick(x,y,len,c,axis='r'){
   for(let i=0;i<len;i++){
     const n=len-i;
     if(axis==='r')box(x+i,y-n+1,1,2*n-1,c);
     if(axis==='l')box(x-i,y-n+1,1,2*n-1,c);
     if(axis==='d')box(x-n+1,y+i,n*2-1,1,c);
     if(axis==='u')box(x-n+1,y-i,n*2-1,1,c);
   }
 }
 function sparkle(x,y,n,c){
   box(x-n,y,n*2+1,1,c);box(x,y-n,1,n*2+1,c);
   if(n>=3){box(x-1,y-1,3,3,c);box(x,y,1,1,'#fffce0')}
 }
 function alpha(a,fn){
   const old=g.globalAlpha;
   g.globalAlpha=old*Math.max(0,Math.min(1,a));fn();g.globalAlpha=old;
 }
 function clip(x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore()}
 function width(str,scale=1,space=1){
   let size=0;
   for(let c of String(str).toUpperCase())size+=((bitmaps[c]?.w||8)+space)*scale;
   return size-space*scale;
 }
 // Pixel letters use the top baseline. Text labels elsewhere are vertically centred.
 function num(str,x,y,scale=1,col=colors.white,align='left',shadow=ink,weight=0,space=1){
   str=String(str).toUpperCase();let w=width(str,scale,space)+weight;
   const left=rnd(x-(align==='left'?0:align==='center'?w/2:w));
   const top=rnd(y);
   // Keep the original 5x7 font. One sprite for a complete counter replaces
   // hundreds of tiny rectangle calls for gate outlines and floating income.
   if(w>0&&w<850&&scale>0&&scale<=6&&Number.isInteger(scale)&&Number.isInteger(weight)&&Number.isInteger(space)){
     const key='n|'+scale+'|'+weight+'|'+space+'|'+col+'|'+shadow+'|'+str;
     const a=cache.get(key);
     if(a){
       g.drawImage(a.src,a.x,a.y,a.w*density,a.h*density,left,top,a.w,a.h);
       return w;
     }
     if(Array.from(str).every(c=>bitmaps[c])){
       const item={str,scale,col,shadow,weight,space,w,h:7*scale+(shadow?Math.ceil(scale*.65):0)};
       drawDigits(g,item,left,top);
       if(!queue.has(key))queue.set(key,item);
       return w;
     }
   }
   function paint(color,dy){
     let xx=left;
     for(const ch of str){
       const pattern=bitmaps[ch];
       if(pattern){
         for(const r of pattern.rows)box(xx+r[0]*scale,top+dy+r[1]*scale,r[2]*scale+weight,scale,color);
         xx+=(pattern.w+space)*scale;
       }else{
         label(ch,xx+4*scale,top+dy+4*scale,9*scale,color,'center',null);
         xx+=(8+space)*scale;
       }
     }
   }
   if(shadow)paint(shadow,Math.ceil(scale*.65));
   paint(col,0);
   return w;
 }
 function drawDigits(ctx,{str,scale,col,shadow,weight,space},x,y){
   const offset=Math.ceil(scale*.65);
   for(let pass=shadow?1:0;pass>=0;pass--){
     ctx.fillStyle=pass?shadow:col;
     let xx=x,yy=y+pass*offset;
     for(const ch of str){
       const pattern=bitmaps[ch];
       for(const [dx,dy,len] of pattern.rows)ctx.fillRect(xx+dx*scale,yy+dy*scale,len*scale+weight,scale);
       xx+=(pattern.w+space)*scale;
     }
   }
 }
 // A small ring of atlases replaces thousands of single-use canvases.
 // Compose each label and its shadow once. Never read GPU pixels back to JS.
 const face=(size,bold)=>(bold?'bold ':'')+(size*density)+'px "Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
 function raster(str,size,color,bold=false){
   const text=String(str),ks=size+'|'+Number(bold)+'|'+text;
   let m=metrics.get(ks);
   if(m)return m;
   const h=size+(enlarge&&size<=15?(size<13?1.5:1):0);
   measure.font=face(h,bold);
   const raw=measure.measureText(text);
   const ascent=raw.actualBoundingBoxAscent||h*.84*density;
   const descent=raw.actualBoundingBoxDescent||h*.13*density;
   m={width:Math.ceil(raw.width/density)+4,height:Math.ceil(h)+8,baseline:rnd((ascent-descent)*.5),font:measure.font};
   if(metrics.size>=2400)metrics.delete(metrics.keys().next().value);
   metrics.set(ks,m);return m;
 }
 // Small pages also bound the cost of drawImage on software renderers
 // that copy the whole source even for a small sub-rectangle.
 const pages=new Map();
 function reserveSlot(w,h){
   const kind=w<=125&&h<=24?0:w<=255&&h<=32?1:w<=512&&h<=40?2:3;
   const W=[128,256,512,864][kind],H=[24,32,40,128][kind],limit=[164,50,18,2][kind];
   let a=pages.get(kind);
   if(a&&a.x+w>W){a.x=0;a.y+=a.row;a.row=0}
   if(!a||a.y+h>H){
     const index=a?(a.index+1)%limit:0,slot=kind*200+index;
     a=atlases[slot];
     if(!a){
       const sheet=make(W*density,H*density);
       a=atlases[slot]={index,sheet,ctx:sheet.getContext('2d'),keys:[]};
     }else{
       for(const k of a.keys)cache.delete(k);
       a.keys.length=0;
       a.ctx.clearRect(0,0,a.sheet.width,a.sheet.height);
     }
     a.x=0;a.y=0;a.row=0;
     pages.set(kind,a);
   }
   return a;
 }
 // Finish writes before the first copy of the new frame. Mixing writes and
 // drawImage reads on the same backing store forces a snapshot per string.
 function beginFrame(){
   if(queue.size===0)return;
   for(const [key,item] of queue){
     const {w,h}=item;
     const a=reserveSlot(w,h);
     const x=a.x*density,y=a.y*density,ctx=a.ctx;
     if(item.m){
       drawLabel(ctx,item,x+2*density,y+rnd(h*density*.5),w-4);
     }else{
       ctx.setTransform(density,0,0,density,0,0);
       drawDigits(ctx,item,a.x,a.y);
       ctx.setTransform(1,0,0,1,0,0);
     }
     a.x+=w+2;a.row=Math.max(a.row,h+2);
     a.keys.push(key);cache.set(key,{src:a.sheet,x,y,w,h});
   }
   queue.clear();
 }
 function drawLabel(ctx,{m,col,text,shadow},x,y,w){
   ctx.font=m.font;
   const base=y+m.baseline;
   if(shadow){ctx.fillStyle=shadow;ctx.fillText(text,x,base+density,w*density)}
   ctx.fillStyle=col;ctx.fillText(text,x,base,w*density);
 }
 function label(str,x,y,size=12,col=colors.ivory,align='left',shadow=null,bold=false,maxW=0){
   if(str===null||str===undefined||str==='')return 0;
   const text=String(str),key=size+'|'+col+'|'+shadow+'|'+Number(bold)+'|'+text;
   let a=cache.get(key)||queue.get(key);
   if(!a){
     const m=raster(text,size,col,bold);
     a={m,text,col,shadow,w:Math.min(852,m.width),h:m.height};
     if(a.h<128&&a.w>4)queue.set(key,a);
   }
   const w=maxW>0&&a.w-4>maxW?maxW+4:a.w;
   const left=rnd(x-(align==='left'?2:align==='center'?w/2:w-2)),top=rnd(y-a.h/2);
   if(!a.src){
     if(density===2){g.save();g.scale(.5,.5)}
     drawLabel(g,a,(left+2)*density,top*density+rnd(a.h*density*.5),w-4);
     if(density===2)g.restore();
     return w-4;
   }
   if(w<a.w)g.imageSmoothingEnabled=true;
   g.drawImage(a.src,a.x,a.y,a.w*density,a.h*density,left,top,w,a.h);
   if(w<a.w)g.imageSmoothingEnabled=false;
   return w-4;
 }
 function bar(x,y,w,h,f,pa='honey'){
   const ramp=ramps[pa],m=Math.max(0,Math.min(w-4,Math.round((w-4)*f)));
   inset(x,y,w,h,'#201b32','#734e61');
   if(m){
     box(x+2,y+2,m,h-5,ramp[2]);box(x+2,y+2,m,2,ramp[3]);box(x+2,y+2,m,1,ramp[4]);
     box(x+1+m,y+2,1,h-5,ramp[4]);
   }
   for(let i=1;i<10;i++)box(x+2+Math.floor(i*(w-4)/10),y+2,1,h-5,'#23182c55');
 }
 return {g,images,icons,make,resolution,fit,beginFrame,setTheme,box,panel,plate,inset,edge,art,slice,icon,cat,tick,sparkle,alpha,clip,num,width,label,bar,raster};
}
return {create,colors,ramps};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryPixels;
