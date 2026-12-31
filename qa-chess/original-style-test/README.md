# 深海棋盤 · 原作規格動畫私人測試版（未發布）

照其他 9 本 ChatGPT 原作的一致規格重做（研究：`../original-animation-study.md`），
不是 Hybrid 分層，也不是原版底帶 hint。

## 怎麼測
解壓後用本機伺服器開啟（file:// 可能擋 audio/art 相對路徑，建議）：
`python3 -m http.server 8000` → 開 `http://localhost:8000/`（可加 `?page=22`）。
iPad 測試：把資料夾放到區網伺服器或用檔案 App 開 index.html（音檔可能需伺服器）。

操作：選頁 →「朗讀本頁」；點句子跳到該句；拖進度 seek；暫停凍結；
三模式：動態朗讀（動畫+反白）／省電模式（只反白）／靜態閱讀（無動畫無反白，句子不可點）；
連播勾選後自動下一頁。

## 規格
- 覆蓋：80/80 頁，每頁 score 11 事件（共 880），29 種 motif。
- score DSL（island/dino/starcrew 格式）：`ambient;cue序[.分數] motif x y 秒數 參數`
  在 `scenes.js` 的 `scenes` 表；座標 200×200 插畫座標，逐頁對齊棋盤/阿龜眼/燈塔燈室/船/月亮/貝殼/螃蟹等物件。
- 時間：MP3 `currentTime` 唯一時鐘；事件 start=cue 起點+分數×cue 長，duration 秒，
  fade 包絡 `fade(u,min(.18,.32/duration))`；seek/跳句/暫停決定性；朗讀未開始不畫。
- 環境 ambient 逐頁（sun/dusk/night/sea:水位/rain/storm/wood）持續層，與句級事件分離。
- 道具本體：stone 落子（弧線+影+落點環）、boardLight 格線逐條亮、turtleEye 眨眼眼神光、
  beamSweep 燈塔光柱掃、vortex 漩渦、tide 水位、shellOpen、crab、net、carve、constellation 等；
  共用 paint() 原語（halo/twinkle/trail/beam/fly…）與原作相同調色盤。
- motion.js：frameClock 30fps+guard、三模式、prefers-reduced-motion 預設靜態、點句 seek、反白共用 cue。

## 檔案
index.html（測試 reader）、scenes.js（score+繪製）、motion.js（引擎）、
story.js/cues.js（現行版複本）、art/001-080.webp、audio/001-080.mp3、
compare-old-vs-original-style.mp4（程式渲染對照，非實機錄影）。

## 誠實限制
- 座標由 contact sheet 目視錨定（約 ±8/200），未逐頁 iPad 對位微調；部分頁 motif 由劇情關鍵詞選配，
  關鍵頁（22/34/68/70/80 等）手工校正。建議實機看過後逐頁修座標表（只改 scenes 表數字）。
- 不移動原畫人物本體（與 9 本原作相同）；若要人物動，需另走 Hybrid 路線。
- 未發布、未 push、未隱藏書；正式版不受影響。
