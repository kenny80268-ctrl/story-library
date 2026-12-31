// 深海棋盤八大互動關卡 — independent layer, no external assets.
// Opening a level pauses narration and saves its position; closing,
// skipping or finishing resumes from the same spot if it was playing.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const KEY = 'chess-achievements-v1';
const LEVELS = [
  { id:'tidepool', page:5, icon:'🦀', name:'潮間帶探索', badge:'潮間帶探索家' },
  { id:'board', page:14, icon:'🪨', name:'打開神秘棋盤', badge:'神秘棋盤發現者' },
  { id:'first-stone', page:28, icon:'⚫', name:'第一顆神秘棋子', badge:'第一手棋手' },
  { id:'vortex', page:35, icon:'🌀', name:'潮汐漩渦挑戰', badge:'漩渦觀察者' },
  { id:'moon', page:44, icon:'🌙', name:'月亮與潮汐實驗室', badge:'潮汐小科學家' },
  { id:'wait', page:54, icon:'⏳', name:'第二局，學會等待', badge:'等待的高手' },
  { id:'tengen', page:68, icon:'✨', name:'最後一手，天元', badge:'天元勇者' },
  { id:'lighthouse', page:70, icon:'🗼', name:'親手點亮燈塔', badge:'深海守護人' },
];
const byPage = Object.fromEntries(LEVELS.map(l => [l.page, l]));
let got = {};
try { got = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
const saveGot = () => localStorage.setItem(KEY, JSON.stringify(got));
const audio = () => $('aiAudio');
let ac = null;
function beep(freq = 660, dur = .14) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = freq; o.type = 'sine';
    g.gain.setValueAtTime(.12, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch {}
}
const currentPage = () => window.storyIndex?.current() ?? (parseInt($('pageNum')?.value, 10) || 0);

function injectEntry() {
  document.querySelectorAll('.ci-entry').forEach(e => e.remove());
  const page = currentPage();
  const host = $('paragraphs');
  if (!host) return;
  const wrap = document.createElement('div');
  wrap.className = 'ci-entry';
  const level = byPage[page];
  if (level) {
    const b = document.createElement('button');
    b.textContent = `${level.icon} 互動關卡：${level.name}${got[level.id] ? ' ✓' : ''}`;
    b.addEventListener('click', () => openLevel(level));
    wrap.appendChild(b);
  }
  if (!page || level) {
    const c = document.createElement('button');
    c.className = 'ci-coll';
    c.textContent = `🏅 深海探索收藏冊 ${LEVELS.filter(l => got[l.id]).length}/8`;
    c.addEventListener('click', openCollection);
    wrap.appendChild(c);
  }
  if (wrap.children.length) host.after(wrap);
}

let session = null;
function openShell(title, eyebrow) {
  closeShell(false);
  const a = audio();
  const wasPlaying = !!(a && !a.paused && !a.ended);
  const at = a ? a.currentTime : 0;
  if (a) a.pause();
  try { speechSynthesis.cancel(); } catch {}
  const mode = localStorage.getItem('story-chess-mode') || 'live';
  const overlay = document.createElement('div');
  overlay.className = 'ci-overlay';
  overlay.innerHTML = `<div class="ci-card${mode === 'still' ? ' ci-still' : ''}" role="dialog" aria-modal="true" aria-label="${title}">
    <div class="ci-eyebrow">${eyebrow}</div><h2>${title}</h2>
    <div class="ci-body"></div><p class="ci-hint" role="status"></p>
    <div class="ci-actions"></div></div>`;
  document.body.appendChild(overlay);
  session = { overlay, wasPlaying, at, ctrl: new AbortController(), raf: 0, timers: [] };
  const body = overlay.querySelector('.ci-body');
  const hint = overlay.querySelector('.ci-hint');
  const actions = overlay.querySelector('.ci-actions');
  const skip = document.createElement('button');
  skip.textContent = '先略過，繼續看故事';
  skip.addEventListener('click', () => closeShell(true));
  actions.appendChild(skip);
  return { body, hint, actions, signal: session.ctrl.signal,
    say: t => { hint.textContent = t; },
    done(level, msg) {
      got[level.id] = Date.now(); saveGot(); beep(880, .25);
      hint.textContent = msg + `　🏅 得到成就「${level.badge}」！`;
      actions.replaceChildren();
      const back = document.createElement('button');
      back.className = 'primary'; back.textContent = '完成，回到故事';
      back.addEventListener('click', () => closeShell(true));
      const again = document.createElement('button');
      again.textContent = '再挑戰一次';
      again.addEventListener('click', () => openLevel(level));
      actions.append(back, again);
      injectEntry();
    } };
}
function closeShell(resume) {
  if (!session) return;
  const { overlay, wasPlaying, at, ctrl, raf, timers } = session;
  session = null;
  ctrl.abort(); cancelAnimationFrame(raf); timers.forEach(clearInterval);
  overlay.remove();
  if (resume && wasPlaying) {
    const a = audio();
    if (a) { try { a.currentTime = at; } catch {} a.play().catch(() => {}); }
  }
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
    ui.say('退潮了！點一點潮池，找出小螃蟹、寄居蟹和貝殼。慢慢找，不會扣分。');
    const stage = el('div', 'ci-stage'); ui.body.appendChild(stage);
    const items = [
      ['🦀', '小螃蟹', '螃蟹橫著走，退潮時躲在潮池邊，漲潮再出來找食物。', '12%', '18%'],
      ['🐚', '寄居蟹', '寄居蟹背著別人的殼當家，長大了就要換大一點的殼。', '62%', '52%'],
      ['🦪', '貝殼', '貝殼是貝類的硬外殼，可以保護柔軟的身體。', '38%', '68%'],
    ];
    let found = 0;
    for (const [icon, name, fact, left, top] of items) {
      const b = el('button', 'ci-creature', icon);
      b.style.left = left; b.style.top = top; b.setAttribute('aria-label', '潮池生物');
      b.addEventListener('click', () => {
        if (b.classList.contains('found')) return;
        b.classList.add('found'); found++; beep(520 + found * 120);
        ui.say(`找到${name}！${fact}（${found}/3）`);
        if (found === 3) ui.done(level, '三種生物都找到了，你觀察得真仔細！');
      }, { signal: ui.signal });
      stage.appendChild(b);
    }
  },
  board(level, ui) {
    ui.say('石棋盤背面好像刻著字。按住石板，往右拖開它。');
    const stage = el('div', 'ci-stage night'); ui.body.appendChild(stage);
    const reveal = el('div', 'ci-reveal', '「贏我一局，燈塔就亮」');
    const slab = el('div', 'ci-slab', '🪨 神秘石棋盤 ←→ 拖我');
    stage.append(reveal, slab);
    let startX = null, done = false;
    slab.addEventListener('pointerdown', e => { startX = e.clientX; slab.setPointerCapture(e.pointerId); }, { signal: ui.signal });
    slab.addEventListener('pointermove', e => {
      if (startX === null || done) return;
      const dx = Math.max(0, e.clientX - startX);
      slab.style.transform = `translateX(${dx}px)`;
      if (dx > 130) {
        done = true; slab.style.transform = 'translateX(78%)'; slab.style.opacity = '.25';
        ui.done(level, '石板打開了！原來棋盤背面刻著挑戰的約定。');
      }
    }, { signal: ui.signal });
    slab.addEventListener('pointerup', () => {
      if (!done) { slab.style.transform = ''; ui.say('再用力一點，往右拖超過一半試試。'); }
      startX = null;
    }, { signal: ui.signal });
  },
  'first-stone'(level, ui) {
    ui.say('阿龜說：先看清楚再下。把第一顆黑棋下在棋盤右下角附近、離邊兩格的安全位置（交叉點上）。');
    const b = board(ui.body, [[2, 2, 'white'], [6, 2, 'white']]);
    boardPoints(b, (x, y) => {
      if (x === 6 && y === 6) {
        board(ui.body, []); ui.body.firstChild.remove();
        board(ui.body, [[2, 2, 'white'], [6, 2, 'white'], [6, 6, 'black', true]]);
        ui.done(level, '落子成功！圍棋的棋子要下在格線的交叉點上，角落附近比較容易圍出地盤。');
      } else {
        beep(300);
        ui.say(x < 6 ? '再往右一點，靠近右下角。' : y < 6 ? '再往下一點。' : '太靠邊了，往左上退一格，離邊兩格最安全。');
      }
    }, ui.signal);
  },
  vortex(level, ui) {
    ui.say('白棋排成漩渦！觀察水流：哪個位置最安全，不會被捲進中心？');
    const stage = el('div', 'ci-stage night'); ui.body.appendChild(stage);
    stage.appendChild(el('div', 'ci-vortex'));
    const spots = [
      ['A', '42%', '34%', false, 'A 太靠近漩渦中心，越掙扎沉得越快。'],
      ['B', '76%', '70%', true, ''],
      ['C', '8%', '70%', false, 'C 在逆流的地方，會一直跟浪打架，很費力氣。'],
    ];
    for (const [label, left, top, ok, why] of spots) {
      const b = el('button', 'ci-marker', label);
      b.style.left = left; b.style.top = top;
      b.addEventListener('click', () => {
        if (ok) ui.done(level, '選對了！順著漩渦邊緣退開，就不會被捲走——這就是潮汐陣的道理。');
        else { beep(300); ui.say(why + ' 再觀察一次水流方向。'); }
      }, { signal: ui.signal });
      stage.appendChild(b);
    }
  },
  moon(level, ui) {
    ui.say('拖動滑桿移動月亮，看看海水怎麼被月亮的引力拉高、退低。把漲潮和退潮都做出來。');
    const wrap = el('div', 'ci-moonwrap'); ui.body.appendChild(wrap);
    const moon = el('div', 'ci-moon', '🌙');
    const sea = el('div', 'ci-sea'); const water = el('div', 'ci-water'); sea.appendChild(water);
    const range = document.createElement('input');
    range.type = 'range'; range.min = 0; range.max = 100; range.value = 50;
    range.setAttribute('aria-label', '移動月亮');
    wrap.append(moon, sea, range);
    let high = false, low = false;
    const update = () => {
      const v = +range.value;
      moon.style.transform = `translateX(${(v - 50) * 2.4}px)`;
      const h = 25 + Math.abs(v - 50) * 1.3;
      water.style.height = h + '%';
      if (h > 82) high = true;
      if (h < 34) low = true;
      ui.say(h > 82 ? '漲潮！月亮引力把海水拉高，沙灘被淹起來了。'
        : h < 34 ? '退潮！海水退回去，沙灘露出來，小螃蟹可以出來了。'
        : '月亮慢慢移動，海水跟著升高或降低。基隆一天大約漲退兩次。');
      if (high && low) ui.done(level, '實驗成功！月亮的引力拉著海水，這是真的科學；棋盤會浮起來，才是故事裡的奇幻。');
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
      pos += dir * 1.1;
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
        stopped = true;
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
          s.style.left = '50%'; s.style.top = '50%'; b.appendChild(s);
          ui.done(level, '喀！黑棋落在天元，像把一盞燈放到最黑的地方。阿龜愣住了……');
        } else { beep(300); ui.say(`${label} 不在正中央。天元在棋盤最中間、四面都是空的點。`); }
      }, { signal: ui.signal });
      b.appendChild(m);
    }
    ui.body.appendChild(row);
  },
  lighthouse(level, ui) {
    ui.say('機關開了！按住按鈕，讓燈塔的燈慢慢亮起來，照出漁船回家的路。');
    const stage = el('div', 'ci-stage night'); ui.body.appendChild(stage);
    const tower = el('div', 'ci-lighthouse', '🗼');
    const beam = el('div', 'ci-beam'); tower.appendChild(beam); stage.appendChild(tower);
    const row = el('div', 'ci-choice-row');
    const btn = el('button', 'ci-choice', '✨ 按住點亮燈塔');
    let timer = null, power = 0;
    const stop = () => { if (timer) clearInterval(timer); timer = null; };
    btn.addEventListener('pointerdown', () => {
      stop();
      timer = setInterval(() => {
        power = Math.min(100, power + 4);
        beam.style.borderLeftWidth = (power * 2.6) + 'px';
        ui.say(power < 100 ? `燈光亮度 ${power}%……繼續按住！` : '');
        if (power >= 100) {
          stop();
          ui.done(level, '燈塔亮了！金色光柱掃過海面，漁船找到回家的路了。你就是新的深海守護人！');
        }
      }, 60);
      if (session) session.timers.push(timer);
    }, { signal: ui.signal });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel'])
      btn.addEventListener(ev, stop, { signal: ui.signal });
    row.appendChild(btn); ui.body.appendChild(row);
  },
};

function openLevel(level) {
  const ui = openShell(`${level.icon} ${level.name}`,
    `互動關卡 ${LEVELS.indexOf(level) + 1} / 8　·　第 ${level.page} 頁`);
  GAMES[level.id](level, ui);
}
function openCollection() {
  const ui = openShell('🏅 深海探索收藏冊', '成就收藏');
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
if (target) new MutationObserver(() => {
  if (!document.querySelector('.ci-entry')) injectEntry();
}).observe(target, { childList: true });
injectEntry();
window.CHESS_INTERACT = { levels: LEVELS, openLevel, openCollection };
})();
