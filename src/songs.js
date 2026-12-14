/* Each row is a bar. Degrees refer to the tonic, with 0 for a rest.
   The alternate phrase and bass pattern give every piece its own B part. */
const FactorySongs=(()=>{
'use strict';
const titles=['晴天开工','夜班星灯','风车与浪','石英心跳','流光高架','河边的家','末班铃响','小小游行','花街开幕','浮漂小调','云上追风','焦糖阶梯','铃响草原','灯下猫影','星火远行','云层决战','夜航邮戳','炉边小憩','齿轮啄木鸟','潮汐闪灯','雪线以北','月轮钟摆','灰烬再燃','星桥独奏','准点列车','清晨邮局','林间岔路','黄铜早班','灯火慢摇','水车与汽笛'];
const places=['暖阳日班','月光夜班','群岛海班','糖晶矿洞','街机与飞车','河畔猫镇','猫爪列车','工坊与扭蛋','花车巡演','河畔钓鱼','空岛航线','糖果高塔','远征 · 平原','远征 · 月夜','远征 · 险境','首领与试炼','猫爪快递','工坊与营地','齿轮林场','浮灯海岸','极光冰原','天穹星港','巨像 · 狂暴','巨像 · 营地','星轨补给站','邮局悬赏','奇遇与收藏','工业园 · 日班','工业园 · 夜班','工业园 · 海班'];
const symbols=['sun','ghost','fan','mine','run','town','train','egg','blossom','angler','island','candy','leaf','ghost','power','crown','post','factory','wrench','beacon','snow','orbit','power','pulse','train','foil','leaf','gear','ghost','fan'];
const defaults=()=>({tune:-1,music:6,fx:7,soft:false});
function load(v){
 const a=defaults();
 if(!v)return a;
 if(Number.isInteger(v.tune)&&v.tune>=-1&&v.tune<titles.length)a.tune=v.tune;
 for(const k of ['music','fx'])if(Number.isInteger(v[k]))a[k]=Math.max(0,Math.min(10,v[k]));
 a.soft=v.soft===true;return a;
}
function scene(s,ui){
 if(s.radio.tune!==-1)return s.radio.tune;
 if(ui.modal==='mill')return 27+s.line;
 if(ui.modal==='supply')return 24;
 if(ui.modal==='cardSeason')return 25;
 if(ui.titan){
   const a=s.titan.run;
   return ui.modal==='titan'||!a||a.phase==='win'?23:a.rage&&a.phase==='fight'?22:18+a.region;
 }
 if(ui.quest){
   const v=s.quest,a=v.run,k=Math.floor(((a?.stage??v.stage??0)%120)/10);
   if((a?.phase==='pick'&&a.event>=0)||ui.questAlbum)return 26;
   if(ui.qPaused)return 17;
   if(a?.phase==='fight'&&(a.stage%10===9||a.trial>=0))return 15;
   return [12,12,13,2,14,13,10,14,9,12,14,13][k];
 }
 if(ui.modal==='lastRide')return 6;
 if(['industry','branchPerks','branchHelp','overclock','supply'].includes(ui.modal))return 17;
 if(['packing','warehouses','assembly'].includes(ui.modal))return 7;
 if(s.cards?.run?.phase==='play'&&!s.cards.run.sleep)return s.cards.run.room===6?15:16;
 if(s.isles.flight)return 10;
 if(s.tour?.trip&&!s.tour.trip.sleep)return 8;
 if(ui.rush&&s.rush.active?.phase==='tower')return 11;
 if(ui.mine)return 3;
 if(ui.rush||ui.round)return 4;
 if(ui.pond)return 9;
 if(ui.town)return 5;
 if(s.rail.trip)return 6;
 if(ui.toys||s.hatch.active||s.diner.active)return 7;
 return s.line;
}
const scores=[
 {key:60,tempo:111,meter:8,swing:.065,voice:'square',style:0,
  chords:'1 6 4 5 3 6 4 5 1 5 6 3 4 1 5 1',
  melody:'30508075 60300123 40031060 70205000 30275072 10061030 45605320 70201000 00563050 20702050 00681068 70503020 40405680 30508320 20507020 10003000'},
 {key:57,minor:true,tempo:86,meter:8,swing:.12,voice:'triangle',style:1,
  chords:'1 7 6 3 4 1 2 5 6 7 1 3 4 6 5 1',
  melody:'50320500 40702000 30605030 20503000 40104063 20501000 20705040 20302000 60030560 70040780 90080530 70500000 40102540 30060130 25042070 10000000'},
 {key:62,tempo:133,meter:6,swing:0,voice:'triangle',style:2,
  chords:'1 5 6 3 4 1 2 5 1 5 6 3 4 2 5 1',
  melody:'305608 702050 603010 507030 401604 305803 204605 205000 803056 705020 608609 708050 604305 402404 205702 100000'},
 {key:53,minor:true,tempo:98,meter:8,swing:0,voice:'sine',style:3,
  chords:'1 4 6 5 1 3 4 5 6 7 1 4 6 5 4 1',
  melody:'10005030 04006000 30600050 02007050 10389000 00503000 60040104 00502000 00060860 00070270 80053010 04600040 30006050 20705000 40102050 10000000'},
 {key:59,minor:true,tempo:150,meter:8,swing:0,voice:'square',style:4,
  chords:'1 1 6 7 1 3 4 5 6 7 1 3 4 6 5 1',
  melody:'10503805 10358098 60306805 70207502 10800538 30507503 40460846 50702050 60603068 70702057 80508098 70503750 46806040 30680560 20505702 10803000'},
 {key:60,tempo:89,meter:8,swing:.18,voice:'triangle',style:5,
  chords:'4 1 5 6 4 3 2 5 4 6 5 1 2 6 5 1',
  melody:'40065043 10030000 20705072 30010100 40650304 30503070 20406042 50000000 60804036 50103010 20705020 31000050 40106080 30506030 20705070 10000000'},
 {key:62,tempo:118,meter:8,swing:.075,voice:'square',style:6,
  chords:'1 4 1 5 6 4 2 5 1 3 4 5 6 4 5 1',
  melody:'10501350 60405040 30103580 70205000 30605030 40106040 20640260 50702050 80530800 70503020 60104060 70205000 30506080 60040010 20702572 10000000'},
 {key:65,tempo:133,meter:6,swing:0,voice:'sine',style:7,
  chords:'1 1 4 5 6 3 5 1 3 4 5 6 2 4 5 1',
  melody:'103050 813505 406405 207050 603080 705030 250720 103000 307035 604068 705027 803010 204060 614030 207050 100000'},
 {key:58,tempo:137,meter:8,swing:.105,voice:'square',style:8,
  chords:'1 4 1 5 1 6 2 5 4 3 6 2 4 5 1 1',
  melody:'30500508 60908060 53035210 20570050 30500807 60801060 40543010 27020500 60850809 50705030 61030160 24020600 40680460 20720970 30580150 80000030'},
 {key:62,tempo:76,meter:6,swing:.04,voice:'sine',style:9,
  chords:'1 3 4 5 6 3 2 5 4 5 3 6 2 5 4 1',
  melody:'300500 700305 608060 200000 103060 503000 402010 200005 604080 900070 500300 106000 400020 507020 604000 300100'},
 {key:60,tempo:124,meter:6,swing:0,voice:'triangle',style:10,
  chords:'4 5 6 3 4 5 1 1 6 5 4 3 2 4 5 1',
  melody:'408650 207905 608060 503000 106406 702507 805030 200100 310603 250702 608906 705030 406040 103406 207900 800000'},
 {key:57,minor:true,tempo:164,meter:8,swing:.04,voice:'square',style:11,
  chords:'1 3 6 5 1 7 4 5 6 7 1 3 2 5 1 1',
  melody:'10305805 30507083 60800610 50507090 80531035 70257052 60409640 75020705 60809086 75020357 81308053 50703503 40206042 70520709 80530853 10000000'},
 {key:62,tempo:125,meter:6,swing:.06,voice:'triangle',style:12,
  chords:'1 5 4 1 6 3 4 5 1 3 4 1 2 6 5 1',
  melody:'305830 702050 608650 300103 608910 703050 406542 500020 305830 705790 806540 305080 204306 108060 705702 100000'},
 {key:55,tempo:103,meter:8,swing:.07,voice:'sine',style:13,minor:true,
  chords:'1 6 4 5 3 7 4 1 6 7 1 3 4 6 5 1',
  melody:'50301053 80060100 40608060 70205000 30507093 70020050 60430204 10800000 60801063 70902070 80503080 70305000 40608060 31060300 20705237 10000000'},
 {key:58,tempo:149,meter:8,swing:.025,voice:'square',style:14,minor:true,
  chords:'1 4 6 7 1 4 6 5 1 3 7 2 4 6 5 1',
  melody:'10035013 40460860 60301003 20750275 10538053 60804608 90806010 70507020 10301035 70305075 20720570 60204060 04064806 06038063 70257052 10350800'},
 {key:57,tempo:168,meter:8,swing:0,voice:'triangle',style:15,minor:true,
  chords:'1 1 6 5 3 7 4 5 1 7 6 5 2 4 5 1',
  melody:'10305853 10530580 60306806 70520705 30507093 20570257 48060864 70250752 80503080 90702070 80603068 70570250 20460246 80640480 57250752 80301000'},
 {key:64,tempo:137,meter:8,swing:.17,voice:'square',style:16,
  chords:'1 3 4 5 1 6 2 5 4 3 6 1 2 4 5 1',
  melody:'30350083 00507050 60640860 70250207 80350083 01060308 40602040 50000205 60640864 03507053 60801060 30500103 20640420 60804680 70250792 10000000'},
 {key:60,tempo:80,meter:6,swing:.03,voice:'sine',style:17,
  chords:'1 6 4 5 1 6 2 5 4 3 6 1 4 2 5 1',
  melody:'305000 608060 400604 200000 105030 103600 204206 500000 608904 705030 608010 300503 406040 200402 507020 100000'},
 {key:60,tempo:143,meter:8,swing:.045,voice:'triangle',style:18,
  chords:'1 1 4 5 6 3 2 5 1 3 4 1 6 2 5 1',
  melody:'30530853 10130350 46080642 20500750 60130861 30703050 20460246 70520020 30530853 30703075 60860420 30800100 60430865 20460264 75029370 80030500'},
 {key:58,tempo:126,meter:6,swing:.06,voice:'square',style:19,
  chords:'1 5 6 4 1 3 4 5 6 1 4 5 2 6 5 1',
  melody:'505803 705209 608653 406480 508103 753035 808640 907052 608010 305803 468640 702050 204906 608010 905702 100000'},
 {key:57,tempo:117,meter:8,swing:0,voice:'sine',style:20,minor:true,
  chords:'1 3 7 5 6 4 2 5 1 6 7 3 4 2 5 1',
  melody:'80150300 30703070 20570205 90705000 60806031 40608060 20420602 70000500 80150305 61806030 20205705 30803070 40860400 20462060 70090502 30001000'},
 {key:56,tempo:140,meter:8,swing:.015,voice:'triangle',style:21,minor:true,
  chords:'1 4 5 6 1 3 7 5 1 6 3 4 2 7 5 1',
  melody:'80310053 60400064 70520079 80600035 80310058 70350307 50270025 70500000 10358058 60816043 30537053 40648064 20642046 70250752 50907507 80301000'},
 {key:55,tempo:172,meter:8,swing:0,voice:'square',style:22,minor:true,
  chords:'1 7 6 5 1 4 6 5 1 3 4 5 6 2 5 1',
  melody:'10851035 70257025 60486043 50270520 10850358 40641046 60380864 70905270 10350583 30530753 40640864 70257092 60801608 26904264 50729075 80351000'},
 {key:62,tempo:91,meter:6,swing:.09,voice:'sine',style:23,
  chords:'1 3 4 5 1 3 6 5 4 1 2 6 4 3 5 1',
  melody:'308000 705300 608040 200000 103080 705303 608903 500000 406080 308050 204602 600008 406020 307050 205709 800000'},
 {key:60,tempo:134,meter:8,swing:.19,voice:'triangle',style:24,
  chords:'1 1 4 5 1 6 2 5 3 6 2 5 4 5 1 1',
  melody:'10130538 00350508 60864060 70520750 30580153 00608016 40620460 70900050 30537050 10680360 20460246 70907020 80840604 20507092 80300050 10000000'},
 {key:63,tempo:142,meter:8,swing:.13,voice:'square',style:25,
  chords:'1 4 3 6 2 5 1 5 4 5 1 3 6 4 5 1',
  melody:'10330850 40860684 30350730 60801000 60620460 20579052 30510853 90070500 40640864 70905270 80301053 70507305 60861030 40862086 70520970 80000000'},
 {key:64,tempo:96,meter:6,swing:.06,voice:'triangle',style:26,
  chords:'6 4 1 5 6 4 2 5 1 6 2 5 4 5 1 1',
  melody:'608010 080604 350800 207050 608603 406048 204020 500070 810503 608600 460204 705207 408006 705209 803005 100000'},
 {key:58,tempo:112,meter:8,swing:.18,voice:'triangle',style:27,
  chords:'1 1 4 5 3 6 2 5 1 3 4 1 2 5 1 5',
  melody:'30500653 02030005 40600806 70230500 30503073 60016030 42620460 50000020 30500658 07050003 40600869 80530005 60402064 70520709 80530100 00200502'},
 {key:61,tempo:82,meter:6,swing:.04,voice:'sine',style:28,
  chords:'6 4 1 5 6 4 2 3 4 5 3 6 2 5 6 6',
  melody:'608009 806040 503000 200050 603000 408060 420402 300000 408009 705020 305070 806030 204006 507002 608603 600000'},
 {key:57,tempo:122,meter:8,swing:.07,voice:'triangle',style:29,
  chords:'1 5 6 4 1 5 4 5 3 6 4 1 2 5 1 1',
  melody:'50301230 20050700 80605300 40608064 50030123 20050702 40806040 50000070 80537000 60803016 40806046 50803500 60420046 75027000 80350100 00000305'}
];
const degrees=(n,minor)=>{
 const seq=minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
 return seq[(n-1)%7]+12*Math.floor((n-1)/7);
};
const tracks=scores.map(({key,minor,tempo,meter,swing,voice,style,chords,melody},idx)=>{
 const root=chords.split(' ').map(Number);
 const bars=melody.split(' ').map((s,i)=>{
   const tonic=root[i];
   if(!tonic||s.length!==meter)throw Error('乐谱节拍不符 '+titles[idx]+' '+i);
   const chord=[0,2,4,7,9].map(offset=>key+degrees(tonic+offset,minor)-(tonic>=5?12:0));
   const notes=Array.from(s,v=>+v?key+12+degrees(+v,minor):0);
   // Smooth out leaps between the lower and upper registers.
   for(let n=0;n<notes.length;n++)if(notes[n]>86)notes[n]-=12;
   return {chord,notes};
 });
 return {title:titles[idx],tempo,meter,swing,voice,style,bars};
});
function render(id,beat,when,hot,library){
 const {play,drum,hiss}=library;
 const {tempo,meter,swing,voice,style,bars}=tracks[id];
 const j=beat%meter,i=Math.floor(beat/meter)%bars.length;
 const alternate=Math.floor(beat/(meter*bars.length))%2;
 const beatLen=30/(tempo+(hot?12:0));
 const step=beatLen*(1+(j%2?-swing:swing));
 const {chord:c,notes:mel}=bars[i],n=mel[j];
 const last=i>=bars.length-2,accent=j%(meter===6?3:4)===0;
 const pickup=alternate&&i<4;
 if(n&&!pickup){
   let length=1;
   while(length+j<meter&&!mel[j+length]&&length<4)length++;
   const lead=alternate?'triangle':voice,vol=lead==='square'?.045:lead==='sine'?.14:.107;
   play(when,n,beatLen*(length+.48),lead,vol*(accent?1.08:.93));
   if((style===1||style===3||style===7)&&j%2===0)play(when+beatLen*1.5,n,beatLen*1.65,'sine',.027);
   if((style===4&&i>=8||style===6&&last)&&j%2===0)play(when+.01,n-12,step*1.41,'triangle',.065);
 }
 const bass=(ct,vel=.174,len=2)=>play(when,ct-(ct>=54?24:12),beatLen*len,'triangle',vel);
 const line=(k,vol=.072,oct=0)=>play(when+.009,c[k]+oct,beatLen*(style===3?2.33:1.5),'triangle',vol);
 switch(style){
   case 0:
     if(j%2===0)bass(c[j===4?2:0]);
     line([0,1,2,1,3,2,1,2][j],.063,alternate&&j%2?12:0);
     if(accent)drum(when,.14);if(j%4===2)hiss(when,.092,.034,1600);
     if(j%2)hiss(when,.05,.039,7100);
     break;
   case 1:
     if(accent)bass(c[j?2:0],.15,3.6);
     if(!(j%3)||j===2)line([0,1,2,4,3,2,1,0][j],.085);
     if(j===2||j===6)hiss(when,.13,.021,5200);
     if(j===7&&i%2)line(2,.041,12);
     break;
   case 2:
     if(accent){bass(c[j?2:0],.16,2.6);if(!j)drum(when,.12)}
     else{line(j%3===1?1:2);if(j===5||pickup)line(3,.044)}
     if(j===3)hiss(when,.089,.046,2400);
     if(j%3===2)hiss(when,.048,.032,7300);
     break;
   case 3:
     if(!j||j===5)bass(c[j?2:0],.207,3.2);
     if([0,2,3,5,7].includes(j))line([0,2,1,2,1,3,2,1][j],.078,alternate?12:0);
     if(j===0||j===6)drum(when,.18);if(j===3||j===7)hiss(when,.12,.035,1100);
     if(j===4)play(when,c[4]+12,beatLen*3,'sine',.055);
     break;
   case 4:
     bass(c[[0,2,0,3,0,2,3,2][j]],accent?.219:.116,1.47);
     if(j%2)line(j===3?3:2,.085);
     if(j%2===0)drum(when,.18);
     if(j%4===2){hiss(when,.13,.093,1250);play(when,45,.07,'triangle',.128)}
     if(j%2||last)hiss(when,.046,.043,6500);
     break;
   case 5:
     if(j===0||j===3||j===6)bass(c[j===3?2:0],.135,2.65);
     if(j===2||j===5||j===7){line(1,.064);line(2,.057)}
     if(j===1||j===4)line(3,.05);
     if(j%4===2)hiss(when,.085,.024,2000);
     break;
   case 6:
     if(j%2===0){bass(c[j%4?2:0],.18,1.85);drum(when,.105)}
     else{line(1);line(2,.063);hiss(when,.068,.052,3700)}
     if(j%4===2)hiss(when,.09,.044,1200);
     if(j===7&&i%4===3)play(when,c[3]+12,.34,'sine',.076);
     break;
   case 7:
     if(accent)bass(c[j?2:0],.15,2.4);
     line([0,2,1,3,2,4][j],.08,alternate?0:12);
     if(accent)hiss(when,.067,.031,2000);else if(j%3===2)hiss(when,.04,.035,7300);
     break;
   case 8:
     if(j%2===0){
       bass(c[j===2||j===6?2:0],.18,1.32);
       if(j%4===0)drum(when,.117);
       else hiss(when,.082,.053,1650);
     }else{
       line(1,.061);line(2,.047);
       if(j===7&&i%2)line(3,.043);
     }
     if(pickup&&j%2)play(when,c[4],beatLen,'sine',.116);
     break;
   case 9:
     if(!j)bass(c[0],.116,4.9);
     if(j===1||j===3||j===5)play(when,c[(j+1)/2],beatLen*2.71,'sine',.064);
     if(n&&j===0)play(when+beatLen*2,n,beatLen*1.7,'sine',.025);
     break;
   case 10:
     if(accent){bass(c[j?2:0],.154,2.42);drum(when,.078)}
     else line([0,1,2,0,3,2][j],.066);
     if(j===5)hiss(when,.135,.04,3400);
     if(alternate&&accent)play(when,c[1]+12,beatLen*3,'sine',.054);
     break;
   case 11:
     if(j%2===0){bass(c[[0,2,0,1][j/2]],.195,1.56);drum(when,.129)}
     else {line(j===7?3:1,.066);hiss(when,.054,.038,4100)}
     if(j===2||j===6)hiss(when,.113,.077,1490);
     if(last&&j%2)play(when,c[4]+12,beatLen*1.32,'sine',.083);
     break;
   case 12:
     if(accent){bass(c[j?2:0],.175,2.32);drum(when,j?.055:.12)}
     else{line(j%3,.058);if(j===2||j===4)line(3,.042)}
     if(j===5)hiss(when,.069,.035,4800);
     if(n&&j===0)play(when+beatLen*1.15,n+12,beatLen*.8,'sine',.024);
     break;
   case 13:
     if(accent)bass(c[j?2:0],.13,3.55);
     line([0,2,3,1,2,4,3,2][j],alternate?.055:.038);
     if(j===6)hiss(when,.16,.012,2200);
     if(n&&j%4===0)play(when+step*1.7,n-12,beatLen*1.8,'triangle',.041);
     break;
   case 14:
     if(j===0||j===3||j===4||j===6)bass(c[j===4?2:0],.2,1.3);
     else{line(1,.064);line(2,.054)}
     if(accent)drum(when,.16);
     if(j%4===2)hiss(when,.092,.06,1900);
     if(i%4===3&&j>5)line(3,.045,12);
     break;
   case 15:
     if(j%2===0){bass(c[j===6?2:0],.225,1.45);drum(when,accent?.2:.075)}
     if(j%4===2)hiss(when,.12,.066,1260);
     if(j%2){line([0,1,2,3][j>>1],.057,alternate?12:0);hiss(when,.05,.036,6100)}
     if(n&&accent)play(when,n-12,step*2.4,'square',.028);
     break;
   case 16:
     if(j===0||j===3||j===5){bass(c[j===3?2:0],.155,2.15);drum(when,.095)}
     if(j===2||j===6){line(1,.05);line(2,.07);hiss(when,.055,.043,4620)}
     if(n&&j===0)play(when+step*.87,n-12,step*.7,'triangle',.034);
     if(j===7)line(i%2?2:3,.047);
     break;
   case 18:
     if(!j||j===3||j===6){bass(c[j===3?2:0],.17,1.67);drum(when,.095)}
     if(j%2)line([1,2,1,3][j>>1],.05,i>7?12:0);
     hiss(when,.055,j%4===2?.042:.019,j%2?6600:2400);
     break;
   case 19:
     if(accent){bass(c[j?2:0],.185,2.4);if(!j)drum(when,.132)}
     else line(j%3===1?1:3,.056);
     if(j===2||j===5)hiss(when,.079,.045,5300);
     break;
   case 20:
     if(!j||j===5){bass(c[j?2:0],.17,3);drum(when,.16)}
     line([0,1,3,2,1,3,1,2][j],.068);
     if(accent)play(when+step*.69,c[2]+12,step*2.3,'sine',.074);
     if(j===3||j===7)hiss(when,.12,.044,2000);
     break;
   case 21:
     if(accent)drum(when,.15);
     if(!(j%2))bass(c[j===4?2:0],.18,1.6);
     if(j===0||j===4)play(when,c[3]+12,step*3,'sine',.112);
     if(j%2)line([1,2,3,2][j>>1],.054);
     if(j%4===2)hiss(when,.14,.052,980);
     break;
   case 22:
     if(!(j%2)||j===7)bass(c[j===2||j===7?2:0],.24,1.45);
     if(!j||j===3||j===4||j===6)drum(when,j%2?.103:.185);
     if(j%2)line([3,2,1,2][j>>1],.062);
     if(j%4===2)hiss(when,.12,.061,1740);
     if(j%2)hiss(when,.047,.028,7000);
     break;
   case 23:case 26:
     if(!j)bass(c[0],.12,4.8);
     if(j)line([0,1,3,2,4,1][j],style===26?.055:.04);
     if(j===3)play(when,c[3],step*3.5,'sine',.067);
     if(n&&accent&&style===26)play(when+step*1.32,n+12,step*1.8,'sine',.037);
     break;
   case 24:case 25:
     if(!j||j===3||j===4||j===7)bass(c[j<4?0:2],.146,1.48);
     if(accent)drum(when,.117);
     if(j%4===2){line(1,.071);line(2,.07);line(3,.039)}
     if(j%2)hiss(when,.053,.033,style===24?3540:6200);
     if(style===24&&[0,3,4,7].includes(j))hiss(when,.063,.03,1180);
     if(style===25&&j===1)line(3,.072,12);
     break;
   case 27:
     if(accent){bass(c[j?2:0],.15,2.6);drum(when,.087)}
     if(j%4===2){line(1,.047);line(2,.058);hiss(when,.06,.024,1340)}
     if(j%4===3)line(j===3?3:2,.046);
     if(j===1||j===5)play(when,c[3],beatLen*.5,'square',.017);
     break;
   case 28:
     if(!j)bass(c[0],.136,5.5);
     if(j)line([0,1,2,3,4,2][j],j===3?.069:.042);
     if(j===3)play(when,c[1],step*3,'sine',.045);
     if(n&&j===0)play(when+step*1.25,n+12,step*2,'sine',.021);
     break;
   case 29:
     if(!j||j===3||j===6)bass(c[j===3?2:0],.132,j===3?1.2:2.1);
     if(accent)drum(when,.105);
     if(j%2)line([1,3,2,4][j>>1],.057);
     if(j===2||j===6)hiss(when,.11,.032,2650);
     if(!j&&n&&!(i%2))play(when+.04,n+12,step*1.8,'sine',.049);
     break;
   case 17:
     if(!j)bass(c[0],.112,4.8);
     if(j%3===1){line(1,.06);play(when,c[2],beatLen*2.4,'sine',.067)}
     if(j%3===2)line(j===2?3:2,.037);
     if(n&&!j)play(when+beatLen*1.6,n+12,step*1.1,'sine',.021);
     break;
 }
 return step;
}
return {defaults,load,titles,places,symbols,scene,tracks,render};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactorySongs;
