/* Workbench. Peg indices are persistent within each of the 18 physical
   boards. Branches of the same shot inherit its triggered-device mask. */
const FactoryPlugs=(()=>{
'use strict';
const parts=[
 {name:'分珠轮',symbol:'×2',key:'burst',color:'#72edc3',desc:'数量翻倍，分两路弹开。',need:0},
 {name:'镀金炉',symbol:'G',key:'gold',color:'#ffd363',desc:'让碰到它的弹珠变成金珠。',need:0},
 {name:'左拨片',symbol:'<',key:'pin',color:'#6eceff',desc:'把弹珠用力拨向左边。',need:0},
 {name:'右拨片',symbol:'>',key:'pin',color:'#ff9678',desc:'把弹珠用力拨向右边。',need:0},
 {name:'加分星',symbol:'★',key:'star',color:'#ff87b4',desc:'这颗弹珠入袋时再乘 3。',need:2},
 {name:'跳跃环',symbol:'O',key:'ghost',color:'#c397ff',desc:'瞬间跳到机台另一侧。',need:4}
];
const defaults=()=>({boards:Array.from({length:18},()=>[[],[],[]]),active:Array(18).fill(0),hits:[0,0,0,0,0,0],drawn:0,extra:0,used:0});
const index=s=>s.stage+s.line*6;
const sockets=s=>3+Math.floor(s.unlocked/2)+s.plugs.extra;
const price=s=>[10,25,50,100][s.plugs.extra];
function load(src){
 const b=defaults();if(!src)return b;
 const n=(x,max=1e30)=>Number.isFinite(x)?Math.min(max,Math.max(0,Math.floor(x))):0;
 b.extra=n(src.extra,4);b.drawn=n(src.drawn);b.used=n(src.used);
 b.hits=b.hits.map((k,i)=>n(src.hits?.[i]));
 b.active=b.active.map((l,i)=>n(src.active?.[i],2));
 b.boards=b.boards.map((row,i)=>row.map((list,j)=>{
   const a=src.boards?.[i]?.[j];
   if(!Array.isArray(a))return [];
   const seen=new Set();
   for(const pair of a){
     if(!Array.isArray(pair)||!Number.isInteger(pair[0])||pair[0]<0||pair[0]>=64||!Number.isInteger(pair[1])||!parts[pair[1]]||seen.has(pair[0]))continue;
     list.push([pair[0],pair[1]]);seen.add(pair[0]);if(list.length===10)break;
   }
   return list;
 }));
 return b;
}
function apply(g){
 const s=g.s,b=s.plugs,i=index(s),active=b.boards[i][b.active[i]];
 for(const peg of g.pins){if(!peg.special){peg.plug=-1;peg.r=4}}
 for(const [j,k] of active.slice(0,sockets(s))){
   const p=g.pins[j];if(!p||p.special||s.unlocked<parts[k].need)continue;
   p.plug=k;p.r=9;
 }
}
function save(g,page,data){
 const s=g.s,b=s.plugs,i=index(s);
 b.active[i]=page;b.boards[i][page]=data.map(p=>p.slice());b.drawn++;
 apply(g);
}
function addSlot(g){
 const v=g.s.plugs,c=price(g.s);
 if(!c||g.s.fish<c)return false;
 v.extra++;g.s.fish-=c;return true;
}
function auto(g,mode){
 const s=g.s,list=[],cap=sockets(s);
 const arrangements=[
 [[270,181,0],[270,281,1],[117,180,0],[418,181,0],[145,283,1],[395,283,1],[235,337,4],[310,337,4],[130,334,4],[410,334,4]],
 [[270,182,0],[230,280,3],[310,280,2],[270,337,1],[130,210,3],[410,210,2],[270,306,4],[120,310,3],[420,310,2],[270,210,5]],
 [[122,183,1],[420,183,1],[122,276,0],[416,276,0],[110,309,2],[430,309,3],[55,337,4],[485,337,4],[249,184,5],[290,184,5]]
 ][mode];
 for(const [x,y,k] of arrangements){
   if(list.length>=cap)break;
   const ids=g.pins.map((p,i)=>i).filter(i=>!g.pins[i].special&&!list.some(a=>a[0]===i));
   const score=i=>Math.abs(g.pins[i].x-x)+Math.abs(g.pins[i].y-y)*1.6;
   ids.sort((a,b)=>score(a)-score(b));
   if(ids.length)list.push([ids[0],s.unlocked>=parts[k].need?k:0]);
 }
 return list;
}
function bounce(g,b,p){
 const k=p.plug;if(!(k>=0))return;
 const mark=1<<k;
 if((b.devices||0)&mark)return;
 b.devices=(b.devices||0)|mark;
 if(!g.warm){
   g.s.plugs.hits[k]+=b.n;g.s.plugs.used++;
   if(p.hit<.6)g.send('plug',{k,x:p.x,y:p.y});
 }
 if(k===0){
   if(g.balls.length<g.ballCap){
     const other={...b,x:Math.min(490,b.x+6),dx:Math.abs(b.dx)*.7+55,dy:Math.max(35,b.dy)};
     b.dx=-Math.abs(b.dx)*.7-55;g.balls.push(other);
   }else b.n*=2;
 }
 if(k===1)b.gold=true;
 if(k===2||k===3){
   b.dx=k===2?-210:210;b.dy=Math.max(40,b.dy*.7);
 }
 if(k===4)b.bonus=3;
 if(k===5){
   b.x=540-b.x;b.dx*=-1;b.dy=Math.max(95,b.dy);
   if(!g.warm)g.send('portal',{x:b.x,y:b.y});
 }
}
return {parts,defaults,index,sockets,price,load,apply,save,addSlot,auto,bounce};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryPlugs;
