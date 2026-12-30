// 深海棋盤 overlay animation over the illustration plate.
// Strong, clearly visible effects synced to narration line changes.
// draw(ctx, w, h, pageIndex0, tSeconds, state)
// state: {line, speaking, burstAt, burstSeed} — burstAt is t of last page/line change.
(() => {
'use strict';
const TAU = Math.PI * 2;
const rand = i => { const r = Math.sin(107.39 * i + 17.53) * 13758.545; return r - Math.floor(r); };
const clamp01 = x => Math.max(0, Math.min(1, x));

function glow(c, x, y, r, color, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,240,180,0)');
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.restore();
}

function sparkle(c, x, y, r, alpha, color) {
  c.save();
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = alpha;
  c.fillStyle = color || '#fff3b0';
  c.beginPath();
  c.moveTo(x, y - r * 2.6);
  c.quadraticCurveTo(x, y, x + r * 2.6, y);
  c.quadraticCurveTo(x, y, x, y + r * 2.6);
  c.quadraticCurveTo(x, y, x - r * 2.6, y);
  c.quadraticCurveTo(x, y, x, y - r * 2.6);
  c.fill();
  c.restore();
}

function draw(c, w, h, page, t, state) {
  state = state || {};
  c.clearRect(0, 0, w, h);
  const s = Math.min(w, h);
  const night = page >= 5;              // page 6 起夜晚
  const lit = page >= 24;               // page 25 燈亮了
  const storm = page === 0 || (page >= 20 && page <= 21); // 颱風後 / 風大迷路船
  const sunrise = page >= 28;           // 最後兩頁

  // --- ambient breathing glow (whole plate feels alive) ---
  const breathe = .5 + .5 * Math.sin(t * 1.1);
  glow(c, w * .5, h * .42, s * .75, night ? 'rgba(120,180,255,.55)' : 'rgba(255,220,140,.6)', .16 + .1 * breathe);
  if (sunrise) glow(c, w * .5, h * .95, s * .9, 'rgba(255,170,90,.8)', .3 + .12 * breathe);

  // --- big twinkling stars (night) / sun sparkles (day) ---
  const starCount = night ? 70 : 26;
  for (let i = 0; i < starCount; i++) {
    const x = rand(i * 3 + page) * w;
    const y = rand(i * 3 + 200 + page) * h * .62;
    const tw = .5 + .5 * Math.sin(t * (2 + rand(i) * 2) + i * 1.7);
    const r = (1.6 + rand(i + 400) * 3.4) * (0.7 + 0.6 * tw);
    sparkle(c, x, y, r, .35 + .65 * tw, night ? '#fff6c8' : '#ffe9a8');
    if (tw > .92) glow(c, x, y, r * 7, 'rgba(255,240,180,.9)', .5);
  }

  // --- shooting stars (night, every ~4s, staggered) ---
  if (night && !storm) {
    for (let k = 0; k < 2; k++) {
      const cycle = 4.5 + k * 2.3;
      const ph = ((t + k * 2.7) % cycle) / cycle;
      if (ph < .16) {
        const p = ph / .16;
        const x0 = w * (.15 + rand(k + page * 7) * .6), y0 = h * (.05 + rand(k + 50) * .18);
        const x = x0 + p * w * .38, y = y0 + p * h * .2;
        const grad = c.createLinearGradient(x, y, x - w * .16, y - h * .085);
        grad.addColorStop(0, 'rgba(255,250,220,.95)');
        grad.addColorStop(1, 'rgba(255,250,220,0)');
        c.save();
        c.globalCompositeOperation = 'screen';
        c.globalAlpha = Math.sin(p * Math.PI);
        c.strokeStyle = grad; c.lineWidth = 3.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - w * .16, y - h * .085); c.stroke();
        c.restore();
        sparkle(c, x, y, 5, Math.sin(p * Math.PI), '#fffbe8');
      }
    }
  }

  // --- drifting fireflies / sea-light dots ---
  for (let i = 0; i < 34; i++) {
    const speed = .014 + rand(i + 700) * .02;
    const x = ((rand(i + 710) + t * speed) % 1.15 - .07) * w;
    const y = h * (.3 + rand(i + 720) * .62) + Math.sin(t * (1 + rand(i) * 1.5) + i * 2.1) * s * .035;
    const tw = .5 + .5 * Math.sin(t * 3 + i * 2.4);
    const r = 2 + rand(i + 730) * 3.2;
    glow(c, x, y, r * 4.5, night ? 'rgba(160,255,190,.85)' : 'rgba(255,230,150,.85)', .25 + .55 * tw);
    c.save();
    c.globalAlpha = .5 + .5 * tw;
    c.fillStyle = night ? '#c9ffd9' : '#fff2bb';
    c.beginPath(); c.arc(x, y, r * .55, 0, TAU); c.fill();
    c.restore();
  }

  // --- rising bubbles from the sea ---
  for (let i = 0; i < 22; i++) {
    const cycle = 3.5 + rand(i + 800) * 3;
    const ph = ((t * (0.7 + rand(i + 810) * .6) + rand(i + 820) * cycle) % cycle) / cycle;
    const x = rand(i + 830 + page) * w + Math.sin(t * 2.4 + i * 3) * 7;
    const y = h * (1.02 - ph * .42);
    const r = 2.5 + rand(i + 840) * 5.5;
    c.save();
    c.globalAlpha = .55 * Math.sin(ph * Math.PI);
    c.strokeStyle = 'rgba(210,245,255,.95)'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .22, 0, TAU); c.fill();
    c.restore();
  }

  // --- strong sea waves + foam at bottom ---
  const rows = storm ? 6 : 5;
  for (let row = 0; row < rows; row++) {
    const baseY = h * (.8 + row * .042);
    const amp = (storm ? 9 : 5) + row * 1.6;
    c.save();
    c.globalCompositeOperation = 'screen';
    c.strokeStyle = row % 2 ? 'rgba(150,225,255,.8)' : 'rgba(255,255,255,.9)';
    c.lineWidth = 3.2 - row * .3;
    c.lineCap = 'round';
    c.globalAlpha = .75 - row * .09;
    c.beginPath();
    for (let x = 0; x <= w; x += 7) {
      const yy = baseY + Math.sin(x / 38 + t * (2 + row * .45) + row * 2.2) * amp
               + Math.sin(x / 15 - t * 3.1 + row) * amp * .35;
      x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.stroke();
    c.restore();
    // foam dots riding the crest
    for (let i = 0; i < 14; i++) {
      const fx = ((rand(i * 5 + row * 31) + t * .03 * (1 + row * .2)) % 1) * w;
      const fy = baseY + Math.sin(fx / 38 + t * (2 + row * .45) + row * 2.2) * amp;
      c.save();
      c.globalAlpha = .5 + .4 * Math.sin(t * 4 + i);
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(fx, fy - 2, 2.4 + rand(i + row) * 2.6, 0, TAU); c.fill();
      c.restore();
    }
  }

  // --- rain streaks on storm pages ---
  if (storm) {
    c.save();
    c.strokeStyle = 'rgba(190,225,255,.75)';
    c.lineWidth = 2; c.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const speed = .55 + rand(i + 900) * .5;
      const x = ((rand(i + 910) + t * .12) % 1.1 - .05) * w;
      const y = ((rand(i + 920) + t * speed) % 1.1 - .05) * h;
      const len = 14 + rand(i + 930) * 16;
      c.globalAlpha = .35 + rand(i + 940) * .45;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - len * .28, y + len); c.stroke();
    }
    c.restore();
  }

  // --- vortex swirl (page 12 海裡的漩渦 / 潮汐陣) ---
  if (page === 11 || page === 12) {
    const cx = w * .5, cy = h * .58;
    for (let arm = 0; arm < 3; arm++) {
      c.save();
      c.globalCompositeOperation = 'screen';
      c.strokeStyle = 'rgba(140,230,255,.85)';
      c.lineWidth = 4; c.lineCap = 'round';
      c.globalAlpha = .8;
      c.beginPath();
      for (let p = 0; p <= 1; p += .04) {
        const ang = arm * TAU / 3 + p * 4.6 - t * 2.2;
        const r = p * s * .34;
        const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * .55;
        p === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
      c.restore();
    }
    glow(c, cx, cy, s * .3, 'rgba(120,220,255,.8)', .35 + .2 * breathe);
  }

  // --- chess-piece glow rings pulsing at board area (game pages) ---
  if (page >= 9 && page <= 24) {
    const cx = w * .5, cy = h * .6;
    for (let k = 0; k < 3; k++) {
      const ph = ((t * .55 + k / 3) % 1);
      c.save();
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = .65 * (1 - ph);
      c.strokeStyle = '#ffe28a';
      c.lineWidth = 3.5;
      c.beginPath();
      c.ellipse(cx, cy, s * (.1 + ph * .3), s * (.055 + ph * .165), 0, 0, TAU);
      c.stroke();
      c.restore();
    }
    glow(c, cx, cy, s * .34, 'rgba(255,225,140,.85)', .3 + .22 * breathe);
  }

  // --- lighthouse beam (strong sweep once lit) ---
  if (lit) {
    const cx = w * .86, cy = h * .1;
    const ang = Math.sin(t * .5) * .55 + 2.55;
    for (const [spread, alpha] of [[.3, .28], [.17, .5]]) {
      const g = c.createRadialGradient(cx, cy, 2, cx, cy, w * 1.05);
      g.addColorStop(0, 'rgba(255,238,165,.95)');
      g.addColorStop(.55, 'rgba(255,228,140,.45)');
      g.addColorStop(1, 'rgba(255,228,140,0)');
      c.save();
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = alpha;
      c.fillStyle = g;
      c.beginPath(); c.moveTo(cx, cy);
      c.arc(cx, cy, w * 1.05, ang - spread, ang + spread);
      c.closePath(); c.fill();
      c.restore();
    }
    glow(c, cx, cy, s * .22, 'rgba(255,240,170,1)', .85);
    sparkle(c, cx, cy, 9 + 3 * breathe, .95, '#fff8d0');
  }

  // --- burst on page / sentence change: expanding rings + spark shower ---
  if (state.burstAt != null) {
    const age = t - state.burstAt;
    if (age >= 0 && age < 1.15) {
      const seed = state.burstSeed || 0;
      const bx = w * (.3 + rand(seed) * .4);
      const by = h * (.32 + rand(seed + 9) * .3);
      for (let k = 0; k < 3; k++) {
        const ph = clamp01((age - k * .13) / .8);
        if (ph <= 0) continue;
        c.save();
        c.globalCompositeOperation = 'screen';
        c.globalAlpha = .85 * (1 - ph);
        c.strokeStyle = k % 2 ? '#9fe8ff' : '#ffe28a';
        c.lineWidth = 5 - k;
        c.beginPath(); c.arc(bx, by, 12 + ph * s * .42, 0, TAU); c.stroke();
        c.restore();
      }
      glow(c, bx, by, s * .3, 'rgba(255,240,180,.95)', .7 * (1 - age / 1.15));
      for (let i = 0; i < 26; i++) {
        const a = rand(i + seed * 3) * TAU;
        const dist = (0.25 + rand(i + 60 + seed) * .75) * age * s * .55;
        const x = bx + Math.cos(a) * dist;
        const y = by + Math.sin(a) * dist * .8 + age * age * 46;
        sparkle(c, x, y, 3.5 * (1 - age / 1.15) + 1, .95 * (1 - age / 1.15), i % 3 ? '#fff3b0' : '#aee9ff');
      }
    }
  }

  // --- speaking pulse: soft halo breathing stronger while narrating ---
  if (state.speaking) {
    const p = .5 + .5 * Math.sin(t * 5.2);
    glow(c, w * .5, h * .5, s * (.62 + p * .1), 'rgba(255,235,170,.7)', .14 + .12 * p);
  }
}
window.CHESS_SCENES = { draw };
})();
