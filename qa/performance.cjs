// A fixed workload for comparing the display and offline simulation on this machine.
// Foreign saves and GPU timings are deliberately not used here.
'use strict';
const {FactoryGame:F,FactoryMill:M,FactoryMillOrders:O,FactoryPixels:P,FactoryView:V}=require('../tools/game-source.cjs').modules();

const perf=require('node:perf_hooks').performance;
const makeGame=()=>{
 const g=new F.Game({...F.defaults(),seed:135897});
 M.enter(g.s);const v=g.s.mill;v.lv.fill(30);v.research.fill(3);v.orders.auto.fill(true);v.auto=true;
 M.arrange(g,3);g.refresh();g.prefill();return g;
};
const round=x=>Math.round(x*100)/100;
const measure=(work,n=1)=>{const t=perf.now();work();return round((perf.now()-t)/n)};
(async()=>{
 const g=makeGame(),dt=9*3600;
 const ms=measure(()=>M.tick(g,dt,true));
 const v=g.s.mill;
 const report={offline:{ms,seconds:dt,orders:O.total(v.orders),made:v.made.reduce((a,b)=>a+b),cash:round(v.cash),stock:v.stock}};
 if(!process.argv.includes('--logic')){
   const {createCanvas,resources}=require('./native.cjs');
   const {images,icons}=await resources();
   const canvas=createCanvas(800,450),summary={},ui={mx:-1,my:-1,modal:null,quantity:0,tab:0,savedFlash:0};
   let allocated=0;
   const p=P.create(canvas,images,icons,(w,h)=>{allocated++;return createCanvas(w,h)});
   const density=process.argv.includes('--2x')?2:1;
   if(p.resolution)p.resolution(density);
   const view=V.create(g,p,ui);
   for(const mode of ['factory','mine','roster','forge','orders','lab']){
     if(mode!=='factory'){ui.modal='mill';view.mill.open(mode)}
     const baseline=allocated;
     const first=measure(()=>view.paint(0));
     const n=22;
     const frame=measure(()=>{for(let i=0;i<n;i++){if(i%6===0)v.cash+=20;view.paint((i+1)/30)}},n);
     summary[mode]={first,frame,canvases:allocated-baseline};
   }
   report.paint={density,ms:summary};
 }
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
