/* The foreman on the trolley has one distinct talent. Heart milestones
   give permanent income to every cat, whether working or resting. */
const FactoryTeam=(()=>{
'use strict';
const skills=[
 ['稳稳当当','中央收集槽收入增加 35%。','center','coin'],
 ['嫩芽翻倍','绿色加法门额外多送 4 颗。','add','leaf'],
 ['沿岸运货','最左、最右收集槽的倍率各加 4。','edge','carticon'],
 ['黄金节拍','金珠雨延长 2 秒，每次再送 1 鱼干。','shower','bell'],
 ['月亮抛光','出珠时金珠概率增加 12 个百分点。','lucky','gold'],
 ['恒温炉火','狂热时，全厂的金币倍率再加 1。','fever','power'],
 ['买一送一','收礼物时获得双倍金币和 2 条鱼干。','gift','gift'],
 ['竹林午睡','无人加速时，包括离线，出珠快 65%。','idle','clock'],
 ['破冰领航','货船航速加倍，木工坊产量加 50%。','sail','snow'],
 ['万家灯火','右门高倍率时间从每轮 6 秒增至 10 秒。','neon','balloon'],
 ['星云引航','第二排三个乘法门的倍率各加 1。','lower','ghost'],
 ['皇冠宝石','每颗金珠的价值倍率额外加 5。','polish','crown'],
 ['顺风打包','打包弹珠时，装箱进度增长加倍。','pack','fan'],
 ['珍珠大餐','猫镇鱼铺产量翻倍，礼物等待缩短 20%。','fish','shell'],
 ['橘汁开胃','巨喵食堂里，每次喂食额外计 50% 分数。','serve','citrus'],
 ['水母电站','发条技能的动力恢复速度提高 50%。','toys','jelly'],
 ['寻宝罗盘','弹珠矿机伤害提高 60%，开箱多送 1 鱼干。','mine','treasure'],
 ['海潮合奏','三扇上门同时收到弹珠时，金币翻倍 4 秒。','choir','beacon']
];
const goals=[0,26,100,260,620,1280];
const defaults=()=>({bond:Array(18).fill(0),focus:false,treats:0,song:0,notes:[0,0,0]});
const level=(v,i)=>goals.filter(n=>n<=v.bond[i]).length-1;
const hearts=v=>v.bond.reduce((total,n,i)=>total+level(v,i),0);
function load(src,s){
 const v=defaults();if(!src)return v;
 const safe=(x,max)=>Number.isFinite(x)?Math.min(Math.max(0,x),max):0;
 v.bond=v.bond.map((_,k)=>k%6<=[s.seen,s.nightSeen,s.seaSeen][Math.floor(k/6)]?safe(src.bond?.[k],1280):0);
 v.focus=src.focus===true;v.treats=Math.floor(safe(src.treats,1e8));v.song=safe(src.song,4);
 v.notes=v.notes.map((_,k)=>safe(src.notes?.[k],1.7));
 return v;
}
function refresh(g){
 const s=g.s,k=s.cat;
 g.affinity=hearts(s.team);g.worth*=1+g.affinity*.01;
 if(k===4)g.luck+=.12;
 if(k===7)g.idleFactor*=1.65;
 if(k===11)g.goldMultiplier+=5;
 if(k===12)g.packSize*=.5;
 if(k===13)g.townDrop*=.8;
 if(k===15)g.gears*=1.5;
 g.vocal=k===17;
}
function add(g,points){
 const s=g.s,v=s.team,i=s.cat,old=level(v,i);
 v.bond[i]=Math.min(1280,v.bond[i]+points);
 const n=level(v,i);
 if(n>old){g.refresh();g.send('bond',{i,n,extra:n-old})}
}
const treatCost=(s,i=s.cat)=>[1,2,4,7,12][level(s.team,i)];
function snack(g){
 const s=g.s,i=s.cat,lv=level(s.team,i),price=treatCost(s);
 if(lv>=5||s.fish<price)return false;
 s.fish-=price;s.team.treats++;add(g,goals[lv+1]-s.team.bond[i]+.001);
 return true;
}
function tick(g,dt){
 const s=g.s,v=s.team;
 if(v.bond[s.cat]<1280)add(g,dt);
 if(g.vocal){
   for(let i=0;i<3;i++)if(v.notes[i]>0)v.notes[i]=Math.max(0,v.notes[i]-dt);
   if(v.song>0)v.song=Math.max(0,v.song-dt);
 }
}
function note(g,door){
 const s=g.s,v=s.team;if(!g.vocal)return;
 v.notes[g.gates.indexOf(door)]=1.7;
 if(v.notes.every(n=>n>0)){
   if(!v.song)g.send('night',{name:'海潮合奏',icon:'beacon',txt:'4 秒全厂收入翻倍'});
   v.song=4;v.notes.fill(0);
 }
}
function change(g,cat){
 if(!Number.isInteger(cat)||cat<0||cat>17||cat%6>[g.s.seen,g.s.nightSeen,g.s.seaSeen][Math.floor(cat/6)])return false;
 if(g.s.cat!==cat){g.s.team.song=0;g.s.team.notes.fill(0)}
 g.s.cat=cat;g.refresh();g.motion();return true;
}
return {skills,goals,defaults,load,refresh,level,hearts,treatCost,snack,tick,note,change};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryTeam;
