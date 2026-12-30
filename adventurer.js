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
const groups={face:'角色',coat:'服裝',prop:'道具',place:'場景'};
const keys=Object.keys(groups);
// Each requirement is either a level or a separate reading / collection milestone.
const catalog={
 face:[['橘貓',1],['雪兔',1],['棕熊',2],['小恐龍',3],['星際機器人',5],['赤狐',7],['墨墨',['clues',0,18]],['旋風小將',1],['小發明家',1],['小鯨魚',['read',7,10]],['銀髮精靈',['earned',6,5]],['貓頭鷹',9]],
 coat:[['森林背心',1],['海軍領',1],['郵差外套',2],['星河披風',4],['極光太空衣',6],['金翼斗篷',8],['霧鎮雨衣',['clues',0,6]],['咒術師袍',['read',1,20]],['七號球衣',1],['工匠吊帶褲',['read',2,10]],['荒島探險服',['read',3,25]],['晨星禮服',['earned',7,8]]],
 prop:[['空手',1],['躲避球',1],['偵探放大鏡',['clues',0,3]],['星光法杖',['earned',1,1]],['向日葵',1],['藏寶圖',['earned',3,1]],['維修扳手',['earned',2,1]],['引路燈',['earned',7,1]],['巨葉傘',['earned',4,3]],['神祕車票',['earned',5,1]],['勝利旗',4],['金色信封',['read',1,80]]],
 place:[['星光松林',1],['夕陽球場',1],['霧鎮鐘樓',['clues',0,10]],['珊瑚海灣',['read',3,15]],['環星軌道',['read',2,20]],['恐龍山谷',['read',4,15]],['雲海浮城',['read',6,10]],['聖誕燈塔',['read',7,20]]]
};

const defaultName='小小冒險家';
const nameOf=(k,i)=>catalog[k][i][0];
const describe=obj=>keys.map(k=>nameOf(k,obj[k])).join('、');
const valid=(k,i)=>Number.isInteger(i)&&i>=0&&i<catalog[k].length;
const copyLook=obj=>Object.fromEntries(keys.map(k=>[k,obj[k]]));
const same=(a,b)=>keys.every(k=>a[k]===b[k]);

// Only the journal's best reading and mission records can unlock a saved item.
function reason(k,i){
  const rule=catalog[k][i][1];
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
  if(Array.isArray(looks))for(const obj of looks){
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

  for(const k of keys)profile[k]=valid(k,old[k])&&!reason(k,old[k])?old[k]:0;
  profile.looks=recent(old.looks);
  if(update && (xp||profile.name||old.read) && JSON.stringify(old)!==JSON.stringify(profile))persist(profile);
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
 function eyes(x=94,y=102,color='#68402e'){
  return pair(oval(x,y,8,11,ink)+oval(x,y+4,5.5,5,color)+dot(x-2.5,y-4,3,'#fff')+dot(x+2,y+2,1.3,'#fff'));
 }
 const smiles=line('M109 116Q114 124 120 116Q126 124 131 116',ink,2.8);
 const blush=(y=117)=>pair(oval(80,y,8,4,'#f987898f')+line('M77 '+(y+1)+'l2-3m3 3 2-3','#fff8',1.5));
 const nose=(y=112,color=ink)=>group('translate(120 '+y+')',path('M-5-2Q-6-5 0-5T5-2Q0 6-5-2Z',color));
 const faces=['#ffb052','#fff6e4','#c87b47','#60c5a0','#71c8dc','#ee7039','#363750','#995834','#ffcc99','#63ceef','#ffddbc','#c48962'];
 function face(i,g){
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
    (black?pair(oval(93,99,14,16,'#ffcb55','#171825',2)+oval(93,98,6,13,'#312839')+dot(96,92,3.5,'#fff'))+line('M76 79Q85 73 94 77','#898ba7',3)+star(152,81,5):muzzle+eyes(94,98,'#4b8d7a')+blush())+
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
   line('M77 80Q81 70 94 70','#87d1eb',3)+pair(rect(85,82,13,25,6,teal)+rect(87,84,9,13,4,'#bcffff'))+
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
    pair(oval(89,94,34,41,ivory)+dot(88,93,23,'#ffe188','#714336',3)+dot(88,93,15,ink)+dot(83,86,5,'#fff')+dot(94,98,2.5,'white')+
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
 ];
 function outfit(i,g){
  const [light,dark,trim,pants]=cloth[i],fabric=g(light,dark),edge='#26304a';
  const cape=[3,5,7,11].includes(i);
  const pre=cape?path('M78 144Q47 206 30 225L58 222 64 231Q120 255 176 231L182 222 210 225Q192 204 162 144Z',dark,edge,3)+
   pair(line('M72 176Q63 213 50 219',trim,4)):i===6?rect(66,149,108,57,15,'#58734e',edge,3):i===4?rect(65,134,110,55,10,'#6091ae',edge,3):'';
  const legs=pair(path('M81 203L86 242H112L119 212 120 202Z',pants,edge,3)+
   (i===8?rect(87,221,24,20,4,'#fff8eb',edge,2)+line('M89 226h20','#db4543',3):'')+
   path('M84 233Q71 234 72 245Q79 251 113 247L112 231Z',i===4?'#effcff':dark,edge,3)+
   line('M77 244H110',ivory,3)+line('M88 235l3 3m3-4 3 3',trim,2));
  const jacket=pair(path('M91 145Q70 143 48 185L72 197 99 166Z',fabric,edge,3.3)+
    path('M48 180l27 10-4 9-27-11Z',trim,edge,2.6))+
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
  return pre+legs+jacket+details;
 }
 // The hand is the origin. Each piece can also be displayed on its own.
 const stick=(color='#ae6c40')=>line('M0-44V20',ink,11)+line('M0-44V20',color,6);
 function prop(i,g){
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
 function character(look,g){
  const {face:f,coat:c,prop:p}=look;
  const paws=pair(oval(58,197,12,12,faces[f],ink,3.2)+line('M51 200l3 4','#fff6',2));
  return outfit(c,g)+face(f,g)+(f===6?path('M87 140Q120 151 153 140L154 149Q119 160 86 149Z','#ea443e',ink,2.5)+dot(120,155,9,sun,'#7e4221',2.4)+line('M113 155H127M120 156v7','#844423',2):'')+
   group('translate(182 193) rotate(12)',prop(p,g))+paws;
 }
 const skies=[['#162454','#4e88b5','#285376'],['#77cfea','#fff1cd','#aacc99'],['#43356b','#ef9a82','#915675'],['#107999','#83e9de','#109ca8'],['#201b50','#825195','#5d468f'],['#347f87','#f6e8a8','#377868'],['#618cec','#fee3bd','#c1c7ee'],['#18264b','#5da2b7','#254c72']];
 function scene(i,g){
  const [top,bottom,mid]=skies[i],night=[0,2,4,7].includes(i);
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
  const paths={face:'M3 12V4l5 2a13 13 0 0 1 8 0l5-2v8a9 8 0 1 1-18 0ZM8 12v1m8-1v1m-6 2q2 2 4 0',coat:'M8 3 2 7l2 6 3-2v10h10V11l3 2 2-6-6-4a4 4 0 0 1-8 0Z',prop:'M4 20l12-12m-7 7 3 3 9-9-3-3-9 9ZM4 2v6M1 5h6m5-4v4m-2-2h4m5 12v6m-3-3h6',place:'M3 19V5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM3 17l5-5 5 5 3-3 5 4M16 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',dice:'M6 4 16 2Q19 1.5 20 5l2 11q.5 3-3 4L8 22q-3 .5-4-3L2 8Q1.5 5 6 4ZM7 9h.2M16 7h.2M9 17h.2M17 15h.2M12 12h.2',check:'M4 12l5 5 11-11',lock:'M5 11q0-1 2-1h10q2 0 2 2v7q0 2-2 2H7q-2 0-2-2V11ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',reset:'M4 11a8 8 0 1 1 1 5M4 4v7h7',heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z',close:'M5 5l14 14M5 19 19 5',edit:'M4 21l4-1L21 7l-4-4L4 16Z M14 6l4 4',plus:'M5 12h14M12 5v14'};
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(kind==='dice'?2.4:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[kind]+'"/></svg>';
 };
 return {sprite,background,parts,icon};
})();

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
  $('portrait').replaceChildren(portrait());
  $('heroName').textContent=profile.name||defaultName;
  $('level').textContent='Lv. '+level+'　'+rank();
  $('xpBar').style.width=progress();
  $('xp').textContent=canWrite?xp+' XP　'+toNext():'無法儲存護照，請確認裝置設定';
  $('achieve').textContent='✦ 成就 '+stars+'/'+missions.length;
  $('dress').textContent=profile.name?'角色換裝':'建立角色';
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
  open('我的冒險家',true);
  const root=el('div');
  root.id='wardrobe';
  root.innerHTML=`<div class="studio">
  <section class="display" aria-label="試穿預覽">
   <div id="aw-stage">
    <div id="aw-world" class="world"></div><div class="ground"></div>
    <div id="aw-hero" role="img" aria-label="試穿造型"></div>
    <div id="aw-where"></div>
    <button type="button" class="reset" id="aw-reset" aria-label="還原上次儲存的造型" title="還原上次儲存的造型"></button>
   </div>
   <div class="profile">
    <div class="identity"><label class="nick"><input id="nickname" autocomplete="off" maxlength="12" placeholder="取個暱稱" spellcheck="false" aria-label="冒險家暱稱"><i id="aw-pencil"></i></label>
     <strong id="aw-xp"></strong></div>
    <div class="meter" aria-hidden="true"><span id="aw-bar"></span></div>
    <div id="aw-rank"></div>
   </div>
   <div class="actions"><button id="aw-mix" type="button"></button><button id="saveHero" aria-describedby="aw-tip" type="button"></button></div>
  </section>
  <section class="chest" aria-label="冒險家衣櫥">
   <div id="aw-tabs" role="tablist" aria-label="選擇類別"></div>
   <div class="sub"><span id="aw-count"></span><label><input id="aw-owned" type="checkbox">只看已解鎖</label></div>
   <div class="grid" id="aw-choices" role="tabpanel"></div>
   <div class="notice" id="aw-tip" role="status" aria-live="polite" aria-atomic="true"></div>
  </section>
 </div>
 <section id="aw-memories" aria-label="最近儲存" hidden>
  <h2>最近儲存</h2><div id="aw-looks"></div>
 </section>`;
  pane.append(root);
  const icon=art.icon;
  let current='face',look=copyLook(profile);
  function drawProgress(){
    $('aw-xp').textContent='Lv.'+level+'　'+xp+' XP';
    $('aw-bar').style.width=progress();
    $('aw-rank').innerHTML='<b>'+rank()+'</b><span>'+toNext()+'</span>';
  }
  function msg(text,style='',symbol='check'){
   const note=$('aw-tip');note.className='notice '+style;
   note.innerHTML=icon(symbol);
   const message=document.createElement('span');message.textContent=text;note.append(message);
  }
  function updateName(){
   const name=$('nickname');name.style.width=Math.min(13,Math.max(name.value?1:5,[...name.value].length*1.05+.25))+'em';
  }
  function showLook(announce=true){
   $('aw-world').innerHTML=art.background(look.place);
   $('aw-hero').innerHTML=art.sprite(look);
   $('aw-hero').firstChild.setAttribute('preserveAspectRatio','xMidYMax meet');
   $('aw-hero').setAttribute('aria-label',describe(look));
   $('aw-where').innerHTML=icon('place')+nameOf('place',look.place);
   const pending=locked(look);
   const cannot=!!pending.length;
   $('saveHero').setAttribute('aria-disabled',String(cannot));
   $('saveHero').innerHTML=icon(cannot?'lock':'heart')+(cannot?'試穿中':'儲存造型');
   if(!announce)return;
   if(cannot){
    const k=pending.includes(current)?current:pending[0],i=look[k];
    msg(nameOf(k,i)+' · '+reason(k,i)+(pending.length>1?'，另有 '+(pending.length-1)+' 件未解鎖':''),'try','lock');
   }else{
    msg(describe(look),'','check');
   }
  }
  function drawOptions(){
   const list=catalog[current],allowed=ownedList(current);
   const section=$('aw-choices');
   section.dataset.kind=current;
   section.setAttribute('aria-labelledby','aw-tab-'+current);
   for(const b of $('aw-tabs').children){
    const on=b.dataset.kind===current;
    b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;
   }
   $('aw-count').innerHTML='已解鎖 <b>'+allowed.length+' / '+list.length+'</b>';
   section.replaceChildren();
   list.forEach(([title],i)=>{
    const need=reason(current,i);
    if(need&&$('aw-owned').checked)return;
    const b=document.createElement('button');
    b.type='button';b.className='choice'+(need?' locked':'');b.dataset.item=i;
    b.setAttribute('aria-label',title+(need?'，可試穿，'+need:''));
    b.setAttribute('aria-pressed',String(look[current]===i));
    if(need)b.title=title+' · '+need;
    const mark=document.createElement('span');mark.className='mark';mark.setAttribute('aria-hidden','true');
    const tile=document.createElement('span');tile.className='tile';tile.innerHTML=art.parts(current,i);
    const caption=document.createElement('span');caption.textContent=title;
    b.append(tile,caption,mark);
    b.onclick=()=>{look[current]=i;selectMark();showLook();$('aw-hero').firstChild.classList.add('arrive')};
    section.append(b);
   });
   selectMark();
  }
  function selectMark(){
   for(const b of $('aw-choices').children){
    const on=Number(b.dataset.item)===look[current],blocked=b.classList.contains('locked');
    b.setAttribute('aria-pressed',String(on));
    const m=b.lastElementChild;
    m.hidden=!on&&!blocked;
    m.innerHTML=on?icon('check'):blocked?icon('lock'):'';
   }
  }
  function choose(k,focus=false){
   current=k;drawOptions();showLook();
   if(focus)$('aw-tab-'+k).focus();
  }
  function apply(obj){
   look=copyLook(obj);
   if(locked(look).length)$('aw-owned').checked=false;
   drawOptions();showLook();
  }
  function drawLooks(){
   $('aw-memories').hidden=!profile.looks.length;
   $('aw-looks').replaceChildren();
   profile.looks.forEach(obj=>{
    const b=document.createElement('button');b.type='button';b.title='套用 '+describe(obj);b.setAttribute('aria-label',b.title);
    b.innerHTML='<span class="mini">'+art.background(obj.place)+art.sprite(obj)+'</span><span class="miniName">'+nameOf('face',obj.face)+'<small>'+nameOf('coat',obj.coat)+'</small></span>';
    b.onclick=()=>{apply(obj);if(innerWidth<=760)pane.scrollTop=0};
    $('aw-looks').append(b);
   });
  }
  keys.forEach((k,j)=>{
   const b=document.createElement('button');b.type='button';b.className='tab';b.dataset.kind=k;
   b.id='aw-tab-'+k;b.setAttribute('role','tab');b.setAttribute('aria-controls','aw-choices');b.innerHTML=icon(k)+groups[k];
   b.onclick=()=>choose(k);
   b.onkeydown=e=>{
    const next={ArrowRight:(j+1)%4,ArrowLeft:(j+3)%4,Home:0,End:3}[e.key];
    if(next!==undefined){e.preventDefault();choose(keys[next],true)}
   };
   $('aw-tabs').append(b);
  });
  $('aw-owned').onchange=()=>{
   if($('aw-owned').checked&&!canSave(look)){
    for(const k of locked(look))look[k]=profile[k];
    showLook();
   }
   drawOptions();
  };
  $('aw-pencil').innerHTML=icon('edit');
  $('nickname').value=profile.name||defaultName;$('nickname').oninput=updateName;
  $('nickname').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')e.target.blur()};
  $('aw-reset').innerHTML=icon('reset');
  $('aw-reset').onclick=()=>{apply(profile);$('nickname').value=profile.name||defaultName;updateName();msg(profile.name?'已換回上次儲存的造型。':'已換回最初的造型。','','reset')};
  $('aw-mix').innerHTML=icon('dice')+'隨機搭配';
  $('aw-mix').onclick=()=>{
   const next={};
   for(const k of keys){
    const allowed=ownedList(k),other=allowed.filter(i=>i!==look[k]);
    next[k]=other.length?other[Math.floor(Math.random()*other.length)]:allowed[0];
   }
   apply(next);$('aw-hero').firstChild.classList.add('arrive');
  };
  $('saveHero').onclick=()=>{
    // Re-read before saving in case another reader tab has advanced or reset.
    gather(false);
    drawProgress();show();
    if(!canSave(look)){
      drawOptions();showLook();
      msg('還有未解鎖的物品。勾選「只看已解鎖」就能換下來，再儲存造型。','try','lock');
      return;
    }
    const name=label($('nickname').value)||defaultName;
    const next={...profile,...copyLook(look),name,looks:recent([look,...profile.looks])};
    if(!persist(next)){
      show();
      msg('無法儲存造型。請確認瀏覽器允許儲存，並檢查剩餘空間。','try','lock');
      return;
    }
    profile=next;
    $('nickname').value=name;updateName();
    show();drawOptions();showLook();drawLooks();
    msg('已儲存「'+name+'」的造型。下方可換回最近 3 套。','good','heart');
  };
  $('nickname').onfocus=()=>{if(!profile.name && $('nickname').value===defaultName)$('nickname').select()};
  drawProgress();updateName();drawOptions();showLook(false);drawLooks();
  if(!canWrite)msg('目前無法儲存護照，你還是可以試穿。','try','lock');
  else msg('點一下鎖住的物品，就能試穿並查看解鎖條件。','','lock');
  pane.scrollTop=0;
}
function refresh(){gather();show()}
$('journalClose').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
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
