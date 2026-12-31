# 深海棋盤功能修正 01-07 報告

| 編號 | 結果 | 說明 |
|---|---|---|
| 01 封面朗讀 | 已接按鈕+音檔流程 | 封面顯示 AI 朗讀，讀 books/chess/audio/000.mp3；tools/chess_audio.py 新增封面軌（旁白角色），GitHub Actions chess-audio 用既有 AZURE_SPEECH_KEY secret 產生（Azure 免費額度流程，未付費、未用裝置朗讀冒充）。 |
| 02 本頁重播 | 已修 | 重播 seek 0，包含頁面標題。 |
| 03 動畫同步 | 已驗證 | 400句 ACTIONS 對應表不變、未減少動畫；Node draw 400 次 0 錯誤，cues 80頁。 |
| 04 暫停繼續 | 已修 | 動畫時鐘只在朗讀中累積，暫停凍結、繼續不跳相位；音訊由 reader-v2 從原 currentTime 續播。 |
| 05 裝置朗讀備援 | 已修 | AI error/play 失敗顯示裝置朗讀按鈕（含封面文字），AI 成功播放時隱藏。 |
| 06 閱讀紀錄 | 已修 | reader 改用書架同一 chess-v1 {page,visited}，舊 chess-page/chess-visited 自動遷移，重置/繼續一致，不動其他書。 |
| 07 全螢幕 | 已修程式相容 | webkit 前綴、standalone 提示、apple-mobile-web-app meta+manifest。實體 iPad 未實測。 |
| 08 棋盤互動 | 未開發 | 依指示暫不開發。 |

測試：JS 語法、chess_audio --validate（81軌）、draw400、本地 server 80圖/80音（封面音檔產生後81音）、離線清單重建、Pages 部署版本確認。
未解決：實體 iPad Safari/主畫面未實測；封面音檔已由 GitHub Actions 產生（000.mp3）。workflow 驗證步驟仍寫30軌（token 無 workflow scope 未能更新該檔），不影響產生。
