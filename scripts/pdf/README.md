# PDF → 手稿页

每篇笔记末尾那些 `p01.jpg …` 就是从这里来的：讲义 PDF 提文本 + 按页渲染 → 压成 JPEG → 放进 `public/images/<slug>/`。

```bash
# 1. 提文本 + 渲染每页（DPI 130 出 4:3 页面约 1430×1073，A4 竖版约 1105×1451）
python scripts/pdf/pdf-extract.py "<讲义.pdf>" .tmp/lectures/lecN --render 130

# 2. PNG → JPEG（质量 86，体积约为 PNG 的 1/4，手写笔画仍可读）
python scripts/pdf/pages-to-jpg.py .tmp/lectures/lecN/pages public/images/<slug>
```

## 依赖

- `pdf-extract.py` 用 PyMuPDF。系统 Python 里没有的话，脚本会依次找 `_agent/tmp/py/lib`（仓库里手工解包的 2.2 版）、`.tmp/pylibs`、`.pylibs`，`sys.path` 指过去即可；一个都找不到时退回纯标准库的 zlib 扫描，只能出文本、不能渲染。
- `pages-to-jpg.py` 用 Pillow：`python -m pip install pillow`。

## 注意

- 输出目录别用 `tmp/`。以前 `work/` 里放着一个 `inspect.py`，会遮蔽标准库的 `inspect`，`python work/xxx.py` 直接报 `module 'inspect' has no attribute 'signature'`。现在中间产物统一放 `.tmp/lectures/`。
- 渲染参数决定文件大小：130 DPI + 质量 86 大约是每页 150–250 KB；一篇 17 页的讲义约 2.5 MB。
