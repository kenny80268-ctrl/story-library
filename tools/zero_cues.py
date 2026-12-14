"""Rebuild narration cue marks from the original six voice parts. Requires FFmpeg and NumPy."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import numpy as np

root = Path(__file__).resolve().parents[1] / 'books/zero'
source = json.loads((root/'story.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
pages = source['pages'] + source['alternates']


def measure(item):
    index, page = item
    path = root / 'audio' / f'{index:03d}.mp3'
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-ac','1','-ar','16000','-'])
    x = np.frombuffer(raw, '<i2').astype(float)
    rms = np.mean(x[:len(x)//160*160].reshape(-1,160)**2, axis=1)**.5
    gaps = np.nonzero(np.diff(np.r_[False, rms<70, False]))[0].reshape(-1,2)
    # These three recordings have an unusually short pause inside a quotation.
    marks = [int(b) for a,b in gaps if b-a >= (6 if index in (36,52,95) else 11)]
    text = [s for _,line in page['lines'] for s in re.findall(r'.+?(?:[，。！？：；…、]+[」』]*|$)',line)]
    assert len(marks)==len(text)+2 and marks[0]<35 and abs(marks[-1]-len(x)/160)<2, (index,marks,text)
    assert ''.join(text)==''.join(line for _,line in page['lines'])
    return marks[1:]  # phrase starts in centiseconds, then end-of-track


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex:
        data = list(ex.map(measure,enumerate(pages,1)))
    result = '// Each row ends in the duration. See tools/zero_cues.py.\nwindow.ZERO_CUES = [\n'
    result += ',\n'.join('  '+json.dumps(row,separators=(',',':')) for row in data)+'\n];\n'
    (root/'cues.js').write_text(result,encoding='utf8')
    print(len(data),'tracks,',sum(len(row)-1 for row in data),'phrases')

