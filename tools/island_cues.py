"""Generate tap targets and highlights from the existing Island recordings.
Run with Python, FFmpeg, NumPy. No network or voice-service calls.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import numpy as np

root = Path(__file__).resolve().parents[1] / 'books' / 'island'
book = json.loads((root / 'story.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
pages = book['pages'] + book['alternates']


def measure(item):
    n, page = item
    path = root / 'audio' / f'{n:03d}.mp3'
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-ac','1','-ar','16000','-'])
    samples = np.frombuffer(raw, '<i2').astype(float)
    rms = np.sqrt(np.mean(samples[:len(samples)//160*160].reshape(-1,160)**2, axis=1))
    quiet = np.nonzero(np.diff(np.r_[False,rms < 65,False]))[0].reshape(-1,2)
    gaps = [(int(a),int(b)) for a,b in quiet if b-a >= 10]
    # In the chimes scene 小米 reads 中、小、大 in quick succession.
    # Re-measured after separating the eight reversed characters in track 042.
    if n==42:
        gaps=sorted(gaps+[(2406,2410),(2504,2513)])
    rows = [page['title']] + [line for role,line in page['lines']]
    if 'task' in page:
        rows += [page['task']['title'],page['task']['prompt']]
    chunks = []
    for line in rows:
        phrases = re.findall(r'.+?(?:[，。！？：；…、]+[」』]*|$)',line)
        if line.startswith('「……'):
            phrases[:2] = [''.join(phrases[:2])]
        assert all(phrases) and ''.join(phrases)==line, (n,line)
        chunks.extend(phrases)
    assert len(chunks)+1==len(gaps) and gaps[0][1]<35 and gaps[-1][1]>=len(rms)-2, (n,chunks,gaps)
    cues = []
    for s,(_,start),(end,_) in zip(chunks,gaps,gaps[1:]):
        assert end>start and len(s.encode('utf-16-le'))==2*len(s)
        cues.append([len(s),start,end])
    return cues


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as worker:
        data = list(worker.map(measure, enumerate(pages,1)))
    out = '// UTF-16 length, voice start and end (centiseconds). See tools/island_cues.py.\n'
    out += 'window.ISLE_CUES = [\n'+',\n'.join('  '+json.dumps(row,separators=(',',':')) for row in data)+'\n];\n'
    (root / 'cues.js').write_text(out,encoding='utf8')
    print(len(data),'tracks,',sum(map(len,data)),'cues including titles and tasks')

