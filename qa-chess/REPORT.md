# 《深海棋盤》品質修正驗收報告 (2026-12-31)

## 重大發現（修正前）
1. `chess.css` 408% !important 覆蓋 reader.js 400% 與封面 cover；合成圖有白色格縫，408% 會侵入鄰圖。
2. **a5.webp 不是 65–80 頁**：內容為 61–76 頁（61–64 與 a4 重複），且列縫不等分（約 y=298/800/1300，非 400/800/1200）。原顯示下 65–68 頁錯圖、69–76 頁整體位移、77–80 頁插畫缺失。
3. 動畫 ACTIONS 每頁僅 3 個，draw() 以 Math.min 夾住 line，後 2 句沿用第 3 個動畫。
4. 離線清單 offline-library.json 完全沒有 chess（9 本 vs 書架 10 本）。根因：tools/build_offline.py 拿 MP3 檔案 hash 與 audio manifest 的 SSML 文字 hash 比對，永遠失敗，清單未重建。

## 修正
- 切圖：PIL 量測格縫（梯度峰值+白帶亮度）。a1–a4 縫約 400/800/1200（±8px），a5 列縫 298/800/1300、欄縫約 396/799/1202；每格內縮 4px 去白縫，輸出 books/chess/art/001.webp–080.webp（共 5.7MB）。1–64 頁取 a1–a4 順序格；65–76 頁取 a5 第 5–16 格；77–80 頁原圖缺失，以封面為角色參考重製（800×1000，角色/圍棋/燈塔經目視核對）。
- 顯示：reader.js 每頁讀獨立圖，background-size:contain（不拉伸、不裁切、無鄰圖入侵）；封面同為 contain，封面圖 900×1125 與 4:5 框吻合，書名人物完整。移除 400%/408% 全部設定。
- 動畫：ACTIONS 改為 80×5=400 句逐句對應（qa-chess/animation-map.csv），28 句抽象/對白明確標記 still（不畫覆蓋層）；其餘依當句物件/動作對應（蒸氣碗、貝殼、手電筒、日出、步行回家、書本月亮等新增專屬動作）。第3頁:蒸氣/蒸氣/海浪/回家/雨衣；第7頁:提子/提子/棋子倒/再來一局落子/思考（原漩渦已移除）；第11頁:日出/漂流物/走路/漂流物/貝殼。draw() 不再夾住 line，超界不畫，永不沿用最後動畫。未朗讀不畫（started/line 守衛保留）；暫停凍結、停止/跳頁清除、重播 seek 後高亮同步、連播換頁播放（既有邏輯保留並核對）。
- 三模式：動態=全動畫；靜態=canvas 清除且不重繪，但句子高亮改為照常（原版靜態連高亮也關，已修正）；省電=125ms 節流重繪。切換不重載音訊、不換圖。
- 配音：沿用既有 AI 多角色 MP3（80 檔，未重產、無費用）；cues.js 80 頁字長總和與標題+400 句文字逐頁吻合（程式核對 0 不符），高亮時間沿用 cues。
- 離線：offline-library.json 手術式更新，新增 168 檔（chess.html、封面、80 圖、80 音訊、story/cues/scenes/reader/css/manifest），移除 0 檔；既有條目僅 offline.js（新增 chess 必要驗證）與 contents.js/reader-v2.js（原清單 hash 已過期，不更新會使離線驗證失敗）變更。version 更新為 9eac22f4…。offline.js 驗證清單加入 chess.html，書數計數現為 10。build_offline.py 修正 chess 音訊驗證（SSML hash vs MP3）與 art 路徑，未來重建不再失敗。更新機制為既有 pending/current 原子切換，不需刪 App/清資料；localStorage 進度/收藏未動。
- 版本號：chess.css v11、scenes.js full2、reader.js v12（並修正原 reader.js?v=11?v=full1 雙問號）。

## 驗證證據
- 目視：a1–a5 合成圖、封面、重製 77–80、contact-001-020/021-040/041-060/061-080.jpg 全部逐頁核對（qa-chess/page-checklist.csv）。角色一致（黃雨衣/高馬尾/蛙鏡/貝殼項鍊、阿龜海藻殼、阿嬤灰髮）；棋盤全為黑白圓棋+格線，無象棋/西洋棋。
- 本地 server：chess.html/封面/css/js/offline-library.json 200；80 圖、80 音訊全數 200，0 失敗。
- Node stub 執行 scenes.draw 400 句組合：0 錯誤；未開始/超界不畫。
- JS 語法 node --check 通過；build_offline.py py_compile 通過；離線清單 chess 條目 hash/size 逐檔核對 0 不符。

## 未通過 / 部分通過（未假裝通過）
- 第20、25、38、49、50、52、55、62 頁插畫部分不符（多為燈塔光柱在第70頁點亮前提前出現，或缺阿嬤/薑茶等次要物件），見 page-checklist.csv。本次重製額度用於缺失的 77–80 頁；此 8 頁建議後續重製。
- 65–72 頁為直式、73–76 頁為橫式原圖，contain 顯示會有深藍留邊（不裁切的取捨）。
- 無實體 iPad / 無頭瀏覽器環境：iPad 直橫向、主畫面 Web App、離線實際下載更新未實測，僅靜態/CSS/清單層級驗證。封面無 AI 朗讀音檔（原設計 audioPlay 於封面隱藏），封面文字可由開始閱讀進入第1頁朗讀。
- 未 push GitHub、未 commit（依任務指示）；修改檔案：chess.html、books/chess/{chess.css,reader.js,scenes.js}、books/chess/art/001–080.webp（新增）、offline.js、offline-library.json、tools/build_offline.py、qa-chess/*（新增）。原 a1–a5.webp 保留未刪（可回退）。
