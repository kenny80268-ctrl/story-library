// 深海棋盤 overlay effects drawn over the illustration plate:
// twinkling sparkles, sea shimmer at the bottom, lighthouse sweep once lit.
(() => {
'use strict';
const TAU = Math.PI * 2;
const rand = i => { const r = Math.sin(107.39 * i + 17.53) * 13758.545; return r - Math.floor(r); };
function draw(c, w, h, page, t) {
  c.clearRect(0, 0, w, h);
  // sparkles
  for (let i = 0; i < 42; i++) {
    const x = rand(i) * w, y = rand(i + 200) * h * .8;
    const tw = .5 + .5 * Math.sin(t * 2.2 + i * 1.7);
    c.globalAlpha = .12 + .5 * tw;
    c.fillStyle = '#fff3b0';
    const r = 1 + rand(i + 400) * 2.2;
    c.beginPath();
    c.moveTo(x, y - r * 2.4); c.quadraticCurveTo(x, y, x + r * 2.4, y);
    c.quadraticCurveTo(x, y, x, y + r * 2.4); c.quadraticCurveTo(x, y, x - r * 2.4, y);
    c.quadraticCurveTo(x, y, x, y - r * 2.4); c.fill();
  }
  c.globalAlpha = 1;
  // sea shimmer
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let row = 0; row < 4; row++) {
    const y = h * (.86 + row * .035);
    c.globalAlpha = .35 - row * .06;
    c.beginPath();
    for (let x = 0; x <= w; x += 10) {
      const yy = y + Math.sin(x / 42 + t * (1.6 + row * .3) + row * 2) * 3;
      x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
  // lighthouse sweep from page 25 (燈亮了) onward
  if (page >= 24) {
    const cx = w * .86, cy = h * .1;
    const ang = Math.sin(t * .45) * .5 + 2.55;
    const g = c.createRadialGradient(cx, cy, 2, cx, cy, w * .95);
    g.addColorStop(0, 'rgba(255,236,160,.55)');
    g.addColorStop(1, 'rgba(255,236,160,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(cx, cy);
    c.arc(cx, cy, w * .95, ang - .16, ang + .16); c.closePath(); c.fill();
  }
}
window.CHESS_SCENES = { draw };
})();
