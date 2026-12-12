"""Build the illustrated reader from the bookshelf's reader UI and the original JSON blocks."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / "guozi_s1_full_color.html"


def unique(text, before, after):
    if text.count(before) != 1:
        raise ValueError(f"Unexpected reader template: {before!r}")
    return text.replace(before, after)


def build(template, source):
    # Copy the original JSON verbatim, including illustrations and narration roles.
    blocks = {}
    for name in ("bookdata", "voiceroles", "artdata"):
        match = re.findall(r'<script\b[^>]*\bid="' + name + r'">(.*?)</script>', source, re.S)
        if len(match) != 1:
            raise ValueError(f"Missing or duplicate {name}")
        blocks[name] = match[0]

    data = json.loads(blocks["bookdata"])
    pages = [p for chapter in data["chapters"] for p in chapter["pages"]]
    assert len(data["chapters"]) == 8 and [p["id"] for p in pages] == list(range(1, 81))
    assert sum("interaction" in p for p in pages) == 17
    art = json.loads(blocks["artdata"])
    assert all(k in art for k in ["cover","characters"] + [str(n) for n in range(1,81)] +
               [f"chapter{n}" for n in range(1,9)])

    head = template.split('<script src="catalog.js"', 1)[0]
    head = unique(head, '奇想故事館｜我的冒險書架', '國字咒術師｜第一季・消失的神祕文字')
    header = template[template.index('<header class="top"'):template.index('<main id="library"')]
    reader = template[template.index('<main id="reader"'):template.index('<footer id="foot"')]
    reader = unique(reader, '<main id="reader" hidden>', '<main id="reader">')
    reader = unique(reader, '<a id="pdf" class="ghost" target="_blank" rel="noopener">PDF</a>',
                    '<button id="characters" class="ghost">角色圖鑑</button>'
                    '<button id="inventory" class="ghost">咒術收藏</button>'
                    '<button id="audioPlay" class="primary">🎧 AI 故事朗讀</button>'
                    '<button id="autoRead" class="ghost" aria-pressed="false">連續播放：關</button>')
    reader = unique(reader, '<nav id="toc"', '<audio id="aiAudio" controls preload="none" hidden '
                    'aria-label="AI 故事配音播放器"></audio><nav id="toc"')
    reader = unique(reader, '<div id="voiceStatus"', '<section id="challenge" hidden></section>'
                    '<div id="voiceStatus"')
    reader = unique(reader, 'id="pageNum" type="number"', 'id="pageNum" type="number" max="80"')
    header = unique(header, 'href="#home"', 'href="index.html#home"')
    assets = '\n'.join(f'<script type="application/json" id="{k}">{v}</script>'
                       for k, v in blocks.items())
    return (head + '<link rel="stylesheet" href="guozi-reader.css?v=5.0">\n'
            '<script defer src="books/guozi-s1/audio/manifest.js?v=5.0"></script>\n'
            '<script defer src="guozi-reader.js?v=5.0"></script></head><body class="reading">\n'
            + header + reader + '\n<dialog id="modal"><div class="dialog-inner">'
            '<button id="close" class="ghost close" aria-label="關閉">×</button>'
            '<div id="modalBody"></div></div></dialog>\n'
            '<noscript>請開啟 JavaScript 以使用電子書閱讀器。</noscript>\n'
            + assets + '\n</body></html>\n')


if __name__ == "__main__":
    original = BOOK.read_text(encoding="utf-8")
    html = build((ROOT / "index.html").read_text(encoding="utf-8"), original)
    if original != html:
        BOOK.write_text(html, encoding="utf-8")
    print("8 chapters, 80 pages, 17 challenges. All three original JSON blocks retained.")
