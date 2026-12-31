// 深海棋盤 overlay animation — 80 pages x 5 lines, one named action per line.
// Rules (user): animate only while narration is playing (reader calls draw()
// only then; draw() also bails when not started / explicitly not speaking),
// the moving object matches the spoken line, sits where that object belongs
// in the picture (sea/board/beach/table along the bottom strip, moon/stars/
// clouds in a top corner, lighthouse lamp top-right, streetlight at the left
// edge) and never covers faces or the main picture: everything is a small
// translucent thin stroke / soft glow. No generic sparkle filler — a line
// with no suitable object is 'none' and stays completely still.
// draw(ctx, w, h, pageIndex0, tSeconds, state)
// state: {line, lineProgress (0..1 within the line), speaking, started}
(() => {
'use strict';
const TAU = Math.PI * 2;
const clamp01 = x => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
const ease = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, x) => a + (b - a) * x;

// One action per spoken line: ACTIONS[page0][line0], 80 x 5 = 400.
// Names are object+verb for that exact sentence (see animation-audit.md).
const ACTIONS = [
  ['alleySea','windowSeaWind','boatKnockPier','wavesCalm','lighthouseDark'], // 1 住在港邊的家
  ['ponytailSwing','gogglesGlint','none','tidePoolFish','raincoatRain'], // 2 高馬尾和蛙鏡
  ['porridgeSteam','porridgeFishEgg','porridgeSteam','footstepsSoft','raincoatHood'], // 3 阿嬤的早餐
  ['shellBox','shellRowNotes','noteWrite','tideOutShell','shellCenter'], // 4 貝殼收藏盒
  ['tideOutBeach','crabHide','tidePoolMirror','footstepsSoft','hermitCrab'], // 5 退潮的沙灘
  ['pieceReady','boardTerritory','pieceRush','pieceSurround','wavesPush'], // 6 最愛下圍棋
  ['pieceSurround','pieceRemove','none','pieceReady','pieceThink'], // 7 輸了也不服氣
  ['lighthouseDark','stormBreakLamp','boatSearchlight','lighthouseDark','sighSea'], // 8 熄了三年的燈塔
  ['beamMemory','boatSafeRoute','lighthouseDark','boatLost','boatHome'], // 9 阿嬤說的故事
  ['typhoonClouds','boatTieRope','signWind','debrisDrift','windowClose'], // 10 颱風要來了
  ['skyClean','debrisDrift','puddleStep','debrisDrift','shellPickStop'], // 11 颱風走後的早晨
  ['boardDriftIn','boardWeave','boardTouchShore','boardBob','sandEdge'], // 12 一塊棋盤漂來
  ['stoneTouch','boardBob','gridDot','boardBob','heartBeat'], // 13 石頭不會沉
  ['barnacles','seaweedGrid','barnacleOpen','boardBob','waveNudge'], // 14 黏著藤壺
  ['netLift','boardHeavyLift','boardBob','boardHeavyLift','raincoatDrips'], // 15 用撈網勾過來
  ['boardFlip','carveGlow','carveGlow','lighthouseHope','heartBeat'], // 16 背面的小字
  ['boardRunHome','carveGlow','legendBoard','boardBob','legendBoard'], // 17 抱回家給阿嬤看
  ['legendBoard','lockMechanism','lighthouseLocked','lighthouseLocked','boardRise'], // 18 五十年前的傳說
  ['boardLookLighthouse','beamMemory','boatSafeRoute','pieceReady','none'], // 19 望向老燈塔
  ['noteWrite','pierBoard','gingerTeaSteam','streetlightGlow','keySound'], // 20 跟阿嬤說好
  ['moonBoardCarry','placeBoard','wavesCalm','wavesCalm','searchlightSweep'], // 21 安靜的海面
  ['turtleRise','turtleSwimIn','turtleEyes','turtleTalk','turtleNod'], // 22 圓圓的腦袋
  ['turtleSeaweed','crabPeek','none','turtleSeaweed','turtleTalk'], // 23 殼上的海藻
  ['turtleTalk','lighthouseLocked','turtleTalk','lighthouseHope','boardHeavy'], // 24 守塔的阿龜
  ['lighthouseDark','stormBreakLamp','keyBoard','lighthouseLocked','lighthouseHope'], // 25 燈為什麼熄了
  ['pieceThink','dawnGlow','pieceReady','dawnGlow','turtleTalk'], // 26 輸了怎麼辦
  ['gridGlow','piecesAppear','shellPieces','piecesAppear','pieceReady'], // 27 棋子自己出現
  ['pieceThink','boardGrid','pieceRush','crabRun','pieceReady'], // 28 先看清楚再下
  ['windPonytailMoon','gingerTeaSip','turtleStare','pieceReady','moonBoardStart'], // 29 海風吹馬尾
  ['slowPiece','turtlePiecePlace','pieceClick','pieceSurround','wavesCalm'], // 30 阿龜的白棋
  ['pieceRush','pieceSurround','pieceCapture','pieceCapture','turtleSeaLook'], // 31 衝得很快
  ['turtleThink','tideOut','tideOut','tideOut','pieceWait'], // 32 阿龜慢慢想
  ['pieceThink','pieceBlocked','tidePiecesIn','pieceCapture','pieceThink'], // 33 不對勁的格子
  ['vortexStart','vortexPull','vortex','pieceCapture','vortexPull'], // 34 海裡的漩渦
  ['pieceRush','pieceBlocked','wavesPush','wavesPush','pieceRush'], // 35 越衝越被捲
  ['vortex','tideOut','tideIn','tideOut','vortexPull'], // 36 這叫潮汐陣
  ['pieceRemove','piecesCount','pieceWait','vortex','memoryLine'], // 37 第一局，輸了
  ['memoryLine','memoryLine','dawnStarsFade','turtleTalk','dawnGlow'], // 38 陪下棋到天亮
  ['boardRunHome','porridgeSteam','vortex','vortexPull','none'], // 39 回家跟阿嬤說
  ['sunriseGlow','boardSunDry','barnacleOpen','wavesCalm','tideOutBeach'], // 40 明天還要再來
  ['porridgeSteam','chopstickBoard','crabHide','crabWait','pieceThink'], // 41 睡醒先吃早餐
  ['shellPickSlow','tideOutShell','pieceWait','pieceThink','heartBeat'], // 42 阿嬤的海邊智慧
  ['tideOutBeach','crabHideEyes','crabWait','crabWait','crabHideEyes'], // 43 去看潮間帶
  ['moonPull','tideIn','tideOut','moonPull','cloudMoonHide'], // 44 月亮拉著海水
  ['tideInOut','tideChart','boatGrounding','boardGrid','notebookCopy'], // 45 一天兩次漲退
  ['shellBoard','shellConchPieces','pieceRetreat','pieceWait','shellBoard'], // 46 用貝殼排棋盤
  ['glassesBoard','slowPiece','handHoverPiece','pieceThink','slowPiece'], // 47 阿嬤陪她練習
  ['shellCenter','shellBoatHome','shellListen','luckyShell','pieceReady'], // 48 貝殼的故事
  ['bagBoard','packItems','noteWrite','streetlightGlow','footstepsSoft'], // 49 準備第二局
  ['turtleWait','moonShellGlint','turtleTalk','pieceWait','turtleSwimIn'], // 50 又見阿龜
  ['placeBoard','boardGrid','pieceGuard','wavesCalm','slowPiece'], // 51 第二局開始
  ['pieceRetreat','pieceFollow','tideIn','pieceGuard','piecesRow'], // 52 下得很慢
  ['tideOutCrab','pieceGuard','pieceFillLiberty','turtleTalk','crabWait'], // 53 退潮不搶
  ['vortexStart','vortexEscape','pieceGuard','wavesCalm','vortexEscape'], // 54 漩渦捲不到她
  ['piecesStandoff','piecesStandoff','moonRise','turtleTalk','pieceWait'], // 55 一步一步跟
  ['piecesEqual','piecesEqual','piecesCount','piecesEqual','turtleStare'], // 56 剩下一樣多
  ['piecesEqual','turtleSurprise','jumpJoy','lighthouseHope','stepForward'], // 57 五十年第一次平手
  ['pieceWait','stepForward','stepForward','pieceThink','heartBeat'], // 58 還差一步
  ['tengenCenter','tengenDanger','tengenCenter','tengenDanger','tengenCenter'], // 59 中央的空位
  ['windRise','turtleSeaLook','stormWaves','turtleTalk','wavesListen'], // 60 風變大了
  ['cloudMoonHide','raincoatBoardCarry','flashlightBeam','flashlightBeam','footstepsSoft'], // 61 第三天晚上
  ['waveSplashPier','boatRopeRock','streetlightSway','stormWaves','lighthouseDark'], // 62 浪拍碼頭
  ['boatFlash','boatCircle','reefDark','boatLost','boardHeavyLift'], // 63 港外的漁船
  ['captainShout','searchlightSweep','reefDark','boatLost','pieceReady'], // 64 船長的聲音
  ['handTremblePiece','boardBoatLook','pieceGuard','lighthouseHope','pieceThink'], // 65 第三局開始
  ['pieceThink','boatLost','stepForward','lighthouseHope','tengenCenter'], // 66 不能只想贏
  ['tengenCenter','tengenDanger','tengenCenter','tengenDanger','pieceThink'], // 67 最危險的一步
  ['tengenPlace','pieceClick','tengenLamp','turtleStare','tengenCenter'], // 68 天元一手
  ['turtleTalk','boatHome','lighthouseHope','lockOpen','gridGlowLines'], // 69 阿龜笑了
  ['keyTurn','lighthouseOn','beamSweep','lighthouseOn','lighthouseRain'], // 70 燈塔亮了
  ['boatHome','boatWaveThanks','searchlightOff','boatHome','lighthouseOn'], // 71 漁船進港了
  ['flashlightWalk','lighthouseOn','lighthouseOn','tengenCenter','heartBeat'], // 72 阿嬤也來了
  ['lighthouseOn','boatSafeRoute','wavesCalm','beamGreeting','shellBoxBeam'], // 73 每晚都亮
  ['fridayBoard','gingerTeaSteam','piecesMeet','turtleTalk','waitAndStep'], // 74 星期五的約定
  ['starBright','starDirection','starBoatRoute','starBright','starSteps'], // 75 看星星辨方向
  ['rainComing','wavesListen','waveRhythm','wavesListen','clothesLineRain'], // 76 聽浪猜天氣
  ['turtleTalk','lighthouseLocked','lighthouseDark','lighthouseOn','turtleTalk'], // 77 為什麼守五十年
  ['shellGift','tideOutShell','shellGift','wavesCalm','crabDownShell'], // 78 貝殼放在棋盤旁
  ['boardPlaceDoor','carveText','carveText','carveText','carveGlint'], // 79 新的刻痕
  ['lighthouseOn','turtleTalk','fridayBoard','turtleSwimAway','beamHomeAll'], // 80 新的守塔人
];

// ---------- light primitives (no opaque fills over the picture) ----------
function glow(c, x, y, r, color, alpha) {
  if (!(r > 0) || !(alpha > 0)) return;
  c.save(); c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(Math.min(1, alpha))));
  g.addColorStop(1, color.replace('A', '0'));
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.restore();
}
function waveLines(c, w, h, level, t, amp, rows) {
  c.save(); c.lineCap = 'round';
  for (let row = 0; row < (rows || 3); row++) {
    c.strokeStyle = 'rgba(210,240,255,' + Math.max(.08, .5 - row * .13) + ')';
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
  if (!(r > 0)) return;
  c.save();
  c.strokeStyle = 'rgba(220,245,255,' + clamp01(alpha) + ')'; c.lineWidth = 2;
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
  if (!(lit > 0)) return;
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
  c.strokeStyle = hue || 'rgba(255,205,195,.9)'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, s * .4, s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(0, s * .4);
    c.lineTo(Math.sin(i * .42) * s, s * .4 - Math.cos(i * .42) * s); c.stroke();
  }
  c.restore();
}
function conchHint(c, x, y, s) { // spiral shell, distinct from fan shell
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(255,232,200,.92)'; c.lineWidth = 2;
  c.beginPath();
  for (let a = 0; a <= TAU * 1.8; a += .25) {
    const r = s * (0.12 + a / (TAU * 1.8) * .75);
    const px = Math.cos(a) * r, py = Math.sin(a) * r * .8;
    a === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
  }
  c.stroke(); c.restore();
}
function steam(c, x, y, s, t, n) { // wavy heat lines rising from food/drink
  c.save(); c.strokeStyle = 'rgba(255,244,220,.8)'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < (n || 3); i++) {
    const bx = x + (i - ((n || 3) - 1) / 2) * s * .5;
    const rise = ((t * .35 + i * .33) % 1);
    c.globalAlpha = .85 * (1 - rise * .6);
    c.beginPath();
    for (let k = 0; k <= 4; k++) {
      const yy = y - rise * s * .5 - k * s * .22;
      const xx = bx + Math.sin(k * 1.5 + t * 3 + i) * s * .1;
      k === 0 ? c.moveTo(xx, yy) : c.lineTo(xx, yy);
    }
    c.stroke();
  }
  c.restore();
}
function bowlHint(c, x, y, s) { // porridge bowl, bottom strip only
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(255,236,205,.92)'; c.lineWidth = 2.5; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, s, 0, Math.PI); c.stroke();
  c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke();
  c.beginPath(); c.moveTo(-s * .4, s * .92); c.lineTo(s * .4, s * .92); c.stroke();
  c.strokeStyle = 'rgba(255,220,170,.75)';
  c.beginPath(); c.ellipse(0, -s * .04, s * .72, s * .16, 0, 0, TAU); c.stroke();
  c.restore();
}
function thermosHint(c, x, y, s) { // ginger-tea bottle
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(190,235,220,.92)'; c.lineWidth = 2.4; c.lineJoin = 'round';
  c.strokeRect(-s * .42, -s * .5, s * .84, s * 1.25);
  c.beginPath(); c.moveTo(-s * .3, -s * .5); c.lineTo(-s * .3, -s * .78);
  c.lineTo(s * .3, -s * .78); c.lineTo(s * .3, -s * .5); c.stroke();
  c.strokeStyle = 'rgba(255,205,140,.85)';
  c.beginPath(); c.moveTo(-s * .42, s * .05);
  c.quadraticCurveTo(0, -s * .12, s * .42, s * .05); c.stroke();
  c.restore();
}
function soundArcs(c, x, y, s, t) {
  c.save(); c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const q = (t * .8 + i / 3) % 1;
    c.globalAlpha = .85 * (1 - q);
    c.beginPath(); c.arc(x, y, s * (.35 + q * .9), -0.9, 0.9); c.stroke();
  }
  c.restore();
}
function heartHint(c, x, y, s, t) {
  const k = 1 + Math.sin(t * 5) * .1;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.strokeStyle = 'rgba(255,170,180,.9)'; c.lineWidth = 2.4; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(0, s * .7);
  c.bezierCurveTo(-s * 1.1, -s * .05, -s * .55, -s * .85, 0, -s * .3);
  c.bezierCurveTo(s * .55, -s * .85, s * 1.1, -s * .05, 0, s * .7);
  c.stroke(); c.restore();
}
function starHint(c, x, y, s, tw) {
  c.save(); c.strokeStyle = 'rgba(255,244,190,.95)'; c.lineWidth = 2.2; c.lineCap = 'round';
  const r = s * (1 + Math.sin(tw * 4) * .15);
  c.beginPath();
  c.moveTo(x, y - r); c.lineTo(x, y + r);
  c.moveTo(x - r * .7, y); c.lineTo(x + r * .7, y);
  c.moveTo(x - r * .45, y - r * .45); c.lineTo(x + r * .45, y + r * .45);
  c.moveTo(x + r * .45, y - r * .45); c.lineTo(x - r * .45, y + r * .45);
  c.stroke(); c.restore();
  glow(c, x, y, s * 2.2, 'rgba(255,240,180,A)', .55);
}
function cloudHint(c, x, y, s, drift) {
  c.save(); c.translate(x + drift, y);
  c.strokeStyle = 'rgba(215,228,242,.8)'; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath();
  c.arc(-s * .5, s * .12, s * .42, Math.PI * .6, Math.PI * 1.55);
  c.arc(0, -s * .12, s * .55, Math.PI * 1.05, Math.PI * 1.95);
  c.arc(s * .55, s * .12, s * .4, Math.PI * 1.45, Math.PI * .45);
  c.stroke(); c.restore();
}
function chartHint(c, x, y, s, p, notebook) { // tide chart / notebook, bottom-right
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(255,244,215,.92)'; c.lineWidth = 2.2; c.lineJoin = 'round';
  c.strokeRect(-s * .75, -s * .55, s * 1.5, s * 1.1);
  if (notebook) { c.beginPath(); c.moveTo(-s * .75, -s * .55); c.lineTo(-s * .75, s * .55); c.stroke(); }
  c.strokeStyle = 'rgba(140,210,245,.95)';
  c.beginPath();
  const upto = Math.max(.08, ease(p));
  for (let i = 0; i <= 20; i++) {
    const fx = i / 20; if (fx > upto) break;
    const px = -s * .6 + fx * s * 1.2;
    const py = Math.sin(fx * TAU * 2) * s * .3; // two tides a day
    i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
  }
  c.stroke();
  c.strokeStyle = 'rgba(255,220,160,.8)';
  for (let i = 0; i < 4; i++) {
    c.beginPath(); c.moveTo(-s * .6 + i * s * .4, s * .42);
    c.lineTo(-s * .6 + i * s * .4, s * .52); c.stroke();
  }
  c.restore();
}
function flashlightHint(c, x, y, s, angle, lit) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.strokeStyle = 'rgba(255,230,180,.92)'; c.lineWidth = 2.4; c.lineJoin = 'round';
  c.strokeRect(-s * .55, -s * .16, s * .7, s * .32);
  c.beginPath(); c.moveTo(s * .15, -s * .16); c.lineTo(s * .38, -s * .3);
  c.lineTo(s * .38, s * .3); c.lineTo(s * .15, s * .16); c.stroke();
  c.restore();
  if (lit) beam(c, x + Math.cos(angle) * s * .4, y + Math.sin(angle) * s * .4, angle, s * 3.2, .8);
}
function streetlightHint(c, x, yTop, hgt, sway, lit) { // left edge only
  c.save(); c.translate(x, yTop); c.rotate(sway || 0);
  c.strokeStyle = 'rgba(255,236,195,.85)'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, hgt); c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(hgt * .22, -hgt * .06, hgt * .34, hgt * .04); c.stroke();
  c.restore();
  const lx = x + Math.cos(sway || 0) * hgt * .34, ly = yTop + hgt * .04;
  if (lit) glow(c, lx, ly, hgt * .42, 'rgba(255,226,150,A)', .75);
  c.beginPath(); c.arc(lx, ly, 4, 0, TAU);
  c.fillStyle = lit ? 'rgba(255,230,160,.95)' : 'rgba(170,178,185,.8)'; c.fill();
}
function keyHint(c, x, y, s, turn) {
  c.save(); c.translate(x, y); c.rotate(turn || 0);
  c.strokeStyle = 'rgba(255,218,130,.95)'; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.arc(-s * .45, 0, s * .34, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(-s * .12, 0); c.lineTo(s * .75, 0); c.stroke();
  c.beginPath(); c.moveTo(s * .5, 0); c.lineTo(s * .5, s * .34);
  c.moveTo(s * .75, 0); c.lineTo(s * .75, s * .42); c.stroke();
  c.restore();
}
function lockHint(c, x, y, s, open) {
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(255,214,120,.9)'; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath();
  if (open > .5) c.arc(s * .25, -s * .35, s * .55, Math.PI * .95, TAU * .92);
  else c.arc(0, -s * .35, s * .55, Math.PI, TAU);
  c.stroke();
  c.strokeRect(-s * .75, -s * .35, s * 1.5, s * 1.15);
  c.beginPath(); c.arc(0, s * .18, s * .16, 0, TAU); c.stroke();
  c.restore();
}
function reefHint(c, x, y, s) {
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(190,205,215,.9)'; c.lineWidth = 2.4; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-s, s * .35); c.lineTo(-s * .45, -s * .4); c.lineTo(-s * .1, s * .05);
  c.lineTo(s * .3, -s * .55); c.lineTo(s * .85, s * .35); c.closePath(); c.stroke();
  c.restore();
}
function footprints(c, x, y, s, p, soft) {
  c.save(); c.strokeStyle = 'rgba(255,232,200,' + (soft ? .65 : .9) + ')'; c.lineWidth = 2;
  const n = Math.max(1, Math.round(4 * ease(p)));
  for (let i = 0; i < n; i++) {
    const px = x + i * s * 1.15, py = y + (i % 2 ? -s * .45 : s * .1);
    c.beginPath(); c.ellipse(px, py, s * .42, s * .62, .25, 0, TAU); c.stroke();
  }
  c.restore();
}
function fishHint(c, x, y, s, dir) {
  c.save(); c.translate(x, y); c.scale(dir || 1, 1);
  c.strokeStyle = 'rgba(170,225,250,.92)'; c.lineWidth = 2.2; c.lineJoin = 'round';
  c.beginPath(); c.ellipse(0, 0, s, s * .45, 0, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(-s * .9, 0); c.lineTo(-s * 1.45, -s * .5);
  c.lineTo(-s * 1.45, s * .5); c.closePath(); c.stroke();
  c.beginPath(); c.arc(s * .5, -s * .1, s * .1, 0, TAU);
  c.fillStyle = 'rgba(230,248,255,.9)'; c.fill();
  c.restore();
}
function raincoatHint(c, x, y, s, hood) { // yellow coat outline, bottom corner
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(255,214,70,.92)'; c.lineWidth = 2.6; c.lineJoin = 'round';
  c.beginPath();
  c.arc(0, -s * .55, s * .42, Math.PI, TAU);
  c.lineTo(s * .62, s * .75); c.lineTo(-s * .62, s * .75); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(0, -s * .95); c.lineTo(0, s * .75); c.stroke();
  if (hood) { c.beginPath(); c.arc(0, -s * .55, s * .58, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
  c.restore();
}
function windowHint(c, x, y, s, openAmt) { // left-edge window frame
  c.save(); c.translate(x, y);
  c.strokeStyle = 'rgba(255,240,210,.88)'; c.lineWidth = 2.4;
  c.strokeRect(-s * .6, -s * .8, s * 1.2, s * 1.6);
  c.beginPath(); c.moveTo(0, -s * .8); c.lineTo(0, s * .8);
  c.moveTo(-s * .6, 0); c.lineTo(s * .6, 0); c.stroke();
  if (openAmt > 0) {
    c.strokeStyle = 'rgba(190,235,250,.8)';
    c.beginPath(); c.moveTo(s * .6, -s * .8);
    c.lineTo(s * (.6 + openAmt * .7), -s * .55);
    c.lineTo(s * (.6 + openAmt * .7), s * .55); c.lineTo(s * .6, s * .8); c.stroke();
  }
  c.restore();
}
function windCurves(c, w, h, t, yBase) {
  c.save(); c.strokeStyle = 'rgba(220,245,255,.65)'; c.lineWidth = 2.2; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const s = Math.min(w, h);
    const y = h * (yBase + i * .06) + Math.sin(t * 3 + i * 1.6) * 4;
    const x0 = w * .05 + ((t * 60 + i * 90) % (w * .38));
    c.beginPath(); c.moveTo(x0, y);
    c.quadraticCurveTo(x0 + s * .13, y - s * .05, x0 + s * .26, y);
    c.stroke();
  }
  c.restore();
}

// ---------- actions ----------
// Bottom strip = sea / board / beach / table; top corners = sky / lamp.
// p = progress through the spoken line (0..1), t = seconds (motion phase).
function act(c, w, h, name, p, t) {
  const s = Math.min(w, h);
  const bob = Math.sin(t * 2.2) * s * .01;
  const water = h * .9;
  const boardY = h * .9;
  const board = (x, y, size, tilt, flip) => boardHint(c, x == null ? w * .5 : x, y == null ? boardY : y, size || s * .26, tilt || 0, flip || 0);
  switch (name) {
    case 'none': return; // deliberately still
    // --- home / harbour / weather ---
    case 'alleySea': {
      waveLines(c, w, h, .92, t, 3);
      c.save(); c.strokeStyle = 'rgba(255,236,205,.8)'; c.lineWidth = 2.4; c.lineCap = 'round';
      for (const fx of [.12, .3]) { // narrow alley walls, left bottom
        c.beginPath(); c.moveTo(w * fx, h * .98); c.lineTo(w * (fx + .07), h * .8); c.stroke();
      }
      c.restore();
      boatHint(c, w * .68, water + bob, s * .18, Math.sin(t * 1.8) * .04, true);
      break;
    }
    case 'windowSeaWind': case 'windowClose': {
      windowHint(c, w * .13, h * .3, s * .11, name === 'windowSeaWind' ? ease(p) : 1 - ease(p));
      if (name === 'windowSeaWind') windCurves(c, w, h, t, .16);
      waveLines(c, w, h, .92, t, 3);
      boatHint(c, lerp(w * .72, w * .55, ease(p)), water + bob, s * .18, Math.sin(t * 1.8) * .04, true);
      break;
    }
    case 'boatKnockPier': {
      waveLines(c, w, h, .93, t, 2.5);
      c.save(); c.strokeStyle = 'rgba(255,226,190,.85)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(w * .62, h * .82); c.lineTo(w * .62, h * .98); c.stroke(); c.restore();
      const knock = Math.abs(Math.sin(t * 2.4)) * w * .035;
      boatHint(c, w * .42 + knock, water + bob, s * .2, Math.sin(t * 2.4) * .04, true);
      soundArcs(c, w * .63, h * .88, s * .05, t);
      break;
    }
    case 'ponytailSwing': case 'windPonytailMoon': {
      if (name === 'windPonytailMoon') { moonGlow(c, w * .85, h * .13, s * .042); waveLines(c, w, h, .93, t, 2.5); windCurves(c, w, h, t, .1); }
      c.save(); c.strokeStyle = 'rgba(90,60,45,.85)'; c.lineWidth = 4; c.lineCap = 'round';
      const sway = Math.sin(t * 4.2) * s * .07;
      c.beginPath(); c.moveTo(w * .16, h * .86);
      c.quadraticCurveTo(w * .16 + sway, h * .93, w * .16 + sway * 1.5, h * .985); c.stroke();
      c.fillStyle = 'rgba(255,150,170,.9)';
      c.beginPath(); c.arc(w * .16, h * .86, s * .02, 0, TAU); c.fill();
      c.restore();
      if (name === 'ponytailSwing') footprints(c, w * .3, h * .95, s * .028, p, false);
      break;
    }
    case 'gogglesGlint': {
      c.save(); c.translate(w * .16, h * .88);
      c.strokeStyle = 'rgba(140,220,250,.95)'; c.lineWidth = 2.8;
      for (const dx of [-1, 1]) { c.beginPath(); c.ellipse(dx * s * .055, 0, s * .05, s * .038, 0, 0, TAU); c.stroke(); }
      c.beginPath(); c.moveTo(-s * .11, 0); c.quadraticCurveTo(0, -s * .07, s * .11, 0); c.stroke();
      c.restore();
      glow(c, w * .16 + Math.sin(t * 3) * s * .05, h * .88, s * .09, 'rgba(190,240,255,A)', .7);
      waveLines(c, w, h, .95, t, 2, 2);
      break;
    }
    case 'raincoatRain': case 'raincoatHood': case 'raincoatDrips': {
      if (name === 'raincoatRain') rainLines(c, w, h, t, 20);
      raincoatHint(c, w * .18, h * .9, s * .09, name === 'raincoatHood');
      if (name === 'raincoatDrips') {
        c.save(); c.strokeStyle = 'rgba(180,225,250,.85)'; c.lineWidth = 2.2; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const q = (t * .7 + i * .25) % 1;
          const x = w * (.12 + i * .04), y = h * .95 + q * h * .04;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 7); c.stroke();
        }
        c.restore(); waveLines(c, w, h, .95, t, 2, 2);
      }
      break;
    }
    case 'porridgeSteam': case 'porridgeFishEgg': {
      bowlHint(c, w * .34, h * .92, s * .085);
      steam(c, w * .34, h * .9, s * .07, t, 3);
      if (name === 'porridgeFishEgg') {
        fishHint(c, w * .56, h * .93, s * .045, 1);
        c.save(); c.strokeStyle = 'rgba(255,240,215,.92)'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(w * .72, h * .93, s * .04, s * .05, 0, 0, TAU); c.stroke();
        c.beginPath(); c.arc(w * .72, h * .93, s * .018, 0, TAU);
        c.fillStyle = 'rgba(255,190,80,.9)'; c.fill(); c.restore();
      }
      break;
    }
    case 'gingerTeaSteam': case 'gingerTeaSip': {
      thermosHint(c, w * .78, h * .91, s * .075);
      steam(c, w * .78, h * .82, s * .055, t, 2);
      if (name === 'gingerTeaSip') glow(c, w * .78, h * .9, s * .14, 'rgba(255,214,150,A)', .45 + .2 * Math.sin(t * 2.5));
      waveLines(c, w, h, .96, t, 1.8, 2);
      break;
    }
    case 'shellBox': case 'shellRowNotes': case 'shellCenter': case 'shellBoxBeam': {
      const hues = ['rgba(255,205,195,.9)', 'rgba(255,232,200,.9)', 'rgba(205,228,250,.9)', 'rgba(255,215,228,.9)', 'rgba(220,240,210,.9)'];
      c.save(); c.strokeStyle = 'rgba(210,170,120,.9)'; c.lineWidth = 2.6; c.lineJoin = 'round';
      c.strokeRect(w * .28, h * .88, w * .44, h * .09);
      c.beginPath(); c.moveTo(w * .28, h * .88); c.lineTo(w * .34, h * .83);
      c.lineTo(w * .78, h * .83); c.lineTo(w * .72, h * .88); c.stroke(); c.restore();
      const n = name === 'shellCenter' ? 5 : Math.max(1, Math.round(5 * ease(p)));
      for (let i = 0; i < n; i++) {
        const big = name === 'shellCenter' && i === 2;
        shellHint(c, w * (.36 + i * .07), h * .905, s * (big ? .045 : .03), hues[i]);
        if (name === 'shellRowNotes') {
          c.save(); c.strokeStyle = 'rgba(255,250,235,.85)'; c.lineWidth = 1.8;
          c.strokeRect(w * (.36 + i * .07) - s * .022, h * .93, s * .044, s * .03); c.restore();
        }
      }
      if (name === 'shellCenter') glow(c, w * .5, h * .89, s * .11, 'rgba(255,230,190,A)', .55);
      if (name === 'shellBoxBeam') beam(c, w * .88, h * .1, Math.PI * .78 + Math.sin(t * .7) * .2, s * 1.05, 1);
      break;
    }
    case 'noteWrite': {
      c.save(); c.translate(w * .72, h * .91); c.rotate(-.06);
      c.strokeStyle = 'rgba(255,250,235,.92)'; c.lineWidth = 2.2;
      c.strokeRect(-s * .09, -s * .06, s * .18, s * .12);
      c.strokeStyle = 'rgba(120,150,180,.9)';
      const rows = Math.max(1, Math.round(3 * ease(p)));
      for (let i = 0; i < rows; i++) {
        c.beginPath(); c.moveTo(-s * .065, -s * .03 + i * s * .035);
        c.lineTo(s * .065 * ease(p), -s * .03 + i * s * .035); c.stroke();
      }
      c.restore();
      shellHint(c, w * .42, h * .93, s * .035);
      break;
    }
    case 'tideOutShell': case 'shellPickStop': case 'shellPickSlow': {
      waveLines(c, w, h, lerp(.86, .95, ease(p)), t, 2.5);
      const pick = name === 'tideOutShell' ? 0 : Math.sin(clamp01(p) * Math.PI);
      shellHint(c, w * .5, h * .93 - pick * s * .07, s * .04);
      if (name !== 'tideOutShell') ripple(c, w * .5, h * .95, s * (.05 + pick * .05), .5);
      if (name === 'shellPickSlow') footprints(c, w * .18, h * .96, s * .024, p, true);
      break;
    }
    case 'tideOutBeach': case 'tideOut': case 'tideIn': case 'tideInOut': case 'tideOutCrab': {
      const level = name === 'tideIn' ? lerp(.95, .85, ease(p))
        : name === 'tideInOut' ? .9 + Math.sin(p * TAU) * .05
        : lerp(.85, .95, ease(p));
      waveLines(c, w, h, level, t, 3, 3);
      if (name === 'tideOutBeach') { // wet sand sheen strip below the waterline
        c.save(); c.strokeStyle = 'rgba(255,236,200,.55)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(w * .08, h * .97); c.lineTo(w * .92, h * .97); c.stroke(); c.restore();
      }
      if (name === 'tideOutCrab') crabHint(c, lerp(w * .22, w * .62, ease(p)), h * .93, s * .055, t * 1.6);
      break;
    }
    case 'crabHide': case 'crabHideEyes': case 'crabWait': case 'crabRun': case 'crabPeek': case 'crabDownShell': {
      waveLines(c, w, h, .95, t, 2, 2);
      if (name === 'crabPeek' || name === 'crabDownShell') {
        turtleHint(c, w * .44, h * .92 + bob, s * .24, 0, t * .4);
        const cx = name === 'crabPeek' ? w * .44 : lerp(w * .44, w * .68, ease(p));
        const cy = name === 'crabPeek' ? h * .845 + Math.sin(t * 3) * 3 : lerp(h * .845, h * .94, ease(p));
        crabHint(c, cx, cy, s * .04, t * 1.8);
      } else {
        // burrow hole on the beach, crab slides in / waits / scurries
        c.save(); c.strokeStyle = 'rgba(230,205,170,.9)'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(w * .66, h * .945, s * .07, s * .028, 0, 0, TAU); c.stroke(); c.restore();
        const cx = name === 'crabRun' ? w * (.25 + ((t * .22) % .55))
          : name === 'crabWait' ? w * .66
          : lerp(w * .34, w * .66, ease(p));
        const sink = name === 'crabWait' ? .35 : ease(p) * .55;
        crabHint(c, cx, h * .925 + sink * s * .035, s * .055, name === 'crabWait' ? 0 : t * 1.8);
        if (name === 'crabHideEyes' || name === 'crabWait') {
          c.save(); c.fillStyle = 'rgba(40,30,25,.92)';
          for (const dx of [-.018, .018]) { c.beginPath(); c.arc(w * .66 + dx * s * 2.2, h * .905, 3, 0, TAU); c.fill(); }
          c.restore();
        }
      }
      break;
    }
    case 'tidePoolMirror': case 'tidePoolFish': {
      c.save(); c.strokeStyle = 'rgba(190,230,250,.9)'; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(w * .5, h * .93, s * .2, s * .055, 0, 0, TAU); c.stroke(); c.restore();
      if (name === 'tidePoolMirror') {
        glow(c, w * .5, h * .925, s * .17, 'rgba(170,220,255,A)', .5);
        c.save(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(w * .38, h * .925); c.lineTo(w * .62, h * .925); c.stroke(); c.restore();
      } else {
        fishHint(c, w * (.42 + Math.sin(t * 1.6) * .06), h * .93, s * .04, Math.cos(t * 1.6) >= 0 ? 1 : -1);
        fishHint(c, w * (.6 + Math.cos(t * 1.3) * .05), h * .945, s * .032, Math.sin(t * 1.3) >= 0 ? -1 : 1);
      }
      break;
    }
    case 'footstepsSoft': {
      waveLines(c, w, h, .96, t, 1.8, 2);
      footprints(c, w * .26, h * .94, s * .03, p, true);
      break;
    }
    case 'hermitCrab': {
      waveLines(c, w, h, .96, t, 1.8, 2);
      const x = lerp(w * .3, w * .62, ease(p));
      conchHint(c, x, h * .92, s * .05);
      c.save(); c.strokeStyle = 'rgba(255,170,120,.9)'; c.lineWidth = 2.2; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ph = Math.sin(t * 7 + i * 2) * s * .014;
        c.beginPath(); c.moveTo(x + s * .03, h * .94); c.lineTo(x + s * .075, h * .965 + ph); c.stroke();
      }
      c.restore();
      footprints(c, w * .16, h * .955, s * .022, p, true);
      break;
    }
    case 'sighSea': {
      waveLines(c, w, h, .92, t, lerp(4, 1.5, ease(p)), 3);
      windCurves(c, w, h, t * .6, .78);
      break;
    }
    case 'typhoonClouds': case 'cloudMoonHide': case 'skyClean': {
      if (name === 'skyClean') {
        glow(c, w * .16, h * .12, s * .2, 'rgba(255,238,180,A)', .6);
        c.beginPath(); c.arc(w * .16, h * .12, s * .04, 0, TAU);
        c.fillStyle = 'rgba(255,240,190,.92)'; c.fill();
        waveLines(c, w, h, .92, t, 2.5);
      } else {
        moonGlow(c, w * .84, h * .13, s * .04);
        const drift = name === 'typhoonClouds' ? Math.sin(t * 1.4) * s * .05 : lerp(-s * .22, 0, ease(p));
        cloudHint(c, w * .8, h * .13, s * .11, drift);
        if (name === 'typhoonClouds') { cloudHint(c, w * .45, h * .1, s * .13, -drift); windCurves(c, w, h, t, .2); waveLines(c, w, h, .92, t, 5); }
      }
      break;
    }
    case 'boatTieRope': case 'boatRopeRock': {
      waveLines(c, w, h, .93, t, name === 'boatRopeRock' ? 5 : 3);
      const bx = w * .42, by = water + Math.sin(t * 2.4) * (name === 'boatRopeRock' ? 6 : 3);
      boatHint(c, bx, by, s * .2, Math.sin(t * 2.4) * .07, true);
      c.save(); c.strokeStyle = 'rgba(255,230,190,.9)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(bx + s * .08, by - s * .02);
      c.quadraticCurveTo(w * .66, by - s * .1 - Math.sin(t * 2.4) * 4, w * .78, h * .84); c.stroke();
      c.beginPath(); c.moveTo(w * .78, h * .82); c.lineTo(w * .78, h * .97); c.stroke(); c.restore();
      break;
    }
    case 'signWind': case 'windRise': {
      windCurves(c, w, h, t * 1.6, .12);
      if (name === 'signWind') {
        c.save(); c.translate(w * .8, h * .86); c.rotate(Math.sin(t * 7) * .14);
        c.strokeStyle = 'rgba(255,236,200,.9)'; c.lineWidth = 2.6;
        c.strokeRect(-s * .09, -s * .07, s * .18, s * .09);
        c.beginPath(); c.moveTo(0, s * .02); c.lineTo(0, s * .14); c.stroke(); c.restore();
      }
      waveLines(c, w, h, .9, t, 6, 4);
      break;
    }
    case 'debrisDrift': {
      waveLines(c, w, h, .9, t, 3);
      for (let i = 0; i < 3; i++) { // float ball, crate, rope coil
        const x = w * (.18 + i * .3) + Math.sin(t * .7 + i * 2) * w * .025 + p * w * .03;
        const y = water + Math.sin(t * 2 + i * 1.7) * 4;
        c.save(); c.strokeStyle = 'rgba(255,230,200,.85)'; c.lineWidth = 2.2;
        if (i === 0) { c.beginPath(); c.arc(x, y, s * .032, 0, TAU); c.stroke();
          c.beginPath(); c.moveTo(x - s * .032, y); c.lineTo(x + s * .032, y); c.stroke(); }
        else if (i === 1) { c.strokeRect(x - s * .04, y - s * .03, s * .08, s * .06);
          c.beginPath(); c.moveTo(x - s * .04, y - s * .03); c.lineTo(x + s * .04, y + s * .03); c.stroke(); }
        else { c.beginPath(); c.ellipse(x, y, s * .045, s * .02, .3, 0, TAU); c.stroke();
          c.beginPath(); c.moveTo(x + s * .04, y); c.quadraticCurveTo(x + s * .09, y + s * .03, x + s * .12, y - s * .01); c.stroke(); }
        c.restore();
        ripple(c, x, y + 5, s * .06, .35);
      }
      break;
    }
    case 'puddleStep': {
      raincoatHint(c, w * .3, h * .88, s * .075, false);
      for (let i = 0; i < 3; i++) {
        const x = w * (.42 + i * .16);
        c.save(); c.strokeStyle = 'rgba(190,230,250,.85)'; c.lineWidth = 2.2;
        c.beginPath(); c.ellipse(x, h * .95, s * .07, s * .02, 0, 0, TAU); c.stroke(); c.restore();
        if (ease(p) > i / 3) ripples(c, x, h * .95, t + i, s * .08);
      }
      footprints(c, w * .36, h * .93, s * .026, p, false);
      break;
    }
    // --- board in the sea / at home ---
    case 'boardDriftIn': case 'boardBob': case 'boardWeave': case 'boardTouchShore': {
      waveLines(c, w, h, .92, t, 3);
      let x = w * .5;
      if (name === 'boardDriftIn') x = lerp(w * .18, w * .5, ease(p));
      if (name === 'boardWeave') {
        x = lerp(w * .2, w * .58, ease(p));
        c.save(); c.strokeStyle = 'rgba(255,230,200,.8)'; c.lineWidth = 2.2;
        c.beginPath(); c.arc(w * .38, h * .94, s * .03, 0, TAU); c.stroke();
        c.strokeRect(w * .6, h * .92, s * .07, s * .05); c.restore();
      }
      if (name === 'boardTouchShore') {
        x = lerp(w * .34, w * .56, ease(p));
        c.save(); c.strokeStyle = 'rgba(255,236,200,.85)'; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(w * .7, h * .84); c.lineTo(w * .7, h * .98); c.stroke(); c.restore();
        if (p > .8) soundArcs(c, w * .7, h * .9, s * .04, t);
      }
      board(x, water + bob, s * .2, Math.sin(t * 1.6) * .04);
      ripples(c, x, water + s * .06, t, s * .15);
      break;
    }
    case 'boardRise': case 'boardGrid': {
      waveLines(c, w, h, .94, t, 2.5, 2);
      const y = name === 'boardRise' ? lerp(h * .96, h * .85, ease(p)) + bob : boardY;
      board(w * .5, y, s * .25, 0);
      if (name === 'boardGrid') glow(c, w * .5, boardY, s * .17, 'rgba(255,240,200,A)', .35);
      ripples(c, w * .5, h * .95, t, s * .16);
      break;
    }
    case 'stoneTouch': case 'sandEdge': case 'gridDot': {
      waveLines(c, w, h, .94, t, 2, 2);
      board(w * .5, boardY + bob, s * .24, Math.sin(t * 1.4) * .03);
      if (name === 'stoneTouch') ripples(c, w * .38, boardY, t, s * .09);
      if (name === 'sandEdge') {
        c.save(); c.fillStyle = 'rgba(255,232,190,.9)';
        for (let i = 0; i < 9; i++) {
          c.beginPath(); c.arc(w * (.39 + i * .028), boardY + s * .07 + Math.sin(i * 2.1) * 2, 2.2, 0, TAU); c.fill();
        } c.restore();
      }
      if (name === 'gridDot') {
        glow(c, w * .5, boardY, s * .08, 'rgba(255,240,190,A)', .8);
        c.beginPath(); c.arc(w * .5, boardY, 4, 0, TAU);
        c.fillStyle = 'rgba(255,244,200,.95)'; c.fill();
      }
      break;
    }
    case 'barnacles': case 'barnacleOpen': case 'seaweedGrid': {
      waveLines(c, w, h, .94, t, 2, 2);
      board(w * .5, boardY + bob, s * .24, Math.sin(t * 1.4) * .03);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.13;
        const bx = w * .5 + Math.cos(a) * s * .105;
        const by = boardY + Math.sin(a) * s * .062 + bob;
        const open = name === 'barnacleOpen' && i === 1 ? Math.sin(clamp01(p) * Math.PI) : .25;
        c.save(); c.strokeStyle = 'rgba(230,238,230,.92)'; c.lineWidth = 1.9;
        c.beginPath(); c.arc(bx, by, s * .017, 0, TAU); c.stroke();
        c.beginPath(); c.arc(bx, by, s * (.005 + open * .008), 0, TAU);
        c.fillStyle = 'rgba(200,215,200,.85)'; c.fill(); c.restore();
      }
      if (name === 'seaweedGrid') {
        c.save(); c.strokeStyle = 'rgba(130,220,150,.9)'; c.lineWidth = 2.4; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          c.beginPath(); c.moveTo(w * (.42 + i * .07), boardY + s * .05);
          c.quadraticCurveTo(w * (.44 + i * .07) + Math.sin(t * 3 + i) * 5, boardY - s * .02, w * (.41 + i * .07), boardY - s * .07);
          c.stroke();
        } c.restore();
      }
      break;
    }
    case 'netLift': {
      waveLines(c, w, h, .94, t, 2.5, 2);
      const y = lerp(h * .92, h * .82, ease(p));
      c.save(); c.strokeStyle = 'rgba(255,230,200,.8)'; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(w * .88, h * .68); c.lineTo(w * .57, y - s * .05); c.stroke();
      c.strokeStyle = 'rgba(230,245,240,.65)'; c.lineWidth = 1.7;
      c.beginPath(); c.ellipse(w * .5, y, s * .16, s * .07, 0, 0, TAU); c.stroke();
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(w * .5 + i * s * .06, y - s * .06); c.lineTo(w * .5 + i * s * .06, y + s * .06); c.stroke(); }
      c.restore();
      board(w * .5, y, s * .22, Math.sin(t * 2) * .04);
      ripples(c, w * .5, h * .95, t, s * .15);
      break;
    }
    case 'boardHeavyLift': case 'boardHeavy': case 'boardCarry': case 'boardRunHome':
    case 'raincoatBoardCarry': case 'boardLookLighthouse': case 'boardPlaceDoor': {
      waveLines(c, w, h, .96, t, 1.8, 2);
      const carry = name === 'boardRunHome' || name === 'boardCarry' || name === 'raincoatBoardCarry';
      const x = carry ? lerp(w * .26, w * .62, ease(p)) : w * .5;
      const lift = name === 'boardHeavyLift' ? Math.sin(clamp01(p) * Math.PI) * s * .05
        : name === 'boardHeavy' ? -ease(p) * s * .025 : Math.abs(Math.sin(t * 5)) * s * .012;
      board(x, h * .9 - lift, s * .21, Math.sin(t * (carry ? 5 : 1.6)) * .035);
      if (name === 'raincoatBoardCarry') raincoatHint(c, w * .18, h * .9, s * .075, false);
      if (name === 'boardRunHome') footprints(c, w * .2, h * .96, s * .024, p, false);
      if (name === 'boardLookLighthouse') glow(c, w * .88, h * .1, s * .13, 'rgba(255,240,180,A)', .18);
      if (name === 'boardPlaceDoor') beam(c, w * .88, h * .1, Math.PI * .92 + Math.sin(t * .7) * .4, s * 1.05, 1);
      break;
    }
    case 'waveNudge': {
      waveLines(c, w, h, .92, t, 3.5);
      const push = Math.sin(clamp01(p) * Math.PI) * w * .05;
      board(w * .48 + push, water + bob, s * .2, Math.sin(t * 2) * .05);
      ripples(c, w * .4, water + s * .05, t, s * .13);
      break;
    }
    case 'boardFlip': {
      waveLines(c, w, h, .94, t, 2, 2);
      board(w * .5, boardY + bob, s * .24, 0, ease(p));
      ripples(c, w * .5, h * .95, t, s * .16);
      break;
    }
    case 'carveGlow': case 'carveText': case 'carveGlint': {
      waveLines(c, w, h, .96, t, 1.8, 2);
      board(w * .5, h * .9, s * .27, 0, 1);
      c.save();
      c.fillStyle = 'rgba(255,233,168,.95)';
      c.shadowColor = 'rgba(255,210,110,.9)'; c.shadowBlur = 8;
      c.font = 'bold ' + Math.round(s * .042) + 'px sans-serif';
      c.textAlign = 'center';
      const text = name === 'carveGlow' ? '贏我一局，燈塔就亮' : '贏不贏不重要，燈亮最重要';
      const shown = name === 'carveGlint' ? text
        : text.slice(0, Math.max(1, Math.round(text.length * ease(p))));
      c.fillText(shown, w * .5, h * .905);
      c.restore();
      if (name === 'carveGlint') beam(c, w * .88, h * .1, Math.PI * .85 + Math.sin(t * .8) * .25, s, .9);
      break;
    }
    case 'legendBoard': {
      waveLines(c, w, h, .94, t, 2, 2);
      board(w * .42, boardY, s * .22, 0);
      turtleHint(c, w * .72, h * .92 + bob, s * .18, 0, t * .4);
      glow(c, w * .88, h * .1, s * .13, 'rgba(255,240,180,A)', .3 + .18 * Math.sin(t * 2));
      break;
    }
    case 'lockMechanism': case 'lighthouseLocked': case 'keyBoard': case 'lockOpen': case 'keyTurn': {
      waveLines(c, w, h, .95, t, 2, 2);
      if (name === 'lighthouseLocked') {
        glow(c, w * .88, h * .1, s * .13, 'rgba(255,240,180,A)', .14);
        lockHint(c, w * .88, h * .19, s * .038, 0);
      } else {
        board(w * .42, boardY, s * .23, 0);
        if (name === 'keyBoard') keyHint(c, w * .72, h * .9, s * .07, Math.sin(t * 2) * .12);
        else lockHint(c, w * .72, h * .9, s * .055, name === 'lockOpen' ? ease(p) : 0);
        if (name === 'keyTurn') keyHint(c, w * .72, h * .84, s * .06, ease(p) * 1.4);
        if (name === 'lockOpen' && p > .6) soundArcs(c, w * .78, h * .88, s * .04, t);
      }
      break;
    }
    case 'heartBeat': {
      board(w * .38, boardY, s * .2, 0);
      heartHint(c, w * .68, h * .9, s * .045, t);
      break;
    }
    case 'boardSunDry': {
      glow(c, w * .85, h * .12, s * .22, 'rgba(255,238,170,A)', .65);
      c.beginPath(); c.arc(w * .85, h * .12, s * .042, 0, TAU);
      c.fillStyle = 'rgba(255,240,190,.92)'; c.fill();
      windowHint(c, w * .14, h * .32, s * .1, .7);
      board(w * .5, boardY, s * .24, 0);
      steam(c, w * .5, h * .86, s * .05, t, 2);
      break;
    }
    case 'bagBoard': case 'packItems': {
      c.save(); c.translate(w * .4, h * .91);
      c.strokeStyle = 'rgba(190,220,245,.9)'; c.lineWidth = 2.6; c.lineJoin = 'round';
      c.strokeRect(-s * .11, -s * .07, s * .22, s * .14);
      c.beginPath(); c.arc(0, -s * .07, s * .07, Math.PI, TAU); c.stroke();
      c.restore();
      board(w * .4, h * .9, s * .17, Math.sin(t * 3) * .03);
      if (name === 'packItems') {
        shellHint(c, w * .62, h * .93, s * .035);
        thermosHint(c, w * .74, h * .91, s * .06);
        chartHint(c, w * .88, h * .91, s * .055, p, false);
      }
      break;
    }
    // --- lighthouse / boats ---
    case 'lighthouseDark': case 'lighthouseHope': {
      waveLines(c, w, h, .93, t, 2.8);
      const lit = name === 'lighthouseHope' ? .32 + .22 * Math.sin(t * 2) : .1;
      glow(c, w * .88, h * .1, s * .14, 'rgba(255,240,180,A)', Math.max(0, lit));
      reefHint(c, w * .8, h * .93, s * .07);
      break;
    }
    case 'stormBreakLamp': {
      waveLines(c, w, h, .9, t, 6, 4);
      rainLines(c, w, h, t, 26);
      const flicker = p < .55 ? (Math.sin(t * 17) > 0 ? .8 : .15) : .05;
      glow(c, w * .88, h * .1, s * .16, 'rgba(255,240,180,A)', flicker);
      reefHint(c, w * .78, h * .93, s * .08);
      break;
    }
    case 'lighthouseOn': case 'beamSweep': case 'beamMemory': case 'beamGreeting': case 'beamHomeAll': case 'lighthouseRain': {
      waveLines(c, w, h, .93, t, name === 'beamMemory' ? 2.2 : 3);
      if (name === 'lighthouseRain') rainLines(c, w, h, t, 18);
      const sweep = name === 'beamGreeting' ? Math.sin(t * 1.6) * .55 : Math.sin(t * .7) * .45;
      beam(c, w * .88, h * .1, Math.PI * .92 + sweep, s * 1.15,
        name === 'lighthouseOn' ? ease(Math.min(1, p * 2)) : name === 'beamMemory' ? .75 : 1);
      reefHint(c, w * .78, h * .94, s * .07);
      if (name === 'beamHomeAll') boatHint(c, w * .34, water + bob, s * .17, Math.sin(t * 1.8) * .04, true);
      break;
    }
    case 'boatSearchlight': case 'searchlightSweep': case 'searchlightOff': case 'boatFlash': {
      waveLines(c, w, h, .93, t, 3.5);
      const bx = w * .4, by = water + bob;
      const lamp = name === 'boatFlash' ? Math.sin(t * 6) > 0
        : name === 'searchlightOff' ? p < .5 : true;
      boatHint(c, bx, by, s * .2, Math.sin(t * 2) * .06, lamp);
      if (lamp && name !== 'boatFlash')
        beam(c, bx + s * .05, by - s * .12, -0.25 + Math.sin(t * 1.1) * .55, s * .85, .8);
      reefHint(c, w * .76, h * .94, s * .08);
      break;
    }
    case 'boatSafeRoute': case 'beamBoatIn': case 'boatHome': case 'boatWaveThanks': case 'shellBoatHome': {
      waveLines(c, w, h, .93, t, 2.8);
      beam(c, w * .88, h * .1, Math.PI * .95 + Math.sin(t * .7) * .35, s * 1.1, .95);
      const bx = lerp(w * .16, w * .54, ease(p));
      boatHint(c, bx, water + bob, s * .19, Math.sin(t * 1.8) * .05, true);
      reefHint(c, w * .78, h * .95, s * .06);
      if (name === 'boatWaveThanks') soundArcs(c, bx + s * .12, water - s * .1, s * .045, t);
      if (name === 'shellBoatHome') shellHint(c, w * .82, h * .93, s * .04);
      break;
    }
    case 'boatLost': case 'boatCircle': case 'reefDark': {
      waveLines(c, w, h, .92, t, 5);
      const cx = name === 'boatCircle' ? w * .42 + Math.cos(t * .9) * w * .15 : w * .4;
      const cy = water + (name === 'boatCircle' ? Math.sin(t * .9) * h * .028 : bob);
      boatHint(c, cx, cy, s * .2, Math.sin(t * 2.1) * .08, Math.sin(t * 5) > -.2);
      reefHint(c, w * .74, h * .94, s * .09);
      if (name === 'reefDark') glow(c, w * .88, h * .1, s * .12, 'rgba(255,240,180,A)', .08);
      ripples(c, cx, cy + s * .06, t, s * .13);
      break;
    }
    case 'stormWaves': case 'rainComing': case 'waveSplashPier': case 'waveRhythm': {
      const amp = name === 'waveRhythm' ? 3 + Math.abs(Math.sin(t * 3.2)) * 3.5 : 6;
      waveLines(c, w, h, .9, t, amp, 4);
      if (name === 'stormWaves' || name === 'rainComing')
        rainLines(c, w, h, t, name === 'stormWaves' ? 30 : 15);
      if (name === 'waveSplashPier' || name === 'waveRhythm') {
        c.save(); c.strokeStyle = 'rgba(255,226,190,.85)'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(w * .72, h * .8); c.lineTo(w * .72, h * .98); c.stroke();
        c.strokeStyle = 'rgba(210,240,255,.9)'; c.lineWidth = 2.2; c.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const q = (t * 1.1 + i * .2) % 1;
          const x = w * .72 + (i - 2) * s * .035;
          const y = h * .9 - Math.sin(q * Math.PI) * s * .13;
          c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x, y); c.stroke();
        }
        c.restore();
      } else boatHint(c, w * .4, water + Math.sin(t * 2.6) * 5, s * .19, Math.sin(t * 2.6) * .1, true);
      break;
    }
    case 'captainShout': {
      waveLines(c, w, h, .92, t, 5);
      boatHint(c, w * .38, water + bob, s * .2, Math.sin(t * 2.2) * .07, true);
      soundArcs(c, w * .5, h * .84, s * .06, t);
      break;
    }
    case 'boatGrounding': {
      const lvl = lerp(.86, .95, ease(p));
      waveLines(c, w, h, lvl, t, 3);
      const tilt = ease(p) * .16;
      boatHint(c, w * .45, h * (lvl + .015), s * .2, tilt, true);
      c.save(); c.strokeStyle = 'rgba(255,236,200,.8)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(w * .2, h * .97); c.lineTo(w * .72, h * .97); c.stroke(); c.restore();
      break;
    }
    case 'streetlightGlow': case 'streetlightSway': case 'pierBoard': {
      streetlightHint(c, w * .07, h * .16, h * .34, name === 'streetlightSway' ? Math.sin(t * 2.6) * .07 : 0, true);
      waveLines(c, w, h, .94, t, name === 'streetlightSway' ? 5 : 2.2, 2);
      if (name === 'pierBoard') board(w * .55, boardY, s * .23, 0);
      if (name === 'streetlightSway') { // lamp shadow dancing on the ground
        c.save(); c.strokeStyle = 'rgba(60,60,80,.45)'; c.lineWidth = 3; c.lineCap = 'round';
        const sx = w * .2 + Math.sin(t * 2.6) * w * .05;
        c.beginPath(); c.moveTo(sx, h * .97); c.lineTo(sx + w * .1, h * .9); c.stroke(); c.restore();
      }
      break;
    }
    case 'keySound': {
      keyHint(c, w * .42, h * .91, s * .07, Math.sin(t * 3) * .18);
      soundArcs(c, w * .54, h * .91, s * .045, t);
      break;
    }
    case 'flashlightBeam': case 'flashlightWalk': {
      const x = name === 'flashlightWalk' ? lerp(w * .2, w * .55, ease(p)) : w * .24;
      flashlightHint(c, x, h * .9, s * .09, -0.12 + Math.sin(t * 1.4) * .1, true);
      if (name === 'flashlightWalk') footprints(c, w * .14, h * .96, s * .024, p, false);
      waveLines(c, w, h, .96, t, 1.8, 2);
      break;
    }
    // --- sky / moon / stars / dawn ---
    case 'moonRise': case 'moonPull': case 'moonBoardCarry': case 'moonBoardStart': case 'moonShellGlint': {
      moonGlow(c, w * .84, lerp(h * .28, h * .13, ease(p)), s * .044);
      waveLines(c, w, h, .93, t, 2.4);
      if (name === 'moonPull') {
        c.save(); c.strokeStyle = 'rgba(255,240,180,.75)'; c.lineWidth = 2.2; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const x = w * (.3 + i * .18), y = h * (.82 - ((t * .25 + i * .33) % 1) * .2);
          c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x, y);
          c.lineTo(x - 5, y + 7); c.moveTo(x, y); c.lineTo(x + 5, y + 7); c.stroke();
        }
        c.restore();
      }
      if (name === 'moonBoardCarry') board(lerp(w * .3, w * .55, ease(p)), h * .9, s * .2, Math.sin(t * 4) * .03);
      if (name === 'moonBoardStart') board(w * .5, boardY, s * .25, 0);
      if (name === 'moonShellGlint') {
        turtleHint(c, w * .46, h * .92 + bob, s * .25, 0, t * .4);
        glow(c, w * .46, h * .87, s * .16, 'rgba(190,240,200,A)', .5 + .25 * Math.sin(t * 3));
      }
      break;
    }
    case 'wavesCalm': case 'wavesListen': case 'wavesPush': {
      const amp = name === 'wavesCalm' ? lerp(5.5, 1.4, ease(p))
        : name === 'wavesPush' ? 6 : 3.2 + Math.sin(t * 1.4) * 1.8;
      waveLines(c, w, h, .87, t, amp, 4);
      if (name === 'wavesListen') soundArcs(c, w * .78, h * .86, s * .05, t);
      break;
    }
    case 'dawnGlow': case 'dawnStarsFade': case 'sunriseGlow': {
      const up = name === 'sunriseGlow' ? ease(p) : ease(p) * .7;
      glow(c, w * .85, lerp(h * .3, h * .14, up), s * .24, 'rgba(255,214,160,A)', .35 + up * .45);
      c.beginPath(); c.arc(w * .85, lerp(h * .3, h * .14, up), s * .04, 0, TAU);
      c.fillStyle = 'rgba(255,226,170,.92)'; c.fill();
      if (name === 'dawnStarsFade') {
        for (let i = 0; i < 5; i++)
          starHint(c, w * (.14 + i * .14), h * (.1 + (i % 2) * .05), s * .02 * (1 - ease(p) * .7), t + i);
      }
      waveLines(c, w, h, .93, t, 2.2);
      break;
    }
    case 'starBright': case 'starDirection': case 'starBoatRoute': case 'starSteps': case 'constellation': {
      const pts = [[.16, .15], [.3, .09], [.44, .15], [.58, .08], [.72, .14]];
      const bright = pts[3];
      for (let i = 0; i < pts.length; i++) {
        const isB = i === 3;
        starHint(c, w * pts[i][0], h * pts[i][1], s * (isB ? .034 : .02), t + i);
      }
      if (name === 'starDirection' || name === 'constellation') {
        c.save(); c.strokeStyle = 'rgba(255,244,190,.75)'; c.lineWidth = 1.9; c.setLineDash([5, 5]);
        c.beginPath();
        const upto = Math.max(2, Math.round(pts.length * ease(p)));
        pts.slice(0, upto).forEach(([fx, fy], i) => i === 0 ? c.moveTo(w * fx, h * fy) : c.lineTo(w * fx, h * fy));
        c.stroke(); c.restore();
      }
      waveLines(c, w, h, .94, t, 2, 2);
      if (name === 'starBoatRoute') boatHint(c, w * .42, water + bob, s * .18, Math.sin(t * 1.8) * .04, true);
      if (name === 'starSteps') footprints(c, w * .3, h * .95, s * .028, p, true);
      if (name === 'starBright') turtleHint(c, w * .44, h * .92 + bob, s * .23, 0, t * .4);
      break;
    }
    case 'clothesLineRain': {
      rainLines(c, w, h, t, 14);
      c.save(); c.strokeStyle = 'rgba(255,240,215,.9)'; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(w * .55, h * .82); c.quadraticCurveTo(w * .72, h * .86, w * .9, h * .82); c.stroke();
      for (let i = 0; i < 3; i++) {
        const x = w * (.62 + i * .1), sway = Math.sin(t * 3 + i) * 3;
        c.strokeRect(x + sway * .3, h * .835, s * .055, s * .07);
      }
      c.restore();
      raincoatHint(c, w * .2, h * .9, s * .08, false);
      break;
    }
    // --- turtle ---
    case 'turtleRise': case 'turtleSwimIn': case 'turtleEyes': case 'turtleTalk':
    case 'turtleNod': case 'turtleSeaweed': case 'turtleStare': case 'turtleSurprise':
    case 'turtleSeaLook': case 'turtleWait': case 'turtleSwimAway': case 'turtleThink': {
      waveLines(c, w, h, .94, t, 2.4, 2);
      const rise = name === 'turtleRise' ? ease(p) : 1;
      const talk = name === 'turtleTalk' ? Math.sin(t * 6) * s * .011 : 0;
      const nod = name === 'turtleNod' ? Math.abs(Math.sin(clamp01(p) * Math.PI * 2)) * s * .02 : 0;
      const startle = name === 'turtleSurprise' ? -Math.sin(clamp01(p * 2) * Math.PI) * s * .032 : 0;
      let tx = lerp(w * .3, w * .46, rise);
      if (name === 'turtleSwimIn') tx = lerp(w * .22, w * .48, ease(p));
      if (name === 'turtleSwimAway') tx = lerp(w * .48, w * .18, ease(p));
      const ty = lerp(h * .97, h * .905, rise) + bob + startle +
        (name === 'turtleSwimAway' ? ease(p) * h * .03 : 0);
      turtleHint(c, tx, ty, s * .26, talk + nod, t * .5);
      ripples(c, tx, h * .95, t, s * .19);
      if (name === 'turtleEyes') {
        glow(c, tx + s * .17, ty - s * .045, s * .07, 'rgba(255,246,220,A)', .65);
      }
      if (name === 'turtleSeaweed') {
        c.save(); c.strokeStyle = 'rgba(130,225,155,.92)'; c.lineWidth = 2.5; c.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const bx = tx - s * .09 + i * s * .055;
          c.beginPath(); c.moveTo(bx, ty - s * .07);
          c.quadraticCurveTo(bx + Math.sin(t * 3 + i * 1.4) * 6, ty - s * .15, bx - 3, ty - s * .2);
          c.stroke();
        } c.restore();
      }
      if (name === 'turtleNod') { // water drops rolling off the head
        c.save(); c.strokeStyle = 'rgba(190,232,250,.9)'; c.lineWidth = 2.2; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const q = (t * .9 + i * .33) % 1;
          const x = tx + s * (.13 + i * .045), y = ty - s * .06 + q * s * .12;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 6); c.stroke();
        } c.restore();
      }
      if (name === 'turtleStare' || name === 'turtleThink' || name === 'turtleSeaLook') {
        board(w * .72, boardY, s * .19, 0);
        if (name === 'turtleThink') pieceDot(c, w * .66, h * .86, s * .026, true, Math.abs(Math.sin(t * 1.8)) * s * .045);
      }
      if (name === 'turtleWait') moonGlow(c, w * .85, h * .13, s * .04);
      break;
    }
    // --- pieces on the board (bottom strip) ---
    case 'placeBoard': case 'fridayBoard': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, lerp(h * .82, boardY, ease(p)), s * .26, Math.sin(t * 2) * .02 * (1 - p));
      ripples(c, w * .5, h * .95, t, s * .15 * ease(p));
      if (name === 'fridayBoard') moonGlow(c, w * .85, h * .13, s * .042);
      break;
    }
    case 'gridGlow': case 'gridGlowLines': {
      waveLines(c, w, h, .96, t, 1.8, 2);
      board(w * .5, boardY, s * .27, 0);
      c.save(); c.strokeStyle = 'rgba(255,238,180,.95)'; c.lineWidth = 2.4;
      c.shadowColor = 'rgba(255,214,120,.9)'; c.shadowBlur = 7;
      const n = Math.max(1, Math.round(5 * ease(p)));
      for (let i = 0; i < n; i++) {
        const x = w * .5 - s * .135 + i * s * .0675;
        c.beginPath(); c.moveTo(x, boardY - s * .082); c.lineTo(x, boardY + s * .082); c.stroke();
      }
      c.restore();
      break;
    }
    case 'piecesAppear': case 'shellPieces': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .27, 0);
      for (let i = 0; i < 4; i++) {
        const q = clamp01(p * 4 - i);
        if (q <= 0) continue;
        const y = lerp(h * .83, boardY, ease(q));
        if (name === 'shellPieces') {
          shellHint(c, w * (.36 + i * .045), y, s * .028, 'rgba(255,225,205,.92)');
          conchHint(c, w * (.56 + i * .045), y, s * .028);
        } else {
          pieceDot(c, w * (.36 + i * .045), y, s * .026, true, 0);
          pieceDot(c, w * (.56 + i * .045), y, s * .026, false, 0);
        }
      }
      break;
    }
    case 'piecesMeet': case 'pieceReady': case 'pieceThink': case 'handHoverPiece':
    case 'handTremblePiece': case 'boardBoatLook': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .26, 0);
      const d = name === 'piecesMeet' ? lerp(s * .1, s * .038, ease(p)) : s * .08;
      let hover = name === 'pieceReady' ? Math.abs(Math.sin(t * 3)) * s * .032 : 0;
      if (name === 'handHoverPiece') hover = s * .055 + Math.sin(t * 2) * s * .008;
      if (name === 'handTremblePiece') hover = s * .04 + Math.sin(t * 13) * s * .008;
      const jx = name === 'handTremblePiece' ? Math.sin(t * 11) * 2.5 : 0;
      pieceDot(c, w * .5 - d + jx, boardY, s * .028, true, hover);
      pieceDot(c, w * .5 + d, boardY, s * .028, false, 0);
      if (name === 'boardBoatLook') boatHint(c, w * .82, water + bob, s * .14, Math.sin(t * 2.2) * .07, true);
      break;
    }
    case 'boardTerritory': case 'piecesEqual': case 'piecesRow': case 'piecesStandoff': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .27, Math.sin(t * 1.2) * .01);
      const n = name === 'piecesRow' ? Math.max(1, Math.round(4 * ease(p))) : 4;
      for (let i = 0; i < n; i++) {
        const wob = name === 'piecesStandoff' ? Math.sin(t * 2.4 + i) * 1.6 : 0;
        pieceDot(c, w * (.38 + i * .035) + wob, h * .875, s * .025, true, 0);
        pieceDot(c, w * (.53 + i * .035) - wob, h * .925, s * .025, false, 0);
      }
      if (name === 'boardTerritory') {
        c.save(); c.strokeStyle = 'rgba(255,240,200,.7)'; c.lineWidth = 2; c.setLineDash([5, 5]);
        c.beginPath(); c.ellipse(w * .435, h * .875, s * .1, s * .045, 0, 0, TAU); c.stroke(); c.restore();
      }
      break;
    }
    case 'piecesCount': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .27, 0);
      for (let i = 0; i < 8; i++) {
        const dark = i < 4;
        const x = w * ((dark ? .38 : .54) + (i % 4) * .035);
        const y = dark ? h * .875 : h * .925;
        const counted = clamp01(p * 8 - i);
        pieceDot(c, x, y, s * .025, dark, counted > 0 && counted < 1 ? s * .03 : 0);
        if (counted >= 1) glow(c, x, y, s * .035, 'rgba(255,240,200,A)', .5);
      }
      break;
    }
    case 'pieceRush': case 'slowPiece': case 'pieceWait': case 'pieceRetreat':
    case 'pieceFollow': case 'stepForward': case 'pieceGuard': case 'pieceFillLiberty':
    case 'waitAndStep': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .26, 0);
      const q = ease(p);
      let bx = w * .42, wx = w * .6;
      if (name === 'pieceRush') bx = lerp(w * .36, w * .56, q);
      if (name === 'slowPiece') bx = lerp(w * .4, w * .455, q);
      if (name === 'pieceRetreat') bx = lerp(w * .52, w * .42, q);
      if (name === 'pieceFollow') { wx = lerp(w * .62, w * .56, q); bx = lerp(w * .4, w * .47, Math.max(0, q - .25)); }
      if (name === 'stepForward') bx = lerp(w * .4, w * .5, q);
      if (name === 'waitAndStep') bx = p < .5 ? w * .42 : lerp(w * .42, w * .52, ease((p - .5) * 2));
      const lift = (name === 'pieceWait' || name === 'pieceGuard') ? 0
        : Math.sin(clamp01(p) * Math.PI) * s * .05;
      pieceDot(c, bx, h * .915, s * .029, true, lift);
      pieceDot(c, wx, h * .875, s * .028, false, name === 'pieceFollow' ? Math.sin(clamp01(p) * Math.PI) * s * .035 : 0);
      if (name === 'pieceGuard' || name === 'pieceFillLiberty') {
        pieceDot(c, w * .47, h * .875, s * .025, true, 0);
        if (name === 'pieceFillLiberty') pieceDot(c, lerp(w * .36, w * .5, q), h * .915, s * .026, true, lift);
      }
      break;
    }
    case 'pieceSurround': case 'pieceBlocked': case 'tidePiecesIn': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .27, 0);
      const cx = w * .5, cy = boardY;
      pieceDot(c, cx, cy, s * .029, name !== 'pieceSurround', 0);
      const ring = name === 'tidePiecesIn' ? lerp(s * .17, s * .085, ease(p)) : s * .095;
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + (name === 'tidePiecesIn' ? t * .5 : 0);
        if (name === 'pieceBlocked' && i > 2) continue; // wall behind, not a ring
        const px = name === 'pieceBlocked' ? w * (.42 + i * .08) : cx + Math.cos(a) * ring;
        const py = name === 'pieceBlocked' ? h * .855 : cy + Math.sin(a) * ring * .5;
        pieceDot(c, px, py, s * .026, name === 'pieceSurround', 0);
      }
      if (name === 'tidePiecesIn') waveLines(c, w, h, .9, t, 3.5, 2);
      break;
    }
    case 'pieceCapture': case 'pieceRemove': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .26, 0);
      for (let i = 0; i < 3; i++) {
        const q = clamp01(p * 3 - i);
        if (q < 1) pieceDot(c, w * (.54 + i * .05), h * .875, s * .025, name === 'pieceRemove', q * s * .07);
      }
      if (name === 'pieceCapture')
        pieceDot(c, lerp(w * .4, w * .62, ease(p)), h * .875, s * .03, true,
          Math.sin(clamp01(p) * Math.PI) * s * .045);
      break;
    }
    case 'pieceClick': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .26, 0);
      const drop = ease(Math.min(1, p * 1.6));
      pieceDot(c, w * .5, boardY, s * .032, p > .5, (1 - drop) * s * .09);
      if (p > .55) soundArcs(c, w * .56, boardY - s * .03, s * .04, t);
      ripple(c, w * .5, boardY + s * .04, s * (.04 + clamp01(p - .5) * .12), .5);
      break;
    }
    case 'turtlePiecePlace': {
      waveLines(c, w, h, .95, t, 2, 2);
      turtleHint(c, w * .3, h * .92 + bob, s * .22, 0, t * .5);
      board(w * .62, boardY, s * .23, 0);
      pieceDot(c, lerp(w * .44, w * .62, ease(p)), boardY, s * .028, false,
        Math.sin(clamp01(p) * Math.PI) * s * .06);
      break;
    }
    case 'memoryLine': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, h * .915, s * .24, 0);
      for (let i = 0; i < 5; i++) {
        const q = clamp01(p * 5 - i);
        if (q > 0) pieceDot(c, w * (.36 + i * .07), lerp(h * .82, h * .875, ease(q)), s * .024, i % 2 === 0, 0);
      }
      break;
    }
    case 'vortexStart': case 'vortex': case 'vortexPull': case 'vortexEscape': {
      waveLines(c, w, h, .95, t, 2, 2);
      const cx = w * .5, cy = h * .89;
      const strength = name === 'vortexStart' ? ease(p) : 1;
      c.save(); c.strokeStyle = 'rgba(160,220,245,.78)'; c.lineWidth = 2.2;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        for (let a = 0; a <= TAU * 1.6 * strength; a += .18) {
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
        let r = Math.max(s * .035, s * (.2 - .13 * clamp01(p * 1.2 - i * .12)));
        if (name === 'vortexEscape') r = s * (.09 + .13 * ease(p));
        pieceDot(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .4, s * .024, i % 2 === 0, 0);
      }
      break;
    }
    case 'tengenCenter': case 'tengenDanger': case 'tengenPlace': case 'tengenLamp': {
      waveLines(c, w, h, .95, t, 2, 2);
      board(w * .5, boardY, s * .28, 0);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        pieceDot(c, w * .5 + Math.cos(a) * s * .105, boardY + Math.sin(a) * s * .052, s * .025, false, 0);
        if (name === 'tengenCenter') { // nearest to every piece: thin spokes
          c.save(); c.strokeStyle = 'rgba(255,240,200,.55)'; c.lineWidth = 1.7;
          c.beginPath(); c.moveTo(w * .5, boardY);
          c.lineTo(w * .5 + Math.cos(a) * s * .105, boardY + Math.sin(a) * s * .052); c.stroke(); c.restore();
        }
      }
      if (name === 'tengenPlace') {
        pieceDot(c, w * .5, boardY, s * .034, true, (1 - ease(Math.min(1, p * 1.5))) * s * .1);
      } else {
        pieceDot(c, w * .5, boardY, s * .034, true,
          name === 'tengenDanger' ? Math.abs(Math.sin(t * 2.6)) * s * .01 : 0);
      }
      if (name === 'tengenLamp') glow(c, w * .5, boardY - s * .02, s * .15, 'rgba(255,238,180,A)', .75);
      if (name === 'tengenDanger') {
        c.save(); c.strokeStyle = 'rgba(255,170,140,.85)'; c.lineWidth = 2.2;
        c.beginPath(); c.ellipse(w * .5, boardY, s * (.07 + Math.sin(t * 3) * .012), s * .038, 0, 0, TAU); c.stroke(); c.restore();
      }
      break;
    }
    case 'jumpJoy': {
      board(w * .5, boardY, s * .25, 0);
      const jump = Math.abs(Math.sin(clamp01(p) * Math.PI * 2)) * s * .09;
      pieceDot(c, w * .5, boardY - s * .02, s * .032, true, jump);
      ripple(c, w * .5, boardY + s * .05, s * .09, .45);
      break;
    }
    // --- tabletop practice / charts / shells as pieces ---
    case 'chopstickBoard': {
      board(w * .5, boardY, s * .24, 0);
      c.save(); c.strokeStyle = 'rgba(220,180,130,.95)'; c.lineWidth = 3; c.lineCap = 'round';
      const tap = Math.sin(t * 4) * s * .015;
      c.beginPath(); c.moveTo(w * .68, h * .83); c.lineTo(w * .54, boardY + tap); c.stroke();
      c.beginPath(); c.moveTo(w * .72, h * .85); c.lineTo(w * .56, boardY + s * .03 + tap); c.stroke();
      c.restore();
      bowlHint(c, w * .24, h * .93, s * .06);
      steam(c, w * .24, h * .91, s * .05, t, 2);
      break;
    }
    case 'tideChart': case 'notebookCopy': {
      chartHint(c, w * .5, h * .9, s * .11, p, name === 'notebookCopy');
      if (name === 'notebookCopy') { // pencil copying the curve
        c.save(); c.strokeStyle = 'rgba(255,210,140,.95)'; c.lineWidth = 3; c.lineCap = 'round';
        const px = w * .5 - s * .066 + ease(p) * s * .132;
        const py = h * .9 + Math.sin(ease(p) * TAU * 2) * s * .033;
        c.beginPath(); c.moveTo(px + s * .05, py - s * .07); c.lineTo(px, py); c.stroke(); c.restore();
      } else waveLines(c, w, h, .96, t, 1.8, 2);
      break;
    }
    case 'shellBoard': case 'shellConchPieces': case 'glassesBoard': {
      board(w * .5, boardY, s * .26, 0);
      const n = Math.max(1, Math.round(4 * ease(p)));
      for (let i = 0; i < n; i++) {
        shellHint(c, w * (.38 + i * .04), h * .885, s * .027, 'rgba(255,210,200,.92)');
        conchHint(c, w * (.56 + i * .04), h * .925, s * .027);
      }
      if (name === 'glassesBoard') {
        c.save(); c.translate(w * .18, h * .89);
        c.strokeStyle = 'rgba(255,240,215,.92)'; c.lineWidth = 2.4;
        for (const dx of [-1, 1]) { c.beginPath(); c.arc(dx * s * .045, 0, s * .042, 0, TAU); c.stroke(); }
        c.beginPath(); c.moveTo(-s * .02, -s * .01); c.quadraticCurveTo(0, -s * .04, s * .02, -s * .01); c.stroke();
        c.restore();
      }
      break;
    }
    case 'shellListen': case 'luckyShell': case 'shellGift': {
      if (name === 'shellGift') board(w * .62, boardY, s * .23, 0);
      const x = name === 'shellGift' ? lerp(w * .3, w * .42, ease(p)) : w * .44;
      shellHint(c, x, h * .915, s * .045);
      if (name === 'shellListen') soundArcs(c, x + s * .05, h * .9, s * .05, t);
      if (name === 'luckyShell') glow(c, x, h * .9, s * .12, 'rgba(255,232,190,A)', .55 + .2 * Math.sin(t * 3));
      waveLines(c, w, h, .96, t, 1.8, 2);
      break;
    }
    default:
      // Unknown action: stay still rather than inventing generic filler.
      return;
  }
}

function draw(c, w, h, page, t, state) {
  if (!c || !(w > 0) || !(h > 0)) return;
  state = state || {};
  c.clearRect(0, 0, w, h);
  // Not read yet / not speaking: clean, still picture.
  if (!state.started || !(state.line >= 0) || state.speaking === false) return;
  const pageIdx = Math.min(ACTIONS.length - 1, Math.max(0, Math.floor(page) || 0));
  const lines = ACTIONS[pageIdx];
  const lineIdx = Math.min(lines.length - 1, Math.max(0, Math.floor(state.line) || 0));
  act(c, w, h, lines[lineIdx], clamp01(state.lineProgress), Number.isFinite(t) ? t : 0);
}
window.CHESS_SCENES = { draw, ACTIONS };
})();
