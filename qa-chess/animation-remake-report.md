# 《深海棋盤》動畫系統重製 — 第一階段私人測試報告

狀態：**私人測試版，未發布、未 push main**。只做 P6、P12、P22、P28、P35、P44、P62、P75，其餘 72 頁維持舊 scenes.js，待人工驗收後再套用。

## 基準與架構（比照霧鎮）
- 讀過 `books/mist/motion.js`、`scenes.js`、`motion.css`。
- 新檔 `books/chess/motion.js` / `motion.css`：事件以 spoken cue chunk 為單位（標題 chunk 在前），多事件可同時、delay 為 cue 內比例、淡入淡出、環境特效（class/harbor/night/room/storm）。
- **MP3 實際播放時間 `audio.currentTime` 是唯一時鐘**（reader.js 對 8 頁改用 motion.draw(currentTime)）。暫停凍結該幀、繼續原進度、seek/跳句/翻頁落在正確幀、t=0 未朗讀不畫。
- 座標 200×200 舞台，映射到插畫 contain 矩形（各頁 aspect 已校正），逐頁目視標定人物/棋盤/海龜/船/燈塔位置，不用底部中央固定模板。

## 事件統計（共 100 事件）
| 頁 | 環境 | 事件 | cue 覆蓋 | 主要演出 |
|---|---|---|---|---|
| 6 | class | 15 | 12/12 | 窗光、落子、黑白棋、圍地盤、急衝、搖頭、急浪 |
| 12 | harbor | 13 | 12/12 | 棋盤漂入、格線、繞木箱、避浮球、碰岸、細沙 |
| 22 | night | 12 | 11/11 | 海龜冒出、游近、目光、珍珠眼、點頭、水珠 |
| 28 | night | 13 | 11/11 | 角落/邊/天元標記、影響圈、深呼吸、拿黑棋 |
| 35 | night | 11 | 10/10 | 漩渦、突圍、白棋擋、圍住、比喻牌、漂浮呼救 |
| 44 | room | 14 | 13/13 | 月亮引力、漲潮淹沙灘、退潮露沙灘、時鐘、水痕、筆記 |
| 62 | storm | 11 | 11/11 | 浪拍、水花、漁船搖、繩拉緊、路燈搖、影子、退守望室、暗燈塔 |
| 75 | night | 11 | 11/11 | 北斗逐顆、湯匙、斗口連線、延長五倍、北極星、北方、找大人 |

## 座標配置（200×200，目視標定）
- P6：棋盤(110,124) 小葵手(84,94) 對手(164,62) 窗(132,22)
- P12：棋盤(126,124) 木箱(114,86) 浮球(132,104) 小葵(76,72) 燈塔右上環境光
- P22：海龜頭(124,96) 眼(132,88) 小葵(36,116) 月(104,30)環境
- P28：棋盤(110,144) 角落(76,136) 邊(110,128) 天元(116,144) 海龜(164,104) 小葵(64,84)
- P35：棋盤/漩渦(116,124) 海龜(124,110) 小葵(62,104) 手(76,132)
- P44：窗月(124,36) 海面(110,92) 沙灘(96,100) 課本月(56,132) 筆記(124,136)
- P62：巨浪(110,110) 漁船(132,124) 路燈(36,76) 守望室(20,122) 暗燈塔(124,76) 阿嬤小葵(62,140)
- P75：北斗七星實測星位 Merak(40,86) Dubhe(46,74) Phecda(70,88) Megrez(72,76) Alioth(86,82) Mizar(100,90) Alkaid(112,104)；北極星(70,20)；海龜(156,150) 路燈(30,104)

## 三模式（與霧鎮一致）
- 動態 live：完整動畫 + 句子反白。
- 靜態 still：安靜閱讀，無動畫、無反白（配音可聽）。
- 省電 eco：只保留文字反白，無畫布動畫（原低幀率已移除）。
- 模式提示文字同步：安靜看圖／只標示正在讀的句子／點句子重聽。

## 同步與回歸測試
- Node stub canvas：8 頁全程 1652 幀 draw 無錯誤。
- 邏輯測試 38 PASS / 0 FAIL：t=0 空畫面、暫停/seek 同 t 幀決定性一致、全 cue 覆蓋、delay 存在、MP3 時鐘接線、三模式 gating、pause freeze、seeked 重畫、互動 holdAuto 保留。
- JS 語法：books/chess/*.js 全通過。本地 server：chess.html/motion.js/css/reader/圖/音 200。
- 保留：文字、插畫、81 配音、八關、徽章、紀錄、其他九本未改；無新增 Azure 費用。
- 未實測：實體 iPad、真瀏覽器錄影（環境無 headless browser）。

## 私人測試版與比較影片
- 可操作版：`qa-chess/animation-test/chess-animation-test.zip`（解壓後 `python3 -m http.server 8765` 開 chess.html，跳到 6/12/22/28/35/44/62/75 頁按 AI 朗讀）。
- 比較影片：`qa-chess/animation-test/animation-compare-old-new.mp4`（64 秒，8 頁×5 句×2 取樣，左舊右新）。
  - 方法如實說明：**程式渲染**——Node 錄下舊 scenes.js 與新 motion.js 的 canvas 操作，PIL 疊到真實插畫 rasterize；漸層以半透明實色近似，幾何/位置/時間精確。非瀏覽器實錄，請以可操作版人工驗收為準。
- 對照圖：`qa-chess/animation-test/compare-contact.jpg`；渲染腳本 `render_compare.py` 可重跑。

## 待驗收
人工確認 8 頁演出/座標/同步後，再將相同標準套用到其餘 72 頁；在此之前不發布公開書架。

---

# 第二階段優化（物件本體演出）

狀態：私人測試，未 push main、未部署、未改其餘72頁/配音/劇情/插畫/紀錄。motion v=test2。

## 霧鎮品質基準
`books/mist/scenes.js` 實體演出（leaf/droplet/beam/foam/tide填充波體、dial/clock轉動、drip重力落下漣漪），非光圈標記。Stage2 沿用。

## 物件本體（開始→動作→結束）
- 棋子 stoneDrop 重力落下→彈跳→壓扁回彈→漣漪；handPlace 黃袖手指捏棋→放下→手退開。
- 棋盤 boardFloat/Drift/Around/Steer 木盤格線側厚漂浮傾斜繞木箱分水碰岸。
- 海龜 Rise/Swim/Lift/Nod/Blink 殼穹頭形體升出、鰭划水、點頭、眼瞼眨眼、水珠滾落。
- waveBody 填充浪體兩層；tideWindow 水位實際漲退沙灘淹露；bookTide 同步。
- 浮球、漁船帆燈、繩 sag→拉緊、路燈光錐、漩渦水體帶棋公轉、時鐘、筆記。
- layer 0背景/1中景/2前景排序 + ambient 環境層。

## P35 字型
根因比較渲染 DejaVu 無 CJK。修正字堆疊 Noto Sans TC/PingFang TC/Microsoft JhengHei/Noto Sans CJK TC，木牌立柱13px粗體；渲染改 NotoSansCJK-Bold，「棋盤比喻」正常。

## P75 驗證
北斗逐顆編號→湯匙描線→斗口兩星(40,86)(46,74)→虛線往前→延長5段標號約五倍→北極星(70,20)→北箭頭→最亮打叉→找大人。星位實測座標，指極/五倍正確。

## 統計 100事件 cue全覆蓋
P6 15/12 layer1/5/9；P12 13/12 0/8/5；P22 12/11 0/5/7；P28 13/11 0/6/7；P35 11/10 0/3/8；P44 14/13 3/6/5；P62 11/11 1/4/6；P75 11/11 9/1/1（ambient另為背景層）。

## 同步三模式回歸
MP3 currentTime唯一時鐘，t0空，暫停凍結，seek決定性；live完整/still安靜/eco只反白。Node測試40 PASS/0 FAIL，每頁301幀無錯。本地server 200。

## 瀏覽器限制（如實）
嘗試 /opt/meta-chromium/chrome headless 被 Hatch WebGL domain policy 拒絕，hatch-chromium-sandbox 無法啟動，無playwright/firefox。無法真實瀏覽器錄影；比較影片為程式渲染stage1 vs stage2。實體iPad未測。

## 交付
- chess-animation-test.zip 20.5MB 解壓 python3 -m http.server 8765 開chess.html跳8頁朗讀
- animation-compare-stage1-stage2.mp4 64秒左stage1右stage2
- compare-contact.jpg；stage1備份 motion-stage1.js/animation-stage1.mp4

---

# Stage 3 視覺融合優化（8頁私人測試）

狀態：私人測試，未push main、未部署、未改其餘72頁/配音/劇情/插畫/紀錄。motion v=test3，事件數不增（100事件，cue全覆蓋）。

## 逐頁融合修正
- P6：落子落點移到棋盤面（y140-152，遠小近大 r3.4-4.2 透視），棋盤面淺透視 h17，手從原手位置伸入。
- P12：動態棋盤對齊原石棋盤足跡（132,160，47×15淺透視），alpha降至.16讓原圖透出，格線改透視梯形貼合盤面，移除木箱重影，漣漪縮小淡化——不再有第二塊棋盤。
- P22：眼位對齊原圖眼睛（136,104），眼瞼改海龜膚色無白邊貼圖感，水珠改小半透明自下巴滴落，頭部升降幅度減小貼合原頭。
- P28：手重繪為插畫風——黃雨衣袖褶皺陰影、暖膚漸層、漸細手指捏棋、指甲高光、接觸陰影，縮放.82貼合原人物比例。
- P35：木牌縮小.72移至右上天空（156,40），不遮小葵/海龜/棋盤，中文字型保留。
- P44：潮汐水位行程加大至30單位，亮水線+右側水位刻度尺+浮標點，「漲潮↑水位變高/退潮↓沙灘露出來」標籤，沙灘淹露同步。
- P62：巨浪移至右側海面不遮祖孫，stormDepth景深——遠雲帶、遠近兩層雨（遠小淡近長亮）、霧氣、路燈光暈穿雨、前景水花，ambient雨同步分層。
- P75：斗口星 Merak(42,88)→Dubhe(47,76)，北極星(72,16)=Dubhe+5×(Dubhe-Merak)，方向與五倍距離數學精確（ratio=5.0測試驗證），教學連線/編號/約五倍保留。

## 測試
Node：8頁×301幀draw無錯，20 PASS/0 FAIL（cue全覆蓋、只8頁、P75五倍精確、決定性）。MP3 currentTime同步、三模式gating（live完整/still安靜/eco只反白）reader接線未改。本地zip內motion v=test3驗證。

## 瀏覽器限制（如實）
環境僅 /opt/meta-chromium/chrome，Stage2已證headless被Hatch WebGL policy拒絕，無playwright/firefox，無法真實瀏覽器錄影。比較影片為程式渲染（canvas ops rasterize疊真實插畫），**不是實機驗收**；實體iPad未測。請以可操作私人測試版人工驗收。

## 交付
- chess-animation-test.zip（解壓 python3 -m http.server 8765 開chess.html跳8頁朗讀）
- animation-compare-stage2-stage3.mp4 64秒左stage2右stage3
- compare-contact.jpg；stage2備份 motion-stage2.js/animation-stage2.mp4
