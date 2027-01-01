// 深海棋盤八大互動關卡 — independent layer, no external assets.
// Opening a level pauses narration and saves its position; closing,
// skipping or finishing resumes from the same spot if it was playing.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const KEY = 'chess-achievements-v1';
const LEVELS = [
  { id:'tidepool', verb:'探索', tip:'阿龜：退潮的潮池像小鏡子，水紋最密的地方常有小生物躲著。', page:5, icon:'🦀', name:'潮間帶探索', badge:'潮間帶探索家' },
  { id:'board', verb:'探索', tip:'阿龜：撈網先勾住棋盤邊邊，再慢慢往岸邊拖，不要硬拉。', page:15, icon:'🥅', name:'打撈神秘棋盤', badge:'神秘棋盤發現者' },
  { id:'first-stone', verb:'挑戰', tip:'阿龜：從右邊數到第三條直線，再從下邊數到第三條橫線。找找看它們在哪裡相交。', page:28, icon:'⚫', name:'第一顆神秘棋子', badge:'第一手棋手' },
  { id:'vortex', verb:'挑戰', tip:'阿龜：這是奇幻棋局的潮汐陣。看箭頭，中心往裡捲，邊緣的水往外退；真實水域不要照做，要找大人幫忙。', page:35, icon:'🌀', name:'潮汐漩渦挑戰', badge:'漩渦觀察者' },
  { id:'moon', verb:'探索', tip:'阿龜：黃色小點是觀測點。地球自轉會帶著它進出潮汐隆起：進隆起是高潮，在隆起之間是低潮。', page:44, icon:'🌙', name:'月亮與潮汐實驗室', badge:'潮汐小科學家' },
  { id:'wait', verb:'挑戰', tip:'阿龜：先看紀錄，高潮和低潮會輪流來；找出規律，再預測下一次。', page:54, icon:'⏳', name:'第二局，學會等待', badge:'等待的高手' },
  { id:'tengen', verb:'挑戰', tip:'阿龜：天元是棋盤正中央的交叉點，從左邊和上面數都是第 5 條線。它影響四方，但開局通常先下角和邊比較容易圍地。', page:68, icon:'✨', name:'最後一手，天元', badge:'天元勇者' },
  { id:'lighthouse', verb:'挑戰', tip:'阿龜：按住不要放，燈會慢慢亮起來。', page:70, icon:'🗼', name:'親手點亮燈塔', badge:'深海守護人' },
];
const byPage = Object.fromEntries(LEVELS.map(l => [l.page, l]));
let got = {};
try { got = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
const saveGot = () => localStorage.setItem(KEY, JSON.stringify(got));
const audio = () => $('aiAudio');
let ac = null;
function ctxAudio(){ ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume(); return ac; }
function tone(freq,dur,type='sine',gain=.1,slideTo){ try{ const a=ctxAudio(),o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,a.currentTime);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,a.currentTime+dur);
  g.gain.setValueAtTime(gain,a.currentTime); g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime+dur);}catch{} }
function noise(dur,filterFreq,gain=.08,type='lowpass'){ try{ const a=ctxAudio(),len=a.sampleRate*dur,
  buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const src=a.createBufferSource(); src.buffer=buf;
  const f=a.createBiquadFilter(); f.type=type; f.frequency.value=filterFreq;
  const g=a.createGain(); g.gain.value=gain;
  src.connect(f).connect(g).connect(a.destination); src.start(); }catch{} }
// Contextual synthesized sounds (offline, no assets): water, waves, wind,
// wooden Go stone, bell. Not a single electronic beep for everything.
function sfx(kind){
  if(kind==='drop'){ tone(900,.18,'sine',.07,420); }
  else if(kind==='wave'){ noise(.7,500,.09); }
  else if(kind==='wind'){ noise(1.1,900,.05,'bandpass'); }
  else if(kind==='stone'){ noise(.07,2400,.16,'highpass'); tone(210,.09,'triangle',.12,140); }
  else if(kind==='bell'){ tone(880,1.1,'sine',.08); tone(1320,.8,'sine',.04); }
  else if(kind==='splash'){ noise(.35,1100,.1); tone(500,.25,'sine',.04,240); }
  else if(kind==='creak'){ tone(140,.4,'sawtooth',.025,90); }
  else tone(660,.14);
}
const beep=(f)=>sfx(f&&f<400?'wave':'drop');
const currentPage = () => window.storyIndex?.current() ?? (parseInt($('pageNum')?.value, 10) || 0);
const autoOn = () => $('autoRead')?.getAttribute('aria-pressed') === 'true';
// P0 auto-play gate + deferral (in-memory only, never persisted):
// pendingGate = level id whose page finished narrating under auto-play and
// is waiting for completion/deferral before auto-advance may continue.
// deferredPass = level id granted a ONE-TIME pass by 稍後再挑戰 for this
// visit; consumed when leaving the page, so re-arriving prompts again.
// Deferral never writes an achievement.
let pendingGate = null;
let deferredPass = null;

let entrySig = '';
function injectEntry(force) {
  const page = currentPage();
  // Leaving a page consumes its deferral pass and clears a stale gate,
  // so coming back to an unfinished level prompts again.
  if (deferredPass && byPage[page]?.id !== deferredPass) deferredPass = null;
  if (pendingGate && byPage[page]?.id !== pendingGate) pendingGate = null;
  const sig = page + '|' + LEVELS.filter(l => got[l.id]).length + '|' + (byPage[page]?.id || '')
    + '|' + (deferredPass || '') + '|' + (pendingGate || '');
  if (!force && sig === entrySig && document.querySelector('.ci-bar')) return;
  entrySig = sig;
  document.querySelectorAll('.ci-entry,.ci-bar').forEach(e => e.remove());
  const host = $('readerBody');
  if (!host) return;
  // Mist-style bar above the reader: collection (like 線索簿) + level entry.
  const bar = document.createElement('div');
  bar.className = 'ci-bar';
  const coll = document.createElement('button');
  coll.className = 'ci-btn ci-coll';
  coll.textContent = `深海探索收藏冊　${LEVELS.filter(l => got[l.id]).length}/8`;
  coll.addEventListener('click', openCollection);
  bar.appendChild(coll);
  const level = byPage[page];
  if (level) {
    const b = document.createElement('button');
    b.className = 'ci-btn ci-level-btn' + (got[level.id] ? '' : ' ci-gold');
    b.dataset.level = level.id;
    b.textContent = `${got[level.id] ? '✓ 重玩' : level.verb} · ${level.name}`;
    b.title = '可以隨時挑戰，也可以等朗讀到情節時再玩';
    b.addEventListener('click', () => openLevel(level));
    bar.appendChild(b);
    const cue = document.createElement('span');
    cue.className = 'ci-cue'; cue.hidden = true;
    cue.textContent = '故事講到這裡了！';
    bar.appendChild(cue);
  } else {
    const idx = document.createElement('button');
    idx.className = 'ci-btn';
    idx.textContent = `徽章 ${LEVELS.filter(l => got[l.id]).length}/8　·　查看關卡`;
    idx.addEventListener('click', openCollection);
    bar.appendChild(idx);
  }
  host.before(bar);
  // Mist-style: bottom-right next becomes 挑戰/探索 on an unfinished level page.
  const next = $('next');
  if (next && level && !got[level.id] && deferredPass !== level.id) next.textContent = level.verb + ' ›';
  else if (next && level) next.textContent = '下一頁 →'; // done or deferred: restore paging
  updateEntryCue();
}
// Entry glows when narration reaches the relevant part of the page;
// manual reading / free challenge stays available at any time.
function updateEntryCue() {
  const btn = document.querySelector('.ci-level-btn');
  const cue = document.querySelector('.ci-cue');
  if (!btn) return;
  const a = audio();
  const level = byPage[currentPage()];
  const gated = !!(level && pendingGate === level.id && !got[level.id]);
  const ready = gated || !!(a && !a.paused && a.duration && a.currentTime / a.duration > 0.45);
  btn.classList.toggle('ci-ready', ready);
  if (cue) { cue.hidden = !ready; cue.textContent = gated ? '朗讀完畢，先來挑戰這一關吧！' : '故事講到這裡了！'; }
}
// Intercept 下一頁 on unfinished level pages (capture, before reader handler).
$('next')?.addEventListener('click', e => {
  const level = byPage[currentPage()];
  if (level && !got[level.id] && deferredPass !== level.id && !session) {
    e.preventDefault(); e.stopImmediatePropagation();
    openLevel(level);
  }
}, true);

let session = null;
function openShell(title, eyebrow, level) {
  // Re-challenge / collection switching: inherit the ORIGINAL narration
  // state saved when the first overlay opened, never the paused overlay state.
  const prev = session;
  const a = audio();
  const wasPlaying = prev ? prev.wasPlaying : !!(a && !a.paused && !a.ended);
  const at = prev ? prev.at : (a ? a.currentTime : 0);
  const pageAtOpen = prev ? prev.pageAtOpen : currentPage();
  const gate = !!(prev?.gate || (level && pendingGate === level.id));
  closeShell(false);
  if (a) a.pause();
  try { speechSynthesis.cancel(); } catch {}
  const mode = localStorage.getItem('story-chess-mode') || 'live';
  const overlay = document.createElement('div');
  overlay.className = 'ci-overlay';
  overlay.innerHTML = `<div class="ci-card${mode === 'still' ? ' ci-still' : mode === 'eco' ? ' ci-eco' : ''}" role="dialog" aria-modal="true" aria-label="${title}">
    <div class="ci-head"><div><div class="ci-eyebrow">${eyebrow}</div><h2>${title}</h2></div>
    <button class="ci-btn ci-close" aria-label="關閉互動視窗">✕</button></div>
    <div class="ci-content"><div class="ci-body"></div><p class="ci-hint" role="status"></p>
    <div class="ci-actions"></div></div></div>`;
  const origin = prev?.origin || document.activeElement;
  document.body.appendChild(overlay);
  const masked = Array.from(document.querySelectorAll('#reader:not([inert]), header.top:not([inert])'));
  masked.forEach(node => node.inert = true);
  overlay.querySelector('.ci-close').focus({ preventScroll:true });
  session = { overlay, masked, origin, wasPlaying, at, pageAtOpen, gate, level: level || prev?.level || null,
    doneIds: new Set(), ctrl: new AbortController(), raf: 0, timers: [] };
  overlay.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); overlay.querySelector('.ci-close').click(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.stopPropagation();
  }, {signal: session.ctrl.signal});
  const body = overlay.querySelector('.ci-body');
  const hint = overlay.querySelector('.ci-hint');
  const actions = overlay.querySelector('.ci-actions');
  overlay.querySelector('.ci-close').addEventListener('click', () => level ? deferLevel(level) : closeShell(true));
  // Mist-style unified bottom row: 阿龜提示 / 重來 / 稍後再挑戰
  if (level) {
    const help = document.createElement('button');
    help.className = 'ci-btn'; help.textContent = '阿龜提示';
    help.addEventListener('click', () => { hint.textContent = level.tip; });
    const restart = document.createElement('button');
    restart.className = 'ci-btn'; restart.textContent = '重來';
    restart.addEventListener('click', () => openLevel(level));
    const later = document.createElement('button');
    later.className = 'ci-btn'; later.textContent = '稍後再挑戰 ›';
    later.addEventListener('click', () => deferLevel(level));
    actions.append(help, restart, later);
  } else {
    const later = document.createElement('button');
    later.className = 'ci-btn ci-gold'; later.textContent = '繼續閱讀';
    later.addEventListener('click', () => closeShell(true));
    actions.appendChild(later);
  }
  return { body, hint, actions, signal: session.ctrl.signal, isDone: l => !!session?.doneIds.has(l.id),
    say: t => { hint.textContent = t; },
    done(level, msg) {
      if (!session || session.doneIds.has(level.id)) return; // never fire twice
      session.doneIds.add(level.id);
      const firstEver = !got[level.id];
      if (firstEver) {
        got[level.id] = Date.now(); saveGot();
        document.dispatchEvent(new CustomEvent('chess-achievement', { detail: { id: level.id, badge: level.badge } }));
      }
      sfx('bell');
      hint.textContent = msg + `　🏅 得到成就「${level.badge}」！`;
      actions.replaceChildren();
      const back = document.createElement('button');
      back.className = 'ci-btn ci-gold primary'; back.textContent = '完成，回到故事';
      back.addEventListener('click', () => finishLevel(level));
      const again = document.createElement('button');
      again.className = 'ci-btn'; again.textContent = '再挑戰一次';
      again.addEventListener('click', () => openLevel(level));
      actions.append(back, again);
      entrySig=''; injectEntry(true);
    } };
}
function closeShell(resume) {
  if (!session) return;
  const { overlay, masked, origin, wasPlaying, at, pageAtOpen, ctrl, raf, timers } = session;
  session = null;
  ctrl.abort(); cancelAnimationFrame(raf); timers.forEach(clearInterval);
  overlay.remove();
  masked.forEach(node => node.inert = false);
  if (origin?.isConnected) origin.focus?.({preventScroll:true});
  if (resume && wasPlaying && currentPage() === pageAtOpen) {
    const a = audio();
    if (a) { try { a.currentTime = at; } catch {} a.play().catch(() => {}); }
  }
}
// Advance one page and keep narrating (auto-play continuation).
function advanceAndPlay(fromPage) {
  if (!window.storyIndex || currentPage() !== fromPage) return;
  window.storyIndex.go(fromPage + 1);
  deferredPass = null; // pass was for leaving this page; do not carry it on
  const a = audio();
  if (a) a.play().catch(() => {});
}
// Called by reader.js when a page's narration ends under auto-play.
// Returns true to HOLD auto-advance on an unfinished level page (the page
// has already played in full); false lets normal 連播 proceed.
function holdAuto(page) {
  const level = byPage[page];
  if (!level || got[level.id]) return false; // no level / already done: normal 連播
  if (deferredPass === level.id) { deferredPass = null; return false; } // deferred: 接續
  pendingGate = level.id;
  entrySig = ''; injectEntry(true); updateEntryCue();
  const vs = $('voiceStatus');
  if (vs) vs.textContent = `這一頁有互動關卡「${level.name}」，完成或點「稍後再挑戰」後會繼續連播。`;
  return true;
}
// 稍後再挑戰: one-time pass for this visit only. No achievement, collection
// stays unfinished, top entry stays available, re-arriving prompts again.
// If narration already ended under auto-play (gate), 接續 immediately;
// otherwise resume narration and the pass lets 連播/下一頁 through after.
function deferLevel(level) {
  const gate = session?.gate;
  const pageAtOpen = session?.pageAtOpen ?? level.page;
  deferredPass = level.id;
  if (pendingGate === level.id) pendingGate = null;
  closeShell(true); // resume narration if it was playing
  entrySig = ''; injectEntry(true);
  if (gate && autoOn()) advanceAndPlay(pageAtOpen);
}
// Completion close: if auto-play was held at the gate and is still on,
// move to the next page and keep narrating; otherwise resume as before.
function finishLevel(level) {
  const gate = session?.gate;
  const pageAtOpen = session?.pageAtOpen ?? level.page;
  if (pendingGate === level.id) pendingGate = null;
  if (deferredPass === level.id) deferredPass = null;
  closeShell(!(gate && autoOn()));
  entrySig = ''; injectEntry(true);
  if (gate && autoOn()) advanceAndPlay(pageAtOpen);
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

function board(body, stones = []) {
  const b = el('div', 'ci-board');
  let lines = '';
  for (let i = 0; i < 9; i++) {
    const p = 6 + i * 11;
    lines += `<line x1="${p}" y1="6" x2="${p}" y2="94" stroke="#8a5a24" stroke-width=".7"/><line x1="6" y1="${p}" x2="94" y2="${p}" stroke="#8a5a24" stroke-width=".7"/>`;
  }
  b.innerHTML = `<svg viewBox="0 0 100 100">${lines}<circle cx="50" cy="50" r="1.6" fill="#8a5a24"/></svg>`;
  for (const [x, y, c, glow] of stones) {
    const s = el('div', 'ci-stone ' + c + (glow ? ' glow' : ''));
    s.style.left = (6 + x * 11) + '%'; s.style.top = (6 + y * 11) + '%';
    b.appendChild(s);
  }
  body.appendChild(b);
  return b;
}
function showBoard(stage,n){
  const cv=el('canvas','ci-underlay');
  cv.setAttribute('aria-hidden','true');
  cv.width=cv.height=800;
  window.chessRest(cv,n);
  stage.appendChild(cv);
}
function boardPoints(b, onPick, signal) {
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const p = el('button', 'ci-point');
    p.style.left = (6 + x * 11) + '%'; p.style.top = (6 + y * 11) + '%';
    p.setAttribute('aria-label', `交叉點 ${x + 1},${y + 1}`);
    p.addEventListener('click', () => onPick(x, y, p), { signal });
    b.appendChild(p);
  }
}

const GAMES = {
  tidepool(level, ui) {
    ui.say('退潮了！這是故事第 5 頁的沙灘。找出三個白色水紋圈裡的小螃蟹，各點一下。慢慢找，不會扣分。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/005.webp?v=8')";
    stage.dataset.ar = 'square';
    ui.body.appendChild(stage);
    // Hotspot centres measured on art/005.webp itself (398x394), as % of the
    // full picture: crab upper-right pool (69,49), crab lower-left sand
    // (42,89), crab right pool (82,78). The stage keeps the picture's own
    // aspect ratio (see .ci-art), so % coordinates land on the same spot at
    // every size and never on the girl (face ~54,34; body left half).
    const items = [
      ['小螃蟹', '螃蟹橫著走，退潮時躲在潮池邊，等海水回來再出來找食物。', '69%', '49%', ''],
      ['小螃蟹', '這一隻在沙地上。退潮露出的沙灘是牠們的家，走路要輕一點，不要踩到洞口。', '42%', '89%', ' ci-label-up'],
      ['小螃蟹', '潮池裡的水留下來，就像小鏡子，保護小生物等下一次漲潮。', '82%', '78%', ' ci-label-up'],
    ];
    let found = 0;
    for (const [name, fact, left, top, extra] of items) {
      const b = el('button', 'ci-ripple' + extra);
      b.style.left = left; b.style.top = top; b.setAttribute('aria-label', '潮池水紋，點點看');
      b.innerHTML = '<span class="ci-ripple-ring"></span><span class="ci-found-name"></span>';
      b.addEventListener('click', () => {
        if (b.classList.contains('found')) return;
        b.classList.add('found'); b.querySelector('.ci-found-name').textContent = name;
        found++; sfx('drop');
        ui.say(`找到${name}！${fact}（${found}/3）`);
        if (found === 3) ui.done(level, '三個白圈裡的小螃蟹都找到了，你觀察得真仔細！');
      }, { signal: ui.signal });
      stage.appendChild(b);
    }
  },
  board(level, ui) {
    ui.say('石棋盤漂在水上！按住撈網往左拖，先勾住棋盤，再把它勾到左邊的岸邊區。也可以點撈網後用 ← 鍵慢慢拉。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/015.webp?v=8')";
    stage.dataset.ar = 'square';
    ui.body.appendChild(stage);
    stage.classList.add('ci-retrieval');
    const shore = el('div', 'ci-shore', '岸邊區');
    const stone = el('div', 'ci-stoneboard');
    stone.innerHTML = '<svg viewBox="0 0 100 100">' +
      Array.from({length:9},(_,i)=>{const q=8+i*10.5;return `<line x1="${q}" y1="8" x2="${q}" y2="92" stroke="#3d4a52" stroke-width="1.4"/><line x1="8" y1="${q}" x2="92" y2="${q}" stroke="#3d4a52" stroke-width="1.4"/>`;}).join('') +
      '<circle cx="50" cy="50" r="2.4" fill="#3d4a52"/></svg><small>石棋盤</small>';
    const net = el('button', 'ci-net');
    net.type = 'button';
    net.setAttribute('aria-label', '撈網，按住往左拖到岸邊，也可以用左方向鍵');
    net.innerHTML = '<svg viewBox="0 0 100 140"><line x1="50" y1="0" x2="50" y2="62" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="50" cy="92" r="38" fill="rgba(190,230,240,.35)" stroke="#7a4a21" stroke-width="6"/>' +
      '<path d="M18 78 Q50 96 82 78 M18 104 Q50 122 82 104 M34 60 Q42 92 34 124 M66 60 Q58 92 66 124" stroke="#d9eef5" stroke-width="2.4" fill="none"/></svg><small>撈網・拖我</small>';
    stage.append(shore, stone, net);
    // Positions are centres, in % of stage width. The drawn shore band is
    // the left 20%; the board counts as ashore once it overlaps that band
    // (centre <= 26%, its left edge well inside), so children never have
    // to drag to the very edge of the screen.
    const SHORE_X = 26, HOOK_R = 16;
    let netX = 75, stoneX = 58, hooked = false, dragging = false, done = false, grabDX = 0, hookDX = 0;
    const place = () => { net.style.left = netX + '%'; stone.style.left = stoneX + '%';
      stone.classList.toggle('hooked', hooked); };
    place();
    const moveNetTo = (x) => {
      if (done) return;
      const prevStone = stoneX;
      netX = Math.max(6, Math.min(88, x));
      if (!hooked && Math.abs(netX - stoneX) <= HOOK_R) {
        hooked = true; hookDX = Math.max(-4, Math.min(4, stoneX - netX)); sfx('creak');
        ui.say('勾住了！棋盤好重，慢慢往左拖進岸邊區。');
      }
      if (hooked) {
        // Board keeps the offset it was hooked at, so one steady drag
        // (or a few arrow-key presses) reliably brings it ashore.
        stoneX = Math.max(8, Math.min(84, netX + hookDX));
        if (stoneX <= SHORE_X) {
          done = true; stoneX = Math.min(stoneX, 16); place(); sfx('splash');
          ui.done(level, '勾到岸邊了！小葵用兩隻手抱起棋盤——翻到下一頁，就能看到背面的小字。');
          return;
        }
        if (Math.abs(stoneX - prevStone) > 0.5)
          ui.say(`棋盤跟著移動了，再往左拖一點，碰到岸邊區就成功。`);
      }
      place();
    };
    // Absolute tracking (pointer position minus grab offset) instead of
    // summing deltas: fast swipes, coalesced touch moves and hitting the
    // clamp no longer lose distance or make the net jump.
    const stagePct = e => {
      const r = stage.getBoundingClientRect();
      return r.width ? (e.clientX - r.left) / r.width * 100 : netX;
    };
    net.addEventListener('pointerdown', e => {
      dragging = true; grabDX = stagePct(e) - netX;
      try { net.setPointerCapture(e.pointerId); } catch {}
      sfx('splash'); e.preventDefault();
    }, { signal: ui.signal });
    net.addEventListener('pointermove', e => { if (dragging) moveNetTo(stagePct(e) - grabDX); }, { signal: ui.signal });
    for (const ev of ['pointerup','pointercancel','lostpointercapture']) net.addEventListener(ev, () => {
      if (!dragging) return; dragging = false;
      if (!done) ui.say(hooked ? '棋盤還在水上，再按住撈網往左拖進岸邊區。' : '撈網還沒勾住棋盤，把網圈移到棋盤上。');
    }, { signal: ui.signal });
    net.focus({preventScroll:true});
    net.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        moveNetTo(netX + (e.key === 'ArrowLeft' ? -6 : 6));
      }
    }, { signal: ui.signal });
  },
  'first-stone'(level, ui) {
    ui.say('阿龜說：先看清楚再下。這是 9 路練習盤（正式比賽常用 19 路）。試試小葵的第一手！從右邊和下邊各數第三條線，點一下它們的交叉點。');
    const note = el('p', 'ci-note', '圍棋小知識：這一關用 9 路練習盤，正式比賽常用 19 路盤。棋子下在格線的交叉點上。角落有兩邊棋盤邊界幫忙，通常用比較少的棋子就能圍地，所以開局常先下角、再下邊；但沒有哪一格永遠最安全，還是要看整個棋盤。');
    const b = board(ui.body);
    ui.body.appendChild(note);
    let placed = false;
    boardPoints(b, (x, y) => {
      if (placed) return;
      if (x === 6 && y === 6) {
        placed = true;
        // Reuse the SAME board element: just remove the tap points and add
        // the stone. (The old code appended extra boards and removed the
        // wrong child, leaving two boards on screen.)
        b.querySelectorAll('.ci-point').forEach(n => n.remove());
        const st = el('div', 'ci-stone black glow');
        st.style.left = (6 + 6 * 11) + '%'; st.style.top = (6 + 6 * 11) + '%';
        b.appendChild(st);
        sfx('stone'); ui.done(level, '落子成功！這就是右起第三條線和下起第三條線相交的位置。角落容易圍地，但高手會看全局，沒有固定最安全的一格。');
      } else {
        beep(300);
        const moves = [];
        if (x !== 6) moves.push('往'+(x<6?'右':'左')+Math.abs(6-x)+'格');
        if (y !== 6) moves.push('往'+(y<6?'下':'上')+Math.abs(6-y)+'格');
        ui.say('從剛剛點的地方'+moves.join('，再')+'。從右、從下數都要是第三條線喔。');
      }
    }, ui.signal);
  },
  vortex(level, ui) {
    ui.say('這是棋盤上的奇幻漩渦。看箭頭，哪個位置能讓黑棋避開往裡捲的白棋？');
    const note = el('p', 'ci-note', '※ 這是故事裡奇幻棋局「潮汐陣」的規則，不是真實水域的逃生指導。真實生活中遇到漩渦、離岸流或大浪，不要下水，也不要照棋局的方法做；要離開水邊、大聲呼救，找大人或救生員幫忙。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/035.webp?v=8')";
    stage.dataset.ar = 'square';
    showBoard(stage,35);
    ui.body.append(stage, note);
    // Flow diagram sits low over the board/water (centre ~50%,80%), well
    // below the faces in art/035.webp (girl ~42,33; turtle ~68,46), and
    // A/B/C markers are all in the lower water band, so nothing covers a face.
    const flow = el('div', 'ci-flow');
    flow.innerHTML = `<svg viewBox="0 0 200 120" aria-label="水流方向箭頭">
      <defs><marker id="ci-ah" viewBox="0 0 7 7" markerWidth="4" markerHeight="4" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 z" fill="#bfe9ff"/></marker></defs>
      <ellipse cx="86" cy="58" rx="17" ry="13" fill="rgba(10,40,80,.7)"/>
      ${[30,50].map(r=>`<path d="M ${86-r} 58 A ${r} ${r*0.72} 0 0 1 ${86+r} 58" fill="none" stroke="#bfe9ff" stroke-width="4" marker-end="url(#ci-ah)"/>
      <path d="M ${86+r} 58 A ${r} ${r*0.72} 0 0 1 ${86-r} 58" fill="none" stroke="#7fcbe0" stroke-width="4" marker-end="url(#ci-ah)"/>`).join('')}
      <path d="M135 74 Q153 77 174 81" fill="none" stroke="#ffe08a" stroke-width="5" marker-end="url(#ci-ah)"/>
</svg>`;
    stage.appendChild(flow);
    const spots = [
      ['A', '43%', '80%', false, 'A 太靠近漩渦中心，水流一直往裡捲。'],
      ['B', '84%', '88%', true, ''],
      ['C', '14%', '88%', false, 'C 在逆著水流的方向，會一直跟浪打架，很費力氣。'],
    ];
    for (const [label, left, top, ok, why] of spots) {
      const b = el('button', 'ci-marker', label);
      b.style.left = left; b.style.top = top;
      b.setAttribute('aria-label', '位置 ' + label);
      b.addEventListener('click', () => {
        if (ui.isDone(level)) return;
        if (ok) { sfx('wave'); ui.done(level, '選對了！順著漩渦邊緣退開——這是奇幻棋局「潮汐陣」的道理。真實水域遇到危險，要找大人和救生員，不要自己下水。'); }
        else { sfx('wave'); ui.say(why + ' 再看一次箭頭方向。'); }
      }, { signal: ui.signal });
      stage.appendChild(b);
    }
  },
  moon(level, ui) {
    ui.say('拖動滑桿，改變月亮的方向。月亮引力把地球兩側的海水拉出「潮汐隆起」；黃色小點是觀測點（想像站在基隆港）。把「高潮」和「低潮」都做出來。');
    const note = el('p', 'ci-note', '※ 簡化模型：真實潮汐還受太陽、海岸形狀和海底地形影響，隆起不會這麼整齊。主要是地球自轉帶著觀測點進出隆起，所以基隆一天大約有兩次高潮、兩次低潮，時間每天還會慢慢往後移；出海前要看潮汐表。');
    const wrap = el('div', 'ci-moonwrap'); ui.body.append(wrap, note);
    const svgWrap = el('div', 'ci-earthwrap');
    // Labels live in the HTML legend below, not inside the SVG, so the
    // observer/moon text can never overlap the bulge at any slider angle.
    svgWrap.innerHTML = `<svg viewBox="0 0 360 250" role="img" aria-label="地球、月亮與潮汐隆起簡化模型">
      <ellipse id="ciBulge" cx="160" cy="125" rx="84" ry="55" fill="rgba(80,170,230,.45)"/>
      <circle cx="160" cy="125" r="50" fill="#2e7fc2"/>
      <path d="M130 98 q22-16 38 2 q-8 18-26 16 q-18-2-12-18 M158 136 q26-6 32 14 q-14 16-30 6 q-10-10-2-20" fill="#57b06a"/>
      <circle id="ciObserver" cx="210" cy="125" r="7" fill="#ffdf6b" stroke="#7a4a21" stroke-width="2.5"/>
      <text x="160" y="130" text-anchor="middle" fill="#fff" font-weight="700" font-size="15">地球</text>
      <g id="ciMoonG"><circle r="16" fill="#f4ecd9"/><circle cx="-6" cy="-4" r="4" fill="#d8cdb2"/><circle cx="6" cy="6" r="3" fill="#d8cdb2"/></g>
      </svg>`;
    const legend = el('div', 'ci-legend');
    legend.innerHTML = '<span>🌙 月亮</span><span><i class="ci-dot"></i>觀測點（基隆港）</span><span><i class="ci-swatch"></i>藍色＝潮汐隆起</span>';
    const status = el('div', 'ci-tide-status', '拖動滑桿看看海水怎麼變');
    status.setAttribute('role', 'status');
    const checks = el('div', 'ci-checks');
    checks.innerHTML = '<span data-k="high">☐ 看見高潮</span><span data-k="low">☐ 看見低潮</span>';
    const sliderLabel = el('label', 'ci-slider-label', '← 拖動月亮的方向 →');
    const range = document.createElement('input');
    range.type = 'range'; range.min = 0; range.max = 360; range.value = 45;
    range.setAttribute('aria-label', '移動月亮繞地球的方向');
    sliderLabel.appendChild(range);
    wrap.append(svgWrap, legend, status, checks, sliderLabel);
    const bulge = svgWrap.querySelector('#ciBulge');
    const moonG = svgWrap.querySelector('#ciMoonG');
    let high = false, low = false, touched = false;
    const update = () => {
      const deg = +range.value, rad = deg * Math.PI / 180;
      const mx = 160 + Math.cos(rad) * 132, my = 125 - Math.sin(rad) * 96;
      moonG.setAttribute('transform', `translate(${mx} ${my})`);
      bulge.setAttribute('transform', `rotate(${-deg} 160 125)`);
      if (ui.isDone(level) || !touched) return;
      // Observer fixed at right (0deg): in a bulge when the moon direction
      // is near 0/180, between bulges near 90/270.
      const align = Math.abs(Math.cos(rad));
      if (align > 0.86) {
        if (!high) { high = true; checks.querySelector('[data-k="high"]').textContent = '☑ 看見高潮'; }
        status.textContent = '🌊 高潮是水位漲到最高的時刻。';
        ui.say('高潮！觀測點進到潮汐隆起，海水被拉高，沙灘被淹起來。' + (low ? '' : '再拖到低潮看看。'));
      } else if (align < 0.3) {
        if (!low) { low = true; checks.querySelector('[data-k="low"]').textContent = '☑ 看見低潮'; }
        status.textContent = '🏖️ 低潮是水位退到最低的時刻。';
        ui.say('低潮！觀測點在兩個隆起之間，海水退回去，沙灘露出來，小螃蟹的家也露出來了。' + (high ? '' : '再拖到高潮看看。'));
      } else {
        status.textContent = '水位上升的過程叫漲潮，下降的過程叫退潮。';
        ui.say('月亮方向改變，隆起跟著轉。地球自轉也會帶著觀測點，一天大約經過兩次隆起。');
      }
      if (high && low) { sfx('wave'); ui.done(level, '水位上升叫漲潮，漲到最高時是高潮。水位下降叫退潮，退到最低時是低潮。這是簡化模型。'); }
    };
    range.addEventListener('input', () => { touched = true; update(); }, { signal: ui.signal });
    update(); // draw starting position only; nothing counts until the child drags
  },
  wait(level, ui) {
    // Education goal: read a tide record, spot the high/low pattern and
    // predict what comes next. No timer, no reflexes.
    ui.say('第二局要學會等待，也要學會看規律。下面是小葵抄的潮汐紀錄（簡化時間）：高潮和低潮輪流出現。看完紀錄，回答兩個預測問題。');
    const note = el('p', 'ci-note', '※ 這兩題使用簡化的時間。實際潮汐因日期和港口而異，請查當地潮汐表。');
    const rounds = [
      { record: [['早上 6:00', '高潮', 92], ['中午 12:00', '低潮', 18], ['傍晚 6:00', '高潮', 92], ['半夜 12:00', '低潮', 18]],
        q: '照這個規律，下一次高潮大約是什麼時候？',
        options: [['半夜 3:00', false, '半夜 12:00 是低潮，海水要慢慢漲回來，不會馬上變高潮。'],
                  ['早上 6:00 左右', true, ''],
                  ['中午 12:00', false, '中午 12:00 在紀錄裡是低潮。先看高、低、高、低的順序。']],
        why: '答對了！高潮→低潮→高潮→低潮，下一個就是高潮，大約早上 6:00。這份練習表的兩次高潮相隔 12 小時。' },
      { record: [['早上 7:30', '高潮', 92], ['下午 1:30', '低潮', 18], ['晚上 7:30', '高潮', 92]],
        q: '換一天的紀錄：晚上 7:30 高潮之後，下一次低潮大約是什麼時候？',
        options: [['晚上 10:30', false, '太快了。紀錄裡高潮到低潮大約隔 6 小時，再算算看。'],
                  ['半夜 1:30 左右', true, ''],
                  ['早上 7:30', false, '早上 7:30 是下一次高潮的時間，不是低潮。']],
        why: '答對了！在這份練習表裡，晚上 7:30 加 6 小時，就是隔天凌晨 1:30。真實潮汐要查當地潮汐表。' },
    ];
    let round = 0;
    const render = () => {
      ui.body.replaceChildren();
      const r = rounds[round];
      const chart = el('div', 'ci-tide-chart');
      chart.setAttribute('aria-label', '潮汐紀錄：' + r.record.map(([t, k]) => `${t}${k}`).join('，'));
      for (const [time, kind, levelPct] of r.record) {
        const col = el('div', 'ci-tide-col');
        col.innerHTML = `<div class="ci-tide-barwrap"><div class="ci-tide-bar" style="height:${levelPct}%"></div></div>
          <b>${kind === '高潮' ? '🌊' : '🏖️'} ${kind}</b><small>${time}</small>`;
        chart.appendChild(col);
      }
      const q = el('p', 'ci-question', `第 ${round + 1} 題：${r.q}`);
      const row = el('div', 'ci-choice-row');
      for (const [label, ok, wrongWhy] of r.options) {
        const btn = el('button', 'ci-choice', label);
        btn.addEventListener('click', () => {
          if (ui.isDone(level)) return;
          if (!ok) { beep(300); ui.say(wrongWhy + ' 再看一次紀錄，慢慢想，不用急。'); return; }
          sfx('wave');
          if (round === 0) { round = 1; ui.say(r.why); render(); }
          else ui.done(level, r.why + ' 這就是小葵學會的等待：看清楚規律，再下棋。');
        }, { signal: ui.signal });
        row.appendChild(btn);
      }
      ui.body.append(chart, q, row, note);
    };
    render();
  },
  tengen(level, ui) {
    ui.say('最後一手！哪個位置是棋盤正中央的「天元」？從左邊數、從上面數，它都在第 5 條線。');
    const note = el('p', 'ci-note', '圍棋小知識：天元是棋盤正中央的交叉點（19 路盤也是正中央）。它能影響四個方向，但開局通常先下角和邊，因為比較容易圍地；下天元不是必勝，也不是最安全。故事裡小葵下天元，是為了救漁船的勇敢象徵。');
    const stones = [[2,2,'black'],[6,2,'white'],[2,6,'white'],[6,6,'black'],[4,1,'white'],[1,4,'black'],[7,4,'white'],[4,7,'black']];
    const b = board(ui.body, stones);
    ui.body.appendChild(note);
    const spots = [['A', 2, 4, false], ['B', 4, 4, true], ['C', 6, 4, false]];
    for (const [label, x, y, ok] of spots) {
      const m = el('button', 'ci-marker', label);
      m.style.left = (6 + x * 11) + '%'; m.style.top = (6 + y * 11) + '%';
      m.setAttribute('aria-label', '位置 ' + label);
      m.addEventListener('click', () => {
        if (ui.isDone(level)) return;
        if (ok) {
          b.querySelectorAll('.ci-marker').forEach(n => n.remove());
          const st = el('div', 'ci-stone black glow');
          st.style.left = '50%'; st.style.top = '50%'; b.appendChild(st); sfx('stone');
          ui.done(level, '喀！黑棋落在天元——棋盤正中央，像把一盞燈放到最黑的地方。阿龜愣住了……');
        } else { beep(300); ui.say(`${label} 不在正中央。數數看：天元從左邊和上面數，都是第 5 條線的交叉點。`); }
      }, { signal: ui.signal });
      b.appendChild(m);
    }
  },
  lighthouse(level, ui) {
    ui.say('機關開了！按住按鈕（長按，不要放），看著進度條和光束慢慢亮起來，照出漁船回家的路。放開也沒關係，亮度會留著，再按住繼續。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/070.webp?v=8')";
    stage.dataset.ar = 'square';
    showBoard(stage,70);
    ui.body.appendChild(stage);
    // The lamp and end of the beam share the source illustration's square frame.
    const beam = el('div', 'ci-beamwrap');
    beam.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon class="ci-beam-poly soft" points="83.1,8.6 44,40 51,45"/>
      <polygon class="ci-beam-poly" points="83.1,8.6 46,40.8 50,44"/></svg>`;
    const lamp = el('div', 'ci-lamp');
    stage.append(beam, lamp);
    const progress = el('div', 'ci-progress');
    progress.innerHTML = '<div class="ci-progress-fill"></div><span class="ci-progress-text">燈光亮度 0%</span>';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-valuemin', '0'); progress.setAttribute('aria-valuemax', '100');
    progress.setAttribute('aria-valuenow', '0');
    ui.body.appendChild(progress);
    const fill = progress.querySelector('.ci-progress-fill');
    const ptext = progress.querySelector('.ci-progress-text');
    const row = el('div', 'ci-choice-row');
    const btn = el('button', 'ci-choice ci-hold', '按住點亮燈塔');
    btn.setAttribute('aria-label', '按住點亮燈塔，也可以按住空白鍵');
    let timer = null, power = 0;
    const render = () => {
      beam.style.opacity = String(power / 100);
      beam.style.transform = `scaleX(${0.65 + power / 100 * 0.35})`;
      lamp.style.opacity = String(power / 100);
      lamp.style.transform = `translate(-50%,-50%) scale(${0.7 + power / 100 * 0.7})`;
      fill.style.width = power + '%';
      ptext.textContent = `燈光亮度 ${power}%`;
      progress.setAttribute('aria-valuenow', String(power));
      btn.textContent = power >= 100 ? '燈塔亮了！' : power > 0 ? `繼續按住… ${power}%` : '按住點亮燈塔';
    };
    const stop = () => { if (timer) clearInterval(timer); timer = null;
      if (power > 0 && power < 100 && !ui.isDone(level))
        ui.say(`燈光亮度 ${power}%，亮度有留著。再按住繼續，就能完全點亮。`); };
    const start = () => {
      if (timer || power >= 100) return;
      sfx('wind');
      const eco = (localStorage.getItem('story-chess-mode') || 'live') === 'eco';
      timer = setInterval(() => {
        power = Math.min(100, power + (eco ? 7 : 4));
        render();
        if (power % 28 === 0 && navigator.vibrate) navigator.vibrate(15);
        if (power >= 100) {
          clearInterval(timer); timer = null; sfx('bell');
          if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
          ui.done(level, '燈塔亮了！金色光柱從燈室掃向海面，漁船找到回家的路了。你就是新的深海守護人！');
        } else if (power % 20 === 0) ui.say(`燈光亮度 ${power}%……繼續按住！`);
      }, eco ? 110 : 60);
      if (session) session.timers.push(timer);
    };
    btn.addEventListener('contextmenu', e => e.preventDefault(), { signal: ui.signal });
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch {}
      start();
    }, { signal: ui.signal });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      btn.addEventListener(ev, stop, { signal: ui.signal });
    btn.addEventListener('keydown', e => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); }
    }, { signal: ui.signal });
    btn.addEventListener('keyup', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); }
    }, { signal: ui.signal });
    row.appendChild(btn); ui.body.appendChild(row);
    render();
  },
};

function openLevel(level) {
  const ui = openShell(level.name,
    `深海探索　／　關卡 ${LEVELS.indexOf(level) + 1} / 8　·　第 ${level.page} 頁`, level);
  GAMES[level.id](level, ui);
}
function openCollection() {
  const ui = openShell('深海探索收藏冊', '阿龜的收藏　／　成就 ' + LEVELS.filter(l => got[l.id]).length + ' / 8');
  ui.say(`已完成 ${LEVELS.filter(l => got[l.id]).length} / 8 個關卡。點關卡名稱可以重複挑戰，重置只會清除該成就。`);
  const grid = el('div', 'ci-badge-grid');
  for (const level of LEVELS) {
    const card = el('div', 'ci-badge' + (got[level.id] ? ' got' : ''));
    card.innerHTML = `<div class="ic">${level.icon}</div><b>${level.badge}</b><br><small>第 ${level.page} 頁・${level.name}</small><br>`;
    const play = el('button', '', got[level.id] ? '再挑戰' : '去挑戰');
    play.addEventListener('click', () => {
      if (window.storyIndex && currentPage() !== level.page) window.storyIndex.go(level.page);
      openLevel(level);
    }, { signal: ui.signal });
    card.appendChild(play);
    if (got[level.id]) {
      const reset = el('button', '', '重置');
      reset.addEventListener('click', () => { delete got[level.id]; saveGot(); openCollection(); injectEntry(); }, { signal: ui.signal });
      card.appendChild(reset);
    }
    grid.appendChild(card);
  }
  ui.body.appendChild(grid);
}

// Re-inject the entry button whenever the reader re-renders a page.
const target = $('paragraphs');
if (target) new MutationObserver(() => injectEntry()).observe(target, { childList: true });
for (const ev of ['timeupdate','playing','pause','ended']) audio()?.addEventListener(ev, updateEntryCue);
injectEntry(true);
window.CHESS_INTERACT = { levels: LEVELS, openLevel, openCollection, holdAuto,
  state: () => ({ pendingGate, deferredPass, got: { ...got } }) };
})();
