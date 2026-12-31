"""Run from the full checkout after changing shipped assets. No third-party packages."""
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'offline-library.json'
READERS = ('index.html', 'guozi_s1_full_color.html', 'starcrew.html', 'island.html', 'dino.html', 'zero.html', 'guozi-s2.html', 'christmas-whale.html', 'dodgeball-s1.html', 'chess.html')


def assets():
    # Only include dependencies of the current readers, never unpublished drafts.
    paths = set(READERS)
    paths.add('icons/keeper.webp')
    for volume in ('guozi-s2','christmas-whale-2026'):
        paths.add(f'books/previews/{volume}.webp')
        paths.update(f'books/{volume}/art-v2/{i:03}.webp' for i in range(1,81))
        season=f'books/{volume}/audio/'
        tracks=json.loads((ROOT/season/'manifest.js').read_text().split('=',1)[1].strip().rstrip(';'))
        for n in range(1,81):
            names=[f'{n:03}',f'word-{n:03}']
            if n==1: names.append('open-0')
            if n%10==1: names.append('open-'+str(n//10+1))
            for name in names:
                if not tracks.get(str(n),{}).get(name,{}).get('cues'):
                    raise ValueError(f'Missing {volume} track: '+name)
                paths.add(season+name+'.mp3')
    paths.update(f'books/christmas-whale-2026/art-v2/chapter-{i}.webp' for i in range(1,9))
    # Dodgeball ships the picture and recording maps inside its reader.
    ball = (ROOT / 'dodgeball-s1.html').read_text(encoding='utf8')
    art, recordings, audio = [
        json.JSONDecoder().raw_decode(ball.split('window.' + key + '=', 1)[1])[0]
        for key in ('DB_ART', 'DB_RECORDINGS', 'CLOUD_AUDIO')
    ]
    if len(art) != 90 or len(audio) != 169 or set(audio) != set(recordings):
        raise ValueError('Incomplete Dodgeball assets')
    paths.update(art.values())
    for key, src in recordings.items():
        path = src.split('?', 1)[0]
        if hashlib.sha256((ROOT / path).read_bytes()).hexdigest() != audio[key]['sha']:
            raise ValueError('Inconsistent Dodgeball recording: ' + path)
        paths.add(path)
    # Chess: verify all published narration before adding the reader.
    chess = json.loads((ROOT/'books/chess/audio/manifest.js').read_text().split('=',1)[1].strip().rstrip(';'))
    paths.add('books/chess/cover.webp')
    paths.update(f'books/chess/poc22/{n}.webp' for n in ('bg-patch','head','lid','orig'))
    paths.update(f'books/chess/art/{n:03}.webp' for n in range(1,81))
    for n in range(0 if (ROOT/'books/chess/audio/000.mp3').exists() else 1,81):
        path = f'books/chess/audio/{n:03}.mp3'
        # chess manifest hashes are SSML-body hashes (tools/chess_audio.py),
        # not MP3 file hashes; verify the recording itself is a real MP3.
        data = (ROOT/path).read_bytes()
        if not chess.get(str(n)) or len(data) <= 1024 or not (
                data.startswith(b'ID3') or data[0] == 255 and data[1] & 224 == 224):
            raise ValueError('Inconsistent Chess recording: '+path)
        paths.add(path)
    # Only include the current teaser. Previous covers may still be in the repository.
    index = (ROOT / 'index.html').read_text(encoding='utf8')
    paths.update(re.findall(r'<img\b[^>]*\bsrc="(books/previews/[\w-]+\.webp)"', index))
    paths.update(('books/guozi-s1/cues.js', 'books/guozi-s1/scenes.js', 'books/guozi-s1/motion.js'))
    for page in READERS:
        with (ROOT / page).open(encoding='utf8') as f:
            head = f.read(8192).split('</head>')[0]
        for asset in re.findall(r'(?:href|src)="([^"?#]+)', head):
            paths.add(asset)
    paths.update(icon['src'] for icon in json.loads((ROOT / 'manifest.webmanifest').read_bytes())['icons'])
    paths.update(('books/mist/book.pdf', 'books/mist/cover.webp', 'books/guozi-s1/cover.webp',
                  'books/starcrew/season/cover.webp', 'books/island/cover.webp'))
    paths.update(f'books/mist/{n:03}.webp' for n in range(1,55))
    paths.update(f'books/starcrew/{n:03}.webp' for n in range(12))
    paths.update(f'books/starcrew/season/{n:03}.webp' for n in range(11,82))
    paths.update(f'books/island/a{n}.webp' for n in range(1,6))
    paths.update(f'books/island/plates/{c}.webp' for c in 'ABCDEFG')
    paths.update(f'books/dino/plates/{c}.webp' for c in 'ABCDEFGHIJKLM')
    paths.update('books/dino/'+name+'.webp' for name in ('cover','a1','a2','a3','a4','z1','z2'))
    paths.update(f'books/zero/plates/{c}.webp' for c in 'ABCDEFGHIJKLMN')
    paths.update('books/zero/'+name+'.webp' for name in ('cover','a1','a2','a3','a4','a5'))
    for book, first, last in (('zero',1,102),('dino',1,64), ('mist',1,54), ('guozi-s1',1,80), ('starcrew',1,80), ('island',1,82)):
        src = 'audio-catalog.js' if book == 'mist' else f'books/{book}/audio/manifest.js'
        tracks = json.loads((ROOT / src).read_text().split('=',1)[1].strip().rstrip(';'))
        if book=='guozi-s1' and tracks.get('open-0'):
            for j in range(9):
                assert tracks.get('open-'+str(j))
                paths.add(f'books/guozi-s1/audio/open-{j}.mp3')
        if book in ('dino','island','starcrew','zero') and tracks.get('0'):
            paths.add(f'books/{book}/audio/000.mp3')
        for n in range(first,last+1):
            if not tracks.get(f'mist/{n}' if book=='mist' else str(n)):
                raise ValueError(f'Missing audio index for {book}, track {n}')
            paths.add(f'books/{book}/audio/{n:03}.mp3')
    assert json.loads((ROOT/'audio-catalog.js').read_text().split('=',1)[1].strip().rstrip(';')).get('mist/53-original')
    paths.add('books/mist/audio/053-original.mp3')
    paths.update(f'books/mist/bonus/scene-{n}.webp' for n in range(1,5))
    # Four self-contained bonus pages and the three optional replies.
    bonus = json.loads((ROOT/'books/mist/bonus-audio.js').read_text().split('=',1)[1].strip().rstrip(';'))
    for name, count in (('bonus',4),('reply',3)):
        for number in range(1,count+1):
            key = f'{name}-{number}'
            path = f'books/mist/audio/{key}.mp3'
            if hashlib.sha256((ROOT/path).read_bytes()).hexdigest() != bonus[key]['sha']:
                raise ValueError('Inconsistent Foggy Town bonus recording: '+path)
            paths.add(path)
    return sorted(paths)


def build():
    files = {}
    for path in assets():
        data = (ROOT / path).read_bytes()
        if not data or data.startswith(b'version https://git-lfs'):
            raise ValueError('Incomplete asset: ' + path)
        files[path] = [len(data), hashlib.sha256(data).hexdigest()]
    sha = hashlib.sha256(json.dumps(files,sort_keys=True).encode()).hexdigest()
    return {'format':1, 'version':sha, 'files':files}


if __name__ == '__main__':
    manifest = build()
    content = json.dumps(manifest, separators=(',',':'))+'\n'
    if '--check' in sys.argv:
        if TARGET.read_text() != content:
            sys.exit('Out of date: run python3 tools/build_offline.py')
    else:
        TARGET.write_text(content)
    files = manifest['files']
    print(len(files), 'assets,', sum(v[0] for v in files.values()), 'bytes,',
          sum(k.endswith('.mp3') for k in files), 'audio tracks, revision', manifest['version'])
