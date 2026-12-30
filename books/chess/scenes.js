// 深海棋盤 canvas scenes: sea, chessboard, turtle, lighthouse, stars.
// Pure drawing, no external images. draw(ctx, w, h, pageIndex, tSeconds)
(() => {
'use strict';
const TAU = Math.PI * 2;
const rand = i => { const r = Math.sin(107.39 * i + 17.53) * 13758.545; return r - Math.floor(r); };

function sky(c, w, h, night) {
  const g = c.createLinearGradient(0, 0, 0, h);
  if (night) { g.addColorStop(0, '#0b1d3a'); g.addColorStop(.6, '#14335e'); g.addColorStop(1, '#1d4e6e'); }
  else { g.addColorStop(0, '#bfe6f5'); g.addColorStop(.6, '#e8f6ec'); g.addColorStop(1, '#fdf3d8'); }
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}
function stars(c, w, h, t) {
  for (let i = 0; i < 90; i++) {
    const x = rand(i) * w, y = rand(i + 200) * h * .55;
    const tw = .5 + .5 * Math.sin(t * 2 + i);
    c.globalAlpha = .35 + .65 * tw;
    c.fillStyle = '#fff8d6';
    c.beginPath(); c.arc(x, y, 1 + rand(i + 400) * 1.8, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
function moon(c, w, h) {
  const x = w * .82, y = h * .16, r = Math.min(w, h) * .07;
  const g = c.createRadialGradient(x, y, r * .2, x, y, r * 3);
  g.addColorStop(0, 'rgba(255,246,200,.9)'); g.addColorStop(1, 'rgba(255,246,200,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill();
  c.fillStyle = '#fdf6d8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.fillStyle = 'rgba(220,205,160,.7)';
  c.beginPath(); c.arc(x - r * .3, y + r * .2, r * .18, 0, TAU); c.fill();
  c.beginPath(); c.arc(x + r * .35, y - r * .3, r * .13, 0, TAU); c.fill();
}
function sea(c, w, h, t, rough) {
  const top = h * .62;
  const g = c.createLinearGradient(0, top, 0, h);
  g.addColorStop(0, '#1e6f8e'); g.addColorStop(1, '#0a3a56');
  c.fillStyle = g; c.fillRect(0, top, w, h - top);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = top + 14 + row * (h - top) / 5;
    const amp = (rough ? 7 : 3.5) + row;
    c.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const yy = y + Math.sin(x / 46 + t * (1.4 + row * .25) + row * 2) * amp;
      x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.globalAlpha = .75 - row * .1; c.stroke();
  }
  c.globalAlpha = 1;
}
function lighthouse(c, w, h, lit, t) {
  const x = w * .78, base = h * .66, tw = Math.min(w, h) * .09, th = h * .44;
  // rock
  c.fillStyle = '#3c4a55';
  c.beginPath(); c.moveTo(x - tw * 1.6, base); c.lineTo(x - tw * .7, base - th * .12);
  c.lineTo(x + tw * .8, base - th * .1); c.lineTo(x + tw * 1.7, base); c.closePath(); c.fill();
  // tower stripes
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#f4f1e6' : '#d84f3d';
    const y0 = base - th * .1 - th * .78 * (i + 1) / 5, y1 = base - th * .1 - th * .78 * i / 5;
    const w0 = tw * (1 - i * .07), w1 = tw * (1 - (i + 1) * .07);
    c.beginPath(); c.moveTo(x - w1, y0); c.lineTo(x + w1, y0); c.lineTo(x + w0, y1); c.lineTo(x - w0, y1); c.closePath(); c.fill();
  }
  const lampY = base - th * .94;
  c.fillStyle = '#26313b'; c.fillRect(x - tw * .62, lampY - th * .05, tw * 1.24, th * .07);
  c.beginPath(); c.moveTo(x - tw * .75, lampY - th * .05); c.lineTo(x, lampY - th * .15); c.lineTo(x + tw * .75, lampY - th * .05); c.closePath(); c.fill();
  if (lit) {
    const ang = Math.sin(t * .55) * .5;
    for (const dir of [-1, 1]) {
      const g = c.createLinearGradient(x, lampY, x + dir * w * .62, lampY + Math.sin(ang) * h * .2);
      g.addColorStop(0, 'rgba(255,224,130,.85)'); g.addColorStop(1, 'rgba(255,224,130,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x, lampY);
      c.lineTo(x + dir * w * .62, lampY - h * .1 + Math.sin(ang) * h * .2);
      c.lineTo(x + dir * w * .62, lampY + h * .14 + Math.sin(ang) * h * .2);
      c.closePath(); c.fill();
    }
    c.fillStyle = '#ffe98a'; c.beginPath(); c.arc(x, lampY - th * .015, tw * .34, 0, TAU); c.fill();
  } else {
    c.fillStyle = '#54626e'; c.beginPath(); c.arc(x, lampY - th * .015, tw * .3, 0, TAU); c.fill();
  }
}
function board(c, w, h, t, glow) {
  const s = Math.min(w, h) * .42, x = w * .34 - s / 2, y = h * .6 - s * .28 + Math.sin(t * 1.3) * 5;
  c.save(); c.translate(x + s / 2, y + s * .28); c.transform(1, 0, -.18, .52, 0, 0); c.translate(-s / 2, -s / 2);
  c.fillStyle = '#8a6b4a'; c.fillRect(-8, -8, s + 16, s + 16);
  const cell = s / 8;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    c.fillStyle = (i + j) % 2 ? '#4a4238' : '#efe6d0';
    c.fillRect(i * cell, j * cell, cell, cell);
  }
  const pieces = [[1,2,0],[3,1,1],[5,3,0],[2,5,1],[6,5,0],[4,4,1],[0,6,0],[7,2,1],[3,6,0],[5,6,1]];
  for (const [i, j, dark] of pieces) {
    c.fillStyle = dark ? '#22262b' : '#f7f3e8';
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(i * cell + cell / 2, j * cell + cell / 2, cell * .34, 0, TAU); c.fill(); c.stroke();
  }
  if (glow) {
    const g = c.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s * .55);
    g.addColorStop(0, 'rgba(255,230,140,.95)'); g.addColorStop(1, 'rgba(255,230,140,0)');
    c.fillStyle = g; c.fillRect(-s * .2, -s * .2, s * 1.4, s * 1.4);
  }
  c.restore();
}
function turtle(c, w, h, t) {
  const x = w * .3 + Math.sin(t * .6) * 8, y = h * .66 + Math.sin(t * 1.2) * 5, s = Math.min(w, h);
  c.fillStyle = '#3f7d5a';
  c.beginPath(); c.ellipse(x, y, s * .17, s * .1, 0, Math.PI, TAU); c.fill();
  c.fillStyle = '#2f6247';
  c.beginPath(); c.ellipse(x, y - s * .02, s * .12, s * .07, 0, Math.PI, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * s * .05, y - s * .095); c.lineTo(x + i * s * .065, y); c.stroke(); }
  // seaweed on shell
  c.strokeStyle = '#57a86b'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = x - s * .1 + i * s * .05;
    c.beginPath(); c.moveTo(bx, y - s * .07);
    c.quadraticCurveTo(bx + Math.sin(t * 2 + i) * 8, y - s * .13, bx + Math.sin(t * 2 + i + 1) * 12, y - s * .16);
    c.stroke();
  }
  // head
  c.fillStyle = '#4c8a66';
  c.beginPath(); c.arc(x + s * .2, y - s * .045, s * .05, 0, TAU); c.fill();
  c.fillStyle = '#16232b';
  c.beginPath(); c.arc(x + s * .215, y - s * .06, s * .009, 0, TAU); c.fill();
  c.strokeStyle = '#2f6247'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(x + s * .225, y - s * .035, s * .018, .2, 1.6); c.stroke();
  // flipper
  c.fillStyle = '#3f7d5a';
  c.save(); c.translate(x + s * .1, y + s * .015); c.rotate(Math.sin(t * 2.2) * .35);
  c.beginPath(); c.ellipse(s * .05, 0, s * .06, s * .022, .5, 0, TAU); c.fill(); c.restore();
}
function girl(c, w, h, t) {
  const x = w * .14, y = h * .62, s = Math.min(w, h);
  c.fillStyle = '#5b4636'; c.fillRect(x - s * .16, y, s * .34, 8); // dock edge
  // legs / body / head, simple picture-book shapes
  c.fillStyle = '#2e6f9e'; c.fillRect(x - s * .028, y - s * .13, s * .022, s * .13);
  c.fillRect(x + s * .012, y - s * .13, s * .022, s * .13);
  c.fillStyle = '#ffb84d';
  c.beginPath(); c.moveTo(x - s * .05, y - s * .13); c.lineTo(x + s * .05, y - s * .13);
  c.lineTo(x + s * .035, y - s * .27); c.lineTo(x - s * .035, y - s * .27); c.closePath(); c.fill();
  c.strokeStyle = '#f2c49b'; c.lineWidth = s * .02; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + s * .04, y - s * .24); c.lineTo(x + s * .1, y - s * .17 + Math.sin(t * 2) * 3); c.stroke();
  c.fillStyle = '#f7cf9f'; c.beginPath(); c.arc(x, y - s * .32, s * .052, 0, TAU); c.fill();
  c.fillStyle = '#3a2a20';
  c.beginPath(); c.arc(x, y - s * .335, s * .054, Math.PI * .95, Math.PI * 2.05); c.fill();
  c.strokeStyle = '#3a2a20'; c.lineWidth = s * .026;
  c.beginPath(); c.moveTo(x - s * .02, y - s * .38);
  c.quadraticCurveTo(x - s * .09, y - s * .34, x - s * .085, y - s * .22 + Math.sin(t * 2.4) * 4); c.stroke();
  // goggles on head
  c.strokeStyle = '#19b5c9'; c.lineWidth = s * .014;
  c.beginPath(); c.arc(x - s * .026, y - s * .372, s * .02, 0, TAU); c.stroke();
  c.beginPath(); c.arc(x + s * .026, y - s * .372, s * .02, 0, TAU); c.stroke();
  c.fillStyle = '#16232b';
  c.beginPath(); c.arc(x + s * .02, y - s * .32, s * .007, 0, TAU); c.fill();
}
function boat(c, w, h, t) {
  const x = w * .55 + Math.sin(t * .8) * 10, y = h * .7 + Math.sin(t * 1.7) * 4, s = Math.min(w, h);
  c.fillStyle = '#a34a3a';
  c.beginPath(); c.moveTo(x - s * .11, y); c.lineTo(x + s * .11, y); c.lineTo(x + s * .07, y + s * .05); c.lineTo(x - s * .07, y + s * .05); c.closePath(); c.fill();
  c.fillStyle = '#f4f1e6'; c.fillRect(x - s * .045, y - s * .07, s * .09, s * .07);
  c.fillStyle = '#ffe98a'; c.beginPath(); c.arc(x, y - s * .095, s * .016, 0, TAU); c.fill();
}

function draw(c, w, h, page, t) {
  const night = page >= 5;
  const lit = page >= 24;
  const rough = page >= 20 && page <= 24;
  sky(c, w, h, night);
  if (night) { stars(c, w, h, t); moon(c, w, h); }
  else { c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(w * .85, h * .15, Math.min(w, h) * .06, 0, TAU); c.fill(); }
  lighthouse(c, w, h, lit, t);
  sea(c, w, h, t, rough);
  if (page >= 20 && page <= 24) boat(c, w, h, t);
  if (page >= 6) turtle(c, w, h, t);
  board(c, w, h, t, page === 3 || page === 23 || page === 24);
  girl(c, w, h, t);
}
window.CHESS_SCENES = { draw };
})();
