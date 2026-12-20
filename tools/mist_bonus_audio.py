"""Produce only Mo-Mo's four-page commission and three replies.

Dry run by default. With --generate the existing East Asia F0 service
is called once for all changed lines. No quota retries or paid fallback.
"""
import ast
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

from pronunciation_rules import marks
from whale_audio import encode, request, segments

ROOT = Path(__file__).resolve().parents[1]
MIST = ROOT / 'books/mist'
OUT = MIST / 'audio'
MANIFEST = MIST / 'bonus-audio.js'
PREFIX = 'window.MIST_BONUS_AUDIO = '
VOICES = {'n': 'narrator', 'b': 'boy', 'c': 'cat'}
CAST = next(ast.literal_eval(node.value) for node in
            ast.parse((ROOT/'tools/generate_audio.py').read_text()).body
            if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', '') == 'voices')
# One speaker per sentence. The writing on the back of the photo is Mo-Mo's.
PARTS = ['nnccnbnc', 'nnncncnnc', 'nncnnnbnc', 'nnnnnncc']
LOCAL = {
    '相片': (0,'ㄒㄧㄤˋ'), '相機': (0,'ㄒㄧㄤˋ'), '倒過來': (0,'ㄉㄠˋ'),
    '還有': (0,'ㄏㄞˊ'), '還差': (0,'ㄏㄞˊ'), '還書箱': (0,'ㄏㄨㄢˊ'),
    '一行小字': (1,'ㄏㄤˊ'), '差按快門': (0,'ㄔㄚ'), '捲走': (0,'ㄐㄩㄢˇ'),
    '紙背': (1,'ㄅㄟˋ'), '朝鏡頭': (0,'ㄔㄠˊ'), '夾進': (0,'ㄐㄧㄚˊ'),
    '撿到': (0,'ㄐㄧㄢˇ'), '信封': (1,'ㄈㄥ'), '窗臺': (1,'ㄊㄞˊ'),
    '印著': (1,'ㄓㄜ˙'), '寫著': (1,'ㄓㄜ˙'),
    '正好': (1,'ㄏㄠˇ'), '空白': (0,'ㄎㄨㄥˋ'), '爪印': (0,'ㄓㄨㄚˇ'),
}

def annotate(line):
    phones = marks(line)
    for phrase, (pos, sound) in LOCAL.items():
        for m in re.finditer(phrase, line):
            phones[m.start()+pos] = sound
    return ''.join(f'<phoneme alphabet="sapi" ph="{phones[i]}">{escape(c)}</phoneme>'
                   if i in phones else escape(c) for i,c in enumerate(line))


def chunks(p):
    # A quote beginning mid-sentence after a narrative lead-in is a voice change.
    parts = re.findall(r'[^。！？]+[。！？]?[」]*',p)
    parts = [text for part in parts for text in re.split(r'(?<=背後寫著)(?=「)',part)]
    assert ''.join(parts)==p and parts
    return parts


def plan():
    text = (MIST/'cases.js').read_text().split('function bonus(){',1)[1]
    pages = ast.literal_eval(text.split('const story=',1)[1].split(';',1)[0])
    letters = ast.literal_eval(text.split('const letters=',1)[1].split(';',1)[0])
    assert len(pages)==4 and len(letters)==3
    result = {}
    for i,(title,*paragraphs) in enumerate(pages):
        assert len(paragraphs)==3
        rows = [sentence for p in paragraphs for sentence in chunks(p)]
        assert len(rows)==len(PARTS[i]),(title,rows)
        result[f'bonus-{i+1}'] = [(title,'n')]+list(zip(rows,PARTS[i]))
    for i,letter in enumerate(letters):
        result[f'reply-{i+1}'] = [(s,'c') for s in chunks(letter)]
    return result


def ssml(jobs):
    nodes = []
    for rows in jobs.values():
        for txt, who in rows:
            spoken = txt.replace('「','').replace('」','')
            if spoken[-1] not in '。！？': spoken += '。' if spoken!='背後寫著' else '，'
            voice,rate,pitch = CAST[VOICES[who]]
            nodes.append(f'<voice name="{voice}"><prosody rate="{rate}" pitch="{pitch}">'
                         +annotate(spoken)+'</prosody><break time="2100ms"/></voice>')
    assert 0<len(nodes)<50
    data = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">'+''.join(nodes)+'</speak>'
    ET.fromstring(data)
    return data.encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def current(track,key,rows):
    file=OUT/(key+'.mp3')
    return (file.is_file() and digest(ssml({key:rows}))==track.get('script')
            and digest(file.read_bytes())==track.get('sha')
            and [len(s) for s,_ in rows]==track.get('lengths'))


def validate(key, rows, track):
    assert current(track,key,rows), key
    assert track['roles']==''.join(who for _,who in rows), key
    c=track['cues']
    assert c[0]==0 and len(c)==len(rows)==len(track['lengths'])
    assert all(.24<b-a<15 for a,b in zip(c,c[1:]+[track['duration']]))
    path=OUT/(key+'.mp3')
    decoded=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-f','s16le','-ar','24000','-ac','1','-'])
    assert abs(len(decoded)/48000-track['duration'])<.08
    print(key,len(rows),'cues,',track['duration'],'seconds,',path.stat().st_size,'bytes',flush=True)


def main():
    jobs=plan()
    payload=ssml(jobs)
    print('Checked',len(jobs),'tracks,',sum(map(len,jobs.values())),'cues,',
          len(''.join(ET.fromstring(payload).itertext())),'characters including punctuation',flush=True)
    if '--generate' not in sys.argv and '--check' not in sys.argv:return
    saved=json.loads(MANIFEST.read_text().removeprefix(PREFIX).strip().rstrip(';')) if MANIFEST.is_file() else {}
    dirty={k:v for k,v in jobs.items() if not current(saved.get(k,{}), k,v)}
    if dirty and '--generate' in sys.argv:
        OUT.mkdir(exist_ok=True)
        raw=request(ssml(dirty))
        pieces=iter(list(segments(raw,sum(map(len,dirty.values())))))
        for key,rows in dirty.items():
            pcm=b'';cues=[]
            for i,(s,role) in enumerate(rows):
                if i:
                    prev,prior=rows[i-1]
                    pause=7 if prev=='背後寫著' else 23 if i==1 and key.startswith('bonus') else 19 if role!=prior else 12
                    pcm+=bytes(pause*480)
                cues.append(round(len(pcm)/48000,3))
                pcm+=next(pieces)
            pcm+=bytes(480*14)
            path=OUT/(key+'.mp3')
            encode(path,pcm)
            saved[key]=dict(cues=cues,lengths=[len(s) for s,_ in rows],duration=round(len(pcm)/48000,3),
                            script=digest(ssml({key:rows})),sha=digest(path.read_bytes()))
    if '--generate' in sys.argv:
        for key,rows in jobs.items():
            saved[key]['roles']=''.join(who for _,who in rows)
    assert set(saved)==set(jobs)
    for key,rows in jobs.items(): validate(key,rows,saved[key])
    if '--generate' in sys.argv:
        MANIFEST.write_text(PREFIX+json.dumps(saved,separators=(',',':'))+';\n')

if __name__=='__main__':main()
