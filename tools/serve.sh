#!/usr/bin/env bash
# 本地静态服务器：AI 调用与 Markdown 读取需要 http(s) 环境
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${1:-8000}"
echo "Accounting Lab → http://localhost:${PORT}"
python3 -m http.server "$PORT"
