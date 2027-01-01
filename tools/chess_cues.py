"""Measure speech per paragraph before dividing shorter phrases.

Each voice in chess_audio.py ends in a longer gap. Never let a missing
comma gap shift the next paragraph or the click-to-replay target.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import numpy as np

root = Path(__file__).resolve().parents[1] / 'books' / 'chess'
pages = json.loads((root/'story.js').read_text().split('=',1)[1].strip().rstrip(';'))['pages']


def measure(item):
    n, page = item
    path = root / 'audio' / f'{n:03d}.mp3'
    raw = subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(path),'-f','s16le','-ac','1','-ar','16000','-'])
    s = np.frombuffer(raw,'<i2').astype(float)
    rms = np.sqrt(np.mean(s[:len(s)//160*160].reshape(-1,160)**2, axis=1))
    quiet = np.nonzero(np.diff(np.r_[False, rms < 65, False]))[0].reshape(-1,2)
    gaps = [(int(a),int(b)) for a,b in quiet if b-a>=10]
    rows = [page['title']+'。']+[text for role,text in page['lines']]
    assert gaps[0][0] == 0 and gaps[-1][1] >= len(rms)-2, n
    cuts = sorted(sorted(gaps[1:-1],key=lambda ab:ab[0]-ab[1])[:len(rows)-1])
    assert len(cuts)==len(rows)-1 and min(b-a for a,b in cuts)>=66, (n,cuts)
    edges = [gaps[0],*cuts,gaps[-1]]
    result=[]
    for row,(_,a),(b,_) in zip(rows,edges,edges[1:]):
        chunks=re.findall(r'.+?(?:[，。！？：；…、]+[」』]*|$)',row)
        inner=[(x,y) for x,y in gaps if a<x<y<b]
        if len(inner)!=len(chunks)-1 or ''.join(chunks)!=row:
            # Only this row loses phrase detail. Never guess inside a spoken word.
            chunks,inner=[row],[]
        segs=[(a,a),*inner,(b,b)]
        for segment,(_,on),(off,_) in zip(chunks,segs,segs[1:]):
            assert 0<=on<off and rms[on:off].max()>90, (n,segment,on,off)
            result.append([len(segment.encode('utf-16-le'))//2,on,off])
    assert sum(r[0] for r in result)==len(''.join(rows).encode('utf-16-le'))//2
    return result


if __name__=='__main__':
    with ThreadPoolExecutor(4) as pool:
        data=list(pool.map(measure,enumerate(pages,1)))
    assert len(data)==80
    out='// UTF-16 length, voice start and end (centiseconds). See tools/chess_cues.py.\n'
    out+='window.CHESS_CUES = [\n'+',\n'.join('  '+json.dumps(row,separators=(',',':')) for row in data)+'\n];\n'
    (root/'cues.js').write_text(out)
    print(len(data),'tracks,',sum(map(len,data)),'cues including titles')
