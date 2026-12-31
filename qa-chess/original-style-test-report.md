# 深海棋盤原作規格重做 — 私人測試版報告

- 研究報告：`qa-chess/original-animation-study.md`（9 本逐本檔案/行號/統計、共同手法、與深海原版差距）
- 測試包：`qa-chess/chess-original-style-test.zip`（21MB，170 檔，解壓後本機伺服器開 index.html）
- 測試目錄：`qa-chess/original-style-test/`（index.html/scenes.js/motion.js/story.js/cues.js/art 80/audio 80/README）
- 比較影片：`qa-chess/original-style-test/compare-old-vs-original-style.mp4`
  （24 秒，P22/P34/P68/P70 各 6 秒，左=原版 HEAD、右=重做；**程式渲染** Canvas2D→PIL，非實機錄影，
  screen 混合在 PIL 近似，halo 在影片中略強於瀏覽器實況）

## 覆蓋與驗證
- 80/80 頁全 score，共 880 事件（平均 11.0/頁，原作平均 12.3），29 種 motif，逐頁 ambient。
- Node 驗證（recording ctx shim）：80 頁 × 5 時間點繪製無錯誤；座標/時長/start 在範圍內；
  同 t 重繪逐 op 相同（seek 決定性）、不同 t 畫面不同；errors=0。
- 視覺檢查幀：P12/P22/P34/P54/P68/P70 程式渲染目視，修正過棋子尺寸、光柱角度、空盤誤放棋子、
  阿龜眼錨點、ambient 強度。
- MP3 同步三模式在 motion.js 實作（live/eco/still、reduced-motion、點句 seek、暫停凍結、t=0 不畫），
  但**未做實機/iPad 瀏覽器測試**（本環境無瀏覽器）；zip 需實機驗收。

## 未做/限制
- 座標目視錨定 ±8/200，未逐頁對位微調；非關鍵頁 motif 由劇情關鍵詞選配（錨點逐頁手工）。
- 不移動原畫人物（同 9 本原作）。
- 未發布、未 push main、未隱藏書：app.js/index.html/offline-library.json 已還原至 HEAD（git status 該三檔乾淨），
  正式版 Hybrid 不受影響；本工作只新增 qa-chess/ 下檔案。
