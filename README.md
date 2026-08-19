# 司律備考 (silu-mentor)

> **專為台灣司法官、律師國家考試（一試選擇題、二試申論題）打造的全方位 AI 智慧備考與全端學習平台**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers%20%7C%20D1%20%7C%20R2-orange?style=flat-square&logo=cloudflare)](https://developers.cloudflare.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?style=flat-square&logo=drizzle)](https://orm.drizzle.team/)
[![OpenAI](https://img.shields.io/badge/AI-OpenAI%20GPT-412991?style=flat-square&logo=openai)](https://openai.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS%20v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

---

## 📖 專案簡介 (Project Overview)

**司律備考 (silu-mentor)** 是一套現代化、輕量高效的全端法學備考輔助系統，專為準備台灣司法官特考及律師高考的考生所設計。

系統整合了先進的 **AI 大語言模型（OpenAI GPT）**、**向量語意檢索（RAG）**、**全國法規與裁判書資料庫**、**歷屆真題題庫與申論題批改系統**，並提供**語音有聲解題**與**個人化讀書計畫追蹤**，為考生提供全天候的專屬法學教練。

---

## 🌟 核心特色與功能 (Core Features)

### 1. 🤖 AI 智慧法學導師 (AI Legal Mentor)
- **多輪法學對話**：隨時提問法學概念、爭點探討、法條競合與學說實務爭議。
- **教材精準引用 (RAG / File Search)**：基於考生或管理員上傳之參考書、講義，精準標註法條與教材出處。
- **智能圖片辨識與裁切**：支援上傳筆記、講義或題目照片，內建旋轉、四角微調透視與對比度增強，快速發問。
- **透明用量與成本追蹤**：即時計算每次 AI 回覆所消耗的 Token 數量（輸入、快取、輸出、檢索調用）與估算成本。
- **回覆滿意度反饋**：支援針對 AI 回答標記實用度（讚/踩），持續優化輔導品質。

### 2. 📅 讀書計畫與學習診斷 (Study Plan & Diagnostic)
- **智慧排程與任務清單**：自訂目標考科與每日學習時數，系統自動拆解每日學習任務。
- **今日與昨日進度追蹤**：首頁直觀顯示今日完成度、待辦事項，以及昨日學習總結與接續建議。
- **AI 學習成效分析**：根據學生的作答正確率、做題紀錄與反思弱點，透過 AI 產出「強項分析」、「盲點診斷」、「下一步行動建議」與「精準教材推薦」。
- **數位筆記與截圖系統**：可隨時儲存筆記、設定標籤與分類，並支援關聯影音課程時間戳記截圖。

### 3. 📝 真題練習與實戰中心 (Practice Lab)
- **一試選擇題測驗**：收錄歷屆司律一試真題，支援即時作答、正誤判斷與詳細解析。
- **考後 AI 真題教練 (Practice Coach)**：答錯時自動啟動一對一深入輔導，診斷法學觀念斷層並提供補強路徑。
- **二試申論題 AI 批改 (Essay AI Grading)**：
  - 多維度 Rubric 評分標準（爭點辨識度、法條適用、學說與實務見解涵攝、論述結構與邏輯）。
  - 提供評分等級（優/良/尚可/待加強）、精確扣分原因與範文重寫建議。

### 4. ⚖️ 法律研究與檢索中心 (Legal & Judicial Research)
- **全國法規資料庫檢索**：支援匯入全國法規資料庫全量 XML 壓縮包，提供法規與條文的快速階層式檢索。
- **司法院裁判書檢索與自動同步**：
  - 串接司法院開放資料 API，支援裁判字號、法院、案由與內文關鍵字檢索。
  - 內建 Cloudflare 定時排程（Cron Triggers），在開放時段自動背景批次同步最新裁判書。
- **憲法法庭判決與解釋**：支援大法官解釋與憲法法庭判決結構化解析。
- **法律百科 / 辭典速查**：首頁與檢索頁面提供隨機法學詞條卡片與關鍵字即時查詢。
- **七大法科核心考點速查**：涵蓋刑法、刑事訴訟法、民法、民事訴訟法、憲法、行政法、商事法之高頻必考爭點與解題心法。

### 5. 🎧 多媒體與影音學習 (Multimedia & Audio)
- **有聲解題播放器 (Listening Player)**：
  - 歷屆真題與重要爭點語音講解，支援章節跳轉、多段音訊連續播放。
  - 即時 SRT 字幕同步滾動顯示與關鍵字高亮。
- **YouTube 課程與清單整合**：
  - 支援將 YouTube 試聽課程與播放清單收錄至「我的課程」。
  - 內建倍速播放（0.75x ~ 2.0x）、章節跳轉與隨堂筆記功能。
- **法學雜誌與期刊導讀**：解析匯入法學雜誌文章，自動萃取文章摘要、核心考點與適用考科。
- **專注背景音樂 (Focus Music)**：內建專注背景白噪音與 Lofi 音樂快速播放。

### 6. 🛠️ 全功能管理後台 (Admin Panel - `/admin`)
- **文件與向量庫管理**：上傳 PDF/講義文件至 Cloudflare R2，自動註冊並同步至 OpenAI 向量檢索索引庫。
- **真題來源管理**：考選部歷屆試題自動爬取、解析與題庫入庫。
- **法規庫管理**：支援上傳全國法規壓縮檔 (`.zip`)，批次解壓縮並入庫。
- **影音與有聲資源管理**：上傳音訊檔案、編寫講解腳本、字幕時間軸對齊。
- **系統用量監控**：即時掌握所有 OpenAI API 請求紀錄、Token 消耗與累積費用。

---

## 🏗️ 系統架構與技術棧 (Architecture & Tech Stack)

```mermaid
graph TD
    User["使用者 / 考生 (Browser)"]
    Admin["管理員 (Admin Portal)"]

    subgraph Frontend["前端層 (Next.js 16 + React 19)"]
        UI_Home["首頁 (AI 教練對話 / 辭典 / 倒數)"]
        UI_Plan["學習中心 (讀書計畫 / 實戰 Lab / 法律檢索)"]
        UI_Admin["管理後台 (教材向量化 / 題庫 / 法規匯入)"]
        UI_Player["多媒體層 (HLS / YouTube / 有聲字幕播放器)"]
    end

    subgraph EdgeRuntime["邊緣運行層 (Cloudflare Workers + Vinext)"]
        API_Chat["/api/chat & /api/practice-coach"]
        API_Grading["/api/essay-grading"]
        API_Judicial["/api/judicial-search & sync"]
        API_Resources["/api/resources & documents"]
        Cron["Cloudflare Cron Trigger (裁判書同步)"]
    end

    subgraph Storage["資料與儲存層 (Cloudflare & Drizzle)"]
        D1[("Cloudflare D1 (SQLite Database)")]
        R2[("Cloudflare R2 (物件儲存: 講義 / 音訊 / 截圖)")]
    end

    subgraph AI_Services["AI 服務層 (OpenAI API)"]
        GPT["GPT-4o / GPT-5.6-Luna (對話 / 批改 / 診斷)"]
        VectorStore["OpenAI Vector Store (File Search RAG)"]
    end

    User --> UI_Home & UI_Plan
    Admin --> UI_Admin
    UI_Home & UI_Plan & UI_Admin --> EdgeRuntime
    EdgeRuntime --> D1 & R2
    EdgeRuntime --> AI_Services
    Cron --> API_Judicial
```

| 領域 | 技術選型 | 說明 |
| :--- | :--- | :--- |
| **前端框架** | **Next.js 16 (App Router) + React 19** | 最新 React Server Components (RSC) 架構 |
| **樣式庫** | **Tailwind CSS v4 + PostCSS** | 極速樣式編譯與現代響應式設計 |
| **建置與邊緣框架** | **Vinext + Vite 8** | Cloudflare 官方 Vite + Next.js Edge 運行環境 |
| **邊緣伺服器** | **Cloudflare Workers** | 全球邊緣低延遲運算，支援 Node.js 兼容層 |
| **資料庫** | **Cloudflare D1 (SQLite) + Drizzle ORM** | 邊緣原生關聯式資料庫與 Type-safe ORM |
| **物件儲存** | **Cloudflare R2** | 存放講義文件、筆記截圖、語音解題音訊與封面 |
| **AI 模型整合** | **OpenAI API (GPT & File Search)** | 對話輔導、申論批改、成效分析與向量語意檢索 |
| **多媒體與解析** | **hls.js, fflate, fast-xml-parser** | 影音播放、ZIP 解壓縮、法規 XML 解析 |

---

## 📁 專案目錄結構 (Project Structure)

```text
silu-mentor/
├── app/                           # Next.js App Router 頁面與 API 路由
│   ├── page.tsx                   # 系統首頁 (AI 導師對話、指令側欄、速查卡片)
│   ├── layout.tsx                 # 全域版面配置與字體設定
│   ├── globals.css                # Tailwind CSS 4 全域樣式
│   ├── chatgpt-auth.ts            # ChatGPT / SIWC 認證整合工具
│   ├── course-video-player.tsx    # YouTube 影音播放器元件
│   ├── listening-player.tsx       # 有聲解題與字幕同步播放器元件
│   ├── admin/
│   │   └── page.tsx               # 後台管理介面 (教材、題庫、法規、用量)
│   ├── plan/
│   │   ├── page.tsx               # 讀書計畫、學習紀錄、筆記本、課程專區
│   │   ├── practice-lab.tsx       # 實戰測驗、申論批改、AI 真題教練
│   │   ├── legal-research-tabs.tsx# 法律檢索中心分頁切換
│   │   ├── legal-search.tsx       # 全國法規與條文檢索元件
│   │   └── judicial-search.tsx    # 司法院裁判書檢索元件
│   └── api/                       # 後端 API 端點
│       ├── chat/                  # AI 對話、歷史紀錄、滿意度反饋
│       ├── practice/              # 真題練習、AI 真題教練
│       ├── essay-grading/         # 二試申論題 AI 批改評分
│       ├── dashboard/             # 學習儀表板與進度數據
│       ├── study-plan/            # 讀書計畫與任務排程
│       ├── learning-records/      # 每日學習反思紀錄
│       ├── learning-analysis/     # AI 學習成效診斷分析
│       ├── notes/                 # 筆記與圖片附件管理
│       ├── my-courses/            # 我的影音課程清單
│       ├── legal-documents/       # 法規資料庫檢索
│       ├── legal-dictionary/      # 法律辭典查詢
│       ├── judicial-search/       # 裁判書查詢
│       ├── judicial-sync/         # 司法院裁判書定時同步
│       ├── exam-questions/        # 真題題庫管理
│       ├── exam-sources/          # 試題來源爬蟲與解析
│       ├── resources/             # 學習資源、章節、雜誌匯入
│       ├── listening/             # 有聲解題音訊與字幕
│       ├── documents/             # R2 文件上傳與向量索引
│       └── usage/                 # Token 用量與花費統計
├── db/
│   ├── index.ts                   # Drizzle D1 Client 初始化
│   └── schema.ts                  # 全站資料表 Schema 定義 (20+ 張資料表)
├── lib/
│   ├── openai.ts                  # OpenAI API 串接與指數退避重試邏輯
│   ├── legal-parser.ts            # 全國法規資料庫 XML 解析器
│   ├── constitutional-parser.ts   # 憲法裁判與釋字解析器
│   ├── core-exam-points.ts        # 七大法科核心考點庫
│   ├── srt.ts                     # SRT 字幕解析與時間軸處理
│   ├── magazine.ts                # 法學雜誌結構化萃取工具
│   ├── taipei-time.ts             # 台北時區 (UTC+8) 時間計算
│   └── youtube-playlist.ts        # YouTube 清單解析與元資料萃取
├── scripts/                       # 建置與環境驗證腳本
│   ├── build-verified.sh          # 嚴格驗證建置腳本
│   ├── install-ci.sh              # CI 依賴安裝腳本
│   ├── sites-env.sh               # 隔離環境執行腳本
│   └── validate-artifact.sh       # Artifact 產物驗證腳本
├── worker/
│   └── index.ts                   # Cloudflare Worker 入口與 Cron 觸發排程
├── .openai/
│   └── hosting.json               # D1 與 R2 Cloudflare 綁定宣告
├── drizzle.config.ts              # Drizzle Kit 設定檔
├── vite.config.ts                 # Vite + Vinext + Cloudflare 整合設定
├── package.json                   # 專案依賴與腳本定義
└── tsconfig.json                  # TypeScript 編譯設定
```

---

## 🗄️ 資料庫結構概覽 (Database Schema)

資料庫使用 **Cloudflare D1 (SQLite)** 並透過 **Drizzle ORM** 進行型別安全管理，涵蓋以下核心模組：

| 模組 | 資料表名稱 | 用途說明 |
| :--- | :--- | :--- |
| **文件與索引** | `documents` | 儲存 R2 講義檔案資訊、OpenAI File ID 與向量索引狀態 |
| **AI 對話** | `chat_sessions`, `chat_messages` | 對話對話階段、歷史訊息、引用出處與 Token 成本紀錄 |
| **學習計畫** | `study_plans`, `study_tasks` | 個人讀書計畫與每日指定學習任務 |
| **學習紀錄** | `study_records`, `student_memos` | 每日學習反思、答題狀況、弱點標記與備忘錄 |
| **成效診斷** | `learning_analyses` | AI 診斷產出的強項、盲點、行動策略與推薦內容 |
| **真題題庫** | `exam_questions`, `exam_attempts` | 歷屆選擇題/申論題、題幹、標準答案、評分 Rubric 與作答紀錄 |
| **真題教練** | `exam_coach_messages` | 錯題後 AI 真題教練的一對一對話脈絡 |
| **試題爬蟲** | `exam_sources`, `exam_source_items` | 歷屆試題網站來源、下載進度與試卷解析狀態 |
| **法規資料** | `legal_documents`, `legal_articles`, `legal_data_sources` | 全國法規、條文內容與法規庫壓縮包匯入進度 |
| **裁判資料** | `judicial_cases` | 司法院裁判書案號、主文、裁判日期與全文檢索資料 |
| **學習資源** | `learning_resources`, `resource_segments`, `course_collections`, `my_courses` | 書籍、課程、章節、YouTube 收藏與學習清單 |
| **有聲解題** | `listening_solutions`, `listening_audio_segments`, `listening_subtitle_cues` | 有聲解析腳本、音訊分段儲存 Key 與 SRT 字幕時間戳記 |
| **筆記系統** | `saved_notes`, `note_attachments` | 學生筆記、標籤與課程截圖附件 |
| **系統監控** | `usage_logs`, `app_settings`, `message_feedback` | OpenAI Token 消耗統計、全站參數、訊息回饋 |

---

## 🚀 快速開始 (Quick Start)

### 1. 環境需求
- **Node.js**: `>= 22.13.0` (推薦 Node.js 24)
- **Linux / macOS / WSL**
- **Git**

### 2. 複製專案與安裝依賴

```bash
# 複製專案
git clone https://github.com/b827262-cell/silu-mentor-A1.git
cd silu-mentor-A1

# 安裝相依套件
npm install
```

### 3. 一鍵啟動服務 (推薦)

專案已內建全自動一鍵啟動腳本 `start.sh`，會自動檢查 Node.js 版本、自動產生 `.env.local` 範本、安裝依賴套件並啟動服務：

```bash
# 開發模式一鍵啟動 (預設: http://localhost:5173)
./start.sh

# 正式模式一鍵啟動 (建置並運行: http://localhost:3000)
./start.sh prod
```

---

### 4. 手動啟動步驟 (選用)

若您偏好手動執行：

1. **設定環境變數**：在根目錄建立 `.env.local`
   ```env
   # OpenAI API 金鑰 (用於 AI 導師、申論批改、學習分析)
   OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx

   # 預設 AI 模型
   OPENAI_MODEL=gpt-4o

   # (選填) 司法院裁判書開放 API 帳號密碼
   JUDICIAL_API_USER=
   JUDICIAL_API_PASSWORD=
   ```

2. **啟動本機開發伺服器**：
   ```bash
   npm run dev
   ```

開啟瀏覽器造訪 [http://localhost:5173](http://localhost:5173) 即可開始使用！

---

## 📜 常用指令 (NPM Scripts)

| 指令 | 說明 |
| :--- | :--- |
| `npm run dev` | 啟動本機 Vite + Vinext 開發環境（模擬 Cloudflare D1/R2） |
| `npm run build` | 執行嚴格驗證建置並產出 Cloudflare Worker 部署產物 |
| `npm run start` | 啟動建置後的正式伺服器 |
| `npm test` | 執行專案自動化測試與 Preview 驗證 |
| `npm run lint` | 執行 ESLint 程式碼檢查 |
| `npm run db:generate` | 根據 `db/schema.ts` 產生 Drizzle 資料庫遷移檔 |
| `npm run validate:artifact`| 驗證建置產物之 ESM export 與 hosting manifest |

---

## ☁️ 部署指南 (Deployment)

本專案原生支援部署至 **Cloudflare Workers**：

### 透過 GitHub Actions 自動部署
專案已內建 `.github/workflows/cloudflare-dev-entry.yml`，在 GitHub 倉庫設定 Secrets 後即可進行一鍵部署：
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

### 手動透過 Wrangler 部署
```bash
# 1. 建置 Worker 產物
npm run build

# 2. 部署至 Cloudflare Workers
npx wrangler deploy --config ./dist/server/wrangler.json
```

---

## 📊 專案進度與完成度清單 (Project Status)

- [x] **全端框架搭建**：Next.js 16 + React 19 + Vinext + Cloudflare Workers 環境配置完成。
- [x] **資料庫架構**：20+ 張 D1 資料表設計與 Drizzle ORM 關聯對齊。
- [x] **AI 導師對話模組**：支援多輪對話、教材引用、圖片裁切辨識、Token 成本監控與反饋機制。
- [x] **讀書計畫與任務系統**：排程產生、任務勾選、學習紀錄反思、昨日進度接續。
- [x] **AI 學習成效診斷**：自動彙整學習紀錄分析強弱項並產出專屬補強建議。
- [x] **實戰真題中心**：選擇題作答、AI 真題教練錯題輔導、申論題多維度 Rubric 評分。
- [x] **法學檢索系統**：全國法規 XML 匯入與階層檢索、司法院裁判書搜尋與定時同步、七大法科考點速查。
- [x] **多媒體有聲學習**：歷屆試題語音解析播放器、即時 SRT 字幕同步、YouTube 影音課程收藏與倍速播放。
- [x] **管理後台維護**：講義向量化管理、歷屆試題來源爬蟲、法規庫匯入、影音管理與系統用量監控。
- [x] **CI/CD 自動化流程**：GitHub Actions 自動化測試、產物驗證與 Cloudflare 部署流程。

---

## 🗺️ 未來展望與規劃 (Roadmap)

1. **更豐富的題庫來源擴充**：整合近十年司法官、律師、司法三等、高考法制等各類科歷屆試題。
2. **社群與讀書會協作功能**：支援考生之間共享解題筆記、互相評閱申論題。
3. **個人化複習曲線 (Spaced Repetition)**：結合艾賓浩斯遺忘曲線，動態提醒錯題與高頻考點複習。
4. **離線模式與 PWA 支援**：支援離線查閱常用法條與已下載的有聲解題音訊。

---

## 📄 開源授權 (License)

本專案基於私有/開源協定維護，僅供法學學習與備考研究使用。
