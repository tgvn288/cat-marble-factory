/* Deterministic economy experiments and regression cases in the actual engine. */
const A=require('../src/engine'),fs=require('node:fs'),assert=require('node:assert/strict');
const {Game,defaults,quote,step,short}=A;
function run({seed=113,style='hybrid',limit=1200,cycles=1,graphic=true,log=false}={}){
 let times=[],t=0,first=0,peak=0,stats=[],stageStart=0;
 let g=new Game({...defaults(),seed},(key,d)=>{
  if(key==='clear'){
    times.push(Math.floor(t));
    stats.push({t:Math.round(t),in:Math.round(t-stageStart),stop:d.zone,wheel:g.s.cycle,coins:short(g.s.money),rate:short(g.dps),
      ups:g.s.levels.join('/'),research:g.s.lab.join('/'),bell:g.s.stats.showers,heat:g.s.stats.fevers,gold:short(g.s.stats.gold),fish:g.s.fish});
    stageStart=t;
  }
 });
 let s=g.s;g.prefill();s.prefs.graphics=graphic;g.refresh();
 const expert=style==='expert',hybrid=style==='hybrid',auto=style==='auto';
 let delay=0,was=-1,next=.1;
 for(let i=0;i<120*limit;i++){
    t=i/120;
    if(i%12===0){
      assert(Number.isFinite(s.money)&&s.money>=0);
      assert(Number.isFinite(s.earned)&&s.earned>=s.money);
      assert(g.balls.length<870);
      peak=Math.max(g.balls.length,peak);
      if(s.cleared===6){
       if(s.cycle>=cycles-1)break;
       assert(g.restart());s=g.s;continue;
      }
      if(g.done&&t-stageStart>=.65)g.travel(s.stage+1);
      if(g.drop&&(expert||hybrid)&&g.drop.t>.8)g.catchDrop();
      if(expert||hybrid){
        if(s.bellGate!==was){was=s.bellGate;delay=expert?.25:.85}
        delay-=.1;
        if(s.bellGate!==-1&&delay<=0)g.lockGate(s.bellGate);
        if(s.bellGate===-1){
          if(expert){
             let n=g.firstCount;
             const score=(a,j)=>((a.mult?n*a.num:n+a.num))*(j===1?1.24:1);
             const ids=[0,1,2].sort((a,b)=>score(g.gates[b],b)-score(g.gates[a],a));
             g.lockGate(ids[0]);
          }else g.lockGate(1);
        }
      }
      g.boost=expert||(hybrid&&t%17<6);
      if(t>=next){
        const shop=[0,1,2,3,4].filter(k=>quote(s,k).can).sort((a,b)=>quote(s,a).cost-quote(s,b).cost);
        if(shop.length){g.buy(shop[0]);if(!first)first=t}
        g.redeemAll();
        if(!s.lab[4])g.buy(4,1,true);
        else if(style!=='rookie')for(let k of [0,1,2,3])g.buy(k,1,true);
        next=t+(expert?.5:hybrid?2.7:auto?7:6);
      }
    }
    g.advance(step);
 }
 console.log(style,seed,'1st',first.toFixed(1),'times',times.join(' / '),'peak',peak,'income',short(g.dps),'final',t.toFixed(1));
 if(log)console.table(stats);
 return {times,stats,first,peak,s};
}
module.exports=run;
if(require.main===module){
 const full=process.argv.includes('--multi'),repeat=process.argv.includes('--repeat');
 const styles=process.env.STYLES?.split(',')||['expert','hybrid','auto'];
 const n=repeat?4:1;
 for(let seed of full?[1701,127,45791,1115,88446]:[1701]){
   for(let style of styles)run({seed,style,cycles:n,graphic:!process.argv.includes('--cheap'),log:process.argv.includes('--detail'),limit:+process.env.TIME_TEST||1500});
 }
}
