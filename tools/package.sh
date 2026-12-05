#!/usr/bin/env bash
# 打包提交用 ZIP：只含站点文件，排除密钥、缓存、临时文件
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="../accounting_lab.zip"
rm -f "$OUT"
zip -r -X "$OUT" index.html assets design-demos data knowledge docs \
  -x "*.DS_Store" "*/__pycache__/*" "*.key" ".env*" "test_records/*" \
     "docs/previews/*" "legacy-lab.html" "design-demos/index.html" "design-demos/*.md" "design-demos/a-course.png" \
     "design-demos/c-focus.png" "design-demos/b-tutorial.png" "design-demos/mobile-dense.png" \
     "design-demos/accounts-dense.png" "design-demos/a-course-dense.png" \
     "design-demos/resources.png" "design-demos/comparison.png" \
     "design-demos/c-focus-mobile.png" "design-demos/b-tutorial-mobile.png" \
     "design-demos/a-course-mobile.png" "design-demos/reference-*.png" >/dev/null
SIZE=$(stat -f%z "$OUT" 2>/dev/null || stat -c%s "$OUT")
echo "已生成 $OUT （${SIZE} 字节，约 $((SIZE/1024)) KB）"
if [ "$SIZE" -gt 20971520 ]; then
  echo "警告：超过 20 MB（20971520 字节）上限" >&2
  exit 1
fi
