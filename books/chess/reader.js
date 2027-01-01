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
const recordKey = 'chess-v1';
let savedRecord = {};
try { savedRecord = JSON.parse(localStorage.getItem(recordKey) || '{}') || {}; } catch {}
// Page 0 is the cover (重新閱讀): only fall back to the legacy key when no page was saved.
if (savedRecord.page == null && localStorage.getItem('chess-page'))
  savedRecord.page = parseInt(localStorage.getItem('chess-page'), 10) || 0;
let page = Math.min(total, Math.max(0, Math.trunc(Number(savedRecord.page) || 0)));
let auto = false;
let textMode = false;
let mode = localStorage.getItem('story-chess-mode') || 'live';
if (!['still', 'live', 'eco'].includes(mode)) mode = 'live';
let raf = 0, lastDraw = 0, animTime = 0, lastFrameAt = 0;
const fxState = { line: -1, lineProgress: 0, speaking: false, started: false, burstAt: null, burstSeed: 1 };
const state = savedRecord;
if (!Array.isArray(state.visited)) {
  try { state.visited = JSON.parse(localStorage.getItem('chess-visited') || '[]'); } catch { state.visited = []; }
}
const save = () => {
  state.page = page;
  localStorage.setItem(recordKey, JSON.stringify(state));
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
  $('cueHint').textContent = mode === 'still' ? '安靜看圖，也能聽配音' : mode === 'eco' ? '只標示正在讀的句子' : '點句子重聽';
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
    audio.src = 'books/chess/audio/000.mp3';
    $('audioPlay').hidden = false;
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
    audio.src = 'books/chess/audio/' + String(page).padStart(3, '0') + '.mp3?v=' + (window.CHESS_AUDIO?.[page]?.slice(0,10) || '19');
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
      "url('books/chess/art/" + String(page).padStart(3, '0') + ".webp?v=8')";
    plate.setAttribute('aria-label', data.title + '插圖');
  }
  fxState.line = -1;
  fxState.lineProgress = 0;
  fxState.speaking = false;
  fxState.started = false; animTime = 0; lastFrameAt = 0; // nothing drawn until narration reaches a line
  renderMode();
  save();
  clearScene();
  syncAnimation();
  window.ReaderUI?.render();
}

// --- canvas scene: animates only while narrating (AI audio or device TTS) ---
// still: never moves. eco: low frame rate while narrating. live: full effects
// while narrating. Paused/stopped/idle: freeze on the current frame, no redraw.
// Idle shows only the initial pose and the painted board.
const canvas = $('scene');
let scorePage = 0, scoreDraw = null;
const ctx = canvas.getContext('2d');
let audioAdvancing = false; // true only while sound is really playing
let ttsActive = false;
const narrating = () => audioAdvancing || ttsActive;
function drawScene(t) {
  const r = canvas.getBoundingClientRect();
  if (!r.width) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Original-style score animation (same specification as the other nine
  // books): MP3 actual playback time is the only clock (device TTS falls
  // back to accumulated animTime). 200x200 score coordinates land on the
  // square illustration plate.
  const clock = ttsActive ? t : audio.currentTime;
  if (page >= 1 && window.chessScore) {
    if (scorePage !== page) {
      scorePage = page;
      scoreDraw = window.chessScore(canvas, page, cuesAll[page - 1]);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    scoreDraw(clock);
  }
}
function clearScene() {
  // The grid and existing stones belong to the illustration, including in still mode.
  if(canvas.width!==800||canvas.height!==800)canvas.width=canvas.height=800;
  window.chessRest(canvas,page,mode!=='live');
}
function loop(now) {
  raf = 0;
  if (mode !== 'live' || document.hidden) { lastFrameAt = 0; return; } // still: quiet, eco: highlight only
  if (!narrating()) { lastFrameAt = 0; return; } // freeze; clock does not advance while paused
  raf = requestAnimationFrame(loop);
  if (lastFrameAt) animTime += Math.min(0.1, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  lastDraw = now;
  drawScene(animTime);
}
function syncAnimation() {
  if (mode !== 'live') { cancelAnimationFrame(raf); raf = 0; clearScene(); return; }
  if (!raf && !document.hidden && narrating())
    raf = requestAnimationFrame(loop);
}
for (const ev of ['playing']) audio.addEventListener(ev, () => { audioAdvancing = true; syncAnimation(); });
for (const ev of ['pause', 'ended', 'waiting', 'stalled', 'error'])
  audio.addEventListener(ev, () => { audioAdvancing = false; fxState.speaking = false;
    if (ev === 'pause' && mode === 'live' && fxState.started && !ttsActive) drawScene(animTime); // freeze exact MP3 frame
    syncAnimation(); });
audio.addEventListener('seeked', () => { highlight();
  if (mode === 'live' && audio.currentTime > 0) drawScene(animTime); else clearScene(); });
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
    const on = mode !== 'still' && t >= times[i][0] && t < times[i][1]; // still: quiet; eco: highlight only; live: both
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
  if (!page) { $('voiceStatus').textContent = '封面朗讀完畢'; return; }
  // P0: auto-play must not skip an unfinished interaction level. The
  // interact layer holds the advance (after this page has fully played)
  // until the level is completed or deferred with 稍後再挑戰.
  if (auto && page < total && window.CHESS_INTERACT?.holdAuto?.(page)) return;
  if (auto && page < total) { go(page + 1); play(); }
  else {
    // Keep the position at the end of a demonstrated move until the reader leaves.
    fxState.started = false; fxState.line = -1;
    if(mode === 'live') drawScene(animTime); else clearScene();
  }
});
function showDeviceFallback(msg) {
  $('speak').hidden = false;
  $('voiceStatus').textContent = msg || 'AI 配音載入失敗，可以改用裝置朗讀。';
}
audio.addEventListener('playing', () => { $('speak').hidden = true; });
audio.addEventListener('error', () => {
  if (audio.hasAttribute('src')) showDeviceFallback(page ? '這一頁的 AI 配音載入失敗，可以先用裝置朗讀。' : '封面 AI 配音載入失敗，可以先用裝置朗讀。');
});

function play() {
  if(ttsActive){speechSynthesis.cancel();ttsActive=false;}
  audio.play().catch(err => {
    if (err && err.name === 'AbortError') return;
    showDeviceFallback();
  });
}
let pendingPlay = 0;
function playFromLine(i) {
  const request = ++pendingPlay;
  const start = () => {
    if(request !== pendingPlay) return;
    const times = lineTimes();
    if (times && times[i]) audio.currentTime = Math.max(0, times[i][0] - 0.065);
    play();
  };
  if (audio.readyState >= 1) start();
  else { audio.addEventListener('loadedmetadata', start, { once: true }); audio.load(); }
}
// reader-v2 wraps this onclick for pause/resume; keep it as plain start.
$('audioPlay').onclick = () => play();
$('repeatPage').addEventListener('click', () => {
  const request = ++pendingPlay;
  const start = () => { if(request !== pendingPlay) return; audio.currentTime = 0; clearScene(); play(); };
  if (audio.readyState >= 1) start();
  else { audio.addEventListener('loadedmetadata', start, { once: true }); audio.load(); }
});
for (const b of $('listenModes').querySelectorAll('[data-mode]')) {
  b.addEventListener('click', () => {
    mode = b.dataset.mode;
    localStorage.setItem('story-chess-mode', mode);
    renderMode();
    if (mode !== 'live') clearScene();
    else if (audio.currentTime > 0 || ttsActive) drawScene(animTime);
    else clearScene();
    highlight();
    syncAnimation();
  });
}
$('autoRead').addEventListener('click', e => {
  auto = !auto;
  e.currentTarget.setAttribute('aria-pressed', String(auto));
});

// --- device TTS fallback ---
function say(text,fullPage=false) {
  ++pendingPlay; audio.pause();
  speechSynthesis.cancel();
  ttsActive = false;
  const u = new SpeechSynthesisUtterance(text.replace(/118/g, '一、一、八'));
  u.onstart = () => { if(fullPage){animTime=0; lastFrameAt=0; ttsActive=true; syncAnimation();} };
  u.onend = u.onerror = () => { ttsActive = false; syncAnimation(); };
  u.lang = 'zh-TW';
  const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.replace('_', '-').startsWith('zh-TW'));
  if (v) u.voice = v;
  u.rate = 0.92;
  speechSynthesis.speak(u);
}
$('speak').addEventListener('click', () => {
  if (!page) { say(book.title + '。' + book.subtitle + '。颱風過後，基隆港漂來一塊石棋盤，上面刻著「贏我一局，燈塔就亮」。小葵要在三個夜晚裡，跟守塔的海龜阿龜下棋。8 章 80 頁，多角色配音。'); return; }
  const data = book.pages[page - 1];
  say(data.title + '。' + data.lines.map(l => l[1]).join(''),true);
});
$('selectedSpeak').addEventListener('click', () => {
  const selection = window.ReaderUI?.selection() || window.getSelection()?.toString().trim();
  if (selection) say(selection);
  else $('voiceStatus').textContent = '先長按或拖曳選取想聽的文字。';
});
$('stop').addEventListener('click', () => {
  ++pendingPlay; speechSynthesis.cancel(); ttsActive = false; audio.pause();
  fxState.started = false; fxState.line = -1; fxState.speaking = false;
  audio.currentTime=0; animTime=0; highlight(); clearScene(); syncAnimation();
});
$('wordSpeak').addEventListener('click', () => say($('wordTitle').textContent));
$('closeWord').addEventListener('click', () => $('wordDialog').close());
for (const dialog of [$('wordDialog'), $('modal')]) {
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
}
$('close').addEventListener('click', () => $('modal').close());

// --- navigation ---
function go(p) {
  ++pendingPlay;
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
  if (e.defaultPrevented || document.querySelector('.ci-overlay, dialog[open]') ||
      e.target.closest('input,select,textarea,[contenteditable=true]')) return;
  if (e.key === 'ArrowRight') $('next').click();
  if (e.key === 'ArrowLeft' && page) go(page - 1);
});
$('full').addEventListener('click', () => {
  const el = document.documentElement;
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  else if (el.requestFullscreen) el.requestFullscreen().catch(() => { $('voiceStatus').textContent = '此模式無法全螢幕，可加入主畫面後開啟。'; });
  else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  else $('voiceStatus').textContent = window.navigator.standalone ? '已是主畫面全螢幕模式。' : 'iPad Safari 可用分享選單加入主畫面，開啟後即全螢幕。';
});

render();
})();
