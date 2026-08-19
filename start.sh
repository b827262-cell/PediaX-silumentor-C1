#!/usr/bin/env bash
# ==============================================================================
# PediaX · SiluMentor (智匯司律與會計國考平台) 一鍵啟動服務腳本
# Powered by Google Gemini 3.7 Flash Hybrid Reasoning
# ==============================================================================

set -eo pipefail

# 終端機色彩定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# 取得專案根目錄
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${PROJECT_DIR}"

print_banner() {
  echo -e "${CYAN}${BOLD}"
  echo "=============================================================================="
  echo "       ⚡  PediaX · SiluMentor (智匯司律與會計國考平台) 一鍵啟動服務        "
  echo "            Powered by Google Gemini 3.7 Flash Hybrid Reasoning             "
  echo "=============================================================================="
  echo -e "${NC}"
}

print_info() {
  echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
  echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warn() {
  echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
  echo -e "${RED}[ERROR]${NC} $1"
}

# 1. 檢查 Node.js 與環境依賴
check_runtime() {
  print_info "檢查系統環境..."

  if ! command -v node >/dev/null 2>&1; then
    print_error "未檢測到 Node.js，請先安裝 Node.js (>= 22.13.0)。"
    exit 1
  fi

  if ! command -v npm >/dev/null 2>&1; then
    print_error "未檢測到 npm，請先安裝 npm。"
    exit 1
  fi

  NODE_VERSION=$(node -v | sed 's/v//')
  NODE_MAJOR=$(echo "${NODE_VERSION}" | cut -d'.' -f1)
  NODE_MINOR=$(echo "${NODE_VERSION}" | cut -d'.' -f2)

  if [ "${NODE_MAJOR}" -lt 22 ] || ([ "${NODE_MAJOR}" -eq 22 ] && [ "${NODE_MINOR}" -lt 13 ]); then
    print_warn "目前 Node.js 版本為 v${NODE_VERSION}，建議升級至 Node.js >= 22.13.0。"
  else
    print_success "Node.js 版本: v${NODE_VERSION} (符合需求)"
  fi
}

# 2. 檢查並處理環境變數
check_env() {
  print_info "檢查環境變數設定..."

  if [ ! -f ".env.local" ] && [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
      print_warn "未發現 .env.local 檔案，正在自動從 .env.example 建立..."
      cp .env.example .env.local
      print_success "已建立 .env.local 檔案。"
    else
      cat << 'EOF' > .env.local
# 1. Google Gemini 3.7 Flash API (推薦主要模型)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.7-flash

# 2. OpenAI API 設定 (備用模型)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5-mini

# 3. 司法院裁判書開放資料 API (選填)
JUDICIAL_API_USER=
JUDICIAL_API_PASSWORD=
EOF
      print_success "已自動產生 .env.local 設定檔。"
    fi

    echo -e "${YELLOW}👉 提示：請在 .env.local 中填入 GEMINI_API_KEY (或 OPENAI_API_KEY) 以啟用 AI 思考鏈與解題功能！${NC}"
  else
    ENV_FILE=".env.local"
    [ ! -f ".env.local" ] && ENV_FILE=".env"

    if grep -q "GEMINI_API_KEY=AIza" "${ENV_FILE}" || [ -n "${GEMINI_API_KEY}" ]; then
      print_success "已偵測到 Gemini 3.7 Flash API 金鑰設定 (${ENV_FILE})"
    elif grep -q "OPENAI_API_KEY=sk-" "${ENV_FILE}" || [ -n "${OPENAI_API_KEY}" ]; then
      print_success "已偵測到 OpenAI API 金鑰設定 (${ENV_FILE})"
    else
      print_warn "尚未在 ${ENV_FILE} 設定 GEMINI_API_KEY 或 OPENAI_API_KEY。"
      echo -e "${YELLOW}   (AI 對話、申論批改與多模態 OCR 需金鑰；若僅瀏覽靜態頁面可稍後配置)${NC}"
    fi
  fi
}

# 3. 檢查並安裝依賴套件
check_dependencies() {
  if [ ! -d "node_modules" ] || [ ! -x "node_modules/.bin/vinext" ]; then
    print_info "未偵測到完整依賴套件，正在執行安裝 (npm run install:ci)..."
    npm run install:ci
    print_success "依賴套件安裝完成！"
  else
    print_success "依賴套件已就緒。"
  fi
}

# 4. 啟動服務模組
start_service() {
  ACTION="${1:-dev}"

  case "${ACTION}" in
    build)
      print_info "執行專案生產建置與驗證..."
      npm run build
      print_success "專案建置成功！"
      ;;
    test)
      print_info "執行自動化 Smoke Test 測試..."
      npm test
      ;;
    prod|production|--prod|start)
      print_info "以生產模式 (Production Edge Mode) 啟動服務..."
      npm run build
      echo ""
      echo -e "${GREEN}${BOLD}🚀 PediaX · SiluMentor 正式服務已啟動： http://localhost:3000${NC}"
      echo -e "${CYAN}   - ⚡ 智慧學習首頁: http://localhost:3000${NC}"
      echo -e "${CYAN}   - 📅 讀書計畫中心: http://localhost:3000/plan${NC}"
      echo -e "${CYAN}   - ⚙️ 全功能管理後台: http://localhost:3000/admin${NC}"
      echo -e "${YELLOW}提示: 按 Ctrl+C 可停止服務。${NC}"
      echo ""
      npm run start
      ;;
    help|--help|-h)
      echo -e "${BOLD}使用方式：${NC}"
      echo "  ./start.sh          - 以開發模式 (Development Mode) 啟動本機伺服器"
      echo "  ./start.sh prod     - 建置並以生產模式 (Production Mode) 啟動"
      echo "  ./start.sh build    - 僅執行專案建置"
      echo "  ./start.sh test     - 執行自動化測試"
      echo "  ./start.sh help     - 顯示說明"
      ;;
    dev|*)
      print_info "以開發模式 (Development Mode) 啟動..."
      echo ""
      echo -e "${GREEN}${BOLD}🚀 本機開發伺服器啟動中...${NC}"
      echo -e "${CYAN}   - ⚡ Gemini 3.7 智慧首頁: http://localhost:5173${NC}"
      echo -e "${CYAN}   - 📝 歷屆題庫與實戰測驗:   http://localhost:5173${NC}"
      echo -e "${CYAN}   - 🎯 爭點引導拆解訓練:     http://localhost:5173${NC}"
      echo -e "${CYAN}   - ✍️ 二試申論 AI 批改:     http://localhost:5173${NC}"
      echo -e "${CYAN}   - 📷 多模態視覺 OCR:       http://localhost:5173${NC}"
      echo -e "${CYAN}   - ⚖️ 法規與裁判檢索中心:   http://localhost:5173/plan${NC}"
      echo -e "${CYAN}   - ⚙️ 全功能管理後台:       http://localhost:5173/admin${NC}"
      echo -e "${YELLOW}提示: 支援 Vite 模組熱重載 (HMR)，按 Ctrl+C 可停止服務。${NC}"
      echo ""
      npm run dev
      ;;
  esac
}

main() {
  print_banner
  check_runtime
  check_env
  check_dependencies
  start_service "$@"
}

main "$@"
