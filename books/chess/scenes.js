// 深海棋盤 overlay animation: objects from the text, doing the action in
// the line being read. No decorative sparkle. The reader only calls draw()
// while narration is playing (plus one short page-turn intro), so when the
// voice stops, the picture freezes.
// draw(ctx, w, h, pageIndex0, tSeconds, state)
// state: {line, lineProgress (0..1 within the line), speaking, burstAt}
(() => {
'use strict';
const TAU = Math.PI * 2;
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, x) => a + (b - a) * x;

// One action per line: ACTIONS[page][line]. Names describe object + verb.
const ACTIONS = [
  ['debrisDrift', 'boardDriftIn', 'boardBob'],          // 1 颱風走後的早晨
  ['boardRise', 'boardGrid', 'boardBob'],                // 2 石頭做的棋盤
  ['barnacles', 'netLift', 'boardBob'],                  // 3 黏著藤壺
  ['boardFlip', 'carveGlow', 'lighthouseDark'],          // 4 背面的小字
  ['lighthouseDark', 'boatRock', 'lighthouseHope'],      // 5 熄了三年的燈
  ['boardCarry', 'moonRise', 'wavesCalm'],               // 6 月亮升起來
  ['turtleRise', 'turtleEyes', 'turtleTalk'],            // 7 圓圓的腦袋
  ['turtleTalk', 'lighthouseLocked', 'turtleTalk'],      // 8 守塔的阿龜
  ['lighthouseHope', 'piecesMeet', 'piecesMeet'],        // 9 輸了怎麼辦
  ['placeBoard', 'windSway', 'pieceReady'],              // 10 來吧
  ['slowPiece', 'pieceCapture', 'pieceCapture'],         // 11 衝得很快
  ['vortexStart', 'vortex', 'vortexPull'],               // 12 海裡的漩渦
  ['vortex', 'tideOut', 'wavesPush'],                    // 13 潮汐陣
  ['pieceFall', 'memoryLine', 'boardCarry'],             // 14 第一局，輸
  ['moonPull', 'tideInOut', 'tideInOut'],                // 15 月亮的引力
  ['boardCarry', 'turtleRise', 'pieceReady'],            // 16 第二天晚上
  ['slowPiece', 'pieceFollow', 'tideIn'],                // 17 下得很慢
  ['tideOutCrab', 'pieceWait', 'turtleTalk'],            // 18 退潮的時候
  ['piecesEqual', 'piecesEqual', 'pieceReady'],          // 19 平手
  ['turtleSurprise', 'piecesEqual', 'stepForward'],      // 20 還差一步
  ['stormWaves', 'boatLost', 'boatLost'],                // 21 風很大的晚上
  ['boatCircle', 'boatCircle', 'lighthouseDark'],        // 22 迷路的船
  ['pieceThink', 'lighthouseHope', 'pieceReady'],        // 23 不是為了贏
  ['queenToCenter', 'queenDanger', 'turtleStare'],       // 24 最危險的位置
  ['turtleTalk', 'lighthouseOn', 'beamBoatIn'],          // 25 燈亮了
  ['lighthouseOn', 'boatHome', 'lighthouseOn'],          // 26 每晚都亮
  ['placeBoard', 'shellsPlace', 'shellsPlace'],          // 27 星期五的棋
  ['constellation', 'wavesListen', 'rainComing'],         // 28 看星星
  ['turtleTalk', 'lighthouseHope', 'lighthouseOn'],      // 29 守了五十年
  ['boardPlaceDoor', 'carveText', 'carveText'],           // 30 新的刻痕
];

// ---------- primitives ----------
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
function seaBand(c, w, h, level, t, amp) {
  // water surface at `level` (fraction of h), waves moving with t
  c.save();
  c.fillStyle = 'rgba(24,90,130,.55)';
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 8)
    c.lineTo(x, h * level + Math.sin(x / 46 + t * 2.4) * amp);
  c.lineTo(w, h); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(220,245,255,.85)'; c.lineWidth = 2.5;
  c.beginPath();
  for (let x = 0; x <= w; x += 8) {
    const y = h * level + Math.sin(x / 46 + t * 2.4) * amp;
    x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  c.restore();
}
function board(c, x, y, s, tilt, flip) {
  // stone chessboard, s = width; flip 0..1 squashes width (turning over)
  c.save(); c.translate(x, y); c.rotate(tilt || 0);
  c.scale(Math.max(.06, Math.abs(1 - 2 * (flip || 0))), 1);
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.beginPath(); c.ellipse(0, s * .34, s * .52, s * .1, 0, 0, TAU); c.fill();
  rr(c, -s / 2, -s / 2, s, s, s * .06);
  c.fillStyle = '#5d6a72'; c.fill();
  c.lineWidth = 3; c.strokeStyle = '#39434a'; c.stroke();
  const n = 6, cell = s * .84 / n, x0 = -s * .42, y0 = -s * .42;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    c.fillStyle = (i + j) % 2 ? '#2e3438' : '#e8e2d2';
    c.fillRect(x0 + i * cell, y0 + j * cell, cell, cell);
  }
  c.restore();
}
function piece(c, x, y, r, dark, lift) {
  c.save();
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.beginPath(); c.ellipse(x, y + r * .85, r * .95, r * .3, 0, 0, TAU); c.fill();
  const yy = y - (lift || 0);
  c.beginPath(); c.arc(x, yy, r, 0, TAU);
  c.fillStyle = dark ? '#23282c' : '#f4ecd8'; c.fill();
  c.lineWidth = 2; c.strokeStyle = dark ? '#0e1113' : '#b8a888'; c.stroke();
  c.beginPath(); c.arc(x - r * .3, yy - r * .35, r * .28, 0, TAU);
  c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
  c.restore();
}
function turtle(c, x, y, s, headBob, swim) {
  // side view sea turtle; s = shell width; swim 0..1 flipper phase
  c.save(); c.translate(x, y);
  const flap = Math.sin((swim || 0) * TAU) * s * .16;
  c.fillStyle = '#4d7a52';
  c.beginPath(); c.ellipse(-s * .32, s * .3 + flap, s * .2, s * .09, .7, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(s * .3, s * .32 - flap, s * .22, s * .1, -.6, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(0, 0, s * .52, s * .36, 0, Math.PI, TAU); c.closePath();
  c.fillStyle = '#3f6b45'; c.fill();
  c.lineWidth = 3; c.strokeStyle = '#2c4d32'; c.stroke();
  c.strokeStyle = 'rgba(20,40,24,.55)'; c.lineWidth = 2;
  for (const dx of [-.28, 0, .28]) {
    c.beginPath(); c.ellipse(dx * s, -s * .14, s * .15, s * .17, 0, 0, TAU); c.stroke();
  }
  // seaweed on shell
  c.strokeStyle = '#5da05f'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const gx = (-.3 + i * .2) * s;
    c.beginPath(); c.moveTo(gx, -s * .3);
    c.quadraticCurveTo(gx + s * .06, -s * .48, gx - s * .03, -s * .58); c.stroke();
  }
  // head
  const hy = -s * .16 + (headBob || 0);
  c.beginPath(); c.arc(s * .62, hy, s * .19, 0, TAU);
  c.fillStyle = '#5d8a5f'; c.fill(); c.strokeStyle = '#2c4d32'; c.stroke();
  c.beginPath(); c.arc(s * .68, hy - s * .04, s * .035, 0, TAU);
  c.fillStyle = '#10160f'; c.fill();
  c.restore();
}
function lighthouse(c, x, y, s, lit, beamAngle) {
  // s = height; base at (x,y)
  c.save(); c.translate(x, y);
  if (lit > 0) {
    c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createRadialGradient(0, -s * .92, 2, 0, -s * .92, s * 2.6);
    g.addColorStop(0, 'rgba(255,238,170,' + .75 * lit + ')');
    g.addColorStop(1, 'rgba(255,238,170,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(0, -s * .92);
    c.arc(0, -s * .92, s * 2.6, beamAngle - .17, beamAngle + .17);
    c.closePath(); c.fill(); c.restore();
  }
  c.fillStyle = '#3a3f45';
  c.beginPath(); c.moveTo(-s * .2, 0); c.lineTo(-s * .13, -s * .78);
  c.lineTo(s * .13, -s * .78); c.lineTo(s * .2, 0); c.closePath(); c.fill();
  c.fillStyle = '#c8452c';
  c.fillRect(-s * .165, -s * .55, s * .33, s * .16);
  c.fillRect(-s * .145, -s * .3, s * .29, s * .14);
  c.fillStyle = '#23272c'; c.fillRect(-s * .15, -s * .86, s * .3, s * .1);
  c.beginPath();
  c.moveTo(-s * .17, -s * .86); c.lineTo(0, -s); c.lineTo(s * .17, -s * .86);
  c.closePath(); c.fill();
  c.beginPath(); c.arc(0, -s * .92, s * .075, 0, TAU);
  c.fillStyle = lit > 0 ? '#ffe98a' : '#596068'; c.fill();
  c.restore();
}
function boat(c, x, y, s, rock, lampOn) {
  c.save(); c.translate(x, y); c.rotate(rock || 0);
  c.fillStyle = '#7a4a2e';
  c.beginPath();
  c.moveTo(-s * .5, 0); c.lineTo(s * .5, 0); c.lineTo(s * .36, s * .3);
  c.lineTo(-s * .34, s * .3); c.closePath(); c.fill();
  c.fillStyle = '#e8e2d2'; c.fillRect(-s * .16, -s * .34, s * .34, s * .34);
  c.strokeStyle = '#4a3626'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(s * .26, 0); c.lineTo(s * .26, -s * .62); c.stroke();
  if (lampOn) {
    c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createRadialGradient(s * .26, -s * .62, 1, s * .26, -s * .62, s * .5);
    g.addColorStop(0, 'rgba(255,220,130,.9)'); g.addColorStop(1, 'rgba(255,220,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(s * .26, -s * .62, s * .5, 0, TAU); c.fill();
    c.restore();
  }
  c.beginPath(); c.arc(s * .26, -s * .62, s * .05, 0, TAU);
  c.fillStyle = lampOn ? '#ffdf7e' : '#8a8f96'; c.fill();
  c.restore();
}
function moon(c, x, y, r) {
  c.save();
  const g = c.createRadialGradient(x, y, r * .4, x, y, r * 2.4);
  g.addColorStop(0, 'rgba(255,246,200,.55)'); g.addColorStop(1, 'rgba(255,246,200,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, TAU); c.fill();
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#fdf3c4'; c.fill();
  c.beginPath(); c.arc(x + r * .45, y - r * .2, r * .82, 0, TAU);
  c.fillStyle = 'rgba(16,32,58,.0)'; c.fill();
  c.restore();
}
function rain(c, w, h, t, n) {
  c.save(); c.strokeStyle = 'rgba(190,220,245,.75)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = ((i * 173.3 + t * 260) % (w + 60)) - 30;
    const y = (i * 97.7 + t * 620) % (h + 40) - 20;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 22); c.stroke();
  }
  c.restore();
}
function crab(c, x, y, s, walk) {
  c.save(); c.translate(x, y);
  c.strokeStyle = '#c65a35'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = Math.sin(walk * TAU + i * 2) * s * .12;
    c.beginPath(); c.moveTo(-s * .3, s * .1);
    c.lineTo(-s * .62, s * .34 + ph); c.stroke();
    c.beginPath(); c.moveTo(s * .3, s * .1);
    c.lineTo(s * .62, s * .34 - ph); c.stroke();
  }
  c.beginPath(); c.ellipse(0, 0, s * .42, s * .3, 0, 0, TAU);
  c.fillStyle = '#d96f3f'; c.fill();
  for (const dir of [-1, 1]) {
    c.beginPath(); c.arc(dir * s * .55, -s * .3, s * .2, 0, TAU);
    c.fillStyle = '#d96f3f'; c.fill();
  }
  c.fillStyle = '#201410';
  c.beginPath(); c.arc(-s * .14, -s * .3, s * .05, 0, TAU); c.fill();
  c.beginPath(); c.arc(s * .14, -s * .3, s * .05, 0, TAU); c.fill();
  c.restore();
}
function shell(c, x, y, s, hue) {
  c.save(); c.translate(x, y);
  c.beginPath();
  c.moveTo(0, s * .4);
  c.arc(0, s * .4, s, Math.PI * 1.08, Math.PI * 1.92);
  c.closePath();
  c.fillStyle = hue; c.fill();
  c.strokeStyle = 'rgba(120,80,60,.6)'; c.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(0, s * .4);
    c.lineTo(Math.sin(i * .42) * s, s * .4 - Math.cos(i * .42) * s); c.stroke();
  }
  c.restore();
}

// ---------- actions ----------
// p = progress through the spoken line (0..1), t = seconds (motion phase).
function act(c, w, h, name, p, t) {
  const s = Math.min(w, h);
  const bob = Math.sin(t * 2.2) * s * .015;
  switch (name) {
    case 'debrisDrift': {
      seaBand(c, w, h, .8, t, 4);
      for (let i = 0; i < 3; i++) {
        const x = w * (.15 + i * .3) + Math.sin(t * .7 + i * 2) * w * .03 + p * w * .05;
        const y = h * .8 + Math.sin(t * 2 + i * 1.7) * 5;
        if (i === 1) { rr(c, x - s * .09, y - s * .07, s * .18, s * .14, 4); c.fillStyle = '#9a6b42'; c.fill(); }
        else { c.beginPath(); c.arc(x, y, s * .055, 0, TAU); c.fillStyle = i ? '#e8e2d2' : '#d96f3f'; c.fill(); }
      }
      break;
    }
    case 'boardDriftIn': case 'boardBob': {
      seaBand(c, w, h, .82, t, 4);
      const x = lerp(w * .18, w * .5, ease(p));
      board(c, x, h * .78 + bob, s * .34, Math.sin(t * 1.6) * .05);
      break;
    }
    case 'boardRise': case 'boardGrid': {
      board(c, w * .5, lerp(h * .72, h * .52, ease(p)) + bob, s * .42, 0);
      break;
    }
    case 'barnacles': {
      board(c, w * .5, h * .55 + bob, s * .42, Math.sin(t * 1.4) * .03);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.13, bx = w * .5 + Math.cos(a) * s * .17, by = h * .55 + Math.sin(a) * s * .15 + bob;
        c.beginPath(); c.arc(bx, by, s * .028, 0, TAU);
        c.fillStyle = '#cfd4cd'; c.fill();
        c.beginPath(); c.arc(bx, by, s * .012, 0, TAU); c.fillStyle = '#6b7268'; c.fill();
      }
      break;
    }
    case 'netLift': {
      seaBand(c, w, h, .84, t, 4);
      const y = lerp(h * .8, h * .5, ease(p));
      c.strokeStyle = '#8a6b4a'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(w * .86, h * .12); c.lineTo(w * .55, y - s * .1); c.stroke();
      c.strokeStyle = 'rgba(230,235,230,.8)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(w * .5, y, s * .26, s * .12, 0, 0, TAU); c.stroke();
      board(c, w * .5, y, s * .36, Math.sin(t * 2) * .04);
      break;
    }
    case 'boardFlip': {
      board(c, w * .5, h * .54 + bob, s * .42, 0, ease(p));
      break;
    }
    case 'carveGlow': case 'carveText': {
      board(c, w * .5, h * .54, s * .42, 0, 1);
      c.save();
      c.fillStyle = '#ffe9a8'; c.font = 'bold ' + Math.round(s * .075) + 'px sans-serif';
      c.textAlign = 'center';
      const text = name === 'carveText' ? '燈亮最重要' : '贏我一局，燈塔就亮';
      const shown = text.slice(0, Math.max(1, Math.round(text.length * ease(p))));
      c.fillText(shown, w * .5, h * .56);
      c.restore();
      break;
    }
    case 'lighthouseDark': case 'lighthouseLocked': case 'lighthouseHope': {
      seaBand(c, w, h, .86, t, 4);
      const lit = name === 'lighthouseHope' ? .25 + .2 * Math.sin(t * 2) : 0;
      lighthouse(c, w * .72, h * .88, s * .62, Math.max(0, lit), Math.PI * .95);
      if (name === 'lighthouseLocked') {
        c.save(); c.strokeStyle = '#c9a44a'; c.lineWidth = 5;
        rr(c, w * .72 - s * .07, h * .88 - s * .5, s * .14, s * .16, 5); c.stroke();
        c.fillStyle = '#c9a44a'; c.fillRect(w * .72 - s * .055, h * .88 - s * .42, s * .11, s * .13);
        c.restore();
      }
      break;
    }
    case 'lighthouseOn': {
      seaBand(c, w, h, .86, t, 4);
      lighthouse(c, w * .72, h * .88, s * .62, ease(Math.min(1, p * 2)),
        Math.PI * .95 + Math.sin(t * .7) * .55);
      break;
    }
    case 'beamBoatIn': case 'boatHome': {
      seaBand(c, w, h, .84, t, 4);
      lighthouse(c, w * .84, h * .88, s * .58, 1, Math.PI * .98 + Math.sin(t * .7) * .4);
      boat(c, lerp(w * .14, w * .58, ease(p)), h * .82 + bob, s * .3, Math.sin(t * 1.8) * .05, true);
      break;
    }
    case 'boatRock': case 'boatLost': case 'boatCircle': {
      seaBand(c, w, h, .84, t, name === 'boatRock' ? 5 : 8);
      if (name !== 'boatRock') {
        c.fillStyle = '#39434a';
        c.beginPath(); c.moveTo(w * .68, h * .88); c.lineTo(w * .78, h * .68);
        c.lineTo(w * .9, h * .88); c.closePath(); c.fill();
      }
      const cx = name === 'boatCircle' ? w * .42 + Math.cos(t * .9) * w * .2 : w * .42;
      const cy = h * .8 + (name === 'boatCircle' ? Math.sin(t * .9) * h * .045 : bob);
      boat(c, cx, cy, s * .32, Math.sin(t * 2.1) * .09,
        name === 'boatRock' ? true : Math.sin(t * 5) > -.2);
      break;
    }
    case 'stormWaves': case 'rainComing': {
      seaBand(c, w, h, .8, t, 10);
      rain(c, w, h, t, name === 'stormWaves' ? 46 : 22);
      boat(c, w * .4, h * .76 + Math.sin(t * 2.6) * 8, s * .3, Math.sin(t * 2.6) * .12, true);
      break;
    }
    case 'boardCarry': case 'boardPlaceDoor': {
      const x = lerp(w * .22, w * .62, ease(p));
      board(c, x, h * .62 + Math.abs(Math.sin(t * 5)) * -s * .02, s * .34, Math.sin(t * 5) * .04);
      if (name === 'boardPlaceDoor') lighthouse(c, w * .85, h * .9, s * .55, 1, Math.PI * .95 + Math.sin(t * .7) * .4);
      break;
    }
    case 'moonRise': case 'moonPull': {
      moon(c, w * .76, lerp(h * .42, h * .2, ease(p)), s * .09);
      seaBand(c, w, h, .84, t, 3);
      if (name === 'moonPull') {
        c.save(); c.strokeStyle = 'rgba(255,240,180,.85)'; c.lineWidth = 3; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const x = w * (.3 + i * .18), y = h * (.66 - ((t * .25 + i * .33) % 1) * .3);
          c.beginPath(); c.moveTo(x, y + 16); c.lineTo(x, y);
          c.lineTo(x - 6, y + 8); c.moveTo(x, y); c.lineTo(x + 6, y + 8); c.stroke();
        }
        c.restore();
      }
      break;
    }
    case 'wavesCalm': case 'wavesListen': case 'wavesPush': {
      const amp = name === 'wavesCalm' ? lerp(8, 2, ease(p)) : name === 'wavesPush' ? 9 : 5 + Math.sin(t * 1.4) * 3;
      seaBand(c, w, h, .78, t, amp);
      seaBand(c, w, h, .88, t * 1.3, amp * .7);
      break;
    }
    case 'turtleRise': case 'turtleEyes': case 'turtleTalk':
    case 'turtleSurprise': case 'turtleStare': {
      seaBand(c, w, h, .82, t, 4);
      const rise = name === 'turtleRise' ? ease(p) : 1;
      const talk = name === 'turtleTalk' ? Math.sin(t * 6) * s * .018 : 0;
      const startle = name === 'turtleSurprise' ? -Math.sin(clamp01(p * 2) * Math.PI) * s * .05 : 0;
      turtle(c, lerp(w * .3, w * .48, rise), lerp(h * .92, h * .74, rise) + bob + startle,
        s * .42, talk, t * .5);
      break;
    }
    case 'piecesMeet': case 'pieceReady': case 'pieceThink': {
      board(c, w * .5, h * .56, s * .44, 0);
      const d = name === 'piecesMeet' ? lerp(s * .17, s * .055, ease(p)) : s * .13;
      const hover = name === 'pieceReady' ? Math.abs(Math.sin(t * 3)) * s * .05 : 0;
      piece(c, w * .5 - d, h * .56, s * .045, false, hover);
      piece(c, w * .5 + d, h * .56, s * .045, true, 0);
      break;
    }
    case 'placeBoard': {
      board(c, w * .5, lerp(h * .3, h * .56, ease(p)), s * .44, Math.sin(t * 2) * .02 * (1 - p));
      break;
    }
    case 'windSway': {
      // ponytail + goggles strap swaying in sea wind (object from the line)
      c.save(); c.translate(w * .5, h * .48);
      const sway = Math.sin(t * 3.2) * .35;
      c.strokeStyle = '#3a2a22'; c.lineWidth = s * .07; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, -s * .1);
      c.quadraticCurveTo(-s * .3, -s * .16 + sway * s * .2, -s * .46, s * .05 + sway * s * .3);
      c.stroke();
      c.beginPath(); c.arc(0, 0, s * .17, 0, TAU);
      c.fillStyle = '#f2c9a0'; c.fill();
      c.strokeStyle = '#2e7f86'; c.lineWidth = s * .045;
      c.beginPath(); c.arc(-s * .07, -s * .12, s * .075, 0, TAU); c.stroke();
      c.beginPath(); c.arc(s * .09, -s * .12, s * .075, 0, TAU); c.stroke();
      c.restore();
      break;
    }
    case 'slowPiece': case 'pieceWait': {
      board(c, w * .5, h * .56, s * .44, 0);
      const x = lerp(w * .36, w * .44, ease(p));
      piece(c, x, h * .56, s * .045, false, Math.sin(clamp01(p) * Math.PI) * s * .09);
      piece(c, w * .62, h * .5, s * .045, true, 0);
      break;
    }
    case 'pieceCapture': {
      board(c, w * .5, h * .56, s * .44, 0);
      for (let i = 0; i < 3; i++) {
        const q = clamp01(p * 3 - i);
        if (q < 1) piece(c, w * (.56 + i * .07), h * .5, s * .04, true, q * s * .1);
      }
      piece(c, lerp(w * .38, w * .66, ease(p)), h * .5, s * .048, false,
        Math.sin(clamp01(p) * Math.PI) * s * .07);
      break;
    }
    case 'pieceFollow': case 'stepForward': {
      board(c, w * .5, h * .56, s * .44, 0);
      const adv = name === 'stepForward' ? ease(p) : Math.sin(p * Math.PI);
      piece(c, w * .62 - adv * s * .1, h * .5, s * .045, true, Math.sin(clamp01(p) * Math.PI) * s * .05);
      piece(c, w * .38 + adv * s * .12, h * .6, s * .045, false,
        Math.sin(clamp01(p) * Math.PI) * s * .08);
      break;
    }
    case 'vortexStart': case 'vortex': case 'vortexPull': {
      seaBand(c, w, h, .86, t, 4);
      const cx = w * .5, cy = h * .58;
      c.save(); c.strokeStyle = 'rgba(160,220,245,.9)'; c.lineWidth = 3;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        for (let a = 0; a <= TAU * 1.6; a += .18) {
          const r = (a / (TAU * 1.6)) * s * .3;
          const x = cx + Math.cos(a + t * 2.6 + k * 2.1) * r;
          const y = cy + Math.sin(a + t * 2.6 + k * 2.1) * r * .45;
          a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
      }
      c.restore();
      for (let i = 0; i < 5; i++) {
        const a = t * 2.6 + i * 1.26;
        const r = s * (.3 - .2 * clamp01(p * 1.2 - i * .12));
        piece(c, cx + Math.cos(a) * Math.max(s * .05, r),
          cy + Math.sin(a) * Math.max(s * .05, r) * .45, s * .038, i % 2 === 0, 0);
      }
      break;
    }
    case 'tideOut': case 'tideIn': case 'tideInOut': case 'tideOutCrab': {
      const level = name === 'tideOut' || name === 'tideOutCrab'
        ? lerp(.72, .9, ease(p))
        : name === 'tideIn' ? lerp(.9, .72, ease(p))
        : .81 + Math.sin(p * TAU) * .09;
      c.fillStyle = 'rgba(232,214,170,.85)';
      c.fillRect(0, h * .88, w, h * .12);
      seaBand(c, w, h, level, t, 4);
      if (name === 'tideOutCrab')
        crab(c, lerp(w * .2, w * .62, ease(p)), h * .9, s * .09, t * 1.6);
      break;
    }
    case 'pieceFall': {
      board(c, w * .5, h * .56, s * .44, 0);
      const q = ease(p);
      piece(c, w * .5, h * .56, s * .05, false, 0);
      c.save(); c.translate(w * .5, h * .56); c.rotate(q * 1.35);
      c.beginPath(); c.arc(0, -s * .02, s * .05, 0, TAU);
      c.fillStyle = '#23282c'; c.fill(); c.restore();
      break;
    }
    case 'memoryLine': {
      board(c, w * .5, h * .6, s * .4, 0);
      for (let i = 0; i < 5; i++) {
        const q = clamp01(p * 5 - i);
        if (q > 0) piece(c, w * (.34 + i * .08), lerp(h * .3, h * .42, ease(q)),
          s * .038, i % 2 === 0, 0);
      }
      break;
    }
    case 'piecesEqual': {
      board(c, w * .5, h * .56, s * .44, Math.sin(t * 1.2) * .012);
      for (let i = 0; i < 4; i++) {
        piece(c, w * (.38 + i * .05), h * .5, s * .04, false, 0);
        piece(c, w * (.54 + i * .05), h * .62, s * .04, true, 0);
      }
      break;
    }
    case 'queenToCenter': case 'queenDanger': {
      board(c, w * .5, h * .56, s * .46, 0);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        piece(c, w * .5 + Math.cos(a) * s * .17, h * .56 + Math.sin(a) * s * .15,
          s * .04, true, 0);
      }
      if (name === 'queenToCenter') {
        const q = ease(p);
        piece(c, lerp(w * .3, w * .5, q), lerp(h * .82, h * .56, q), s * .058, false,
          Math.sin(q * Math.PI) * s * .16);
      } else {
        piece(c, w * .5, h * .56, s * .058, false, Math.abs(Math.sin(t * 2.4)) * s * .012);
      }
      break;
    }
    case 'shellsPlace': {
      board(c, w * .5, h * .54, s * .42, 0);
      const hues = ['#f2c9c0', '#f6e3c8', '#d9e6f2', '#f2d7e0', '#e6efdc'];
      for (let i = 0; i < 5; i++) {
        const q = clamp01(p * 5 - i);
        if (q > 0) shell(c, w * (.3 + i * .1),
          lerp(h * .3, h * .84, ease(q)), s * .045, hues[i]);
      }
      break;
    }
    case 'constellation': {
      const pts = [[.2, .3], [.34, .2], [.48, .28], [.6, .16], [.74, .26], [.84, .18]];
      c.save();
      c.strokeStyle = 'rgba(255,244,190,.9)'; c.lineWidth = 2.5;
      c.beginPath();
      const upto = Math.max(1, Math.round(pts.length * ease(p)));
      pts.slice(0, upto).forEach(([fx, fy], i) =>
        i === 0 ? c.moveTo(w * fx, h * fy) : c.lineTo(w * fx, h * fy));
      c.stroke();
      for (const [fx, fy] of pts) {
        c.beginPath(); c.arc(w * fx, h * fy, 4.5, 0, TAU);
        c.fillStyle = '#fff3b0'; c.fill();
      }
      c.restore();
      turtle(c, w * .42, h * .8 + bob, s * .36, 0, t * .4);
      seaBand(c, w, h, .88, t, 3);
      break;
    }
    default: {
      seaBand(c, w, h, .84, t, 4);
      board(c, w * .5, h * .72 + bob, s * .34, Math.sin(t * 1.6) * .04);
    }
  }
}

function draw(c, w, h, page, t, state) {
  state = state || {};
  c.clearRect(0, 0, w, h);
  const lines = ACTIONS[Math.min(ACTIONS.length - 1, Math.max(0, page))];
  const line = state.line >= 0 ? Math.min(lines.length - 1, state.line) : 0;
  // Before narration reaches a line, hold the first action at its start;
  // during the page-turn intro it eases in a little, then freezes.
  let p = state.line >= 0 ? clamp01(state.lineProgress ?? 0)
    : clamp01((t - (state.burstAt ?? t)) / 1.2) * .35;
  act(c, w, h, lines[line], p, t);
}
window.CHESS_SCENES = { draw };
})();
