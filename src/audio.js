// Original chiptune. Generate short tones at the audio clock, with separate
// master and music buses. No samples, streams or external dependencies.
const FactoryAudio=(()=>{
'use strict';
const Songs=typeof FactorySongs!=='undefined'?FactorySongs:require('./songs');
function create(state,ui={}){
 let ctx=null,master,music,fx,noise,unavailable=false,next=0,beat=0,running=false,muted=false;
 let current=-1,times=Object.create(null);
 const gain=(node,v)=>{
   if(!ctx||!node)return;
   node.gain.cancelScheduledValues(ctx.currentTime);
   node.gain.setTargetAtTime(v,ctx.currentTime,.022);
 };
 function setup(){
   if(ctx||unavailable)return;
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC){unavailable=true;return}
   try{
     ctx=new AC();
     master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();
     master.gain.value=0;music.gain.value=0;fx.gain.value=.52;
     const soft=ctx.createDynamicsCompressor();
     soft.threshold.value=-20;soft.knee.value=14;soft.ratio.value=5;soft.attack.value=.006;soft.release.value=.24;
     fx.connect(master);music.connect(master);master.connect(soft);soft.connect(ctx.destination);
     noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.35),ctx.sampleRate);
     let buff=noise.getChannelData(0);
     for(let i=0;i<buff.length;i++)buff[i]=Math.random()*2-1;
   }catch(err){unavailable=true;ctx=null}
 }
 function touch(){
   if(!state().prefs.sound)return;
   setup();
   if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
   update();
 }
 function update(){
   if(!ctx)return;
   const {sound,music:bg}=state().prefs;
   const v=state().radio;
   gain(master,sound&&!muted?.47:0);gain(music,bg&&running?.84*(v.music/10)**1.18:0);
   gain(fx,.78*(v.fx/10)**1.2);
 }
 function setPlaying(b,hide=false){
   if(b===running&&hide===muted)return;
   running=b;muted=hide;next=0;update();
 }
 function note(n){return 440*2**((n-69)/12)}
 function osc(time,hz,len,type,amp,bus=fx,end=0,attack=.006){
   if(!ctx||!hz||!bus)return;
   const o=ctx.createOscillator(),env=ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(hz,time);
   if(end)o.frequency.exponentialRampToValueAtTime(Math.max(20,end),time+len);
   env.gain.setValueAtTime(.0001,time);
   env.gain.exponentialRampToValueAtTime(amp,time+attack);
   env.gain.exponentialRampToValueAtTime(.0001,time+len);
   o.connect(env);env.connect(bus);o.start(time);o.stop(time+len+.024);
 }
 function hiss(time,len,amp,f=5300,bus=fx){
   const src=ctx.createBufferSource(),env=ctx.createGain(),filter=ctx.createBiquadFilter();
   filter.type='highpass';filter.frequency.value=f;src.buffer=noise;
   env.gain.setValueAtTime(amp,time);env.gain.exponentialRampToValueAtTime(.0001,time+len);
   src.connect(filter);filter.connect(env);env.connect(bus);src.start(time);src.stop(time+len);
 }
 function notes(ns,vol=.12,type='square',gap=.065){
   ns.forEach((n,i)=>osc(ctx.currentTime+.01+i*gap,note(n),.16,type,vol));
 }
 function meow(){
   const t=ctx.currentTime+.05;
   for(const [mul,v] of [[1,.118],[2,.036],[3,.008]]){
     osc(t,560*mul,.144,'triangle',v,fx,980*mul,.023);
     osc(t+.11,932*mul,.28,'triangle',v,fx,495*mul,.022);
   }
 }
 function cue(k,d={}){
   if(!ctx||!state().prefs.sound||!state().radio.fx||muted||ctx.state!=='running')return;
   if(state().radio.soft&&['land','pin','fire','gate','plug','chip','dig','bite'].includes(k))return;
   const t=ctx.currentTime+.002;
   const ok=(a,ms)=>{if((times[a]||-1)>t)return false;times[a]=t+ms;return true};
   switch(k){
     case 'titan':{
       if(d.type==='hit'){
         if(!state().radio.soft&&ok('titanhit',d.crit?.07:.15)){
           osc(t,d.crit?1050:d.weak?685:260,.085,'triangle',d.crit?.128:.086,fx,d.crit?226:140);
           if(d.weak||d.crit)hiss(t,.04,.042,2700);
         }
       }else if(d.type==='break'){hiss(t,.21,.108,3150);osc(t,270,.32,'triangle',.19,fx,62);notes([72,79,84],.074,'square',.038)}
       else if(d.type==='rage'){osc(t,80,.38,'triangle',.18,fx,219);hiss(t,.2,.058,1600)}
       else if(d.type==='move'){notes([56,52,49],.05,'square',.05);osc(t,130,.17,'triangle',.12,fx,40)}
       else if(d.type==='start')notes([50,57,62,65],.101,'triangle',.05);
       else if(d.type==='loss')notes([67,63,60],.098,'triangle',.09);
       else if(d.type==='pick'||d.type==='win'){notes(d.type==='pick'?[72,74,79,84]:[60,67,72,76,79,84,91,96],.087,'square');if(d.type==='win')meow()}
       else if(d.type==='upgrade'||d.type==='card')notes([72,79,88],.098,'sine',.05);
       break;
     }
     case 'quest':{
       const event=d.type;
       if(event==='hit'||event==='crit'||event==='foe'){
         if(!state().radio.soft&&ok('scrap',.115)){
           const n=event==='foe'?310:event==='crit'?792:513;
           osc(t,n,.096,'triangle',event==='crit'?.12:.088,fx,n*.27);
           if(event==='crit'||d.dead)hiss(t,.045,.07,1400);
         }
       }else if(event==='heal'||event==='guard'){if(ok('heal',.36))notes([76,83],.076,'sine',.045)}
       else if(event==='skill'&&ok('skill',.18)){notes(d.i<0?[57,64,69,73,76,81]:[64,67,74],.096,'triangle',.042)}
       else if(event==='boss'){notes([50,57,53,60,65],.132,'triangle',.12)}
       else if(event==='victory')notes([60,64,67,72,76,79,84],.134,'triangle',.095);
       else if(event==='defeat')notes([67,65,60,57],.116,'sine',.13);
       else if(event==='alert')osc(t,217,.1,'sine',.08,fx,162);
       else if(event==='loot'&&ok('loot',.32))notes([76,84,86],.086,'sine',.05);
       else if(['upgrade','equip','gem'].includes(event)&&ok('gear',.09))notes([69,73,81],.09,'triangle',.054);
       else if(['level','reward','card'].includes(event)&&ok('choice',.33))notes([72,76,79,84],.122,'triangle',.048);
       break;
     }
     case 'arcade':
       if(d.name==='hit')notes([67+(d.v%7),74+(d.v%7)],.115,'triangle',.041);
       if(d.name==='miss')osc(t,199,.125,'triangle',.16,fx,82);
       if(d.name==='flip')osc(t,585,.09,'triangle',.124,fx,680);
       if(d.name==='pulse')osc(t,note([48,52,55,60][d.v]),.21,'triangle',.21);
       if(d.name==='medal')notes([72,76,79,84],.105,'square',.05);
       break;
     case 'plug':if(ok('plug',.24))osc(t,note(71+d.k*2),.119,'triangle',.1);break;
     case 'dayStep':if(ok('dayStep',.16))osc(t,note(66+2*d.n),.17,'triangle',.12);break;
     case 'dayBonus':notes([69,73,76,81],.12,'triangle',.054);break;
     case 'candyStep':notes([67+d.i%7,74+d.i%7],.14,'triangle',.046);hiss(t,.12,.08,3100);break;
     case 'firework':if(ok('firework',.09)){hiss(t,.22,.056,1200);notes(d.hit?[72,76,84]:[67,74],.115,'sine',.046)}break;
     case 'cast':hiss(t+.08,.095,.12,2200);osc(t+.19,770,.1,'sine',.139,fx,380);break;
     case 'hook':osc(t,470,.093,'sine',.18,fx,838);osc(t+.13,690,.15,'sine',.154,fx,1168);break;
     case 'splash':hiss(t,.19,.12,1800);osc(t,469,.138,'sine',.153,fx,140);break;
     case 'reeled':notes(d.first?[64,69,76,83,88]:[72,76,81],.135,'triangle',.054);break;
     case 'express':notes([76,71,76,83],.134,'sine',.136);break;
     case 'cardCast':notes([60+d.i*2,67+d.i*2,d.n>=100?84:76],.125,'triangle',.043);break;
     case 'tourHit':notes([67+2*(d.n%5),d.rare?88:74+2*(d.n%5)],.10,'triangle',.053);break;
     case 'tourAct':notes([64,71,76,80],.12,'triangle',.051);break;
     case 'tourMiss':osc(t,282,.11,'sine',.07,fx,169);break;
     case 'loadCar':notes([69+d.id*2,76+d.id*2],.109,'triangle',.047);break;
     case 'dig':if(ok('dig',.15))osc(t,540,.08,'triangle',.073,fx,123);break;
     case 'chip':
       if(ok('chip',.095))osc(t,note(64+2*d.id),.17,'sine',.14,fx,598);break;
     case 'blast':if(ok('blast',.23)){hiss(t,.18,.096,1300);osc(t,180,.25,'sine',.22,fx,60)}break;
     case 'floor':notes([69,76,79,83,88],.129,'triangle',.053);break;
     case 'merge':notes([57+d.level,64+d.level,69+d.level],.15,'triangle',.052);break;
     case 'bite':if(ok('bite',.36))osc(t,d.bonus>1?860:630,.09,'sine',.16,fx,220);break;
     case 'powerOn':notes([67,71,74,79,83,86],.123,'triangle',.037);break;
     case 'fire':if(ok('fire',.22))osc(t,288,.066,'triangle',.065,fx,110);break;
     case 'pin':if(d.special&&ok('pin',.24))osc(t,note([76,81,83,86][Math.floor(d.x/125)%4]),.138,'sine',.066,fx,535);break;
     case 'gate':if(ok('gate',.26)){osc(t,d.upper?372:436,.08,'triangle',.092,fx,d.upper?640:825)}break;
     case 'land':
       if(ok('coin',.112)){
         const h=[60,62,64,67,72,69,67,64,62][d.i];
         osc(t,note(h),.16,'triangle',d.big?.145:.103);
         osc(t,note(h+12),.071,'sine',.049);
       }
       if(d.gold&&ok('gold',.7))notes([83,88],.042,'sine');
       break;
     case 'click':osc(t,485,.082,'square',.058,fx,760);break;
     case 'no':osc(t,218,.135,'triangle',.17,fx,132);break;
     case 'upgrade':
       if(!d.auto&&ok('buy',.08))notes(d.lab?[72,79,81,88]:[67,72,76],.089,'square',.046);
       break;
     case 'heat':notes([60,64,67,72,76,79,84],.14,'triangle',.055);break;
     case 'reward':case 'catch':notes([79,81,84,91],.086,'triangle');break;
     case 'delivery':notes([81,88,81],.091,'sine',.089);break;
     case 'bell':notes([86,90],.098,'sine',.09);break;
     case 'chime':notes([67+d.count*3,79+d.count*3],.125,'sine',.045);break;
     case 'rain':notes([84,81,83,79,76,79,74,72,76,84],.094,'triangle',.068);break;
     case 'clear':case 'prestige':notes([60,64,67,72,76,79,74,84],.108,'square',.094);meow();break;
     case 'travel':case 'cat':meow();break;
     case 'switch':notes(d.on?[67,74]:[74,67],.11,'triangle');break;
   }
 }
 const library={
   play:(t,n,d,kind,vol)=>osc(t,note(n),d,kind,vol,music,0,.012),
   drum:(t,vol)=>osc(t,141,.14,'sine',vol,music,42),
   hiss:(t,len,vol,hz)=>hiss(t,len,vol,hz,music)
 };
 function schedule(){
   const s=state();
   if(!ctx||!s.prefs.sound||!s.prefs.music||!s.radio.music||!running||muted||ctx.state!=='running')return;
   const now=ctx.currentTime,id=Songs.scene(s,ui);
   if(current!==id){current=id;beat=0;next=now+.09}
   if(next<now-.12||!next)next=now+.042;
   const fast=s.radio.tune===-1&&s.fever>0&&id<=2;
   while(next<now+.155)next+=Songs.render(id,beat++,next,fast,library);
 }
 function destroy(){
   running=false;muted=true;
   if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
   ctx=master=music=fx=noise=null;
 }
 return {update,touch,cue,schedule,setPlaying,destroy,get supported(){return !unavailable}};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryAudio;
