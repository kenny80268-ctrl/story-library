# 奇想故事館｜閱讀器進度

## 2026-12-13　無人島生存100天

[海螺裡的約定](island.html)共 8 章、80 頁、24 個任務。阿禾、小米和小逗有一百天的時間找回三種聲音。書中有 16 個選擇、8 道謎題、3 種營地設施和 3 個結局。每條路線有約 37 分鐘的配音。

- 目錄中標有 ✦ 的頁面會讓連播暫停，按「下一頁」繼續。從「背包與營地」可查物資、升級設施、回去解謎和查看結局。
- 存檔使用 `story-island-100-v1`。重新閱讀保留冒險紀錄，再玩一趟保留結局和設定。從書架確認重置會清掉這本書的冒險紀錄與結局，其他三本書不受影響。
- `books/island/story.js` 含 79 頁共用故事及 3 版第 80 頁。封面另計。插畫以 5 張圖集儲存，每張含 16 幅。3 個結局在同一個博物館場景，分別使用第 80、81、82 段配音。
- 文字、角色、任務提示和語音標記會一起計入配音稿的雜湊。執行 `python3 tools/island_audio.py --check` 可離線比對，執行 `python3 tools/test_island.py` 可在有 Chrome 與 ChromeDriver 的電腦測試。合成新配音會消耗 Azure 額度，一般閱讀只播放已有的 MP3。
- [82 段配音](https://github.com/kenny80268-ctrl/story-library/actions/runs/49054981853)及 [Chrome 驗證](https://github.com/kenny80268-ctrl/story-library/actions/runs/49055632519)。實體 iPad Safari 尚未驗證。

## 2026-12-13　書架的重新閱讀與重置進度

- 三本書皆可「重新閱讀」，回到封面並保留答題、收藏和徽章。「重置進度」需先核對書名並按「確認重置」，只清除目前瀏覽器中該書的進度與闖關紀錄，保留閱讀設定。
- [Chrome 測試](https://github.com/kenny80268-ctrl/story-library/actions/runs/49052579599)通過。涵蓋 8 種畫面寬度、續讀、回封面、取消、單本重置、其他書存檔與重新整理。可在專案根目錄執行 `python3 tools/test_shelf_actions.py` 重測。

## 星際維修小隊｜第一季・消失的星際郵路

2026-12-13 [開始閱讀](starcrew.html) · 8 章 80 頁 · 17 個互動任務 · 約 45 分鐘多角色配音。

第一章的文字、插畫、10 段原有錄音和三個任務都已保留。第 11 至 80 頁各有一張新插畫、一個重點詞和一段錄音。章節目錄可展開各頁，✦ 代表維修任務。開啟連續播放會依序跨章，遇到任務停下。按「下一頁」繼續，未完成的任務可從「維修徽章」回去挑戰。第 80 頁播完後留在結局。

| 章別 | 故事頁碼 | 維修臺 |
| --- | --- | --- |
| 一　打嗝的鯨魚號 | 1–10 | 4 皮帶、6 齒輪、8 電子眼 |
| 二　失去光的燈塔 | 11–20 | 14 燈光暗號、18 鏡面反射 |
| 三　水母站的最後一格電 | 21–30 | 24 功率分配、28 太陽能板 |
| 四　一口田裡的小腳印 | 31–40 | 34 管路、38 分水 |
| 五　雪地裡的三座鐘 | 41–50 | 45 溫度、49 時間規律 |
| 六　信袋山下的黃信封 | 51–60 | 55 槓桿平衡、59 分信路線 |
| 七　寄給自己的回信 | 61–70 | 65 迴圈、68 回條 |
| 八　向日葵的生日 | 71–80 | 74 避開碎石、78 反向節奏 |

- 書架與閱讀器繼續使用同一瀏覽器的 `story-starcrew-01`，保留原頁碼、徽章、字級、文字模式與日夜設定。首章集滿三枚可見入隊合照，集滿 17 枚可見向日葵勳章。
- `books/starcrew/story.js` 定義章名、逐頁台詞、注音與任務。閱讀器由 `reader.js` 控制，`workbench.js` 負責第一章和共用維修臺，`repairs.js` 負責其餘七章。書架入口位於 `app.js` 的 `interactiveBooks` 和 `appendBook`。
- `books/starcrew/000.webp` 是橫式書封，001 至 010 為第一章，011 為入隊合照。子目錄 `season/` 內有直式書架封面 cover.webp、011 至 080 內頁和 081 勳章圖。兩個 011 的用途不同。
- `python3 tools/starcrew_audio.py --validate` 檢查四個角色與語音稿。`--check` 離線比對配音稿摘要和 MP3 格式。未加參數會呼叫 Azure 產生缺少或異動的音檔，會使用語音額度。第一章有保護檢查。日常閱讀直接播放儲存的 MP3。
- Chrome 與 ChromeDriver 可執行 `python3 tools/test_starcrew.py` 檢查書架、六種寬度、試玩版存檔、80 張內頁插畫與詞語、17 個任務、所有 MP3 加速連播及進度還原。`python3 tools/test_guozi_reader.py` 另驗證原有兩本書。實體 iPad Safari 仍待驗證。
- [新增 70 段配音](https://github.com/kenny80268-ctrl/story-library/actions/runs/49008259536) · [第一季瀏覽器測試](https://github.com/kenny80268-ctrl/story-library/actions/runs/49009003705) · [第一章原始測試](https://github.com/kenny80268-ctrl/story-library/actions/runs/49005238976)

## 2026-12-13　國字咒術師第一季

以《霧鎮怪奇事件簿》為操作範本，僅更新《國字咒術師》全彩互動版。書架仍開啟 [原本的全彩故事網址](guozi_s1_full_color.html)。保留《霧鎮》的閱讀方式及第 4 頁起的 AI 配音。

- 第一次開啟從封面進入章節扉頁，再到故事第 1 頁。封面、扉頁皆不占用 80 個故事頁碼。有紀錄時沿用原先的頁碼、扉頁、字級、日夜設定、答題與收藏。
- 內頁提供文字模式、字詞小助手、全螢幕、目錄、頁碼跳轉、滑動或方向鍵翻頁。圖文頁保留插畫和正文，文字模式增加字級、選取朗讀及詞語說明。
- 選「AI 故事朗讀」後出現原生播放器，可暫停、繼續與調整進度。連續播放預設關閉。開啟連播時遇到關卡停下，按「下一頁」接續。章節扉頁停留 2.5 秒，可按停止取消。第 80 頁播完不會自動離開。
- 收藏、角色圖鑑、提示與分支選擇仍在。閱讀進度使用同一瀏覽器的 guozi-s1-preview-v1。

## 維護與驗證

- 僅修改國字的行為和排版時，優先編輯 guozi-reader.js 及 guozi-reader.css。共用 style.css 與 index.html 是《霧鎮》的介面來源。
- 需要重新產生全彩版的外框時，在專案根目錄執行 `python3 tools/build_guozi_reader.py`。它會沿用 index.html 的閱讀器結構，原樣保留 bookdata、voiceroles 和 artdata。避免把整份含 Base64 插畫的 HTML 貼到聊天或顯示在終端機。
- 用 `python3 tools/generate_guozi_s1_audio.py --validate` 核對配音資料。單純調整閱讀器不需重新合成音檔。國字音檔發布流程不再改寫書架的 app.js 版本號。
- 本機有 Chrome 和 ChromeDriver 時可跑 `python3 tools/test_guozi_reader.py`。測試用暫時的瀏覽器設定檔，會比對兩本書的按鈕，檢查各頁及互動關卡，並以實際 MP3 測試單頁、連播、跨章、停止及進度還原。
- iPad Safari 實機仍待確認，尤其是跨章後的媒體播放權限和全螢幕支援。

[Chrome 自動測試第 3 次通過](https://github.com/kenny80268-ctrl/story-library/actions/runs/49002859755)。測試涵蓋 320、360、390、820、1152 像素寬度。已核對 80 個音檔及其清單，播放測試採用其中數頁。
