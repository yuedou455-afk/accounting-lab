#!/usr/bin/env bash
# 打包含 UTF-8 文件名的提交 ZIP，并检查 20 MB 上限
set -euo pipefail
exec python3 "$(dirname "$0")/package.py"
