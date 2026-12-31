"""Generate tap targets and highlights from the 深海棋盤 recordings.
Run with Python, FFmpeg, NumPy after tools/chess_audio.py. No network calls.
Tolerant: if measured silence gaps do not match the phrase count on a page,
fall back to longest-gap boundaries or length-proportional timing and warn
instead of failing the whole batch.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import re
import subprocess
import numpy as np

root = Path(__file__).resolve().parents[1] / 'books' / 'chess'
book = json.loads((root / 'story.js').read_text(encoding='utf8').split('=', 1)[1].strip().rstrip(';'))
pages = book['pages']


def align(n, chunks, gaps, total):
    """Return list of [len, start, end] cues for chunks (centiseconds)."""
    # Voice span: after leading silence, before trailing silence.
    start = gaps[0][1] if gaps and gaps[0][0] < 35 else 0
    end = gaps[-1][0] if gaps and gaps[-1][1] >= total - 2 else total
    if end <= start:
        start, end = 0, max(total, len(chunks))
    need = len(chunks) - 1  # interior boundaries
    bounds = []
    if need > 0:
        interior = [(a, b) for a, b in gaps if a > start and b < end + 2 and a >= start]
        interior = [(a, b) for a, b in interior if not (a == gaps[0][0] if gaps else False)]
        # Candidate boundary points: middle of each interior gap.
        cands = sorted(((b - a), (a + b) // 2) for a, b in interior if start < (a + b) // 2 < end)
        if len(cands) >= need:
            # Keep the longest silences as sentence boundaries.
            picked = sorted(p for _, p in sorted(cands, reverse=True)[:need])
            bounds = picked
        else:
            # Not enough silences: split the span proportionally to text length.
            weights = [max(len(s), 1) for s in chunks]
            total_w = sum(weights)
            acc = 0
            for w in weights[:-1]:
                acc += w
                bounds.append(start + round((end - start) * acc / total_w))
        print(f'warning: page {n}: {len(chunks)} chunks, {len(gaps)} gaps; aligned with {len(bounds)} boundaries')
    points = [start] + bounds + [end]
    cues = []
    for s, a, b in zip(chunks, points, points[1:]):
        if b <= a:
            b = a + 1
        cues.append([len(s), int(a), int(b)])
    return cues


def measure(item):
    n, page = item
    path = root / 'audio' / f'{n:03d}.mp3'
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'])
    samples = np.frombuffer(raw, '<i2').astype(float)
    rms = np.sqrt(np.mean(samples[:len(samples) // 160 * 160].reshape(-1, 160) ** 2, axis=1))
    quiet = np.nonzero(np.diff(np.r_[False, rms < 65, False]))[0].reshape(-1, 2)
    gaps = [(int(a), int(b)) for a, b in quiet if b - a >= 10]
    rows = [page['title'] + '。'] + [line for role, line in page['lines']]
    chunks = []
    for line in rows:
        phrases = re.findall(r'.+?(?:[，。！？：；…、]+[」』]*|$)', line)
        if not phrases or ''.join(phrases) != line:
            phrases = [line]
        chunks.extend(phrases)
    if len(chunks) + 1 == len(gaps) and gaps and gaps[0][1] < 35 and gaps[-1][1] >= len(rms) - 2:
        cues = []
        for s, (_, start), (end, _) in zip(chunks, gaps, gaps[1:]):
            cues.append([len(s), int(start), int(max(end, start + 1))])
        return cues
    return align(n, chunks, gaps, len(rms))


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as worker:
        data = list(worker.map(measure, enumerate(pages, 1)))
    assert len(data) == len(pages), (len(data), len(pages))
    out = '// UTF-16 length, voice start and end (centiseconds). See tools/chess_cues.py.\n'
    out += 'window.CHESS_CUES = [\n' + ',\n'.join('  ' + json.dumps(row, separators=(',', ':')) for row in data) + '\n];\n'
    (root / 'cues.js').write_text(out, encoding='utf8')
    print(len(data), 'tracks,', sum(map(len, data)), 'cues including titles')
