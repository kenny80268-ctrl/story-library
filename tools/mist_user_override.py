"""Apply the user's confirmed dang1 reading after initial repair; only 24, 53 and 53-original.
Restore page 13 original audio and cues because the user listened and confirmed it.
"""
import json,re,subprocess,time,hashlib
from pathlib import Path
from xml.sax.saxutils import escape
import pronunciation_rules as rules
import repair_pronunciation as r
import mist_cues
ROOT=r.ROOT
BASE='95be22375fba78f0875ee1c57dd954c9f59a25fb'
out=ROOT/'books/mist/audio'
report_path=ROOT/'mist-audio-repair-report.json'
report=json.loads(report_path.read_text())
tracks_path=ROOT/'audio-catalog.js'
cue_path=ROOT/'books/mist/cues.js'
tracks=r.load_js(tracks_path);cues=r.load_js(cue_path)
manifest=json.loads((ROOT/'offline-library.json').read_text())
def previous(path):
    return subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT)
def js(data):
    return json.loads(re.sub(r'(?m)^(\s*)(\d+):',r'\1"\2":',data.decode().split('=',1)[1].strip().rstrip(';')))
def annotate(text):
    tags=rules.marks(text)
    for term,vals in {'當成':[(0,'ㄉㄤ')],'校鈴':[(0,'ㄒㄧㄠˋ')],
                     '當作':[(0,'ㄉㄤˋ')]}.items():
        for m in re.finditer(term,text):
            for i,ph in vals:tags[m.start()+i]=ph
    return ''.join(f'<phoneme alphabet="sapi" ph="{tags[i]}">{escape(c)}</phoneme>' if i in tags else escape(c) for i,c in enumerate(text))
data=r.partial('generate_audio','tracks = {}',remove=('if not key:\n    sys.exit("AZURE_SPEECH_KEY is missing.")\n',))
p24=data['books']['mist']['pages'][23]
orig_ssml=next(x[2] for x in data['plan'] if x[:2]==('mist',24))
phrases=mist_cues.phrases(24); c=cues['24']
j=next(i for i,s in enumerate(phrases) if '當成命令' in s)
assert [r.utf16(s) for s in phrases]==[x[0] for x in c]
parts=r.row_parts(phrases,orig_ssml,('mist',24))
r.annotate=annotate
data['annotate']=annotate
ssml24=data['make_ssml']('mist',24,p24['paragraphs'],data['roles_by_book']['mist']['24'])
assert 'ph="ㄉㄤ">當</phoneme>成命令' in ssml24
newpayload=r.payload([parts[j]])
assert b'\xe7\x95\xb6' in newpayload
# Verify inputs fully before first request. User-confirmed no changes to 13 and 46.
for k in (24,'53','53-original'):
    name='053-original' if k=='53-original' else f'{int(k):03}'
    p=out/(name+'.mp3')
    result=next(x for x in report['results'] if str(x['page'])==str(k))
    assert r.digest(p.read_bytes())==result['sha256']
# Re-record one corrected phrase only, preserving the already corrected 校鈴 audio.
raw=r.request(newpayload)
piece=r.cut(raw,1)[0]
p=out/'024.mp3'
pcm,positions=r.replace_spans(r.decode(p),[(a*240,z*240) for _,a,z in c],{j:piece})
cues['24']=[[x[0],round(a/240),round(z/240)] for x,(a,z) in zip(c,positions)]
assert all(a<z and (i==0 or cues['24'][i-1][2]<=a) for i,(_,a,z) in enumerate(cues['24']))
r.encode(p,pcm)
tracks['mist/24']=r.digest(ssml24.encode())
report['story']['24'][0]['marks']={str(phrases[j].index('當')):'ㄉㄤ'}
def result(k,p,raw):
    a=next(x for x in report['results'] if str(x['page'])==str(k))
    a.update(sha256=r.digest(p.read_bytes()),seconds=round(len(raw)/48000,3))
result(24,p,pcm)
time.sleep(4)
for k in ('53','53-original'):
    rows=report['extras'][k]
    xml=data['make_ssml']('mist',k,rows,[]).encode()
    assert 'ph="ㄉㄤ">當</phoneme>成敵人' in xml.decode()
    raw=r.request(xml)
    p=out/('053-original.mp3' if k=='53-original' else '053.mp3')
    r.encode(p,raw)
    tracks['mist/'+k]=r.digest(xml)
    result(k,p,raw)
    time.sleep(4)
# User confirmed the page 13 narration by listening. Restore its exact former
# audio bytes and former timeline; the new shadowless artwork is independent.
p=out/'013.mp3'
p.write_bytes(previous('books/mist/audio/013.mp3'))
cues['13']=js(previous('books/mist/cues.js'))['13']
tracks['mist/13']=js(previous('audio-catalog.js'))['mist/13']
report['story'].pop('13',None)
report['results']=[x for x in report['results'] if x['page']!=13]
report.setdefault('user-confirmed-unchanged',{})['13']='當成壞人原音使用者已確認為ㄉㄤ；只變更插畫。'
report['user-pronunciation-override']='當成 ㄉㄤ ㄔㄥˊ, applies across all future stories.'
r.js_write(tracks_path,tracks)
cue_path.write_text(r.cue_doc(cue_path,cues))
report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('User choice applied: P24, both P53 modes; original P13 preserved exactly.',flush=True)
