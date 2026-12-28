// 星際維修小隊 · 第一季。Story, artwork, audio, and interaction state have separate files.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const data = window.STARCREW;
const tracks = window.STARCREW_AUDIO || {};
const pages = data.pages;
const KEY = 'story-starcrew-01';
const missions = pages.flatMap((p,i) => p.task ? [{...p.task, page:i+1}] : []);
const chapterOf = n => Math.max(0, Math.floor((n-1)/10));
const heading = i => '第'+'一二三四五六七八'[i]+'章｜'+data.chapters[i];
const revisedArt = {
  "8": "6260d52139a2",
  "10": "0031dcdaa777",
  "14": "7fdbca0bbdc5",
  "17": "5daf9f8ffb74",
  "20": "1411a92c5b45",
  "25": "9176343e1b23",
  "30": "151a5e9eb3e9",
  "31": "413072fa5c23",
  "46": "c655a42f80d6",
  "47": "89b2279625e7",
  "48": "08a8c0905f10",
  "49": "50a114a181e9",
  "50": "7948dd0717bc",
  "54": "6cae062bc712",
  "56": "dc8673d1ee66",
  "57": "85ff45995e76",
  "59": "967e808208e3",
  "60": "c659eef10816",
  "61": "8a43190cfea0",
  "63": "723d6ebb7ad9",
  "65": "75e8cac0b91d",
  "66": "b6e025a34973",
  "67": "3bdac2af321c",
  "69": "6eb17efe8b38",
  "72": "713d606da858",
  "74": "9512885e1632",
  "78": "37ad3b80fd71"
};
const illustration = n => 'books/starcrew/' + (n>10?'season/':'') + String(n).padStart(3,'0') + '.webp' + (revisedArt[n]?'?v='+revisedArt[n]:'');
const cast = {kid:'阿澈',bot:'豆豆',gran:'外婆'};
const last = pages.length;
const audio = $('aiAudio');
const status = $('voiceStatus');
const home = 'index.html#home';
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, action, cls = 'ghost') {
  const b = el('button', text, cls);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Math.trunc(Number(value) || 0)));
}
function readState() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {}
  return {};
}
const state = readState();
if (!state.medals || typeof state.medals!=='object') state.medals = {};
let page = clamp(state.page, 0, last);
let textMode = !!state.textMode;
let readingSize = clamp(state.font || 22, 16, 34);
let activeWord = null;
function save() {
  Object.assign(state, {page, font: readingSize, textMode});
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
function current() { return page ? pages[page - 1] : null; }
function track() {
  return /^[a-f0-9]{64}$/.test(tracks[page]) ? tracks[page] : null;
}

// As in Mist, each visit starts in single-page mode. No audio on page load.
let continuous = false;
let voiceRun = 0;
let gate = false;
function resetAudio() {
  motion?.clear();
  ++voiceRun;
  gate = false;
  audio.onended = audio.onplay = audio.onpause = audio.onerror = null;
  audio.pause();
  if (audio.hasAttribute('src')) {
    audio.removeAttribute('src');
    audio.load();
  }
  audio.hidden = true;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  status.textContent = '';
}
function stopVoice() { resetAudio(); }
function syncControls() {
  const hasAi = !!track();
  $('speak').hidden = hasAi;
  $('audioPlay').hidden = !hasAi;
  $('autoRead').hidden = !hasAi || !page;
  $('autoRead').setAttribute('aria-pressed', String(continuous));
  $('autoRead').textContent = '連續播放：' + (continuous ? '開' : '關');
}
$('autoRead').onclick = () => {
  continuous = !continuous;
  gate = false;
  syncControls();
  status.textContent = continuous
    ? (audio.paused ? '連續播放已開啟，點擊 AI 故事朗讀開始。' : '連續播放已開啟。')
    : '連續播放已關閉。';
};
function playAi(offset=0) {
  const digest = track();
  if (!digest) return;
  resetAudio();
  const run = voiceRun;
  const n = page;
  const valid = () => run === voiceRun && n === page;
  const failed = () => {
    if (!valid()) return;
    resetAudio();
    $('speak').hidden = false;
    status.textContent = '音檔載入失敗，請重試或使用裝置朗讀。';
  };
  audio.onplay = () => {
    if (valid() && !audio.paused) status.textContent = '正在播放 AI 多角色配音';
  };
  audio.onpause = () => {
    if (valid() && audio.paused && !audio.ended) status.textContent = 'AI 配音已暫停';
  };
  audio.onerror = () => { if (audio.error) failed(); };
  audio.onended = () => {
    if (!valid() || !audio.ended) return;
    if (!page) { status.textContent = '封面朗讀完畢'; return; }
    if (current().task && !continuous) {
      status.textContent = '請到維修臺試一試！';
      $('challenge').scrollIntoView({block:'center'});
    } else if (page === last || !continuous) {
      status.textContent = page === last ? '第一季朗讀完畢！' : 'AI 配音播放完畢';
    } else if (current().task) {
      gate = true;
      status.textContent = '已停在維修任務。按「下一頁」繼續朗讀。';
      $('challenge').scrollIntoView({block: 'center'});
    } else {
      forward(true);
    }
  };
  audio.src = 'books/starcrew/audio/' + String(n).padStart(3, '0') + '.mp3?v=' + digest.slice(0,12);
  if(offset>0){
    audio.addEventListener('loadedmetadata',()=>{
      if(valid()) audio.currentTime=Math.min(offset,audio.duration);
    },{once:true});
  }
  audio.hidden = false;
  status.textContent = '載入 AI 配音…';
  audio.play().catch(error => {
    if (!valid()) return;
    if (error.name === 'NotSupportedError' || audio.error) failed();
    else status.textContent = '請按播放器上的播放鍵繼續朗讀。';
  });
}
$('audioPlay').onclick = () => playAi();
function fromPhrase(t){
  if (!track()) return;
  if (!audio.hasAttribute('src') || audio.readyState<1 || audio.error) return playAi(t);
  gate=false;
  audio.currentTime=t;
  if(audio.paused) audio.play().catch(e=>{if(e.name!=='AbortError')status.textContent='請按朗讀繼續。'});
}
const motion=window.starcrewMotion?.(fromPhrase);
$('stop').onclick = stopVoice;
window.addEventListener('pagehide', resetAudio);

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
function pageText() {
  const p = current();
  if (p) return p.lines.map(row=>row[1]).concat(p.task?.prompt || '').join('\n');
  return [data.title, $('pageTitle').textContent, ...Array.from($('paragraphs').querySelectorAll('p')).map(p=>p.textContent)].join('\n');
}
$('speak').onclick = () => say(pageText());
$('selectedSpeak').onclick = () => {
  const selection = window.ReaderUI?.selection() || window.getSelection()?.toString().trim();
  if (selection) say(selection);
  else status.textContent = '先長按或拖曳選取想聽的文字。';
};
function showWord(v) {
  stopVoice();
  activeWord = v;
  $('wordTitle').textContent = v.word;
  $('zhuyin').textContent = v.zhuyin;
  $('meaning').textContent = v.meaning;
  $('wordDialog').showModal();
}
// The dialog close event can arrive after a new page or a new MP3 has started.
let wordRun = null;
$('wordSpeak').onclick = () => {
  if (!activeWord) return;
  say(activeWord.word, 'word');
  wordRun = voiceRun;
};
$('wordDialog').onclose = () => {
  if (wordRun === voiceRun) stopVoice();
  wordRun = null;
};
$('closeWord').onclick = () => $('wordDialog').close();
for (const dialog of [$('wordDialog'), $('modal')]) {
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
}
function richParagraph(t,vs){const p=el('p');let cursor=0;while(cursor<t.length){let hits=vs.map(v=>({v,i:t.indexOf(v.word,cursor)})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i||b.v.word.length-a.v.word.length);if(!hits.length){p.append(document.createTextNode(t.slice(cursor)));break}const {v,i}=hits[0];p.append(document.createTextNode(t.slice(cursor,i)));const btn=el('button',v.word,'inline-word');btn.onclick=()=>showWord(v);p.append(btn);cursor=i+v.word.length}return p}

const medals = () => missions.filter(m => state.medals[m.id] === true).length;
const updateCount = () => { $('inventory').textContent = '維修徽章 ' + medals() + '/' + missions.length; };
function showInventory() {
  const total = medals();
  const complete = total===missions.length;
  const joined = missions.filter(m=>m.page<=10).every(m=>state.medals[m.id]===true);
  const title = el('h2', complete ? '全季達成・向日葵勳章' : joined ? '星際維修小隊・正式隊員' : '我的維修徽章');
  title.id = 'collectionTitle';
  const body = $('modalBody');
  body.replaceChildren(title);
  if (joined || complete) {
    const img=el('img');
    img.src=complete ? illustration(81) : 'books/starcrew/011.webp';
    img.alt=complete ? '阿澈和豆豆戴上向日葵勳章' : '阿澈和豆豆頒給你一枚星形齒輪勳章';
    body.append(img);
  }
  body.append(el('p', complete ? '謝謝你修好星際郵路，讓每一封信都能回家。' : '已收集 ' + total + ' / '+missions.length+'，點選任務就可以回去挑戰。'));
  let group=-1;
  for (const m of missions) {
    if (group!==chapterOf(m.page)) {
      group=chapterOf(m.page);
      body.append(el('h3',heading(group)));
    }
    const done=state.medals[m.id]===true;
    const b=button((done?'★ ':'☆ ') + (done?m.award:m.title), () => {
      $('modal').close();
      go(m.page);
      $('challenge').scrollIntoView({block:'center'});
    }, done?'badge earned':'badge');
    b.append(el('small','第 '+m.page+' 頁 →'));
    body.append(b);
  }
  $('modal').showModal();
  $('modal').scrollTop=0;
}
$('inventory').onclick = showInventory;
$('close').onclick = () => $('modal').close();
function renderMode() {
  $('readerBody').classList.toggle('text-mode', textMode && page>0);
  $('viewMode').hidden = !page;
  $('viewMode').textContent = textMode ? '回到圖文頁' : '文字模式';
  $('viewMode').setAttribute('aria-pressed',String(textMode));
  $('textPage').querySelector('.text-options').hidden = !page || !textMode;
  $('vocabBox').hidden = !page || !textMode;
}
function render() {
  const p = current();
  $('bookTitle').textContent = data.title;
  $('chapter').textContent = p ? heading(chapterOf(page)) : '第一季｜'+data.subtitle;
  $('readerBody').classList.toggle('jacket', !page);
  $('pageImage').src = illustration(page);
  $('pageImage').alt = p ? p.alt : '阿澈和豆豆駕著藍色鯨魚郵船穿過星空';
  $('pageImage').classList.remove('turn');
  void $('pageImage').offsetWidth;
  $('pageImage').classList.add('turn');
  $('folio').textContent = !p ? '第一季  /  太空郵局' : '星際維修小隊   /   ' + String(page).padStart(2,'0') + '   —   '+last;
  $('pageTitle').textContent = p ? p.title : data.subtitle;
  const story = $('paragraphs');
  story.replaceChildren();
  if (!p) {
    story.append(el('p','郵船打了個嗝，二十四封信全飛了回來。好不容易送出生日禮物，通往外婆家的星星卻一顆顆熄滅了。跟阿澈和豆豆一起出發，找回消失的郵路！'),
                 el('p','8 章 80 頁   ·   17 個維修任務   ·   多角色配音','facts'),
                 button('開始第一章 →',()=>go(1),'primary begin'));
  } else {
    const [word,zhuyin,meaning] = p.word;
    const v = {word,zhuyin,meaning};
    for (const [role,line] of p.lines) {
      const para = richParagraph(line,[v]);
      if (role !== 'n') {
        para.className='dialogue '+role;
        para.prepend(el('span',cast[role],'speaker'));
      }
      story.append(para);
    }
    const explain=button(word+'　'+zhuyin,()=>showWord(v),'');
    explain.append(el('span',meaning));
    $('vocabWords').replaceChildren(explain);
    if (p.task) story.append(button('進入維修臺 ↓',()=>$('challenge').scrollIntoView({block:'center',behavior:'smooth'}),'jump-task'));
    if (page<last && page%10===0) {
      story.append(button('接著讀 '+heading(chapterOf(page+1))+' →',()=>forward(),'jump-task'));
    }
    if (page===last) story.append(button('★ 查看我的維修徽章',showInventory,'jump-task'),button('再讀一次',()=>go(1),'again'));
  }
  const box=$('challenge');
  box.replaceChildren();
  box.hidden=!p?.task;
  if (p?.task) window.StarWorkbench.mount(box, p.task, state.medals[p.task.id]===true, () => {
    state.medals[p.task.id]=true;
    updateCount();
    save();
  });
  $('pageNum').value = page || '';
  $('pageNum').placeholder = '封面';
  $('pageTotal').textContent = ' / '+last;
  $('prev').disabled = !page;
  $('next').textContent = !page ? '開始閱讀 →' : page===last ? '完成・回書架' : '下一頁 →';
  $('progressBar').style.width = page/last*100+'%';
  renderMode();
  syncControls();
  $('speak').hidden = !!track();
  $('stop').hidden = false;
  updateCount();
  save();
  motion?.page(page,p,Boolean(page && track()));
  window.ReaderUI?.render();
}
function go(n, resume=false) {
  resetAudio();
  page=clamp(n,0,last);
  render();
  window.scrollTo(0,0);
  if (resume && continuous && track()) playAi();
}
function forward(auto=false) {
  if (page===last) return back();
  go(page+1,auto || gate);
}
function backward() { if(page) go(page-1); }
function back() { resetAudio(); location.href = home; }
function jump() {
  const n = $('pageNum').valueAsNumber;
  if (Number.isFinite(n)) go(clamp(n, 1, last));
  else $('pageNum').value = page || '';
}
window.storyIndex={
  current:()=>page, source:()=>data, record:()=>state, save, go:n=>go(n)
};
$('back').onclick = back;
$('prev').onclick = backward;
$('next').onclick = () => forward();
$('go').onclick = jump;
$('pageNum').onkeydown = e => { if (e.key === 'Enter') jump(); };
$('viewMode').onclick = () => { textMode = !textMode; renderMode(); save(); };
function theme() {
  document.body.classList.toggle('day', !!state.day);
  $('theme').textContent = state.day ? '☀ 日間' : '☾ 夜間';
}
$('theme').onclick = () => { state.day = !state.day; theme(); save(); };
function size(delta) {
  readingSize = clamp(readingSize + delta, 16, 34);
  document.documentElement.style.setProperty('--reading-size', readingSize + 'px');
}
$('larger').onclick = () => { size(2); save(); };
$('smaller').onclick = () => { size(-2); save(); };
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else status.textContent = '此裝置可使用 Safari 加入主畫面，或橫向／直向閱讀。';
  } catch { status.textContent = '此瀏覽器目前不支援全螢幕。'; }
};
document.addEventListener('keydown', e => {
  if ($('modal').open || $('wordDialog').open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (document.querySelector('dialog[open]')) return;
  if (['INPUT','SELECT','TEXTAREA','AUDIO','BUTTON'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowRight') forward();
  if (e.key === 'ArrowLeft') backward();
});
let touch = null;
$('pageStage').addEventListener('touchstart', e => {
  touch = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
$('pageStage').addEventListener('touchcancel', () => {touch = null;});
$('pageStage').addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 65 && Math.abs(dx) > 1.5 * Math.abs(dy)) dx < 0 ? forward() : backward();
}, {passive:true});

theme();
size(0);
render();
})();

