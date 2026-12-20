// The journal is separate from all reader saves. Re-reading never subtracts XP.
(() => {
'use strict';
const id='story-explorer-v1', dialog=$('journal'), pane=$('journalBody');
const levels=[0,15,45,90,150,230,330,450,600,760];
const ranks=['見習旅人','故事採集員','祕境嚮導','星光斥候','時空旅人','遠航船長','寶藏獵人','世界探險家','星河領航員','故事守護者'];
const faces=[['橘貓',1,'#f9af59'],['雪兔',1,'#fff2e1'],['棕熊',2,'#d9925a'],['小恐龍',3,'#82d8a5'],['星際機器人',5,'#89c3e9'],['赤狐',7,'#fc8157'],['墨墨',1,'#313749']];
const coats=[['森林背心',1,'#35967f','#ffdc80'],['海軍領',1,'#366baf','#f9f2cc'],['郵差外套',2,'#c75640','#ffc752'],['星河披風',4,'#775cc2','#efb6ff'],['極光太空衣',6,'#e3f7ff','#2887ac'],['金翼斗篷',8,'#da9636','#fff0a8']];
const spells={9:1,14:2,17:null,23:1,27:2,32:1,34:null,37:0,44:2,48:null,52:0,53:1,56:2,63:0,72:1,74:2,75:1};
const missions=[
 ['小小偵探','霧鎮怪奇事件簿','答對第 53 頁的推理選擇題',QUIZZES['mist/53'].questions.filter(q=>q.options).length,54,'🔍'],
 ['國字大師','國字咒術師','收齊 17 關的咒術和道具，分岔關任選一條路',17,80,'📜'],
 ['天才工程師','星際維修小隊','完成 17 個維修任務',17,80,'⚙️'],
 ['生存專家','無人島生存100天','收集 3 個不同結局',3,80,'🏝️'],
 ['恐龍博士','恐龍島','找齊 30 張恐龍圖鑑',30,64,'🦕'],
 ['時間聽眾','第零號月台','在車票簿找到 30 條線索',30,100,'🎙️'],
 ['雲海聽風者','國字咒術師Ⅱ','收集 16 枚觀測星',16,80,'🪽'],
 ['星光領航員','聖誕夜，鯨魚來敲窗','收集 16 枚星光徽章',16,80,'🐋']
];
let profile,xp,level,stars,canWrite;
const num=(x,cap)=>Number.isInteger(x)&&x>=0&&x<=cap?x:0;
const unique=(arr,lo,hi)=>new Set(Array.isArray(arr)?arr.filter(n=>Number.isInteger(n)&&n>=lo&&n<=hi):[]).size;
const label=(v)=>typeof v==='string'?[...v.trim()].slice(0,12).join(''):'';
function data(key){try{return readProgress(key)}catch{if(key===id)canWrite=false;return {}}}
function gather(){
  canWrite=true;
  const old=data(id);
  const mist=data('story-library-v1'), guozi=data('guozi-s1-preview-v1'), star=data('story-starcrew-01'),
    island=data('story-island-100-v1'), dino=data('story-dino-v1').adventure, zero=data('story-zero-v1');
  const cloud=data('guozi-s2-v1'),whale=data('christmas-whale-2026-v1');
  const progress=[mist.mist?.page,guozi.page,star.page,island.page,unique(dino?.seen,1,64),unique(zero.visited,1,100),unique(cloud.visited,1,80),unique(whale.visited,1,80)];
  const results=[
    QUIZZES['mist/53'].questions.filter((q,i)=>q.options&&mist.quizzes?.['mist/53']?.[i]===q.correct).length,
    Object.entries(spells).filter(([p,c])=>c===null?[0,1].includes(guozi.answers?.[p]):guozi.answers?.[p]===c).length,
    medalIds.filter(k=>star.medals?.[k]===true).length,
    unique(island.adventure?.endings,0,2),
    unique(dino?.cards,0,29),
    Math.min(30,unique(zero.rail?.solved,1,99)),
    Object.entries({"6":1,"10":0,"14":2,"17":1,"22":2,"26":2,"33":0,"38":1,"45":0,"48":0,"52":2,"56":1,"62":2,"68":0,"71":1,"76":1}).filter(([n,a])=>cloud.answers?.[n]===a).length,
    Object.entries({"5":1,"9":0,"12":2,"18":0,"22":1,"29":2,"33":0,"38":1,"44":2,"46":0,"57":1,"59":2,"67":1,"68":0,"75":2,"77":1}).filter(([n,a])=>whale.answers?.[n]===a).length
  ];
  profile={name:label(old.name),face:0,coat:0,read:[],earned:[]};
  const found=Math.max(num(old.mistClues,18),window.mistCase?.count(mist.mist)||0);
  if(found)profile.mistClues=found;
  stars=0;xp=found*5;
  missions.forEach(([,book,title,max,limit],i)=>{
    const read=profile.read[i]=Math.max(num(old.read?.[i],limit),num(progress[i],limit));
    const points=profile.earned[i]=Math.max(num(old.earned?.[i],max),results[i]);
    if(points===max)stars++;
    xp+=read+points*5+(points===max?40:0);
  });
  level=levels.filter(n=>xp>=n).length;
  const f=num(old.face,faces.length-1),c=num(old.coat,coats.length-1);
  if(level>=faces[f][1]&&(f!==6||found===18))profile.face=f;
  if(level>=coats[c][1])profile.coat=c;
  if((xp||profile.name||old.read)&&JSON.stringify(old)!==JSON.stringify(profile))persist();
}
function persist(){
  try{if(canWrite)localStorage.setItem(id,JSON.stringify(profile))}catch{canWrite=false}
}
function portrait(f,c){
  // Only indexed paint and shape constants enter the SVG.
  const box=el('div',undefined,'suit'), skin=faces[f][2], [,level,cloth,trim]=coats[c];
  const ears=[
    '<path d="M22 45L20 14L45 27H55L80 14L78 45Z"/>',
    '<ellipse cx="36" cy="23" rx="10" ry="22"/><ellipse cx="64" cy="23" rx="10" ry="22"/>',
    '<circle cx="27" cy="30" r="12"/><circle cx="73" cy="30" r="12"/>',
    '<path fill="#f6be55" d="M25 33L28 15L40 23L50 7L60 23L72 15L75 33Z"/>',
    '<path stroke="#fee29e" stroke-width="4" d="M50 28V14"/><circle fill="#ffd284" cx="50" cy="11" r="6"/><rect x="15" y="36" width="70" height="21" rx="8"/>',
    '<path d="M26 49L10 39L21 38L19 9L44 27H56L81 9L79 38L90 39L74 49Z"/>'
    ,'<path d="M22 45L20 14L45 27H55L80 14L78 45Z"/><path fill="#da8b8f" d="M25 21L27 33L36 27M75 21L73 33L64 27"/>'
  ][f];
  const collar=[
    'M35 72V98M65 72V98','M22 75L50 92L78 75','M28 72L73 97','M18 83L45 74L50 86L55 74L82 83','M16 86H84M35 72V99M65 72V99','M14 79L38 94L33 80L50 90L67 80L62 94L86 79'
  ][c];
  box.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="25" fill="#14334a"/><path fill="#ffe19b" d="M10 22L13 13L16 22L13 29ZM83 62L87 53L91 62L87 69Z"/><path fill="'+cloth+'" d="M10 100Q15 65 50 65T90 100Z"/><path stroke="'+trim+'" stroke-width="5" fill="none" d="'+collar+'"/><g fill="'+skin+'">'+ears+'<rect x="20" y="22" width="60" height="51" rx="'+(f===4?'14':'24')+'"/></g><rect x="26" y="37" width="48" height="30" rx="15" fill="'+(f===4?'#174564':f===6?'#202439':'#fff1ce')+'"/><g fill="'+(f===4?'#8df3fc':f===6?'#ffdb70':'#203445')+'"><ellipse cx="38" cy="49" rx="3.2" ry="4.5"/><ellipse cx="62" cy="49" rx="3.2" ry="4.5"/><path d="M45 55Q50 59 55 55Q50 65 45 55"/></g><circle cx="50" cy="76" r="5.5" fill="'+trim+'"/>'+(f===6?'<path stroke="#e55542" stroke-width="6" d="M31 68Q50 77 69 68"/><circle fill="#ffcb64" cx="50" cy="77" r="7"/><path stroke="#734625" stroke-width="1.6" d="M45 77H55M50 77V83"/>':'')+'</svg>';
  return box;
}
function show(){
  $('passport').hidden=false;
  $('portrait').replaceChildren(portrait(profile.face,profile.coat));
  $('heroName').textContent=profile.name||'小小冒險家';
  $('level').textContent='Lv. '+level+'　'+(stars>=5?'傳說冒險家':ranks[level-1]);
  const next=levels[level],base=levels[level-1];
  $('xpBar').style.width=(next?100*(xp-base)/(next-base):100)+'%';
  $('xp').textContent=canWrite?xp+' XP　'+(next?'再 '+(next-xp)+' XP 升級':'已達最高等級'):'無法儲存護照，請確認裝置設定';
  $('achieve').textContent='✦ 成就 '+stars+'/'+missions.length;
  $('dress').textContent=profile.name?'角色換裝':'建立角色';
}
function open(title){
  $('journalTitle').textContent=title;pane.replaceChildren();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function badges(){
  open('冒險家成就');
  const cap=el('div',undefined,'prize');
  cap.append(portrait(profile.face,profile.coat),el('b',stars>=5?'★ 傳說冒險家':'集滿五枚徽章，成為傳說冒險家！'));
  pane.append(cap);
  missions.forEach(([name,book,goal,max,,symbol],i)=>{
    const n=profile.earned[i],done=n===max;
    const item=el('section',undefined,'mission'+(done?' earned':''));
    const line=el('div');line.append(el('b',symbol+' '+name),el('b',(done?'✓ ':'')+n+' / '+max));
    item.append(line,el('p',book+' · '+goal));
    if(i===0)item.append(el('p','霧鎮線索 '+(profile.mistClues||0)+'/18 · '+(profile.mistClues===18?'已解鎖墨墨頭像':'每條 5 XP，集齊解鎖墨墨頭像')));
    pane.append(item);
  });
  pane.append(el('p','回書架時結算。前四本按書架記住的最遠頁碼，恐龍島與第零號月台按讀過的不同場景或頁面，每頁或每幕 1 XP。每項挑戰的最佳進度每格 5 XP，每枚徽章另加 40 XP。重讀和重置單本都不會重複加分或扣分。','fine'));
}
function dress(){
  open('我的冒險家');
  let f=profile.face,c=profile.coat;
  const top=el('div',undefined,'prize'),preview=el('div'), input=el('input');
  input.value=profile.name;input.maxLength=12;input.autocomplete='off';input.placeholder='取個暱稱吧';input.id='nickname';input.setAttribute('aria-label','冒險家暱稱');
  top.append(preview,input);
  pane.append(top,el('p','Lv. '+level+'　'+xp+' XP　·　暱稱和造型存在本機。','fine'));
  const choices=[];
  function paint(){
    preview.replaceChildren(portrait(f,c));
    choices.forEach(([b,kind,i])=>b.setAttribute('aria-pressed',(kind===faces?f:c)===i));
  }
  for(const kind of [faces,coats]){
    const group=el('div',undefined,'wardrobe');
    pane.append(el('h3',kind===faces?'頭像':'服裝'),group);
    kind.forEach(([title,min],i)=>{
      const b=el('button',undefined,'ghost');b.type='button';
      const mo=kind===faces&&i===6;
      b.disabled=mo?profile.mistClues!==18:level<min;b.append(portrait(kind===faces?i:f,kind===faces?c:i),el('span',title+(b.disabled?(mo?' · 霧鎮 18 關':' · Lv.'+min):'')));
      b.onclick=()=>{
        if(kind===faces)f=i;else c=i;
        choices.forEach(([other,k,j])=>other.firstChild.replaceWith(portrait(k===faces?j:f,k===faces?c:j)));
        paint()
      };
      choices.push([b,kind,i]);group.append(b);
    });
  }
  paint();
  const save=el('button','儲存角色','primary');save.id='saveHero';
  save.onclick=()=>{
    const name=label(input.value)||'小小冒險家';
    gather();Object.assign(profile,{name,face:f,coat:c});persist();show();dialog.close();
  };
  pane.append(save);
}
function refresh(){gather();show()}
$('journalClose').onclick=()=>dialog.close();
$('achieve').onclick=()=>{refresh();badges()};
$('dress').onclick=()=>{refresh();dress()};
window.addEventListener('shelf-ready',refresh);
window.addEventListener('storage',e=>{if(!dialog.open&&e.key!==id&&!$('library').hidden)refresh()});
refresh();
})();
