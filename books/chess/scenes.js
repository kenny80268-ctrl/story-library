// 深海棋盤 overlay animation: light, translucent line effects that follow
// the object + action in the line being read, without covering the picture.
// Like the other books (island scenes.js), effects are screen-blended glows,
// thin strokes and small shapes kept near the bottom water / corners — never
// big opaque drawings over the characters. The illustration already shows
// the board / turtle / lighthouse, so we only add ripples, light and motion
// trails for them. The reader only calls draw() while narration is playing,
// and only for the line already reached, so the picture stays clean otherwise.
// draw(ctx, w, h, pageIndex0, tSeconds, state)
// state: {line, lineProgress (0..1 within the line), speaking, started}
(() => {
'use strict';
const TAU = Math.PI * 2;
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, x) => a + (b - a) * x;

// One action per spoken line: ACTIONS[page][line], 80 pages x 5 lines = 400.
// "still" is an explicit choice for abstract/dialogue lines: canvas stays clean.
const ACTIONS = [
  ["walkHome", "boatRock", "boatRock", "wavesCalm", "lighthouseDark"],  // 1 住在港邊的家
  ["windSway", "windSway", "still", "tideOutCrab", "rainComing"],  // 2 高馬尾和蛙鏡
  ["steamBowl", "steamBowl", "wavesCalm", "walkHome", "rainComing"],  // 3 阿嬤的早餐
  ["shellsPlace", "shellsPlace", "shellsPlace", "tideOut", "shellHold"],  // 4 貝殼收藏盒
  ["tideOut", "tideOutCrab", "wavesCalm", "tideOutCrab", "tideOutCrab"],  // 5 退潮的沙灘
  ["placeBoard", "piecesMeet", "pieceCapture", "pieceCapture", "wavesPush"],  // 6 最愛下圍棋
  ["pieceCapture", "pieceCapture", "pieceFall", "pieceReady", "pieceThink"],  // 7 輸了也不服氣
  ["lighthouseDark", "stormWaves", "boatLost", "lighthouseDark", "wavesCalm"],  // 8 熄了三年的燈塔
  ["lighthouseOn", "beamBoatIn", "lighthouseDark", "boatLost", "boatRock"],  // 9 阿嬤說的故事
  ["stormWaves", "boatRock", "stormWaves", "debrisDrift", "still"],  // 10 颱風要來了
  ["sunrise", "debrisDrift", "walkHome", "debrisDrift", "shellHold"],  // 11 颱風走後的早晨
  ["boardDriftIn", "boardDriftIn", "boardBob", "boardBob", "boardRise"],  // 12 一塊棋盤漂來
  ["pieceReady", "pieceReady", "boardGrid", "boardBob", "pieceReady"],  // 13 石頭不會沉
  ["barnacles", "barnacles", "barnacles", "boardBob", "pieceReady"],  // 14 黏著藤壺
  ["netLift", "pieceReady", "boardRise", "boardCarry", "rainComing"],  // 15 用撈網勾過來
  ["boardFlip", "carveGlow", "carveText", "lighthouseHope", "still"],  // 16 背面的小字
  ["pieceReady", "carveText", "wavesCalm", "pieceReady", "steamBowl"],  // 17 抱回家給阿嬤看
  ["pieceReady", "lighthouseDark", "lighthouseLocked", "still", "stormWaves"],  // 18 五十年前的傳說
  ["lighthouseDark", "lighthouseOn", "lighthouseOn", "steamBowl", "steamBowl"],  // 19 望向老燈塔
  ["still", "boardCarry", "steamBowl", "walkHome", "still"],  // 20 跟阿嬤說好
  ["moonPull", "pieceReady", "wavesCalm", "wavesCalm", "boatRock"],  // 21 安靜的海面
  ["turtleRise", "turtleTalk", "wavesCalm", "turtleEyes", "turtleTalk"],  // 22 圓圓的腦袋
  ["turtleTalk", "tideOutCrab", "still", "turtleTalk", "turtleTalk"],  // 23 殼上的海藻
  ["lighthouseDark", "turtleTalk", "still", "turtleTalk", "pieceReady"],  // 24 守塔的阿龜
  ["turtleTalk", "lighthouseDark", "lighthouseLocked", "piecesMeet", "lighthouseHope"],  // 25 燈為什麼熄了
  ["still", "sunrise", "pieceReady", "walkHome", "turtleTalk"],  // 26 輸了怎麼辦
  ["pieceReady", "pieceReady", "shellsPlace", "pieceReady", "pieceReady"],  // 27 棋子自己出現
  ["turtleTalk", "pieceReady", "pieceThink", "tideOutCrab", "pieceReady"],  // 28 先看清楚再下
  ["stormWaves", "steamBowl", "turtleTalk", "turtleTalk", "moonRise"],  // 29 海風吹馬尾
  ["pieceReady", "turtleTalk", "pieceReady", "pieceCapture", "turtleTalk"],  // 30 阿龜的白棋
  ["pieceReady", "pieceReady", "pieceCapture", "still", "turtleTalk"],  // 31 衝得很快
  ["turtleTalk", "pieceReady", "turtleTalk", "tideOut", "turtleTalk"],  // 32 阿龜慢慢想
  ["still", "pieceReady", "tideInOut", "pieceCapture", "pieceReady"],  // 33 不對勁的格子
  ["vortex", "pieceCapture", "pieceCapture", "pieceCapture", "vortex"],  // 34 海裡的漩渦
  ["pieceCapture", "pieceCapture", "wavesCalm", "turtleTalk", "still"],  // 35 越衝越被捲
  ["turtleTalk", "tideOut", "tideIn", "tideOut", "turtleTalk"],  // 36 這叫潮汐陣
  ["pieceCapture", "pieceReady", "still", "tideInOut", "turtleTalk"],  // 37 第一局，輸了
  ["turtleTalk", "turtleTalk", "constellation", "turtleTalk", "turtleTalk"],  // 38 陪下棋到天亮
  ["pieceReady", "steamBowl", "steamBowl", "vortex", "steamBowl"],  // 39 回家跟阿嬤說
  ["sunrise", "pieceReady", "barnacles", "wavesCalm", "tideOut"],  // 40 明天還要再來
  ["steamBowl", "pieceReady", "tideOutCrab", "wavesCalm", "still"],  // 41 睡醒先吃早餐
  ["shellsPlace", "still", "still", "steamBowl", "still"],  // 42 阿嬤的海邊智慧
  ["tideOut", "tideOutCrab", "tideOutCrab", "still", "still"],  // 43 去看潮間帶
  ["bookMoon", "tideIn", "tideOut", "moonPull", "moonRise"],  // 44 月亮拉著海水
  ["tideInOut", "boatRock", "boatHome", "boardGrid", "bookMoon"],  // 45 一天兩次漲退
  ["shellsPlace", "shellsPlace", "pieceFollow", "still", "turtleTalk"],  // 46 用貝殼排棋盤
  ["steamBowl", "steamBowl", "pieceWait", "pieceThink", "steamBowl"],  // 47 阿嬤陪她練習
  ["shellsPlace", "boatRock", "shellsPlace", "steamBowl", "steamBowl"],  // 48 貝殼的故事
  ["pieceReady", "shellsPlace", "walkHome", "sunrise", "steamBowl"],  // 49 準備第二局
  ["turtleTalk", "turtleRise", "turtleTalk", "still", "turtleTalk"],  // 50 又見阿龜
  ["pieceReady", "pieceReady", "pieceReady", "pieceReady", "turtleTalk"],  // 51 第二局開始
  ["turtleTalk", "turtleTalk", "tideIn", "still", "pieceReady"],  // 52 下得很慢
  ["tideOutCrab", "pieceReady", "turtleTalk", "turtleTalk", "tideOutCrab"],  // 53 退潮不搶
  ["vortex", "vortex", "pieceReady", "wavesCalm", "vortex"],  // 54 漩渦捲不到她
  ["pieceReady", "pieceCapture", "moonPull", "turtleTalk", "pieceReady"],  // 55 一步一步跟
  ["pieceReady", "pieceReady", "piecesEqual", "turtleTalk", "turtleTalk"],  // 56 剩下一樣多
  ["turtleTalk", "turtleTalk", "still", "lighthouseDark", "turtleTalk"],  // 57 五十年第一次平手
  ["turtleTalk", "lighthouseDark", "still", "turtleTalk", "pieceReady"],  // 58 還差一步
  ["queenDanger", "queenDanger", "queenDanger", "queenDanger", "queenToCenter"],  // 59 中央的空位
  ["stormWaves", "turtleTalk", "boatRock", "turtleTalk", "turtleTalk"],  // 60 風變大了
  ["moonPull", "rainComing", "flashlightBeam", "sunrise", "steamBowl"],  // 61 第三天晚上
  ["wavesCalm", "boatRock", "stormWaves", "stormWaves", "lighthouseDark"],  // 62 浪拍碼頭
  ["boatRock", "boatRock", "boatRock", "boatLost", "pieceReady"],  // 63 港外的漁船
  ["boatRock", "boatRock", "lighthouseDark", "turtleTalk", "turtleTalk"],  // 64 船長的聲音
  ["pieceWait", "boatRock", "pieceReady", "still", "turtleTalk"],  // 65 第三局開始
  ["still", "boatRock", "turtleTalk", "still", "pieceReady"],  // 66 不能只想贏
  ["queenDanger", "queenDanger", "queenToCenter", "queenToCenter", "turtleTalk"],  // 67 最危險的一步
  ["queenToCenter", "queenToCenter", "lighthouseHope", "turtleStare", "turtleTalk"],  // 68 天元一手
  ["turtleTalk", "boatHome", "lighthouseHope", "lighthouseLocked", "boardGrid"],  // 69 阿龜笑了
  ["lighthouseLocked", "lighthouseOn", "beamBoatIn", "lighthouseOn", "still"],  // 70 燈塔亮了
  ["boatRock", "boatRock", "boatRock", "walkHome", "lighthouseOn"],  // 71 漁船進港了
  ["flashlightBeam", "lighthouseOn", "lighthouseOn", "steamBowl", "wavesCalm"],  // 72 阿嬤也來了
  ["lighthouseOn", "beamBoatIn", "wavesCalm", "lighthouseOn", "shellsPlace"],  // 73 每晚都亮
  ["walkHome", "steamBowl", "placeBoard", "turtleTalk", "turtleTalk"],  // 74 星期五的約定
  ["constellation", "constellation", "boatRock", "constellation", "stepForward"],  // 75 看星星辨方向
  ["wavesListen", "wavesListen", "wavesListen", "wavesListen", "rainComing"],  // 76 聽浪猜天氣
  ["turtleTalk", "turtleTalk", "lighthouseDark", "turtleTalk", "turtleSurprise"],  // 77 為什麼守五十年
  ["shellHold", "shellHold", "shellsPlace", "turtleTalk", "tideOutCrab"],  // 78 貝殼放在棋盤旁
  ["boardPlaceDoor", "carveGlow", "carveText", "carveText", "lighthouseOn"],  // 79 新的刻痕
  ["lighthouseOn", "turtleTalk", "turtleTalk", "turtleRise", "beamBoatIn"],  // 80 新的守塔人
];

// ---------- light primitives (no opaque fills over the picture) ----------
function glow(c, x, y, r, color, alpha) {
  c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.restore();
}
function waveLines(c, w, h, level, t, amp, rows) {
  // thin wave strokes near the bottom only — no filled sea band
  c.save(); c.lineCap = 'round';
  for (let row = 0; row < (rows || 3); row++) {
    c.strokeStyle = 'rgba(210,240,255,' + (.5 - row * .13) + ')';
    c.lineWidth = 2;
    c.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const y = h * (level + row * .035) +
        Math.sin(x / 46 + t * (2.2 + row * .4) + row * 2) * amp;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();
}
function ripple(c, x, y, r, alpha) {
  c.save();
  c.strokeStyle = 'rgba(220,245,255,' + alpha + ')'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(x, y, r, r * .32, 0, 0, TAU); c.stroke();
  c.restore();
}
function ripples(c, x, y, t, maxR) {
  for (let i = 0; i < 3; i++) {
    const q = (t * .45 + i / 3) % 1;
    ripple(c, x, y, 6 + q * maxR, .55 * (1 - q));
  }
}
function boardHint(c, x, y, s, tilt, flip) {
  // faint grid outline only — the picture already has the real board
  c.save(); c.translate(x, y); c.rotate(tilt || 0);
  c.scale(Math.max(.08, Math.abs(1 - 2 * (flip || 0))), .62);
  c.strokeStyle = 'rgba(255,244,205,.55)'; c.lineWidth = 1.6;
  const n = 4, cell = s / n;
  for (let i = 0; i <= n; i++) {
    c.beginPath(); c.moveTo(-s / 2 + i * cell, -s / 2);
    c.lineTo(-s / 2 + i * cell, s / 2); c.stroke();
    c.beginPath(); c.moveTo(-s / 2, -s / 2 + i * cell);
    c.lineTo(s / 2, -s / 2 + i * cell); c.stroke();
  }
  c.restore();
}
function pieceDot(c, x, y, r, dark, lift) {
  // small translucent piece with a soft shadow ring, not a solid disc
  c.save();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5;
  c.beginPath(); c.ellipse(x, y + r * .8, r * .95, r * .3, 0, 0, TAU); c.stroke();
  const yy = y - (lift || 0);
  c.beginPath(); c.arc(x, yy, r, 0, TAU);
  c.fillStyle = dark ? 'rgba(35,42,48,.72)' : 'rgba(248,240,216,.85)'; c.fill();
  c.strokeStyle = dark ? 'rgba(10,14,16,.6)' : 'rgba(170,150,110,.7)';
  c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.arc(x - r * .3, yy - r * .35, r * .26, 0, TAU);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  c.restore();
}
function turtleHint(c, x, y, s, headBob, swim) {
  // shell arc + head outline peeking at the waterline, bottom edge only
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(150,215,160,.85)'; c.lineWidth = 2.5; c.lineCap = 'round';
  c.beginPath(); c.ellipse(0, 0, s * .5, s * .34, 0, Math.PI, TAU); c.stroke();
  for (const dx of [-.26, 0, .26]) {
    c.beginPath(); c.ellipse(dx * s, -s * .12, s * .14, s * .16, 0, Math.PI, TAU); c.stroke();
  }
  const flap = Math.sin((swim || 0) * TAU) * s * .1;
  c.beginPath(); c.moveTo(-s * .34, s * .05);
  c.quadraticCurveTo(-s * .55, s * .18 + flap, -s * .62, s * .3 + flap); c.stroke();
  c.beginPath(); c.moveTo(s * .34, s * .05);
  c.quadraticCurveTo(s * .55, s * .18 - flap, s * .62, s * .3 - flap); c.stroke();
  const hy = -s * .14 + (headBob || 0);
  c.beginPath(); c.arc(s * .62, hy, s * .17, 0, TAU); c.stroke();
  c.beginPath(); c.arc(s * .68, hy - s * .04, s * .03, 0, TAU);
  c.fillStyle = 'rgba(20,30,20,.8)'; c.fill();
  c.restore();
}
function beam(c, x, y, angle, len, lit) {
  // lighthouse light only — no tower body over the picture
  if (lit <= 0) return;
  c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(x, y, 2, x, y, len);
  g.addColorStop(0, 'rgba(255,238,170,' + .5 * lit + ')');
  g.addColorStop(1, 'rgba(255,238,170,0)');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x, y);
  c.arc(x, y, len, angle - .15, angle + .15);
  c.closePath(); c.fill(); c.restore();
  glow(c, x, y, len * .16, 'rgba(255,240,180,A)', .8 * lit);
}
function boatHint(c, x, y, s, rock, lampOn) {
  // hull outline + lamp glow at the waterline
  c.save(); c.translate(x, y); c.rotate(rock || 0);
  c.strokeStyle = 'rgba(255,226,190,.85)'; c.lineWidth = 2.5; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-s * .5, 0); c.lineTo(s * .5, 0); c.lineTo(s * .36, s * .28);
  c.lineTo(-s * .34, s * .28); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(s * .24, 0); c.lineTo(s * .24, -s * .58); c.stroke();
  c.restore();
  if (lampOn) glow(c, x + s * .24, y - s * .58, s * .42, 'rgba(255,220,130,A)', .85);
  c.beginPath(); c.arc(x + s * .24, y - s * .58, Math.max(2, s * .04), 0, TAU);
  c.fillStyle = lampOn ? 'rgba(255,223,126,.95)' : 'rgba(160,168,175,.8)'; c.fill();
}
function moonGlow(c, x, y, r) {
  glow(c, x, y, r * 2.6, 'rgba(255,246,200,A)', .5);
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  c.fillStyle = 'rgba(253,243,196,.9)'; c.fill();
}
function rainLines(c, w, h, t, n) {
  c.save(); c.strokeStyle = 'rgba(190,220,245,.45)'; c.lineWidth = 1.6; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = ((i * 173.3 + t * 240) % (w + 60)) - 30;
    const y = (i * 97.7 + t * 560) % (h + 40) - 20;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y + 18); c.stroke();
  }
  c.restore();
}
function crabHint(c, x, y, s, walk) {
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(255,170,120,.9)'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = Math.sin(walk * TAU + i * 2) * s * .12;
    c.beginPath(); c.moveTo(-s * .3, s * .1); c.lineTo(-s * .6, s * .34 + ph); c.stroke();
    c.beginPath(); c.moveTo(s * .3, s * .1); c.lineTo(s * .6, s * .34 - ph); c.stroke();
  }
  c.beginPath(); c.ellipse(0, 0, s * .42, s * .3, 0, 0, TAU); c.stroke();
  for (const dir of [-1, 1]) {
    c.beginPath(); c.arc(dir * s * .55, -s * .3, s * .18, 0, TAU); c.stroke();
  }
  c.restore();
}
function shellHint(c, x, y, s, hue) {
  c.save(); c.translate(x, y);
  c.strokeStyle = hue; c.lineWidth = 2;
  c.beginPath(); c.arc(0, s * .4, s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(0, s * .4);
    c.lineTo(Math.sin(i * .42) * s, s * .4 - Math.cos(i * .42) * s); c.stroke();
  }
  c.restore();
}

// ---------- actions ----------
// Everything lives in the bottom water strip or a corner, small and light.
// p = progress through the spoken line (0..1), t = seconds (motion phase).
function act(c, w, h, name, p, t) {
  const s = Math.min(w, h);
  const bob = Math.sin(t * 2.2) * s * .01;
  const water = h * .9; // baseline for bottom-strip effects
  switch (name) {
    case 'debrisDrift': {
      waveLines(c, w, h, .88, t, 3);
      for (let i = 0; i < 3; i++) {
        const x = w * (.18 + i * .3) + Math.sin(t * .7 + i * 2) * w * .025 + p * w * .04;
        const y = water + Math.sin(t * 2 + i * 1.7) * 4;
        c.strokeStyle = 'rgba(255,230,200,.8)'; c.lineWidth = 2;
        c.beginPath(); c.arc(x, y, s * .03, 0, TAU); c.stroke();
        ripple(c, x, y + 4, s * .06, .35);
      }
      break;
    }
    case 'boardDriftIn': case 'boardBob': {
      waveLines(c, w, h, .9, t, 3);
      const x = lerp(w * .2, w * .5, ease(p));
      boardHint(c, x, water + bob, s * .2, Math.sin(t * 1.6) * .04);
      ripples(c, x, water + s * .07, t, s * .16);
      break;
    }
    case 'boardRise': case 'boardGrid': {
      waveLines(c, w, h, .92, t, 3);
      const y = lerp(h * .94, h * .84, ease(p)) + bob;
      boardHint(c, w * .5, y, s * .24, 0);
      ripples(c, w * .5, h * .93, t, s * .18);
      break;
    }
    case 'barnacles': {
      waveLines(c, w, h, .92, t, 3);
      boardHint(c, w * .5, h * .86 + bob, s * .24, Math.sin(t * 1.4) * .03);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.13;
        const bx = w * .5 + Math.cos(a) * s * .1;
        const by = h * .86 + Math.sin(a) * s * .06 + bob;
        c.beginPath(); c.arc(bx, by, s * .016, 0, TAU);
        c.strokeStyle = 'rgba(230,238,230,.9)'; c.lineWidth = 1.8; c.stroke();
        c.beginPath(); c.arc(bx, by, s * .007, 0, TAU);
        c.fillStyle = 'rgba(200,210,200,.8)'; c.fill();
      }
      break;
    }
    case 'netLift': {
      waveLines(c, w, h, .92, t, 3);
      const y = lerp(h * .9, h * .8, ease(p));
      c.strokeStyle = 'rgba(255,230,200,.75)'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(w * .88, h * .68); c.lineTo(w * .56, y - s * .05); c.stroke();
      c.strokeStyle = 'rgba(230,245,240,.6)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(w * .5, y, s * .16, s * .07, 0, 0, TAU); c.stroke();
      boardHint(c, w * .5, y, s * .22, Math.sin(t * 2) * .04);
      ripples(c, w * .5, h * .93, t, s * .16);
      break;
    }
    case 'boardFlip': {
      waveLines(c, w, h, .92, t, 3);
      boardHint(c, w * .5, h * .86 + bob, s * .24, 0, ease(p));
      ripples(c, w * .5, h * .93, t, s * .18);
      break;
    }
    case 'carveGlow': case 'carveText': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .88, s * .26, 0, 1);
      c.save();
      c.fillStyle = 'rgba(255,233,168,.95)';
      c.shadowColor = 'rgba(255,210,110,.9)'; c.shadowBlur = 8;
      c.font = 'bold ' + Math.round(s * .045) + 'px sans-serif';
      c.textAlign = 'center';
      const text = name === 'carveText' ? '燈亮最重要' : '贏我一局，燈塔就亮';
      const shown = text.slice(0, Math.max(1, Math.round(text.length * ease(p))));
      c.fillText(shown, w * .5, h * .895);
      c.restore();
      break;
    }
    case 'lighthouseDark': case 'lighthouseLocked': case 'lighthouseHope': {
      waveLines(c, w, h, .92, t, 3);
      // just a faint point at the top-right corner where the tower stands
      const lit = name === 'lighthouseHope' ? .35 + .25 * Math.sin(t * 2) : .12;
      glow(c, w * .88, h * .1, s * .14, 'rgba(255,240,180,A)', Math.max(0, lit));
      if (name === 'lighthouseLocked') {
        c.save(); c.strokeStyle = 'rgba(255,214,120,.85)'; c.lineWidth = 2.2;
        const x = w * .88, y = h * .16, r = s * .035;
        c.beginPath(); c.arc(x, y - r * .4, r * .7, Math.PI, TAU); c.stroke();
        c.strokeRect(x - r, y - r * .4, r * 2, r * 1.5);
        c.restore();
      }
      break;
    }
    case 'lighthouseOn': {
      waveLines(c, w, h, .92, t, 3);
      beam(c, w * .88, h * .1, Math.PI * .92 + Math.sin(t * .7) * .5,
        s * 1.15, ease(Math.min(1, p * 2)));
      break;
    }
    case 'beamBoatIn': case 'boatHome': {
      waveLines(c, w, h, .92, t, 3);
      beam(c, w * .88, h * .1, Math.PI * .95 + Math.sin(t * .7) * .35, s * 1.1, 1);
      const bx = lerp(w * .16, w * .56, ease(p));
      boatHint(c, bx, water + bob, s * .2, Math.sin(t * 1.8) * .05, true);
      ripples(c, bx, water + s * .06, t, s * .13);
      break;
    }
    case 'boatRock': case 'boatLost': case 'boatCircle': {
      waveLines(c, w, h, .92, t, name === 'boatRock' ? 3 : 5);
      const cx = name === 'boatCircle' ? w * .42 + Math.cos(t * .9) * w * .16 : w * .42;
      const cy = water + (name === 'boatCircle' ? Math.sin(t * .9) * h * .03 : bob);
      boatHint(c, cx, cy, s * .21, Math.sin(t * 2.1) * .08,
        name === 'boatRock' ? true : Math.sin(t * 5) > -.2);
      ripples(c, cx, cy + s * .07, t, s * .14);
      break;
    }
    case 'stormWaves': case 'rainComing': {
      waveLines(c, w, h, .9, t, 6);
      rainLines(c, w, h, t, name === 'stormWaves' ? 34 : 16);
      boatHint(c, w * .4, water + Math.sin(t * 2.6) * 5, s * .2,
        Math.sin(t * 2.6) * .1, true);
      break;
    }
    case 'boardCarry': case 'boardPlaceDoor': {
      waveLines(c, w, h, .94, t, 2, 2);
      const x = lerp(w * .24, w * .6, ease(p));
      boardHint(c, x, h * .88 + Math.abs(Math.sin(t * 5)) * -s * .012,
        s * .2, Math.sin(t * 5) * .04);
      if (name === 'boardPlaceDoor')
        beam(c, w * .88, h * .1, Math.PI * .92 + Math.sin(t * .7) * .4, s * 1.05, 1);
      break;
    }
    case 'moonRise': case 'moonPull': {
      moonGlow(c, w * .84, lerp(h * .3, h * .14, ease(p)), s * .045);
      waveLines(c, w, h, .92, t, 2);
      if (name === 'moonPull') {
        c.save(); c.strokeStyle = 'rgba(255,240,180,.7)'; c.lineWidth = 2; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const x = w * (.3 + i * .18), y = h * (.8 - ((t * .25 + i * .33) % 1) * .22);
          c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x, y);
          c.lineTo(x - 5, y + 7); c.moveTo(x, y); c.lineTo(x + 5, y + 7); c.stroke();
        }
        c.restore();
      }
      break;
    }
    case 'wavesCalm': case 'wavesListen': case 'wavesPush': {
      const amp = name === 'wavesCalm' ? lerp(6, 1.5, ease(p))
        : name === 'wavesPush' ? 6 : 3.5 + Math.sin(t * 1.4) * 2;
      waveLines(c, w, h, .86, t, amp, 4);
      break;
    }
    case 'turtleRise': case 'turtleEyes': case 'turtleTalk':
    case 'turtleSurprise': case 'turtleStare': {
      waveLines(c, w, h, .93, t, 3);
      const rise = name === 'turtleRise' ? ease(p) : 1;
      const talk = name === 'turtleTalk' ? Math.sin(t * 6) * s * .012 : 0;
      const startle = name === 'turtleSurprise'
        ? -Math.sin(clamp01(p * 2) * Math.PI) * s * .03 : 0;
      const tx = lerp(w * .3, w * .46, rise);
      const ty = lerp(h * .97, h * .9, rise) + bob + startle;
      turtleHint(c, tx, ty, s * .26, talk, t * .5);
      ripples(c, tx, h * .94, t, s * .2);
      break;
    }
    case 'piecesMeet': case 'pieceReady': case 'pieceThink': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .9, s * .26, 0);
      const d = name === 'piecesMeet' ? lerp(s * .1, s * .035, ease(p)) : s * .08;
      const hover = name === 'pieceReady' ? Math.abs(Math.sin(t * 3)) * s * .03 : 0;
      pieceDot(c, w * .5 - d, h * .9, s * .028, false, hover);
      pieceDot(c, w * .5 + d, h * .9, s * .028, true, 0);
      break;
    }
    case 'placeBoard': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, lerp(h * .8, h * .9, ease(p)), s * .26,
        Math.sin(t * 2) * .02 * (1 - p));
      ripples(c, w * .5, h * .94, t, s * .16 * ease(p));
      break;
    }
    case 'windSway': {
      // sea-wind curves in the top corner, nothing over the face
      c.save(); c.strokeStyle = 'rgba(220,245,255,.65)'; c.lineWidth = 2.2;
      c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const y = h * (.1 + i * .07) + Math.sin(t * 3 + i * 1.6) * 4;
        const x0 = w * .06 + ((t * 60 + i * 90) % (w * .4));
        c.beginPath(); c.moveTo(x0, y);
        c.quadraticCurveTo(x0 + s * .14, y - s * .05, x0 + s * .28, y);
        c.stroke();
      }
      c.restore();
      waveLines(c, w, h, .92, t, 3);
      break;
    }
    case 'slowPiece': case 'pieceWait': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .9, s * .26, 0);
      pieceDot(c, lerp(w * .4, w * .46, ease(p)), h * .9, s * .028, false,
        Math.sin(clamp01(p) * Math.PI) * s * .05);
      pieceDot(c, w * .6, h * .87, s * .028, true, 0);
      break;
    }
    case 'pieceCapture': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .9, s * .26, 0);
      for (let i = 0; i < 3; i++) {
        const q = clamp01(p * 3 - i);
        if (q < 1) pieceDot(c, w * (.55 + i * .05), h * .87, s * .025, true, q * s * .06);
      }
      pieceDot(c, lerp(w * .4, w * .62, ease(p)), h * .87, s * .03, false,
        Math.sin(clamp01(p) * Math.PI) * s * .045);
      break;
    }
    case 'pieceFollow': case 'stepForward': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .9, s * .26, 0);
      const adv = name === 'stepForward' ? ease(p) : Math.sin(p * Math.PI);
      pieceDot(c, w * .6 - adv * s * .06, h * .87, s * .028, true,
        Math.sin(clamp01(p) * Math.PI) * s * .03);
      pieceDot(c, w * .4 + adv * s * .08, h * .92, s * .028, false,
        Math.sin(clamp01(p) * Math.PI) * s * .05);
      break;
    }
    case 'vortexStart': case 'vortex': case 'vortexPull': {
      waveLines(c, w, h, .94, t, 2, 2);
      const cx = w * .5, cy = h * .88;
      c.save(); c.strokeStyle = 'rgba(160,220,245,.75)'; c.lineWidth = 2.2;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        for (let a = 0; a <= TAU * 1.6; a += .18) {
          const r = (a / (TAU * 1.6)) * s * .2;
          const x = cx + Math.cos(a + t * 2.6 + k * 2.1) * r;
          const y = cy + Math.sin(a + t * 2.6 + k * 2.1) * r * .4;
          a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
      }
      c.restore();
      for (let i = 0; i < 5; i++) {
        const a = t * 2.6 + i * 1.26;
        const r = Math.max(s * .035, s * (.2 - .13 * clamp01(p * 1.2 - i * .12)));
        pieceDot(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .4,
          s * .024, i % 2 === 0, 0);
      }
      break;
    }
    case 'tideOut': case 'tideIn': case 'tideInOut': case 'tideOutCrab': {
      const level = name === 'tideOut' || name === 'tideOutCrab'
        ? lerp(.84, .94, ease(p))
        : name === 'tideIn' ? lerp(.94, .84, ease(p))
        : .89 + Math.sin(p * TAU) * .05;
      waveLines(c, w, h, level, t, 3, 3);
      if (name === 'tideOutCrab')
        crabHint(c, lerp(w * .2, w * .6, ease(p)), h * .93, s * .06, t * 1.6);
      break;
    }
    case 'pieceFall': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .9, s * .26, 0);
      pieceDot(c, w * .5, h * .9, s * .03, false, 0);
      c.save(); c.translate(w * .5, h * .9); c.rotate(ease(p) * 1.35);
      c.beginPath(); c.arc(0, -s * .015, s * .03, 0, TAU);
      c.fillStyle = 'rgba(35,42,48,.75)'; c.fill(); c.restore();
      break;
    }
    case 'memoryLine': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .91, s * .24, 0);
      for (let i = 0; i < 5; i++) {
        const q = clamp01(p * 5 - i);
        if (q > 0) pieceDot(c, w * (.36 + i * .07),
          lerp(h * .8, h * .86, ease(q)), s * .024, i % 2 === 0, 0);
      }
      break;
    }
    case 'piecesEqual': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .9, s * .26, Math.sin(t * 1.2) * .01);
      for (let i = 0; i < 4; i++) {
        pieceDot(c, w * (.4 + i * .035), h * .87, s * .025, false, 0);
        pieceDot(c, w * (.52 + i * .035), h * .92, s * .025, true, 0);
      }
      break;
    }
    case 'queenToCenter': case 'queenDanger': {
      waveLines(c, w, h, .94, t, 2, 2);
      boardHint(c, w * .5, h * .9, s * .27, 0);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        pieceDot(c, w * .5 + Math.cos(a) * s * .1, h * .9 + Math.sin(a) * s * .05,
          s * .025, true, 0);
      }
      if (name === 'queenToCenter') {
        const q = ease(p);
        pieceDot(c, lerp(w * .32, w * .5, q), lerp(h * .96, h * .9, q), s * .036, false,
          Math.sin(q * Math.PI) * s * .09);
      } else {
        pieceDot(c, w * .5, h * .9, s * .036, false,
          Math.abs(Math.sin(t * 2.4)) * s * .008);
      }
      break;
    }
    case 'shellsPlace': {
      waveLines(c, w, h, .95, t, 2, 2);
      const hues = ['rgba(255,205,195,.9)', 'rgba(255,232,200,.9)',
        'rgba(205,228,250,.9)', 'rgba(255,215,228,.9)', 'rgba(220,240,210,.9)'];
      for (let i = 0; i < 5; i++) {
        const q = clamp01(p * 5 - i);
        if (q > 0) shellHint(c, w * (.3 + i * .1),
          lerp(h * .84, h * .94, ease(q)), s * .032, hues[i]);
      }
      break;
    }
    case 'constellation': {
      const pts = [[.16, .14], [.3, .08], [.44, .14], [.56, .07], [.68, .13], [.8, .08]];
      c.save();
      c.strokeStyle = 'rgba(255,244,190,.7)'; c.lineWidth = 1.8;
      c.beginPath();
      const upto = Math.max(1, Math.round(pts.length * ease(p)));
      pts.slice(0, upto).forEach(([fx, fy], i) =>
        i === 0 ? c.moveTo(w * fx, h * fy) : c.lineTo(w * fx, h * fy));
      c.stroke();
      for (const [fx, fy] of pts) {
        c.beginPath(); c.arc(w * fx, h * fy, 3, 0, TAU);
        c.fillStyle = 'rgba(255,243,176,.9)'; c.fill();
      }
      c.restore();
      turtleHint(c, w * .42, h * .91 + bob, s * .24, 0, t * .4);
      waveLines(c, w, h, .94, t, 2, 2);
      break;
    }

    case 'still': break; // explicit: no overlay for this line
    case 'steamBowl': {
      // bowl + rising steam, bottom corner (breakfast / ginger tea / grandma)
      const x = w * .5, y = h * .92;
      c.save(); c.strokeStyle = 'rgba(255,240,210,.9)'; c.lineWidth = 2.5; c.lineCap = 'round';
      c.beginPath(); c.arc(x, y - s * .03, s * .09, .15 * Math.PI, .85 * Math.PI); c.stroke();
      c.beginPath(); c.moveTo(x - s * .09, y - s * .03); c.lineTo(x + s * .09, y - s * .03); c.stroke();
      for (let i = -1; i <= 1; i++) {
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2;
        c.beginPath();
        const sx = x + i * s * .045;
        c.moveTo(sx, y - s * .07);
        c.quadraticCurveTo(sx + Math.sin(t * 3 + i) * 5, y - s * .13, sx, y - s * .19 - ease(p) * s * .03);
        c.stroke();
      }
      c.restore(); waveLines(c, w, h, .96, t, 1.5, 2); break;
    }
    case 'shellHold': {
      waveLines(c, w, h, .95, t, 2, 2);
      shellHint(c, w * .5, lerp(h * .98, h * .9, ease(p)), s * .07, 'rgba(255,205,195,.95)');
      glow(c, w * .5, h * .9, s * .16, 'rgba(255,220,180,A)', .35); break;
    }
    case 'bookMoon': {
      moonGlow(c, w * .82, h * .14, s * .04);
      c.save(); c.strokeStyle = 'rgba(255,240,210,.9)'; c.lineWidth = 2.2; c.lineJoin = 'round';
      const x = w * .5, y = h * .9, bw = s * .13, bh = s * .07;
      c.beginPath(); c.moveTo(x, y - bh); c.quadraticCurveTo(x - bw, y - bh * 1.4, x - bw, y);
      c.quadraticCurveTo(x - bw * .4, y - bh * .5, x, y); c.quadraticCurveTo(x + bw * .4, y - bh * .5, x + bw, y);
      c.quadraticCurveTo(x + bw, y - bh * 1.4, x, y - bh); c.stroke(); c.restore();
      waveLines(c, w, h, .96, t, 2, 2); break;
    }
    case 'flashlightBeam': {
      waveLines(c, w, h, .94, t, 2, 2);
      beam(c, w * .16, h * .86, -.35 + Math.sin(t * 1.5) * .18, s * .8, 1); break;
    }
    case 'sunrise': {
      const y = lerp(h * .34, h * .16, ease(p));
      glow(c, w * .82, y, s * .3, 'rgba(255,205,130,A)', .65);
      c.beginPath(); c.arc(w * .82, y, s * .045, 0, TAU);
      c.fillStyle = 'rgba(255,214,140,.95)'; c.fill();
      waveLines(c, w, h, .92, t, 2.5); break;
    }
    case 'walkHome': {
      waveLines(c, w, h, .95, t, 2, 2);
      c.save(); c.fillStyle = 'rgba(255,240,210,.85)';
      for (let i = 0; i < 5; i++) {
        const q = clamp01(p * 5 - i); if (!q) continue;
        c.beginPath(); c.ellipse(w * (.28 + i * .11), h * (.93 + (i % 2) * .025), s * .018, s * .01, .5, 0, TAU); c.fill();
      }
      c.restore(); break;
    }
    default: {
      waveLines(c, w, h, .92, t, 3);
      ripples(c, w * .5, h * .92, t, s * .16);
    }
  }
}

function draw(c, w, h, page, t, state) {
  state = state || {};
  c.clearRect(0, 0, w, h);
  if (!state.started || !(state.line >= 0)) return; // not read yet: clean picture
  const lines = ACTIONS[page];
  if (!lines || state.line >= lines.length) return; // never reuse the last action
  act(c, w, h, lines[state.line], clamp01(state.lineProgress ?? 0), t);
}
window.CHESS_SCENES = { draw };
})();
