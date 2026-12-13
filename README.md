# 奇想故事館

[開啟故事書架](https://kenny80268-ctrl.github.io/story-library/) · [閱讀《星際維修小隊》第一季](https://kenny80268-ctrl.github.io/story-library/starcrew.html) · [閱讀器進度與測試](PROJECT_STATUS.md)

閱讀時使用網站內的插畫和錄音，無須安裝套件或輸入金鑰。

## GitHub Pages 部署
1. 新建公開 repository，例如 `story-library`。
2. 保留根目錄的 HTML、JS、CSS 和完整的 `books/` 目錄。三本書的入口依序為 `index.html`、`guozi_s1_full_color.html` 和 `starcrew.html`。
3. Settings → Pages → Build and deployment → Source: Deploy from a branch → main / (root) → Save。
4. 等 GitHub Pages 顯示網址後，在 iPad Safari 開啟；可透過分享 → 加入主畫面（視 iPadOS 版本而定）。

## 從書架重新開始

- **重新閱讀**會回到該書封面，保留答題紀錄、咒術收藏和維修徽章。
- **重置進度**會先顯示書名。按「確認重置」才會清掉這本書的閱讀與闖關紀錄，其他書和閱讀設定會保留。尚無紀錄時按鈕會呈現灰色。
- 在有 Chrome 和 ChromeDriver 的環境下，可執行 `python3 tools/test_shelf_actions.py`。測試使用獨立的本機瀏覽器設定檔。

## 內容與功能
- 《霧鎮怪奇事件簿》共 54 頁。
- 《國字咒術師》第一季共 8 章、80 頁。
- 《星際維修小隊》第一季〈消失的星際郵路〉共 8 章、80 頁，含 17 個維修任務。已讀過試玩版的讀者可沿用原本的進度，或從目錄直接選第二章。
- 原書圖文頁、文字模式、注音解釋、中文語音朗讀（使用瀏覽器／作業系統語音）、章節跳轉、頁碼跳轉、滑動翻頁、日夜色調、PDF 原檔。
- 每本書的最後停留頁碼與偏好儲存在該瀏覽器 localStorage，不會跨裝置同步；清除瀏覽器資料可能消失。
- AI 故事朗讀播放預先產生的 MP3。選取文字朗讀及詞語發音依裝置的 Web Speech API 及中文語音支援而定。全螢幕依瀏覽器支援而定。
- GitHub Pages 是公開網站，勿放私人資訊；本網站沒有登入或追蹤程式。

## 新增故事
在 `books/<id>/` 放入依序編號的 `001.webp`、`002.webp`… 和 `book.pdf`；在 `catalog.js` 的 BOOKS 陣列新增書籍資訊：id、title、subtitle、genre、description、toc（page/title）、pages（title/paragraphs/vocab）。每個 vocab 包含 word、zhuyin、meaning。保留既有 id 即可保留閱讀位置。
