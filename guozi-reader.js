// The illustrated book uses the bookshelf reader's markup, styles and native controls.
// Keep its page numbers independent of the cover and the eight chapter openers.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const data = JSON.parse($('bookdata').textContent);
const art = JSON.parse($('artdata').textContent);
const tracks = window.GUOZI_AUDIO || {};
const pages = data.chapters.flatMap(chapter => chapter.pages.map(p => ({
  ...p, chapter: chapter.title, number: chapter.number, start: chapter.pages[0].id
})));
const KEY = 'guozi-s1-preview-v1';
const last = pages.length;
const audio = $('aiAudio');
const status = $('voiceStatus');
const home = 'index.html#home';
const TEASERS=['當第一個字消失時，學院裡的祕密也悄悄醒來了。','被金鍊鎖住的古書，究竟藏著誰不願留下的祕密？','看似普通的字，竟然藏著五種不同的力量。','比誰更強之前，他們必須先學會成為真正的隊友。','白霧開始吞噬名字，連最熟悉的文字也變得陌生。','四個字能成為一道咒術，但理解才是打開封印的鑰匙。','墨球一直找不到的那一頁，藏著牠不敢面對的過去。','當所有文字都將消失，最後的力量來自理解與信任。'];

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
if (!state.answers || typeof state.answers !== 'object') state.answers = {};
let page = clamp(state.page, 0, last);
let intro = !!state.chapterIntro && pages[page - 1]?.start === page;
let textMode = !!state.textMode;
let readingSize = clamp(state.font || 22, 16, 34);
let activeWord = null;
function save() {
  Object.assign(state, {page, chapterIntro: intro, font: readingSize, textMode});
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
function current() { return page && !intro ? pages[page - 1] : null; }
function trackKey() { return intro ? 'open-' + pages[page-1].number : page ? String(page) : 'open-0'; }
function track() { const key=trackKey(); return /^[a-f0-9]{64}$/.test(tracks[key]) ? tracks[key] : null; }

// As in Mist, each visit starts in single-page mode. No audio on page load.
let continuous = false;
let voiceRun = 0;
let transition = null;
let gate = false;
function resetAudio() {
  ++voiceRun;
  clearTimeout(transition);
  transition = null;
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
function playAi(offset = 0) {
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
    if (!page) { status.textContent='封面朗讀完畢'; return; }
    if (intro) { if (continuous) forward(true); else status.textContent='章節扉頁朗讀完畢'; return; }
    if (page === last || !continuous) {
      status.textContent = page === last ? '第一季朗讀完畢！' : 'AI 配音播放完畢';
    } else if (current().interaction) {
      gate = true;
      status.textContent = '已停在互動關卡。按「下一頁」繼續朗讀。';
      $('challenge').scrollIntoView({block: 'center'});
    } else {
      forward(true);
    }
  };
  audio.src = 'books/guozi-s1/audio/' + (trackKey().startsWith('open-') ? trackKey() : String(n).padStart(3, '0')) + '.mp3?v=' + digest.slice(0,12);
  if (Number.isFinite(offset) && offset > 0) audio.currentTime = offset;
  audio.hidden = false;
  status.textContent = '載入 AI 配音…';
  audio.play().catch(error => {
    if (!valid()) return;
    if (error.name === 'NotSupportedError' || audio.error) failed();
    else status.textContent = '請按播放器上的播放鍵繼續朗讀。';
  });
}
$('audioPlay').onclick = playAi;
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
  if (p) return p.paragraphs.join('\n');
  return [intro ? pages[page-1].chapter : data.title, $('pageTitle').textContent, ...Array.from($('paragraphs').children).map(p=>p.textContent)].join('\n');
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

function rewardFor(p) {
  const x = p.interaction, i = state.answers[p.id];
  if (!x || !Number.isInteger(i) || i < 0 || i >= x.options.length) return null;
  return x.type === 'choice' ? x.rewards[i] : i === x.correct ? x.reward : null;
}
const inventory = () => [...new Set(pages.map(rewardFor).filter(Boolean))];
function updateCount() { $('inventory').textContent = '咒術收藏 ' + inventory().length; }
function showModal(title, body, wide = false) {
  $('modal').classList.toggle('character-modal', wide);
  $('modalBody').replaceChildren(el('h2', title), body);
  $('modal').showModal();
}
function showInventory() {
  const rewards = inventory();
  const grid = el('div', null, 'collection');
  for (const text of rewards) grid.append(el('div', text, 'token'));
  if (!rewards.length) grid.append(el('p', '尚未取得收藏，開始挑戰吧！', 'quiet'));
  const content = el('div');
  content.append(el('p', '已取得 ' + rewards.length + ' 種文字咒術、徽記與線索。不同分支會留下不同收藏。', 'quiet'), grid);
  showModal('我的冒險收藏', content);
}
$('inventory').onclick = showInventory;
$('characters').onclick = () => {
  const img = el('img');
  img.src = art.characters;
  img.alt = '小宇、墨球、以安、阿哲、辰辰、紀老師、無名師';
  showModal('星墨學院・角色圖鑑', img, true);
};
$('close').onclick = () => $('modal').close();

function renderChallenge(p) {
  const box = $('challenge');
  box.replaceChildren();
  box.hidden = !p || (!p.interaction && page !== last);
  if (box.hidden) return;
  const x = p.interaction;
  if (x) {
    const choice = x.type === 'choice';
    box.append(el('div', choice ? '◆ 劇情選擇 · 兩條路都可行' : '✦ 文字咒術挑戰', 'eyebrow'), el('h3', x.prompt));
    const feedback = el('div', null, 'feedback');
    feedback.setAttribute('role', 'status');
    const buttons = x.options.map((option, i) => button(String.fromCharCode(65 + i) + '. ' + option, () => {
      state.answers[p.id] = i;
      paint();
      updateCount();
      save();
    }, 'ghost option'));
    function paint() {
      const selected = state.answers[p.id];
      buttons.forEach((b, i) => {
        b.classList.toggle('chosen', selected === i);
        b.classList.toggle('good', selected === i && (choice || i === x.correct));
        b.setAttribute('aria-pressed', String(selected === i));
      });
      feedback.hidden = !Number.isInteger(selected) || !buttons[selected];
      if (!feedback.hidden) {
        const reward = rewardFor(p);
        feedback.replaceChildren(el('div', x.feedback[selected]),
          reward ? el('div', '解鎖：' + reward, 'reward') : el('div', '可以再試一次，也可以繼續閱讀。', 'quiet'));
      }
    }
    const hint = el('p', x.hint, 'hint-text');
    hint.hidden = true;
    const toggle = button('💡 提示', () => {
      hint.hidden = !hint.hidden;
      toggle.setAttribute('aria-expanded', String(!hint.hidden));
      toggle.textContent = hint.hidden ? '💡 提示' : '收起提示';
    }, 'ghost hint-toggle');
    toggle.setAttribute('aria-expanded', 'false');
    box.append(...buttons, feedback, toggle, hint, el('p','自由挑戰・不必作答也可直接按下一頁，之後可以回來挑戰。', 'quiet'));
    paint();
  }
  if (page === last) {
    box.append(el('h3', '第一季・完'), el('p', '你可以回到任一章，重新探索另一種選擇，或看看已收集的文字咒術。'),
      button('查看冒險收藏', showInventory, 'primary'));
  }
}

function renderMode() {
  $('readerBody').classList.toggle('text-mode', textMode);
  $('viewMode').textContent = textMode ? '回到圖文頁' : '文字模式';
  $('viewMode').setAttribute('aria-pressed', String(textMode));
  // Guozi's illustrations have no typeset story. Keep the prose in both views.
  $('textPage').hidden = false;
  $('textPage').querySelector('.text-options').hidden = !textMode;
  $('vocabBox').hidden = !textMode || !current()?.vocab.length;
}
function render() {
  const p = current(), entry = pages[page - 1];
  const title = p ? p.title : intro ? entry.chapter.split('｜').pop() : '消失的神祕文字';
  const artKey = p ? p.id : intro ? 'chapter' + entry.number : 'cover';
  const img = $('pageImage');
  img.src = art[artKey];
  img.alt = title + (p ? '場景插畫' : intro ? '章節插畫' : '第一季封面');
  img.classList.remove('turn');
  void img.offsetWidth;
  img.classList.add('turn');
  $('bookTitle').textContent = '國字咒術師';
  $('chapter').textContent = page ? entry.chapter + (intro ? '・扉頁' : '') : '第一季｜消失的神祕文字';
  $('pageTitle').textContent = title;
  $('paragraphs').replaceChildren();
  if (p) {
    if (page === 5) {
      const spells = el('div', null, 'spell-demo');
      for (const word of ['勇','信','友']) spells.append(el('span', word));
      $('paragraphs').append(spells);
    }
    for (const text of p.paragraphs) $('paragraphs').append(richParagraph(text, p.vocab));
  } else {
    const teaser = intro ? TEASERS[entry.number - 1] : '當學院的國字逐漸消失，小宇與墨球必須召集夥伴，找回文字真正的力量。';
    $('paragraphs').append(el('p', teaser), el('small', intro ? '故事第 ' + page + '–' + (page + 9) + ' 頁' : '8 章 · 80 個故事頁 · 17 個互動關卡'));
  }
  $('vocabWords').replaceChildren();
  for (const v of p?.vocab || []) {
    const b = button(v.word + '　' + v.zhuyin, () => showWord(v), '');
    b.append(el('span',v.meaning));
    $('vocabWords').append(b);
  }
  $('pageNum').value = intro ? '' : page || '';
  $('pageNum').placeholder = intro ? '扉頁' : '封面';
  $('pageNum').setAttribute('aria-label', intro ? '第 '+entry.number+' 章扉頁，輸入正文頁碼跳頁' : '正文頁碼');
  $('pageTotal').textContent = intro ? ' · 第 '+entry.number+' 章 / '+last+' 頁' : ' / ' + last;
  $('progressBar').style.width = (intro ? page - 1 : page) / last * 100 + '%';
  $('prev').disabled = page === 0;
  $('next').textContent = page === last ? '完成・回書架' : !page ? '開始冒險 →' : intro ? '進入本章 →' : '下一頁 →';
  renderChallenge(p);
  updateCount();
  renderMode();
  syncControls();
  save();
  window.ReaderUI?.render();
  window.guoziMotion?.page();
}
function go(n, opener = false, resume = false) {
  resetAudio();
  page = clamp(n, 0, last);
  intro = !!opener && pages[page - 1]?.start === page;
  render();
  window.scrollTo(0, 0);
  if (!resume || !continuous || !page) return;
  if (track()) playAi();
  else status.textContent = '此頁沒有 AI 配音，可以使用裝置朗讀。';
}
function forward(auto = false) {
  const resume = auto || gate || transition !== null;
  if (intro) return go(page, false, resume);
  if (page === last) return back();
  const n = page + 1;
  go(n, pages[n - 1].start === n, resume);
}
function backward() {
  if (!page) return;
  if (!intro && page === pages[page - 1].start) go(page, true);
  else go(page - 1);
}
function back() { resetAudio(); location.href = home; }
function jump() {
  const n = $('pageNum').valueAsNumber;
  if (Number.isFinite(n)) go(clamp(n, 1, last));
  else $('pageNum').value = intro ? '' : page || '';
}
function playFrom(t) {
  if (!track() || document.querySelector('dialog[open]')) return;
  gate = false;
  if (!audio.hasAttribute('src') || audio.error) return playAi(t);
  audio.currentTime = t;
  const run = voiceRun;
  if (audio.paused) audio.play().catch(e => {
    if (run === voiceRun && e.name !== 'AbortError') status.textContent = '請再按一次朗讀。';
  });
}
window.storyIndex={
  playFrom,
  current:()=>page, opening:()=>intro, source:()=>({pages,chapters:data.chapters}), record:()=>state, save,
  go:(n,opener)=>go(n,opener),
  hold:()=>{ if(transition!==null)resetAudio(); }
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

// Also support the original self-contained art archive without repacking it.
{
  const urls = [];
  if (!document.querySelector('script[src^="reader-v2.js"]')) {
    for (const href of ['reader-v2.css?v=2','contents.css?v=2.1']) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.append(link);
    }
    urls.push('contents.js?v=2.1','reader-v2.js?v=2.1');
  }
  // Preserve execution order so the speaker labels exist when binding cues.
  urls.push('books/guozi-s1/cues.js?v=contextual-pronunciation-20261219','books/guozi-s1/scenes.js?v=1','books/guozi-s1/motion.js?v=1');
  for (const url of urls) {
    const script=document.createElement('script');
    script.async=false;
    script.src=url;
    document.head.append(script);
  }
}
