"""Rebuild the eight chapters' phrase timings from the original offline MP3 files.
Only Python, NumPy and local FFmpeg are used. No synthesizer or network calls.
"""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import subprocess

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'books' / 'guozi-s1'
with (ROOT / 'guozi_s1_full_color.html').open(encoding='utf-8') as fp:
    row = next(s for s in fp if 'id="bookdata">' in s)
book = json.loads(row.split('id="bookdata">', 1)[1].split('</script>', 1)[0])
pages = [p for c in book['chapters'] for p in c['pages']]


def split(text):
    parts = re.findall(r'.+?(?:[。！？：；，、…]+[」』]*|$)', text)
    assert ''.join(parts) == text
    return parts


def phrases(p):
    """Return rows in display order. Preserve printed option labels and all dialogue marks."""
    texts = [split(p['title'])]
    for para in p['paragraphs']:
        parts = []
        for segment in re.split(r'(「[^」]*」)', para):
            # Punctuation immediately after a voiced quotation belongs to the quotation.
            if segment.startswith(('，', '。')):
                parts[-1] += segment[0]
                segment = segment[1:]
            parts += split(segment)
        if p['id'] == 20 and '留下警告的人' in para:
            i = parts.index('留下警告的人還要靠什麼告訴別人自己的想法？')
            parts[i:i+1] = ['留下警告的人', '還要靠什麼告訴別人自己的想法？']
        assert ''.join(parts) == para
        texts.append(parts)
    if 'interaction' in p:
        x = p['interaction']
        # The announcer says 互動挑戰, then the prompt and each option number separately.
        texts.append(['互動挑戰'])
        prompt = split(x['prompt'])
        if p['id'] == 44:
            prompt[:1] = ['哪個字可以填入', '「早＿」，']
        assert ''.join(prompt) == x['prompt']
        texts.append(prompt)
        for j, text in enumerate(x['options']):
            texts.append([chr(65+j) + '. '] + split(text))
    return [s for row in texts for s in row]


def align(p):
    n = p['id']
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(OUT / 'audio' / f'{n:03}.mp3'),
                                   '-f', 's16le', '-ac', '1', '-ar', '16000', '-'])
    pcm = np.frombuffer(raw, '<i2').astype(float)
    rms = np.sqrt(np.mean(pcm[:len(pcm)//160*160].reshape(-1,160)**2, axis=1))
    edges = np.nonzero(np.diff(np.r_[False, rms < 65, False]))[0].reshape(-1,2)
    gaps = [(int(a),int(b)) for a,b in edges if b-a >= 12]
    words = phrases(p)
    assert len(gaps) == len(words)+1 and gaps[0][1] < 35 and gaps[-1][1] >= len(rms)-2, n
    return [[len(s.encode('utf-16-le'))//2,start,end]
            for s,(_,start),(end,_) in zip(words,gaps,gaps[1:])]


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as pool:
        data = list(pool.map(align,pages))
    js = '// UTF-16 length, start and end in centiseconds. See tools/guozi_cues.py.\n'
    js += 'window.GUOZI_CUES = [\n' + ',\n'.join(
        '  ' + json.dumps(row,separators=(',',':')) for row in data) + '\n];\n'
    (OUT / 'cues.js').write_text(js, encoding='utf-8')
    print(len(data), 'pages,', sum(map(len,data)), 'cues')
