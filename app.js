'use strict';
const $=id=>document.getElementById(id),books=window.BOOKS, KEY='story-library-v1';
const getStore=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return {}}};let store=getStore(),book=null,page=1,mode=false,activeWord=null,readingSize=22;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function path(b,p){
  if(b.id==='mist' && p===1)return 'books/mist/cover.webp';
  if(b.id==='mist' && p===26)return 'books/mist/026.webp?v=mist-d16ac1fd4f70';
  if(b.id==='mist' && p===30)return 'books/mist/030.webp?v=mist-d021c7874cc3';
  if(b.id==='mist' && p===13)return 'books/mist/013.webp?v=shadowfix1';
  if(b.id==='mist' && [5,11,14,15,19,21,22,27,29,33,37,39,40,41,42,43,45,49,51].includes(p))return 'books/mist/'+String(p).padStart(3,'0')+'.webp?v=mist-review8-20261229';
  return `books/${b.id}/${String(p).padStart(3,'0')}.webp`
}
function pos(b){return Math.min(b.pages.length,Math.max(1,Number(store[b.id]?.page)||1))}
let voiceRun=0;
function stopVoice(){voiceRun++;aiPlaying=false;aiAudio.pause();if(aiAudio.readyState>0)aiAudio.currentTime=0;if('speechSynthesis'in window)speechSynthesis.cancel();$('voiceStatus').textContent=''}
function say(t,kind='story'){
  if(!('speechSynthesis'in window)){$('voiceStatus').textContent='這個瀏覽器不支援朗讀。';return}
  if(!t.trim())return;
  stopVoice();const run=voiceRun;
  const voices=speechSynthesis.getVoices(),tw=voices.filter(v=>v.lang.toLowerCase().replace('_','-')==='zh-tw');
  const v=tw.find(v=>/natural|neural|enhanced|premium|siri/i.test(v.name))||tw.find(v=>v.default)||tw[0]||voices.find(v=>v.lang.toLowerCase().startsWith('zh'));
  const parts=[];
  if(kind==='word')parts.push({text:t.trim(),dialogue:false});
  else{
    for(const block of t.split(/(「[^」]*」|『[^』]*』)/u)){
      const dialogue=/^[「『]/u.test(block);
      const cleaned=block.replace(/[「」『』]/gu,'').trim();
      if(!cleaned)continue;
      for(const sentence of cleaned.match(/[^。！？!?；;\n]+[。！？!?；;…]*|[。！？!?；;…]+/gu)||[]){
        const text=sentence.trim();if(!text||!/[\p{L}\p{N}]/u.test(text))continue;
        parts.push({text,dialogue});
      }
    }
  }
  if(!parts.length)return;
  let i=0;
  function next(){
    if(run!==voiceRun)return;
    if(i>=parts.length){$('voiceStatus').textContent='朗讀完畢';return}
    const part=parts[i++],u=new SpeechSynthesisUtterance(part.text);
    u.lang='zh-TW';if(v)u.voice=v;
    const question=/[？?]/u.test(part.text),excited=/[！!]/u.test(part.text),mystery=/[……]|突然|低聲|悄悄|神祕/u.test(part.text);
    u.rate=kind==='word'?.80:part.dialogue?(excited?1.02:0.96):mystery?.89:.94;
    u.pitch=kind==='word'?1.0:part.dialogue?(question||excited?1.16:1.10):mystery?.97:1.04;
    u.volume=1;
    u.onstart=()=>{if(run===voiceRun)$('voiceStatus').textContent='正在故事朗讀…'};
    u.onend=()=>{if(run===voiceRun)next()};
    u.onerror=e=>{if(run===voiceRun)$('voiceStatus').textContent=e.error==='canceled'||e.error==='interrupted'?'':'無法朗讀，請確認裝置已安裝中文語音。'};
    speechSynthesis.speak(u);
  }
  next();
}
// publishedAt is the first public release (ISO 8601 with time zone).
// Keep it unchanged when revising the artwork, audio or reader.
const interactiveBooks = [
  {
    id:'chess',title:'深海棋盤',genre:'海洋奇幻・動態朗讀',
    publishedAt:'2026-12-30T23:30:00+08:00',
    subtitle:'8 章 · 80 頁 · AI 多角色配音',
    description:'颱風過後，基隆港漂來一塊石棋盤，背面刻著「贏我一局，燈塔就亮」。\n小葵連三晚跟守塔的大海龜下棋，為了救迷路的漁船，下出最關鍵的一步。',
    cover:'books/chess/cover.webp',url:'chess.html',total:80,
    key:'chess-v1',records:'answers',loss:'閱讀紀錄',
    start:'下第一步棋 →',resume:'繼續下棋 →'
  },
  {
    id:'dodgeball-s1',title:'熱血躲避球：全校最弱的四年三班',genre:'校園運動・動態朗讀',
    publishedAt:'2026-12-30T20:23:17+08:00',
    subtitle:'8 章 · 80 頁 · AI 多角色配音',
    description:'四年三班輸得有多快？加油布上的「油」字還沒打開，比賽就結束了。\n小路把四十七秒的球賽搬到課桌上。七個積木小人排好了，鉛筆盒裡卻還有一個。\n喀啦！這次，他會看見誰在等球？',
    cover:'books/previews/dodgeball-s1.webp',url:'dodgeball-s1.html',total:80,
    key:'dodgeball-s1-v1',records:'answers',loss:'答題紀錄和戰術徽章',
    start:'上場比賽 →',resume:'繼續閱讀 →'
  },
  {
    id:'christmas-whale-2026',title:'聖誕夜，鯨魚來敲窗',genre:'聖誕奇幻・動態朗讀',
    publishedAt:'2026-12-20T16:14:04+08:00',
    subtitle:'8 章 · 80 頁 · AI 多角色配音',
    description:'篤、篤、篤。聖誕夜，燈塔頂樓的窗外，竟然游來一頭會飛的小鯨魚。\n「可以借我一盞燈嗎？媽媽找不到回家的路了。」\n小漁提起燈，海岸那頭卻有一盞燈跟著眨了三下。',
    cover:'books/previews/christmas-whale-2026.webp',url:'christmas-whale.html?v=whale-7f5ff4095ca7',total:80,
    key:'christmas-whale-2026-v1',records:'answers',loss:'解謎紀錄和星光徽章',
    start:'打開圓窗 →',resume:'繼續閱讀 →'
  },
  {
    id:'guozi-s2',title:'國字咒術師Ⅱ：雲海城的成語風暴',genre:'成語奇幻・動態朗讀',
    publishedAt:'2026-12-18T07:23:16+08:00',
    subtitle:'8 章 · 80 頁 · AI 多角色配音',
    description:'小宇一說「天馬行空」，畫在空中的路就變成了一匹飛馬。雲海城裡，誰把成語都變成真的了？跟著墨球和星墨四人隊，去找金色信封裡沒說完的那句話。',
    cover:'books/previews/guozi-s2.webp',url:'guozi-s2.html',total:80,
    key:'guozi-s2-v1',records:'answers',loss:'解謎紀錄和觀測星',
    start:'拆開金色信封 →',resume:'繼續冒險 →'
  },
  {
    id:'zero',title:'第零號月台：消失的13分鐘',genre:'動態朗讀・時間循環',
    publishedAt:'2026-12-14T12:01:04+08:00',
    subtitle:'10 章 · 100 頁 · 多角色配音',
    description:'七點半，時間又退回七點十七分。車票背後寫著「這已經是你第七次搭這班車了。」你認得自己的筆跡嗎？',
    cover:'books/zero/cover.webp',url:'zero.html',total:100,
    key:'story-zero-v1',records:'rail',loss:'車票簿、線索和廣播結局',
    start:'搭上列車 →',resume:'繼續旅程 →'
  },
  {
    id: 'dino', title: '恐龍島：失落的實驗室', genre: '恐龍養成・動態朗讀',
    publishedAt:'2026-12-13T21:58:02+08:00',
    subtitle: '64 幕分支故事 · 多角色配音',
    description: '一顆石頭打了個嗝，爸爸手機上跳出一封來自三千年前的信。選一顆蛋，帶著小恐龍去找失落的約定。',
    cover: 'books/dino/cover.webp', url: 'dino.html', total: 64,
    key: 'story-dino-v1', records: 'adventure', loss: '夥伴、圖鑑、謎題和結局收藏',
    start: '選一顆蛋 →', resume: '繼續探索 →'
  },
  {
    id: 'island', title: '無人島生存100天', genre: '海島探險・動態朗讀',
    publishedAt:'2026-12-13T10:20:26+08:00',
    subtitle: '海螺裡的約定 · 8 章 · 80 頁',
    description: '一百天後，回家的船只剩一格行李。收集物資、建造營地，和小逗一起找回三種聲音。',
    cover: 'books/island/cover.webp', url: 'island.html',
    key: 'story-island-100-v1', records: 'adventure', loss: '背包、營地、任務和結局收藏',
    start: '出發探險 →', resume: '繼續探險 →'
  },
  {
    id: 'guozi', title: '國字咒術師｜第一季完整版', genre: 'RPG 全彩互動・動態朗讀',
    publishedAt:'2026-12-12T19:51:17+08:00',
    subtitle: '消失的神祕文字 · 8 章 · 80 頁',
    description: '跟著小宇和墨球找回消失的國字。點句子重聽，多角色配音陪你闖過 17 個互動關卡、收集咒術。',
    cover: 'books/guozi-s1/cover.webp', url: 'guozi_s1_full_color.html',
    key: 'guozi-s1-preview-v1', records: 'answers', loss: '答題紀錄和咒術收藏',
    start: '開始互動冒險 →', resume: '繼續冒險 →'
  },
  {
    id: 'starcrew', title: '星際維修小隊｜第一季', genre: '科幻冒險・動態朗讀',
    publishedAt:'2026-12-13T01:43:19+08:00',
    subtitle: '消失的星際郵路 · 8 章 · 80 頁',
    description: '星星一顆顆熄滅，誰還在寄信？和阿澈、豆豆駕駛鯨魚號，解開星際郵路的祕密。',
    cover: 'books/starcrew/season/cover.webp', url: 'starcrew.html',
    key: 'story-starcrew-01', records: 'medals', loss: '任務紀錄和維修徽章',
    start: '加入維修小隊 →', resume: '繼續任務 →'
  }
];
const medalIds = ['belt','gears','beam','pulse','mirror','power','solar','pipe','water','heat','clock','balance','sort','loop','stamp','route','song'];

// Read again at the time of the action. Never overwrite an unreadable save with defaults.
function readProgress(key) {
  const data = JSON.parse(localStorage.getItem(key) ?? '{}');
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid book save');
  return data;
}
function quizKeys(data, id) {
  return Object.keys(data.quizzes || {}).filter(k => k.startsWith(id + '/'));
}
function changeProgress(b, reset) {
  const data = readProgress(b.key);
  if (b.url) {
    // Standalone readers use page zero for the cover. Collections derive from answers.
    data.page = 0;
    if (b.id === 'guozi' || b.id === 'christmas-whale-2026' || b.id === 'dodgeball-s1') data.chapterIntro = false;
    if (reset) { data[b.records] = {}; delete data.visited; }
  } else if (reset) {
    // The original reader shares storage with other stories and reading preferences.
    delete data[b.id];
    if (data.lastBook === b.id) delete data.lastBook;
    for (const key of quizKeys(data, b.id)) delete data.quizzes[key];
  } else {
    data[b.id] = { ...data[b.id], page: 1 };
  }
  localStorage.setItem(b.key, JSON.stringify(data));
  if (b.key === KEY) store = data;
}
function actionButton(kind, label, hint) {
  const button = el('button', undefined, 'ghost book-action ' + kind);
  button.type = 'button';
  button.title = hint;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const stroke = document.createElementNS(svg.namespaceURI, 'path');
  stroke.setAttribute('d', kind === 'reread'
    ? 'M3 4v6h6 M3.5 10a9 9 0 1 1 1 7'
    : 'M3 6h18 M9 6V3h6v3 M5 6l1.2 14a1 1 0 0 0 1 1h9.6a1 1 0 0 0 1-1L19 6 M10 10v7 M14 10v7');
  svg.append(stroke);
  button.append(svg, el('span', label));
  return button;
}
function confirmReset(b, onConfirm) {
  const dialog = $('resetDialog');
  $('resetBook').textContent = '《' + b.title + '》';
  $('resetLoss').textContent = '這會清除這本書的閱讀進度、' + b.loss + '，清除後無法復原。';
  $('cancelReset').onclick = () => dialog.close();
  $('confirmReset').onclick = () => {
    dialog.close();
    onConfirm();
  };
  dialog.showModal();
}
function appendBook(root, b) {
  if(b.id==='mist') b={...b,genre:'互動探案・動態朗讀',subtitle:'阿洛與墨墨 · 六案合訂本 · 54 頁',
    publishedAt:'2026-12-12T17:44:28+08:00',
    description:'鐘樓少響了一聲，黑貓在鏡子裡喊救命。動手轉鑰匙、追影子、聽廣播，替墨墨解開第七件委託。',
    loss:'調查線索、隱藏篇和推理挑戰紀錄',start:'加入調查 →',resume:'繼續探案 →'};
  const card = el('article', undefined, 'book');
  card.dataset.book = b.id;
  if (b.publishedAt) card.dataset.publishedAt = b.publishedAt;
  const cover = el('img', undefined, 'cover');
  cover.src = b.cover;
  cover.alt = b.title + ' 封面';
  const info = el('div', undefined, 'book-info');
  const title = el('h3', b.title);
  title.id = 'title-' + b.id;
  card.setAttribute('aria-labelledby', title.id);
  info.append(el('span', b.genre, 'genre'), title, el('p', b.subtitle), el('p', b.description));
  const progress = el('div', undefined, 'book-progress');
  const bar = el('div', undefined, 'mini-progress'), fill = el('i');
  bar.append(fill);
  const label = el('p');
  label.setAttribute('role', 'status');
  progress.append(label, bar);
  const actions = el('div', undefined, 'book-actions');
  const open = el('button', undefined, 'primary');
  const restart = actionButton('reread', '重新閱讀', '回到封面，保留' + b.loss);
  const reset = actionButton('reset', '重置進度', '清除這本書的進度、' + b.loss);
  reset.setAttribute('aria-haspopup', 'dialog');
  actions.append(open, restart, reset);
  card.append(cover, info, progress, actions);
  root.append(card);

  function refresh() {
    let data;
    try { data = readProgress(b.key); }
    catch {
      label.textContent = '無法讀取存檔，請檢查瀏覽器設定。';
      open.textContent = b.start;
      restart.disabled = reset.disabled = true;
      return;
    }
    const total = b.url ? (b.total || 80) : b.pages.length;
    const n = Math.min(total, Math.max(0, Math.trunc(Number(b.url ? data.page : data[b.id]?.page) || 0)));
    const hasRecords = Array.isArray(data.visited) && data.visited.length > 0 || (b.id==='zero' ? !!(data.rail?.solved?.length||data.rail?.ends?.length||data.rail?.paths?.length) : b.id === 'island' ?
      !!(Object.keys(data.adventure?.solved || {}).length || data.adventure?.endings?.length || data.adventure?.levels?.some(v=>v>0)) :
      b.url ? Object.keys(data[b.records] || {}).length > 0 : quizKeys(data, b.id).length > 0 || !!data[b.id]?.investigation?.clues?.length);
    const started = n > 0 || hasRecords;
    open.textContent = started ? b.resume : b.start;
    reset.disabled = !started;
    fill.style.width = n / total * 100 + '%';
    let text = n ? '上次停在 ' + n + ' / ' + total + ' 頁' : hasRecords ? '停在封面' : total + ' 頁 · 尚未開始';
    if (b.id === 'mist') {
      const found=window.mistCase?.count(data.mist)||0;
      text=started ? text+' · 線索 '+found+'/18' : '18 個解謎任務 · 6 枚徽記 · 隱藏番外篇';
    }
    if (b.id === 'zero') {
      text = started ? text+' · 線索 '+(data.rail?.solved?.length||0)+'/30 · 結局 '+(data.rail?.ends?.length||0)+'/3'
                     : '30 條線索 · 4 次換車廂 · 3 種結局';
    }
    if (b.id === 'dino') {
      const seen = Array.isArray(data.adventure?.seen) ? data.adventure.seen : [];
      const cards = data.adventure?.cards?.length || 0;
      const ends = [61,62,63,64].filter(p=>seen.includes(p)).length;
      fill.style.width = 100 * seen.length / total + '%';
      text = started ? (n?'第 '+n+' 幕':'停在封面')+' · 圖鑑 '+cards+'/30 · 結局 '+ends+'/4' : '3 位夥伴 · 30 張圖鑑 · 4 個結局';
    }
    if (b.id === 'island') {
      const done = Object.keys(data.adventure?.solved || {}).length;
      text = started ? text + ' · 任務 ' + done + '/24 · 結局 ' + (data.adventure?.endings?.length || 0) + '/3'
                     : '16 個選擇 · 8 道謎題 · 3 種結局';
    }
    if (b.id === 'starcrew') {
      const badges = medalIds.filter(id => data.medals?.[id] === true).length;
      text = started ? text + ' · 徽章 ' + badges + '/17' : '17 個維修任務 · 多角色配音';
    }
    if (b.id === 'dodgeball-s1') text = started ? (data.chapterIntro && n ? '上次停在第 '+Math.ceil(n/10)+' 章扉頁' : text) + ' · 戰術徽章 ' + Object.keys(data.answers || {}).length + '/16' : '16 道挑戰 · 7 個戰術板';
    if (b.id === 'christmas-whale-2026') text = started ? (data.chapterIntro && n ? '上次停在第 '+Math.ceil(n/10)+' 章扉頁' : text) + ' · 星光徽章 ' + Object.keys(data.answers || {}).length + '/16' : '80 幅插畫 · 16 道選讀謎題';
    if (b.id === 'guozi-s2') text = started ? text + ' · 觀測星 ' + Object.keys(data.answers || {}).length + '/16' : '24 幅插畫 · 16 道選讀謎題';
    if (!n && b.id === 'guozi' && Object.keys(data.answers || {}).length) text += ' · 已保留答題紀錄和收藏';
    label.textContent = text;
  }
  function read() {
    if (b.url) location.href = b.url;
    else { store = getStore(); openBook(b, pos(b)); }
  }
  function change(resetAll) {
    try { changeProgress(b, resetAll); }
    catch {
      label.textContent = '無法更新存檔，原有進度未變更。';
      return;
    }
    if (!resetAll) return read();
    refresh();
    label.textContent = '進度已重置 · ' + (b.url ? (b.total || 80) : b.pages.length) + ' 頁';
    open.focus({preventScroll:true});
  }
  open.onclick = read;
  restart.onclick = () => change(false);
  reset.onclick = () => confirmReset(b, () => change(true));
  refresh();
}

function shelf() {
  window.ReaderUI?.home();
  window.mistCase?.leave();
  stopVoice();
  autoStory = false;
  book = null;
  document.body.classList.remove('reading');
  $('library').hidden = false;
  $('reader').hidden = true;
  const root = $('books');
  root.replaceChildren();
  appendBook(root, interactiveBooks.find(b=>b.id==='zero'));
  for (const b of books.filter(b => b.id !== 'magic')) {
    appendBook(root, {...b, key: KEY, cover: path(b,1), loss: '閱讀挑戰的答案', start: '打開故事 →', resume: '繼續閱讀 →'});
  }
  for (const b of interactiveBooks) if(b.id!=='zero')appendBook(root, b);
  window.dispatchEvent(new Event('shelf-ready'));
  $('count').textContent = root.children.length + ' 本故事';
  window.scrollTo(0,0);
}
window.addEventListener('pageshow',e=>{if(e.persisted&&!book)shelf()});
function openBook(b,p){book=b;page=p;mode=!!store.textMode;document.body.classList.add('reading');$('library').hidden=true;$('reader').hidden=false;$('bookTitle').textContent=b.title;$('pageTotal').textContent=' / '+b.pages.length;$('pageNum').max=b.pages.length;$('pdf').href=`books/${b.id}/book.pdf`+(b.id==='mist'?'?v=mist-review8-20261229':'');setPage(p)}
function showWord(v){stopVoice();activeWord=v;$('wordTitle').textContent=v.word;$('zhuyin').textContent=v.zhuyin;$('meaning').textContent=v.meaning;if(!$('wordDialog').open)$('wordDialog').showModal()}
function richParagraph(t,vs){const p=el('p');let cursor=0;while(cursor<t.length){let hits=vs.map(v=>({v,i:t.indexOf(v.word,cursor)})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i||b.v.word.length-a.v.word.length);if(!hits.length){p.append(document.createTextNode(t.slice(cursor)));break}const {v,i}=hits[0];p.append(document.createTextNode(t.slice(cursor,i)));const btn=el('button',v.word,'inline-word');btn.onclick=()=>showWord(v);p.append(btn);cursor=i+v.word.length}return p}

const QUIZZES={"magic/10":{"title":"小小咒術師的閱讀挑戰","intro":"故事完成！來看看你記得多少吧。","questions":[{"q":"國字為什麼會消失？","options":["墨球不小心打開封印。","老師把書本藏起來。","小宇忘記帶課本。"],"correct":0,"explain":"墨球在書桌旁承認，自己不小心打開了封印。"},{"q":"墨球為什麼躲在書桌下？","options":["牠想睡覺。","牠怕自己不會認字，被大家笑。","牠在找食物。"],"correct":1,"explain":"墨球有很多字不認識，又怕被大家笑，所以躲起來了。"},{"q":"如果你遇到不認識的字，你會怎麼辦？","example":"例如：先看注音、查字典，或請家人和老師幫忙，再試著自己念一次。你的答案也可以不一樣。"}]},"mist/53":{"title":"小偵探推理挑戰","intro":"六個案件都解開了！試試你的觀察力。","questions":[{"q":"阿洛如何知道鐘樓並不是普通的故障？","options":["因為鐘樓看起來很古老。","手錶、掛鐘和烤箱計時器同時停止，但阿洛仍然會餓。","因為墨墨不喜歡鐘聲。"],"correct":1,"explain":"多種計時器一起停在六點，但人的生活仍在繼續，表示不只是單一時鐘故障。"},{"q":"森林裡的黑影看起來很可怕，為什麼阿洛沒有直接把它當成敵人？","options":["黑影曾提供線索，帶他們找到樹根牢籠。","所有黑影都一定是好人。","黑影和阿洛長得一模一樣。"],"correct":0,"explain":"黑影曾指出水晶的位置，也幫忙找到被困住的影子，不能只憑外表判斷。"},{"q":"黑板的預言真的發生了，為什麼仍不能完全相信灰色粉筆？","options":["灰色粉筆寫的字太小。","所有預言都一定不會發生。","預言只是可能結果，灰粉筆利用真消息混入錯誤指示。"],"correct":2,"explain":"真正的預言不等於必須服從的命令，灰粉筆混入假指示來取得信任。"},{"q":"阿洛用什麼證據確認列車上的時間沒有真的倒流？","options":["車廂秒針仍向前走，記憶碎片能讓窗外影像停止。","列車的座位是紅色的。","車票上有十三號月台。"],"correct":0,"explain":"車窗播放的是記憶影像，不是現實時間真的倒流。"},{"q":"阿洛怎麼判斷庭院裡的小晴是真的？","options":["她穿著紅色外套。","她記得海邊的約定，也能說出今天才發生的事。","她只會一直重複同一句話。"],"correct":1,"explain":"真正的小晴能記得約定，也能產生新的記憶；假影像只能重播舊內容。"},{"q":"最後一道藍線代表什麼？","options":["一枚藏起來的神奇水晶。","讓時間回到二十年前的命令。","共同確認與同意，不能只由一個人決定全鎮的時間。"],"correct":2,"explain":"程先生的行動影響所有鎮民，所以最後一道規則必須由大家共同確認。"}]}};
let quizOriginal=false;
const quizPanel=el('section',undefined,'interactive-quiz');
quizPanel.id='interactiveQuiz';quizPanel.hidden=true;
$('readerBody').append(quizPanel);
const quizStyle=el('style');
quizStyle.textContent=`
.interactive-quiz{width:min(100%,740px);margin:auto;background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:clamp(16px,4vw,32px);box-shadow:var(--shadow);color:var(--ink)}
.interactive-quiz h2{font-size:clamp(24px,4vw,34px);line-height:1.3;margin:8px 0}
.interactive-quiz p{line-height:1.7}
.quiz-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:20px 0}
.quiz-score{color:var(--gold);font-weight:800;font-size:17px}
.quiz-item{margin:14px 0;padding:clamp(14px,3vw,22px);border:1px solid var(--line);background:var(--bg);border-radius:16px}
.quiz-item h3{font-size:clamp(18px,3vw,22px);line-height:1.65;margin:0 0 14px}
.quiz-option{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font-size:clamp(16px,2.6vw,19px);line-height:1.6;color:var(--ink);background:var(--panel);border:1px solid var(--line);border-radius:12px;min-height:50px;padding:12px;margin:8px 0;white-space:normal}
.quiz-option:hover{border-color:var(--gold)}
.quiz-letter{display:grid;place-items:center;flex:0 0 30px;height:30px;border:1px solid currentColor;border-radius:50%;font-weight:800}
.quiz-option.good{background:#124b3a;color:#d4ffeb;border-color:#54d5a0}
.quiz-option.bad{background:#542c33;color:#ffe3e4;border-color:#f1a0a0}
.day .quiz-option.good{background:#d9f4e4;color:#165337;border-color:#33835c}
.day .quiz-option.bad{background:#ffe1e1;color:#912c38;border-color:#c65a63}
.quiz-feedback{padding:12px 14px;border-radius:10px;background:var(--surface);font-size:16px;line-height:1.65;margin:12px 0 0;white-space:pre-wrap}
.quiz-write{width:100%;min-height:100px;resize:vertical;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--ink);font:inherit;margin:0 0 10px}
.quiz-finish{font-weight:800;text-align:center;color:var(--gold);font-size:20px;line-height:1.5;margin:18px 0 0}
.quiz-option:focus-visible,.quiz-write:focus-visible{outline:3px solid #7ac8f9;outline-offset:3px}
`;
document.head.append(quizStyle);
function currentQuiz(){return book?QUIZZES[book.id+'/'+page]:null}
function renderQuiz(){
 const q=currentQuiz();if(!q)return;
 const key=book.id+'/'+page;store.quizzes=store.quizzes||{};
 const answers=store.quizzes[key]||(store.quizzes[key]={});
 quizPanel.replaceChildren(el('p','READING QUEST · 閱讀闖關','eyebrow'),el('h2',q.title),el('p',q.intro,'quiet'));
 const top=el('div',undefined,'quiz-top'),score=el('div',undefined,'quiz-score');score.setAttribute('role','status');
 const reset=el('button','重新挑戰 ↻','ghost');reset.type='button';reset.onclick=()=>{delete store.quizzes[key];save();renderQuiz()};top.append(score,reset);quizPanel.append(top);
 const finish=el('div',undefined,'quiz-finish');finish.setAttribute('role','status');
 function updateScore(){
  const scored=q.questions.filter(x=>Array.isArray(x.options)).length;
  const answered=q.questions.filter((x,i)=>x.options&&Number.isInteger(answers[i])).length;
  const correct=q.questions.filter((x,i)=>x.options&&answers[i]===x.correct).length;
  score.textContent='已回答 '+answered+' / '+scored+' 題　｜　答對 '+correct+' 題';
  finish.textContent=correct===scored?'★ 太棒了！選擇題全部答對！':answered===scored?'挑戰完成！可以再試試答錯的題目。':'';
 }
 q.questions.forEach((item,i)=>{
  const card=el('section',undefined,'quiz-item');card.append(el('h3',String(i+1).padStart(2,'0')+'　'+item.q));
  const feedback=el('div',undefined,'quiz-feedback');feedback.setAttribute('role','status');feedback.hidden=true;
  if(item.options){
   const buttons=item.options.map((opt,j)=>{
    const b=el('button',undefined,'quiz-option');b.type='button';b.setAttribute('aria-pressed','false');
    b.append(el('span',String.fromCharCode(65+j),'quiz-letter'),el('span',opt));
    b.onclick=()=>{answers[i]=j;save();paint();updateScore()};card.append(b);return b;
   });
   function paint(){
    const chosen=answers[i];
    buttons.forEach((b,j)=>{b.classList.toggle('good',Number.isInteger(chosen)&&j===item.correct);b.classList.toggle('bad',chosen===j&&j!==item.correct);b.setAttribute('aria-pressed',String(chosen===j))});
    feedback.hidden=!Number.isInteger(chosen);
    if(!feedback.hidden)feedback.textContent=(chosen===item.correct?'答對了！ ★':'再想想！正確答案是 '+String.fromCharCode(65+item.correct)+'。')+'\n'+item.explain;
   }
   card.append(feedback);paint();
  }else{
   const area=el('textarea',undefined,'quiz-write');area.placeholder='可以打字，也可以直接跟家人說喔！';area.setAttribute('aria-label',item.q);area.value=typeof answers[i]==='string'?answers[i]:'';
   area.oninput=()=>{answers[i]=area.value;save()};
   const reveal=el('button','看看參考答案','ghost');reveal.type='button';reveal.onclick=()=>{feedback.hidden=!feedback.hidden;feedback.textContent=item.example;reveal.textContent=feedback.hidden?'看看參考答案':'收起參考答案'};
   card.append(area,reveal,feedback);
  }
  quizPanel.append(card);
 });
 quizPanel.append(finish);updateScore();
}
function syncQuizMode(){
 const q=currentQuiz();
 quizPanel.hidden=!q||quizOriginal;
 $('pageStage').hidden=!!q&&!quizOriginal;
 $('viewMode').textContent=q?(quizOriginal?'回到互動挑戰':'查看原書頁面'):(mode?'回到圖文頁':'文字模式');
 if(q){$('textPage').hidden=true;$('readerBody').classList.remove('text-mode');$('viewMode').setAttribute('aria-pressed',String(quizOriginal))}
}

function renderMode(){ $('textPage').hidden=!mode;$('readerBody').classList.toggle('text-mode',mode);$('viewMode').textContent=mode?'回到圖文頁':'文字模式';$('viewMode').setAttribute('aria-pressed',String(mode));store.textMode=mode;save();syncQuizMode()}
function setPage(n){if(!book)return;stopVoice();n=Number(n);if(!Number.isFinite(n))n=page;page=Math.max(1,Math.min(book.pages.length,Math.trunc(n)));const d=book.pages[page-1],src=path(book,page),img=$('pageImage');img.src=src;img.alt=`${book.title} 第${page}頁：${d.title}`;img.classList.remove('turn');void img.offsetWidth;img.classList.add('turn');$('pageTitle').textContent=d.title;$('paragraphs').replaceChildren(...d.paragraphs.map(t=>richParagraph(t,d.vocab)));$('vocabWords').replaceChildren();$('vocabBox').hidden=!d.vocab.length;for(const v of d.vocab){const btn=el('button',v.word+'　'+v.zhuyin);btn.append(el('span',v.meaning));btn.onclick=()=>showWord(v);$('vocabWords').append(btn)}const part=book.toc.filter(t=>t.page<=page).at(-1);$('chapter').textContent=part?.title||d.title;$('pageNum').value=page;$('progressBar').style.width=page/book.pages.length*100+'%';$('prev').disabled=page===1;$('next').disabled=false;$('next').textContent=page===book.pages.length?'完成・回書架':'下一頁 →';store[book.id]={...store[book.id],page};store.lastBook=book.id;save();history.replaceState(null,'',`#${book.id}/${page}`);quizOriginal=false;if(currentQuiz())renderQuiz();renderMode();syncAiAudio();window.mistCase?.refresh();window.ReaderUI?.render();window.mistMotion?.page();window.scrollTo(0,0);if(page<book.pages.length){const pre=new Image();pre.src=path(book,page+1)}}
function home(){history.replaceState(null,'','#home');shelf()}
function forward(listen=false){
  if(window.mistCase?.intercept(listen))return;
  if(page>=book.pages.length)home();
  else {setPage(page+1);if(listen)playAi()}
}
$('back').onclick=home;$('prev').onclick=()=>setPage(page-1);$('next').onclick=()=>forward();$('go').onclick=()=>setPage($('pageNum').value);$('pageNum').addEventListener('keydown',e=>{if(e.key==='Enter')setPage(e.target.value)});$('viewMode').onclick=()=>{if(currentQuiz()){quizOriginal=!quizOriginal;syncQuizMode();if(book.id==='mist'){stopVoice();syncAiAudio();window.ReaderUI?.render()}}else{mode=!mode;renderMode()}};$('speak').onclick=()=>{const d=book.pages[page-1];const q=currentQuiz();say(q&&!quizOriginal?q.questions.map((x,i)=>'第'+(i+1)+'題。'+x.q+' '+(x.options||[]).map((v,j)=>String.fromCharCode(65+j)+'。'+v).join(' ')).join('\n'):d.paragraphs.join('\n'))};$('stop').onclick=stopVoice;$('selectedSpeak').onclick=()=>{const t=window.ReaderUI?.selection() || window.getSelection()?.toString().trim();if(t)say(t);else $('voiceStatus').textContent='先長按或拖曳選取想聽的文字。'};$('wordSpeak').onclick=()=>{if(activeWord)say(activeWord.word,'word')};$('closeWord').onclick=()=>{$('wordDialog').close();stopVoice()};$('wordDialog').addEventListener('click',e=>{if(e.target===$('wordDialog'))$('wordDialog').close()});$('larger').onclick=()=>{readingSize=Math.min(34,readingSize+2);document.documentElement.style.setProperty('--reading-size',readingSize+'px')};$('smaller').onclick=()=>{readingSize=Math.max(16,readingSize-2);document.documentElement.style.setProperty('--reading-size',readingSize+'px')};$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else $('voiceStatus').textContent='此裝置可使用 Safari 加入主畫面，或橫向／直向閱讀。'}catch{$('voiceStatus').textContent='此瀏覽器目前不支援全螢幕。'}};
function theme(){document.body.classList.toggle('day',store.theme==='day');$('theme').textContent=store.theme==='day'?'☀ 日間':'☾ 夜間'}$('theme').onclick=()=>{store.theme=store.theme==='day'?'night':'day';save();theme()};theme();
let touch=null;$('pageStage').addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});$('pageStage').addEventListener('touchend',e=>{if(!touch||!book)return;let dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)dx<0?forward():setPage(page-1)},{passive:true});document.addEventListener('keydown',e=>{if(!book||document.querySelector('dialog[open]')||['INPUT','TEXTAREA','BUTTON'].includes(document.activeElement?.tagName))return;if(e.key==='ArrowRight'&&page<book.pages.length)forward();if(e.key==='ArrowLeft')setPage(page-1)});


const aiTracks=window.STORY_AUDIO||{};
const aiButton=el('button','🎧 AI 故事朗讀','primary');
const aiAuto=el('button','連續播放：關','ghost');
aiButton.type=aiAuto.type='button';aiButton.hidden=aiAuto.hidden=true;
aiAuto.setAttribute('aria-pressed','false');
document.querySelector('.read-tools').append(aiButton,aiAuto);
const aiAudio=document.createElement('audio');aiAudio.id='aiAudio';aiButton.id='audioPlay';aiAuto.id='autoRead';aiAudio.controls=true;aiAudio.preload='none';aiAudio.hidden=true;
aiAudio.style.cssText='margin:8px auto 14px;width:min(100%,520px)';
aiAudio.setAttribute('aria-label','AI 故事配音播放器');
document.querySelector('.read-tools').after(aiAudio);
let autoStory=false,aiPlaying=false;
function trackId(p=page){return book?.id==='mist'&&p===53&&p===page&&quizOriginal?'53-original':String(p)}
function trackFor(p=page){return book?aiTracks[book.id+'/'+trackId(p)]:undefined}
function trackUrl(){const id=trackId(),file=id==='53-original'?'053-original':String(page).padStart(3,'0');return 'books/'+book.id+'/audio/'+file+'.mp3?v='+encodeURIComponent(trackFor())}
function paintAuto(){
 aiAuto.textContent='連續播放：'+(autoStory?'開':'關');
 aiAuto.setAttribute('aria-pressed',String(autoStory));
}
aiAuto.onclick=()=>{autoStory=!autoStory;paintAuto();$('voiceStatus').textContent=autoStory?'連續播放已開啟，點擊 AI 故事朗讀開始。':'連續播放已關閉。'};
function syncAiAudio(){
 const hasAi=!!trackFor();
 aiButton.hidden=aiAuto.hidden=!hasAi;
 $('speak').hidden=hasAi;
 aiAudio.pause();aiAudio.hidden=true;aiAudio.removeAttribute('src');
 if(hasAi&&book.id==='mist'){aiAudio.preload='metadata';aiAudio.src=trackUrl()}else{aiAudio.preload='none'}
 aiAudio.load();
 paintAuto();
}
function playAi(offset=0){
 const track=trackFor();if(!track||(currentQuiz()&&book.id!=='mist'))return;
 stopVoice();const run=voiceRun;
 aiPlaying=true;
 aiAudio.src=trackUrl();
 if(book.id==='mist'&&Number.isFinite(offset)&&offset>0)aiAudio.currentTime=offset;
 aiAudio.hidden=false;
 $('voiceStatus').textContent='載入 AI 配音…';
 aiAudio.play().then(()=>{if(run===voiceRun)$('voiceStatus').textContent='正在播放 AI 多角色配音';}).catch(()=>{if(run===voiceRun){aiPlaying=false;$('voiceStatus').textContent='無法自動播放，請再按一次 AI 故事朗讀，或使用裝置朗讀。';}});
}
aiButton.onclick=playAi;
aiAudio.addEventListener('ended',()=>{
 if(!aiPlaying||!book||!aiAudio.ended)return;
 aiPlaying=false;
 if(book.id==='mist'&&page===53){$('voiceStatus').textContent='推理挑戰朗讀完畢，完成挑戰後再翻至解答。';return;}
 if(autoStory&&page<book.pages.length&&trackFor(page+1)){forward(true);return;}
 if(autoStory&&book.id==='magic'&&page===9){setPage(10);$('voiceStatus').textContent='故事讀完了！開始閱讀挑戰吧。';return;}
 $('voiceStatus').textContent=autoStory?'本段故事播放完畢，接下來請手動閱讀。':'AI 配音播放完畢';
});
aiAudio.addEventListener('play',()=>{if(book&&trackFor()&&aiAudio.getAttribute('src')){if('speechSynthesis'in window)speechSynthesis.cancel();aiPlaying=true;$('voiceStatus').textContent='正在播放 AI 多角色配音'}});
aiAudio.addEventListener('pause',()=>{if(aiPlaying&&!aiAudio.ended)$('voiceStatus').textContent='AI 配音已暫停'});
aiAudio.addEventListener('error',()=>{if(aiPlaying&&aiAudio.getAttribute('src')){aiPlaying=false;$('voiceStatus').textContent='音檔尚未發布或載入失敗，可以使用裝置朗讀。'}});

window.storyIndex={
  current:()=>page, source:()=>book, record:()=>store[book.id], save,
  go:n=>setPage(n)
};

function route(){const [id,p]=location.hash.slice(1).split('/'),b=books.find(b=>b.id===id);if(b)openBook(b,Number(p)||pos(b));else shelf()}window.addEventListener('hashchange',route);route();
