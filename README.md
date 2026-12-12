# 奇想故事館

可直接用瀏覽器開啟 `index.html`。無須 npm、後端、API Key 或資料庫。

## GitHub Pages 部署
1. 新建公開 repository，例如 `story-library`。
2. 解壓 ZIP，把 `index.html`、`style.css`、`app.js`、`catalog.js`、`books/`、`.nojekyll` 和本 README 上傳到 repository 根目錄，保持資料夾結構。
3. Settings → Pages → Build and deployment → Source: Deploy from a branch → main / (root) → Save。
4. 等 GitHub Pages 顯示網址後，在 iPad Safari 開啟；可透過分享 → 加入主畫面（視 iPadOS 版本而定）。

## 內容與功能
- 霧鎮怪奇事件簿：54 頁；國字咒術師：10 頁試閱。
- 原書圖文頁、文字模式、注音解釋、中文語音朗讀（使用瀏覽器／作業系統語音）、章節跳轉、頁碼跳轉、滑動翻頁、日夜色調、PDF 原檔。
- 每本書的最後停留頁碼與偏好儲存在該瀏覽器 localStorage，不會跨裝置同步；清除瀏覽器資料可能消失。
- 朗讀依設備是否支援 Web Speech API 及中文語音而定。全螢幕依瀏覽器支援而定。
- GitHub Pages 是公開網站，勿放私人資訊；本網站沒有登入或追蹤程式。

## 新增故事
在 `books/<id>/` 放入依序編號的 `001.webp`、`002.webp`… 和 `book.pdf`；在 `catalog.js` 的 BOOKS 陣列新增書籍資訊：id、title、subtitle、genre、description、toc（page/title）、pages（title/paragraphs/vocab）。每個 vocab 包含 word、zhuyin、meaning。保留既有 id 即可保留閱讀位置。
