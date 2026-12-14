const FactoryTalentsView=(()=>{
'use strict';
const T=FactoryTalents;
const {ink,dim,gold,ivory,white,mint,aqua}=FactoryPixels.colors;
function create({game,p,ui,zone,windowFrame,modalButton}){
 const {box,inset,icon,plate,panel,label,num,sparkle}=p;
 function tree(t){
   const s=game.s,v=s.talents,[x,y,w]=windowFrame('机台专精','wrench',746,424),count=v.pick.concat(v.master).filter(Boolean).length;
   const over=s.industry.over,free=T.pending(v,over),tab=ui.mechanic||0;
   ['基础改装','三阶超频','班线方案'].forEach((name,i)=>{
     const xx=x+131+i*104;
     modalButton('mechanic'+i,xx,y-40,99,29,name,i===tab?'honey':'purple','',false,'按 Tab 换页');
     if(i===1&&tab!==1&&T.waiting(v,over))sparkle(xx+91,y-35,4,mint);
   });
   label('已装 '+count+' / 15    '+(free?'可选 '+free+' 项':'可免费切换')+'    Tab 换页',x+w-45,y-26,12,free?gold:ivory,'right',ink,true,218);
   if(tab===2){plans(x,y,w,s);return}
   if(tab===1){
     advanced(x,y,w,s,t);
     footer(x,y,w,v,over,count,free);return;
   }

   label('历史最高',x+56,y+10,12,dim,'center',ink,true);
   for(let j=0;j<2;j++){
     const xx=x+119+301*j;
     panel(xx,y+4,35,13,j?'#965076':'#286380',3);
     label(j?'二阶':'一阶',xx+17,y+10,11,white,'center',ink,true);
     label('二选一',xx+166,y+10,12,j?'#ffb8da':aqua,'center',ink,true);
     box(xx+43,y+10,89,1,j?'#925079':'#386187');box(xx+201,y+10,87,1,j?'#925079':'#386187');
   }
   for(let j=0;j<5;j++){
     const yy=y+23+j*56,hi=ui.specialty===j||T.ready(v,j);
     const def=FactoryGame.upgrades[j];
     inset(x,yy,109,52,hi?'#643744':'#241f38',hi?gold:'#815773');
     icon(def.icon,x+5,yy+10,31);label(def.name,x+39,yy+16,12,hi?gold:ivory,'left',ink,true);
     num('LV.'+v.best[j],x+40,yy+30,1,mint,'left',ink);
     if(T.ready(v,j))sparkle(x+102,yy+5,2+Math.round(Math.sin(4*t)),gold);
     for(let q=0;q<2;q++){
       const i=j*2+q,xx=x+115+301*q,ok=T.open(v,i);
       const need=T.limits[i],pick=v.pick[i];
       for(let k=0;k<2;k++){
         const bx=xx+k*149,chosen=pick===k+1,c=chosen?(q?'#ffbcdb':mint):ok?ivory:dim;
         const hit=zone(ok?'fork'+i+(k+1):'noop',bx,yy,146,52,'',ok);
         inset(bx,yy,146,52,chosen?(q?'#633459':'#1b474c'):hit&&ok?'#594060':ok?'#382840':'#282239',chosen?c:hit&&ok?gold:ok?'#805975':'#493955');
         if(chosen||!ok){
            icon(chosen?(q?'diamond':'star'):'lock',bx+6,yy+7,17);
         }else{
           panel(bx+8,yy+10,11,11,ink,3);panel(bx+10,yy+12,7,7,hit?gold:'#6e5673',2);
         }
         label(T.tracks[i][k][0],bx+26,yy+16,12,c,'left',ink,true,76);
         if(!ok)num('LV.'+need,bx+139,yy+12,1,'#b396bb','right',ink);
         else if(chosen)label('已装',bx+138,yy+16,11,c,'right',ink);
         else if(!pick)label('可选',bx+138,yy+16,11,gold,'right',ink);
         label(T.tracks[i][k][1],bx+73,yy+36,11,chosen?white:ok?'#eccee0':'#ac95b6','center',ink,false,134);
       }
     }
   }
   footer(x,y,w,v,over,count,free);
 }
 function footer(x,y,w,v,over,count,free){
   label('一键改装',x+55,y+325,12,ivory,'center',ink,true);
   T.layouts.forEach(([name,ic,plan],j)=>{
     const using=count&&v.pick.every((n,i)=>!T.open(v,i)||n===plan[i])&&v.master.every((n,i)=>!T.rank(over[i])||n===T.advancedLayouts[j][i]);
     modalButton('loadout'+j,x+115+j*151,y+307,144,39,name,using?'green':'purple',ic,!(count+free));
   });
   modalButton('close',x+w-142,y+307,142,39,'回到机台','honey');
 }
 function advanced(x,y,w,s,t){
   const v=s.talents;
   label('超频 4 级解锁，8、16、28、44 级增强。上下选机台，左右切换，回车确认。',x+3,y+10,12,dim,'left',ink,false,w-142);
   modalButton('overclock',x+w-130,y-3,130,26,'去升超频','teal','wrench');
   for(let j=0;j<5;j++){
     const yy=y+26+j*55,level=s.industry.over[j],r=T.rank(level),pick=v.master[j],on=ui.techRow===j;
     const red=on||!pick&&r,base=FactoryGame.upgrades[j];
     inset(x,yy,147,51,red?'#543346':'#29223d',red?gold:'#765270');
     icon(base.icon,x+6,yy+8,33);label(base.name,x+44,yy+15,13,red?gold:ivory,'left',ink,true,92);
     label('超频 '+level+' 级',x+44,yy+34,11,r?mint:dim,'left',null,false,80);
     for(let i=0;i<5;i++)box(x+107+i*7,yy+31,5,6,i<r?gold:'#69465f');
     for(let k=0;k<2;k++){
       const bx=x+151+284*k,[name,sym,desc]=T.master[j][k],chosen=pick===k+1;
       const cursor=on&&ui.techSide===k;
       const hint=r===5?'已升至最强效果':'超频 '+T.milestones[r]+' 级   '+desc(r+1);
       const hot=zone(r?'master'+j+k:'noop',bx,yy,280,51,hint,!!r);
       const c=chosen?k?'#ffbfde':mint:r?ivory:dim;
       inset(bx,yy,280,51,chosen?(k?'#5c334e':'#1b474c'):hot&&r?'#4a3555':'#2a223e',hot||cursor?gold:chosen?c:r?'#896383':'#57445e');
       icon(r?sym:'lock',bx+6,yy+7,26);
       label(name,bx+37,yy+15,13,c,'left',ink,true,106);
       label(!r?'超频 4 级解锁':chosen?'已装  '+r+' / 5':cursor?'回车选用':r+' / 5',bx+268,yy+15,11,cursor?gold:c,'right',ink,true,113);
       label(desc(r||1),bx+12,yy+36,12,chosen?white:r?'#f4ddeb':'#ad95b9','left',ink,false,257);
       if(cursor)sparkle(bx+3,yy+3,3+Math.round(Math.sin(t*4)),gold);
     }
   }
 }
 function plans(x,y,w,s){
   const v=s.talents,has=v.pick.some(Boolean)||v.master.some(Boolean);
   label('保存当前 15 项专精。启用方案时，原先的空位会保留你后来选的专精。',x+4,y+13,12,ivory,'left',ink,false,w-188);
   modalButton('lineAuto',x+w-177,y-2,175,31,'换班时套用  '+(v.auto?'开':'关'),v.auto?'green':'purple','auto',!v.saved.some(Boolean),'扩建时按所选班线自动换装。没有保存方案的班线保持原配置。');
   for(let k=0;k<3;k++){
     const xx=x+k*240,snap=v.saved[k],on=s.line===k,marked=ui.planReplace===k;
     const matches=snap&&['pick','master'].every(key=>snap[key].every((a,j)=>!a||a===v[key][j]));
     const same=matches&&snap.master.every((a,j)=>a===v.master[j])&&snap.pick.every((a,j)=>a===v.pick[j]);
     const col=[gold,'#efb7ff',aqua][k];
     inset(xx,y+35,235,267,on?'#453044':'#2a2139',on?col:'#765676');
     const ids=['stops','nightstops','seastops'];
     p.slice(ids[k],4,4,240,59,xx+5,y+39,225,55);
     for(let j=0;j<6;j++)p.cat(k*6+j,0,true,xx+8+36*j,y+54,36);
     panel(xx+8,y+42,77,19,ink,3);label(FactoryGame.shifts[k]+(on?' · 当前':''),xx+46,y+52,12,col,'center',ink,true,70);
     const items=snap?snap.pick.concat(snap.master).filter(Boolean).length:0;
     label(snap?'已存 '+items+' 项':'尚未保存',xx+9,y+110,13,snap?ivory:dim,'left',ink,true);
     label(matches?'使用中':v.auto&&snap?'换班套用':'',xx+224,y+110,12,mint,'right',ink,true);
     for(let i=0;i<5;i++){
       const yy=y+124+26*i;
       panel(xx+7,yy,221,24,i%2?'#332940':'#251e35',2);
       icon(FactoryGame.upgrades[i].icon,xx+10,yy+1,21);
       for(let j=0;j<3;j++){
         const n=j===2?snap?.master[i]:snap?.pick[i*2+j];
         const title=n?(j===2?T.master[i]:T.tracks[i*2+j])[n-1][0]:'—';
         label(title,xx+64+j*65,yy+12,11,n?(j===2?col:ivory):dim,'center',ink,false,64);
       }
     }
     modalButton('recordLine'+k,xx+8,y+260,111,34,marked?'确认覆盖':same?'已保存':snap?'覆盖方案':'存当前',marked?'rose':'honey','',!has||same);
     modalButton('recallLine'+k,xx+124,y+260,103,34,'启用','teal','',!snap||matches);
   }
   label(ui.planReplace>=0?'再次点击确认覆盖，或按 Esc 取消。':'方案只改变专精搭配，扩建时可选自动套用。',x+4,y+328,12,ui.planReplace>=0?gold:dim,'left',ink,true,499);
   modalButton('close',x+w-169,y+311,169,36,'返回机台','honey');
 }
 return {tree};
}
return {create};
})();
if(typeof module!=='undefined')module.exports=FactoryTalentsView;
