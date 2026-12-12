# 奇想故事館｜閱讀器進度

## 星際維修小隊｜第一章試玩版

2026-12-13 加入第三本故事 [〈打嗝的鯨魚號〉](starcrew.html)。目前只開放第一章，有完整結局。保留另外兩本書的閱讀方式和原始音檔。修改書架時保留三個入口，舊的 magic 試閱版仍隱藏。

- 10 個故事頁、封面和集滿徽章後的合照。每頁一個可點選的重點詞，附注音和解釋。旁白、阿澈、豆豆及外婆共四個配音角色，10 段 MP3 共約 6 分 58 秒。
- 第 4 頁挑選皮帶，第 6 頁試轉齒輪，第 8 頁操作電子眼。連播時在任務頁停下，按下一頁接續。可跳過或重玩，從「維修徽章」直接回到任務頁。
- 書架與閱讀器從同一個瀏覽器的 story-starcrew-01 讀取進度、徽章、字級、文字模式及日夜設定。
- 故事、角色及任務文字集中在 books/starcrew/story.js。reader.js 控制閱讀與朗讀，workbench.js 負責三個互動示意圖。插畫使用獨立 WebP 檔。000 是封面，001 至 010 為各頁，011 為合照。請直接讀小檔案，避免把圖檔或語音內容貼入對話。
- 執行 `python3 tools/starcrew_audio.py --check` 可離線比對文字與音檔索引。重新配音會使用 Azure 語音額度，只有變更的段落需要合成。
- Chrome 與 ChromeDriver 可搭配 `python3 tools/test_starcrew.py` 測試書架、六種寬度、音檔、闖關及進度還原。另有 `python3 tools/test_guozi_reader.py` 驗證先前兩本的閱讀操作。
- [配音紀錄](https://github.com/kenny80268-ctrl/story-library/actions/runs/49004711747)。另見 [閱讀測試](https://github.com/kenny80268-ctrl/story-library/actions/runs/49005238976)。iPad Safari 實機播放尚未驗證。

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
