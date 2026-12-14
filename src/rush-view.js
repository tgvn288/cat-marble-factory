/* The three lanes share a vanishing point. The preview panel resolves
   exactly the same bonuses as a gate hit, except for the sealed bags. */
const FactoryRushView=(()=>{
'use strict';
const R=FactoryRush,{short,clamp}=FactoryGame;
const {ink,ivory,gold,dim,mint,muted,white,lavender,aqua,red,orange}=FactoryPixels.colors;
const paths=['左','中','右'],themes=['green','blue','rose'],colors=[mint,aqua,'#ff998e'];
const signs={add:'+',mul:'×',sub:'-',div:'÷',bag:'?'};
const ramps={add:'green',mul:'blue',sub:'rose',div:'rose',bag:'honey'};
const paint={add:mint,mul:aqua,sub:red,div:red,bag:gold};
const gateText=q=>signs[q.kind]+(q.kind==='bag'?'':q.val);
const xpos=(lane,y)=>270+(lane-1)*(130+y)/3;
function create({game,p,ui,zone,windowFrame,modalButton,stroke,glow,keycap,press}){
 const {box,panel,edge,inset,plate,label,num,art,slice,icon,cat,clip,bar,alpha,tick,sparkle,g}=p;
 function menu(t){
   const [x,y,w]=windowFrame('倍率飞车','run',604,386),v=game.s.rush,a=v.active;
   modalButton('candyShop',x+125,y-40,146,28,'糖果车库  '+short(v.candy),'teal','candy');
   label('全程 36 排   ·   已达标 '+v.wins+' / '+v.runs+' 场',x+w-43,y-26,12,mint,'right',ink,true);
   for(let i=0;i<3;i++){
     const xx=x+193*i,yy=y+1,j=a&&a.mode===i,ready=!a||j,id=j?'rushResume':'startRace'+i;
     const over=ready&&zone(id,xx,yy,187,199);
     edge(xx,yy,187,199,j||over,6);
     slice('highway'+i,0,38,468,247,xx+5,yy+5,177,79);
     panel(xx+12,yy+11,68,22,'#1b142bdc',2);
     label(R.modes[i],xx+46,yy+22,14,colors[i],'center',ink,true);
     const u=xx+108+Math.round(Math.sin(t*2.7+i)*6);
     art('cart',u-12,yy+51,67,32);
     cat(game.s.cat,i===2?2:Math.floor(2*t)%2,true,u,yy+27,44);
     plate(xx+14,yy+46,58,28,i===0?'green':'blue',3);
     num(['+12','×3','×5'][i],xx+43,yy+52,2,white,'center',ink,1);
     panel(xx+5,yy+84,177,108,'#30253f',3);
     label(['从容选道','节奏加快','争分夺秒'][i],xx+94,yy+98,12,ivory,'center',ink,true);
     label('达标',xx+14,yy+119,11,dim);
     num(short(R.caps[i]),xx+167,yy+112,2,gold,'right');
     label('最高',xx+14,yy+141,11,dim);
     label(v.best[i]?short(v.best[i],2)+' 颗':'尚无记录',xx+169,yy+141,12,v.best[i]?mint:muted,'right');
     modalButton(id,xx+12,yy+154,163,35,j?a.tower?'继续糖果塔':'从第 '+(a.step+1)+' 排继续':a?'已有存档':'开始 · '+R.modes[i],j?'honey':ready?themes[i]:'steel','',!ready);
   }
   const tips=['一颗珠出发，选一扇门过。开局的 +12 比 ×3 更划算。','每六排选一张强化牌。神秘门会随机乘 1～4 倍，减到最少仍有一颗。','移动鼠标或按 1 / 2 / 3 切换车道。过 36 排后带着弹珠冲击 18 层糖果塔。'];
   for(let i=0;i<3;i++){
     icon(['burst','cards','gift'][i],x+5,y+203+i*22,20);
     label(tips[i],x+35,y+214+i*22,12,i?ivory:gold);
   }
   if(a){
     modalButton('rushAbandon',x,y+279,124,35,'放弃本局','rose');
     label(a.balls===1?'目前有 1 颗弹珠':'已攒下 '+short(a.balls)+' 颗',x+139,y+296,12,dim);
   }else{
     modalButton('arcade',x,y+279,133,35,'猫爪街机厅','purple','arcade');
     label('终点奖励鱼干、金币和木材',x+151,y+296,12,dim);
   }
   modalButton(ui.rush?'rushExit':'close',x+w-176,y+279,176,35,ui.rush?'暂存并返回工厂':'返回游戏','teal',ui.rush?'clock':'flag');
 }
 function abandon(){
   const [x,y,w]=windowFrame('放弃这趟飞车？','run',393,212);
   label('本局的弹珠和强化牌将会清空。',x+w/2,y+20,14,gold,'center',ink,true);
   label('选择暂存离开，下次还能接着跑。',x+w/2,y+52,12,ivory,'center');
   modalButton('rushDiscard',x+10,y+90,145,38,'放弃这局','rose');
   modalButton('rushMenu',x+w-191,y+90,181,38,'保留进度','green');
 }
 function result(t){
   const r=game.race.end,[x,y,w]=windowFrame(r.win?'成功冲线！':'平安抵达终点','flag',489,404);
   label(R.modes[r.mode]+'   目标 '+short(R.caps[r.mode]),x+w-40,y-26,12,dim,'right');
   inset(x,y,w,96);
   for(let j=0;j<3;j++){
     const xx=x+15+j*13;
     slice('collection',(27+j)*20,20,20,20,xx,y+63-j%2*4,26,26);
   }
   cat(game.s.cat,r.win?2:Math.floor(t*2)%2,true,x+11,y+2,69);
   num(short(r.balls,2),x+w/2,y+16,3,gold,'center',ink,1);
   label('颗弹珠',x+w/2,y+55,12,ivory,'center');
   const next=game.s.rush.best[r.mode];
   label(r.old<r.balls?'新纪录！':'最高记录',x+w-59,y+29,12,r.old<r.balls?mint:dim,'center',ink,true);
   label(short(next),x+w-59,y+53,12,mint,'center');
   bar(x+97,y+70,w-194,16,Math.min(1,r.balls/R.caps[r.mode]),r.win?'green':'honey');
   label('最佳选道 '+r.perfect+' / 36    ·    连续增长 '+r.best+' 排',x+9,y+115,12,ivory,'left',ink,true);
   for(let j=0;j<r.picks.length;j++){
     const k=r.picks[j];icon(R.cards[k][1],x+w-137+j*26,y+103,25);
   }
   box(x+4,y+135,w-8,1,'#77536c');
   [[0,'fish',r.prize,aqua],[1,'lumber',r.wood,orange],[2,'coin',r.coins,gold]].forEach(([k,id,n,c])=>{
     const xx=x+k*149;
     icon(id,xx+15,y+147,28);num('+'+short(n),xx+50,y+154,2,c);
   });
   const reward=[27,28,29,31][r.mode+1];
   const isNew=r.win&&r.old<R.caps[r.mode];
   inset(x,y+186,w,45);
   slice('collection',20*(isNew?reward:27),0,20,20,x+9,y+191,35,35);
   const msg=isNew?'首次达标！解锁「'+FactoryArcade.skins[reward][0]+'」弹珠。':game.s.rush.runs===1?'恭喜完成首趟飞车，解锁「闪电」弹珠。':r.win?'去试试别的强化组合，看看还能多带回多少。':'开局先选大加法，珠群变大后多选乘法。';
   label(msg,x+57,y+209,12,isNew?mint:ivory,'left',ink,true,w-64);
   icon('candy',x+6,y+236,24);label('闯过 '+r.height+' 层    糖果 +'+r.sweets+(r.dust?'    首通星砂 +'+r.dust:''),x+38,y+248,12,mint,'left',ink,true);
   modalButton('skins',x+w-119,y+235,118,28,'弹珠收藏','purple','diamond');
   modalButton('candyShop',x,y+274,139,38,'糖果车库','honey','candy');
   modalButton('rushMenu',x+146,y+274,137,38,'选择赛道','teal','run');
   modalButton('startRace'+r.mode,x+291,y+274,168,38,'再来一趟','honey','rebuild');
 }
 function roadbed(a,m){
   const u=game.s.prefs.motion?m.age:0;
   art('highway'+a.mode,36,77);
   // Horizontal light strips zip outwards along the converging rails.
   for(let j=0;j<15;j++){
     const f=((j+u*(2.6+a.mode*.8))%15)/15;
     const y=Math.round(f*f*337),w=65+y*.5;
     for(const dir of [-1,1]){
       box(270+dir*w/3-1,78+y,3,2+7*f,'#f4dfff9f');
       box(270+dir*(w+5)-1,78+y,3,3+3*f,colors[a.mode]);
     }
   }
   const lit=colors[a.mode];
   alpha(.22,()=>{
     for(let j=90;j<329;j+=3){
       const x=xpos(a.lane,j),w=33+j*.30;
       box(x-w/2,77+j,w,3,lit);
     }
   });
   const yy=310;
   for(let i=0;i<3;i++){
     const x=xpos(i,yy-77),on=i===a.lane;
     box(x-55,yy-1,110,3,on?gold:'#97748a');
     if(on)for(let j=0;j<11;j++)box(x-55+10*j,yy+2,5,2,ivory);
   }
 }
 function hoops(a,m){
   const t=clamp(a.time/R.speed(a),0,1);
   for(let n=2;n>=0;n--){
     const i=a.step+n;if(i>=36||Math.floor(i/6)!==Math.floor(a.step/6))continue;
     const approach=(3-n+t)/4,y=10+222*approach**2;
     const w=(130+y)/3-10,h=16+approach*25;
     for(let lane=0;lane<3;lane++){
       const q=R.displayed(a,m.rows[i][lane]),x=xpos(lane,y),v=77+y;
       const hit=lane===a.lane&&n===0;
       if(hit){
         glow(x-w/2-2,v-h-3,w+4,h+6,paint[q.kind],.55);
         panel(x-w/2-2,v-h-2,w+4,h+4,ivory,4);
       }
       plate(x-w/2,v-h,w,h,ramps[q.kind],4);
       const s=gateText(q),z=n===0&&p.width(s,3)<w-7?3:n<2&&p.width(s,2)<w-6?2:1;
       num(s,x,v-h/2-z*3.5-2,z,white,'center',ink,z===3?1:0);
       for(const d of [-1,1])box(x+d*(w/2-4)-2,v-5,4,8,ink);
       if(hit){
         tick(x,v+13,6,ink,'u');tick(x,v+12,4,gold,'u');
       }
     }
   }
 }
 function convoy(a,m){
   const anim=game.s.prefs.motion?m.age:0;
   const x=xpos(m.x,233),y=303+Math.round(1.6*Math.sin(anim*10));
   const balls=a.balls,spread=Math.min(balls,Math.round(12+Math.log2(1+balls)*5.8),game.s.prefs.graphics?153:69);
   const skin=FactoryArcade.skinId(game.s);
   panel(x-37,y+19,74,10,'#1f1627a0',4);
   art('cart',x-34,y-4,68,34);
   cat(game.s.cat,m.flash>.38?2:Math.floor(3*anim)%2,true,x-23,y-30,46);
   for(let i=0;i<spread;i++){
     const f=spread===1?.22:(i/Math.max(1,spread-1));
     const jig=(anim*4+i*2.4);
     const v=y+19+Math.min(68,spread*1.4+14)*f;
     const half=Math.min(94,(18+spread*1.44)*(.47+.58*f));
     const orig=270+(x-270)*(1+f*.11);
     const xx=orig+(i?Math.cos((i+1)*2.3999+anim*.33)*(half+2*Math.cos(jig)):0);
     const yy=v+Math.sin(jig)*2.7;
     const z=i?Math.round(11+6*f):21;
     if(game.s.prefs.motion&&i%6===0)box(xx-1,yy+3,2,7,colors[a.mode]);
     slice('collection',(i&&i%4===1?(a.mode+27):skin)*20,i%5===0?20:0,20,20,xx-z/2,yy-z/2,z,z);
   }
   for(const part of m.dust){
     const c=[gold,white,colors[a.mode]][part.kind];
     if(part.life>.35)sparkle(part.x,part.y,3,c);else box(part.x,part.y,3,3,c);
   }
   const str=short(balls,2),w=p.width(str,2)+26;
   panel(x-w/2,358,w,27,ink,4);
   num(str,x,363,2,gold,'center',ink,1);
   if(m.flash>0&&m.title){
     const xx=clamp(x,141,399),yy=270-(.7-m.flash)*53;
     const msg=m.title+short(m.amount,1);
     alpha(Math.min(m.flash*5,1),()=>{
       const width=Math.min(195,p.raster(msg,14,ivory,true).width+14);
       panel(xx-width/2,yy-12,width,24,'#1b132ee6',4);
       label(msg,xx,yy,14,m.amount<0?red:mint,'center',ink,true,width-8);
     });
   }
   if(m.shade>0)alpha(m.shade,()=>box(36,77,468,337,red));
 }
 function choices(a,m){
   alpha(.74,()=>box(36,77,468,337,ink));
   label('第 '+(a.step/6)+' 区通过！选择一张强化牌',270,112,17,gold,'center',ink,true);
   for(let n=0;n<3;n++){
     const k=a.options[n],card=R.cards[k],x=45+n*151,id='pickCard'+n;
     const hot=zone(id,x,146,147,198),y=hot?140:146;
     edge(x,y,147,198,hot,7);inset(x+5,y+5,137,187,['#3f305f','#264156','#58354d'][n]);
     keycap(x+11,y+12,String(n+1),18,hot);
     icon(card[1],x+48,y+14,51);
     for(const d of [26,118])sparkle(x+d,y+39,3,gold);
     label(card[0],x+74,y+80,14,gold,'center',ink,true);
     label(card[2],x+74,y+106,11,ivory,'center',null,false,135);
     label(card[3],x+74,y+125,11,ivory,'center',null,false,135);
     modalButton(id,x+12,y+148,123,36,'带上它',hot?'honey':'teal');
   }
   label('下一站  ·  '+R.regions[a.step/6]+'     点击或按 1 / 2 / 3 选择',270,375,12,ivory,'center',ink,true);
 }
 function side(a,m){
   const goal=R.caps[a.mode],z=Math.min(1,a.balls/goal);
   edge(532,63,250,78,true);panel(537,68,240,66,'#362445',4);
   icon('run',544,71,28);
   num(short(a.balls,2),578,78,2,gold);
   modalButton('rushExit',685,71,86,28,'暂存离开','purple');
   label('目标 '+short(goal),547,112,11,ivory,'left',ink,true);
   bar(623,105,146,16,z,z>=1?'green':'honey');
   if(z<1)num((z>0&&z<.01?'<1':Math.floor(z*100))+'%',695,109,1,ivory,'center');
   if(z>=1)label('已达标',696,112,10,white,'center',ink,true);
   art('panel',532,148);
   const x=545,y=159;
   label(a.phase==='pick'?'下一排预览':'本排通过后',x+1,y+10,13,gold,'left',ink,true);
   icon('heart',x+130,y,20);label('护盾 '+a.shield,x+219,y+10,12,ivory,'right',ink,true);
   const row=m.rows[a.step];
   for(let i=0;i<3;i++){
     const yy=y+25+i*35,q=R.result(a,row,i,true),sel=a.lane===i;
     const over=a.phase==='road'&&zone('raceLane'+i,x,yy,224,33);
     inset(x,yy,224,33,sel?'#57414c':over?'#412d51':'#261f36',sel?gold:'#704963');
     if(sel)stroke(x+1,yy+1,222,30,gold);
     keycap(x+6,yy+8,String(i+1),17,sel);
     const c=paint[q.gate.kind];
     num(gateText(q.gate),x+64,yy+9,2,c,'center',ink);
     num('→',x+107,yy+12,1,ivory,'center');
     const txt=q.gate.kind==='bag'?'随机 1～4 倍':short(q.amount,2);
     if(q.gate.kind==='bag')label(txt,x+167,yy+16,12,gold,'center');
     else num(txt,x+167,yy+9,p.width(txt,2)<95?2:1,q.shielded?lavender:q.amount<a.balls?red:mint,'center');
   }
   label('连续增长 '+a.combo+' 排',x+3,y+145,12,a.combo?mint:dim,'left',ink,true);
   label('最佳选择 '+a.perfect+' 次',x+220,y+145,12,ivory,'right',ink);
   box(x+1,y+163,220,1,'#825f75');
   label('本局强化',x+3,y+180,12,ivory,'left',ink,true);
   label('每 6 排选一张',x+219,y+180,11,dim,'right');
   for(let j=0;j<5;j++){
     const xx=x+2+j*45,yy=y+194,v=R.cards[a.picks[j]];
     inset(xx,yy,40,40);
     if(v){icon(v[1],xx+3,yy+2,34);zone('noop',xx,yy,40,40,v[0]+' · '+v[2]+v[3],false)}
     else num('+',xx+20,yy+12,2,muted,'center');
   }
   label(a.balls>=goal?'继续跑完就能领奖！':'主厂正在后台生产',x+112,y+248,11,mint,'center');
   panel(11,431,779,18,'#251c36f0',3);
   label('鼠标选道  ·  1 / 2 / 3 选道或选牌  ·  A / D 换道  ·  P 暂停  ·  J 暂存',23,440,11,ivory);
   label('过门前仍可换道',769,440,11,gold,'right',ink);
 }
 function candyShop(){
   const v=game.s.rush,[x,y,w]=windowFrame('糖果车库','candy',555,377);
   icon('candy',x+w-162,y-40,26);num(short(v.candy),x+w-132,y-33,2,gold);
   for(let i=0;i<3;i++){
     const [name,sym,info,costs]=R.workshop[i],yy=y+70*i,lv=v.shop[i],cost=costs[lv];
     inset(x,yy,w,65);
     icon(sym,x+7,yy+12,41);
     label(name,x+56,yy+17,14,gold,'left',ink,true);
     num('LV.'+lv+'/'+costs.length,x+149,yy+14,1,mint);
     label(info,x+56,yy+43,12,ivory,'left',null,false,w-230);
     modalButton('candyBuy'+i,x+w-145,yy+12,134,40,!cost?'已满级':v.active?'先跑完本局':cost+' 糖果','honey','candy',!cost||!!v.active||cost>v.candy);
   }
   label('各档最高楼层',x+1,y+224,12,ivory,'left',ink,true);
   for(let i=0;i<3;i++)label(R.modes[i]+'   '+v.stacks[i]+' / 18',x+130+131*i,y+224,12,colors[i],'left',ink,true);
   label('每档首次闯过 9 层、18 层可得 1、2 星砂。',x+2,y+249,11,dim);
   modalButton('rushMenu',x+w-171,y+263,171,37,'选择赛道','green','run');
   modalButton('close',x,y+263,124,37,'回到游戏','purple');
 }
 function tower(a,m,t){
   const f=a.tower,h=f.i,full=h===18,timer=a.time/R.towerTime(a),col=colors[a.mode];
   const laneX=j=>129+141*j;
   const base=game.s.prefs.motion?m.age:0;
   const thump=game.s.prefs.motion&&m.flash>.46?Math.sin(m.flash*91)*(m.flash-.44)*12:0;
   const shade=['#ff7794','#7cf4a0','#db89ff','#8cdcff','#ffc856','#fcc2dd'];
   if(!full&&!f.lost)zone('raceField',36,77,468,337);
   clip(36,77,468,337,()=>{
     art('tower'+a.mode,36,77);
     if(h<18){
       const slide=Math.min(1,Math.max(0,timer));
       const y0=222+Math.min(1,slide*1.9)*32;
       for(let row=3;row>=0;row--){
         if(h+row>=18)continue;
         const y=y0-row*59+thump;
         for(let j=0;j<3;j++){
           const q=R.candy(a,h+row,j),x=laneX(j);
           const focus=row===0&&a.lane===j,afford=f.left>=q.cost;
           if(!row&&q.type===0)glow(x-60,y-4,120,47,mint,.85,8);
           alpha(row?Math.max(.38,.84-row*.13):1,()=>{
             if(focus)panel(x-65,y-5,131,54,white,6);
             slice('bonbons',q.cracks*96,q.style*36,96,36,x-61,y,122,44);
             const text=short(q.cost),size=p.width(text,2)<104?2:1;
             panel(x-46,y+8,92,24,ink+'cb',3);
             num(text,x,y+20-size*3.5,size,!row&&!afford?a.shield?lavender:red:white,'center',ink,1);
             if(!row){
               if(q.type===0){icon('leaf',x-61,y-7,23);sparkle(x-49,y-2,3,white)}
               panel(x+16,y+30,47,19,ink,3);icon('candy',x+17,y+30,19);
               num('+'+q.prize,x+39,y+36,1,gold);
             }
           });
         }
       }
       const x=laneX(m.x);
       for(let j=0;j<3;j++){
         const xx=laneX(j);
         panel(xx-18,307,36,18,ink,3);
         keycap(xx-10,309,''+(j+1),20,a.lane===j);
       }
       tick(x,315+Math.sin(base*4)*3,6,white,'u');
       const spread=Math.min(99,Math.ceil(9*Math.log10(f.left+1))+6);
       for(let i=0;i<spread;i++){
         const portion=(i/spread+.55*base)%1,dx=25+30*portion;
         const px=x+Math.cos(i*3.112+base)*dx;
         const py=353-portion*49+Math.sin(i*51+base)*5;
         slice('collection',(i%3?27+a.mode:game.s.skin)*20,i%2*20,20,20,px-7,py-7,14,14);
       }
       art('cart',x-39,349+thump,78,42);
       cat(game.s.cat,Math.floor(3*base)%2,true,x-25,328+thump,50);
       const numText=short(f.left,2);
       panel(x-57,380,114,26,ink,4);num(numText,x,385,p.width(numText,2)<102?2:1,gold,'center',ink,1);
     }
     for(const part of m.towerBurst){
       const c=shade[part.color];
       if(part.life>.40)sparkle(part.x,part.y,3,c);else box(part.x,part.y,5,4,c);
     }
     if(m.flash>.075&&m.sweet){
       const xx=m.breakX-36,yy=230-(.7-m.flash)*97;
       panel(xx,yy,72,25,ink,3);icon(m.usedShield?'heart':'candy',xx+2,yy+2,21);num('+'+m.sweet,xx+28,yy+6,2,gold);
     }
     if(a.count>.05||full||f.lost){
       panel(73,149,394,65,'#211931f5',6);
       label(full?'登顶！18 层全部打通':f.lost?'弹珠用完啦 · 达到 '+h+' 层':'糖果塔！用弹珠撞开糖块',270,168,16,gold,'center',ink,true);
       label(full||f.lost?'本局获得 '+f.bonus+' 颗糖果':'选带叶子的薄糖更省珠，厚糖奖励更高',270,194,12,ivory,'center',ink);
     }
   });
   art('frame',19,63);
   panel(105,58,330,22,ink,4);
   label('糖果塔   ·   '+(full?'彩虹塔顶':R.flavors[Math.floor(h/3)])+'     '+h+' / 18 层',270,68,13,ivory,'center',ink,true);
   bar(146,410,248,18,full||f.lost?1:timer,'honey');
   edge(532,63,250,78,true);
   panel(537,68,240,66,'#362445',4);
   icon('candy',544,70,31);
   num('+'+f.bonus,584,78,2,gold);
   modalButton('rushExit',685,71,86,28,'暂存离开','purple');
   label('冲线 '+short(a.balls,2)+' 颗',547,113,12,col,'left',ink,true,153);
   label(a.balls>=R.caps[a.mode]?'已达标':'已完赛',763,113,12,ivory,'right',ink,true);
   art('panel',532,148);
   const x=545,y=159;
   label('选一块撞开',x+1,y+10,13,gold,'left',ink,true);
   icon('heart',x+142,y+1,18);label('护盾 '+a.shield,x+218,y+10,12,ivory,'right',ink,true);
   if(!full)for(let i=0;i<3;i++){
     const yy=y+26+42*i,s=R.candy(a,h,i),sel=i===a.lane;
     const hot=zone('raceLane'+i,x,yy,222,39,'');
     inset(x,yy,222,39,sel?'#574145':hot?'#48344d':'#251e38',sel?gold:'#875977');
     keycap(x+5,yy+12,String(i+1),18,sel);
     label(['薄糖','夹心','厚糖'][s.type],x+30,yy+19,12,s.type===0?mint:ivory,'left',ink,true);
     label(f.left>=s.cost?'−'+short(s.cost):a.shield?'用护盾':'珠子不足',x+106,yy+19,12,f.left>=s.cost?ivory:a.shield?lavender:red,'center',ink,true,72);
     icon('candy',x+151,yy+7,24);num('+'+s.prize,x+198,yy+15,1,gold,'center');
   }
   else{icon('crown',x+71,y+40,75);label('整座糖果塔都归你啦！',x+112,y+133,13,gold,'center',ink,true)}
   label('弹珠不够时，自动消耗 1 层护盾。',x+5,y+171,11,ivory);
   label('过塔不影响冲线分数与达标奖励。',x+5,y+193,11,dim);
   modalButton('rushFast',x+1,y+212,221,39,'自动走薄糖并结算','teal','flag');
   panel(11,431,779,18,'#251c36f0',3);
   label('鼠标或 1 / 2 / 3 选道   ·   空格立即冲层   ·   J 暂存飞车   ·   P 暂停',23,440,11,ivory);
   label('收集糖果，升级车库',770,440,11,gold,'right');
 }
 function road(t){
   const a=game.s.rush.active,m=game.race,d=Math.floor(a.step/6);
   if(a.phase==='tower'){tower(a,m,t);return}
   if(a.phase==='road')zone('raceField',36,77,468,337);
   clip(36,77,468,337,()=>{
     roadbed(a,m);
     hoops(a,m);
     convoy(a,m);
     for(let i=0;i<3;i++){
       const x=xpos(i,283),sel=a.lane===i;
       panel(x-34,389,68,19,ink,3);
       label((i+1)+'  '+paths[i]+'道',x,398,11,sel?gold:dim,'center',ink,true);
     }
     if(a.count>.05&&a.phase==='road'){
       panel(132,233,276,30,'#201630ee',3);
       label(a.step===0?'开局只有 1 颗，试试左道的 +12！':'准备出发！移动鼠标或按数字键选道',270,248,13,gold,'center',ink,true);
     }
     if(a.phase==='pick')choices(a,m);
   });
   art('frame',19,63);
   panel(111,58,318,21,ink,3);panel(113,60,314,15,'#563858',2);
   label(R.modes[a.mode]+'  ·  '+R.regions[d]+'    第 '+(a.step+1)+' / 36 排',270,68,12,ivory,'center',ink,true);
   panel(138,410,264,19,ink,3);
   for(let j=0;j<6;j++){
     const x=143+j*43;
     bar(x,413,38,12,a.phase==='pick'||j<a.step%6?1:j>a.step%6?0:a.time/R.speed(a),j===a.step%6?'honey':'teal');
   }
   side(a,m);
 }
 return {menu,result,road,abandon,candyShop};
}
return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryRushView;
