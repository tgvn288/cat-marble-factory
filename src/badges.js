/* The stamp album only reads persistent statistics. Earned stamps survive
   a rebuild, a respec and future changes to the player's equipment. */
const FactoryBadges=(()=>{
'use strict';
const themes=[
 ['柑橘汽水',0,'citrus','#ff7945','#ffdc58','橘子擦得锃亮的第一台机器。'],
 ['薄荷花园',3,'leaf','#26d594','#b7ff89','叶子顺着轨道，爬上了车顶。'],
 ['樱花邮局',7,'heart','#ff639b','#ffced3','小车把春天送到每一扇门前。'],
 ['鲸歌海港',12,'shell','#3baefc','#84fffa','在潮汐声里打捞一枚旧贝壳。'],
 ['极夜星云',18,'orbit','#b978ff','#ffa4f4','沿紫色的星轨开到银河尽头。'],
 ['雪国列车',25,'snow','#70d0ff','#edffff','每一颗弹珠都是没融化的雪。'],
 ['霓虹电台',32,'disc','#ff5da7','#61ffdd','让粉色与青色一起踩着鼓点。'],
 ['赤金王座',40,'crown','#ff5145','#fff176','灯亮起时，轮班的猫也能当国王。'],
 ['琉璃彩虹',48,'diamond','#76fffe','#ffee88','每张贴纸，都替彩虹留住一种颜色。'],
 ['风车草原',52,'leaf','#73da55','#fff586','草丛里的铃铛声，一直跟到了车间。'],
 ['深夜特急',56,'post','#588bf8','#ffb451','夜班交接前，记得取走窗台上的信。'],
 ['珊瑚假日',60,'citrus','#ff7969','#67fff1','趁海风还凉，去捡两枚橙色贝壳。'],
 ['熔岩工坊',65,'factory','#fb483d','#ffd449','一锤一颗，滚烫的弹珠落进铜槽。'],
 ['星辉王都',72,'starbit','#966fff','#fff168','第十三下钟声敲响，车间里下起星星。'],
 ['猫爪庆典',80,'blossom','#ff549e','#ffd674','全员到齐，满城的花灯都亮起来了。'],
 ['星轨货站',85,'train','#49b1d4','#ffc969','铜笛一响，星铁装满了第三节车厢。'],
 ['月下信使',92,'foil','#8b7bf6','#82ffc8','送往月亮的信会盖上一对翅膀。'],
 ['极光旅团',100,'beacon','#30cfbf','#efffff','穿过最后一片雪原，天边有绿光等你。'],
 ['黄铜汽轮',108,'gear','#ffac49','#7effda','早班汽笛响了，第一炉钢水亮得像太阳。'],
 ['星穗花田',116,'heart','#ff88c7','#ffeda3','麦穗鼠给每一辆小车都别上了花。'],
 ['天穹钟楼',124,'pulse','#5691ff','#fff08e','钟摆轻轻一晃，十二扇窗一齐亮起。']
];
const groups=['生产','改造','猫镇','伙伴','挑战','远行','分厂','纸牌','远征','工坊','补给','悬赏','奇遇','园区','星灵','巨像'];
const sum=a=>a.reduce((t,n)=>t+n,0),types=a=>a.filter(n=>n>0).length;
const goals=[
 ['初次开工','接住 100 颗弹珠','burst',100,s=>s.stats.balls,'factory'],
 ['金色脚印','接住 50 颗金珠','gold',50,s=>s.stats.gold,'factory'],
 ['叮叮当','触发一次金珠雨','bell',1,s=>s.stats.showers,'factory'],
 ['满天星斗','触发 500 次特殊弹簧','star',500,s=>s.stats.stars,'factory'],
 ['猫爪快递','收下 5 个飞行礼物','gift',5,s=>s.stats.visitors,'factory'],
 ['火力全开','开启 20 次狂热','power',20,s=>s.stats.fevers,'factory'],
 ['弹珠瀑布','接住 100 万颗弹珠','split',1e6,s=>s.stats.balls,'factory'],
 ['小镇首富','累计赚到 1 兆金币','coin',1e12,s=>s.earned,'factory'],
 ['螺丝学徒','购买 10 次升级','wrench',10,s=>s.stats.buys,'factory'],
 ['猫爪签名','交付 10 项委托','book',10,s=>sum(s.missions),'jobs'],
 ['解放双爪','研究自动采购','auto',1,s=>s.lab[4],'lab'],
 ['发明日记','解锁 6 个改造零件','gear',6,s=>s.unlocked,'mods'],
 ['弹钉试验','触发 3 种弹钉配件','pin',3,s=>types(s.plugs.hits),'plugs'],
 ['彩色糖衣','发射 100 次彩珠','recipe',100,s=>s.recipe.launched,'recipe'],
 ['点灯师','同时点亮 7 个星图节点','orbit',7,s=>types(s.sky.levels),'skyMap'],
 ['精益求精','研究等级合计达到 30','lab',30,s=>sum(s.lab),'lab'],
 ['河畔新家','建好第一座建筑','town',1,s=>sum(s.village.levels),'town'],
 ['嘎嘎两声','合成一次发条玩具','key',1,s=>s.toys.joins,'toys'],
 ['水手来信','收取首批船货','carticon',1,s=>s.village.sent,'town'],
 ['调皮发条','释放 8 次发条技能','clock',8,s=>s.toys.used,'toys'],
 ['敲敲糖晶','敲碎 200 块矿石','shard',200,s=>s.mine.broken,'mine'],
 ['满城灯火','猫镇繁荣度达到 18','town',18,s=>sum(s.village.levels),'town'],
 ['地下展览馆','集齐 6 种守护兽化石','geode',6,s=>types(s.mine.fossils),'mine'],
 ['大发明家','合成 10 级发条玩具','gear',10,s=>s.toys.best,'toys'],
 ['圆滚滚','孵出第一个跟班','egg',1,s=>types(s.hatch.ranks),'egg'],
 ['一起吃饭','招待一桌巨喵客人','bowl',1,s=>s.diner.servings,'diner'],
 ['第一份信任','一位工头好感达到 3 心','heart',260,s=>Math.max(...s.team.bond),'cats'],
 ['花式煎蛋','有 3 个三星跟班','gold',3,s=>s.hatch.ranks.filter(v=>v===3).length,'egg'],
 ['甜点大厨','食堂累计收集 12 颗星','cookie',12,s=>sum(s.diner.best),'diner'],
 ['金牌搭档','一位工头好感达到 5 心','heart',1280,s=>Math.max(...s.team.bond),'cats'],
 ['团圆饭','结识全部 18 位工头','fish',18,s=>s.seen+s.nightSeen+s.seaSeen+3,'cats'],
 ['挤一挤','孵出全部 18 个跟班','egg',18,s=>types(s.hatch.ranks),'egg'],
 ['第一枚代币','完成一场街机挑战','arcade',1,s=>s.stats.rounds,'arcade'],
 ['街机常客','四台街机都拿到星星','cup',4,s=>s.records.filter((n,i)=>n>=[260,390,5,680][i]).length,'arcade'],
 ['投币高手','任一街机挑战拿到三星','star',1,s=>s.records.filter((n,i)=>n>=[730,900,12,2150][i]).length,'arcade'],
 ['小小车手','跑完一场倍率飞车','run',1,s=>s.rush.runs,'rushMenu'],
 ['弯道超车','倍率飞车达到 12 连击','speed',12,s=>s.rush.topChain,'rushMenu'],
 ['冲破终点','倍率飞车两种速度达标','flag',2,s=>s.rush.best.filter((n,i)=>n>=[5e5,5e7,5e9][i]).length,'rushMenu'],
 ['车票收集家','一次快车集齐 12 张票','ticket',12,s=>s.rail.best,'rail'],
 ['夜班司机','完成 4 条列车线路','train',4,s=>types(s.rail.runs),'rail'],
 ['下一站见','解锁下一座车间','map',1,s=>s.unlocked,'showMap'],
 ['旅途开始','完成第一次扩建','rebuild',1,s=>s.cycle,'showMap'],
 ['十八张车票','修复猫爪站，读完 12 封信','train',12,s=>s.rail.chapter,'rail'],
 ['乘着风','在空岛拿到一颗星','island',1,s=>sum(s.isles.best),'isles'],
 ['巡回三班','日班、夜班、海班全部达标','beacon',3,s=>types(s.sky.done),'showMap'],
 ['星空领航','累计获得 100 星砂','starbit',100,s=>s.sky.total,'skyMap'],
 ['云海尽头','通过全部 12 座空岛','island',12,s=>types(s.isles.best),'isles'],
 ['星河旅人','空岛累计拿到 30 颗星','diamond',30,s=>sum(s.isles.best),'isles'],
 ['亮起招牌','开张第一家连锁分厂','factory',1,s=>types(s.industry.lv),'industry'],
 ['第一位店长','分厂总等级达到 15 级','auto',15,s=>sum(s.industry.lv),'industry'],
 ['虹光样品','发射 50 组虹光珠','rainbow',50,s=>s.industry.prisms,'industry'],
 ['机台老手','装上 6 项永久专精','wrench',6,s=>types(s.talents.pick),'talents'],
 ['千件出货','包装厂累计送出 1000 件货物','parcel',1000,s=>s.belts.boxes,'packing'],
 ['冲上云霄','主厂超频合计 10 级','speed',10,s=>sum(s.industry.over),'overclock'],
 ['夜市一条街','开满 6 家夜班分厂','balloon',6,s=>types(s.industry.lv.slice(6,12)),'industry'],
 ['三班连锁','开设所有 18 家分厂','crown',18,s=>types(s.industry.lv),'industry'],
 ['摊开三张','在主厂选择第一次强化','cards',1,s=>s.draft.record,'draft'],
 ['一脉相承','扩建时成功传承一张强化牌','rebuild',1,s=>Number(s.draft.inherited),'draftLineup'],
 ['多彩收藏','获得 12 种主厂强化牌','book',12,s=>types(s.draft.found),'draftShelf'],
 ['按时送到','完成第一站快递','post',1,s=>s.cards.top,'cardRoom'],
 ['快递好手','累计打出 60 张快递牌','parcel',60,s=>s.cards.played,'cardRoom'],
 ['陈列架','收集 12 件快递遗物','treasure',12,s=>types(s.cards.found),'cardRoom'],
 ['纸上星光','累计解锁 40 种快递牌','foil',40,s=>types(s.cards.seen),'cardRoom'],
 ['满载而归','用 3 支不同的快递队通关','flag',3,s=>types(s.cards.clear),'cardRoom'],
 ['初来草原','打赢首场远征战斗','leaf',1,s=>s.quest.cleared,'quest'],
 ['鹿角留念','通过第一张远征地图','map',10,s=>s.quest.cleared,'quest'],
 ['远征牌库','在远征中选到 18 种祝福','cards',18,s=>types(s.quest.found),'quest'],
 ['全队平安','从地图第一关起全员存活通关','heart',1,s=>s.quest.perfect,'quest'],
 ['猎手手记','击败 28 种怪物','book',28,s=>types(s.quest.book),'quest'],
 ['群星试炼','三路星夜试炼各通过 1 层','star',1,s=>Math.min(...s.quest.trials),'quest'],
 ['星环来客','通过远征 12 张地图','orbit',120,s=>s.quest.cleared,'quest'],
 ['还想再走走','在无尽远征中再通过 20 关','beacon',140,s=>s.quest.cleared,'quest'],
 ['一日铁匠','打造第一件套装部件','wrench',1,s=>s.quest.crafted,'quest'],
 ['宝石切工','在远征中合成 10 颗宝石','diamond',10,s=>s.quest.merged,'quest'],
 ['淬火','累计锻炼装备 20 次','power',20,s=>s.quest.forged,'quest'],
 ['伴我同行','培养 3 位至少 2 星的伙伴','heart',3,s=>s.quest.cats.filter(c=>c.star>=2).length,'quest'],
 ['重逢','解锁全部 18 位远征伙伴','gift',18,s=>s.quest.cats.filter(c=>c.open).length,'quest'],
 ['鲜花满车','用 6 辆不同花车完成巡演','blossom',6,s=>types(s.tour.scores),'tour'],
 ['河边收藏家','钓到 12 种鱼','angler',12,s=>types(s.pond.caught),'pond'],
 ['第十九位乘客','乘坐一次猫爪站的末班车','train',1,s=>s.festival.visits,'rail'],
 ['汽笛声声','补给列车首次抵达车站','train',1,s=>sum(s.supply.sent),'supply'],
 ['站长学徒','鸣笛加速 5 次','bell',5,s=>s.supply.whistles,'supply'],
 ['甜味回执','补给站累计赚取 120 张车票','ticket',120,s=>s.supply.earned,'supply'],
 ['赶路的车轮','完成 12 次列车改造','wrench',12,s=>sum(s.supply.up),'supply'],
 ['从山到海','收到 6 张不同的车站明信片','post',6,s=>types(s.supply.sent),'supply'],
 ['大货仓','累计送达 100 趟','parcel',100,s=>sum(s.supply.sent),'supply'],
 ['极光特快','送一班车到极光终港','beacon',1,s=>s.supply.sent[11],'supply'],
 ['永不晚点','12 站各收齐前 3 枚站章','stamp',36,s=>sum(s.supply.sent.map(n=>Number(n>=1)+Number(n>=6)+Number(n>=20))),'supply'],
 ['揭榜','完成第一份悬赏订单','post',1,s=>s.cards.season.orders,'cardRoom'],
 ['邮差的骄傲','用悬赏合约完成三章','flag',1,s=>s.cards.season.wins,'cardRoom'],
 ['一封两送','同时签两份合约并通关','parcel',2,s=>s.cards.season.best,'cardRoom'],
 ['组合好手','同时签三份合约并通关','cards',3,s=>s.cards.season.best,'cardRoom'],
 ['银质火漆','将一枚邮徽提升到银档','stamp',2,s=>Math.max(...s.cards.season.medals),'cardRoom'],
 ['闪耀信箱','获得 3 枚金档及以上邮徽','gold',3,s=>s.cards.season.medals.filter(x=>x>=3).length,'cardRoom'],
 ['月下邮局','集齐 12 种不同的邮徽','foil',12,s=>types(s.cards.season.medals),'cardRoom'],
 ['首席信使','所有邮徽的等级之和达到 30','crown',30,s=>sum(s.cards.season.medals),'cardRoom'],
 ['沿途风景','在第 3 关或第 7 关遇到奇遇','map',1,s=>sum(s.quest.visits),'quest'],
 ['出发之前','保存两套队伍与策略方案','book',2,s=>s.quest.squads.filter(Boolean).length,'quest'],
 ['意外的惊喜','冒险路线成功 3 次','gem',3,s=>sum(s.quest.daring),'quest'],
 ['小小行囊','带回 6 件旅行纪念品','gift',6,s=>types(s.quest.souvenirs),'quest'],
 ['在路上','经历 12 种不同的奇遇','leaf',12,s=>types(s.quest.visits),'quest'],
 ['另一条路','在 10 种不同的奇遇中冒险成功','island',10,s=>types(s.quest.daring),'quest'],
 ['长路漫漫','累计完成 60 次奇遇','beacon',60,s=>sum(s.quest.visits),'quest'],
 ['归来时满天星','把纪念册里的 24 个位置填满','starbit',24,s=>types(s.quest.souvenirs),'quest'],
 ['第一张图纸','在工业园为远征猫定制一件装备','wrench',1,s=>s.mill.crafted,'millForge'],
 ['装车出发','打出装配牌并成功送达一单','parcel',1,s=>s.mill.parcels,'millPress'],
 ['九座烟囱','建成全部 9 座车间','factory',9,s=>s.mill.known?types(s.mill.lv):0,'mill'],
 ['星星落袋','让主厂发射 100 颗镀星弹珠','gold',100,s=>s.mill.shines,'millLab'],
 ['老街坊','给全部 18 位常客都送过货','heart',18,s=>types(s.mill.orders.rep),'millOrders'],
 ['金墨签名','永久强化全部 8 张装配牌','foil',8,s=>s.mill.prints.filter(n=>n>=2).length,'millPress'],
 ['百样裁缝','定制 36 种不同的套装部件','book',36,s=>types(s.mill.blueprints),'millForge'],
 ['满城蒸汽','工业园研究总等级达到 60','lab',60,s=>sum(s.mill.research),'millLab'],
 ['来自麦仓','遇到远征的第一只星灵','leaf',1,s=>s.quest.cleared,'spirits'],
 ['小小帮手','星灵累计施放 20 次技能','power',20,s=>sum(s.quest.spirits.list.map(p=>p.casts)),'spirits'],
 ['成长的印记','任意一只星灵升到 20 级','star',20,s=>Math.max(...s.quest.spirits.list.map(p=>p.level)),'spirits'],
 ['破茧','让一只星灵进化到第二形态','blossom',3,s=>Math.max(...s.quest.spirits.list.map(p=>p.rank)),'spirits'],
 ['暖烘烘的窝','在工业园研究星灵暖巢','heart',1,s=>s.mill.research[6],'millLab'],
 ['远行的伙伴','有 4 只星灵都在战场用过技能','flag',4,s=>s.quest.spirits.list.filter(p=>p.casts>0).length,'spirits'],
 ['星光蜕变','让一只星灵进化到最终形态','orbit',7,s=>Math.max(...s.quest.spirits.list.map(p=>p.rank)),'spirits'],
 ['全员合影','通过第 112 关，集齐 12 只星灵','camera',112,s=>s.quest.cleared,'spirits'],
 ['第一道裂缝','在讨伐中首次击破护甲','shard',1,s=>s.titan.breaks,'titan'],
 ['发条停转','首次击败一只巨像','gear',1,s=>s.titan.kills,'titan'],
 ['跟着光走','在弱点门命中 100 次','pulse',100,s=>s.titan.weakHits,'titan'],
 ['一气呵成','巨像讨伐单次连击达到 50','burst',50,s=>s.titan.topCombo,'titan'],
 ['水晶工坊','巨像成长节点合计 30 级','geode',30,s=>sum(s.titan.levels),'titan'],
 ['天穹报时','击败全部 12 种巨像','clock',12,s=>types(s.titan.book),'titan'],
 ['祝福成册','收集全部 20 种巨像祝福','cards',20,s=>types(s.titan.found),'titan'],
 ['三度钟鸣','连续推进至第三轮终点并取胜','crown',36,s=>s.titan.cleared,'titan']
];
const defaults=()=>({marks:goals.map(()=>false),style:0,seen:0,total:0});
const rank=n=>themes.filter(t=>t[1]<=n).length-1;
function update(s){
 const v=s.badges;
 for(let k=0;k<goals.length;k++)if(!v.marks[k]&&goals[k][4](s)>=goals[k][3]){
   v.marks[k]=true;v.total++;
 }
 return rank(v.total);
}
function load(src,s){
 const v=s.badges=defaults();
 v.marks=v.marks.map((_,i)=>src?.marks?.[i]===true);
 v.total=v.marks.filter(Boolean).length;
 const n=update(s);
 if(Number.isInteger(src?.style)&&src.style>=0&&src.style<=n)v.style=src.style;
 v.seen=Number.isInteger(src?.seen)?Math.min(n,Math.max(0,src.seen)):0;
 return v;
}
function tick(g){
 const before=rank(g.s.badges.total),next=update(g.s);
 if(next>before)g.send('newTheme',{k:next});
}
function apply(s,index){
 if(!Number.isInteger(index)||index<0||index>rank(s.badges.total))return false;
 s.badges.style=index;return true;
}
return {themes,groups,goals,defaults,rank,load,update,tick,apply};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FactoryBadges;
