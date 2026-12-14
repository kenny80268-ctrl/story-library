"""Align the 48 original Foggy Town MP3s. Local FFmpeg and NumPy only."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import subprocess
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'books' / 'mist'
books = json.loads((ROOT / 'catalog.js').read_text(encoding='utf8').split('=', 1)[1].strip().rstrip(';'))
pages = next(b for b in books if b['id'] == 'mist')['pages']


def phrases(n):
    page = pages[n - 1]
    rows = page['paragraphs']
    # The six chapter plates voice the part number, title, and question.
    # Regular recordings start at the first paragraph, never the page heading.
    if n % 8 == 4:
        part, title = page['title'].split('｜')
        rows = [part, title, rows[0].splitlines()[2]]
    chunks = [chunk for row in rows for speech in re.split('(「[^」]*」)', row)
              for chunk in re.findall(r'.+?(?:[。！？：；，、…]+[」』]*|$)', speech)]
    if n == 51:
        # The narrator pauses before reading the title on the notebook.
        chunks[17:18] = ['阿洛在記事本封面寫下', '《霧鎮怪奇事件簿》，']
    assert ''.join(chunks) == ''.join(rows)
    return chunks


def measure(n):
    path = OUT / 'audio' / f'{n:03}.mp3'
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                   '-f', 's16le', '-ac', '1', '-ar', '16000', '-'])
    samples = np.frombuffer(raw, '<i2').astype(float)
    rms = np.sqrt(np.mean(samples[:len(samples)//160*160].reshape(-1,160)**2, axis=1))
    quiet = np.nonzero(np.diff(np.r_[False, rms < 65, False]))[0].reshape(-1,2)
    gaps = [(int(a),int(b)) for a,b in quiet if b-a >= 12]
    chunks = phrases(n)
    assert len(chunks)+1 == len(gaps) and gaps[0][1] < 35 and gaps[-1][1] >= len(rms)-2, n
    return [[len(s.encode('utf-16-le'))//2,start,end]
            for s,(_,start),(end,_) in zip(chunks, gaps, gaps[1:])]


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as pool:
        data = dict(zip(range(4,52), pool.map(measure, range(4,52))))
    content = '// UTF-16 length, start and end in centiseconds. See tools/mist_cues.py.\n'
    content += 'window.MIST_CUES = {\n' + ',\n'.join(
        f'  {n}:' + json.dumps(row,separators=(',',':')) for n,row in data.items()) + '\n};\n'
    (OUT / 'cues.js').write_text(content, encoding='utf8')
    print(len(data), 'tracks,', sum(map(len, data.values())), 'cues')
