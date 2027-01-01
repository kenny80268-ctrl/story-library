// The journal is separate from all reader saves. Re-reading never subtracts XP.
(() => {
'use strict';
const id='story-explorer-v1', dialog=$('journal'), pane=$('journalBody');
const levels=[0,15,45,90,150,230,330,450,600,760];
const ranks=['見習旅人','故事採集員','祕境嚮導','星光斥候','時空旅人','遠航船長','寶藏獵人','世界探險家','星河領航員','故事守護者'];
const spells={9:1,14:2,17:null,23:1,27:2,32:1,34:null,37:0,44:2,48:null,52:0,53:1,56:2,63:0,72:1,74:2,75:1};
const missions=[
 ['小小偵探','霧鎮怪奇事件簿','答對第 53 頁的推理選擇題',QUIZZES['mist/53'].questions.filter(q=>q.options).length,54,'🔍'],
 ['國字大師','國字咒術師','收齊 17 關的咒術和道具，分岔關任選一條路',17,80,'📜'],
 ['天才工程師','星際維修小隊','完成 17 個維修任務',17,80,'⚙️'],
 ['生存專家','無人島生存100天','收集 3 個不同結局',3,80,'🏝️'],
 ['恐龍博士','恐龍島','找齊 30 張恐龍圖鑑',30,64,'🦕'],
 ['時間聽眾','第零號月台','在車票簿找到 30 條線索',30,100,'🎙️'],
 ['雲海聽風者','國字咒術師Ⅱ','收集 16 枚觀測星',16,80,'🪽'],
 ['星光領航員','聖誕夜，鯨魚來敲窗','收集 16 枚星光徽章',16,80,'🐋'],
 ['戰術高手','熱血躲避球','收集 16 枚戰術徽章',16,80,'🏐']
];
let profile,xp,level,stars,canWrite;
const num=(x,cap)=>Number.isInteger(x)&&x>=0&&x<=cap?x:0;
const unique=(arr,lo,hi)=>new Set(Array.isArray(arr)?arr.filter(n=>Number.isInteger(n)&&n>=lo&&n<=hi):[]).size;
const label=(v)=>typeof v==='string'?[...v.trim()].slice(0,12).join(''):'';
function data(key){try{return readProgress(key)}catch{if(key===id)canWrite=false;return {}}}
const tasks=[['答對','題推理題'],['學會','種咒術'],['完成','個維修任務'],['解開','個結局'],['收集','張恐龍圖鑑'],['找到','條車票線索'],['收集','枚觀測星'],['收集','枚星光徽章'],['收集','枚戰術徽章']];
const groups={face:'角色',coat:'服裝',prop:'道具',place:'場景',move:'動作'};
const keys=Object.keys(groups);
// Each requirement is either a level or a separate reading / collection milestone.
const catalog={
 face:[['橘貓',1],['雪兔',1],['棕熊',2],['小恐龍',3],['星際機器人',5],['赤狐',7],['墨墨',['clues',0,18]],['旋風小將',1],['小發明家',1],['小鯨魚',['read',7,10]],['銀髮精靈',['earned',6,5]],['貓頭鷹',9]],
 coat:[['森林背心',1],['海軍領',1],['郵差外套',2],['星河披風',4],['極光太空衣',6],['金翼斗篷',8],['霧鎮雨衣',['clues',0,6]],['咒術師袍',['read',1,20]],['七號球衣',1],['工匠吊帶褲',['read',2,10]],['荒島探險服',['read',3,25]],['晨星禮服',['earned',7,8]]],
 prop:[['空手',1],['躲避球',1],['偵探放大鏡',['clues',0,3]],['星光法杖',['earned',1,1]],['向日葵',1],['藏寶圖',['earned',3,1]],['維修扳手',['earned',2,1]],['引路燈',['earned',7,1]],['巨葉傘',['earned',4,3]],['神祕車票',['earned',5,1]],['勝利旗',4],['金色信封',['read',1,80]]],
 place:[['星光松林',1],['夕陽球場',1],['霧鎮鐘樓',['clues',0,10]],['珊瑚海灣',['read',3,15]],['環星軌道',['read',2,20]],['恐龍山谷',['read',4,15]],['雲海浮城',['read',6,10]],['聖誕燈塔',['read',7,20]]]
};

// Slots are append-only. The four old inventory lists and their numeric IDs never move.
// A release needs a live shelf ID, an evidence rule and art, including its one-shot pose.
const kits=[
 {id:'dodgeball-s1',slot:0,name:'熱血躲避球',record:'dodgeball-s1-v1',page:52,scene:'飛來的白紋',
  names:['阿竹','十號球衣','白紋橘球','松風操場','穩穩接球'],line:'彎起手肘，把轉著白紋的橘球接進懷裡。',color:'#ffbb81'},
 {id:'christmas-whale-2026',slot:1,name:'聖誕夜，鯨魚來敲窗',short:'聖誕夜',record:'christmas-whale-2026-v1',page:45,scene:'燈光的節拍',
  names:['小漁','吊帶針織衫','觀察燈','燈塔圓窗','提燈暗號'],line:'亮、亮、停、亮。用小燈跟星點打招呼。',color:'#8de5ff'},
 {id:'chess',slot:2,name:'深海棋盤',record:'chess-v1',page:68,scene:'天元一手',
  names:['小葵','港邊雨衣','迷你棋盤','基隆港夜色','落子天元'],line:'把黑棋放在棋盤正中央，點亮回家的路。',color:'#80ebd9'},
 {id:'mist',slot:3,name:'霧鎮怪奇事件簿',short:'霧鎮',record:'story-library-v1',page:7,clue:true,scene:'會說話的門',
  names:['阿洛','偵探外套','月形鑰匙','鐘樓密門','三把鑰匙'],line:'照著刻號，依序轉動月亮、星星和太陽。',color:'#cfb8ff'}
];
const basics=[
 ['揮揮手',1,'抬起手揮兩下，再眨眨眼。'],
 ['送愛心',1,'雙手捧起一顆愛心，送給你。'],
 ['開心跳',3,'蹲低、起跳，伸直雙手歡呼！'],
 ['敬個禮',4,'站好、抬手，準備出發！']
];
catalog.move=basics.map(([title,lv])=>[title,lv]);
const ranksAtStart={face:12,coat:12,prop:12,place:8,move:4};
function ensemble(kit){return Object.fromEntries(keys.map(k=>[k,ranksAtStart[k]+kit.slot]))}
for(const kit of kits){
 if(kit.slot!==catalog.face.length-12||kit.names.length!==keys.length)throw Error('故事套裝編號錯誤');
 keys.forEach((k,j)=>catalog[k].push([kit.names[j],kit]));
}
// Only the actual released catalogue can introduce a theme. Never inspect preview cards.
function published(kit){
 return (typeof interactiveBooks!=='undefined' && Array.isArray(interactiveBooks) && interactiveBooks.some(b=>b.id===kit.id)) ||
        (typeof books!=='undefined' && Array.isArray(books) && books.some(b=>b.id===kit.id));
}
const itemKit=(k,i)=>i>=ranksAtStart[k]?kits[i-ranksAtStart[k]]:null;
const requirements=kit=>'《'+kit.name+'》'+(kit.clue?'解開第 '+kit.page+' 頁「'+kit.scene+'」':'讀過第 '+kit.page+' 頁「'+kit.scene+'」');

function haveKit(kit){return published(kit)&&profile.storyPrizes?.[kit.id]===1}
function freshPrizes(){
 return kits.filter(k=>haveKit(k)&&profile.seenPrizes?.[k.id]!==1);
}
function scanPrizes(old){
 const prizes=old.storyPrizes;
 const next=prizes && typeof prizes==='object'&&!Array.isArray(prizes)?{...prizes}:{};
 for(const kit of kits){
  if(!published(kit)||next[kit.id]===1)continue;
  const rec=data(kit.record);
  const seen=kit.clue?rec.mist?.investigation?.clues:rec.visited;
  if(Array.isArray(seen)&&seen.includes(kit.page))next[kit.id]=1;
  // Chess' existing tengen win also proves the player reached the themed scene.
  if(kit.id==='chess'&&!kit.clue){
   if(!Array.isArray(seen)){
    try{
     const earlier=JSON.parse(localStorage.getItem('chess-visited')||'[]');
     if(Array.isArray(earlier)&&earlier.includes(kit.page))next[kit.id]=1;
    }catch{}
   }
   const solved=data('chess-achievements-v1').tengen;
   if(typeof solved==='number'&&Number.isFinite(solved)&&solved>0)next[kit.id]=1;
  }
 }
 if(Object.keys(next).length)profile.storyPrizes=next;
}
function normalized(obj){
 if(!obj||typeof obj!=='object')return null;
 const look={...obj,move:obj.move===undefined?0:obj.move};
 return keys.every(k=>valid(k,look[k]))?look:null;
}
const motionTime=[1950,2450,1540,1810,2460,3750,2920,3800];
const poster=[.34,.51,.475,.47,.545,.438,.71,.535];

const defaultName='小小冒險家';
const nameOf=(k,i)=>catalog[k][i][0];
const describe=obj=>keys.map(k=>nameOf(k,obj[k])).join('、');
const valid=(k,i)=>Number.isInteger(i)&&i>=0&&i<catalog[k].length;
const copyLook=obj=>Object.fromEntries(keys.map(k=>[k,obj[k]]));
const same=(a,b)=>keys.every(k=>a[k]===b[k]);

// Only the journal's best reading and mission records can unlock a saved item.
function reason(k,i){
  const rule=catalog[k][i][1];
  if(rule && typeof rule==='object'&&!Array.isArray(rule))return haveKit(rule)?'':requirements(rule);
  if(typeof rule==='number')return level>=rule?'':'升到 Lv.'+rule+' 就能解鎖';
  const [type,b,total]=rule;
  const done=type==='clues'?(profile.mistClues||0):profile[type][b];
  if(done>=total)return '';
  const [verb,kind]=type==='read'?['讀滿',b===4?'幕':'頁']:type==='clues'?['找到','條線索']:tasks[b];
  return '《'+missions[b][1]+'》'+verb+' '+total+' '+kind+'（'+done+' / '+total+'）';
}
function locked(obj){return keys.filter(k=>reason(k,obj[k]))}
const canSave=obj=>!locked(obj).length;
const ownedList=k=>catalog[k].map((_,i)=>i).filter(i=>!reason(k,i));
function recent(looks){
  const list=[];
  if(Array.isArray(looks))for(const prior of looks){
    const obj=normalized(prior);
    if(obj && keys.every(k=>valid(k,obj[k])) && canSave(obj) && !list.some(x=>same(x,obj))){
      list.push(copyLook(obj));
      if(list.length===3)break;
    }
  }
  return list;
}
function gather(update=true){
  canWrite=true;
  const old=data(id);
  const mist=data('story-library-v1'), guozi=data('guozi-s1-preview-v1'), star=data('story-starcrew-01'),
    island=data('story-island-100-v1'), dino=data('story-dino-v1').adventure, zero=data('story-zero-v1');
  const cloud=data('guozi-s2-v1'),whale=data('christmas-whale-2026-v1'),ball=data('dodgeball-s1-v1');
  const progress=[mist.mist?.page,guozi.page,star.page,island.page,unique(dino?.seen,1,64),unique(zero.visited,1,100),unique(cloud.visited,1,80),unique(whale.visited,1,80),unique(ball.visited,1,80)];
  const results=[
    QUIZZES['mist/53'].questions.filter((q,i)=>q.options&&mist.quizzes?.['mist/53']?.[i]===q.correct).length,
    Object.entries(spells).filter(([p,c])=>c===null?[0,1].includes(guozi.answers?.[p]):guozi.answers?.[p]===c).length,
    medalIds.filter(k=>star.medals?.[k]===true).length,
    unique(island.adventure?.endings,0,2),
    unique(dino?.cards,0,29),
    Math.min(30,unique(zero.rail?.solved,1,99)),
    Object.entries({"6":1,"10":0,"14":2,"17":1,"22":2,"26":2,"33":0,"38":1,"45":0,"48":0,"52":2,"56":1,"62":2,"68":0,"71":1,"76":1}).filter(([n,a])=>cloud.answers?.[n]===a).length,
    Object.entries({"5":1,"9":0,"12":2,"18":0,"22":1,"29":2,"33":0,"38":1,"44":2,"46":0,"57":1,"59":2,"67":1,"68":0,"75":2,"77":1}).filter(([n,a])=>whale.answers?.[n]===a).length,
    Object.entries({"4":1,"10":2,"15":0,"20":2,"25":0,"28":1,"32":2,"37":1,"44":2,"49":0,"53":1,"57":0,"62":1,"68":2,"73":0,"77":1}).filter(([n,a])=>ball.answers?.[n]===a).length
  ];
  profile={...old,name:label(old.name),read:[],earned:[]};
  const found=Math.max(num(old.mistClues,18),window.mistCase?.count(mist.mist)||0);
  if(found)profile.mistClues=found;else delete profile.mistClues;
  stars=0;xp=found*5;
  missions.forEach(([,book,title,max,limit],i)=>{
    const read=profile.read[i]=Math.max(num(old.read?.[i],limit),num(progress[i],limit));
    const points=profile.earned[i]=Math.max(num(old.earned?.[i],max),results[i]);
    if(points===max)stars++;
    xp+=read+points*5+(points===max?40:0);
  });
  level=levels.filter(n=>xp>=n).length;

  scanPrizes(old);
  for(const k of keys)profile[k]=valid(k,old[k])&&!reason(k,old[k])?old[k]:0;
  profile.looks=recent(old.looks);
  if(update && (xp||profile.name||old.read||profile.storyPrizes) && JSON.stringify(old)!==JSON.stringify(profile))persist(profile);
}
function persist(record){
  if(!canWrite)return false;
  try{localStorage.setItem(id,JSON.stringify(record));return true}
  catch{canWrite=false;return false}
}

// Reusable portrait components. Draw in a common coordinate system so any
// character can wear any outfit and hold any of the handheld items.
const art=(()=>{
 'use strict';
 const ink='#25304a',ivory='#fff1d7',sun='#ffd266',teal='#3bd4c7';
 const path=(d,fill,stroke='none',w=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const line=(d,color=ink,w=3)=>path(d,'none',color,w);
 const oval=(x,y,rx,ry,fill,stroke='none',w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const dot=(x,y,r,fill,stroke,w)=>oval(x,y,r,r,fill,stroke,w);
 const rect=(x,y,w,h,r,fill,stroke='none',sw=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const group=(t,svg)=>'<g transform="'+t+'">'+svg+'</g>';
 const pair=svg=>svg+group('translate(240 0) scale(-1 1)',svg);
 const star=(x,y,size,fill=sun)=>group('translate('+x+' '+y+') scale('+size/10+')',path('M0-11Q1-2 9 0Q1 2 0 11Q-1 2-9 0Q-1-2 0-11',fill));
 const badge=(x,y,size,fill=sun)=>group('translate('+x+' '+y+') scale('+size/10+')',path('M0-11L3-4 10-3 5 2 6 10 0 6-6 10-5 2-10-3-3-4Z',fill));
 let serial=0;
 function paint(view,draw,cover=false){
  const defs=[],uid='aw'+(++serial)+'-';
  function shade(top,bottom,dir='v'){
   const id=uid+defs.length;
   defs.push('<linearGradient id="'+id+'" x2="'+(dir==='h'?1:0)+'" y2="'+(dir==='h'?0:1)+'"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+bottom+'"/></linearGradient>');
   return 'url(#'+id+')';
  }
  const art=draw(shade);
  return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" preserveAspectRatio="xMidYMid '+(cover?'slice':'meet')+'"><defs>'+defs.join('')+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>';
 }
 // Original characters from the published spreads. Foreground props share the same
 // geometry in the hand, inventory and action frames.
 const tagged=(id,s,extra='')=>'<g data-bone="'+id+'" '+extra+'>'+s+'</g>';
 const rest=(id,s)=>tagged(id,s,'opacity="0"');
 const moveTo=(x,y,s,k=1,r=0)=>group('translate('+x+' '+y+') rotate('+r+') scale('+k+')',s);
 function eyelid(x,y,shapes,r=8,c=ink){
  return '<g data-iris="'+x+' '+y+'">'+shapes+'</g><g data-lid="" opacity="0">'+line('M'+(x-r)+' '+y+'q'+r+' -9 '+r*2+' 0',c,3.4)+'</g>';
 }
 function storyFace(i,g){
  const sports=i===12,fish=i===13,kui=i===14;
  const edge=sports?'#28243a':fish?'#512933':kui?'#3e2433':'#402938';
  const hair=sports?g('#534251','#211e30'):fish?g('#6c3828','#331e2a'):kui?g('#39354a','#171d30'):g('#664536','#281f2b');
  const skin=g('#ffe3b7',faces[i]);
  const ovalHead=pair(oval(57,101,12,15,faces[i],edge,3.5)+line('M54 97q8 1 5 10','#ce7462',2.4))+
    path('M59 87Q58 42 121 41Q183 41 181 90L180 106Q177 143 120 146Q63 143 60 105Z',skin,edge,3.3);
  const peepers=eyes(94,101,sports?'#846050':kui?'#7e5230':'#854230')+blush(117)+pair(line('M85 86Q91 81 99 85',edge,3.3));
  const smile=path('M107 121Q119 124 132 120Q123 141 107 121Z','#824044',edge,2.6)+path('M113 126Q120 121 127 125Q121 132 113 126','#ffa19c');
  const contour=sports?
   path('M60 102Q40 94 45 75Q33 57 53 47Q60 25 80 33Q88 13 110 25Q129 9 145 26Q165 19 171 37Q194 36 191 56Q206 70 190 88L180 106L173 77Q154 82 147 60Q139 79 112 80L120 67Q105 81 81 77L84 67Q69 73 60 102Z',hair,edge,4):
   fish?path('M59 109Q34 60 69 37Q100 10 152 32Q206 49 178 109L155 68Q134 88 110 80L118 65Q99 82 81 80L83 69Z',hair,edge,3.5):
   kui?path('M61 107Q36 63 59 45Q93 15 142 25Q192 32 188 80L178 106L161 70 149 79 151 60Q136 79 112 82L121 67Q101 85 79 78L83 69Q64 86 61 107Z',hair,edge,3.5):
   path('M61 105L47 87 49 74 36 78 53 53 40 53 72 34 59 30Q86 18 107 28Q105 20 132 14L126 27Q154 18 178 29L165 35 198 57 183 59 196 78 184 75 178 104 164 70 151 80 147 63 112 85 121 63 88 82 93 66 74 76Z',hair,edge,3.5);
  if(sports) return ovalHead+contour+line('M58 55q6-12 19-9m11-6q9-7 16-1m25-5q8-6 18 2m13 9q13 0 15 12','#846353',4)+
   peepers+pair(oval(91,101,24,21,'#87ceff12','#203657',4.6)+line('M67 99l-11-5M74 93l8-6','#243a5a',4.1)+line('M72 100l10-10','#e9f8ff',2.4))+
   line('M115 100q5-5 10 0','#294267',4.3)+smile;
  if(fish) return path('M62 58Q34 78 43 119L32 131Q44 140 63 136L57 143H179L176 135 205 138Q193 129 195 103Q201 39 127 32Z',hair,edge,3.6)+ovalHead+contour+peepers+
   line('M108 120q11 12 24-1',edge,3.2)+
   path('M47 67Q50 15 116 16Q173 9 192 72Z',g('#f06e4e','#a72034'),'#6f2334',4)+
   line('M70 52Q74 30 88 27M94 57Q101 24 109 23M116 51L126 21M146 52L144 25M168 50L158 31','#ff9b69',3.5)+
   path('M45 56Q107 32 193 56L190 78Q121 58 48 79Q40 74 45 56Z',g('#fa6a48','#bc2c38'),'#782332',3.6)+
   Array.from({length:13},(_,j)=>line('M'+(51+j*11)+' '+(53+(j-6)**2*.22)+'l-2 14','#ff9672',2.6)).join('')+
   badge(164,58,10,'#ffe18c')+dot(95,10,11,'#ffddb1','#823435',2.8)+dot(93,7,6,'#fff2d9');
  if(kui)return path('M113 39Q147-7 179 19Q193 25 197 48Q201 73 224 66Q216 91 194 84Q211 95 219 90Q205 115 175 101Z',hair,edge,3.6)+
   line('M162 25Q179 24 185 46Q191 65 201 71','#626080',4)+line('M140 18l15 15','#ec6654',7)+
   ovalHead+contour+peepers+smile+path('M46 65Q109 26 191 59L188 72Q119 48 52 78Z','#239b9d',ink,3)+
   line('M113 46Q120 40 128 46','#216575',9)+pair(group('rotate(-10 91 46)',rect(63,30,51,32,15,'#44dcd2','#1c3649',3)+rect(68,34,41,24,11,g('#377c91','#143052'),'#cefffc',1.8)+line('M74 49l9-10m0 13 9-11','#9af3ef',3)));
  return ovalHead+contour+line('M66 53Q79 39 96 39M94 48L115 38M142 38L155 44','#94624b',4)+peepers+
   pair(dot(77,114,1.8,'#b56747')+dot(83,118,1.3,'#ae6d40'))+line('M109 120Q119 129 131 119',edge,3)+line('M113 102l-1 4','#db8f62',2.5);
 }
 function storyDetails(i,g,e,trim){
  if(i===12)return path('M80 146L118 164 158 144 164 204 76 204Z','#172c4c')+
   pair(path('M78 148Q83 173 93 204H76Z','#199693')+line('M80 150L101 207','#fbd45c',3))+
   line('M84 142L119 161 155 142M80 206H160','#ffcd54',4)+
   line('M101 174L108 168V194M101 194H114',ivory,5)+rect(122,169,16,25,6,'none',ivory,5)+badge(148,162,5,sun);
  if(i===13)return path('M78 167L162 167 165 208Q122 218 75 208Z',g('#468797','#22506b'),e,3)+
   pair(line('M88 139L93 176',e,14)+line('M88 139L93 176','#3e7685',9)+rect(85,157,15,12,3,sun,e,2)+dot(93,173,3,sun))+
   path('M100 180H140V194Q122 207 100 194Z','#5a9396','#183a58',2.5)+star(120,189,8,'#ffda80')+line('M80 205H160','#f6c984',2);
  if(i===14)return path('M91 142L149 142 135 212H104Z','#fff5df',e,2.5)+
   pair(path('M85 137L107 144 91 158 102 166 111 212 78 208Z','#ffc62b')+
    line('M88 143l9 33','#fff6b6',3)+rect(78,182,22,14,3,'#f5a526',e,1.8)+line('M79 184h20','#fff4b6',3))+
   line('M109 144Q118 178 132 144','#be8944',2)+path('M115 165q5-8 11 0l-5 7Z','#ffbd7e','#b16d32',1.7);
  return pair(path('M84 137L62 145 88 164 119 152 126 139Z','#f6b333','#523432',2.6)+
   line('M89 139l6 53','#203c4e',12)+line('M89 139l6 53','#3f645c',6)+rect(86,172,16,9,2,'#bbb6a2','#29364c',2))+
   line('M119 153v53',e,3)+rect(112,156,13,9,3,'#c79b47',e,2)+
   moveTo(141,186,rect(-17,-15,34,40,3,'#995439','#392432',2.7)+rect(-16,-14,7,38,1,'#6f3726')+rect(-5,-9,17,12,2,ivory)+line('M-2-5h11M-1-2h6','#ad7252',1.5),1,12);
 }
 const gameBall=g=>dot(0,0,27,g('#ffae50','#d74d21'),'#612e2d',3)+path('M-26-5Q1 8 26-8L26-2Q2 14-26 1Z','#fff2d9')+
  path('M-25 7Q-17 21 2 22Q14 22 24 10Q20 25 0 26Q-18 25-25 7','#932e2444')+line('M-17-11q6-10 19-10','#ffd889',3)+line('M-20 12Q4 22 24 7','#a43b24',1.2);
 function lantern(g,live=false){
  const brass=g('#ffe18a','#b86b25','h');
  const glow=dot(0,-30,47,'#ffcf471d')+dot(0,-30,32,'#ffd84646')+dot(0,-30,24,'#ffed8ab0')+
    dot(0,-30,16,g('#fffdeb','#ffd543'))+star(0,-30,18,'#fffef3')+
    Array.from({length:8},(_,j)=>group('rotate('+j*45+' 0 -30)',line('M0-54v-6','#ffe998',2.1))).join('');
  return line('M0-10v22',ink,12)+line('M0-10v22','#de9a40',6)+
   rect(-20,-52,40,45,5,brass,'#572e31',3)+rect(-12,-60,24,9,3,brass,'#582d2e',3)+
   pairLocal(line('M-21-45v29',ink,6)+line('M-21-45v29',sun,3))+
   dot(0,-30,19,brass,'#6f3c28',2.5)+dot(0,-30,14,g('#bf6830','#ffd361'),'#632923',2)+
   line('M-9-34q6-13 18 0','#fff8bf',3)+
   (live?rest('light',glow)+tagged('shutter',rect(-17,-48,32,36,3,g('#9f593c','#5e3428'),'#5a2d23',2.6)+rect(-14,-46,26,31,1,'none','#dd9861',1.4)+dot(-8,-31,2,'#f6c965')):dot(0,-30,14,'#fae0a6')+star(0,-30,10,'#fffaf3'));
 }
 function pairLocal(s){return s+group('scale(-1 1)',s)}
 function gridBoard(g){
  const grooves=Array.from({length:9},(_,j)=>line('M'+(-48+j*12)+' -48v96M-48 '+(-48+j*12)+'h96','#824c2e',1.4)).join('');
  const highlight=line('M-49 0h98M0-49v98','#ffefa4',3)+dot(0,0,16,'none','#fffcbd',2);
  return rect(-58,-47,116,117,5,'#8d543f','#482e32',3)+rect(-58,-58,116,116,6,g('#ffe5a9','#e8a45c'),'#543237',3)+grooves+
   [[0,0],[24,24],[24,-24],[-24,24],[-24,-24]].map(([x,y])=>dot(x,y,2.2,'#814925')).join('')+
   [[-3,-2],[2,-3],[1,3],[-2,1],[1,-2],[2,2],[-2,-2],[-3,1]].map(([x,y],n)=>dot(x*12,y*12,5.55,n%2?'#182641':'#fff9e1','#5f463a',1)+dot(x*12-1.3,y*12-2,1.4,'#ffffffa8')).join('')+rest('cross',highlight);
 }
 function keySign(i,scale=1){
  const col=['#97e9ff','#fbd780','#ff9a68'][i];
  let s=i===0?path('M4-10A11 11 0 1 0 10 7Q-6 9 4-10Z',col):i===1?[0,60,120].map(v=>group('rotate('+v+')',line('M0-10V10',col,3))).join(''):
   dot(0,0,5,col)+Array.from({length:8},(_,j)=>group('rotate('+j*45+')',line('M0-8V-11',col,1.8))).join('');
  return group('scale('+scale+')',s);
 }
 function keyArt(n,g){
  const gold=g('#ffedaa','#d88331','h');
  return path('M-4-20V13H9V6H4V3H10V-3H4V-24Z',gold,'#5d3134',2.8)+dot(0,-30,17,gold,'#59353a',3)+dot(0,-30,13,'#253451','#ac5f34',2)+moveTo(0,-30,keySign(n,.95))+Array.from({length:n+1},(_,j)=>line('M-4 '+(j*4-14)+'h8','#79482b',1.9)).join('');
 }
 function newObject(i,g){
  return i===12?moveTo(0,-20,gameBall(g),.99,20):i===13?lantern(g):i===14?group('translate(-2 -25)rotate(-12) scale(.49 .41)',gridBoard(g)):keyArt(0,g);
 }
 function storyBG(i,g,sky,stars,water,moon,cloud,ridge,house){
  const glow=(x,y,c,r)=>dot(x,y,r*2.2,c+'19')+dot(x,y,r*1.3,c+'44')+dot(x,y,r,c);
  const tower=group('translate(258 114)',path('M-12 0H12L24 132H-25Z','#f7eac8',ink,2.5)+path('M-15 25H15L18 46H-18ZM-20 78H20L21 98H-22Z','#cf5447')+rect(-16,-21,32,23,3,'#163156',ink,2)+path('M-22-21L0-37 22-21Z','#cb4844',ink,2)+line('M-22 2H22M0-36V-47',ink,3)+dot(0,-49,3,'#ffbd50')+rect(-5,57,10,14,3,'#334e70'));
  const harbor=sky+moon(90,71,24)+ridge(248,'#375079')+ridge(268,'#263962')+water('#145c76')+
    Array.from({length:54},(_,j)=>rect(j*49%325,244-j*3%17,3+j*5%6,3,1,j%4?'#ffc979':'#ffecd1')+line('M'+(j*49%325)+' '+(255+j*19%51)+'h'+(4+j%7),'#efdb8d88',1.5)).join('');
  if(i===8){
   const school=rect(0,114,320,158,2,'#fce9c6')+Array.from({length:3},(_,n)=>group('translate(0 '+(120+n*43)+')',rect(0,1,320,6,0,'#df8565')+
     Array.from({length:10},(_,j)=>rect(8+j*33,11,22,28,0,'#6f9cac','#f6d6ad',2)+line('M'+(19+j*33)+' 12v27','#cee2d6',2)).join('')+rect(0,34,320,6,0,'#ffe6c5'))).join('');
   const wall=line('M0 184H320M0 249H320','#376f81',4)+Array.from({length:14},(_,u)=>line('M'+(u*27)+' 183v70','#427984',2)).join('')+Array.from({length:31},(_,j)=>line('M'+(j*16-80)+' 184l60 65m-60 0 60-65','#a0cbd586',1)).join('');
   const leaves=Array.from({length:25},(_,u)=>dot((u*137+16)%350,(u*47)%62-21,13+u%12,['#389885','#207864','#93be64','#509e57'][u%4])).join('');
   return sky+cloud(263,101,.84)+school+Array.from({length:13},(_,j)=>dot(j*29,212-j%3*6,31,'#37846a')).join('')+
    rect(0,247,320,137,0,g('#218c94','#46b5ab'))+path('M33 256H287L350 362H-30Z',g('#e67b53','#ce4839'),'#fff3d8',4)+
    line('M0 318H320M160 257V362','#fff9de',3)+oval(160,318,73,27,'none','#fff8cf',3)+wall+
    path('M-10 273Q17 180 2-5H44Q12 106 82 30L103 20L42 99Q26 157 34 219L50 256Z','#634c42')+leaves+
    group('translate(0 93)rotate(-6)',path('M0-12Q175 40 343-3','none','#686055',2)+
     Array.from({length:12},(_,j)=>moveTo(j*29,12-((j-6)**2*.57),path('M-10 0H10L0 20Z',['#ffe08d','#f26250','#fff9d8','#39d1c4'][j%4]),1,j*1.3-9)).join(''))+
    Array.from({length:20},(_,n)=>oval(n*151%319,275+n*31%112,n*35%5+3,1.7,n%3?'#ffdf8780':'#fffae899')).join('');
  }
  if(i===9){
   const frame=dot(160,173,171,'none','#462b33',47)+dot(160,173,171,'none',g('#f2b963','#67352a'),37)+dot(160,173,155,'none','#ffe496',3)+dot(160,173,178,'none','#ffdc85',1.5)+Array.from({length:18},(_,j)=>group('rotate('+j*20+' 160 173)',dot(160,6,5,'#714230',ink,1.4)+dot(159,4,2,'#ffda81'))).join('');
   return rect(0,0,320,380,0,g('#382637','#6e392d'))+dot(160,173,158,g('#091d51','#438cb6'))+stars+moon(229,81,18)+
     path('M0 265L40 196 74 240 144 210 222 240 266 199 320 228V311H0Z','#192c53')+
     Array.from({length:29},(_,j)=>glow((j*139)%320,258-j%6*3,'#ffcb6c',2)).join('')+
     water('#164771')+frame+rect(0,314,320,70,0,g('#b16634','#552a29'))+line('M0 320H320M0 351H320M43 315L4 380M292 315L319 380','#3e1b2655',3)+
     pairLocalAt(path('M0 325Q27 306 42 275Q52 298 30 315L68 300 44 327Z','#227763','#133441',2)+dot(24,311,8,'#e34536')+dot(32,320,6,'#b22a36')+dot(17,325,7,'#ed6450'));
  }
  if(i===10)return harbor+tower+rest('harborLight',path('M258 104L-81-36V27L258 110Z','#fff2a67a')+glow(258,104,'#ffda88',9)+star(258,104,14,'#fffde6'))+
    path('M209 248L238 224 249 229 305 190 334 201V264Z','#192f46')+
    group('translate(31 227)',path('M-28 0H40L30 14H-21Z','#f3d48b',ink,2)+rect(-12,-16,37,16,2,'#edeccc',ink,2)+rect(-8,-12,26,7,1,'#25597e')+line('M0-16v-29m0 8 26 21','#eedcc0',2)+glow(0,-43,'#ffed9b',3))+
    path('M-8 321L331 298V390H-8Z',g('#9a6554','#382d3a'))+Array.from({length:7},(_,n)=>line('M0 '+(322+n*14)+'l330-23','#322b3b',2.3)).join('')+
    [23,298].map(x=>rect(x-10,260,20,79,6,'#664334',ink,3)+oval(x,261,10,5,'#c59063',ink,2)+line('M'+(x-10)+' 277h20m-20 5h20','#dfb377',4)).join('')+path('M24 280Q170 322 298 280','none','#d4ab6c',4);
  return sky+rect(0,0,320,380,1,g('#282253','#272439'))+
   Array.from({length:10},(_,n)=>group('translate('+(-35*(n%2))+' '+n*38+')',Array.from({length:6},(_,j)=>rect(72*j,0,70,36,3,j%3?'#3b4264':'#48466a','#202137',2)).join(''))).join('')+
   path('M57 343V143A103 103 0 0 1 263 143V343Z',g('#273858','#202041'),'#121831',33)+
   path('M57 343V143A103 103 0 0 1 263 143V343Z','none','#9c7244',5)+
   line('M160 43V337M60 186H260M61 299H260','#bd8959',4)+
   Array.from({length:13},(_,j)=>group('rotate('+(j*15-90)+' 160 143)',rect(146,16,28,19,2,'#655678','#282546',2))).join('')+
   [0,1,2].map((n)=>moveTo(115+n*45,90-(n%2)*21,dot(0,0,20,'#30365b','#dbab6a',2.4)+keySign(n,1.2))).join('')+
   pairLocalAt(group('translate(27 173)',rect(-11,-19,22,43,6,'#fdb85a','#131931',3)+path('M-16-17L0-36 16-17Z','#152140')+glow(0,1,'#ffcf74',12)+line('M-14 22h28m-14 1v31','#151c35',5)))+
   path('M0 314H320V380H0Z',g('#424466','#161f39'))+line('M0 341H320M0 366H320M62 314L14 380M258 314L306 380','#bebcff44',2);
 }
 function pairLocalAt(s){return s+group('translate(320 0) scale(-1 1)',s)}
 function eyes(x=94,y=102,color='#68402e'){
  return pair(eyelid(x,y,oval(x,y,8,11,ink)+oval(x,y+4,5.5,5,color)+dot(x-2.5,y-4,3,'#fff')+dot(x+2,y+2,1.3,'#fff')));
 }
 const smiles=line('M109 116Q114 124 120 116Q126 124 131 116',ink,2.8);
 const blush=(y=117)=>pair(oval(80,y,8,4,'#f987898f')+line('M77 '+(y+1)+'l2-3m3 3 2-3','#fff8',1.5));
 const nose=(y=112,color=ink)=>group('translate(120 '+y+')',path('M-5-2Q-6-5 0-5T5-2Q0 6-5-2Z',color));
 const faces=['#ffb052','#fff6e4','#c87b47','#60c5a0','#71c8dc','#ee7039','#363750','#995834','#ffcc99','#63ceef','#ffddbc','#c48962','#f9ad79','#ffb986','#fbb378','#f5a76d'];
 function face(i,g){
  if(i>=12)return storyFace(i,g);
  const head=(fill,stroke=ink)=>path('M55 93Q54 41 119 40Q184 39 185 93Q191 143 120 145Q49 144 55 93Z',fill,stroke,3.6);
  const tuft=path('M101 48Q98 36 90 32Q109 30 116 39Q124 28 135 30L128 41',faces[i],ink,3);
  const muzzle=oval(120,119,26,19,ivory);
  switch(i){
  case 0:case 6:{
   const black=i===6, fur=g(black?'#50516c':'#ffcf76',black?'#25283f':'#f0873d'),edge=black?'#192136':'#643b2d';
   const stripes=black?'#29283f':'#cd622f';
   return pair(path('M56 92L53 32Q53 21 63 24Q82 30 100 51Z',faces[i],edge,4)+path('M63 69L62 36 87 54Z',black?'#da8c9b':'#ff9787'))+
    head(fur,edge)+pair(path('M58 92L45 97 58 105 50 112 72 123',faces[i],edge,3))+
    path('M74 82Q62 64 67 56Q76 76 92 74M111 42Q119 79 129 42M88 46Q94 74 104 66L98 43M142 43Q136 76 153 53L153 48',stripes)+
    pair(path('M57 92l21 5-17 6M66 111l13-2-7 8',stripes))+
    (black?pair(eyelid(93,99,oval(93,99,14,16,'#ffcb55','#171825',2)+oval(93,98,6,13,'#312839')+dot(96,92,3.5,'#fff'),12,'#ffdf86'))+line('M76 79Q85 73 94 77','#898ba7',3)+star(152,81,5):muzzle+eyes(94,98,'#4b8d7a')+blush())+
    pair(line('M72 111l-24-3m26 9-21 6',black?'#a9aac7':'#663c32',2.3))+
    nose(113,black?'#f7a4a5':edge)+(black?line('M109 116Q114 124 120 116Q126 124 131 116','#f2cfbc',2.6):smiles);
  }
  case 1:return pair(group('rotate(-11 94 49)',oval(93,45,17,39,'#fff2de','#62475b',3.2)+oval(93,41,9,26,'#ffa999')+oval(91,35,4,15,'#ffcabd')))+
   path('M59 92Q54 50 120 50T181 92Q193 103 185 121Q174 146 120 145Q65 146 55 121Q47 105 59 92Z',g('#fffdf4','#ffecd1'),'#62475b',3.5)+
   path('M102 56L110 48 117 55 130 49 128 59','#fffdf4')+eyes(92,98,'#79384e')+blush(114)+
   pair(line('M84 79Q90 75 95 78','#bf806b',3))+rect(115,118,10,9,2,'white','#79475b',2)+smiles+nose(112,'#ca6469');
  case 2:return pair(dot(69,55,25,'#b56740','#59322e',4)+dot(69,55,15,'#643936')+dot(69,58,10,'#e29a75'))+
   head(g('#e6a566','#ae603d'),'#59322e')+muzzle+eyes(90,99)+pair(line('M82 80l11-1','#62382c',4))+oval(120,110,10,7,'#482b29')+oval(118,108,4,1.6,'#9e6650')+line('M120 116v4m-8 1q8 8 16 0','#482b29',3)+blush();
  case 3:return pair(path('M64 88L36 60 67 59 62 34 92 48 105 22 120 44V75Z',sun,'#30504b',3))+
   head(g('#8de4ad','#38b59d'),'#204e4b')+pair(path('M71 73Q56 58 64 44Q75 61 87 63Z',ivory,'#30504b',3))+
   eyes(88,86,'#318a6b')+oval(120,119,57,29,'#d7f3ac','#204e4b',3.4)+pair(oval(104,109,3.5,5,'#489178'))+
   line('M93 122Q120 134 147 122','#30504b',3.5)+path('M104 126l4 9 5-7m15 0 6 7 3-10','white','#30504b',1.7)+pair(dot(79,112,3,'#79ba7c'))+path('M111 54L120 63 129 54 120 48Z','#31ac8a');
  case 4:return line('M120 55V22',ink,7)+dot(120,19,10,sun,ink,3)+dot(117,16,3,'#fff')+
   pair(rect(39,80,25,41,11,'#4f86b0',ink,4)+rect(41,88,8,23,4,sun))+
   rect(52,47,136,98,33,g('#c3fdff','#65a8dd'),ink,4)+rect(60,58,120,76,28,'#3b779c')+rect(64,61,112,68,25,g('#305475','#11253e'),ink,3)+
   line('M77 80Q81 70 94 70','#87d1eb',3)+pair(eyelid(91,94,rect(85,82,13,25,6,teal)+rect(87,84,9,13,4,'#bcffff'),9,teal))+
   line('M110 110q10 11 20 0','#89ffe9',4)+pair(line('M77 114h11','#ff9893',4))+rect(102,50,36,6,3,'#eefdfa')+dot(120,139,3,sun);
  case 5:return pair(path('M55 84Q45 49 60 14L104 52Z','#3b3440',ink,3)+path('M62 73L66 34 92 58Z','#ec8d70'))+
   path('M120 42Q169 42 183 87L199 93 185 100 194 110Q163 140 120 146Q76 140 46 110L55 100 41 93 57 87Q69 42 120 42Z',g('#ffb353','#eb5f30'),'#68342c',3.6)+
   path('M51 107Q80 88 120 117Q159 88 189 107Q167 134 120 144Q71 134 51 107',ivory)+pair(line('M74 82L88 78','#68342c',4))+eyes(92,98,'#724438')+nose(114)+smiles+blush(113)+path('M109 59L120 80 131 59Z','#ffdb96');
  case 7:case 8:case 10:{
   const sporty=i===7,magic=i===10,skin=g(faces[i],sporty?'#b76a4a':magic?'#f8af8c':'#f49d72');
   const hair=sporty?g('#40354a','#231d30'):magic?g('#fffbea','#b4b8e6'):g('#9a4a42','#522637');
   const edge=sporty?'#342134':magic?'#404365':'#4b2839';
   const back=sporty?'':magic?pair(path('M66 57L41 88 55 85 43 116 60 114 51 136 87 128V69Z',hair,edge,3)):
    pair(dot(63,56,26,hair,edge,4)+path('M61 68Q31 72 42 123L35 136Q61 144 70 111Z',hair,edge,4)+path('M61 74L47 69 53 56 69 69Z',teal,edge,2));
   const fringe=sporty?path('M56 92Q40 78 52 61Q45 43 64 41Q66 22 89 31Q104 11 120 26Q140 10 153 30Q175 23 176 45Q196 51 186 73L180 94 163 69Q120 79 75 68L64 96Z',hair,edge,4)+
    path('M54 66Q120 47 185 66L184 81Q121 65 55 82Z','#fa6646',edge,3)+line('M56 74Q120 55 184 74','#fff5cc',4)+badge(121,64,8):
    magic?path('M60 94L45 69 53 62 44 53 69 49 57 37 94 36Q105 23 128 20L120 32 155 25 149 35Q178 33 193 62L181 59 189 84 179 97 165 72 152 82 154 57 116 83 122 62 84 85 91 64Z',hair,edge,3.5)+
    star(161,50,13,'#17bfc7')+star(161,50,6,'white'):
    path('M60 103Q39 58 78 33Q123 6 168 40Q197 58 179 102Q166 96 155 64Q126 85 103 80L111 68Q91 83 76 82L66 105Z',hair,edge,3.5)+
    line('M64 65Q114 32 177 56','#ebad45',9)+pair(dot(99,46,19,'#efa33c',edge,3)+dot(99,46,13,'#2d768b',edge,2)+line('M89 47L101 35M95 52L108 39','#9df5ec',3));
   return back+pair(magic?path('M71 99L40 81Q39 106 68 119',skin,edge,3):dot(61,104,13,skin,edge,3))+
    path('M61 91Q57 40 120 37Q182 40 179 91Q181 128 147 141Q120 151 91 141Q56 128 61 91',skin,edge,3.5)+fringe+
    pair(line(sporty?'M83 86l15 3':'M88 87q6-4 12-2',edge,3.6))+eyes(95,103,magic?'#28b5be':'#72402e')+blush(117)+
    (sporty?path('M108 119Q120 124 133 117Q123 138 108 119Z','white',edge,2.8):line('M113 122q8 7 16-1',edge,3))+
    (magic?pair(dot(62,117,4,sun)+star(62,127,6)):sporty?'':pair(dot(87,116,1.7,'#bd7255')+dot(92,119,1.3,'#bd7255')+dot(96,116,1.5,'#bd7255')));
  }
  case 9:return path('M91 52Q77 17 52 28Q70 0 101 31Q111 17 108 9Q127 10 124 34Q148 2 166 24Q135 23 125 55Z','#87edf7','#247191',3)+dot(168,36,5,teal)+dot(75,12,4,'#d5fff6')+
   pair(path('M71 98Q34 94 29 121Q51 126 75 116','#4db4d1','#254467',3))+
   path('M46 99Q47 41 119 40Q192 41 194 99Q193 147 120 147Q48 147 46 99Z',g('#89edfa','#318acb'),'#254467',3.5)+
   path('M51 109Q120 134 189 109Q181 144 120 145Q60 144 51 109Z','#e6fbf4')+line('M76 67Q91 56 107 56','#cffbff',6)+eyes(80,95,'#008eb0')+
   pair(oval(67,106,8,3,'#ffadab'))+line('M94 109Q120 123 146 109',ink,3)+line('M103 126l3 12m14-11v12m17-13-3 12','#a2d5dc',2);
  case 11:return path('M56 82L46 24 96 44Q120 36 144 44L194 24 184 82Q204 149 120 146Q36 149 56 82Z',g('#c48355','#703b38'),'#4c2c37',4)+
    pair(oval(89,94,34,41,ivory)+dot(88,93,23,'#ffe188','#714336',3)+eyelid(88,93,dot(88,93,15,ink)+dot(83,86,5,'#fff')+dot(94,98,2.5,'white'),12)+
     path('M50 40L114 66Q80 63 59 79Z','#673742'))+
    path('M108 112L120 101 132 112 120 126Z','#ffac37','#683634',3)+star(120,58,9);
  }
 }
 // Primary fabric, shadow, piping and trousers.
 const cloth=[
  ['#49b99b','#147a69','#ffe27b','#775046'],['#4f8bd4','#28538d','#ffffeb','#344772'],
  ['#ff7958','#a73b36','#ffd067','#42466a'],['#9467de','#4f3793','#ffd884','#46375d'],
  ['#f2fcff','#98ccdc','#36c6d8','#a8cfe6'],['#ffd869','#b66320','#fff9d9','#472854'],
  ['#ffdf58','#e59624','#fff9d9','#435d79'],['#265aaf','#182e63','#e5bd62','#27395d'],
  ['#ff654e','#bf3642','#fff7d3','#203863'],['#65b5c9','#275069','#f2aa3b','#344964'],
  ['#6e5350','#422e3a','#f3bb6e','#36405b'],['#ffb6c9','#ad467c','#fff3d9','#584984']
  ,['#17989d','#142849','#ffce4d','#182d4c'],['#fff4db','#426e74','#f3ce9b','#4d6574'],
  ['#ffdc42','#d18410','#ffe185','#386c8b'],['#fcb23b','#b46019','#ffc960','#3a4b60']
 ];
 function outfit(i,g,separate=false){
  const boots=svg=>tagged('legL',svg)+tagged('legR',group('translate(240 0) scale(-1 1)',svg));
  const [light,dark,trim,pants]=cloth[i],fabric=g(light,dark),edge='#26304a';
  const cape=[3,5,7,11].includes(i);
  const pre=cape?path('M78 144Q47 206 30 225L58 222 64 231Q120 255 176 231L182 222 210 225Q192 204 162 144Z',dark,edge,3)+
   pair(line('M72 176Q63 213 50 219',trim,4)):i===6?rect(66,149,108,57,15,'#58734e',edge,3):i===4?rect(65,134,110,55,10,'#6091ae',edge,3):'';
  const legs=boots(path('M81 203L86 242H112L119 212 120 202Z',pants,edge,3)+
   (i===8?rect(87,221,24,20,4,'#fff8eb',edge,2)+line('M89 226h20','#db4543',3):'')+
   path('M84 233Q71 234 72 245Q79 251 113 247L112 231Z',i===4?'#effcff':dark,edge,3)+
   line('M77 244H110',ivory,3)+line('M88 235l3 3m3-4 3 3',trim,2));
  const sleeves=pair(path('M91 145Q70 143 48 185L72 197 99 166Z',fabric,edge,3.3)+
    path('M48 180l27 10-4 9-27-11Z',trim,edge,2.6));
  const jacket=
   path('M86 140Q120 129 154 140Q164 152 166 210Q120 220 74 210Q76 152 86 140Z',fabric,edge,3.5);
  const seam=line('M120 148V212',edge,2);
  const belt=rect(74,193,92,11,4,'#6c4333',edge,2.5)+rect(108,191,24,15,3,trim,edge,2.6)+rect(114,196,12,5,1,'#a8652e');
  const vneck=path('M86 142L120 160 154 142 148 137H92Z',trim,edge,2.6);
  const patches=pair(rect(81,174,23,17,4,dark,edge,2)+line('M83 178H102',trim,3));
  const buttons=[161,174,187].map(y=>dot(120,y,3,trim,edge,1)).join('');
  const bow=path('M120 167L100 158V178L120 170 140 178V158Z','#d75259',edge,2.6)+dot(120,167,6,sun,edge,2);
  const sash=path('M86 142L163 191 159 201 79 151Z',trim,edge,2.2);
  let details='';
  switch(i){
   case 0:details=seam+pair(line('M93 141L94 171',trim,8)+rect(86,158,15,9,2,'#a07646',edge,2))+patches+belt+vneck;break;
   case 1:details=path('M82 141L120 168 158 141 151 182 120 170 89 182Z',dark,edge,2)+line('M84 145L120 170 156 145',trim,6)+line('M120 167V200','#eb5451',11)+bow+pair(line('M78 202H108',trim,4));break;
   case 2:details=seam+buttons+vneck+sash+rect(127,179,49,37,6,'#974e34',edge,3)+rect(130,181,43,26,3,ivory,edge,2)+line('M131 183L151 198 172 183','#d05845',3)+dot(152,195,4,'#c63b39');break;
   case 3:details=path('M79 134L53 198 94 178 120 155 146 178 187 198 161 134Z',g('#be94f2','#59428f'),edge,3)+pair(line('M59 190L93 171 120 153',trim,3)+star(82,163,6))+star(120,188,15,trim)+star(141,197,5)+star(97,193,5,'#fff')+dot(120,155,8,'#8af1ea',trim,3);break;
   case 4:details=rect(77,132,86,23,10,ivory,edge,3)+rect(96,161,48,28,6,edge)+rect(101,166,25,9,2,teal)+dot(135,171,4,'#ff7552')+line('M102 182h33','#bbdcee',3)+pair(line('M88 165v39',trim,5))+rect(75,195,90,11,3,'#438ea8',edge,2)+rect(111,193,18,14,3,ivory,edge,2);break;
   case 5:details=pair(path('M120 160L48 140Q48 159 67 163L59 169Q67 178 86 177L81 183 102 186Z',trim,'#a6522a',3)+line('M62 152L104 170M79 165L98 174','#e69d38',4))+belt+badge(120,165,16,'#592e5a')+star(120,165,10,sun);break;
   case 6:details=seam+buttons+patches+pair(path('M79 136L56 143 78 160 119 147V134Z','#718da3',edge,3)+line('M86 154l-2 39','#647750',7))+vneck;break;
   case 7:details=path('M89 139L120 166 151 139 163 214 77 213Z',dark)+line('M89 140L148 211M151 140L93 211',trim,5)+rect(75,189,90,14,2,'#c85140',edge,2)+rect(108,183,24,25,3,'#fff7c9',edge,2)+path('M112 198l8-11 8 11-8 6Z','#ca4e39')+pair(star(89,170,7));break;
   case 8:details=line('M96 141Q120 165 144 141',trim,6)+pair(line('M74 154L60 171M79 159L65 176',trim,3)+path('M82 167L98 203H80Z',dark))+line('M109 166H133L118 195',ivory,8)+line('M80 206Q120 211 160 206',trim,3);break;
   case 9:details=pair(line('M93 141v42',trim,12)+rect(85,155,16,12,3,ivory,edge,2))+rect(90,166,60,43,5,'#2a5872',edge,3)+line('M101 174h37','#92d8db',3)+belt+pair(rect(80,190,19,21,4,'#b56935',edge,2)+dot(89,196,2,trim));break;
   case 10:details=seam+patches+buttons+pair(path('M90 141L120 154 95 180 82 149Z',trim,edge,2))+belt+line('M91 141L121 157 151 141','#dd5a42',8)+path('M118 153L139 182 121 178 112 156Z','#ff7763',edge,2);break;
   case 11:details=pair(path('M120 154Q95 131 55 139Q66 177 100 182Z',ivory,edge,2.7)+line('M68 149L101 171','#e7729f',4))+bow+line('M84 195Q120 212 156 195',trim,4)+star(120,196,11,trim);break;
  }
  if(i>=12)details=storyDetails(i,g,edge,trim);
  if(separate)return {pre,legs,jacket,details};
  return pre+legs+sleeves+jacket+details;
 }
 // The hand is the origin. Each piece can also be displayed on its own.
 const stick=(color='#ae6c40')=>line('M0-44V20',ink,11)+line('M0-44V20',color,6);
 function prop(i,g){
  if(i>=12)return newObject(i,g);
  switch(i){
   case 0:return '';
   case 1:return group('rotate(-33 0 -18)',dot(0,-18,26,g('#ffae4e','#da3032'),ink,3)+path('M-24-25Q0-34 24-25Q26-17 24-11Q0-20-24-11Q-26-17-24-25Z',ivory)+path('M-24-21Q0-30 24-21L24-15Q0-24-24-15Z','#2453a2')+dot(0,-21,11,'#184588',ivory,2)+badge(0,-21,8,'#ffe680')+line('M-15-34Q-9-39-2-39',ivory,3));
   case 2:return stick('#c66c3d')+dot(0,-36,22,sun,ink,4)+dot(0,-36,16,g('#7bdef1','#3181ad'),ink,2)+line('M-10-35l8-10M-6-29l12-15','#defbff',3);
   case 3:return stick('#9863bd')+line('M-3-24L3-20M-3-15L3-11',sun,3)+group('translate(0 -43)',path('M0-26L8-9 26-6 13 6 16 24 0 15-16 24-13 6-26-6-8-9Z',g('#fff79f','#ef942b'),'#813e4a',3)+star(0,0,13,'#fffcdb'))+star(29,-66,6)+star(-26,-21,7);
   case 4:return line('M-1-33Q-7-8 7 20','#33744d',7)+path('M0-1Q-25-2-28-25Q-6-24 0-1M-1-8Q8-34 24-26Q22-11-1-8','#89c871','#27634a',2.5)+Array.from({length:8},(_,j)=>group('rotate('+j*45+' 0 -45)',oval(0,-60,8,13,'#ffe56e','#b96128',2))).join('')+dot(0,-45,13,'#925240',ink,2)+dot(-5,-49,2,'#ffb96d')+dot(5,-44,2,'#ffb96d')+dot(-4,-39,2,'#ffb96d');
   case 5:return group('rotate(-20)',path('M-26-49L-6-45 9-53 28-46 25 4 9-3-4 6-25 0Z',ivory,'#663d39',3)+line('M-6-45L-4 5M9-53L9-4','#d0a777',2)+path('M-22-34Q-4-24-18-9L-22-13M2-35L16-42 21-30 5-23Z','#6bad82')+line('M-12-18L-1-27 6-16 17-21','#a34231',2)+line('M12-26l10 10M22-26L12-16','#c34233',3));
   case 6:return path('M-8-25Q-29-32-20-53L-10-39 3-42 6-58Q27-46 9-25L9 17Q0 27-9 17Z',g('#eefcff','#7daccb'),ink,3.5)+rect(-7,-15,14,31,3,'#ff972c',ink,2)+line('M-3 0h6m-6 6h6','#953b32',2);
   case 7:return line('M0 0V-10M-13-39V-52Q0-70 13-52V-39',ink,5)+dot(0,-26,34,'#ffd26433')+rect(-18,-43,36,35,5,g('#fff7a8','#f89d33'),'#803b29',3)+path('M-24-40L-8-53H8L24-40Z','#b64939',ink,3)+line('M-19-10h38M-13-39v29M13-39v29',ink,5)+star(0,-26,12,'#fffade');
   case 8:return path('M0-54Q-32-21-26-6Q-20 9 0 12Q20 9 26-6Q32-21 0-54Z',g('#7ddbab','#21816b'),'#11443f',3)+line('M0-41V16M0-22L-12-31M0-11L14-23M0 0L-19-11','#cdf3a5',3.5)+dot(27,-36,7,'#bdf8edbc','#458690',2);
   case 9:return group('rotate(12)',path('M-26-45H26V-33Q15-28 26-22V-9H-26V-22Q-15-28-26-33Z',g('#fff1ad','#ffa748'),'#693b2d',3)+rect(-16,-40,32,26,3,'none','#bd5a30',2)+badge(0,-28,10,'#aa4636'));
   case 10:return stick('#677c9e')+path('M-4-58Q28-66 41-52L27-43 42-30Q25-42-4-33Z','#e7404e',ink,3)+badge(13,-47,9,'#fff4cc')+dot(-1,-60,5,sun,ink,2);
   case 11:return group('rotate(-9)',rect(-25,-41,50,34,4,'#ffdb82','#7a3b28',3)+line('M-22-37L0-21 22-37M-22-11L-8-24M22-11L8-24','#bb6539',2.5)+dot(0,-22,8,'#cc354a','#8f243c',2)+star(0,-22,5,'#ffcb75'))+star(26,-55,8);
  }
 }
 // All joint positions are in the same 240-unit pose. No transform is applied to the scene.
 function limb(f,c,sign){
  const side=sign===-1?'L':'R',[a,b,t]=cloth[c];
  const x=120+62*sign,from=(120+sign*34)+' 155',end=x+' 197';
  const curve='M'+from+'Q'+(120+sign*57)+' 164 '+end;
  const single=(k,p)=>tagged(side+k,p);
  const paw=oval(0,0,12,12,faces[f],ink,3.2)+line('M-6 4l3 3','#fff7',2);
  // Open palm with pads for animals, a small thumb and fingers for the human cast.
  const animal=![4,7,8,10,12,13,14,15].includes(f);
  const pad=animal?
    path('M-14-6Q-20-16-11-18Q-7-25-1-19Q9-23 11-15Q20-13 14-3Q18 13 2 15Q-16 14-14-6Z',faces[f],ink,2.9)+
    oval(0,3,7,5,'#e5877a')+[-8,-1,7].map((x,i)=>dot(x,-8-Number(i===1)*3,2.6,'#f69c91')).join(''):
    path('M-11 11Q-15 4-16-6Q-16-12-11-11L-8-6-9-17Q-7-22-3-18L-2-8L0-20Q3-24 6-19L5-8 10-16Q16-18 14-12L11-4Q21-12 19-4Q15 9 7 13Q-4 18-11 11Z',faces[f],ink,2.6)+line('M0 3q2-5 7-4','#8f5135aa',1.8);
  return {back:single('sleeve',line(curve,ink,27)+line(curve,a,21)),
   fore:single('wrist',line('M'+(x-6*sign)+' 180L'+end,ink,26)+line('M'+(x-6*sign)+' 180L'+end,a,20))+
    single('cuff',group('translate('+x+' 187)',rect(-14,-5,28,10,3,t,ink,2.5))),
   hand:single('paw',group('translate('+x+' 197)',single('closed',paw)+rest(side+'open',pad)))};
 }
 function helperWhale(g){
  return path('M-25 4Q-48 1-55-21Q-44-23-39-19Q-39-28-27-30Q-26-21-32-13Q-25-5-12-6Z',g('#80e2f4','#326599'),'#163450',2.6)+
   path('M-29 1Q-13-28 12-22Q38-18 37 2Q36 19 11 22Q-18 22-29 1',g('#83e5fa','#226db5'),'#213255',2.6)+
   path('M-20 8Q15 16 36 1Q33 20 9 21Q-10 20-20 8','#e5feff')+
   path('M-7 6Q-26 9-23 23Q-12 23-2 12','#489cd5',ink,2)+dot(20,-4,5,ink)+dot(21,-5,2,'white')+
   star(-3,-11,5)+star(6,-4,2,'#fff')+dot(6,-15,1,'#fff');
 }
 const love=(g)=>path('M0 21C-7 14-30 2-22-13Q-14-26 0-13Q13-25 22-13C30 1 8 16 0 21',g('#ffad9e','#ef346b'),'#9b3950',2.2)+line('M-16-7q1-6 7-6','#fff3cf',4);
 function effects(m,g){
  let front='',back='',top='';
  if(m===0)top=rest('hi',line('M11 105l-8-12m17 5-3-16m12 13 2-12','#ffea9e',4)+star(7,126,5,'#fff9cb'));
  if(m===1)front=rest('love',love(g))+rest('hearts',moveTo(-32,4,love(g),.44,-20)+moveTo(26,-14,love(g),.3,18));
  if(m===2)back=rest('dash',pair(line('M53 245Q31 237 18 245M60 232l-19-7','#ffecae',3.2)+star(28,220,5)))+
    rest('jump',pair(star(18,166,11,'#fff6ae')+star(34,139,6,'#ffcd71')+line('M35 192v23M44 184v15','#ffecad',2.8)));
  if(m===3)top=rest('salute',badge(24,76,15,'#ffe08b')+line('M15 54l-7-9M27 56l3-15M9 64L0 60','#ffedb1',3.5));
  if(m===4)front=rest('trail',line('M8 10l56-24M17 0l30-16M24 12l20-9','#fff1ce',3))+
   rest('ball',gameBall(g))+rest('hit',pair(line('M85 161l-11-8M86 172l-13-2M88 191l-9 6','#fff6c2',3.5)));
  if(m===5){
    front=rest('lantern',lantern(g,true));
    top=rest('friend',helperWhale(g))+rest('blips',star(-23,-21,5)+star(27,-29,6,'#ddfbff')+star(38,-8,3));
  }
  if(m===6){
   front=rest('board',gridBoard(g))+rest('stone',oval(0,2,8,6,'#612c22aa')+oval(0,0,8,6,g('#3b4766','#0d1632'),ink,1)+oval(-2,-2,3,1.5,'#ccd8ec'))+
     rest('ripple',oval(0,0,23,15,'none','#fff8ae',2.6));
   top=rest('signal',pair(line('M56 175l-14-8m15 18-16 1m19 8-13 8','#ffdf70',3.5)+star(36,182,7,'#fff7b8')));
  }
  if(m===7){
   front=rest('gate',rect(38,165,164,63,13,g('#594866','#28253e'),'#dfb16f',3)+rect(42,169,156,55,10,'none','#ad8668',1.3)+[0,1,2].map(j=>{
    const shape=dot(0,0,20,'#161e3b','#a57c45',3)+keySign(j,1.3);
    const success=dot(0,0,19,'#296960','#9dfcef',2.6)+keySign(j,1.3)+line('M-6 20l4 4 11-8','#bdfff0',2.8);
    return moveTo(68+j*52,195,shape+rest('seal'+j,success)+rest('key'+j,group('translate(0 22) scale(.73)',keyArt(j,g))));
   }).join(''))+rest('unseal',line('M53 162h134M61 158h118','#fff7bb',2)+[0,1,2].map(i=>star(68+i*52,162,7,'#b6fbff')).join(''));
  }
  return {front,back,top};
 }
 function character(look,g,live=false){
  const {face:f,coat:c,prop:p,move:m=0}=look;
  const left=limb(f,c,-1),right=limb(f,c,1),body=outfit(c,g,true);
  const bell=f===6?path('M87 140Q120 151 153 140L154 149Q119 160 86 149Z','#ea443e',ink,2.5)+dot(120,155,9,sun,'#7e4221',2.4)+line('M113 155H127M120 156v7','#844423',2):'';
  const fx=live?effects(m,g):{front:'',back:'',top:''};
  const tail=[0,6,5].includes(f)?tagged('tail',line('M149 215Q199 224 211 197T215 163',ink,19)+line('M149 215Q199 224 211 197T215 163',faces[f],13)+line('M215 178Q217 163 215 163',f===6?'#737389':'#ffe2ab',13)+line('M190 214l-4-10M202 208l-8-9',f===6?'#202139':'#cc6335',4)):'';
  const head=tagged('head',face(f,g)+bell);
  const upper=tagged('torso',body.pre)+left.back+right.back+tagged('shirt',body.jacket+body.details)+head+
    left.fore+right.fore+tagged('item',group('translate(182 193) rotate(12)',prop(p,g)))+fx.front+right.hand+left.hand;
  return fx.back+tagged('hero',tail+body.legs+upper)+fx.top;
 }
 function actor(look){
   return paint('-12 -29 264 298',g=>character(look,g,true));
 }
 const skies=[['#162454','#4e88b5','#285376'],['#77cfea','#fff1cd','#aacc99'],['#43356b','#ef9a82','#915675'],['#107999','#83e9de','#109ca8'],['#201b50','#825195','#5d468f'],['#347f87','#f6e8a8','#377868'],['#618cec','#fee3bd','#c1c7ee'],['#18264b','#5da2b7','#254c72']];
 function scene(i,g){
  const [top,bottom,mid]=skies[i]||[['#43bad2','#ffebae'],['#122056','#406b9d'],['#090e36','#4379ac'],['#282355','#a66c82']][i-8],night=[0,2,4,7,9,10,11].includes(i);
  const stars=Array.from({length:64},(_,j)=>{
   const x=(j*281+67)%327,y=(j*j*13+j*71+19)%253;
   return j%8===0?star(x,y,j%3+3,'#fff1bc'):dot(x,y,j%4*.42+.4,'#ffffff99');
  }).join('');
  const moon=(x,y,r)=>dot(x,y,r*1.7,'#ffe98418')+dot(x,y,r*1.24,'#fff5bf25')+dot(x,y,r,g('#fffdd4','#f9c879'));
  const cloud=(x,y,s)=>group('translate('+x+' '+y+')scale('+s+')',path('M-72 0Q-71-18-45-16Q-31-48-4-30Q10-65 42-33Q51-18 52-13Q78-14 80 0Z','#fffc'));
  const ridge=(dy,color)=>group('translate(0 '+dy+')',path('M-40 19L28-39 72 1 113-33 164-4 220-40 236-29 309-72 361-6V214H-40Z',color));
  const fir=(x,y,h,color)=>group('translate('+x+' '+y+')scale('+h/100+')',path('M0-100L-18-59-10-62-27-31-16-35-33-5-4-12-4 0H4V-12L33-5 16-35 27-31 10-62 18-59Z',color));
  const firs=(y,h,color)=>Array.from({length:13},(_,j)=>fir(j*28-6,y+(j*31)%29,h+(j*37)%44,color)).join('');
  const house=(x,y,s,w)=>group('translate('+x+' '+y+')scale('+s+')',rect(-26,-57,52,69,1,w)+path('M-35-55L-2-90 36-55Z','#25334c')+rect(-20,-46,12,17,2,'#ffca71')+rect(7,-46,12,17,2,'#ffd68f')+rect(-7,-21,14,24,2,'#21314a'));
  const water=(color)=>rect(0,247,320,133,0,color)+Array.from({length:24},(_,j)=>line('M'+(j*137%323)+' '+(253+(j*19%122))+'h'+(12+j%5*8),'#ffe9bf77',2)).join('');
  let sky=rect(0,0,320,380,0,g(top,bottom))+(night?stars:cloud(55,103,.9)+cloud(254,47,.8));
  if(i>=8)return storyBG(i,g,sky,stars,water,moon,cloud,ridge,house);
  switch(i){
   case 0: return sky+moon(66,74,32)+ridge(226,'#436490')+ridge(247,'#305573')+firs(286,83,'#183e55')+firs(317,70,'#0e324a')+fir(303,311,211,'#0d2e43')+fir(7,335,182,'#102e47')+path('M-5 309Q75 285 131 304T325 301V380H-5Z',g('#25536a','#0a2239'))+Array.from({length:21},(_,j)=>dot(j*71%320,285+(j*23)%89,j%4*.6+1,'#ffe99ca8')).join('');
   case 1: return sky+moon(255,104,31)+cloud(217,145,.76)+
    Array.from({length:11},(_,j)=>rect(j*35-5,200-(j*21%62),33,100,2,j%2?'#78a0b5':'#6591a1')).join('')+
    Array.from({length:10},(_,j)=>dot(j*38-14,210+(j*19)%16,33,j%2?'#439c81':'#75b984')).join('')+
    rect(0,233,320,154,0,g('#cf6c54','#ef9960'))+line('M0 246H320M0 313H320M30 245L-23 386M290 245L343 386','#fff0d2',4)+oval(160,313,125,46,'none','#fff0d2',4)+
    line('M0 187H320M0 220H320','#4b7181',4)+Array.from({length:13},(_,j)=>line('M'+(j*27)+' 187v43','#4b7181',2)).join('')+
    line('M33 140V238','#344c63',7)+rect(8,123,64,45,3,'#f4f3df','#46566e',4)+rect(29,140,26,17,1,'none','#e37b54',3)+path('M21 160l7 22h20l8-22','#ffffff66','#ffffffce',3)+line('M14 160H62','#b93736',5);
   case 2:return sky+moon(243,75,30)+ridge(231,'#896380')+Array.from({length:9},(_,j)=>house(j*48-24,245+(j*25)%35,1+(j*5)%3*.21,'#4d4367')).join('')+
    group('translate(42 134)',rect(-23,-11,46,140,0,'#374161')+path('M-32-9L0-77 32-9Z','#243453')+rect(-30,-12,60,7,1,'#806581')+dot(0,19,18,'#ffe49b','#85506a',4)+line('M-1 5V19L8 25','#60435a',3)+rect(-9,59,18,32,7,'#f7ad6b'))+
    house(300,266,1.6,'#553951')+house(3,286,1.2,'#623b53')+rect(0,262,320,118,0,g('#774862','#242842'))+
    path('M57 380L143 262H202L295 380Z','#d67d6d77')+line('M20 269H305M0 286H320M0 312H320M0 350H320','#f4b39738',3)+
    group('translate(274 214)',line('M0 5V110','#20243b',6)+dot(0,0,33,'#ffb75934')+rect(-11,-21,22,34,6,'#ffde85','#282d4a',4)+path('M-20-19L0-37 21-19Z','#262444'));
   case 3:return sky+path('M-12 0H39L179 310H109ZM60 0H92L244 245H207Z','#affff633')+
    Array.from({length:27},(_,j)=>dot(j*67%313,21+(j*37%295),j%6+2,'#efffff22','#dcfff887',1.5)).join('')+
    Array.from({length:5},(_,j)=>group('translate('+(15+j*60)+' '+(100+j*25)+') rotate(-13)',path('M0 0Q12-14 28 0L39-8V8L28 0Q12 14 0 0Z','#116483aa'))).join('')+
    ridge(317,'#299598')+path('M0 308Q62 283 130 314T320 304V380H0Z',g('#e5daab','#be977c'))+
    line('M13 342L33 273 29 227M28 301L7 279 3 256M32 276L57 256V238M299 341L275 292 283 244M281 270L307 251 312 220','#ec786c',11)+
    line('M36 355L22 323 13 319M15 321V302M304 363L298 309 314 280','#f9a877',8)+badge(47,345,14,'#ed743a');
   case 4:return sky+group('translate(63 91)rotate(-29)',oval(0,0,72,15,'none','#cbeaff',6)+dot(0,0,39,g('#feb993','#a44894'))+path('M-32-18Q-6-11 35-16M-37 5Q0 17 36 10','none','#ffd199',4)+line('M-72 0Q-69 19 0 15Q66 17 72 0','#faffef',6))+
    dot(283,182,20,g('#54e7d6','#2863a9'))+star(220,48,13)+star(37,205,8)+oval(161,482,309,200,g('#87acdf','#162b6a'),'#b8feff',6)+oval(42,344,24,8,'#365999')+oval(275,330,40,13,'#355899');
   case 5:return sky+moon(228,110,37)+ridge(223,'#78aa88')+path('M-10 227L17 178 37 165 58 118 99 221 183 203 273 106 299 125 340 170V358H0Z','#416e6e')+
    path('M247 184Q289 127 302 165L322 324H225Z',g('#96f0e9','#56bdca'))+firs(290,75,'#276652')+water('#379995')+
    path('M0 327Q80 277 212 306T326 278V390H-9Z','#639a54')+Array.from({length:7},(_,j)=>group('translate('+(j<4?0:320)+' 345)rotate('+((j<4?1:-1)*(j%4*23))+')',path('M0 0Q-48-49-20-110Q19-91 0 0',j%2?'#144e42':'#248263')+line('M-16-97L0 0','#8bb95b',2))).join('');
   case 6:return sky+moon(61,83,27)+cloud(306,141,1.4)+cloud(69,200,1.1)+
    [[44,162,.86],[281,197,1],[232,95,.43],[91,129,.35]].map(([x,y,s])=>group('translate('+x+' '+y+')scale('+s+')',path('M-34 0H34L10 35-5 55-24 23Z','#876f85')+oval(0,0,39,10,'#70b6a6')+rect(-18,-52,36,50,3,'#fff0d1')+path('M-25-50L0-97 25-50Z','#4d659e')+rect(-6,-30,12,23,6,'#4e7197')+path('M0-94v-22l24 7L0-104Z','#ef754a'))).join('')+
    cloud(258,275,1.32)+cloud(38,266,1.1)+path('M-5 333Q-6 290 72 309Q107 263 148 294Q232 267 264 317Q307 299 330 334V387H-5Z','#fff8e8')+cloud(30,372,1.5)+cloud(274,369,1.1)+star(58,240,14);
   case 7:return sky+moon(86,76,32)+path('M280 121L-20 55V93L280 138Z','#ffe59248')+ridge(250,mid)+water('#35648b')+path('M180 270Q248 200 338 222V280H175Z','#1c3c58')+
    group('translate(272 123)',path('M-12 0H12L25 115H-25Z','#fff3d2')+path('M-15 25H15L18 49H-18ZM-21 74H21L23 96H-23Z','#de4b40')+rect(-16,-14,32,21,3,sun,ink,3)+path('M-24-13L0-31 24-13Z','#e35441',ink,3)+line('M-23 8H23',ink,5)+rect(-6,90,12,25,5,ink))+
    fir(12,297,148,'#112f43')+fir(50,310,85,'#215264')+path('M-3 307Q78 274 142 304T326 302V386H-3Z',g('#7a96bc','#23385b'))+line('M-10 36Q160 141 330 6','#233d52',3)+Array.from({length:12},(_,j)=>{const t=(j+.5)/12,x=-10+340*t,y=36+210*t-240*t*t;return dot(x,y+6,13,'#ffda8740')+dot(x,y+4,4,j%3?'#ffe89b':'#fc8e73');}).join('');
  }
 }
 const sprite=(look)=>paint('0 0 240 265',g=>character(look,g));
 const background=(idx)=>paint('0 0 320 380',g=>scene(idx,g),true);
 const parts=(type,i)=>{
  switch(type){
   case 'face':return paint('23 0 194 155',g=>face(i,g));
   case 'coat':return paint('22 121 196 139',g=>outfit(i,g));
   case 'prop':return paint('-67 -78 134 109',g=>i===0?dot(0,-23,30,'none','#91a5bd',6)+line('M-20-45L20-2','#91a5bd',6):prop(i,g));
   case 'place':return paint('0 0 320 380',g=>scene(i,g),true);
  }
 };
 const icon=(kind)=>{
  const paths={move:'M13 5a2 2 0 1 0 0-4 2 2 0 1 0 0 4ZM5 11l4-3 5 2 3 4 4-1M13 10l-3 6-6-1M10 16l5 2 2 4M2 7h3M1 19h3',play:'M7 4l12 8-12 8Z',repeat:'M18 6A8 8 0 1 0 19 15M19 3v5h-5',book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2V21',spark:'M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6',face:'M3 12V4l5 2a13 13 0 0 1 8 0l5-2v8a9 8 0 1 1-18 0ZM8 12v1m8-1v1m-6 2q2 2 4 0',coat:'M8 3 2 7l2 6 3-2v10h10V11l3 2 2-6-6-4a4 4 0 0 1-8 0Z',prop:'M4 20l12-12m-7 7 3 3 9-9-3-3-9 9ZM4 2v6M1 5h6m5-4v4m-2-2h4m5 12v6m-3-3h6',place:'M3 19V5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM3 17l5-5 5 5 3-3 5 4M16 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',dice:'M6 4 16 2Q19 1.5 20 5l2 11q.5 3-3 4L8 22q-3 .5-4-3L2 8Q1.5 5 6 4ZM7 9h.2M16 7h.2M9 17h.2M17 15h.2M12 12h.2',check:'M4 12l5 5 11-11',lock:'M5 11q0-1 2-1h10q2 0 2 2v7q0 2-2 2H7q-2 0-2-2V11ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',reset:'M4 11a8 8 0 1 1 1 5M4 4v7h7',heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z',close:'M5 5l14 14M5 19 19 5',edit:'M4 21l4-1L21 7l-4-4L4 16Z M14 6l4 4',plus:'M5 12h14M12 5v14'};
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(kind==='dice'?2.4:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[kind]+'"/></svg>';
 };
 return {sprite,actor,background,parts,icon};
})();

// Poses come from a monotone clock. A thumbnail freezes the same rig mid-action.
const minmax=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=minmax(x),x*x*(3-2*x));
const interp=(a,b,t)=>a+(b-a)*t;
const compact=x=>Math.round(x*100)/100;
const xy=(x,y)=>compact(x)+' '+compact(y);
const at=(x=0,y=0,r=0,s=1,sy=s)=>'translate('+xy(x,y)+')rotate('+compact(r)+')scale('+xy(s,sy)+')';
const pivot=(x,y,r,s=1,sy=s)=>at(x,y,r,s,sy)+'translate('+xy(-x,-y)+')';
const travel=(x,y,dx,dy,r=0)=>at(dx-x,dy-y)+pivot(x,y,r);
function rig(svg){
 const joints=Object.fromEntries([...svg.querySelectorAll('[data-bone]')].map(n=>[n.dataset.bone,n]));
 const stage=svg.closest('#aw-stage,.frame,.replaySuit,.motionFrame');
 const lamp=stage?.querySelector('[data-bone="harborLight"]');
 const irises=[...svg.querySelectorAll('[data-iris]')].map(n=>[n,...n.dataset.iris.split(' ').map(Number)]);
 const lids=[...svg.querySelectorAll('[data-lid]')];
 const set=(k,tr,alpha)=>{
   const n=joints[k];if(!n)return;
   if(tr!==null&&tr!==undefined&&n.getAttribute('transform')!==tr)n.setAttribute('transform',tr);
   if(alpha!=null){const a=String(compact(minmax(alpha)));if(n.getAttribute('opacity')!==a)n.setAttribute('opacity',a)}
 };
 function blink(value){
  for(const [n,x,y] of irises){
   n.setAttribute('transform',pivot(x,y,0,1,1-.98*value));
   n.setAttribute('opacity',compact(minmax(1.6-2*value)));
  }
  for(const n of lids)n.setAttribute('opacity',compact(minmax(2*value-.6)));
 }
 // A sleeve runs to the elbow. Its cuff and hand track the same wrist, including grips.
 function arm(side,pos){
  const s=side==='L'?-1:1,[x,y,ex,ey,angle=0,open=0,scale=1]=pos;
  const update=(key,d)=>{for(const p of joints[side+key].children)p.setAttribute('d',d)};
  update('sleeve','M'+xy(120+s*34,155)+'Q'+xy(120+s*46,153+(ey-155)*.42)+' '+xy(ex,ey));
  update('wrist','M'+xy(ex,ey)+'L'+xy(x,y));
  const a=Math.atan2(ey-y,ex-x),h=180*a/Math.PI+90;
  set(side+'cuff',travel(120+s*62,187,x+Math.cos(a)*12,y+Math.sin(a)*12,h));
  set(side+'paw',at(x,y,angle,scale,scale)+'translate('+xy(-(120+s*62),-197)+')');
  set(side+'open',null,minmax(4*open-1.5));set(side+'closed',null,1-minmax(4*open-1.5));
 }
 function pose(m,t){
  const q=(a,b)=>smooth((t-a)/(b-a));
  const hold=(a,b,c,d)=>q(a,b)*(1-q(c,d));
  const bell=(a,b,c)=>hold(a,b,b,c);
  const pi=Math.PI,si=Math.sin;
  const L0=[58,197,64,177,0,0,1],R0=[182,197,176,177,0,0,1];
  const aim=(from,to,u)=>from.map((e,i)=>interp(e,to[i]??e,u));
  let L=L0,R=R0,r=0,hy=0,y=0,lean=0,headScale=1,hide=0,bend=0,kick=0,tail=0;
  let shut=bell(.075,.117,.16);
  if(m===0){
   const u=hold(.025,.25,.78,.98),wiggle=si((minmax((t-.21)/.59)*4-.5)*pi)*u;
   L=aim(L0,[30+10*wiggle,126+3*wiggle,39,161,21*wiggle-9,1],u);
   r=-5*u;tail=-19*si(2*pi*t)*u;
   set('hi',at(1,5*wiggle),u*(.84+.16*wiggle));
   shut=Math.max(shut,bell(.59,.65,.7));
  }else if(m===1){
   const u=hold(.02,.3,.62,.92),pop=bell(.29,.445,.62),up=q(.48,.91);
   const w=18+20*up,h=185-11*pop-24*up;
   L=aim(L0,[120-w,h,65,193,-25],u);R=aim(R0,[120+w,h,175,193,25],u);
   r=6*u;hy=3-3*u;hy*=u;
   hide=hold(0,.1,.85,1);shut=Math.max(shut,hold(.4,.44,.63,.7));
   set('love',at(120+95*Math.sin(pi*up/2),174-12*pop-122*up**1.62,up*15,.1+.8*q(.18,.38)+.22*pop-.35*up),hold(.18,.36,.78,.94));
   set('hearts',at(119+90*Math.sin(pi*up/2),177-125*up**1.42,15*up,.7+up*.5),hold(.49,.6,.81,.96));
  }else if(m===2){
   const u=hold(.16,.38,.61,.82),air=minmax((t-.229)/.48),height=4*air*(1-air);
   bend=bell(.01,.17,.27)*.86+bell(.674,.762,.969);
   y=-35*height;headScale=1-.045*bend;r=4*height;lean=-3*height;kick=height*21;
   L=aim(L0,[26,117,38,145,-22,1],u);
   R=aim(R0,[214,117,202,145,22,1],u);
   hide=hold(.1,.23,.73,.86);
   set('dash',pivot(120,241,0,1+.24*q(.69,.92)),bell(.7,.79,.962));
   set('jump',at(0,-7*height),height);
   shut=Math.max(shut,hold(.36,.416,.55,.61),.8*bell(.7,.76,.85));
  }else if(m===3){
   const u=hold(.02,.29,.72,.95);
   L=aim(L0,[57,83,26,132,39,1,.84],u);
   R=aim(R0,[170,209,173,178,0],u);
   r=5*u;hy=4*bell(.29,.48,.68);lean=-2.6*u;
   set('salute',pivot(25,76,14*u,1-.22*si(4*pi*t)),hold(.28,.41,.66,.82));
  }else if(m===4){
   const u=hold(.035,.25,.8,.97),inward=q(.32,.478),sink=bell(.398,.515,.68),ready=bell(0,.19,.37);
   L=aim(L0,[55+46*inward,158+26*inward+7*sink,57+8*inward,176+6*sink,16,1-inward],u);
   R=aim(R0,[185-46*inward,158+26*inward+7*sink,183-8*inward,176+6*sink,-16,1-inward],u);
   const fly=minmax((t-.085)/.342),release=q(.755,.938);
   const bx=interp(-45,120,fly)+62*release,by=136+fly*37-si(pi*fly)*2+sink*7+3*release;
   hide=hold(.015,.115,.911,.986);bend=.43*ready+.65*sink;lean=-3.2*ready+2*sink;
   hy=3*sink;shut=Math.max(shut,bell(.407,.47,.525));
   set('trail',at(bx-81,by-14,23,.86),.84*hold(.147,.22,.32,.407));
   set('ball',at(bx,by,fly*389+27*release,.62+fly*.38,.62+fly*.38-.12*sink),hold(.115,.205,.909,.97));
   set('hit',pivot(120,173,0,1+q(.44,.62)*.45),bell(.431,.477,.615));
  }else if(m===5){
   const u=hold(.03,.235,.816,.99),x=182+24*u,dy=193-35*u;
   const light=Math.max(hold(.231,.256,.306,.34),hold(.39,.416,.464,.5),hold(.623,.65,.75,.787));
   hide=hold(.005,.094,.9,1);r=4*u;
   R=aim(R0,[206,162,183,178,-8],u);
   L=aim(L0,[93,169,64,187,-21],u);
   set('lantern',at(x,dy,-2),hold(.06,.15,.88,.97));
   set('shutter',at(0,0,0,1-light*.96,1)+'translate('+xy(-48*light,0)+')',1-.8*light);
   set('light',pivot(0,-30,0,.85+.15*light),light);
   // 星點 sees the third pulse, rolls once and then swims out.
   const swim=minmax((t-.17)/.78),roll=q(.672,.938),wf=hold(.165,.34,.917,.995);
   const here=at(28+39*swim,32-14*si(swim*pi)-6*si(roll*pi),-22+21*swim+360*roll,.66+.14*wf);
   set('friend',here,wf);set('blips',here,wf*light);shut=Math.max(shut,bell(.71,.75,.8));
  }else if(m===6){
   const u=hold(.015,.215,.813,.988),down=q(.26,.495),settle=bell(.446,.496,.567),pull=q(.51,.68);
   hide=hold(.006,.104,.87,1);hy=5*bell(.13,.47,.66);r=3*u;shut=Math.max(shut,bell(.543,.58,.62));
   const x=72+48*down,sy=145+51*down+2*settle;
   L=aim(L0,[x-7-53*pull,sy-13-26*pull,58+9*down-7*pull,169+12*down,-20],u);
   R=aim(R0,[180,205,185,179],u);
   set('board',at(120,196+35*(1-u),0,.96*u,.644*u),u);
   set('stone',at(x,sy,0,1,1-.12*settle),hold(.16,.24,.81,.937));
   set('ripple',at(120,196,0,.35+q(.492,.745)*1.73),bell(.483,.545,.745));
   set('cross','',hold(.478,.58,.757,.827));
   const beam=hold(.57,.69,.793,.92);
   set('signal',at(0,0),.85*beam);
   if(lamp){
     lamp.setAttribute('opacity',compact(beam));
     lamp.setAttribute('transform',pivot(258,104,-6+20*q(.56,.92)));
   }
  }else if(m===7){
   const u=hold(.008,.149,.874,.994);
   hide=hold(.004,.065,.92,1);r=4*(1-2*q(.25,.736))*u;
   const px=68+52*q(.279,.403)+52*q(.53,.655);
   let twist=0;
   for(let j=0;j<3;j++){
    const a=.11+.25*j,b=q(a+.05,a+.143),up=26*bell(a+.05,a+.143,a+.201);
    set('key'+j,at(0,0,84*b,.92),hold(a-.036,a+.035,a+.138,a+.198));
    twist+=up;set('seal'+j,at(0,0,0,.92+.09*bell(a+.13,a+.18,a+.225)),q(a+.14,a+.175));
   }
   const change=q(.519,.648);
   L=aim(L0,[interp(px-3+twist*.6,40,change),interp(214-twist*.45,193,change),62+Math.max(0,Math.min(48,px-80))*.45,195,-10+twist*2,.05,.86],u);
   R=aim(R0,[interp(200,171+twist*.65,change),interp(199,214-twist*.44,change),189,186,25,.05,.86],u);
   set('gate',at(0,26*(1-u)),u);set('unseal',at(0,-8*q(.78,.93)),bell(.76,.824,.931));
   shut=Math.max(shut,bell(.72,.76,.8));
  }
  set('hero',at(0,y)+pivot(120,249,lean,1+bend*.017,1-bend*.054));
  set('head',at(0,hy)+pivot(120,132,r,1,headScale));
  set('tail',pivot(149,215,tail-8*kick/21));
  set('legL',pivot(100,214,kick));set('legR',pivot(140,214,-kick));
  set('item',at(R[0]-182,R[1]-197),1-hide);
  arm('L',L);arm('R',R);blink(shut);
 }
 return pose;
}
// One active animation per surface, also cancelled when wardrobe closes or the page hides.
const activePoses=new Map();
function stopPose(node){
 const run=activePoses.get(node);if(!run)return;
 cancelAnimationFrame(run.frame);run.finish();activePoses.delete(node);
}
function stopPoses(){for(const n of [...activePoses.keys()])stopPose(n)}
function playOnce(node,m,done=()=>{},automatic=false){
 stopPose(node);
 const svg=node.querySelector('svg[data-live]');if(!svg)return;
 const paint=rig(svg),quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(automatic&&quiet)return;
 const run={frame:0,finish(){paint(m,0);done()}};
 activePoses.set(node,run);
 let start;
 const tick=now=>{
   if(!node.isConnected||document.hidden||now-start>=(quiet?1200:motionTime[m])){stopPose(node);return}
   start??=now;
   if(quiet){if(now===start)paint(m,poster[m])}else paint(m,(now-start)/motionTime[m]);
   run.frame=requestAnimationFrame(tick);
 };
 run.frame=requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPoses()});
window.addEventListener('pagehide',stopPoses);

function mountActor(box,look){
 box.innerHTML=art.actor(look);
 const svg=box.firstElementChild;svg.setAttribute('data-live','');
 svg.setAttribute('preserveAspectRatio','xMidYMax meet');
 rig(svg)(look.move,0);
}
function portrait(){
  const box=el('div',undefined,'suit');
  box.innerHTML=art.background(profile.place)+art.sprite(profile);
  box.title=describe(profile);
  return box;
}
function rank(){return stars>=5?'傳說冒險家':ranks[level-1]}
function toNext(){return levels[level]?'再 '+(levels[level]-xp)+' XP 升級':'已達最高等級'}
function progress(){
  const next=levels[level],base=levels[level-1];
  return (next?100*(xp-base)/(next-base):100)+'%';
}
function show(){
  $('passport').hidden=false;
  const badge=$('portrait');badge.removeAttribute('aria-hidden');stopPose(badge);
  const button=el('button',undefined,'suit replaySuit');button.type='button';
  const saved=copyLook(profile);
  button.setAttribute('aria-label','播放動作「'+nameOf('move',saved.move)+'」');
  button.title='點一下，播放「'+nameOf('move',saved.move)+'」';
  const holder=el('span');mountActor(holder,saved);
  button.innerHTML=art.background(saved.place);button.append(holder);badge.replaceChildren(button);
  button.onclick=()=>playOnce(badge,saved.move);
  $('heroName').textContent=$('heroName').title=profile.name||defaultName;
  $('level').replaceChildren('Lv. '+level,' ',el('span',rank(),'rankTitle'));
  $('level').title=rank();
  $('xpBar').style.width=progress();
  if(canWrite)$('xp').replaceChildren(el('span',xp+' XP'),' ',el('span',toNext()));
  else $('xp').textContent='無法儲存護照，請確認裝置設定';
  const trophy='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M6 3h12v4c0 5-2.3 8-6 8s-6-3-6-8V3ZM6 5H2v2c0 3 2 5 5 5m11-7h4v2c0 3-2 5-5 5m-5 3v4m-4 2h8m-6 0 2-2 2 2"/></svg>';
  $('achieve').innerHTML=trophy;
  $('achieve').append(el('span','成就 '+stars+'/'+missions.length));
  const unseen=freshPrizes().length;
  $('dress').innerHTML=art.icon('coat');
  $('dress').append(el('span',unseen?'新套裝 × '+unseen:profile.name?'角色換裝':'建立角色'));
  $('dress').toggleAttribute('data-unread',!!unseen);
}
function open(title,dressing=false){
  dialog.classList.toggle('dressing',dressing);
  $('journalTitle').textContent=title;pane.replaceChildren();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function badges(){
  open('冒險家成就');
  const cap=el('div',undefined,'prize');
  cap.append(portrait(),el('b',stars>=5?'★ 傳說冒險家':'集滿五枚徽章，成為傳說冒險家！'));
  pane.append(cap);
  missions.forEach(([name,book,goal,max,,symbol],i)=>{
    const n=profile.earned[i],done=n===max;
    const item=el('section',undefined,'mission'+(done?' earned':''));
    const line=el('div');line.append(el('b',symbol+' '+name),el('b',(done?'✓ ':'')+n+' / '+max));
    item.append(line,el('p',book+' · '+goal));
    if(i===0)item.append(el('p','霧鎮線索 '+(profile.mistClues||0)+'/18 · '+(profile.mistClues===18?'已解鎖墨墨頭像':'每條 5 XP，集齊解鎖墨墨頭像')));
    pane.append(item);
  });
  pane.append(el('p','回書架時結算。前四本按書架記住的最遠頁碼，其餘故事按讀過的不同場景或頁面，每頁或每幕 1 XP。每項挑戰的最佳進度每格 5 XP，每枚徽章另加 40 XP。重讀和重置單本都不會重複加分或扣分。','fine'));
}

function dress(){
  const newSets=freshPrizes();
  open('我的冒險家',true);
  const root=el('div');root.id='wardrobe';
  const icon=art.icon;
  root.innerHTML='<div class="studio">'+
  '<section class="display" aria-label="試穿預覽">'+
   '<div id="aw-stage"><div id="aw-world" class="world"></div><div class="ground"></div>'+
    '<button type="button" id="aw-hero"></button>'+
    '<div id="aw-where"></div>'+
    '<button type="button" class="reset" id="aw-reset" aria-label="還原上次儲存的造型" title="還原上次儲存的造型"></button>'+
    '<button type="button" id="aw-play"></button>'+
   '</div>'+
   '<div class="profile">'+
    '<div class="identity"><label class="nick"><input id="nickname" autocomplete="off" maxlength="12" placeholder="取個暱稱" spellcheck="false" aria-label="冒險家暱稱"><i id="aw-pencil"></i></label>'+
     '<strong id="aw-xp"></strong></div><div class="meter" aria-hidden="true"><span id="aw-bar"></span></div><div id="aw-rank"></div></div>'+
   '<div class="actions"><button id="aw-mix" type="button"></button><button id="saveHero" aria-describedby="aw-tip" type="button"></button></div>'+
  '</section>'+
  '<section class="chest" aria-label="冒險家衣櫥">'+
   '<div id="aw-tabs" role="tablist" aria-label="選擇類別"></div>'+
   '<div class="sub"><span id="aw-count"></span><label><input id="aw-owned" type="checkbox">只看已解鎖</label></div>'+
   '<div id="aw-choices" role="tabpanel"></div>'+
   '<div id="aw-tip" role="status" aria-live="polite" aria-atomic="true"></div>'+
  '</section></div>'+
  '<section id="aw-memories" aria-label="最近儲存" hidden><h2>最近儲存</h2><div id="aw-looks"></div></section>';
  pane.append(root);
  let current=newSets.length?'move':'face',look=copyLook(profile),previewKit=null,prior=null;
  const hero=$('aw-hero'),stage=$('aw-stage'),choices=$('aw-choices'),note=$('aw-tip'),play=$('aw-play');
  const owned=$('aw-owned'),save=$('saveHero');
  const freshButton=(txt,cls,fn)=>{
    const b=el('button',txt,cls);b.type='button';b.onclick=fn;return b;
  };
  const kitForSelection=()=>previewKit||itemKit(current,look[current]);
  function drawProgress(){
    $('aw-xp').textContent='Lv.'+level+'　'+xp+' XP';
    $('aw-bar').style.width=progress();
    $('aw-rank').innerHTML='<b>'+rank()+'</b><span>'+toNext()+'</span>';
  }
  function message(text,style='',symbol='check'){
    note.className='notice '+style;
    note.innerHTML=icon(symbol);note.append(el('span',text));
  }
  function updateName(){
    const name=$('nickname');name.style.width=Math.min(13,Math.max(name.value?1:5,[...name.value].length*1.05+.25))+'em';
  }
  function reward(title){
    stage.querySelector('.win')?.remove();
    const win=el('div',undefined,'win');win.innerHTML=icon('spark');win.append(el('span',title));
    stage.append(win);
    setTimeout(()=>win.remove(),2350);
  }
  function playText(playing){
    const title=nameOf('move',look.move);
    stage.classList.toggle('performing',playing);
    play.innerHTML=icon(playing?'repeat':'play')+'<span>'+title+'</span>';
    play.setAttribute('aria-label','重播「'+title+'」');
    hero.setAttribute('aria-label',nameOf('face',look.face)+'，點一下播放「'+title+'」');
    hero.title=describe(look)+'。點一下重播';
  }
  function act(automatic=false){
    stopPose(hero);
    if(automatic&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    playText(true);playOnce(hero,look.move,()=>playText(false),automatic);
  }
  play.onclick=hero.onclick=()=>act();
  function description(){
    const active=kitForSelection(),pending=locked(look);
    const firstLock=pending.includes(current)?current:pending[0];
    const kit=active||itemKit(firstLock,look[firstLock]);
    if(kit){
      const mine=haveKit(kit),inKit=same(look,ensemble(kit));
      const info=el('div',undefined,'kitcopy');
      const heading=el('strong','《'+kit.name+'》');
      const req=kit.clue?'解開第 '+kit.page+' 頁「'+kit.scene+'」':'讀過第 '+kit.page+' 頁「'+kit.scene+'」';
      const desc=el('span',mine?kit.line:req+'，解鎖整套。');
      if(mine&&pending.length)desc.textContent='「'+nameOf(firstLock,look[firstLock])+'」未解鎖，可勾選「只看已解鎖」。';
      info.append(heading,desc);
      const controls=el('div',undefined,'kitbuttons');
      const outfit=freshButton(inKit?'再演一次':mine?'換上整套':'試穿整套','tryOutfit',()=>{
        if(inKit){act();return}
        look=ensemble(kit);previewKit=kit;
        refreshUI();act();
      });
      controls.append(outfit);
      note.className='notice kit'+(mine?' good':' try');
      note.innerHTML='<span class="kitmark">'+icon(mine?'check':'lock')+'</span>';
      note.append(info,controls);
      return;
    }
    if(pending.length){
      const k=pending.includes(current)?current:pending[0];
      message(nameOf(k,look[k])+' · '+reason(k,look[k])+(pending.length>1?'，另有 '+(pending.length-1)+' 件未解鎖':''),'try','lock');
    } else if(current==='move')message(basics[look.move]?.[2]||'點一下角色，就能再看一次動作。','','move');
    else message(describe(look),'','check');
  }
  function showLook(){
    stopPose(hero);
    stage.querySelector('.win')?.remove();
    if(prior?.place!==look.place)$('aw-world').innerHTML=art.background(look.place);
    mountActor(hero,look);
    $('aw-where').innerHTML=icon('place')+nameOf('place',look.place);
    const pending=locked(look);
    save.setAttribute('aria-disabled',String(!!pending.length));
    save.innerHTML=icon(pending.length?'lock':'heart')+(pending.length?'試穿中':'儲存造型');
    prior=copyLook(look);playText(false);description();
  }
  function thumb(b,k,i){
    const tile=el('span',undefined,'tile');
    b.append(tile);
    if(k!=='move'){tile.innerHTML=art.parts(k,i);return}
    const kit=itemKit(k,i),fitting=kit?ensemble(kit):{...look,prop:0,move:i};
    if(kit){
      const bg=el('span',undefined,'tilebg');bg.innerHTML=art.background(fitting.place);tile.append(bg);
      b.style.setProperty('--theme',kit.color);
    }
    const standing=el('span',undefined,'miniAction');
    standing.innerHTML=art.actor(fitting);tile.append(standing);
    const svg=standing.firstElementChild;
    rig(svg)(i,poster[i]);
  }
  function option(k,i){
    const title=nameOf(k,i),need=reason(k,i),kit=itemKit(k,i);
    const b=freshButton(undefined,'choice'+(need?' locked':'')+(kit?' theme':''));
    b.dataset.item=i;
    b.setAttribute('aria-label',title+(kit?'，'+kit.name:'')+(need?'，可試用，'+need:''));
    b.title=title+(need?' · '+need:kit?' · '+kit.name:'');
    thumb(b,k,i);
    const caption=el('span',title,'caption');
    if(k==='move'&&kit)caption.append(el('small',kit.short||kit.name));
    if(k==='move'&&!kit&&need)caption.append(el('small','Lv.'+catalog.move[i][1]));
    const mark=el('span',undefined,'mark');mark.setAttribute('aria-hidden','true');
    b.append(caption,mark);
    b.onclick=()=>{
      look[k]=i;previewKit=kit||null;
      selectMark();showLook();
      if(k==='move')act();
      else if(k==='face')act(true);
    };
    return b;
  }
  function drawOptions(reset=false){
    const old=reset?0:choices.scrollTop;
    const list=catalog[current],live=list.map((_,i)=>i).filter(i=>!itemKit(current,i)||published(itemKit(current,i)));
    const allowed=live.filter(i=>!reason(current,i));
    const visible=owned.checked?allowed:live;
    choices.dataset.kind=current;
    choices.setAttribute('aria-labelledby','aw-tab-'+current);
    for(const b of $('aw-tabs').children){
      const on=b.dataset.kind===current;
      b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;
    }
    $('aw-count').innerHTML='已解鎖 <b>'+allowed.length+' / '+live.length+'</b>';
    choices.replaceChildren();
    const sections=current==='move'?[true,false]:[null];
    for(const story of sections){
     const ids=visible.filter(i=>story===null||!!itemKit(current,i)===story);
     if(!ids.length)continue;
     if(story!==null){
       const head=el('h3',undefined,'rail');
       head.innerHTML=icon(story?'book':'move')+(story?'故事動作':'日常動作');
       if(story)head.append(el('small','點卡片試動作'));
       choices.append(head);
     }
     const grid=el('div',undefined,'grid');grid.dataset.kind=current;
     ids.forEach(i=>grid.append(option(current,i)));
     choices.append(grid);
    }
    selectMark();choices.scrollTop=old;
  }
  function selectMark(){
    for(const b of choices.querySelectorAll('button[data-item]')){
      const on=Number(b.dataset.item)===look[current],blocked=b.classList.contains('locked');
      b.setAttribute('aria-pressed',String(on));
      const m=b.lastElementChild;
      m.hidden=!on&&!blocked;
      m.innerHTML=icon(blocked?'lock':'check');
    }
  }
  function refreshUI(reset=false){drawOptions(reset);showLook()}
  function choose(k,focus=false){
    current=k;previewKit=null;refreshUI(true);
    if(focus)$('aw-tab-'+k).focus();
  }
  function apply(obj){
    look=copyLook(obj);previewKit=null;
    if(locked(look).length)owned.checked=false;
    refreshUI();if(innerWidth<=760)pane.scrollTop=0;
  }
  function drawLooks(){
    $('aw-memories').hidden=!profile.looks.length;$('aw-looks').replaceChildren();
    profile.looks.forEach(obj=>{
      const b=freshButton(undefined,'',()=>{apply(obj);act(true)});
      b.title='套用 '+describe(obj);b.setAttribute('aria-label',b.title);
      b.innerHTML='<span class="mini">'+art.background(obj.place)+art.sprite(obj)+'</span><span class="miniName">'+nameOf('face',obj.face)+'<small>'+nameOf('move',obj.move)+'</small></span>';
      $('aw-looks').append(b);
    });
  }
  keys.forEach((k,j)=>{
    const b=freshButton(undefined,'tab',()=>choose(k));b.dataset.kind=k;
    b.id='aw-tab-'+k;b.setAttribute('role','tab');b.setAttribute('aria-controls','aw-choices');b.innerHTML=icon(k)+groups[k];
    b.onkeydown=e=>{
     const next={ArrowRight:(j+1)%keys.length,ArrowLeft:(j+keys.length-1)%keys.length,Home:0,End:keys.length-1}[e.key];
     if(next!==undefined){e.preventDefault();choose(keys[next],true)}
    };
    $('aw-tabs').append(b);
  });
  owned.onchange=()=>{
    if(owned.checked){
      for(const k of locked(look))look[k]=profile[k];
      previewKit=null;
    }
    refreshUI(true);
  };
  $('aw-pencil').innerHTML=icon('edit');
  $('nickname').value=profile.name||defaultName;$('nickname').oninput=updateName;
  $('nickname').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')e.target.blur()};
  $('aw-reset').innerHTML=icon('reset');
  $('aw-reset').onclick=()=>{apply(profile);$('nickname').value=profile.name||defaultName;updateName();message(profile.name?'已換回上次儲存的造型。':'已換回初始造型。')};
  $('aw-mix').innerHTML=icon('dice')+'隨機搭配';
  $('aw-mix').onclick=()=>{
    const next={};
    for(const k of keys){
      const allowed=ownedList(k),other=allowed.filter(i=>i!==look[k]);
      next[k]=other.length?other[Math.floor(Math.random()*other.length)]:allowed[0];
    }
    apply(next);act(true);
  };
  save.onclick=()=>{
    gather(false);drawProgress();show();
    if(!canSave(look)){refreshUI();return}
    const name=label($('nickname').value)||defaultName;
    const next={...profile,...copyLook(look),name,looks:recent([look,...profile.looks])};
    if(!persist(next)){
      show();message('這個瀏覽器目前無法儲存造型。','try','lock');return;
    }
    profile=next;
    $('nickname').value=name;updateName();
    show();refreshUI();drawLooks();
    message('已儲存「'+name+'」的造型。點書架上的頭像就能再看一次。','good','heart');
    act(true);
  };
  $('nickname').onfocus=()=>{if(!profile.name&&$('nickname').value===defaultName)$('nickname').select()};
  drawProgress();updateName();refreshUI(true);drawLooks();
  if(newSets.length){
    const row=el('div',undefined,'collectionIntro');
    row.append(el('span','新套裝　'+newSets.map(k=>k.names[0]).join('、')+'的造型和動作已解鎖！'));
    row.append(freshButton('試穿整套','',()=>{
      choose('move');look=ensemble(newSets[0]);previewKit=newSets[0];
      row.remove();refreshUI(true);act();reward('解鎖 5 件');
    }));
    $('aw-tabs').after(row);
    const applied={...profile,seenPrizes:{...profile.seenPrizes}};
    for(const k of newSets)applied.seenPrizes[k.id]=1;
    if(persist(applied))profile=applied;
  }
  if(!canWrite)message('目前無法儲存護照，你還是可以試穿。','try','lock');
  else if(current==='move'&&!itemKit('move',look.move))message('點故事卡試動作，再按「試穿整套」換上主角。','','move');
  else if(current!=='move')message('點一下角色看動作。鎖住的物品也能試穿。','','move');
  pane.scrollTop=0;

}
function refresh(){gather();show()}
$('journalClose').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  stopPoses();
  pane.replaceChildren();
  dialog.classList.remove('dressing');
  refresh();
});
$('achieve').onclick=()=>{refresh();badges()};
$('dress').onclick=()=>{refresh();dress()};
window.addEventListener('shelf-ready',refresh);
window.addEventListener('storage',()=>{if(!dialog.open&&!$('library').hidden)refresh()});
window.addEventListener('pageshow',e=>{if(e.persisted&&!dialog.open&&!$('library').hidden)refresh()});
refresh();
})();
