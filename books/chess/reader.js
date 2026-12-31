// 深海棋盤 reader: same format as the other books (reader-v2 + contents).
// Page 0 is the cover. Audio: books/chess/audio/001.mp3 ... 080.mp3.
// Highlight uses window.CHESS_CUES when measured; otherwise estimates by text length.
(() => {
'use strict';
const book = window.CHESS;
const cuesAll = window.CHESS_CUES || [];
const $ = id => document.getElementById(id);
const total = book.pages.length;
const cast = { kui: '小葵', gui: '阿龜' };
let page = Math.min(total, Math.max(0, parseInt(localStorage.getItem('chess-page') || '0', 10) || 0));
let auto = false;
let textMode = false;
let mode = localStorage.getItem('story-chess-mode') || 'live';
if (!['still', 'live', 'eco'].includes(mode)) mode = 'live';
let raf = 0, lastDraw = 0;
const fxState = { line: -1, lineProgress: 0, speaking: false, started: false, burstAt: null, burstSeed: 1 };
const state = { visited: [] };
try { state.visited = JSON.parse(localStorage.getItem('chess-visited') || '[]'); } catch {}
const save = () => {
  localStorage.setItem('chess-page', String(page));
  localStorage.setItem('chess-visited', JSON.stringify(state.visited));
};

const audio = $('aiAudio');
const chapterOf = p => Math.min(book.chapters.length - 1, Math.floor((p - 1) / book.pagesPerChapter));
const heading = i => '第' + '一二三四五六七八'[i] + '章｜' + book.chapters[i];

function renderMode() {
  $('readerBody').classList.toggle('text-mode', textMode && page > 0);
  $('viewMode').hidden = !page;
  $('viewMode').textContent = textMode ? '回到圖文頁' : '文字模式';
  $('viewMode').setAttribute('aria-pressed', String(textMode));
  $('listenModes').hidden = !page;
  for (const b of $('listenModes').querySelectorAll('[data-mode]'))
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
}

function render() {
  const data = page ? book.pages[page - 1] : null;
  $('bookTitle').textContent = book.title;
  $('chapter').textContent = data ? heading(chapterOf(page)) : book.subtitle;
  $('readerBody').classList.toggle('jacket', !page);
  $('folio').textContent = data ? '深海棋盤   /   ' + String(page).padStart(2, '0') + '   —   ' + total : '完整本   /   基隆港';
  $('pageTitle').textContent = data ? data.title : book.subtitle;
  $('pageNum').value = page || '';
  $('pageNum').placeholder = '封面';
  $('pageTotal').textContent = ' / ' + total;
  $('progressBar').style.width = (page / total * 100) + '%';
  $('prev').disabled = !page;
  $('next').textContent = !page ? '開始閱讀 →' : page === total ? '完成・回書架' : '下一頁 →';
  const box = $('paragraphs');
  box.replaceChildren();
  if (!data) {
    const p = document.createElement('p');
    p.textContent = '颱風過後，基隆港漂來一塊石棋盤，上面刻著「贏我一局，燈塔就亮」。小葵要在三個夜晚裡，跟守塔的海龜阿龜下棋。';
    const facts = document.createElement('p');
    facts.className = 'facts';
    facts.textContent = '8 章 80 頁   ·   多角色配音';
    const begin = document.createElement('button');
    begin.className = 'primary begin';
    begin.textContent = '開始第一章 →';
    begin.addEventListener('click', () => go(1));
    box.append(p, facts, begin);
    $('vocabWords').replaceChildren();
    $('vocabBox').hidden = true;
    audio.removeAttribute('src');
    $('audioPlay').hidden = true;
    $('autoRead').hidden = true;
    $('speak').hidden = true;
  } else {
    data.lines.forEach((line, i) => {
      const p = document.createElement('p');
      p.className = 'line role-' + line[0];
      p.dataset.index = i;
      if (cast[line[0]]) {
        const tag = document.createElement('span');
        tag.className = 'speaker';
        tag.textContent = cast[line[0]];
        p.appendChild(tag);
      }
      p.appendChild(document.createTextNode(line[1]));
      p.title = '點這句重聽';
      p.addEventListener('click', () => playFromLine(i));
      box.appendChild(p);
    });
    if (page === total) {
      const again = document.createElement('button');
      again.className = 'jump-task';
      again.textContent = '再讀一次';
      again.addEventListener('click', () => go(1));
      box.appendChild(again);
    }
    const [word, zhuyin, meaning] = data.word;
    const b = document.createElement('button');
    b.textContent = word + '　' + zhuyin;
    const span = document.createElement('span');
    span.textContent = meaning;
    b.appendChild(span);
    b.addEventListener('click', () => {
      $('wordTitle').textContent = word;
      $('zhuyin').textContent = zhuyin;
      $('meaning').textContent = meaning;
      $('wordDialog').showModal();
    });
    $('vocabWords').replaceChildren(b);
    $('vocabBox').hidden = false;
    $('audioPlay').hidden = false;
    $('autoRead').hidden = false;
    $('speak').hidden = true;
    audio.src = 'books/chess/audio/' + String(page).padStart(3, '0') + '.mp3';
  }
  $('voiceStatus').textContent = '';
  const plate = $('plate');
  // Independent per-page art (001-080): contain = whole picture, never
  // stretched, never cropped, no neighbour-cell bleed from a sprite sheet.
  plate.style.backgroundSize = 'contain';
  plate.style.backgroundPosition = 'center';
  if (!page) {
    plate.style.backgroundImage = "url('books/chess/cover.webp')";
    plate.setAttribute('aria-label', '深海棋盤封面，小葵與阿龜在石棋盤前');
  } else {
    plate.style.backgroundImage =
      "url('books/chess/art/" + String(page).padStart(3, '0') + ".webp?v=2')";
    plate.setAttribute('aria-label', data.title + '插圖');
  }
  fxState.line = -1;
  fxState.lineProgress = 0;
  fxState.speaking = false;
  fxState.started = false; // nothing drawn until narration reaches a line
  renderMode();
  resetInteraction(data);
  save();
  clearScene();
  syncAnimation();
  window.ReaderUI?.render();
}

// --- canvas scene: animates only while narrating (AI audio or device TTS) ---
// still: never moves. eco: low frame rate while narrating. live: full effects
// while narrating. Paused/stopped/idle: freeze on the current frame, no redraw.
// Before playback starts the canvas stays empty: no object appears early.
const canvas = $('scene');
const ctx = canvas.getContext('2d');
let audioAdvancing = false; // true only while sound is really playing
let ttsActive = false;
const narrating = () => audioAdvancing || ttsActive;
function drawScene(t) {
  const r = canvas.getBoundingClientRect();
  if (!r.width) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(r.width * dpr)) {
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  window.CHESS_SCENES.draw(ctx, r.width, r.height, Math.max(0, page - 1), t, fxState);
}
function clearScene() {
  const r = canvas.getBoundingClientRect();
  if (r.width) ctx.clearRect(0, 0, canvas.width, canvas.height);
}
function loop(now) {
  raf = 0;
  if (mode === 'still' || document.hidden) return;
  if (!narrating()) return; // freeze on current frame
  raf = requestAnimationFrame(loop);
  if (mode === 'eco' && now - lastDraw < 125) return;
  lastDraw = now;
  drawScene(now / 1000);
}
function syncAnimation() {
  if (mode === 'still') { cancelAnimationFrame(raf); raf = 0; return; }
  if (!raf && !document.hidden && narrating())
    raf = requestAnimationFrame(loop);
}
for (const ev of ['playing']) audio.addEventListener(ev, () => { audioAdvancing = true; syncAnimation(); });
for (const ev of ['pause', 'ended', 'waiting', 'stalled', 'error'])
  audio.addEventListener(ev, () => { audioAdvancing = false; fxState.speaking = false; syncAnimation(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
  else syncAnimation();
});

// --- sentence highlight ---
// Cues format per page: [[utf16len, startCs, endCs], ...] including the title first.
function lineTimes() {
  if (!page) return null;
  const data = book.pages[page - 1];
  const cues = cuesAll[page - 1];
  if (cues && cues.length) {
    const rows = [data.title + '。', ...data.lines.map(l => l[1])];
    const times = [];
    let ci = 0;
    for (const row of rows) {
      let need = row.length, start = null, end = null;
      while (need > 0 && ci < cues.length) {
        if (start === null) start = cues[ci][1] / 100;
        end = cues[ci][2] / 100;
        need -= cues[ci][0];
        ci++;
      }
      times.push([start ?? 0, end ?? 0]);
    }
    return times.slice(1);
  }
  if (!audio.duration || !isFinite(audio.duration)) return null;
  const weights = [data.title.length + 1, ...data.lines.map(l => l[1].length)];
  const sum = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  return weights.map(wt => {
    const s = acc / sum * audio.duration;
    acc += wt;
    return [s, acc / sum * audio.duration];
  }).slice(1);
}
function highlight() {
  const times = lineTimes();
  const els = document.querySelectorAll('#paragraphs .line');
  if (!times) return;
  const t = audio.currentTime;
  let active = -1;
  els.forEach((el, i) => {
    const on = t >= times[i][0] && t < times[i][1]; // highlight in every mode; only canvas motion differs
    el.classList.toggle('speaking', on);
    if (on) active = i;
  });
  if (active >= 0) fxState.started = true;
  fxState.speaking = active >= 0 && !audio.paused;
  fxState.lineProgress = active >= 0
    ? Math.min(1, Math.max(0, (t - times[active][0]) / Math.max(.01, times[active][1] - times[active][0])))
    : 0;
  if (active >= 0) fxState.line = active;
}
audio.addEventListener('timeupdate', highlight);
audio.addEventListener('ended', () => {
  document.querySelectorAll('#paragraphs .line').forEach(el => el.classList.remove('speaking'));
  if (auto && page < total) { go(page + 1); play(); }
  else { fxState.started = false; fxState.line = -1; clearScene(); }
});
audio.addEventListener('error', () => {
  if (page) $('voiceStatus').textContent = '這一頁的 AI 配音還沒生成，可以先用裝置朗讀。';
});

function play() {
  audio.play().catch(() => {
    $('voiceStatus').textContent = '這一頁的 AI 配音還沒生成，可以先用裝置朗讀。';
  });
}
function playFromLine(i) {
  const start = () => {
    const times = lineTimes();
    if (times && times[i]) audio.currentTime = times[i][0] + 0.01;
    play();
  };
  if (audio.readyState >= 1) start();
  else { audio.addEventListener('loadedmetadata', start, { once: true }); audio.load(); }
}
// reader-v2 wraps this onclick for pause/resume; keep it as plain start.
$('audioPlay').onclick = () => play();
$('repeatPage').addEventListener('click', () => playFromLine(0));
for (const b of $('listenModes').querySelectorAll('[data-mode]')) {
  b.addEventListener('click', () => {
    mode = b.dataset.mode;
    localStorage.setItem('story-chess-mode', mode);
    renderMode();
    if (mode === 'still') clearScene();
    else if (fxState.started) drawScene(performance.now() / 1000);
    highlight();
    syncAnimation();
  });
}
$('autoRead').addEventListener('click', e => {
  auto = !auto;
  e.currentTarget.setAttribute('aria-pressed', String(auto));
});

// --- device TTS fallback ---
function say(text) {
  speechSynthesis.cancel();
  ttsActive = false;
  const u = new SpeechSynthesisUtterance(text);
  u.onstart = () => { ttsActive = true; syncAnimation(); };
  u.onend = u.onerror = () => { ttsActive = false; syncAnimation(); };
  u.lang = 'zh-TW';
  const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.replace('_', '-').startsWith('zh-TW'));
  if (v) u.voice = v;
  u.rate = 0.92;
  speechSynthesis.speak(u);
}
$('speak').addEventListener('click', () => {
  if (!page) return;
  const data = book.pages[page - 1];
  say(data.title + '。' + data.lines.map(l => l[1]).join(''));
});
$('selectedSpeak').addEventListener('click', () => {
  const selection = window.ReaderUI?.selection() || window.getSelection()?.toString().trim();
  if (selection) say(selection);
  else $('voiceStatus').textContent = '先長按或拖曳選取想聽的文字。';
});
$('stop').addEventListener('click', () => {
  speechSynthesis.cancel(); ttsActive = false; audio.pause();
  fxState.started = false; fxState.line = -1; fxState.speaking = false;
  clearScene(); syncAnimation();
});
$('wordSpeak').addEventListener('click', () => say($('wordTitle').textContent));
$('closeWord').addEventListener('click', () => $('wordDialog').close());
for (const dialog of [$('wordDialog'), $('modal')]) {
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
}
$('close').addEventListener('click', () => $('modal').close());

// --- navigation ---
function go(p) {
  page = Math.min(total, Math.max(0, p));
  speechSynthesis.cancel();
  ttsActive = false;
  audio.pause();
  render();
  window.scrollTo(0, 0);
}
window.storyIndex = {
  current: () => page, source: () => book, record: () => state, save, go: n => go(n)
};
$('back').addEventListener('click', () => { location.href = 'index.html#home'; });
$('prev').addEventListener('click', () => go(page - 1));
$('next').addEventListener('click', () => {
  if (page === total) location.href = 'index.html#home';
  else go(page + 1);
});
$('go').addEventListener('click', () => {
  const n = $('pageNum').valueAsNumber;
  if (Number.isFinite(n)) go(Math.min(total, Math.max(1, n)));
  else $('pageNum').value = page || '';
});
$('pageNum').addEventListener('keydown', e => { if (e.key === 'Enter') $('go').click(); });
$('viewMode').addEventListener('click', () => { textMode = !textMode; renderMode(); });
document.addEventListener('keydown', e => {
  if (e.target.matches('input,select,textarea')) return;
  if (e.key === 'ArrowRight') $('next').click();
  if (e.key === 'ArrowLeft' && page) go(page - 1);
});
$('full').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
});

// --- 小互動：找一找熱區（不干擾朗讀/高亮，靜態降級，離線 WebAudio）---
function targetFor(data){
  if(!data) return null;
  const text=data.title+data.lines.map(l=>l[1]).join('');
  const rules=[
    ['阿龜',/阿龜|海龜/, (x,y)=>x>.5&&y>.4],
    ['燈塔',/燈塔|燈座|點燈/, (x,y)=>x>.6&&y<.45],
    ['阿嬤',/阿嬤/, (x,y)=>x>.45],
    ['貝殼',/貝殼|海螺/, (x,y)=>y>.55],
    ['棋盤',/棋盤|棋子|黑棋|白棋|落子|下棋/, (x,y)=>y>.5&&x>.2&&x<.85],
    ['漁船',/漁船|船/, (x,y)=>y<.6],
    ['小葵',/小葵/, (x,y)=>x<.55],
  ];
  for(const [name,re,hit] of rules) if(re.test(text)) return {name,hit,found:false};
  return {name:'星星',hit:(x,y)=>y<.4,found:false};
}
let tapTarget=null, audioCtx=null;
function tapSound(good){
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.frequency.value=good?880:440; o.type='sine';
    g.gain.setValueAtTime(.12,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.35);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime+.36);
  }catch{}
}
function resetInteraction(data){
  tapTarget=targetFor(data);
  document.body.dataset.chessMode=mode;
  let badge=document.getElementById('findBadge');
  if(!badge){badge=document.createElement('div');badge.id='findBadge';$('plateWrap').appendChild(badge);}
  document.querySelectorAll('.tap-fx,.tap-star').forEach(e=>e.remove());
  const foundCount=JSON.parse(localStorage.getItem('chess-found')||'[]').length;
  badge.textContent=data&&tapTarget?('動手試一試：找一找'+tapTarget.name+'　★ '+foundCount+'/80'):'點一點封面，星星會亮';
  badge.hidden=false;
}
$('plateWrap').addEventListener('click',e=>{
  const r=e.currentTarget.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
  const fx=document.createElement('div');
  fx.className='tap-fx'+(tapTarget&&tapTarget.name==='棋盤'?' stone':'');
  fx.style.left=(x*100)+'%'; fx.style.top=(y*100)+'%';
  e.currentTarget.appendChild(fx); setTimeout(()=>fx.remove(),mode==='still'?600:900);
  const good=tapTarget&&tapTarget.hit(x,y);
  tapSound(!!good);
  if(good&&!tapTarget.found){
    tapTarget.found=true;
    const star=document.createElement('div'); star.className='tap-star'; star.textContent='★';
    star.style.left=(x*100)+'%'; star.style.top=(y*100)+'%';
    e.currentTarget.appendChild(star); setTimeout(()=>star.remove(),1100);
    const badge=document.getElementById('findBadge');
    const found=JSON.parse(localStorage.getItem('chess-found')||'[]'); if(page&&!found.includes(page)){found.push(page);localStorage.setItem('chess-found',JSON.stringify(found));}
    if(badge) badge.textContent='找到了！'+tapTarget.name+' ★ '+found.length+'/80';
  }
});

render();
})();
