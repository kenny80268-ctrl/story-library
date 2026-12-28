"""Generate tap targets and highlights from the existing Starcrew recordings.
Run with Python, FFmpeg, NumPy. No network or voice-service calls.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import numpy as np

root = Path(__file__).resolve().parents[1] / 'books' / 'starcrew'
pages = json.loads((root / 'story.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))['pages']


def measure(item):
    n, page = item
    path = root / 'audio' / f'{n:03d}.mp3'
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-ac','1','-ar','16000','-'])
    samples = np.frombuffer(raw, '<i2').astype(float)
    rms = np.sqrt(np.mean(samples[:len(samples)//160*160].reshape(-1,160)**2, axis=1))
    quiet = np.nonzero(np.diff(np.r_[False,rms < 65,False]))[0].reshape(-1,2)
    # 64 has an 110 ms pause in the middle of a word.
    gaps = [(int(a),int(b)) for a,b in quiet if b-a >= (15 if n==64 else 10)]
    # Pick the short release after 等一等 and the two soft joins after 豆豆 and 七, plus the short pause before 你看 in the recorded p70.
    for a,b in {51:[(1965,1973)],57:[(2024,2027)],66:[(1103,1106)],70:[(2390,2394)]}.get(n,[]):
        gaps.append((a,b))
    gaps.sort()
    rows = [page['title']] + [line for role,line in page['lines']]
    if 'task' in page:
        rows += ['維修任務',page['task']['prompt']]
    chunks = []
    for line in rows:
        phrases = re.findall(r'.+?(?:[，。！？：；…、]+[」』]*|$)',line)
        if line.startswith('「……'):
            phrases[:2] = [''.join(phrases[:2])]
        if line.startswith('「啦——」'):
            phrases[:1] = [line[:5],phrases[0][5:]]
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
    out = '// UTF-16 length, voice start and end (centiseconds). See tools/starcrew_cues.py.\n'
    out += 'window.CREW_CUES = [\n'+',\n'.join('  '+json.dumps(row,separators=(',',':')) for row in data)+'\n];\n'
    (root / 'cues.js').write_text(out,encoding='utf8')
    print(len(data),'tracks,',sum(map(len,data)),'cues including titles and tasks')

