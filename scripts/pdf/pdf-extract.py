# 读取 PDF：优先 PyMuPDF（每页文本 + 可选渲染图），否则退回纯标准库扫描。
# 用法: python scripts/pdf/pdf-extract.py <pdf> <outdir> [--render 110]
#
# PyMuPDF 不在系统 Python 里时，从下面几个候选目录找（第一个存在的生效）：
#   _agent/tmp/py/lib   ← 当前仓库里手工解包的 2.2 版
#   .tmp/pylibs         ← pip --target .tmp/pylibs 的产物
#   .pylibs             ← 旧位置（已挪进 .tmp/）
import sys, os, re, zlib, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LIB_CANDIDATES = [ROOT / '_agent/tmp/py/lib', ROOT / '.tmp/pylibs', ROOT / '.pylibs']


def add_lib_paths():
    found = [str(p) for p in LIB_CANDIDATES if p.is_dir()]
    for p in reversed(found):
        sys.path.insert(0, p)
    return found


def try_fitz():
    try:
        import fitz  # noqa
        return fitz
    except Exception:
        return None


def fallback_text(data):
    """纯标准库兜底：解压 stream，抓 Tj / TJ 里的字符串。"""
    out = []
    for m in re.finditer(rb'stream\r?\n', data):
        start = m.end()
        end = data.find(b'endstream', start)
        if end == -1:
            continue
        raw = data[start:end]
        try:
            dec = zlib.decompress(raw)
        except Exception:
            continue
        if b'Tj' not in dec and b'TJ' not in dec:
            continue
        chunk = []
        for mm in re.finditer(rb'\((?:\\.|[^\\()])*\)|\[(?:[^\[\]]|\\.)*\]\s*TJ', dec):
            s = mm.group(0)
            if s.startswith(b'('):
                chunk.append(s[1:-1])
        if chunk:
            out.append(b' '.join(chunk))
    text = b'\n'.join(out).decode('latin-1')
    text = re.sub(r'\\(\d{3})', lambda m: chr(int(m.group(1), 8)), text)
    text = text.replace('\\(', '(').replace('\\)', ')')
    return text


def main():
    pdf, outdir = sys.argv[1], sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    data = open(pdf, 'rb').read()

    libs = add_lib_paths()
    fitz = try_fitz()

    info = {'engine': None, 'pages': [], 'bytes': len(data), 'lib_paths': libs}
    if fitz is None:
        info['engine'] = 'fallback-zlib'
        text = fallback_text(data)
        open(os.path.join(outdir, 'raw.txt'), 'w', encoding='utf-8').write(text)
        info['fallback_chars'] = len(text)
        print(json.dumps(info, ensure_ascii=False, indent=1))
        return

    info['engine'] = 'pymupdf'
    doc = fitz.open(pdf)
    info['page_count'] = doc.page_count
    info['meta'] = {k: v for k, v in (doc.metadata or {}).items() if v}
    for i, page in enumerate(doc):
        t = page.get_text('text')
        info['pages'].append({'page': i + 1, 'chars': len(t), 'text': t})
        open(os.path.join(outdir, f'p{i + 1:02d}.txt'), 'w', encoding='utf-8').write(t)
    full = '\n\n'.join(f"===== page {p['page']} =====\n{p['text']}" for p in info['pages'])
    open(os.path.join(outdir, 'all.txt'), 'w', encoding='utf-8').write(full)
    info['total_chars'] = sum(p['chars'] for p in info['pages'])

    # 需要看图时再渲染
    if '--render' in sys.argv:
        dpi = int(sys.argv[sys.argv.index('--render') + 1])
        imgdir = os.path.join(outdir, 'pages')
        os.makedirs(imgdir, exist_ok=True)
        zoom = dpi / 72
        for i, page in enumerate(doc):
            pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom))
            pix.save(os.path.join(imgdir, f'p{i + 1:02d}.png'))
        info['rendered'] = imgdir
        info['dpi'] = dpi

    doc.close()
    summary = {k: v for k, v in info.items() if k != 'pages'}
    summary['pages'] = [{'page': p['page'], 'chars': p['chars']} for p in info['pages']]
    print(json.dumps(summary, ensure_ascii=False, indent=1))


main()
