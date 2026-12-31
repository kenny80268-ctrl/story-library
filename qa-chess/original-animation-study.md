# 其他 9 本 ChatGPT 原作動畫研究 — 與《深海棋盤》原版對照

日期：2026-12-31。範圍：書架 10 本中除《深海棋盤》外的 9 本，逐本讀 motion／scenes／css／reader（或等價檔）。
《深海棋盤》「原版」以本地 HEAD `31abd23`（我們修改前）為準：`git show HEAD:books/chess/{scenes,reader}.js`、`chess.css`、`chess.html`。
正式版 Hybrid（motion.js/poc22.js，commit 5f90d4b 一線）不在本研究範圍，僅作對照提及。
隱藏書改動已先還原：`git checkout HEAD -- app.js index.html offline-library.json`（hidden flag、index 版本字串、offline manifest 均回到 HEAD；未 publish、未 push）。

## 1. 九本檔案清單與規模（實測）

| # | 書 | 入口 | motion／引擎 | scenes／score | css | reader | scenes 規模 |
|---|---|---|---|---|---|---|---|
| 1 | 熱血躲避球 | dodgeball-s1.html（單檔 3177 行） | 內嵌 DBMotion（dodgeball-s1.html:2258,2632） | 內嵌 routes/DB_ACTIONS/DB_CUE_WINDOWS | 內嵌 | 內嵌 | cue case 30 種；canvas 1200/900/720 寬（:2216） |
| 2 | 聖誕夜，鯨魚來敲窗 | christmas-whale.html | books/christmas-whale-2026/sky.js（416 行） | scenes.js 509 行/35KB | sky.css 42 行 | sky.js+reader-v2.js | cue case 45 種 |
| 3 | 國字咒術師Ⅱ | guozi-s2.html | books/guozi-s2/sky.js（435 行） | scenes.js 1299 行/75KB | sky.css 31 行 | sky.js+reader-v2.js | cue case 155 種（全館最多） |
| 4 | 第零號月台 | zero.html | books/zero/motion.js 154 行 | scenes.js 894 行/48KB | motion.css 18+zero.css 54 行 | reader.js 362 行 | action case 56 種；舞台 307.2×256 |
| 5 | 霧鎮怪奇事件簿 | index.html（書架內） | books/mist/motion.js 178 行 | scenes.js 656 行/46KB | motion.css 16+cases.css | app.js+reader-v2.js | cue case 72 種；舞台 200×100（章首 200×200） |
| 6 | 國字咒術師Ⅰ | guozi_s1_full_color.html | books/guozi-s1/motion.js 210 行 | scenes.js 849 行/44KB | guozi-reader.css | guozi-reader.js 461 行 | cue case 62 種；舞台 200×134 |
| 7 | 恐龍島 | dino.html | books/dino/motion.js 177 行 | scenes.js 597 行/43KB | motion.css 15+dino.css 92 行 | reader.js 370 行 | score 63 頁/801 事件/54 motif，平均 12.7 事件/頁 |
| 8 | 無人島生存100天 | island.html | books/island/motion.js 175 行 | scenes.js 750 行/52KB | motion.css 10+island.css 85 行 | reader.js 379 行 | score 82 頁/997 事件/59 motif，平均 12.3/頁，平均時長 2.12s |
| 9 | 星際維修小隊 | starcrew.html | books/starcrew/motion.js 140 行 | scenes.js 643 行/96KB | motion.css 13+mission.css | reader.js 430 行 | score 79 頁/970 事件/60 motif，平均 12.3/頁，平均 2.39s；舞台 300×200 |
| — | 深海棋盤（原版 HEAD） | chess.html | 無 motion.js（reader 內建 loop） | scenes.js 601 行/26.5KB | chess.css 23 行+zero/motion.css | reader.js 351 行 | ACTIONS 80 頁×3 行=240 個 action 名，無座標、無時長 |

統計方法：score 字串以 `;句序 motif x y 秒數` 解析（dino/island/starcrew 同格式）；其餘格式不同，改計 cue switch case 種數。行數含空行約值。

## 2. 共同手法（9 本一致規格）

### 時間基準：MP3 是唯一時鐘，畫面是純函數
- 每本 scenes 檔頭明寫：island scenes.js:1-2「transparent stage 200×200…Every cue is a pure function of the original soundtrack position, including after seeking」；mist/guozi1 同句「original audio is the sole clock, including after seeks」；zero scenes.js:2「All movement is evaluated in seconds on the narration timeline. No timers or network」。
- motion.js 只負責重繪節奏，不產生敘事時間：frameClock 30fps（period=1000/30）+ setTimeout guard 補慢 callback（標稱 15Hz bridge）、idle 全停（island motion.js:1-27、zero motion.js:3-13）。每幀讀 `audio.currentTime`（island motion.js:58、zero motion.js:53），seek/暫停/跳句後畫面由同一 t 決定性重算；暫停即凍結在該 t 的畫面，不另跑動畫時鐘。
- 朗讀未開始（t=0／未 started）不畫：island motion.js:62 `if(!canPaint()||t===0) holdStill()`；ended/emptied/error 清除。句子反白與動畫共用同一 cue 表（centisecond 邊界），反白索引由 t 線性推進。

### 事件結構：逐頁 score DSL，一句多事件、可延遲、可同時
五種方言，語意相同：
1. **phrase-index 型**（island/dino/starcrew）：`ambience;句序[.分數] motif x y 秒數 參數…;…`。island scenes.js:624-625 註解定義；解析在 islandScore（:724-749）：start = cueStart + 分數×(cueEnd−cueStart)，duration 為獨立秒數（可跨句延續），args 中 tint 字母轉顏色。starcrew scenes.js:514-516 同定義並註明分數只算朗讀段、不含停頓。dino 另有 duration=0 表示跟隨該句到下一句（dino scenes.js:484-486）。
2. **phrase-field 型**（mist/guozi1）：每欄對應一句，`|` 同時事件、`.分數` 延遲入場（mist scenes.js:564-567）；guozi1 再加 pose 代號表、`+` 疊加、`@` 咒字、`~` 墨跡淡出（guozi-s1 scenes.js:577-578,711-714,801-815）。欄數與 cue 數不符直接 throw（mist scenes.js:628）——score 與錄音是綁死的。
3. **sentence-timeline 型**（christmas/guozi2 cloud）：每頁是句子陣列，每句字串可含多個 `|` 事件，開頭 `.3-.79` 是該句內的起訖分數窗（christmas scenes.js:348-353,436-440；guozi2 scenes.js:1257-1265）。christmas 註解：手寫對白節拍、停頓處無脈衝、短回應給方向性回聲（scenes.js 檔內註解群）。
4. **anchor-word 型**（zero）：`ambience;錨詞 prop x y 秒數 參數`，以詞在句中的位置對時，`^` 句首、`~` 最後一次出現（zero scenes.js:765-768,878-891）。前 5 頁是手寫 theatre 場景（first..fifth，:753-762），之後才進 score。
5. **route 型**（dodgeball）：內嵌 routes 關鍵姿勢（apex/contact/變向/接球加插幀）、DB_CUE_WINDOWS 句內窗、samplePlate 從原畫取樣小塊遮蓋移動道具後方（dodgeball-s1.html 內註解與 :2216,2258）——唯一做「原圖取樣修補」的原作，與我們 Hybrid 的分層思路最接近，但仍以 score/route 驅動。

共同點：平均每頁約 12 個事件（island/starcrew/dino 實測 12.3–12.7），遠多於「一句一動」；事件有明確 x,y 錨點、秒數、參數（方向/尺寸/顏色/數量），同一 motif 靠參數變體而非複製貼上；標題/測驗句通常無道具（christmas scenes.js:435、guozi2 scenes.js:1257）。

### 座標系：插畫座標，非螢幕比例
- 固定邏輯舞台：200×200（island/dino/christmas/guozi2）、300×200（starcrew）、200×134（guozi1）、200×100/200（mist）、307.2×256（zero）。繪製前 `c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0)`（island scenes.js:740、christmas :482、guozi2 :1284、mist :641、zero :755），score 座標直接對插畫物件位置（christmas scenes.js:66「Coordinates are relative to the painted objects on the square illustration」）。
- canvas 本身是覆蓋插畫的透明層：`#kinetic{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}`（zero motion.css:1）；解析度固定（960/848/930 寬等），不隨 DPR 浮動，確保座標穩定。

### 繪製原語：共用 paint() 工具箱 + 本書道具
- island/dino/starcrew/mist/guozi1 共用幾乎逐字相同的 paint()：shape/oval/dot/line/halo（screen 混合徑向漸層）/twinkle（四芒星）/star/leaf/petal/droplet/beam（screen 光束）/fly（拋物線）/trail（13 點拖尾）（island scenes.js:12-85）。調色盤相同：gold #ffcc54、blue #80eaff、pink #ff92cd、green #b3fc94、ink #60382e，tint 字母 a/b/p/g/r/w。
- cue() 是大型 switch（55–155 case），每個 motif 是「物件本體演出」：有輪廓、漸層、陰影、部位獨立運動（如 christmas 鯨魚尾鰭分開拍、zero 貓/靴子/票券 Path2D 造型、guozi2 紙馬/紙魚/水蛇、island 紙船含乘客、海鷗群分組）。註解反覆強調貼合原畫：跟著已畫好的鰭/手/尾巴、沿原線條描光、不新增道具（zero scenes.js 註解「Follow the mouth and trace its spiralling ridges…without adding a new prop」；mist 未解的徽章輻條保持暗、終頁才亮那一段）。
- 環境 ambient 與事件分離：score 第一欄是光線/天氣（sun/night/sea:水位/rain/wood/sky/dusk/ember…），ambient(light,t,n) 以 t 驅動雨、海面閃光、塵埃、霧、星（island scenes.js:86-169；zero ambience :732-752）。ambient 是全頁持續層，事件是句級前景層，兩者都只吃 audio t。特殊頁有專屬邏輯（如 island p75 visitors 鳥群、ambient 對該頁直接 return 避免雜點）。

### 淡入淡出與緩動
- smoothstep ease：`smooth=x²(3−2x)`；fade(u,w=.18)=smooth(u/w)·smooth((1−u)/w)（island scenes.js:9-10）。
- 每事件繪製時 `c.translate(x,y); c.globalAlpha=fade(u, min(.18,.32/duration))`（island scenes.js:743-746）——短事件淡入更快，長事件封頂 .18。cue 收到 (name, elapsed秒, u=elapsed/duration, args)，內部再用 smooth/ramp/span 分段（zero：ramp/span，scenes.js:6-8）。
- 隨機一律種子化：`rand=i=>frac(sin(107.39i+17.53)*13758.545)`，粒子位置是 i 與 t 的函數，seek 回去完全重現，不用 Math.random。

### 模式與 reader 整合
- 三模式 still/live/eco 全館一致：still=靜態看圖（canvas 隱藏、無反白、句子不可點）、eco=只反白不畫、live=反白+動畫+點句重聽；prefers-reduced-motion 預設 still；localStorage 記偏好（island motion.js:31,79-94；christmas sky.js:29-32,110-125）。
- motion.css 只管模式列、z-phrase/z-current 反白（#ffdf91 底）、canvas 定位；動畫本體全在 canvas，不用 CSS animation 演故事（CSS 僅 UI 過渡）。
- reader 負責翻頁/音檔/目錄/挑戰，motion 負責 cue 綁定（把 cue 長度切回文字節點成 z-phrase）與畫面；兩者以 page(n,…)/clear() 交接，文字與 cue 長度不符 throw。

## 3. 每本特色（一句話 + 證據）

1. **躲避球**：唯一單檔、唯一原圖取樣修補（samplePlate）+ 球體 route 關鍵姿勢插幀；道具移動時遮蓋後方球場。dodgeball-s1.html:2216,2258,2632。
2. **聖誕鯨魚**：cloud sentence-timeline，`.3-.79` 句內窗最精細；手寫對白節拍、停頓無脈衝、回聲方向性。scenes.js:348-353,436-482；sky.js:92-94 以 cueSpan 算 dt。
3. **國字Ⅱ**：motif 庫最大（155 case）、score 最長（75KB）；沿用Ⅰ繪圖但每句事件對時，道具全是劇情專屬（紙馬、成語獸、縫被子蓋鐘）。scenes.js:76,1173,1263-1284。
4. **第零號月台**：anchor-word 對時（詞級）+ Path2D 手繪道具（貓、靴、票、貝殼）+ 前 5 頁 theatre 專場；舞台 307.2×256。scenes.js:3,455,732,755,768,878。
5. **霧鎮**：phrase-field + 200×100 寬幅舞台；線索型演出（徽章輻條、圖表保持乾淨供比對），ambient 依光線（amber 等）。scenes.js:78,90,564-628,641。
6. **國字Ⅰ**：pose 代號表抽象層（score 只寫代號，座標在 poses 表），`@咒字/~墨跡` 語意符號。scenes.js:577-581,711-714,801-815。
7. **恐龍島**：phrase-index 型，duration=0 跟句；雨要躲在玻璃後、避開人物（clip 區域逐頁寫死）。scenes.js:1-2,78,118,484-486,559。
8. **無人島**：phrase-index 型的範本實作，註解最完整；sea:水位 ambient、p75 鳥群專場、結局三頁共用 score 前段。scenes.js:1-2,86,170,624-625,724-749。
9. **星際維修**：300×200 寬舞台、score 96KB（座標最密）；信封彈道各自 roll/pitch、watchDetail 內嵌高解析局部圖放大。scenes.js:1,96,114,514-516,613-641。

## 4. 《深海棋盤》原版（HEAD 31abd23）與一致規格的差距

原版其實已借用外觀（檔頭自述「Like the other books (island scenes.js), effects are screen-blended glows…」），但結構上是簡化版：

| 面向 | 9 本原作一致規格 | 深海原版 HEAD | 差距 |
|---|---|---|---|
| 時間 | audio.currentTime 純函數，事件 start/duration 秒 | reader 以 lineProgress（句內比例）+ animTime 相位驅動（reader.js drawScene/loop） | seek 後相位不完全由 MP3 決定；事件無獨立秒數 |
| 事件 | ~12/頁，句序.分數，多事件同時/延遲 | ACTIONS[page][line] 每頁固定 3 個 action 名（240 個），一句一動 | 密度約 1/4；無同時層、無延遲入場 |
| 座標 | 200×200 插畫座標，逐事件 x,y 對齊物件 | 無座標表，act() 內寫死比例（水面 h*.9、燈塔 w*.88,h*.1、棋盤 w*.5,h*.9…） | 所有頁物件都在同一位置，與插畫不對齊（底帶/角落演出） |
| 原語 | paint() 工具箱+漸層/陰影/部位運動的道具本體 | glow/waveLines/ripple/boardHint/pieceDot/turtleHint/beam/boatHint 等「hint」線框（檔名自述 hint） | 線框暗示 vs 物件本體；無 halo/twinkle/trail/fly 等共用原語 |
| 環境 | ambient 第一欄，全頁持續、逐頁光線/水位 | 無 ambient 層，波浪線寫在每個 action 裡 | 環境與事件未分離，天氣/光線不隨頁 |
| 淡入淡出 | fade(u) globalAlpha 包絡 | 無包絡，action 隨句硬切（靠 lineProgress 內部 lerp） | 句界跳變 |
| 模式 | still/live/eco + reduced-motion 預設 still | 三模式有（reader.js:19-20,44-46），但無 reduced-motion 預設 | 小差距 |
| 隨機 | 種子 rand，決定性 | Math.sin 相位為主，大致決定性 | 小差距 |

結論：原版深海是「同風格的縮減版」——少了 score DSL、座標表、ambient、fade 包絡與道具本體。重做應補齊這五件，而不是換成另一種技術（Hybrid 分層即是另一種技術，品質被質疑的可能原因之一是與全館語言不一致）。

## 5. 重做規格（私人測試版採用）

照 island/dino/starcrew 的 phrase-index 型（與深海方形插畫最合）：
- 舞台 200×200 插畫座標，canvas 覆蓋 contain 後的插畫矩形，setTransform 對映。
- score：`ambient;cue序[.分數] motif x y 秒數 參數…`，cue 序對 CHESS_CUES（標題=0，含子句），start=cueStart+分數×cue長，duration 秒，fade 包絡同 island 公式。
- paint() 原語照原作（shape/oval/dot/line/halo/twinkle/star/leaf/droplet/beam/fly/trail）+ 深海道具本體：stone（黑/白圍棋子落子：漸層、影、落點環）、boardLight（格線逐條亮）、turtleEye（眨眼+眼神光，貼原畫眼睛）、beamSweep（燈塔光柱掃）、wake/boatLamp、vortex（漩渦螺旋）、tideLine（水位升降）、shellOpen、crabWalk、netLift、carveText（刻字逐字亮）、constellation、moonPull、steam、rain/gust（ambient+事件）、steps、heart、signal、travel/path、ping、spark、glow、wave、ripples、drip、foam、lampCone、pageTurn、lockKey、doorLight。
- ambient 逐頁：sun/dusk/night/sea:水位/rain/storm/wood（室內塵光），全程吃 audio t。
- motion：frameClock 30fps+guard、MP3 唯一時鐘、t=0 不畫、暫停凍結、seek 決定性、三模式+reduced-motion、點句 seek、反白共用 cue。
- 覆蓋：80 頁全 score（每頁 10–14 事件），座標逐頁對 contact sheet 物件位置手工錨定（棋盤/阿龜眼/燈塔燈室/船/月亮/貝殼/螃蟹/手等）。

誠實限制：座標由 contact sheet 目視估計（200 座標約 ±8），未逐頁在 iPad 上對位微調；motif 為原作式光影道具演出，不移動原畫人物本體（與 9 本原作相同，非 Hybrid 分層）。
