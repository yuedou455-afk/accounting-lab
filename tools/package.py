#!/usr/bin/env python3
"""Build the submission ZIP with UTF-8 filenames and a 20 MB guard."""
import fnmatch
import os
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(os.path.join(ROOT, "..", "accounting_lab.zip"))
TOP = ["index.html", ".nojekyll", "assets", "design-demos", "data", "knowledge", "docs"]

EXCLUDES = [
    ".DS_Store", "*/__pycache__/*", "__pycache__/*", "*.key", ".env*",
    "test_records/*", "legacy-lab.html",
    "design-demos/index.html", "design-demos/*.md",
    "docs/previews/*",
    "design-demos/a-course.png", "design-demos/c-focus.png", "design-demos/b-tutorial.png",
    "design-demos/mobile-dense.png", "design-demos/accounts-dense.png",
    "design-demos/a-course-dense.png", "design-demos/resources.png",
    "design-demos/comparison.png", "design-demos/c-focus-mobile.png",
    "design-demos/b-tutorial-mobile.png", "design-demos/a-course-mobile.png",
    "design-demos/reference-*.png", "*.zip",
]

def excluded(rel):
    for pat in EXCLUDES:
        if fnmatch.fnmatch(rel, pat) or fnmatch.fnmatch("/" + rel, "*/" + pat):
            return True
    return False

files = []
for top in TOP:
    p = os.path.join(ROOT, top)
    if os.path.isfile(p):
        rel = os.path.relpath(p, ROOT)
        if not excluded(rel):
            files.append((p, rel))
        continue
    for dirpath, dirnames, filenames in os.walk(p):
        dirnames[:] = [d for d in dirnames if d not in (".git", "__pycache__")]
        for fn in filenames:
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, ROOT)
            if excluded(rel):
                continue
            files.append((full, rel))

files.sort(key=lambda x: x[1])
if os.path.exists(OUT):
    os.remove(OUT)
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, allowZip64=True) as z:
    for full, rel in files:
        z.write(full, rel)

size = os.path.getsize(OUT)
print(f"已生成 {OUT} （{size} 字节，约 {size // 1024} KB，{len(files)} 个文件）")
if size > 20 * 1024 * 1024:
    print("警告：超过 20 MB 上限", file=sys.stderr)
    sys.exit(1)
