#!/usr/bin/env bash
# ==============================================================================
# 司律備考 (silu-mentor) 一鍵啟動服務腳本
# ==============================================================================

set -eo pipefail

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# 取得腳本所在根目錄
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${PROJECT_DIR}"

print_banner() {
  echo -e "${CYAN}${BOLD}"
  echo "================================================================"
  echo "         ⚖️   司律備考 (silu-mentor) 一鍵啟動服務             "
  echo "================================================================"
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

# 1. 檢查 Node.js 與 npm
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
    print_warn "目前 Node.js 版本為 v${NODE_VERSION}，建議使用 Node.js >= 22.13.0。"
  else
    print_success "Node.js 版本: v${NODE_VERSION} (符合需求)"
  fi
}

# 2. 檢查並處理環境變數
check_env() {
  print_info "檢查環境變數設定..."

  if [ ! -f ".env.local" ] && [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
      print_warn "未發現 .env.local 檔案，正在從 .env.example 建立範本..."
      cp .env.example .env.local
      print_success "已建立 .env.local 檔案。"
    else
      cat << 'EOF' > .env.local
# OpenAI API 設定 (核心功能必要)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o

# 司法院裁判書開放資料 API (選填)
JUDICIAL_API_USER=
JUDICIAL_API_PASSWORD=
EOF
      print_success "已自動產生 .env.local 設定檔。"
    fi

    echo -e "${YELLOW}👉 請記得在 .env.local 中填入您的 OPENAI_API_KEY 以啟用完整 AI 導師功能！${NC}"
  else
    # 檢查是否有設定 OPENAI_API_KEY
    if [ -f ".env.local" ]; then
      ENV_FILE=".env.local"
    else
      ENV_FILE=".env"
    fi

    if grep -q "OPENAI_API_KEY=sk-" "${ENV_FILE}" || [ -n "${OPENAI_API_KEY}" ]; then
      print_success "已偵測到 OpenAI API 金鑰設定 (${ENV_FILE})"
    else
      print_warn "尚未在 ${ENV_FILE} 設定有效的 OPENAI_API_KEY。"
      echo -e "${YELLOW}   (AI 對話與申論批改需使用 OpenAI API 金鑰，若僅瀏覽介面可稍後設定)${NC}"
    fi
  fi
}

# 3. 檢查依賴套件
check_dependencies() {
  if [ ! -d "node_modules" ] || [ ! -f "node_modules/.package-lock.json" ]; then
    print_info "未偵測到完整 node_modules，正在自動安裝依賴套件 (npm install)..."
    npm install
    print_success "依賴套件安裝完成！"
  else
    print_success "依賴套件已就緒。"
  fi
}

# 4. 啟動服務
start_service() {
  MODE="${1:-dev}"

  echo ""
  print_banner

  if [ "${MODE}" = "prod" ] || [ "${MODE}" = "production" ] || [ "${MODE}" = "--prod" ]; then
    print_info "以正式模式 (Production Mode) 啟動..."
    print_info "正在建置專案產物 (npm run build)..."
    npm run build
    print_success "專案建置成功！"
    echo ""
    echo -e "${GREEN}${BOLD}🚀 服務啟動於： http://localhost:3000${NC}"
    echo -e "${CYAN}   - 學習首頁: http://localhost:3000${NC}"
    echo -e "${CYAN}   - 學習中心: http://localhost:3000/plan${NC}"
    echo -e "${CYAN}   - 管理後台: http://localhost:3000/admin${NC}"
    echo -e "${YELLOW}提示: 按 Ctrl+C 可停止服務。${NC}"
    echo ""
    npm run start
  else
    print_info "以開發模式 (Development Mode) 啟動..."
    echo ""
    echo -e "${GREEN}${BOLD}🚀 本機開發伺服器啟動中...${NC}"
    echo -e "${CYAN}   - 學習首頁: http://localhost:5173${NC}"
    echo -e "${CYAN}   - 讀書計畫: http://localhost:5173/plan${NC}"
    echo -e "${CYAN}   - 管理後台: http://localhost:5173/admin${NC}"
    echo -e "${YELLOW}提示: 支援熱模組替換 (HMR)，按 Ctrl+C 可停止服務。${NC}"
    echo ""
    npm run dev
  fi
}

# 執行主流程
main() {
  print_banner
  check_runtime
  check_env
  check_dependencies
  start_service "$@"
}

main "$@"
