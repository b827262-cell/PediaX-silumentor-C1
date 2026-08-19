# PediaX · SiluMentor (智匯司律與會計國考平台)

> **專為台灣司法官、律師國家考試與中級會計學考生打造的次世代 AI 深度備考與智慧知識庫系統**
> **全新搭載 Google Gemini 3.7 Flash 混合推理引擎 (Hybrid Reasoning) · 多模態視覺 OCR · 思考推導鏈 (Chain-of-Thought)**

[![Gemini 3.7 Flash](https://img.shields.io/badge/AI-Gemini%203.7%20Flash-4285F4?style=flat-square&logo=google)](https://deepmind.google/technologies/gemini/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers%20%7C%20D1%20%7C%20R2-F38020?style=flat-square&logo=cloudflare)](https://developers.cloudflare.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-C5F74F?style=flat-square&logo=drizzle)](https://orm.drizzle.team/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind-CSS%20v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

---

## 📖 專案簡介 (Project Overview)

**PediaX · SiluMentor (智匯司律與會計國考平台)** 整合了 **iBrainPediaX** 的跨學科教材錨定、申論層次審查、多模態考題 OCR 與 **silu-mentor** 的全方位司律備考架構、司法院判決背景同步、真題教練、有聲字幕解題及讀書計畫管理。

專案全面採用 **Google Gemini 3.7 Flash** 深度思考推導模型，具備毫秒級極速解答與深層思維鏈 (Thinking Chain) 雙模式，結合 Cloudflare Workers 全球邊緣運算、Cloudflare D1 分散式 SQLite 與 Cloudflare R2 物件儲存，為考生打造零延遲、高精度、高可用性的專屬全天候 AI 考典教練。

---

## ⚡ Gemini 3.7 Flash 特色新 UI (New UI & AI Engine)

### 1. 🧠 混合推理模式 (Hybrid Reasoning) 與思考預算控制 (Thinking Budget)
- **極速秒答模式 (Flash Instant)**：0 Token 思考預算，用於法條速查、名詞定義、會計科目確認，達到毫秒級即時響應。
- **深度思維鏈模式 (Deep Thinking)**：支援自訂思考預算（1,024 ~ 16,384 Tokens），AI 在生成答案前於背景完成嚴謹的法律階層檢驗（構成要件 ➔ 違法性 ➔ 罪責）或會計現值折現計算推導。
- **💭 可折疊思維鏈卡片 (Collapsible Chain-of-Thought)**：使用者可一鍵展開 AI 內部的思考推導全過程，清晰掌握解題心法與推理邏輯。

### 2. 🎛️ 雙學科專業矩陣切換 (Cross-Discipline Domain Switcher)
- ⚖️ **司法官・律師國考 (Law Exam Hub)**：刑法、刑事訴訟法、民法、民事訴訟法、憲法、行政法、商事法。
- 📊 **中級會計學 (Intermediate Accounting Lab)**：IFRS/EAS 準則、金融資產衡量、使用權資產租賃分錄、存貨成本流轉、減損測試與收入認列。
- 🌐 **跨學科全方位整合模式**：針對跨考法研所、會計師、公職法制之綜合考題進行跨界診斷。

### 3. 📷 Gemini 3.7 多模態視覺 OCR 工作室 (Multimodal Vision Studio)
- 支援考題照片、手寫筆記、教材章節直接拖曳上傳（JPG / PNG / WebP 上限 8MB）。
- 內建 90 度旋轉、高對比度增強與四角透視校正。
- 自動辨識考題科目（法律 vs 中會）、重建數學公式與表格分錄，並優先回應學生手寫圈選的疑問與筆記痕跡。

---

## 🌟 核心功能模組 (Core Feature Modules)

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   PediaX · SiluMentor 核心功能導覽                     │
├───────────────────┬───────────────────┬────────────────────────────────┤
│ 💬 AI 導師 (Chat) │ 📝 全真試題庫     │ 🎯 爭點引導拆解 (Guided Drills)│
│ • Gemini 3.7 思維 │ • 114 年國考真題  │ • 5 步驟要件階層檢驗           │
│ • Token 成本透明度│ • 1-on-1 真題教練 │ • 正誤即時反饋與示範架構       │
├───────────────────┼───────────────────┼────────────────────────────────┤
│ ✍️ 二試申論批改   │ 📷 多模態 OCR     │ ⚖️ 法規與裁判檢索              │
│ • 5 維度 Rubric   │ • 拍照上傳即時解  │ • 全國法規 + 司法院裁判庫      │
│ • 名師擬答逐段對照│ • 會計分錄表格辨識│ • 法律辭典 + 七大法科考點      │
├───────────────────┼───────────────────┼────────────────────────────────┤
│ 🎧 多媒體有聲專區 │ 📅 讀書計畫與成效 │ 🛠️ 管理後台 (/admin)           │
│ • 同步 SRT 字幕   │ • 每日任務排程    │ • 講義向量庫索引 (File Search) │
│ • YouTube 課程整合│ • AI 學習盲點診斷 │ • 題庫爬蟲與法規匯入           │
└───────────────────┴───────────────────┴────────────────────────────────┘
```

### 1. 🤖 AI 智慧法學與會計導師 (AI Mentor & Thinking Studio)
- **多輪對話與脈絡延續**：支援法律爭點探討、法條競合、學說實務見解分歧與會計公報適用。
- **精準教材證據引用**：結合參考書章節、頁碼與法條依據，杜絕 AI 幻覺。
- **透明用量與成本監控**：即時計算每次請求消耗之 Prompt Tokens、Completion Tokens、Thought Tokens 與預估成本（USD）。
- **一鍵筆記收藏與反饋**：支援將優秀解答一鍵加入「我的筆記本」，並提供讚/踩評分機制。

### 2. 📝 全真題庫與實戰測驗中心 (Practice Lab)
- **114 年國考選擇題庫**：收錄歷屆司律一試真題與中會精選試題。
- **即時核對與統計**：即時答案核對、解析顯示與各考科弱點熱力圖。
- **AI 真題教練 (1-on-1 Practice Coach)**：答錯時自動啟動一對一深入輔導，精準診斷觀念盲區。

### 3. 🎯 爭點拆解式引導訓練 (Guided Issue-Spotting)
- **5 步驟漸進引導**：
  1. 爭點定位 (Issue Spotting)
  2. 規範基礎 (Statutory Rules)
  3. 事實特徵 (Key Facts)
  4. 涵攝檢驗 (Application)
  5. 結論推導 (Conclusion)
- **作答軌跡持久化**：每次訓練進度自動同步存入 Cloudflare D1，支援跨裝置學習追蹤。

### 4. ✍️ 二試申論題 AI 批改與名師擬答對照 (Essay Review)
- **5 維度 Rubric 評分規準**：爭點辨識（25%）、法律規範（25%）、涵攝論證（35%）、結論與結構（15%）。
- **逐段對比與漏答標註**：精準標記學生答題盲區、法條誤用或學說見解缺漏。
- **高分示範重寫**：針對核心失分爭點產出教學級示範重寫架構。

### 5. ⚖️ 法律與裁判智慧檢索中心 (Legal & Judicial Research)
- **全國法規資料庫即時檢索**：支援法規名稱、條號與條文關鍵字檢索。
- **司法院裁判書檢索與定時同步**：
  - 串接司法院開放資料 API，依法院、案號、裁判字號檢索。
  - 內建 Cloudflare Workers 定時排程（Cron Triggers），背景自動批次同步最新裁判書。
- **七大法科核心考點庫**：精選刑法、刑訴、民法、民訴、憲法、行政法、商事法之高頻必考爭點。

### 6. 🎧 多媒體有聲學習與影音專區 (Multimedia Studio)
- **有聲解題播放器 (Listening Player)**：真題與重要爭點語音講解，支援 SRT 時間軸即時字幕滾動高亮。
- **YouTube 課程整合**：支援將名師試聽課程與播放清單收錄至「我的課程」，支援倍速播放與隨堂截圖筆記。
- **法學期刊導讀與專注音樂**：解析匯入法學雜誌文章精要，內建專注背景白噪音與 Lo-Fi 音樂。

### 7. 📅 智慧讀書計畫與 AI 學習診斷 (Study Planner & Diagnostic)
- **7 日客製化任務清單**：自訂目標考科與每日學習分鐘數，AI 自動拆解每日進度。
- **今日與昨日接續追蹤**：掌握今日進度並回顧昨日未完成任務與錯題弱點。
- **AI 學習成效診斷報告**：產出「強項分析」、「盲點清單」、「下一步行動」與「教材推薦」。

### 8. 🛠️ 全功能管理後台 (Admin Panel - `/admin`)
- **文件與向量庫管理**：上傳 PDF / 講義至 Cloudflare R2，自動註冊並建立語意索引。
- **考選部試題爬蟲**：歷屆考古題自動爬取、解析與題庫入庫。
- **法規壓縮檔批次匯入**：上傳全國法規壓縮檔 (`.zip`) 批次解壓縮入庫。
- **系統用量監控**：即時掌握所有 AI API 請求紀錄、Token 消耗與累積費用。

---

## 🏗️ 系統架構 (System Architecture)

```mermaid
graph TD
    Client["💻 客戶端 (Next.js 16 App Router + React 19)"]

    subgraph EdgeRuntime ["⚡ Cloudflare Workers / Vinext 邊緣執行環境"]
        API_Chat["/api/chat<br/>AI 導師對話 / 思維鏈"]
        API_Ask["/api/ask<br/>教材證據問答 / 申論分析"]
        API_OCR["/api/ocr<br/>多模態視覺辨識解題"]
        API_Practice["/api/practice & coach<br/>真題練習與教練"]
        API_Essay["/api/essay-grading<br/>申論 Rubric 批改"]
        API_Guided["/api/guided-attempts<br/>爭點拆解作答紀錄"]
        API_Search["/api/legal-search & judicial<br/>法規與裁判檢索"]
        Cron["Cloudflare Cron Trigger<br/>裁判書自動背景同步"]
    end

    subgraph Storage ["🗄️ 資料持久與儲存層"]
        D1[("Cloudflare D1 (SQLite)<br/>• 22+ 張關聯式資料表<br/>• 歷屆題庫 / 學習紀錄 / 快取")]
        R2[("Cloudflare R2 (物件儲存)<br/>• 講義教材 / 筆記截圖 / 有聲音訊")]
    end

    subgraph AIServices ["🤖 AI 智能服務層"]
        Gemini["Google Gemini 3.7 Flash<br/>• 思考推導鏈 (Chain-of-Thought)<br/>• 多模態視覺 OCR / 申論評閱"]
        OpenAI["OpenAI API (備用模型 & File Search)"]
    end

    Client --> EdgeRuntime
    EdgeRuntime --> D1
    EdgeRuntime --> R2
    EdgeRuntime --> AIServices
    Cron --> API_Search
```

---

## 📁 專案目錄結構 (Directory Structure)

```text
PediaX-silumentor-C1/
├── app/                           # Next.js App Router 頁面與 API 路由
│   ├── page.tsx                   # Gemini 3.7 Flash 特色新 UI 首頁 (8 大核心模組)
│   ├── layout.tsx                 # 全域版面配置與 Geist 字體
│   ├── globals.css                # Tailwind CSS v4 + Aurora 漸層 + Glassmorphism 樣式
│   ├── course-video-player.tsx    # YouTube 影音課程播放器元件
│   ├── listening-player.tsx       # 有聲解題與同步字幕播放器元件
│   ├── chatgpt-auth.ts            # 認證與身分工具
│   ├── data/                      # 結構化題庫資料
│   │   ├── first-exam-114.json    # 114 年律師司法官第一試歷屆真題庫
│   │   └── second-exam-sources.json # 二試申論題資料來源
│   ├── admin/
│   │   └── page.tsx               # 全功能後台管理介面
│   ├── plan/
│   │   ├── page.tsx               # 讀書計畫與學習中心
│   │   ├── practice-lab.tsx       # 實戰測驗與真題教練
│   │   ├── legal-research-tabs.tsx# 法規裁判分頁切換
│   │   ├── legal-search.tsx       # 全國法規條文檢索元件
│   │   └── judicial-search.tsx    # 司法院裁判書檢索元件
│   └── api/                       # 後端 API 端點 (35+ 端點)
│       ├── chat/                  # AI 導師對話、歷史紀錄與滿意度反饋
│       ├── ask/                   # 教材證據錨定問答與快取
│       ├── ocr/                   # Gemini 3.7 多模態視覺 OCR 拍照解題
│       ├── guided-attempts/       # 爭點引導訓練作答持久化
│       ├── practice/              # 真題練習與正誤核對
│       ├── practice-coach/        # 1-on-1 AI 真題弱點輔導
│       ├── essay-grading/         # 二試申論題 AI Rubric 批改
│       ├── statutes/              # 法規白名單驗證
│       ├── legal-search/          # 全國法規條文檢索
│       ├── legal-documents/       # 法規文件結構化數據
│       ├── legal-dictionary/      # 法律辭典詞條查詢
│       ├── judicial-search/       # 裁判書查詢
│       ├── judicial-sync/         # 裁判書定時背景同步
│       ├── study-plan/            # 讀書計畫與任務排程
│       ├── dashboard/             # 學習數據與進度儀表板
│       ├── learning-records/      # 每日學習反思紀錄
│       ├── learning-analysis/     # AI 學習成效診斷分析
│       ├── notes/                 # 筆記本與附件截圖
│       ├── listening/             # 有聲解題音訊與字幕
│       ├── my-courses/            # 我的影音課程
│       ├── course-playlist/       # YouTube 播放清單解析
│       ├── resources/             # 學習資源、章節與雜誌匯入
│       ├── documents/             # R2 文件上傳與向量索引
│       └── usage/                 # Token 用量與花費統計
├── db/
│   ├── index.ts                   # Drizzle ORM / Cloudflare D1 Client 初始化
│   └── schema.ts                  # 全站 22+ 張資料表 Schema 定義
├── lib/
│   ├── gemini.ts                  # Google Gemini 3.7 Flash 核心客戶端與思考鏈計算
│   ├── ai.ts                      # 統一 AI 分發調度介面
│   ├── openai.ts                  # OpenAI 備用客戶端與指數退避重試
│   ├── legal-parser.ts            # 全國法規資料庫 XML 解析器
│   ├── constitutional-parser.ts   # 憲法裁判與大法官釋字解析器
│   ├── core-exam-points.ts        # 七大法科核心考點庫
│   ├── magazine.ts                # 法學雜誌結構化萃取工具
│   ├── srt.ts                     # SRT 字幕時間軸解析器
│   ├── taipei-time.ts             # 台北時區 (UTC+8) 時間計算
│   └── youtube-playlist.ts        # YouTube 清單解析工具
├── source-books/                  # 刑法與中級會計學實體教材數據 (.jsonl)
├── public/
│   ├── books/                     # 教材封面與圖檔資源
│   └── hero-ai-brain-background.png # 品牌背景圖像
├── worker/
│   └── index.ts                   # Cloudflare Worker 入口與 Cron 觸發排程
├── .openai/
│   └── hosting.json               # D1 與 R2 Cloudflare 綁定宣告
├── drizzle.config.ts              # Drizzle Kit 設定檔
├── vite.config.ts                 # Vite + Vinext + Cloudflare 邊緣開發設定
├── package.json                   # 專案依賴與腳本定義
└── tsconfig.json                  # TypeScript 編譯設定
```

---

## 🗄️ 資料庫架構 (Database Schema)

資料庫採用 **Cloudflare D1 (Serverless SQLite)** 並透過 **Drizzle ORM** 管理：

| 模組分類 | 資料表名稱 | 用途說明 |
| :--- | :--- | :--- |
| **文件與索引** | `documents` | 儲存 R2 講義檔案、檔案大小與向量索引狀態 |
| **系統與用量** | `app_settings`, `usage_logs` | 系統全域設定、每次 AI 請求之 Token 消耗與花費 |
| **AI 對話與快取** | `chat_sessions`, `chat_messages`, `ai_explanation_cache`, `message_feedback` | 對話歷程、Gemini 3.7 思維紀錄、解析快取、使用者反饋 |
| **學習計畫與診斷** | `study_plans`, `study_tasks`, `study_records`, `learning_analyses`, `studentMemos` | 7 日讀書計畫、每日學習任務、成效反思、AI 診斷報告 |
| **筆記與附件** | `saved_notes`, `note_attachments` | 數位筆記、標籤分類、課程影片時間戳記截圖 |
| **題庫與測驗** | `exam_questions`, `exam_attempts`, `exam_coach_messages`, `guided_issue_attempts` | 歷屆真題庫、作答紀錄、1-on-1 真題教練對話、爭點拆解作答 |
| **試題來源爬蟲** | `exam_sources`, `exam_source_items` | 考選部試題來源管理與自動爬取解析紀錄 |
| **多媒體與課程** | `learning_resources`, `resource_segments`, `my_courses`, `course_collections`, `course_collection_items` | 課程資源、章節標籤、YouTube 課程收藏清單 |
| **有聲解題與字幕** | `listening_solutions`, `listening_audio_segments`, `listening_subtitle_cues` | 有聲音訊檔案、講解講稿、SRT 字幕時間軸標記 |
| **法規與裁判庫** | `legal_data_sources`, `legal_documents`, `legal_articles`, `judicial_cases` | 全國法規目錄、法規條文全文、司法院判決書庫 |

---

## 🚀 快速上手 (Quick Start)

### 1. 環境需求
- **Node.js**: `>=22.13.0`
- **npm**: `>=10.0.0`
- **作業系統**: Linux / macOS / WSL

### 2. 安裝依賴套件
```bash
npm run install:ci
```

### 3. 設定環境變數
複製 `.env.example` 為 `.env` 並填入 API 金鑰：
```bash
cp .env.example .env
```
填入你的 `GEMINI_API_KEY`（或 `OPENAI_API_KEY`）：
```env
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxx
GEMINI_MODEL=gemini-3.7-flash
```

### 4. 啟動本機開發伺服器
```bash
npm run dev
```
開發伺服器將在 `http://localhost:3000` 或 `http://localhost:5173` 啟動，自動模擬 Cloudflare D1 與 Workers 邊緣環境。

### 5. 專案建置與驗證測試
```bash
# 建置生產產物
npm run build

# 執行自動化 Smoke Test
npm test

# 執行 ESLint 程式碼檢查
npm run lint
```

---

## ⚙️ 環境變數設定清單 (Environment Variables)

| 變數名稱 | 必要性 | 預設值 | 說明 |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | **推薦必要** | - | Google Gemini 3.7 Flash API 金鑰 (支援思考推導與多模態 OCR) |
| `GEMINI_MODEL` | 選用 | `gemini-3.7-flash` | Gemini 模型名稱 (可選 `gemini-3.7-flash`, `gemini-2.5-flash`) |
| `OPENAI_API_KEY` | 選用 | - | OpenAI API 金鑰 (作為備用模型或 File Search 向量庫使用) |
| `OPENAI_MODEL` | 選用 | `gpt-5-mini` | OpenAI 模型名稱 |
| `JUDICIAL_API_USER` | 選用 | - | 司法院裁判書開放資料帳號 (定時同步判決書用) |
| `JUDICIAL_API_PASSWORD` | 選用 | - | 司法院裁判書開放資料密碼 |
| `DB` | 系統綁定 | `DB` | Cloudflare D1 Database Binding 名稱 |
| `BUCKET` | 系統綁定 | `BUCKET` | Cloudflare R2 Bucket Binding 名稱 |

---

## 🌐 Git 倉庫與版本控制 (Git Repository)

- **整合主倉庫 (Main Repository)**: [https://github.com/b827262-cell/PediaX-silumentor-C1.git](https://github.com/b827262-cell/PediaX-silumentor-C1.git)
- **分支 (Branch)**: `main`

### 推送至遠端倉庫指引
```bash
git init
git remote add origin https://github.com/b827262-cell/PediaX-silumentor-C1.git
git add .
git commit -m "feat: complete integration of iBrainPediaX & silu-mentor with Gemini 3.7 Flash UI"
git branch -M main
git push -u origin main
```

---

## 📄 授權條款 (License)

本專案採用私有授權 (Private License)，保留所有權利。未經授權禁止商業散布或未經許可之轉載。
