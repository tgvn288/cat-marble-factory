const FactoryView=(()=>{
'use strict';
const {BOARD,step,qty,researchQty,clamp,short,quote,upgrades,research,mission,contracts,stops}=FactoryGame;
const {ink,dim,muted,gold,ivory,orange,white,mint,red,aqua,lavender}=FactoryPixels.colors;
const ramps=FactoryPixels.ramps;
const coins=n=>n<1e6?Math.floor(n).toLocaleString('en-US'):short(n,2);
const duration=t=>Math.floor(t/3600)+'时 '+Math.floor(t%3600/60)+'分 '+Math.floor(t%60)+'秒';
const formatClock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':');
const gainText=(n,word='')=>n>=1e4?short(n)+word:String(n)+word;
 const CENTRE=270,ROW_TOP=189,ROW_H=46;
const KIND=['blue','green','rose','honey'];
const cols=['#65d9ff','#7aff99','#ff8c94','#fff292'];
const SLOT_PALETTES=[
 ['#332b53','#534877','#9375a7','#e1b8dc'],
 ['#1c3662','#30558d','#5380ca','#abe7ff'],
 ['#123d55','#13787b','#26b0a6','#a3ffe4'],
 ['#49255a','#723882','#ae63d4','#ffd4f2'],
 ['#531e41','#9c334e','#e35b69','#ffcdc0'],
 ['#622c32','#b84e27','#ff9b31','#fff797']
];
// A single source for the guide, keyboard shortcuts and click destinations.
const navRows=[
 ['冒险','quest','cardRoom','supply','titan','mill'],
 ['经营','showMap','industry','packing','lab','skyMap'],
 ['机台','mods','plugs','recipe','talents','draft'],
 ['猫镇','town','mine','toys','pond','diner'],
 ['旅行','rail','isles','tour','rushMenu','arcade'],
 ['收藏','cats','egg','jobs','badges','settings']
];
const navIds=navRows.flatMap(row=>row.slice(1));
const canOverclock=s=>!s.rail.trip&&!s.isles.flight&&!s.hatch.active&&!s.diner.active&&!FactoryTour.busy(s);
const navKeys=['F2','TAB','F3','F4','F5','R','=','-','U','O','E','I','6','0','[','T','V','W','9','G','N','7','ENTER','J','B','Y','K','Q','8',','];
function navTarget(code){
 const label=({Minus:'-',NumpadSubtract:'-',Equal:'=',NumpadAdd:'=',BracketLeft:'[',Comma:',',NumpadEnter:'ENTER'})[code]||code.replace(/^(Key|Numpad|Digit)/,'').toUpperCase();
 return navIds[navKeys.indexOf(label)];
}
function create(game,p,ui){
 const {g,box,panel,plate,edge,inset,art,slice,icon,cat,tick,sparkle,clip,alpha,num,label,bar,width}=p;
 const arcade=FactoryArcadeView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,press});
 const mill=FactoryMillView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const titan=FactoryTitanView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const supply=FactorySupplyView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const quest=FactoryQuestView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const draft=FactoryDraftView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap});
 const industry=FactoryIndustryView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const cards=FactoryCardsView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const belts=FactoryBeltsView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow});
 const tour=FactoryTourView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap});
 const talents=FactoryTalentsView.create({game,p,ui,zone,windowFrame,modalButton});
 const festival=FactoryFestivalView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap});
 const day=FactoryDayView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap});
 const pond=FactoryPondView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap});
 const badges=FactoryBadgesView.create({game,p,ui,zone,windowFrame,modalButton,stroke});
 const isles=FactoryIslesView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const recipe=FactoryRecipeView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const jukebox=FactorySongsView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow});
 const hatch=FactoryHatchView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const rush=FactoryRushView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const sky=FactorySkyView.create({game,p,ui,zone,windowFrame,modalButton,glow,stroke,keycap,press});
 const plugs=FactoryPlugsView.create({game,p,ui,zone,windowFrame,modalButton,glow,stroke,keycap,press});
 const train=FactoryRailView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const shaft=FactoryMineView.create({game,p,ui,zone,windowFrame,modalButton,glow,stroke,keycap,press});
 const sea=FactorySeaView.create({game,p,glow});
 const toys=FactoryToysView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const diner=FactoryDinerView.create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press});
 const village=FactoryVillageView.create({game,p,ui,zone,windowFrame,modalButton,stroke,press});
 const areas=[],particles=[],floats=[];
 const flashes=new Float32Array(5),landTime=new Float64Array(9),payout=new Float64Array(9),shine=new Uint8Array(9);
 let t=0,fxT=0,showHelp=true,focus=null,nextGate=0,bankPop=0,treatPop=0,lastHint='',hintSince=0;
 let heatFlash=0,dayStart=0;
 const hover=(x,y,w,h)=>ui.mx>=x&&ui.mx<x+w&&ui.my>=y&&ui.my<y+h;
 const hit=(x,y)=>{for(let i=areas.length-1;i>=0;i--){
   const a=areas[i];if(x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)return a;
 }return null};
 function zone(id,x,y,w,h,hint='',pointer=true){
   const a={id,x,y,w,h,hint,pointer};areas.push(a);
   return hover(x,y,w,h)&&(!ui.modal||ui.insideModal);
 }
 function stroke(x,y,w,h,color,b=1){
   box(x,y,w,b,color);box(x,y+h-b,w,b,color);box(x,y,b,h,color);box(x+w-b,y,b,h,color);
 }
 function glow(x,y,w,h,color,amount=.22,r=5){
   alpha(amount*.32,()=>panel(x-r,y-r,w+r*2,h+r*2,color,Math.min(8,r+2)));
   alpha(amount*.54,()=>panel(x-2,y-2,w+4,h+4,color,4));
 }
 function dotSignal(x,y,color=red){
   panel(x,y,9,9,ink,2);panel(x+1,y+1,7,7,color,2);box(x+2,y+1,4,1,'#ffc984');box(x+2,y+2,2,2,white);
 }
 function press(id){return ui.down===id}
 function spring(x,y,s,scale=1){
   const col=[1,3,0,2,4,6][game.s.stage];const k=s?1:0;
   if(k)glow(x-9,y-9,18,18,cols[col%4],s*.63);
   const size=14*scale;
   slice('marbles',col*28,56,28,28,x-size,y-size,size*2,size*2);
   if(s>.65){sparkle(x+10,y-9,3,ivory);sparkle(x-9,y+9,2,gold)}
 }
 function effect(type,e){
   if(type==='quest'){quest.effect(type,e);return}
   if(type==='titan'){titan.fx(e);return}
   const s=game.s;
   if(type==='highWater'){
     for(let i=0;i<6;i++)spray(52+83*i,361,10,i%2?0:3,true,1.3);
     if(s.prefs.motion)floating('×2',270,218,aqua,.82,true);
   }else if(type==='spectrum'){
     if(s.prefs.motion&&fxT>nextGate){spray(e.x,120,7,2,true);floating('×'+e.m,e.x+22,125,aqua,.5,true)}
   }else if(type==='tourHit'){
     spray(e.x,e.y,14,e.rare?1:2,true,1.27);
     if(s.prefs.motion)floating('+'+(e.rare||s.tour.trip?.act!==1?2:1),e.x,e.y-15,e.rare?gold:ivory,.63,true);
   }else if(type==='ring'){
     spray(e.x,e.y,12,1,true,1.2);
     if(s.prefs.motion)floating('★ '+e.n,e.x,e.y-12,gold,.6,true);
   }
   else if(type==='arc'||type==='paint'||type==='ice'||type==='sprout')recipe.effects(type,e,fxT,spray);
   else if(type==='pin'){
     if(e.special)spray(e.x,e.y-9,4,1,true);
   }else if(type==='gate'){
     if(e.upper&&fxT>nextGate){
       nextGate=fxT+.29;
       if(s.prefs.motion)floating('='+e.n,clamp(e.x+22,66,475),e.y-19,cols[e.kind],.64,true);
       spray(e.x,e.y+9,4,e.kind===1?3:0);
     }
   }else if(type==='plug'){
     spray(e.x,e.y,6,e.k===1?1:3,true);
     if(s.prefs.motion)floating(FactoryPlugs.parts[e.k].symbol,e.x,e.y-16,FactoryPlugs.parts[e.k].color,.5,true);
    }else if(type==='dayStep'){
     spray(e.x,e.y,7,e.kind===3?2:1,true);
     if(s.prefs.motion)floating('+'+e.n,e.x-10,e.y+25,gold,.58,true);
   }else if(type==='dayBonus'){
     for(let i=0;i<3;i++)spray(120+150*i,266,12,[1,3,0,2,4,1][e.k],true,1.4);
   }else if(type==='loadCar'){
     spray(e.x,135,13,1,true);floating('+'+e.count,e.x,128,gold,.6,true);
   }else if(type==='bite'){
     spray(e.x,344,e.bonus>1?8:3,e.bonus>1?1:2,true);
     if(s.prefs.motion&&e.bonus>1)floating('×'+e.bonus,e.x+38,325,gold,.54,true);
   }else if(type==='dishStar'){
     spray(e.x,331,14,1,true,1.6);
     if(s.prefs.motion)floating('★'.repeat(e.stars),e.x,298,gold,.9,true);
   }else if(type==='land'){
     const i=e.i;
     bankPop=1;
     // Credit is already applied in Game.land. Accumulate only the visual
     // receipt and flush on the FX clock, even when this was the last ball.
     if(!s.prefs.motion||e.fed)return;
     payout[i]+=e.amount;
     if(e.gold)shine[i]=2;
     else if(e.big&&!shine[i])shine[i]=1;
   }else if(type==='upgrade'){
     if(ui.tab===(e.lab?1:0))flashes[e.i]=1;
     if(!e.auto)spray(725,ROW_TOP+e.i*ROW_H+17,8,e.lab?0:3);
   }else if(type==='reward'||type==='catch'||type==='clear'||type==='prestige'){
     treatPop=1;
     if(type==='catch')spray(e.x,e.y,21,1,true);
     if(type==='reward')spray(481,34,12,0);
     if(type==='clear'||type==='prestige'){
       for(let i=0;i<17;i++)spray(54+26*i,385,6,(i+1)%5,true,2.15);
     }
   }else if(type==='night'){
     if(e.icon==='balloon')for(let j=0;j<7;j++)spray(67+64*j,325,18,j%5,true,1.9);
     if(e.icon==='cookie')for(let j=0;j<4;j++)spray(84+118*j,288,9,1,true,1.2);
   }else if(type==='portal'&&particles.length<70){
     spray(e.x,e.y,3,4);
   }else if(type==='shine'){
     spray(e.x,e.y,12,1,true,1.4);
   }else if(type==='shatter'){
     spray(62+52*e.i,354,7,0,true,1.1);
   }else if(type==='lit'){
     spray(e.x,180,21,1,true,1.4);
     if(s.prefs.motion)floating(e.n+'/6',e.x+40,187,gold,.71,true);
   }else if(type==='eggHit'){
     if(s.prefs.motion)floating('+'+e.value,e.x-37,198,e.gold?gold:mint,.53,true);
   }else if(type==='chime'){
     spray(e.x,136,14,1,true,1.24);
     floating(e.count+'/3',e.x+26,123,gold,.72,true);
   }else if(type==='rain'){
     treatPop=1;
     for(let j=0;j<12;j++)spray(70+35*j,202,5,1,true,1.05);
   }else if(type==='heat'){
     heatFlash=1;
     for(let i=0;i<9;i++)spray(62+52*i,369,5,1,true,1.65);
   }else if(type==='travel'){
     particles.length=0;floats.length=0;dayStart=fxT;landTime.fill(0);payout.fill(0);shine.fill(0);
   }
 }
 function floating(text,x,y,c,life,badge,receipt=false){
   if(floats.length>34)floats.shift();
   floats.push({text,x,y,c,life,t:0,badge,receipt});
 }
 function spray(x,y,n,k,star=false,m=1){
   if(!game.s.prefs.motion||particles.length>=(game.s.prefs.graphics?168:68))return;
   for(let i=0;i<n;i++){
     const a=Math.random()*2-1;
     particles.push({x:x+a*5,y,dx:a*(45+Math.random()*50)*m,dy:-(45+Math.random()*77)*m,t:0,d:(.34+Math.random()*.24)*m,k,star:star&&i%4===0});
   }
 }
 function tickFx(delta){
   fxT+=delta;recipe.animate(delta);titan.update(delta);
   const reduce=(n,speed)=>Math.max(0,n-delta*speed);
   for(let i=particles.length-1;i>=0;i--){
     const r=particles[i];r.t+=delta;
     if(r.t>=r.d){const tail=particles.pop();if(i<particles.length)particles[i]=tail;continue}
     r.dy+=408*delta;r.y+=r.dy*delta;r.x+=r.dx*delta;
   }
   for(let i=floats.length-1;i>=0;i--){
     const f=floats[i];f.t+=delta;if(f.t>=f.life)floats.splice(i,1);
   }
   const dense=game.balls.length>150||!game.s.prefs.graphics;
   for(let i=0;i<9;i++){
     if(!payout[i]||fxT<landTime[i])continue;
     if(game.s.prefs.motion&&!ui.modal&&!ui.quest&&!ui.pond&&!ui.town&&!ui.mine&&!ui.toys&&!ui.rush&&!ui.round){
       const x=62+52*i,kind=shine[i],life=dense?.58:.51;
       floating('+'+short(payout[i]),x,356,kind===2?gold:kind?'#fffcca':mint,life,false,true);
       landTime[i]=fxT+life+.015;
       if(kind||particles.length<58)spray(x,368,kind?(dense?3:5):2,kind===2?1:3,!!kind);
     }
     payout[i]=0;shine[i]=0;
   }
   heatFlash=reduce(heatFlash,1.8);
   bankPop=reduce(bankPop,5.5);treatPop=reduce(treatPop,3.7);
   for(let i=0;i<5;i++)flashes[i]=reduce(flashes[i],3.3);
 }
 function paintFx(){
   for(const a of particles){
     const ratio=1-a.t/a.d;
     if(a.y>416)continue;
     if(a.star&&a.k===1&&a.y>285&&ratio>.33){
       const k=Math.floor(a.t*20)%8;
       slice('marbles',k*28,84,28,28,a.x-8,a.y-8,17,17);
     }else{
       const c=['#79efff','#ffd43b','#ff756e','#9bff9b','#e791ff'][a.k];
       if(a.star&&ratio>.33)sparkle(a.x,a.y,2,c);
       else box(a.x,a.y,1+Math.floor(ratio*3),1+Math.floor(ratio*2),c);
     }
   }
   for(let f of floats){
     const ratio=f.t/f.life;
     if(f.receipt){
       const y=f.y-Math.round(18*ratio),w=Math.min(48,p.raster(f.text,11,f.c,true).width+2);
       alpha(Math.min(1,(1-ratio)*5),()=>{
         panel(f.x-w/2,y-8,w,16,'#171629e6',2);
         label(f.text,f.x,y,11,f.c,'center',ink,true,43);
       });
       continue;
     }
     const y=f.y-Math.round(26*ratio);
     const w=width(f.text);
     const x=clamp(f.x,42+w*.5,499-w*.5);
     alpha(Math.min(1,(1-ratio)*4),()=>{
       if(f.badge||game.balls.length>150||!game.s.prefs.graphics){
         panel(x-w*.5-3,y-3,w+6,13,'#1c1734d6',2);
         num(f.text,x,y,1,f.c,'center',ink);return;
       }
       num(f.text,x-1,y,1,ink,'center',null);
       num(f.text,x+1,y,1,ink,'center',null);
       num(f.text,x,y-1,1,ink,'center',null);
       num(f.text,x,y,1,f.c,'center',ink);
     });
   }
 }
 function lights(){
   const style=game.s.badges.style,palette=FactoryBadges.themes[style];
   for(let side=0;side<2;side++){
     const x=25+side*485;
     for(let j=0;j<18;j++){
       const b=j%9,y=172+b*7+(j<9?0:88);
       let f=game.s.fever?1:.4+Math.sin(t*6-j*1.2)*.45;
       if(f<.23)continue;
       alpha(f,()=>{
         box(x,y,5,4,style?palette[3]:b%2?'#ff7645':'#ff9a38');
         box(x+1,y,3,3,style?(style===8?['#ff79a4','#ffa357','#fffa83','#97ff8a','#64efff','#98a5ff','#e598ff'][(j+Math.floor(t*4))%7]:palette[4]):b%2?'#ffc34b':'#ffdf5f');box(x+1,y,2,1,'#fffacc');
       });
     }
   }
   for(let offset=-1;offset<37;offset++){
     const x=36+offset*13+Math.floor(t*31)%13;
     if(x<36||x>494)continue;
     box(x,420,10,3,style?palette[3]:'#b5745c');box(x,419,10,1,style?palette[4]:'#f4c482');box(x+2,420,3,1,'#ffd798');
   }
   const mods=game.s.equipped;
   if(ui.titan)return;
   train.badge(t);
   if(game.s.unlocked){
     const over=zone('mods',198,58,144,22,'改造零件，点这里换装  E');
     panel(200,59,140,20,ink,4);panel(202,60,136,16,over?'#875147':'#583143',3);
     icon('wrench',204,60,16);
     label('改造',224,68,11,gold,'left',ink,true);
     for(let i=0;i<2;i++){
       const slot=mods[i],x=255+i*22;
       panel(x,60,19,16,ink,2);
       if(slot!==undefined)icon(FactoryGame.modules[slot].icon,x+1,59,18);
       else num('+',x+9,65,1,muted,'center');
     }
     keycap(307,61,'E',19,over);
     if(game.s.workshopSeen<game.s.unlocked)dotSignal(329,58);
   }
 }
 function drawGate(a,i){
   const upper=i<3,sz=upper?3:2,c=a.kind,ra=ramps[KIND[c]],light=cols[c];
   const w=a.w,h=upper?28:23,x=Math.round(a.x-w/2),y=Math.round(a.y-h/2),r=x+w;
   const isAimed=upper&&Math.abs(game.s.aim-a.x)<w/2;
   if(game.s.prefs.graphics)glow(x,y,w,h,light,.27+.48*a.lit,upper?6:4);
   panel(x-1,y,w+2,h+3,ink,4);
   panel(x,y+1,w,h,ra[1],3);
   panel(x+2,y+1,w-4,h-3,ra[2],2);
   box(x+4,y+2,w-8,1,ra[4]);box(x+4,y+h-3,w-8,1,ra[3]);
   box(x+5,y+4,w-10,Math.floor(h/2)-3,ra[3]+'88');
   if(a.lit>.06)alpha(a.lit*.36,()=>box(x+7,y+3,w-14,h-6,white));
   const f=Math.floor(t*12+i*3)%5;
   for(let s=0;s<2;s++){
     const bx=s?r-6:x-1,dx=s?-1:1;
     box(bx-1,y+1,9,h,ink);box(bx,y+2,7,h-2,ra[1]);
     box(bx+1,y+3,5,h-4,ra[3]);box(bx+2,y+3,3,h-4,ra[4]);
     for(const q of [y-1,y+h-6]){
       panel(bx-2,q,11,8,ink,2);box(bx-1,q+2,9,4,ra[1]);
       box(bx,q+1,7,4,ra[3]);box(bx+1,q+1,5,1,ra[4]);box(bx+2,q+3,3,1,ivory);
     }
     let bx0=s?r-12:x+11;
     for(let u=0;u<2;u++){
       let k=bx0+u*dx*5,cy=a.y;
       if(w<80)k-=dx*2;
       const cc=(f===u||f===u+1||isAimed)?ra[4]:ra[1];
       for(let n=-3;n<=3;n++)box(k+dx*(3-Math.abs(n)),cy+n,2,1,cc);
     }
     if(isAimed&&game.s.prefs.guide){
       const ax=x+Math.floor(w/2)+dx*(w/2-6);
       box(ax-2,y-5,5,2,gold);
     }
   }
   const v=(a.mult?'×':'+')+a.num;
   const scale=v.length>2?2:sz;
   const top=Math.floor(a.y-3.5*scale);
   const fg=c===3?'#fffa94':'#fffce0';
   const center=x+Math.floor(w/2);
   for(let [dx,dy] of [[0,-1],[-1,0],[1,0],[0,2]])num(v,center+dx,top+dy,scale,ra[0],'center',null,1);
   num(v,center,top,scale,fg,'center',ra[1],1);
   if(isAimed){
     for(let q of [x+6,r-6])sparkle(q,y+2,2,ivory);
   }
   if(i===2&&c===3){
     sparkle(r-6,y+3,3,gold);sparkle(x+6,y+h-4,2,white);
   }
   const s=game.s;
   if(upper&&FactoryDraft.pending(s)&&FactoryDraft.favored(s,i)&&!s.titan.on&&!FactoryCards.playing(s)&&!FactoryTour.busy(s)&&!s.rail.trip&&!s.isles.flight&&!s.hatch.active&&!s.diner.active){
     stroke(x-3,y-3,w+6,h+6,gold);
     panel(x+4,y+h-1,32,15,ink,3);icon('cup',x+5,y+h-2,15);
     num('+5',x+26,y+h+2,1,gold,'center');
   }
   if(i===2&&s.bellGate!==i&&(!s.hatch.active||FactoryHatch.lane(s.hatch.active)!==i)){
     const f=s.stageTime%18,h=game.hotStart,active=f>=h,seconds=active?18-f:h-f;
     const x0=r-23,y0=y-13;
     panel(x0,y0,27,13,ink,2);
     num(Math.ceil(seconds)+'S',x0+13,y0+2,1,active||seconds<3?gold:dim,'center');
     box(x0+2,y0+10,Math.ceil(23*(active?seconds/(18-h):f/h)),1,active?gold:'#ff8a7e');
   }
   if(s.bellGate===i&&!FactoryCards.playing(s)&&!FactoryTour.busy(s)&&!s.isles.flight&&!s.rail.trip&&!s.hatch.active){
     const rr=s.bellTime/game.bellLimit;
     const xx=x+4,yy=y-5;
     const pulse=.69+Math.sin(t*11)*.27;
     alpha(pulse,()=>{stroke(x-3,y-3,w+6,h+6,'#ffd252');stroke(x-2,y-2,w+4,h+4,'#fff69a')});
     box(x+5,y+h+2,w-10,5,ink);
     box(x+6,y+h+3,(w-12)*rr,3,rr<.33?red:gold);
     const bounce=Math.round(Math.sin(t*9)*2);
     icon('bell',xx-11,yy-11+bounce,24);sparkle(x+15,yy-5,3,white);
     panel(r-18,yy-8,23,12,ink,2);
     num((s.bellCount+1)+'/3',r-7,yy-6,1,gold,'center',null);
   }
   if(upper&&s.lock===i){
     icon('pin',x+w-14,y+14,17);
   }
 }
 function drawSlot(i){
   const x=36+52*i,y=BOARD.floor-4,n=game.bins[i],f=game.rings[i],big=n>=5;
   const colors=SLOT_PALETTES[Math.min(n,5)];
   const [deep,side,base,lite]=colors;
   if(f>.04)glow(x+5,y-1,42,13,lite,f*.78,6);
   box(x,y,52,51,ink);
   box(x+2,y+2,48,44,deep);box(x+4,y+3,44,38,side);
   box(x+4,y+3,44,3,base);box(x+4,y+3,44,1,lite);
   for(let j=0;j<5;j++)box(x+6+j*9,y+9,5,3,deep);
   const off=Math.round(f*2);
   panel(x+2,y+10+off,48,32-off,ink,4);
   panel(x+3,y+11+off,46,29-off,deep,3);
   panel(x+4,y+12+off,44,25-off,side,2);
   box(x+6,y+13+off,40,11,base);
   box(x+6,y+12+off,40,1,lite);
   box(x+4,y+14+off,2,21-off,base);box(x+46,y+14+off,2,21-off,deep);
   box(x+6,y+35,40,1,base);box(x+8,y+38,36,1,side);
   if(f>0)alpha(f*.53,()=>panel(x+4,y+12+off,44,25-off,lite,3));
   num('×'+n,x+26,y+17+off,2,big?'#fff88f':white,'center',ink,1);
   if(big){
     sparkle(x+8,y+14+off,3,ivory);sparkle(x+43,y+33,2,ivory);
     if(game.s.prefs.motion&&Math.sin(t*7+i)>.2)sparkle(x+43,y+16,2,gold);
   }
   if(!game.s.isles.flight&&game.night&&game.s.stage===2){
     const u=game.s.night;
     box(x+6,y+7,40,4,ink);
     box(x+7,y+8,u.frost[i]*38,2,aqua);
     if(u.ice[i]===3)icon('snow',x+20,y-7,13);
   }
   for(let j=0;j<(i===8?2:1);j++){
     const u=x+j*52;
     panel(u-4,353,9,24,ink,3);panel(u-3,355,7,20,'#72465a',2);
     box(u-2,356,4,15,'#da8254');box(u-2,356,2,10,'#ffd681');box(u-1,357,3,2,white);
     box(u-2,369,5,3,'#a95b45');
   }
 }
 function trolley(){
   const s=game.s,x=Math.round(s.aim),move=game.boost;
   const y=72-Math.round(game.recoil*2);
   if(s.prefs.guide||ui.boardHeld){
     for(let j=0;j<5;j++){
       const yy=115+(j*5+Math.floor(t*18))%19;
       box(x-1,yy,3,2,move?gold:'#faf2bd');
     }
     tick(x,127,4,move?gold:'#fff7ab','d');
   }
   if(move&&s.prefs.motion){
     for(let k=-1;k<=1;k+=2){
       for(let j=0;j<4;j++){
         const dx=x+k*(14+(j*13+Math.floor(t*68))%22);
         const dy=y+17+(j*7+Math.floor(t*63))%21;
         box(dx,dy,2,4,j%2?orange:gold);
       }
     }
   }
   art('cart',x-34,y);
   const z=28;
   const blink=(t+1)%4.2>.0&&(t+1)%4.2<.15;
   cat(s.cat,blink?3:Math.floor(t*2)%2,false,x-z/2,y+2,z);
   if(move)for(let dx of [-24,21])box(x+dx,y+19,3,4,mint);
   if(game.baseCount>1){
     panel(x+20,y+2,25,13,ink,3);box(x+22,y+3,21,10,'#593044');
     num('×'+game.baseCount,x+32,y+4,1,gold,'center');
   }
   if(game.s.lock!==-1)icon('lock',x-36,y+1,17);
   hatch.follow(t);
 }
 function drawBalls(){
   const s=game.s;
   const design=FactoryArcade.skinId(s);
   const drawTrail=s.prefs.motion&&s.prefs.graphics&&game.balls.length<240;
   const care=game.balls.length<135;
   for(let i=0;i<game.balls.length;i++){
     const b=game.balls[i],x=Math.round(b.x),y=Math.round(b.y);
     if(!s.prefs.graphics&&i>230&&b.row>0)continue;
     if(drawTrail){
       const dx=b.dx/21,dy=b.dy/23;
       box(x-dx*1.6-1,y-dy*1.6-1,3,3,b.gold?'#ffd34491':'#8cdeff59');
       box(x-dx*.92-2,y-dy*.92-2,5,5,b.gold?'#ffce5681':'#b0eeff8c');
     }
     const size=(b.n>=10?17:b.n>1?15:13)-(game.balls.length>300?2:0);
     if(b.gold&&care&&s.prefs.graphics)glow(x-4,y-4,8,8,orange,.6,4);
     const k=b.gold?1:b.mark?2:7;
     if(b.flash&&s.prefs.motion&&drawTrail)glow(x-6,y-6,12,12,aqua,b.flash*2.8);
     if(b.prism){
       if(drawTrail){
         const c=['#fe82cb','#febe3d','#f8fa94','#54f5b6','#60c7ff','#bfa2ff'];
         for(let k=0;k<6;k++)box(x-6+2*k-b.dx*.044,y-b.dy*.076,2,Math.min(12,Math.max(3,b.dy*.062)),c[k]);
       }
       icon('rainbow',x-(size>>1)-1,y-(size>>1)-1,size+2);
     }
     else if(b.traits||b.seedling)recipe.bead(b,x,y,size);
     else if(b.star)sky.star(b,x,y,size);
     else if(design&&!b.gold)arcade.skin(design,x-(size>>1),y-(size>>1),size,b.mark);
     else slice('marbles',k*28+8,36,13,13,x-(size>>1),y-(size>>1),size,size);
     if(b.mill){
       const r=(size>>1)+1,turn=s.prefs.motion?Math.floor(t*5)%2:0;
       for(let j=0;j<4;j++){
         const u=x+[0,r,0,-r][j],v=y+[-r,0,r,0][j];
         box(u-2,v-2,5,5,ink);box(u-1,v-1,3,3,(j+turn)%2?gold:mint);box(u-1,v-1,1,1,white);
       }
       if(drawTrail)sparkle(x+5-b.dx*.067,y-b.dy*.067,2,gold);
     }else if(b.gold&&care&&i%3===0)sparkle(x+4,y-5,2,white);
     if(b.n>2&&b.row>0&&care)num(b.n,x+4,y-8,1,ivory,'left',ink);
   }
 }
 function heat(){
   const s=game.s,f=s.fever>0;
   const left=172,y=412;
   panel(left,y,196,17,ink,4);
   panel(left+1,y+1,194,14,f?'#8e3041':'#53314a',3);
   icon('power',left+2,y-2,19);
   label('狂热',left+21,y+8,11,f?white:gold,'left',ink,true);
   const ratio=f?s.fever/game.heatTime:s.charge;
   bar(left+49,y+2,107,13,ratio,f?'rose':'honey');
   num(f?Math.ceil(s.fever)+'S':Math.floor(100*s.charge)+'%',left+175,y+5,1,f?'#fff167':white,'center');
   if(f)num('×'+game.feverFactor,left+101,y+5,1,white,'center',ink);
 }
 function delivery(){
   const d=game.drop;if(!d)return;
   const {x,y}=d;
   const over=zone('drop',x-25,y-21,50,42,'点礼物，收下鱼干、金币和狂热能量');
   const n=Math.round(3*Math.sin(t*18));
   for(let j of [-1,1])for(let k=0;k<3;k++){
     panel(x+(j<0?-24+k*3:10),y-3+k*4+n,14-k*3,5,ink,1);
     box(x+(j<0?-23+k*3:11),y-2+k*4+n,12-k*3,3,white);
   }
   glow(x-11,y-11,22,22,gold,.8);icon('gift',x-14,y-14,28);
   sparkle(x+11,y-9,3,ivory);if(over)sparkle(x-11,y+11,4,gold);
 }
 function nightDecor(back){
   const s=game.s,j=s.stage,u=s.night,h=s.stageTime;
   if(back){
     if(j===1){
       for(let i=0;i<20;i++){
         const x=45+((i*85+h*63)%451),y=191+(i*53)%158;
         const k=game.wind===1?x:540-x;
         alpha(.41,()=>{box(k-4,y+2,9,1,mint);tick(k,y+2,3,mint,game.wind===1?'r':'l')});
       }
     }
     if(j===4){
       for(let i=0;i<2;i++){
         const x=i?game.portalR:game.portalX,y=211;
         glow(x-16,y-11,32,22,lavender,.49,6);
         for(let a=0;a<6.28;a+=.085){
           const w=19+Math.sin(a*4+h*3);
           box(x+w*Math.cos(a),y+Math.sin(a)*12,3,3,i?aqua:lavender);
         }
         panel(x-16,y-7,35,16,'#1b123be6',6);
         num('×2',x+1,y-2,1,ivory,'center',ink);
         for(let a=0;a<6.28;a+=1.57)sparkle(x+Math.cos(a+h*3)*22,y+Math.sin(a+h*3)*13,2,white);
       }
     }
     if(j===3){
       for(let k=0;k<3;k++){
         const xx=Math.round(game.gates[k].x-36),yy=117;
         const lit=u.lantern&(1<<k)||u.fireworks;
         if(lit)glow(xx-7,yy-7,14,14,orange,.64);
         alpha(lit?1:.36,()=>icon('balloon',xx-10,yy-10,20));
       }
     }
   }else{
     if(j===5&&game.crown){
       const p=game.crown;icon('crown',p.x-11,p.y-28+Math.sin(h*4),22);
       if(u.king)sparkle(p.x+9,p.y-12,3,gold);
     }
     if(j===2){
       for(let k=0;k<14;k++){
         const y=86+(h*17+k*37)%276,x=48+(k*78)%432+Math.round(Math.sin(h*2+k)*6);
         box(x,y,2,2,'#ecffff9c');if(k%4===0)sparkle(x,y,2,'#a0fdff88');
       }
     }
   }
 }
 function nightStatus(){
   const s=game.s,u=s.night,id=s.stage;
   let txt=['曲奇 '+Math.floor(u.cookie*100)+'%',game.wind>0?'东风  →':'←  西风','碎冰 ×15','点亮灯笼','传送 ×2','追王冠'][id];
   if(id===0&&u.party>0)txt='×3   '+Math.ceil(u.party)+'S';
   if(id===3&&u.fireworks>0)txt='+3   '+Math.ceil(u.fireworks)+'S';
   if(id===5&&u.king>0)txt='+8   '+Math.ceil(u.king)+'S';
   const x=game.s.aim<212?386:45;
   panel(x,92,103,26,'#100f26e6',3);icon(game.zone.mark,x+3,94,21);
   label(txt,x+30,104,12,game.zone.hue,'left',ink,true,67);
 }
 function machine(){
   const s=game.s;
   zone('board',36,76,468,336,'',false);
   art(s.isles.flight?'isle'+s.isles.flight.k:['deck','night','sea'][s.line]+s.stage,36,77);
   clip(36,77,468,337,()=>{
     if(s.fever){
       alpha(.11,()=>box(36,77,468,337,'#fe4628'));
       for(let j=0;j<24;j++){
         let x=44+(j*63)%450,y=372-(Math.floor(t*(36+j*2))+j*21)%280;
         box(x,y,2,4,'#ffc75277');
       }
     }
     if(s.isles.flight)isles.scene(t);
     else if(game.night)nightDecor(true);
     else if(game.maritime)sea.decor(t,true);
     else if(s.stage===2){
       for(let j=0;j<23;j++){
         const x=46+(j*81+Math.floor(15*Math.sin(t+j)))%452;
         const y=366-(j*54+Math.floor(t*20))%250;
         box(x,y,2,1,'#80edff77');box(x+1,y+1,2,1,'#80edff55');
       }
     }
     if(game.day&&!FactoryTour.busy(s))day.deco(t,false);
     tour.trail(t);
     for(let i=0;i<9;i++)drawSlot(i);
     for(let pin of game.pins){
       const {x,y,hit}=pin;
       if(pin.special){
         spring(x,y,hit,1+Math.round(hit*2)*.056);
         if(s.isles.flight)icon(FactoryIsles.stages[s.isles.flight.k][3],x-9,y-9,18);
         else if(!game.day)icon(game.zone.mark,x-9,y-9,18);
       }
       else{
         if(pin.plug>=0){plugs.peg(pin.plug,x,y,hit>.45,t);continue}
         const k=hit>.4?1:0;
         if(hit>.25&&s.prefs.graphics)glow(x-4,y-4,8,8,aqua,hit*.72);
         slice('marbles',k*28+7,7,15,15,x-7,y-7);
       }
     }
     drawBalls();recipe.beams();
     if(s.diner.active)diner.rails(t);
     if(s.isles.flight)isles.rings(t);
     else if(game.night)nightDecor(false);else if(game.maritime)sea.decor(t,false);else if(!FactoryTour.busy(s))day.deco(t,true);
     if(s.hatch.active)hatch.trail(t);
     for(let i=0;i<6;i++)drawGate(game.gates[i],i);
     if(s.hatch.active)hatch.target(t);
   });
   art('frame',19,63);trolley();lights();heat();
   if(ui.titan){paintFx();delivery();return}
   diner.sign(t);toys.sign(t);shaft.entrance(t);sky.sign(t);hatch.badge(t);toys.overlay(t);
   if(!s.isles.flight&&!FactoryCards.playing(s)&&!FactoryTour.busy(s)){if(game.night)nightStatus();else if(game.maritime)sea.status();else day.status(t)}
   if(FactoryCards.playing(s)){paintFx();clip(36,77,468,336,()=>cards.inside(t))}
   else if(FactoryTour.busy(s)){paintFx();clip(36,77,468,336,()=>tour.stage(t))}
   else{recipe.ready(t);paintFx();delivery()}
   if(heatFlash&&s.prefs.motion)alpha(.24*heatFlash,()=>box(36,77,468,337,'#ffda71'));
 }

 function headerButton(id,x,image,tip,notice=false){
   const over=zone(id,x,13,34,36,tip);
   const y=13-(over&&!press(id)?1:0);
   const off=plate(x,y,34,36,over?'honey':'walnut',5,press(id));
   if(image==='pause'){
     if(ui.paused)tick(x+14,y+17+off,9,ivory,'r');
     else for(let j=0;j<2;j++){
       panel(x+8+j*10,y+8+off,8,19,ink,2);box(x+10+j*10,y+10+off,4,14,ivory);
       box(x+10+j*10,y+20+off,4,4,'#ffc47b');
     }
   }else if(image==='?'){
     num('?',x+18,y+10+off,2,ivory,'center',ink,1);
   }else{
     icon(image,x+4,y+4+off,26);
     if(image==='sound'&&!game.s.prefs.sound)for(let i=0;i<20;i++)box(x+6+i,y+25+off-i,3,3,red);
   }
   if(notice)dotSignal(x+26,y-1);
 }
 function top(){
   const s=game.s;
   art('logo',12,-1,199,61);
   const twinkle=Math.floor(t*4)%6;
   sparkle(15,23,twinkle===3?3:2,'#ffef8c');sparkle(203,42,twinkle===2?3:2,white);
   train.logo(t);
   edge(218,9,214,45,false);
   panel(223,14,204,33,'#261d34',3);
   box(228,15,194,1,'#3e293e');
   const fy=bankPop>.4?-1:0;
   icon('coin',224,14+fy,34);
   let balance=coins(s.money),sx=width(balance,2)>112?1:2;
   if(sx===1&&s.money>=1e4)balance=short(s.money,2);
   const inc='+'+short(game.dps);
   const accW=clamp(p.raster(inc,12,mint,true).width+8,47,72);
   const left=424-accW;
   sx=width(balance,3)<left-269?3:width(balance,2)<left-269?2:1;
   if(sx===1||/[^0-9,.]/.test(balance))label(balance,262,30,20,gold,'left','#793445',true,left-267);
   else num(balance,262,30-Math.floor(7*sx/2),sx,gold,'left','#793445',1);
   box(left-2,19,1,22,'#644158');
   label(inc,left+accW/2,24,12,mint,'center',ink,true,accW-3);
   label('每秒',left+accW/2,38,10.5,'#aee3cf','center',ink,false,accW-5);
   zone('stats',218,9,214,45,'金币与近 6 秒平均收入，点击查看生产记录');
   if(game.industrySize){
     const linked=zone('industry',219,9,41,45,'连锁分厂与机台超频  =   ·   厂券 '+short(s.industry.capital));
     if(linked){panel(223,12,36,38,ink,4);icon('factory',224,14,33)}
     else{panel(243,32,16,17,ink,3);icon('factory',244,32,15)}
     if(!s.industry.visits||s.industry.stars<FactoryIndustry.rank(s.industry))dotSignal(252,12,mint);
   }
   edge(439,9,92,45,false);panel(444,14,82,33,'#23243d',3);
   icon('fish',445,14-Math.round(treatPop*3),32);
   const fs=width(short(s.fish),2)>43?1:2;
   if(fs===1)label(short(s.fish),500,30,15,aqua,'center',ink,true,46);
   else num(short(s.fish),500,30-Math.floor(7*fs/2),fs,aqua,'center','#324187',1);
   zone('lab',439,9,92,45,'鱼干用于永久研究，可从委托和礼物中获得');
   const ready=contracts.some((c,i)=>mission(s,i).can);
   headerButton('jobs',532,'cup','猫猫委托 Q  ·  成就与外观 8',ready||s.badges.seen<FactoryBadges.rank(s.badges.total));
   headerButton('arcade',568,'arcade','街机厅 B   ·   倍率飞车 J   ·   猫爪快递 Tab',!!s.cards.run?.sleep||!!s.rush.active);
   const v=s.village;
   headerButton('town',604,'town','河畔猫镇 · 建筑与航线  T',v.ship>=0&&!v.seconds||(!v.visited&&v.wood>=12));
   headerButton('mute',640,'sound',s.prefs.sound?'关闭声音  M':'开启声音  M');
   headerButton('pause',676,'pause',ui.paused?'继续生产  P':'暂停生产  P');
   headerButton('settings',712,'gear','游戏设置与存档  ·  逗号键');
   headerButton('screen',748,'expand','切换全屏  F');
 }
 function progress(){
   if(FactoryTour.busy(game.s)){tour.hud(t);return}
   if(game.s.isles.flight){isles.panelHud(t);return}
   if(game.s.hatch.active){hatch.meter(t);return}
   if(game.s.rail.trip){train.trainHud(t);return}
   if(game.s.diner.active){diner.meter(t);return}
   const s=game.s,id=s.stage,done=game.done;
   const x=532,y=63;
   const high=zone('map',x,y,250,78,done?'车间达标，点击前往下一站':'点击查看所有车间与工头');
   edge(x,y,250,78,high||done);
   slice(game.stageAtlas,4,id*76+3,242,69,x+4,y+4);
   box(x+4,y+4,242,1,high?'#ffedaf':'#ffd182');
   box(x+4,y+5,1,65,'#ffe287');
   panel(x+10,y+10,43,18,ink,3);
   label('0'+(id+1)+' / 06',x+32,y+19,11.5,gold,'center',ink,true,39);
   const nm=game.zone.name;
   label(nm,x+59,y+19,16,white,'left',ink,true,108);
   const ratio=s.production[id]/game.goal;
   if(done){
     const off=plate(x+10,y+34,152,31,'green',4,press('map'));
     label(game.end?s.cycle>=70?'环游完成 · 重游':'完成巡回 · 扩建':'进入下一车间',x+77,y+48+off,13,ink,'center',null,true);
     tick(x+142+Math.floor(Math.sin(t*7)),y+48+off,5,ink);
   }else if(s.draft.grade){
     const d=s.draft,need=FactoryDraft.required(s);
     label('产值 '+short(s.production[id])+' / '+short(game.goal),x+11,y+36,11.5,ratio>=1?mint:ivory,'left',ink,true,152);
     bar(x+10,y+44,152,7,ratio,'honey');
     label('金标 '+d.grade+' 阶   '+d.charge+' / '+need,x+11,y+59,11.5,d.charge>=need?mint:gold,'left',ink,true,151);
     bar(x+10,y+67,152,6,d.charge/need,'teal');
   }else{
     label('产值',x+11,y+40,12,ivory,'left',ink);
     const text=short(s.production[id],2)+' / '+short(game.goal,2);
     label(text,x+42,y+40,12,white,'left',ink,true,123);
     bar(x+10,y+52,122,14,clamp(ratio,0,1),'honey');
     label(Math.min(99,Math.floor(ratio*100))+'%',x+164,y+58,11.5,gold,'right',ink,true,28);
   }
   const pose=done?(Math.floor(t*2)%2?2:0):(t%5.05<.16?3:(Math.floor(t*1.5)%2));
   const bob=!s.prefs.motion?0:Math.floor(1.2+Math.sin(t*2.5)*1.2);
   cat(s.cat,pose,true,x+169,y+7+bob,65);
   if(s.draft.grade>=4&&FactoryDraft.pending(s)){
     const sea=s.line===2,have=FactoryDraft.countChain(s),need=FactoryDraft.extraGoal(s);
     panel(x+166,y+53,69,19,'#19112aef',3);
     label(sea?'集门':'连击',x+171,y+62,11,gold,'left',ink,true,25);
     for(let j=0;j<need;j++){
       const active=sea?!!(s.draft.chain&(1<<j)):j<have;
       const xx=x+199+j*(sea?11:7);
       box(xx,y+59,sea?9:5,7,active?'#ffe792':'#735774');
       if(active)box(xx,y+59,sea?8:4,2,white);
     }
   }
   panel(x+221,y+7,20,20,ink,3);icon('map',x+222,y+8,18);
   zone('showMap',x+219,y+5,24,24,'车间地图与猫咪图鉴  R');
   if(high)stroke(x+4,y+4,242,69,'#ffdf7d');
   draft.sign(t);
 }
 const qNames=['×1','×5','MAX'];
 function tabstops(){
   const s=game.s,lab=ui.tab===1;
   for(let i=0;i<2;i++){
     const x=541+i*69,y=156,w=67,h=26,act=ui.tab===i;
     const id=i===0?'shop':'lab';
     const over=zone(id,x,y,w,h,i?'鱼干研究在每次扩建后依然生效':'用本轮的金币购买升级');
     const off=plate(x,y,w,h,act?(i?'teal':'honey'):over?'steel':'purple',3,press(id));
     icon(i?'lab':'wrench',x+5,y+2+off,20);
     label(i?'研究':'升级',x+28,y+12+off,13,act?ink:ivory,'left',act?null:ink,true);
     if(i===1&&!act&&research.some((a,k)=>quote(s,k,1,true).can))dotSignal(x+58,y-1,aqua);
   }
   if(!lab){
     for(let i=0;i<3;i++){
       const x=681+i*31,y=157,id='count'+i,w=i===2?30:29;
       const active=i===ui.quantity,high=zone(id,x,y,w,24,['每次购买 1 级','每次购买 5 级','购买当前可负担的最大级数'][i]);
       const off=plate(x,y,w,24,active?'ivory':high?'steel':'well',3,press(id));
       label(qNames[i],x+w/2,y+11+off,11.5,active?ink:ivory,'center',active?null:ink,true,w-5);
     }
   }else{
     icon('fish',686,159,20);
     label('永久生效',710,169,12,aqua,'left',ink,true);
   }
   box(541,184,232,1,'#644261');box(541,185,232,1,ink);
 }
 function productName(lab,i,lv){
   if(lab){
     const val=researchQty(i,lv);
     return ['×'+val,'×'+val,'×'+val,val+'S',lv?'ON':'OFF'][i];
   }
   const v=qty(i,lv);
   return [short(v),v+'/S',v+'','+'+(v+game.s.stage*2),v+'%'][i];
 }
 function offer(i){
   const s=game.s,lab=ui.tab===1,item=(lab?research:upgrades)[i];
   const quantity=lab?1:[1,5,Infinity][ui.quantity];
   const q=quote(s,i,quantity,lab);
   const y=ROW_TOP+i*ROW_H,x=541,w=232,h=43,lv=q.level,id='buy'+i;
   const auto=lab&&i===4,flip=auto&&lv>0,on=s.prefs.auto;
   const clocked=!lab&&q.capped&&canOverclock(s);
   const over=zone(clocked?'overclock':id,x,y,w,h,clocked?'普通等级已满，点击进行永久超频':item.info);
   const can=q.can||flip||clocked;
   const hot=flashes[i]>.02;
   const bg=hot?'#3b5156':over?'#554363':'#413350';
   panel(x,y,w,h,ink,4);panel(x+1,y+1,w-2,h-3,over?'#e8a56b':'#735373',3);
   panel(x+2,y+3,w-4,h-6,bg,2);
   box(x+5,y+2,w-10,1,over?'#ffdd91':'#906b88');
   box(x+4,y+h-4,w-8,1,'#33293f');
   // bright hand-drawn item sprite in its own socket
   inset(x+5,y+5,34,34,lab?'#162c42':'#241d38','#876180');
   icon(item.icon,x+8,y+8-(hot?2:0),28);
   if(!lab){
     const v=s.talents,ready=FactoryTalents.ready(v,i,s.industry.over[i]),first=i*2;
     const hint='机台专精  0  ·  '+(ready?'新分支可选':'解锁于 LV.'+FactoryTalents.limits[first]+'、LV.'+FactoryTalents.limits[first+1]+'、超频 4 级');
     const hi=zone('specialize'+i,x+4,y+4,36,36,hint);
     if(hi)stroke(x+5,y+5,34,34,gold);
     if(ready)dotSignal(x+31,y+2,gold);
     for(let j=0;j<3;j++)if(j<2?v.pick[first+j]:v.master[i]){box(x+8+j*10,y+35,9,4,ink);box(x+9+j*10,y+36,7,2,j===2?gold:j?'#ff9ecd':mint)}
   }
   label(item.name,x+44,y+13,12.5,ivory,'left',ink,true,61);
   const levelText=q.capped?'MAX':'Lv.'+(lab?lv:lv+1);
   label(levelText,x+147,y+13,11.5,q.capped?gold:lab?aqua:lavender,'right',ink,true,40);
   if(auto){
     label(lv?(on?'每秒最多 '+(1+2*s.sky.levels[17])+' 次':'采购已停止'):'解锁自动升级',x+45,y+29,11.5,on?mint:dim,'left',ink,false,102);
   }else{
     const a=productName(lab,i,lv),b=productName(lab,i,lv+q.count);
     label(q.capped?a:a+'  →  '+b,x+45,y+29,12,lab?aqua:mint,'left',ink,true,102);
   }
   const ax=x+153,ay=y+6,aw=74;
   if(can&&hot)glow(ax,ay,aw,31,lab?aqua:mint,.45);
   const off=plate(ax,ay,aw,32,can?(flip&&!on?'steel':lab?'teal':'green'):'steel',4,press(id)&&can);
   if(!can&&!q.capped)alpha(.32,()=>panel(ax+2,ay+2,aw-4,26,'#292440',3));
   if(q.capped){
     if(flip)label(on?'已开启':'已关闭',ax+37,ay+15+off,12,on?ink:white,'center',on?null:ink,true);
     else if(clocked)label('超频  +'+s.industry.over[i],ax+37,ay+15+off,12,ink,'center',null,true);
     else label('已满级',ax+37,ay+15+off,12,ivory,'center',ink);
   }else{
     const text=short(q.cost);
     const col=can?ink:ivory;
     const iw=Math.min(46,p.raster(text,13,col,true).width-4);
     const size=iw>40?15:18;
     const ix=ax+Math.round((aw-iw-size-3)/2);
     icon(lab?'fish':'coin',ix,ay+Math.floor((29-size)/2)+off,size);
     label(text,ix+size+3,ay+14+off,13,col,'left',can?null:ink,true,46);
     if(!can){
       const amount=lab?s.fish:s.money;
       box(ax+5,ay+25,aw-10,2,'#40364e');
       const prog=Math.floor((aw-10)*clamp(amount/q.cost,0,1));
       box(ax+5,ay+25,prog,2,lab?aqua:gold);
     }else if(over){
       box(ax+7,ay+3+off,aw-13,1,'#ffffb9');
       sparkle(ax+aw-5,ay+4,2,white);
     }
     if(q.count>1){
       const tag='×'+q.count;
       const tw=width(tag)+6;
       panel(ax+aw-tw,ay-4,tw,11,ink,2);num(tag,ax+aw-tw+3,ay-2,1,gold,'left',null);
     }
   }
 }
 function shop(){
   art('panel',532,148);tabstops();
   for(let i=0;i<5;i++)offer(i);
 }
 function keycap(x,y,str,w=20,lit=false){
   panel(x,y,w,14,ink,2);panel(x+1,y+1,w-2,11,lit?orange:'#745775',1);
   box(x+2,y+1,w-4,1,lit?gold:'#bb8290');num(str,x+w*.5,y+3,1,lit?ink:ivory,'center',null);
 }
 function footer(){
   const y=439,k=game.s;
   panel(10,430,780,20,'#211831f2',3);
   const modes=[
     ['quest','F2','远征',68,'打怪、装备和星灵伙伴',gold,'#633947','#a54a53',!k.quest.known],
     ['cardRoom','TAB','快递',76,'组牌送货，挑战沿途站点',ivory,'#593953','#8c4264',k.cards.run?.sleep],
     ['supply','F3','补给',68,'发车换物资',mint,'#264459','#23646c',!k.supply.known],
     ['titan','F4','巨像',68,'弹珠破甲，连战选牌',lavender,'#493260','#754992',k.titan.run?.phase==='pick'],
     ['mill','F5','工业园',82,'生产物资，打造装备和印卡',aqua,'#214660','#226b7d',!k.mill.known],
     ['guideNav','H','导航',64,'前往其他区域，查看操作手册',gold,'#624132','#985437',false]
   ];
   let x=11;
   for(const [id,key,name,w,hint,c,bg,hover,flag] of modes){
     const lit=zone(id,x,430,w,20,name+' '+key+' · '+hint);
     panel(x,431,w,18,lit?hover:bg,3);
     const cap=key==='TAB'?28:key==='H'?16:20;
     keycap(x+4,433,key,cap,lit);
     label(name,x+cap+8,y+1,12,lit?white:c,'left',ink,true,w-cap-12);
     if(flag)dotSignal(x+w-7,429,id==='mill'?gold:mint);
     x+=w+3;
   }
   if(k.prefs.auto){
     icon('auto',680,432,16);
     zone('auto',678,430,21,20,'暂停自动采购');
   }
   const tip=(!ui.modal&&focus?.hint&&focus.hint.length<=19&&t-hintSince>.24)?focus.hint:'';
   if(tip){
     label(tip,566,y+1,11.5,gold,'center',ink,false,216);
   }else{
     const k=game.s,guide=k.prefs.guide;
     let msg=game.boost?'加速生产 ×'+(Math.round(Math.max(game.power,game.idleFactor)*100)/100):guide?'移动鼠标瞄准  ·  按住左键加速':game.zone.desc;
     if(guide&&k.stats.seconds>15&&Math.floor(t/8)%4===2)msg='1–5 升级  ·  右侧图标选专精';
     if(k.lock!==-1)msg='已锁定'+['左','中','右'][k.lock]+'门 · 左键解锁';
     else if(guide&&k.stats.seconds>15&&Math.floor(t/8)%4===1)msg='右键锁门 ·  Z / X / C 快速换门';
     else if(guide&&k.stats.seconds>15&&Math.floor(t/8)%4===3)msg='A / D 瞄准  ·  按住空格加速';
     if(game.industrySize&&Math.floor(t/6)%5===2)msg='按 = 经营分厂  ·  每秒 +'+short(game.branchRate)+' 厂券';
     if(k.draft.held&&Math.floor(t/4)%3===1)msg='本轮强化  [   ·   可选 '+k.draft.held+' 次';
     if(!k.mill.known&&k.stats.seconds>=20&&Math.floor(t/6)%4===1)msg='F5 建工业园，造装备、印卡牌';
     if(k.cards.run?.sleep&&Math.floor(t/6)%4===0)msg='Tab 继续快递牌局   ·   第 '+(k.cards.run.floor+1)+' 站';
     if(guide&&Math.floor(t/6)%3===1&&FactoryTalents.pending(k.talents,k.industry.over))msg='按 0 或点升级图标  ·  有新专精可选！';
     if(k.bellGate>=0&&!k.rail.trip&&!k.hatch.active)msg='瞄准'+['左','中','右'][k.bellGate]+'门铃铛！连中三次下金珠雨';
     if(k.rain>0)msg='金珠雨！剩余 '+Math.ceil(k.rain)+' 秒';
     if(k.toys.left>0)msg=FactoryToys.skills[k.toys.skill].tip+'  ·  '+Math.ceil(k.toys.left)+' 秒';
     if(game.tide)msg='鲸尾座海啸！所有收集槽倍率翻倍';
     if(game.tracking>=0)msg='自动瞄准'+['左','中','右'][game.tracking]+'门 · 手动可接管';
     if(k.rail.bonus>0)msg='星光夜行 · 双倍金币 '+Math.ceil(k.rail.bonus)+' 秒';
     if(FactoryRail.can(k)&&Math.floor(t/5)%2&&k.bellGate<0)msg='车站来信了！按 N 领取修建奖励';
     if(FactoryDraft.pending(k)){
       const D=FactoryDraft,bonus=D.extraPoints(k.draft.grade);
       msg=bonus?D.rhythm[k.line]+'   +'+bonus+' 点   ·   R':D.routes[k.line][2]+' +5  ·  R 查进度';
     }
     if(k.isles.flight)msg='收集三个星环  ·  Shift 慢时  ·  7 查看规则';
     if(FactoryTour.busy(k))msg=['按 Z X C 追花门','鼠标或 A / D 接花球','点击或按空格送花'][k.tour.trip.act]+'  ·  回车暂存';
     if(k.rail.trip)msg='瞄准车票！Z / X / C 快速切换';
     if(k.hatch.active)msg='瞄准扭蛋上方的亮框 · 按住加速 · 亮灯 '+k.hatch.active.lit+'/6';
     if(k.diner.active)msg='追着发光的三个槽喂球  ·  Z / X / C 切换';
     label(msg,566,y+1,11.5,k.bellGate>=0||k.rain>0||game.boost?gold:dim,'center',ink,false,216);
   }
   const saving=zone('save',702,430,87,20,'点击立即保存进度');
   panel(702,431,87,18,saving?'#584168':'#362943',3);
   
   const saveMsg=ui.storageFailed?'存档失败':saving?'点击保存':ui.savedFlash>0?'已保存':'自动保存';
   const col=ui.storageFailed?red:ui.savedFlash>0?mint:'#cfbbd1';
   box(713,y-2,5,5,ui.storageFailed?red:mint);box(714,y-2,2,1,white);
   label(saveMsg,724,y+1,11.5,saving?gold:col,'left',ink);
 }

 function modalButton(id,x,y,w,h,txt,style='purple',sym='',disabled=false,tip=''){
   const hot=zone(disabled?'noop':id,x,y,w,h,tip,!disabled);
   const scheme=disabled?'steel':style;
   const off=plate(x,y,w,h,scheme,4,!disabled&&press(id));
   const shade=['honey','green','teal','ivory'].includes(scheme);
   const color=shade?ink:scheme==='blue'?white:ivory;
   if(hot&&!disabled)alpha(.21,()=>panel(x+2,y+2,w-4,h-6,white,2));
   if(disabled)alpha(.28,()=>panel(x+1,y+1,w-2,h-2,ink,3));
   let shift=0;
   if(sym){icon(sym,x+5,y+Math.floor((h-21)/2)+off,20);shift=10}
   if(txt)label(txt,x+w/2+shift,y+(h-2)/2+off,h>=29?13:12,color,'center',shade?null:ink,true,w-12-shift*2);
   return hot;
 }
 function windowFrame(name,sym,w,h,flat=false){
   const x=Math.round((800-w)/2),y=Math.round((450-h)/2);
   zone('noop',x,y,w,h,'',false);
   panel(x+3,y+5,w,h,'#1510268c',8);
   edge(x,y,w,h,true,9);
   panel(x+5,y+5,w-10,h-11,'#352740',4);
   panel(x+8,y+8,w-16,36,'#503348',3);
   box(x+10,y+9,w-20,1,'#a7605b');box(x+10,y+42,w-20,2,'#261832');
   icon(sym,x+16,y+12,26);
   label(name,x+50,y+25,16,gold,'left',ink,true);
   if(!flat){
     const hot=zone('backWindow',x+w-43,y+10,32,31,'返回  Esc');
     const off=plate(x+w-40,y+12,26,27,hot?'honey':'rose',4,press('backWindow'));
     num('×',x+w-27,y+17+off,2,white,'center',ink);
   }
   return [x+15,y+51,w-30,h-66];
 }
 function jobs(){
   const s=game.s,[x,y,w,h]=windowFrame('猫猫委托','cup',452,358);
   modalButton('badges',x+138,y-40,136,28,'成就与外观 8','teal','stamp');
   if(s.badges.seen<FactoryBadges.rank(s.badges.total))dotSignal(x+267,y-39);
   icon('fish',x+w-127,y-36,20);
   num(short(s.fish),x+w-98,y-30,1,aqua);
   let ready=0;
   for(let i=0;i<contracts.length;i++){
     const task=contracts[i],m=mission(s,i),yy=y+i*48;
     inset(x,yy,w,45,'#2a213c');
     icon(task.icon,x+8,yy+8,27);
     label(task.name,x+42,yy+12,12,ivory,'left',ink,true);
     num('LV.'+Math.min(m.tier+1,task.targets.length),x+112,yy+9,1,lavender);
     label(short(m.value)+' / '+short(m.goal)+' '+task.unit,x+269,yy+13,11,dim,'right',null,false,118);
     bar(x+42,yy+24,226,13,m.ratio,m.can?'green':'honey');
     if(!m.done){
       icon('fish',x+278,yy+10,22);
       num('+'+m.reward,x+303,yy+18,1,aqua);
     }
     if(m.can)ready++;
     modalButton('job'+i,x+333,yy+7,80,30,m.done?'已完成':m.can?'领取':'进行中','green','',!m.can);
   }
   label('完成委托可获得鱼干，用于永久研究。',x+4,y+267,12,dim);
   modalButton('allJobs',x+w-118,y+248,118,38,'全部领取','honey','gift',!ready);
 }
 function mapPanel(){
   const s=game.s,stops=game.line,[x,y,w]=windowFrame('车间地图 · '+FactoryGame.shifts[s.line],'map',576,s.draft.grade?436:394);
   modalButton('skyMap',x+167,y-40,86,28,'星图 O','teal','orbit');
   modalButton('isles',x+257,y-40,86,28,'空岛 7','honey','island');
   const cycle='第 '+(s.cycle+1)+' 轮   ×'+short(game.factor);
   label(cycle,x+w-42,y-26,12,ivory,'right',ink,false,w-389);
   for(let i=0;i<6;i++){
     const xx=x+i%3*184,yy=y+Math.floor(i/3)*95;
     const live=s.stage===i,unlocked=i<=s.cleared,done=i<s.cleared;
     const over=zone('go'+i,xx,yy,178,90,unlocked?stops[i].desc:'完成前一座车间解锁',unlocked&&!live);
     edge(xx,yy,178,90,live||(over&&unlocked),5);
     slice(game.stageAtlas,0,76*i+1,250,71,xx+4,yy+4,170,57);
     alpha(.32,()=>box(xx+4,yy+4,170,57,ink));
     label('0'+(i+1)+'  '+stops[i].name,xx+11,yy+17,13,ivory,'left',ink,true);
     label('收益 ×'+stops[i].mul,xx+12,yy+41,12,gold,'left',ink);
     if(unlocked){
       cat(i+s.line*6,t%5<.14?3:Math.floor(t*1.5)%2,true,xx+116,yy+7,52);
     }else{
       alpha(.39,()=>box(xx+4,yy+4,170,57,ink));icon('lock',xx+127,yy+15,31);
     }
     panel(xx+4,yy+61,170,22,live?'#7d4542':done?'#20515b':'#2b223e',1);
     label(live?'生产中':done?'已达标':unlocked?'前往':'未解锁',xx+11,yy+72,11,live?gold:unlocked?mint:dim,'left',ink,true);
     label(short(s.production[i])+' / '+short(game.target(i)),xx+168,yy+72,11,ivory,'right',ink,false,112);
     if(over&&unlocked)stroke(xx+4,yy+4,170,79,'#ffeeaa');
   }
   const hi=hit(ui.mx,ui.my);
   const index=hi?.id.startsWith('go')?Number(hi.id.slice(2)):s.stage;
   inset(x,y+194,w,41);
   label(stops[index].name,x+12,y+213,13,stops[index].hue,'left',ink,true,70);
   label(stops[index].desc,x+95,y+213,12,ivory,'left',null,false,435);
   modalButton('draft',x,y+240,193,30,s.draft.held?'三选一  +'+s.draft.held+'    [':'本轮强化 '+s.draft.stack.length+' 张  [',s.draft.held?'green':'honey','cards');
   modalButton('tour',x+199,y+240,w-199,30,s.tour.trip?'花车巡演  ·  继续上次进度    [回车]':'花车巡演  ·  '+FactoryTour.medals(s.tour)+' / 54 朵花     [回车]',s.tour.trip?'honey':'purple','blossom');
   modalButton('cats',x,y+278,97,37,'图鉴','teal','heart');
   modalButton('mods',x+105,y+278,97,37,'改造','honey','wrench');
   modalButton('advance',x+210,y+278,157,37,s.prefs.advance?'自动换车间  开':'自动换车间  关',s.prefs.advance?'green':'purple','auto');
   if(s.cleared>=6){
     modalButton('prestige',x+w-158,y+278,158,37,s.cycle>=70?'重游工厂':'扩建工厂','honey','rebuild');
   }else{
     modalButton('go'+s.cleared,x+w-169,y+278,169,37,s.stage===s.cleared?'返回生产':'前往最新车间','honey','flag');
   }
   if(s.draft.grade){
     const d=s.draft,b=FactoryDraft.routes[s.line];
     inset(x,y+321,w,44);
     icon('cup',x+7,y+327,28);
     label(b[0]+' '+d.grade+' 阶    第 '+(s.cleared+1)+' 站    '+d.charge+' / '+FactoryDraft.goal(s.cleared,d.grade)+' 点',x+42,y+334,12,gold,'left',ink,true,w-191);
     label(d.grade>=4?b[2]+' +5，'+FactoryDraft.rhythm[s.line]+' +'+FactoryDraft.extraPoints(d.grade)+' 点':'在线过上门 +1，'+b[2]+' +5。特殊活动中暂停计点。',x+42,y+353,11.5,ivory,'left',null,false,w-190);
     modalButton('dropGold',x+w-133,y+326,128,33,'转为普通班','purple');
   }
 }
 function workshop(){
   const s=game.s,[x,y,w]=windowFrame('车间改造','wrench',566,367);
   const list=FactoryGame.modules;
   modalButton('plugs',x+126,y-40,119,28,'弹钉布置  I','honey','wrench');
   modalButton('recipe',x+249,y-40,126,28,'彩珠配方  6','teal','recipe');
   label('已装 '+s.equipped.length+' / 2',x+w-43,y-26,12,gold,'right',ink,true);
   for(let i=0;i<6;i++){
     const m=list[i],live=game.mod(i),locked=i>=s.unlocked;
     const xx=x+(i%2)*270,yy=y+Math.floor(i/2)*78;
     const over=zone('mod'+i,xx,yy,264,74,'',!locked);
     inset(xx,yy,264,74,live?'#264348':over&&!locked?'#55374e':'#2a213a',live?mint:'#704964');
     if(live||over&&!locked)stroke(xx+1,yy+1,262,70,live?mint:gold,1);
     icon(m.icon,xx+6,yy+4,24);
     label(m.name,xx+35,yy+16,13,locked?dim:m.color,'left',ink,true);
     if(!locked){
       const off=plate(xx+197,yy+6,60,22,live?'green':'purple',3,press('mod'+i));
       label(live?'已装备':'安装',xx+227,yy+16+off,11,live?ink:ivory,'center',live?null:ink,true);
     }else{
       icon('lock',xx+139,yy+8,14);label(stops[i].name+'达标解锁',xx+254,yy+16,11,muted,'right',null,false,98);
     }
     label(m.line1,xx+10,yy+39,12,locked?dim:ivory,'left',null,false,245);
     label(m.line2,xx+10,yy+57,11,locked?muted:dim,'left',null,false,245);
   }
   label('每站达标解锁一个零件，扩建后永久保留。',x+3,y+251,12,ivory);
   label('点击已装备的零件可卸下，随时免费换装。',x+3,y+274,11,dim);
   modalButton('showMap',x+w-212,y+246,100,37,'地图','purple','map');
   modalButton('close',x+w-103,y+246,103,37,'继续生产','green');
 }
 function cats(){
   const s=game.s,[x,y,w]=windowFrame('猫咪工头图鉴','heart',614,416);
   const line=ui.crewLine??s.line,night=line===1,stops=FactoryGame.lines[line];
   for(let j=0;j<3;j++)modalButton('crewTab'+j,x+w-226+60*j,y-39,57,26,FactoryGame.shifts[j],j===line?'honey':'purple');
   
   const story=['最会找角度的老工头，\n下班前一定要擦亮每颗弹珠。','把每一粒种子都叫作小弹珠，\n浇水从来不忘。','跟着第一艘货船来上班，\n爱听玻璃珠碰撞的声音。','在霓虹灯下跳舞的好手，\n连爪子都能踩准节拍。','一跳就能摸到月球，\n却总在午休时睡过头。','炉火把胡须烤成了金色，\n最喜欢给同事们分鱼干。'];
   if(line===2)story.splice(0,6,
     '认得海上的每一阵风，\n水手帽里藏着一颗柠檬糖。','把潮水送来的珍珠串成项链，\n总给最亮的那颗留个位置。',
     '为全船供应新鲜橘汁，\n坚信酸味能把瞌睡赶跑。','怕黑的小猫学会了养水母，\n如今海底也亮得像白天。',
     '很会修理海上捡来的旧箱子，\n最得意的宝藏是一本日记。','从小跟鲸鱼学唱歌，\n据说连灯塔也会给他和声。');
   if(night)story.splice(0,6,
     '把每个曲奇都捏成星星，\n做坏的那块自己吃。','每天把竹叶收进抽屉，\n等到春天就拿来做书签。',
     '从冰湖里捞出第一颗弹珠，\n从此爱上了叮当声。','灯笼亮起来之前，\n她会把胡须也梳得整整齐齐。',
     '自称来自另一片星云，\n工作服上还有彗星的尾巴。','皇冠是用同事送的糖纸折的，\n阳光下会发出沙沙声。');
   for(let i=0;i<6;i++){
     const xx=x+196*(i%3),yy=y+Math.floor(i/3)*114,id=i+line*6,locked=!FactoryGame.met(s,id);
     const pick=zone('cat'+id,xx,yy,191,109,'',!locked);
     inset(xx,yy,191,109,s.cat===id?'#52364d':'#281e39');
     if(!locked){
       cat(id,t%5<.15?3:pick?2:Math.floor(t*1.5)%2,true,xx+7,yy+5,51);
       label(stops[i].cat,xx+66,yy+19,14,stops[i].hue,'left',ink,true);
       if(s.cat===id)label('值班中',xx+178,yy+18,11,mint,'right',null,true);
       const lv=FactoryTeam.level(s.team,id);
       for(let z=0;z<5;z++)alpha(z<lv?1:.2,()=>icon('heart',xx+64+z*17,yy+29,16));
       if(lv<5)bar(xx+65,yy+48,104,9,(s.team.bond[id]-FactoryTeam.goals[lv])/(FactoryTeam.goals[lv+1]-FactoryTeam.goals[lv]),'rose');
       else num('MAX',xx+104,yy+48,1,gold,'center');
       if(pick){
         for(let z=0;z<2;z++)label(story[i].split('\n')[z],xx+95,yy+73+z*18,11,ivory,'center',null,false,177);
       }else{
         const m=FactoryTeam.skills[id];
         icon(m[3],xx+9,yy+59,17);
         label(m[0],xx+31,yy+68,11,gold,'left',ink,true);
         label(m[1],xx+9,yy+90,11,ivory,'left',null,false,174);
       }
       if(pick||s.cat===id)stroke(xx+2,yy+2,187,104,pick?gold:orange);
     }else{
       icon('lock',xx+80,yy+12,30);
       label('抵达'+stops[i].name+'解锁',xx+95,yy+61,12,dim,'center');
       label(FactoryTeam.skills[id][0],xx+95,yy+85,11,muted,'center');
     }
   }
   const v=s.team,id=s.cat,lv=FactoryTeam.level(v,id),cost=FactoryTeam.treatCost(s),o=FactoryTeam.skills[id];
   inset(x,y+229,w,60,'#33253f');
   const catName=FactoryGame.lines[Math.floor(id/6)][id%6].cat;
   label('值班 · '+catName,x+10,y+244,13,mint,'left',ink,true);
   label(o[1],x+10,y+268,11,ivory,'left',null,false,284);
   icon('heart',x+114,y+233,21);num(game.affinity+'/90',x+141,y+240,1,gold);
   label('全厂金币 +'+game.affinity+'%',x+212,y+244,11,gold);
   modalButton('holdCat',x+305,y+238,116,39,v.focus?'固定值班  开':'固定值班  关',v.focus?'green':'purple');
   modalButton('snack',x+427,y+238,150,39,lv>=5?'好感已满':'送 '+cost+' 鱼干升一心','teal','fish',lv===5||cost>s.fish);
   label('点击换班。值班时好感自然增长，每颗心全厂金币永久 +1%。',x+5,y+305,12,ivory);
   label('固定值班可防止新工头自动接班。鼠标停留查看故事。',x+5,y+328,11,dim);
   modalButton('showMap',x+w-115,y+298,113,37,'返回地图','honey','map');
 }
 function info(){
   const [x,y,w]=windowFrame('生产记录','coin',450,379),s=game.s;
   modalButton('photo',x+119,y-39,104,28,'拍合影','honey','camera');
   modalButton('badges',x+w-188,y-39,143,28,'成就与外观 8','teal','stamp');
   const pairs=[
     ['当前车间',game.zone.name+'   ×'+game.zone.mul],['单珠基础收益',short(game.currentValue,2)+' 金币'],['每次出珠',game.baseCount+' 颗'],['出珠速度',game.speed.toFixed(1)+' 次 / 秒'],['金珠概率',Math.round(game.luck*1000)/10+'%'],['金珠价值','普通珠的 '+game.goldMultiplier+' 倍'],
     ['累计金币',short(s.earned,2)],['最高秒产',short(s.stats.best,2)],['弹珠入袋',short(s.stats.balls)+' 颗'],['触发狂热',short(s.stats.fevers)+' 次'],['收到礼物',s.stats.visitors+' 份'],['已生产',duration(s.stats.seconds)]
   ];
   for(let i=0;i<pairs.length;i++){
     const xx=x+Math.floor(i/6)*212,yy=y+(i%6)*30;
     inset(xx,yy,207,28);
     label(pairs[i][0],xx+6,yy+13,11,dim);
     label(pairs[i][1],xx+199,yy+13,12,i<6?gold:mint,'right',ink,true,125);
   }
   label('离线生产',x+6,y+198,12,aqua,'left',ink,true);
   label(s.prefs.offline?'约 '+short(game.passiveRate()*game.offlineRatio)+' 金币 / 秒，最多累计 '+game.offlineLimit/3600+' 小时。':'已关闭，可在设置里重新开启。',x+74,y+198,11,ivory);
   modalButton('industry',x+6,y+265,407,36,'分厂  '+FactoryIndustry.size(s.industry)+'/18    ·    每秒 +'+short(game.branchRate)+' 厂券    ·    超频    =','teal','factory',!!(ui.round||ui.rush||s.rail.trip||s.hatch.active||s.isles.flight||s.diner.active||FactoryTour.busy(s)));
   modalButton('jobs',x+6,y+222,125,36,'委托','honey','cup');
   modalButton('showMap',x+147,y+222,125,36,'地图','teal','map');
   modalButton('cats',x+288,y+222,125,36,'猫咪','purple','heart');
 }
 function help(){
   const s=game.s,page=ui.guidePage||0,nav=page===1;
   const [x,y,w]=windowFrame(nav?'工厂导航':'工头手册',nav?'map':'book',nav?772:700,nav?432:412);
   const pages=['开始玩','工厂导航','增收技巧','操作与存档'];
   for(let i=0;i<4;i++)modalButton('manual'+i,x+w-537+i*121,y-40,117,29,pages[i],page===i?'honey':'purple');
   if(page===0){
     const how=[
      ['burst','瞄准','移动鼠标或按 A / D 调整小车。按住左键或空格可以持续加速。'],
      ['split','分球','开局瞄准中门，1 颗加 4 颗就是 5 颗。过 ×3 门后变成 15 颗。'],
      ['coin','赚钱','弹珠落袋才能拿到金币。下方的数字越大，拿到的金币越多。'],
      ['speed','升级','先买弹珠价值，再买出珠速度。按 1～5 升级，长按升级也可以连买。'],
      ['bell','铃铛','追着三枚铃铛换门，接一场金珠雨！右门每 18 秒会高亮 6 秒。'],
      ['pin','锁门','右键锁门。Z / X / C 分别切换左中右，左键解锁。按 Y 换工头。'],
      ['train','目标','没想好下一步就按 N 去车站。每一封信都有一件小事和一份谢礼。'],
      ['map','出发','完成产值目标，点右边的猫咪换站。花掉金币不会扣除产值。']
     ];
     how.forEach(([iconName,head,txt],i)=>{
       const yy=y+i*35;
       if(!(i%2))panel(x,yy,w,34,'#281e36',3);
       icon(iconName,x+7,yy+4,25);label(head,x+42,yy+17,13,gold,'left',ink,true);
       label(txt,x+86,yy+17,12,ivory,'left',null,false,w-94);
     });
   }else if(page===1){
     const add=(a,b)=>a+b;
     const items={
      quest:['猫猫远征','crown','通关 '+s.quest.cleared+' 关'],
      cardRoom:['快递牌局','post',s.cards.run?'继续第 '+(s.cards.run.floor+1)+' 站':'通关 '+s.cards.wins+' 次'],
      supply:['补给专列','parcel',s.supply.trip?'运输途中':'已发 '+short(s.supply.sent.reduce(add,0))+' 车'],
      titan:['巨像讨伐','diamond',s.titan.run?'继续挑战':'击破 '+s.titan.cleared+' 关'],
      mill:['工业园','factory',s.mill.known?short(s.mill.cash)+' 园币':'造装备 · 印卡'],
      showMap:['车间地图','map','第 '+(s.cycle+1)+' 轮 · '+FactoryGame.shifts[s.line]],
      industry:['分厂经营','lumber',short(s.industry.capital)+' 厂券'],
      packing:['包装线','parcel',short(s.belts.boxes)+' 箱'],
      lab:['永久研究','lab',short(s.fish)+' 条鱼干'],
      skyMap:['星图','orbit',s.sky.stars+' 粒星砂'],
      mods:['车间改造','wrench',s.unlocked+' / 6 个零件'],
      plugs:['弹钉布置','pin',FactoryPlugs.sockets(s)+' 个位置'],
      recipe:['彩珠配方','recipe',FactoryRecipe.need.filter(n=>s.stats.balls>=n).length+' / 6 种彩珠'],
      talents:['机台专精','speed',FactoryTalents.pending(s.talents,s.industry.over)?'有新专精可选':'已选 '+s.talents.pick.concat(s.talents.master).filter(Boolean).length+' 项'],
      draft:['本轮强化','cards',s.draft.held?'可选 '+s.draft.held+' 次':'查看强化图鉴'],
      town:['河畔猫镇','town','繁荣 '+FactoryVillage.rank(s.village)+' / 18'],
      mine:['糖晶矿洞','mine','第 '+short(s.mine.depth)+' 层'],
      toys:['发条工坊','key',s.toys.best+' / 12 种玩具'],
      pond:['河畔钓鱼','angler',FactoryPond.kinds(s.pond)+' / 20 种鱼'],
      diner:['巨喵食堂','bowl',FactoryDiner.stars(s.diner)+' / 18 颗星'],
      rail:['猫爪站','train',s.rail.chapter+' / 12 封信'],
      isles:['空岛航线','island',FactoryIsles.medals(s.isles)+' / 36 颗星'],
      tour:['巡演','blossom',s.tour.trip?'继续巡演':s.tour.runs+' 场巡演'],
      rushMenu:['倍率飞车','run',s.rush.active?s.rush.active.tower?'继续糖果塔':'继续第 '+(s.rush.active.step+1)+' 排':s.rush.wins+' 场达标'],
      arcade:['街机厅','arcade',s.stats.rounds+' 场挑战'],
      cats:['工头图鉴','heart',(s.seen+s.nightSeen+s.seaSeen+3)+' / 18 位猫咪'],
      egg:['巨型扭蛋','egg',s.hatch.ranks.filter(Boolean).length+' / 18 个跟班'],
      jobs:['猫猫委托','cup','已交 '+s.missions.reduce(add,0)+' 项'],
      badges:['成就外观','stamp',s.badges.total+' / '+FactoryBadges.goals.length+' 枚章'],
      settings:['游戏设置','gear','显示 · 存档']
     };
     const active=ui.round||ui.rush||FactoryTour.busy(s)||s.isles.flight||s.hatch.active||s.rail.trip||s.diner.active;
     navRows.forEach(([group,...ids],row)=>{
       const yy=y+row*53,c=[gold,mint,aqua,'#ffc599',lavender,'#ffabc9'][row];
       panel(x,yy,48,49,'#282037',4);
       box(x+1,yy+5,2,39,c);
       label(group,x+25,yy+24,13,c,'center',ink,true);
       ids.forEach((id,col)=>{
         const i=row*5+col,key=navKeys[i],[title,pic,desc]=items[id],xx=x+53+139*col;
         const hot=zone(active?'noop':'jump:'+id,xx,yy,135,49,'',!active)&&!active;
         const mark=!active&&(ui.navFocus>=0?ui.navFocus===i:hot);
         inset(xx,yy,135,49,mark?'#57415d':['#403043','#202f3e','#252740','#38263e','#33243e','#2a213b'][row],mark?c:'#765773');
         if(mark)stroke(xx+1,yy+1,133,46,c);
         icon(pic,xx+5,yy+10-(mark?2:0),26);
         const wide=key.length>2?key.length===5?36:28:20;
         label(title,xx+34,yy+14,13,mark?gold:ivory,'left',ink,true,92-wide);
         label(desc,xx+34,yy+33,11.5,dim,'left',null,false,94);
         keycap(xx+129-wide,yy+7,key,wide,mark);

         if(id==='rail'&&FactoryRail.can(s)||id==='jobs'&&contracts.some((v,k)=>mission(s,k).can)||id==='badges'&&s.badges.seen<FactoryBadges.rank(s.badges.total)||id==='talents'&&FactoryTalents.pending(s.talents,s.industry.over)||id==='draft'&&s.draft.held)dotSignal(xx+3,yy+1);
       });
     });
     label(active?'本局结束或暂存后，可以从这里前往其他区域。':'点击进入，或用方向键选择后按回车。滚轮翻阅手册，Esc 返回。',x+4,y+341,12,active?gold:dim,'left',null,false,w-(ui.desktop?306:165));
     if(ui.desktop)modalButton('handbook',x+w-288,y+324,133,34,'图文说明 F1','teal','book');
     modalButton('close',x+w-144,y+324,143,34,'返回游戏  Esc','green');
     return;
   }else{
     const how=page===2?[
       ['burst','连发','连发多时优先乘法门。按 6 混合彩珠，选两种特性能触发额外效果。'],
       ['star','特殊弹簧','日班第一站的星星弹簧让单珠收益翻倍。每站的规则可在地图查看。'],
       ['key','发条技','按 S 使用当前技能。用木材合成玩具，放到中间四格会更快充满动力。'],
       ['wrench','配件','按 I 给任意普通弹钉装配件。试试分珠轮配镀金炉，一颗珠能触发多种效果。'],
       ['bowl','喂食','发亮的三格都算，先看下一站。按住加速，提前一到两秒换门。'],
       ['mine','矿洞','红矿会引爆周围矿石，青矿会分珠。每五层一位守护兽，击败后全厂增收。'],
       ['fish','鱼干','委托、车间、礼物和各项挑战都会给鱼干。先解锁自动采购就能轻松挂机。'],
       ['rebuild','扩建','每轮六站，达标后可以换线。按 O 用星砂点亮星图，或进入自动管理室。']
     ]:[
       ['speed','按键','A / D 或方向键移动。空格加速，S 释放技能，在矿洞中改为冲击钻。'],
       ['auto','快捷购买','1～5 对应右侧五项。切到研究页后会花鱼干，矿洞中则花糖晶。'],
       ['clock','导航','H 打开导航，方向键选区域，回车进入。Esc 返回。P 暂停，空格继续。'],
       ['sound','音乐','M 控制总声音。按逗号键打开设置，开启音乐后可在唱片机里选曲。'],
       ['expand','显示',ui.desktop?'F 或 F11 全屏。设置里可放大文字，卡顿时试试关闭精细画面和粒子动效。':'F 全屏。若浏览器未响应，试试 F11。关闭精细画面能减轻显示负担。'],
       ['heart','自动保存',ui.desktop?'约每 6 秒保存一次。Ctrl + S 立即保存。从设置返回标题可切换存档。':'约每 6 秒在当前浏览器保存一次。按 Ctrl + S 或点右下角立即保存。'],
       ['gift','离线收益','离开 45 秒后计算，最多 '+game.offlineLimit/3600+' 小时。离线不计手动加速和临时倍率。'],
       ['gear','换电脑',ui.desktop?'设置里导出存档，换电脑再导入。在标题画面还能查看历史备份。':'先在设置里导出存档，换到新电脑再导入。移动文件或清理浏览器前也建议备份。']
     ];
     how.forEach(([sym,head,txt],i)=>{
       const yy=y+35*i;
       if(!(i%2))panel(x,yy,w,34,'#271d38',3);
       icon(sym,x+5,yy+4,25);
       label(head,x+37,yy+17,12,gold,'left',ink,true);
       label(txt,x+100,yy+17,12,ivory,'left',null,false,w-111);
     });
   }
   const busy=ui.round||ui.rush||FactoryTour.busy(s)||s.isles.flight||s.hatch.active||s.rail.trip||s.diner.active;
   label(busy?'本局结束后可从导航前往其他区域。':'从「工厂导航」直接前往其他区域。',x+4,y+308,12,dim);
   if(ui.desktop)modalButton('handbook',x+w-405,y+290,139,37,'图文说明 F1','purple','book');
   if(!busy)modalButton('manual1',x+w-257,y+290,137,37,'工厂导航','teal','map');
   modalButton('close',x+w-97,y+290,96,37,'继续游戏','green');
 }
 function settings(){
   const [x,y,w]=windowFrame('游戏设置','gear',650,416),s=game.s;
   label((ui.desktop?'桌面版':'网页版')+(ui.version?'  v'+ui.version:''),x+134,y-26,12,dim);
   modalButton('jukebox',x+w-329,y-40,152,29,'唱片机与音量','teal','disc');
   modalButton('manager',x+w-171,y-40,124,29,'管理室','purple','auto',!!(ui.round||ui.rush));
   const opts=[
    ['sharpText','高清文字','大窗口下细化文字，保留像素画','expand'],
    ['sound','总声音','控制音效和背景音乐','sound'],
    ['largeText','放大文字','加大说明、数值和按钮文字','book'],
    ['music','背景音乐','打开后可在唱片机里切换曲目','disc'],
    ['graphics','精细画面','关闭可减少特效，收益不变','gem'],
    ['auto','自动采购',s.lab[4]?'可在管理室调整采购策略':'先在主厂的研究页解锁','auto'],
    ['motion','粒子动效','显示拖尾、金币和跳动的数字','star'],
    ['advance','自动换车间','产值达标时进入下一个车间','flag'],
    ['guide','瞄准辅助','显示出珠方向与操作提示','pin'],
    ['offline','离线收益','离开 45 秒后计算，最多 '+game.offlineLimit/3600+' 小时','clock']
   ];
   const unit=(w-12)/2;
   opts.forEach(([key,name,help,pic],i)=>{
     const a=x+(i%2)*(unit+12),b=y+Math.floor(i/2)*48;
     const off=key==='auto'&&!s.lab[4],v=s.prefs[key],id='pref:'+key;
     const over=zone(off?'noop':id,a,b,unit,45,'',!off)&&!off;
     inset(a,b,unit,45,over?'#4a3959':i%2?'#2c233a':'#24263e',over?gold:'#815b73');
     if(over)box(a+1,b+4,2,34,gold);
     icon(pic,a+8,b+9,25);
     label(name,a+41,b+13,13,over?gold:ivory,'left',ink,true);
     label(help,a+41,b+30,11.5,dim,'left',null,false,unit-107);
     const tx=a+unit-59,dy=plate(tx,b+7,51,31,off?'steel':v?'green':'purple',4,!off&&press(id));
     label(off?'未解锁':v?'已开':'已关',tx+25,b+21+dy,off?11:12,v&&!off?ink:ivory,'center',v&&!off?null:ink,true,44);
   });
   box(x+3,y+245,w-6,1,'#79546a');
   const backup=ui.storageFailed?'自动存档失败，请先导出进度。':ui.feedback?.text||(ui.desktop?'存档 '+ui.slot+'   ·   进度自动保存在本机，回标题可切换存档。':'进度自动保存在当前浏览器，换电脑前请先导出。');
   label(backup,x+3,y+264,12,ui.storageFailed?red:ui.feedback?mint:dim,'left',null,false,w-175);
   if(ui.desktop)label('Ctrl + S  立即保存',x+w-4,y+264,12,lavender,'right');
   modalButton('save',x,y+282,122,36,'立即保存','green','heart');
   modalButton('export',x+128,y+282,102,36,'导出存档','teal');
   modalButton('import',x+236,y+282,102,36,'导入存档','purple');
   if(ui.desktop)modalButton('title',x+344,y+282,145,36,'保存并回标题','honey','factory');
   modalButton('reset',x+w-99,y+282,99,36,'重置进度','rose');
   label('Esc  返回游戏',x+3,y+334,11.5,dim);
   label('画面卡顿时，可先关闭精细画面和粒子动效。',x+w-4,y+334,11.5,dim,'right');
 }
 function expansion(){
   const s=game.s,v=s.draft,D=FactoryDraft,repeat=s.cycle>=70;
   const route=ui.newRoute??(s.line+1)%3,rank=D.next(v,route),finished=v.medals[route]>=D.grades;
   const premium=!!ui.goldRoute&&!finished;
   const [x,y,w]=windowFrame(repeat?'重游工厂':'扩建工厂','rebuild',722,424);
   label('金标 '+D.total(v)+' / 36    全厂金币 ×'+Number(D.boost(v).toFixed(2))+'    传承 '+D.slots(v)+' 张',x+w-49,y-26,12,gold,'right',ink,true,416);
   label(repeat?'已达最高扩建倍率。重游可继续挑战金标，保留扩建倍率。':'第 '+(s.cycle+2)+' 轮    扩建倍率 ×'+short(game.factor*2)+'    鱼干 +20    星砂 +'+FactorySky.bonusStars(s.sky),x+4,y+11,13,ivory,'left',ink,true,476);
   label('← → 选班线    Tab 换难度',x+w-4,y+11,11.5,dim,'right',null,false,192);
   for(let n=0;n<3;n++){
     const xx=x+n*233,yy=y+29,on=route===n,hh=96;
     const high=zone('route'+n,xx,yy,226,hh);
     edge(xx,yy,226,hh,on||high,5);
     slice(['stops','nightstops','seastops'][n],3,4,243,61,xx+4,yy+4,218,59);
     for(let i=0;i<6;i++)cat(i+6*n,Math.floor(t+i)%2,true,xx+5+36*i,yy+22,36);
     panel(xx+4,yy+60,218,29,on?'#205855':'#422e46',2);
     label(['日班 · 晚霞小镇','夜班 · 月光新城','海班 · 群岛航线'][n],xx+10,yy+74,12,on?mint:ivory,'left',ink,true,115);
     icon('cup',xx+152,yy+64,19);
     label(v.medals[n]+' / 12',xx+214,yy+74,12,gold,'right',ink,true,43);
     if(on){stroke(xx+2,yy+2,222,91,gold);panel(xx+6,yy+6,54,18,ink,3);label('已选择',xx+33,yy+15,11,gold,'center',ink,true)}
   }
   modalButton('normalRoute',x,y+132,142,34,'普通班',premium?'purple':'green','factory');
   modalButton('goldRoute',x,y+171,142,34,finished?'金标全满':'金标 '+rank+' 阶',premium?'honey':'purple','cup',finished);
   inset(x+150,y+132,w-150,73,premium?'#493039':'#26243b',premium?'#d89645':'#725570');
   if(premium){
     const spec=D.routes[route];
     icon(spec[1],x+160,y+139,30);
     label(spec[0]+'   产值目标 ×'+short(D.target(rank))+'   每站集满 '+D.goal(0,rank)+'～'+D.goal(5,rank)+' 点',x+196,y+151,13,gold,'left',ink,true,w-210);
     label('过门 +1，'+spec[2]+' +5 且金币翻倍。'+(rank>=4?D.rhythm[route]+' 再 +'+D.extraPoints(rank)+' 点，本组金币 ×4。':'在线积累，地图可退回普通班。'),x+162,y+175,12,ivory,'left',null,false,w-175);
     label('六站达标  星砂 +'+D.stars(rank)+'   ·   全厂金币 +10%   ·   '+spec[3],x+162,y+193,12,mint,'left',null,true,w-176);
   }else{
     label('完成六站产值目标，支持自动换站与离线生产。',x+164,y+149,13,ivory,'left',ink,true,w-176);
     label(FactoryGame.lines[route].map(a=>a.name).join(' → '),x+164,y+172,12,aqua,'left',null,false,w-178);
     label(finished?'这条班线已集齐全部金标。':'想多带强化牌，可以选择左侧金标班。',x+164,y+192,12,dim,'left',null,false,w-178);
   }
   const heirs=D.inheritance(v);
   label(D.progress(v),x+4,y+224,12,gold,'left',ink,true,330);
   label('每枚金标 +10% 金币，三班同阶另加 25% / 阶',x+w-4,y+224,12,dim,'right',null,false,347);
   inset(x,y+239,w,36);
   label('传承强化',x+12,y+257,13,aqua,'left',ink,true);
   if(!heirs.length)label(v.held?'还有 '+v.held+' 次三选一，建议先选牌。':'本轮还没有可传承的牌。',x+102,y+257,12,dim);
   heirs.forEach((id,j)=>{
     const xx=x+100+150*j;
     icon(D.powers[id][1],xx,y+244,24);
     label(D.powers[id][0],xx+30,y+257,13,D.inks[D.suit(id)],'left',ink,true,108);
   });
   if(v.held)modalButton('draft',x+w-121,y+242,116,29,'待选 +'+v.held,'honey','cards');
   label('重置本轮金币、普通升级与车间产值。未选的强化将失效。保留分厂、研究、装备和永久进度。',x+4,y+292,12,ivory,'left',null,false,w-8);
   modalButton('draftLineup',x,y+311,202,40,'选择传承牌   [','teal','cards',!v.stack.length);
   modalButton('back',x+210,y+311,171,40,'稍后再说','purple');
   modalButton('restart',x+389,y+311,w-389,40,(repeat?'重游':'扩建并进入')+(premium?D.routes[route][0]+' '+rank+' 阶':FactoryGame.shifts[route]+' · 普通班'),'honey','rebuild');
 }
 function confirmDialog(type){
   const s=game.s,away=ui.away;
   let title='继续生产',img='power',head='',lines=[],action='close',yes='继续',theme='green',only=false;
   if(type==='away'){
     title='欢迎回来';img='coin';head='离线收入   +'+coins(away.n)+' 金币';
     lines=['工头们帮你照看了 '+duration(away.seconds)+'。','收入已经计入金币和车间进度。'];
     if(away.branch)lines[1]='分厂  +'+short(away.branch)+' 厂券'+(away.levels?'   店长代升 '+away.levels+' 级':'');
     if(away.patrol)lines.push(away.patrol);
     if(away.mill)lines.push('工业园产出 '+short(away.mill.made)+' 件，+'+short(away.mill.cash)+' 园币，交货 '+short(away.mill.orders)+' 单');
     if(away.freight)lines.push('补给站送达 '+away.freight.count+' 趟，+'+short(away.freight.ticket)+' 车票，F3 查回执');
     if(away.wood||away.fish)lines.push('猫镇收成  木材 +'+short(away.wood)+'   鱼干 +'+short(away.fish));
     yes='继续生产';only=true;
   }else if(type==='dropGold'){
     title='本轮转为普通班';img='cup';head='退出本次金标挑战？';
     lines=['已获得的金币、强化和车间进度全部保留。','本轮无法获得新金标，已取得的金标不受影响。','下一次扩建或重游时可以重新挑战。'];
     yes='转为普通班';action='keepNormal';theme='honey';
   }else if(type==='reset'){
     title='重置全部进度';img='lock';head='确认从头开始吗？';
     lines=['当前档的工厂、远征和收藏都会清空。',ui.desktop?'另两个存档不受影响。':'开始前可以先在设置里导出存档。'];
     yes='确认清空';action='erase';theme='rose';
   }else if(type==='importConfirm'){
     title='导入本地存档';img='map';head='确认替换当前进度吗？';
     const d=ui.incoming;
     lines=['第 '+(d.cycle+1)+' 轮  ·  '+FactoryGame.lineFor(d)[d.stage].name+'  ·  '+short(d.money)+' 金币','当前的进度将被此存档替换。'];
     yes='确认导入';action='load';
   }else if(type==='paused'){
     title='暂停生产';img='clock';head='让猫猫歇一会儿';
     lines=['工厂计时与狂热倒计时已暂停。','按 P 或空格，或点击下方按钮继续。'];
     only=true;yes='继续生产';
   }
   const extra=Math.max(0,lines.length-4)*20;
   const [x,y,w]=windowFrame(title,img,407,242+extra);
   cat(s.cat,Math.floor(t*1.2)%2,true,x+5,y+21,69);
   label(head,x+82,y+26,15,gold,'left',ink,true,w-85);
   for(let i=0;i<lines.length;i++)label(lines[i],x+82,y+56+i*20,12,ivory,'left',null,false,w-88);
   if(!only)modalButton('back',x+47,y+126+extra,128,36,'先等等','purple');
   modalButton(action,x+(only?(w-142)/2:195),y+126+extra,142,36,yes,theme);
 }
 function overlay(){
   areas.length=0;zone('outside',0,0,800,450,'',false);
   ui.insideModal=true;
   box(0,0,800,450,'#120e29a8');
   switch(ui.modal){
    case 'arcade':arcade.home(t);break;
    case 'egg':hatch.menu(t);break;
    case 'eggResult':hatch.result(t);break;
    case 'jukebox':jukebox.radio(t);break;
    case 'isles':isles.travel(t);break;
    case 'photo':festival.photo(t);break;
    case 'lastRide':festival.ride(t);break;
    case 'dayRules':day.rules(t);break;
    case 'talents':talents.tree(t);break;
    case 'draft':draft.pack(t);break;
    case 'draftShelf':case 'draftLineup':draft.shelf(t,ui.modal==='draftLineup');break;
    case 'industry':case 'branchPerks':case 'branchHelp':case 'overclock':industry.show(t);break;
    case 'supply':supply.paint(t);break;
    case 'titan':titan.overlay(t);break;
    case 'cardSeason':case 'mail':case 'cardRoom':case 'hand':case 'inkShop':case 'library':case 'relicBook':case 'deck':case 'relicCase':case 'cardHelp':case 'thin':case 'scrapRun':
      cards.show(t);break;
    case 'packing':belts.plan(t);break;
    case 'warehouses':belts.list(t);break;
    case 'assembly':belts.upgrades(t);break;
    case 'tour':tour.menu(t);break;
    case 'tourPrizes':tour.prizes(t);break;
    case 'tourResult':tour.result(t);break;
    case 'tourDiscard':tour.discard();break;
    case 'fishBook':pond.book(t);break;
    case 'badges':badges.book(t);break;
    case 'wardrobe':badges.wardrobe(t);break;
    case 'skyPrizes':isles.prizes(t);break;
    case 'isleResult':isles.result(t);break;
    case 'recipe':recipe.desk(t);break;
    case 'colorBook':recipe.album(t);break;
    case 'rushMenu':rush.menu(t);break;
    case 'candyShop':rush.candyShop();break;
    case 'rushAbandon':rush.abandon();break;
    case 'rushResult':rush.result(t);break;
    case 'rail':case 'trains':train.station(t);break;
    case 'arrival':train.finish(t);break;
    case 'skyMap':sky.windowSky(t);break;
    case 'manager':sky.manager(t);break;
    case 'plugs':plugs.board(t);break;
    case 'fossils':shaft.fossils(t);break;
    case 'toyBook':toys.book(t);break;
    case 'meal':case 'diner':diner.menu(t);break;
    case 'workers':village.crew(t);break;
    case 'harbor':village.harbor(t);break;
    case 'skins':arcade.collection(t);break;
    case 'intro':arcade.intro(ui.choice,t);break;
    case 'result':arcade.result(t);break;
    case 'stopRound':arcade.quit();break;
    case 'prestige':expansion();break;
    case 'jobs':jobs();break;
    case 'map':mapPanel();break;
    case 'mods':workshop();break;
    case 'stats':info();break;
    case 'settings':settings();break;
    case 'help':help();break;
    case 'cats':cats();break;
    default:confirmDialog(ui.modal);
   }
   ui.insideModal=false;
 }
 function tooltip(){
   if(!focus||t-hintSince<.55||ui.down||!focus.hint||ui.modal)return;
   let text=focus.hint;
   const item=focus.id.startsWith('buy');
   const size=12;
   const tw=p.raster(text,size,ivory,false).width+16,w=Math.min(tw,406);
   const x=item?Math.floor(516-w):Math.round(clamp(ui.mx-w/2,8,792-w));
   const y=item?focus.y+9:Math.floor(ui.my>370?ui.my-35:Math.max(58,ui.my+15));
   panel(x,y+2,w,25,ink,3);
   panel(x,y,w,25,'#b87960',3);panel(x+1,y+1,w-2,23,'#2b2037',2);
   label(text,x+w/2,y+12,size,ivory,'center',null,false,w-12);
 }
 function notice(){
   const a=ui.banner;if(!a)return;
   const w=Math.min(458,Math.max(110,p.raster(a.text,12,gold,true).width+40));
   if(!ui.modal&&!ui.mine&&!ui.toys&&!ui.town&&!ui.quest&&w<=244){
     const x=456,y=431,span=221;
     panel(x,y,span,18,'#552d47',3);
     box(x+5,y+17,(span-10)*Math.max(0,1-a.time/a.duration),1,'#ffd381');
     icon(a.icon||'star',x+1,y-1,19);
     label(a.text,x+21,y+9,11.5,a.color||gold,'left',ink,true,span-25);
     return;
   }
   const y=(ui.modal?417:14)-Math.round(4*Math.max(0,.12-a.time)*8);
   const x=(ui.modal?400:294)-w/2;
   const q=Math.min(1,Math.max(0,(a.duration-a.time)*4));
   alpha(q,()=>{
     panel(x,y,w,27,ink,4);panel(x+1,y+1,w-2,24,'#a6624c',3);panel(x+2,y+2,w-4,22,'#33223a',3);
     icon(a.icon||'star',x+4,y+2,21);label(a.text,x+28,y+13,12,a.color||gold,'left',ink,true,w-32);
   });
 }
 // These screens own almost the entire window. A single city layer gives
 // the margins some scenery without drawing hidden pegs or shop buttons.
 const covers=new Set(['help','cardRoom','library','deck','thin','mail','relicBook','relicCase','cardSeason','supply','industry','branchPerks','overclock','titan','jukebox','badges','wardrobe','packing','assembly','warehouses','draft','draftShelf','draftLineup','skyMap','plugs','talents','map','isles','tour','rushMenu','recipe','colorBook','arcade','manager']);
 function paint(time){
   const target=scene(time),note=ui.feedback;
   if(note&&ui.modal!=='settings'){
     const color=note.error?'#ffd493':mint;
     const w=clamp(p.raster(note.text,12,color,true).width+42,146,498);
     const x=400-w/2,y=ui.modal==='help'?336:9;
     alpha(Math.min(1,note.left*5),()=>{
       panel(x,y,w,28,ink,4);panel(x+1,y+1,w-2,25,note.error?'#ab6b4a':'#469681',3);
       panel(x+2,y+2,w-4,23,'#251f38',3);
       icon(note.blocked?'clock':note.error?'lock':'heart',x+6,y+3,20);
       label(note.text,x+30,y+13,12,color,'left',ink,true,w-37);
     });
   }
   return target;
 }
 function scene(time){
   p.beginFrame();t=time;areas.length=0;p.setTheme(game.s.badges.style);
   if(ui.modal==='mill'||ui.millPaused){
     p.setTheme(0);ui.insideModal=!ui.millPaused;
     mill.paint(time);ui.insideModal=false;
     if(ui.millPaused)overlay();
     focus=hit(ui.mx,ui.my);
     return focus;
   }
   if(ui.quest&&ui.modal!=='supply'){
     p.setTheme(0);
     quest.paint(t);
     if(ui.modal)overlay();
     focus=hit(ui.mx,ui.my);
     if((focus?.id||'')!==lastHint){lastHint=focus?.id||'';hintSince=t}
     if(ui.banner)notice();
     return focus;
   }
   if(ui.modal==='lastRide'){
     ui.insideModal=true;festival.ride(t);ui.insideModal=false;focus=hit(ui.mx,ui.my);return focus;
   }
   art(['town','nightcity','seacity'][game.s.line],0,0);
   if(covers.has(ui.modal)||ui.modal==='prestige'){
     overlay();focus=hit(ui.mx,ui.my);
     if(ui.banner)notice();
     return focus;
   }
   if(ui.titan){
     titan.top(t);machine();titan.field(t);
     if(ui.modal)overlay();
     focus=hit(ui.mx,ui.my);
     if((focus?.id||'')!==lastHint){lastHint=focus?.id||'';hintSince=t}
     tooltip();return focus;
   }
   top();
   if(ui.rush&&game.s.rush.active)rush.road(t);
   else if(ui.round&&!ui.round.over){
     progress();arcade.field(ui.round,t);
   }else if(ui.mine){shaft.mine(t);hatch.follow(t,true)}
   else if(ui.toys)toys.workshop(t);
   else if(ui.pond)pond.pond(t);
   else if(ui.town)village.town(t);
   else if(FactoryCards.playing(game.s)){machine();cards.field(t)}
   else{machine();progress();shop();footer()}
   if(ui.modal)overlay();
   focus=hit(ui.mx,ui.my);
   if((focus?.id||'')!==lastHint){lastHint=focus?.id||'';hintSince=t}
   tooltip();if(ui.modal||!ui.rush&&!ui.pond&&!FactoryCards.playing(game.s)&&!FactoryTour.busy(game.s)&&(!ui.round||ui.round.over))notice();
   return focus;
 }
 return {mill,titan,supply,cards,quest,paint,effect,tickFx,hit,areas,particles,floats,snapshot:festival.snapshot};
}
return {create,navIds,navTarget,canOverclock};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryView;
