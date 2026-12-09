# 把渲染出来的页面 PNG 压成适合网页的 JPEG（保持手写可读性）
# 用法: python scripts/pdf/pages-to-jpg.py <png 目录> <jpg 输出目录> [质量=86]
import os, sys, glob
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
for cand in ('_agent/tmp/py/lib', '.tmp/pylibs', '.pylibs'):
    p = ROOT / cand
    if p.is_dir():
        sys.path.insert(0, str(p))

from PIL import Image

src = sys.argv[1]
dst = sys.argv[2]
quality = int(sys.argv[3]) if len(sys.argv) > 3 else 86
os.makedirs(dst, exist_ok=True)
total = 0
for p in sorted(glob.glob(os.path.join(src, 'p*.png'))):
    img = Image.open(p).convert('RGB')
    out = os.path.join(dst, os.path.splitext(os.path.basename(p))[0] + '.jpg')
    img.save(out, 'JPEG', quality=quality, optimize=True, progressive=True)
    size = os.path.getsize(out)
    total += size
    print(f'{os.path.basename(out)}  {img.width}x{img.height}  {size / 1024:.0f} KB')
print(f'total {total / 1024 / 1024:.2f} MB')
