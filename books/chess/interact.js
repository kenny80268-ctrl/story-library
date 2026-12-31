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
  { id:'first-stone', verb:'挑戰', tip:'阿龜：先看整個棋盤。角落容易圍地，但沒有永遠最安全的一格。', page:28, icon:'⚫', name:'第一顆神秘棋子', badge:'第一手棋手' },
  { id:'vortex', verb:'挑戰', tip:'阿龜：看箭頭，中心往裡捲，邊緣的水往外退。', page:35, icon:'🌀', name:'潮汐漩渦挑戰', badge:'漩渦觀察者' },
  { id:'moon', verb:'探索', tip:'阿龜：觀測點進到隆起就是漲潮，夾在兩個隆起中間就是退潮。', page:44, icon:'🌙', name:'月亮與潮汐實驗室', badge:'潮汐小科學家' },
  { id:'wait', verb:'挑戰', tip:'阿龜：不要跟浪打架，等指標進綠色區再落子。', page:54, icon:'⏳', name:'第二局，學會等待', badge:'等待的高手' },
  { id:'tengen', verb:'挑戰', tip:'阿龜：天元在棋盤正中央，四面都是空的點。', page:68, icon:'✨', name:'最後一手，天元', badge:'天元勇者' },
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
  document.body.appendChild(overlay);
  session = { overlay, wasPlaying, at, pageAtOpen, gate, level: level || prev?.level || null,
    doneIds: new Set(), ctrl: new AbortController(), raf: 0, timers: [] };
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
  const { overlay, wasPlaying, at, pageAtOpen, ctrl, raf, timers } = session;
  session = null;
  ctrl.abort(); cancelAnimationFrame(raf); timers.forEach(clearInterval);
  overlay.remove();
  if (resume && wasPlaying && currentPage() === pageAtOpen) {
    const a = audio();
    if (a) { try { a.currentTime = at; } catch {} a.play().catch(() => {}); }
  }
}
// Advance one page and keep narrating (auto-play continuation).
function advanceAndPlay(fromPage) {
  if (!window.storyIndex || currentPage() !== fromPage) return;
  window.storyIndex.go(fromPage + 1);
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
    ui.say('退潮了！這是故事第 5 頁的沙灘。點一點潮池的水紋，找出小螃蟹、寄居蟹和貝殼。慢慢找，不會扣分。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/005.webp?v=2')";
    ui.body.appendChild(stage);
    const items = [
      ['小螃蟹', '螃蟹橫著走，退潮時躲在潮池邊，漲潮再出來找食物。', '12%', '18%'],
      ['寄居蟹', '寄居蟹背著別人的殼當家，長大了就要換大一點的殼。', '62%', '52%'],
      ['貝殼', '貝殼是貝類的硬外殼，可以保護柔軟的身體。', '38%', '68%'],
    ];
    let found = 0;
    for (const [name, fact, left, top] of items) {
      const b = el('button', 'ci-ripple');
      b.style.left = left; b.style.top = top; b.setAttribute('aria-label', '潮池水紋，點點看');
      b.innerHTML = '<span class="ci-ripple-ring"></span><span class="ci-found-name"></span>';
      b.addEventListener('click', () => {
        if (b.classList.contains('found')) return;
        b.classList.add('found'); b.querySelector('.ci-found-name').textContent = name;
        found++; sfx('drop');
        ui.say(`找到${name}！${fact}（${found}/3）`);
        if (found === 3) ui.done(level, '三種生物都找到了，你觀察得真仔細！');
      }, { signal: ui.signal });
      stage.appendChild(b);
    }
  },
  board(level, ui) {
    ui.say('石棋盤漂在水上！按住撈網往左拖，先勾住棋盤，再把它勾到左邊岸邊。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/015.webp?v=2')";
    ui.body.appendChild(stage);
    const shore = el('div', 'ci-shore', '岸邊');
    const stone = el('div', 'ci-stoneboard');
    stone.innerHTML = '<svg viewBox="0 0 100 100">' +
      Array.from({length:9},(_,i)=>{const q=8+i*10.5;return `<line x1="${q}" y1="8" x2="${q}" y2="92" stroke="#3d4a52" stroke-width="1.4"/><line x1="8" y1="${q}" x2="92" y2="${q}" stroke="#3d4a52" stroke-width="1.4"/>`;}).join('') +
      '<circle cx="50" cy="50" r="2.4" fill="#3d4a52"/></svg><small>石棋盤</small>';
    const net = el('div', 'ci-net');
    net.innerHTML = '<svg viewBox="0 0 100 140"><line x1="50" y1="0" x2="50" y2="62" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="50" cy="92" r="38" fill="rgba(190,230,240,.35)" stroke="#7a4a21" stroke-width="6"/>' +
      '<path d="M18 78 Q50 96 82 78 M18 104 Q50 122 82 104 M34 60 Q42 92 34 124 M66 60 Q58 92 66 124" stroke="#d9eef5" stroke-width="2.4" fill="none"/></svg><small>撈網・拖我</small>';
    stage.append(shore, stone, net);
    let netX = 62, stoneX = 58, hooked = false, dragging = false, lastX = 0, done = false;
    const place = () => { net.style.left = netX + '%'; stone.style.left = stoneX + '%'; };
    place();
    net.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; net.setPointerCapture(e.pointerId); sfx('splash'); }, { signal: ui.signal });
    net.addEventListener('pointermove', e => {
      if (!dragging || done) return;
      const rect = stage.getBoundingClientRect();
      const dx = (e.clientX - lastX) / rect.width * 100; lastX = e.clientX;
      netX = Math.max(2, Math.min(82, netX + dx));
      if (!hooked && Math.abs(netX - stoneX) < 9) { hooked = true; sfx('creak'); ui.say('勾住了！棋盤好重，慢慢往左邊岸邊拖。'); }
      if (hooked) stoneX = Math.max(4, Math.min(80, stoneX + dx));
      place();
      if (hooked && stoneX <= 12) {
        done = true; sfx('splash');
        ui.done(level, '勾到岸邊了！小葵用兩隻手抱起棋盤——翻到下一頁，就能看到背面的小字。');
      }
    }, { signal: ui.signal });
    for (const ev of ['pointerup','pointercancel']) net.addEventListener(ev, () => {
      dragging = false;
      if (!done) ui.say(hooked ? '棋盤還在水上，繼續往左拖到岸邊。' : '撈網還沒勾住棋盤，把網圈移到棋盤上。');
    }, { signal: ui.signal });
  },
  'first-stone'(level, ui) {
    ui.say('阿龜說：先看清楚再下。故事裡小葵的第一手下在右下角附近——角落是圍棋常見的起手方向之一，因為兩邊有邊界，比較容易圍地；但沒有哪一格永遠最安全，要看整個棋盤。');
    const b = board(ui.body, [[2, 2, 'white'], [6, 2, 'white']]);
    boardPoints(b, (x, y) => {
      if (x === 6 && y === 6) {
        board(ui.body, []); ui.body.firstChild.remove();
        board(ui.body, [[2, 2, 'white'], [6, 2, 'white'], [6, 6, 'black', true]]);
        sfx('stone'); ui.done(level, '落子成功！圍棋下在格線交叉點上。角落附近容易圍地，但高手會看全局，沒有固定最安全的一格。');
      } else {
        beep(300);
        ui.say(x < 6 ? '再往右一點，靠近右下角。' : y < 6 ? '再往下一點。' : '這裡太貼邊，空間小；往左上退一格，故事裡小葵下在那裡。');
      }
    }, ui.signal);
  },
  vortex(level, ui) {
    ui.say('白棋排成潮汐漩渦！先觀察箭頭：水流繞著中心轉，邊緣的水往外退。哪個位置最安全？');
    const note = el('p', 'ci-note', '※ 這是故事裡奇幻棋局的規則，不是真實水域的逃生指導。真實生活中遇到漩渦或離岸流，要大聲呼救、不要獨自下水。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/035.webp?v=2')";
    ui.body.append(stage, note);
    // Observable flow: curved arrows showing rotation + outward flow at edge
    const flow = el('div', 'ci-flow');
    flow.innerHTML = `<svg viewBox="0 0 200 200" aria-label="水流方向箭頭">
      <defs><marker id="ci-ah" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 z" fill="#bfe9ff"/></marker></defs>
      <circle cx="100" cy="84" r="16" fill="rgba(10,40,80,.65)"/>
      ${[30,52,74].map(r=>`<path d="M ${100-r} 84 A ${r} ${r} 0 0 1 ${100+r} 84" fill="none" stroke="#bfe9ff" stroke-width="4" marker-end="url(#ci-ah)"/>
      <path d="M ${100+r} 84 A ${r} ${r} 0 0 1 ${100-r} 84" fill="none" stroke="#7fcbe0" stroke-width="4" marker-end="url(#ci-ah)"/>`).join('')}
      <path d="M150 150 Q172 168 188 186" fill="none" stroke="#ffe08a" stroke-width="5" marker-end="url(#ci-ah)"/>
      <text x="100" y="90" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">中心</text>
      <text x="158" y="146" fill="#ffe08a" font-size="12" font-weight="700">邊緣往外退</text></svg>`;
    stage.appendChild(flow);
    const spots = [
      ['A', '42%', '30%', false, 'A 太靠近漩渦中心，水流一直往裡捲。'],
      ['B', '76%', '70%', true, ''],
      ['C', '8%', '70%', false, 'C 在逆著水流的方向，會一直跟浪打架，很費力氣。'],
    ];
    for (const [label, left, top, ok, why] of spots) {
      const b = el('button', 'ci-marker', label);
      b.style.left = left; b.style.top = top;
      b.addEventListener('click', () => {
        if (ui.isDone(level)) return;
        if (ok) { sfx('wave'); ui.done(level, '選對了！順著漩渦邊緣退開——這是奇幻棋局「潮汐陣」的道理。'); }
        else { sfx('wave'); ui.say(why + ' 再看一次箭頭方向。'); }
      }, { signal: ui.signal });
      stage.appendChild(b);
    }
  },
  moon(level, ui) {
    ui.say('拖動滑桿讓月亮繞著地球走。地球兩側的海水被引力拉出「潮汐隆起」，觀測點轉進隆起就是漲潮，轉到隆起之間就是退潮。把漲潮和退潮都做出來。');
    const note = el('p', 'ci-note', '※ 這是簡化模型：真實潮汐還受太陽、海岸形狀和海底地形影響，隆起不會這麼整齊。');
    const wrap = el('div', 'ci-moonwrap'); ui.body.append(wrap, note);
    const svgWrap = el('div', 'ci-earthwrap');
    svgWrap.innerHTML = `<svg viewBox="0 0 320 240" role="img" aria-label="地球、月亮與潮汐隆起簡化模型">
      <ellipse id="ciBulge" cx="160" cy="120" rx="86" ry="58" fill="rgba(80,170,230,.45)"/>
      <circle cx="160" cy="120" r="52" fill="#2e7fc2"/>
      <path d="M128 92 q22-16 38 2 q-8 18-26 16 q-18-2-12-18 M158 132 q26-6 32 14 q-14 16-30 6 q-10-10-2-20" fill="#57b06a"/>
      <circle id="ciObserver" cx="212" cy="120" r="6" fill="#ffdf6b" stroke="#7a4a21" stroke-width="2"/>
      <text x="160" y="124" text-anchor="middle" fill="#fff" font-weight="700" font-size="15">地球</text>
      <text x="218" y="108" fill="#ffdf6b" font-size="12" font-weight="700">觀測點（基隆港）</text>
      <g id="ciMoonG"><circle r="17" fill="#f4ecd9"/><circle cx="-6" cy="-4" r="4" fill="#d8cdb2"/><circle cx="6" cy="6" r="3" fill="#d8cdb2"/>
      <text y="34" text-anchor="middle" fill="#f4ecd9" font-size="12" font-weight="700">月亮</text></g>
      <text x="160" y="228" text-anchor="middle" fill="#bfe9ff" font-size="12">藍色橢圓＝兩側潮汐隆起（簡化模型）</text></svg>`;
    const range = document.createElement('input');
    range.type = 'range'; range.min = 0; range.max = 360; range.value = 0;
    range.setAttribute('aria-label', '移動月亮繞地球');
    wrap.append(svgWrap, range);
    const bulge = svgWrap.querySelector('#ciBulge');
    const moonG = svgWrap.querySelector('#ciMoonG');
    let high = false, low = false;
    const update = () => {
      if (ui.isDone(level)) return;
      const deg = +range.value, rad = deg * Math.PI / 180;
      const mx = 160 + Math.cos(rad) * 128, my = 120 - Math.sin(rad) * 92;
      moonG.setAttribute('transform', `translate(${mx} ${my})`);
      bulge.setAttribute('transform', `rotate(${-deg} 160 120)`);
      // Observer fixed at right (0deg): in bulge when moon near 0/180, between at 90/270
      const align = Math.abs(Math.cos(rad));
      if (align > 0.86) high = true;
      if (align < 0.3) low = true;
      ui.say(align > 0.86 ? '漲潮！觀測點在潮汐隆起裡，海水被拉高，沙灘被淹起來。'
        : align < 0.3 ? '退潮！觀測點在兩個隆起之間，海水退回去，沙灘露出來。'
        : '月亮慢慢繞，隆起跟著轉。地球自轉也會讓觀測點一天大約經過兩次隆起——基隆一天大約漲退兩次。');
      if (high && low) { sfx('wave'); ui.done(level, '實驗成功！月亮引力拉出兩側隆起，這是真的科學（簡化模型）；棋盤會浮起來，才是故事裡的奇幻。'); }
    };
    range.addEventListener('input', update, { signal: ui.signal });
    update();
  },
  wait(level, ui) {
    ui.say('第二局要學會等待。潮汐指標來回移動，在綠色安全區時按下「落子」。太早太晚都可以重來。');
    const meter = el('div', 'ci-meter'); const needle = el('div', 'ci-needle');
    meter.appendChild(needle); ui.body.appendChild(meter);
    let pos = 0, dir = 1, stopped = false;
    const tick = () => {
      if (!session || stopped) return;
      pos += dir * ((localStorage.getItem('story-chess-mode')||'live')==='eco' ? 0.55 : 1.1);
      if (pos >= 100 || pos <= 0) dir *= -1;
      needle.style.left = `calc(${pos}% - 4px)`;
      session.raf = requestAnimationFrame(tick);
    };
    if ((localStorage.getItem('story-chess-mode') || 'live') === 'still') {
      pos = 50; needle.style.left = 'calc(50% - 4px)';
      ui.say('靜態模式：指標停在安全區，直接按下「落子」就可以。');
    } else tick();
    const row = el('div', 'ci-choice-row');
    const btn = el('button', 'ci-choice', '⚫ 落子');
    btn.addEventListener('click', () => {
      if (pos >= 38 && pos <= 62) {
        stopped = true; sfx('stone');
        ui.done(level, '時機抓得剛剛好！不搶、不衝，等對的時機，就是小葵學會的事。');
      } else { beep(300); ui.say(pos < 38 ? '太急了，海水還沒退好。再等一下。' : '等太久，時機過了。下一圈再試。'); }
    }, { signal: ui.signal });
    row.appendChild(btn); ui.body.appendChild(row);
  },
  tengen(level, ui) {
    ui.say('最後一手！哪個位置是棋盤正中央的「天元」？下在那裡，離每一顆棋子都很近。');
    const stones = [[2,2,'black'],[6,2,'white'],[2,6,'white'],[6,6,'black'],[4,1,'white'],[1,4,'black'],[7,4,'white'],[4,7,'black']];
    const b = board(ui.body, stones);
    const row = el('div', 'ci-choice-row');
    const spots = [['A', 2, 4, false], ['B', 4, 4, true], ['C', 6, 4, false]];
    for (const [label, x, y, ok] of spots) {
      const m = el('button', 'ci-marker', label);
      m.style.left = `calc(${6 + x * 11}% - 29px)`; m.style.top = `calc(${6 + y * 11}% - 29px)`;
      m.addEventListener('click', () => {
        if (ok) {
          b.querySelectorAll('.ci-marker').forEach(n => n.remove());
          const s = el('div', 'ci-stone black glow');
          s.style.left = '50%'; s.style.top = '50%'; b.appendChild(s); sfx('stone');
          ui.done(level, '喀！黑棋落在天元，像把一盞燈放到最黑的地方。阿龜愣住了……');
        } else { beep(300); ui.say(`${label} 不在正中央。天元在棋盤最中間、四面都是空的點。`); }
      }, { signal: ui.signal });
      b.appendChild(m);
    }
    ui.body.appendChild(row);
  },
  lighthouse(level, ui) {
    ui.say('機關開了！按住按鈕（長按），讓燈塔的燈慢慢亮起來，照出漁船回家的路。');
    const stage = el('div', 'ci-stage ci-art'); stage.style.backgroundImage = "url('books/chess/art/070.webp?v=2')";
    ui.body.appendChild(stage);
    const beam = el('div', 'ci-beam2');
    const lamp = el('div', 'ci-lamp');
    stage.append(beam, lamp);
    const row = el('div', 'ci-choice-row');
    const btn = el('button', 'ci-choice ci-hold', '按住點亮燈塔');
    let timer = null, power = 0;
    const stop = () => { if (timer) clearInterval(timer); timer = null; };
    btn.addEventListener('contextmenu', e => e.preventDefault(), { signal: ui.signal });
    btn.addEventListener('pointerdown', e => {
      e.preventDefault(); stop(); sfx('wind');
      try { btn.setPointerCapture(e.pointerId); } catch {}
      timer = setInterval(() => {
        power = Math.min(100, power + 4);
        beam.style.opacity = power / 100;
        beam.style.transform = `scaleX(${0.2 + power / 125})`;
        lamp.style.opacity = 0.25 + power / 133;
        ui.say(power < 100 ? `燈光亮度 ${power}%……繼續按住！` : '');
        if (power >= 100) {
          stop(); sfx('bell');
          ui.done(level, '燈塔亮了！金色光柱掃過海面，漁船找到回家的路了。你就是新的深海守護人！');
        }
      }, (localStorage.getItem('story-chess-mode') || 'live') === 'eco' ? 110 : 60);
      if (session) session.timers.push(timer);
    }, { signal: ui.signal });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel'])
      btn.addEventListener(ev, stop, { signal: ui.signal });
    row.appendChild(btn); ui.body.appendChild(row);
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
