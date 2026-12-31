"""Apply reviewed Christmas whale narration in isolation. Offline checks by default."""
import sys, time, os, json, subprocess, array
from pathlib import Path
import whale_audio as w
# Add just the two approved lines to the local synthesis job in memory.
# No mutation of any book, reader, main recording or manifest on this branch.
w.PHRASES.update({
    '阿公':'ㄚˊ', '熟人的船屋':'ㄕㄡˊ', '調好的光束':'ㄊㄧㄠˊ',
    '往西邊看':(2,'ㄅㄧㄢ'), '阿澄想，':(2,'ㄒㄧㄤˇ'),
    '按記號走':(2,'ㄏㄠˋ'), '運轉的設備':(1,'ㄓㄨㄢˇ'),
    '被霧藏起來的路':(2,'ㄘㄤˊ'), '燈籠':(1,'ㄌㄨㄥˊ')})
old_annotate=w.annotate
def corrected(text):
    return old_annotate(text).replace('ph="ㄚˊ">阿</phoneme>公','ph="ㄚˊ">阿</phoneme><phoneme alphabet="sapi" ph="ㄍㄨㄥ">公</phoneme>')
w.annotate=corrected
for pn,pos,line in [(14,0,'阿澄撥了撥額前的頭髮，興奮地圍著星點看。'),
                    (37,1,'阿公請他們先安靜十秒，誰也不說話，只聽周圍的聲音。')]:
    p=w.book['pages'][pn-1]['p']
    parts=w.sentences(p[0])
    parts[pos]=line
    p[0]=''.join(parts)
SELECT='''001:3 001:4 002:0 002:1 002:4 008:1 008:4 009:3 010:6 011:1 012:3 014:1 015:1 015:2 016:6 020:1 021:3 025:1 025:4 025:5 027:2 031:1 034:3 035:4 037:2 038:1 040:1 040:5 041:4 042:2 043:1 043:3 044:3 044:4 045:1 046:3 049:1 050:3 open-6:0 055:0 055:1 055:2 058:2 058:4 062:4 064:2 068:3 069:3 070:4 072:2 072:3 073:3 078:1'''.split()
TARGETS=set(s.split(':')[0] for s in SELECT)
BASE_MANIFEST='42853832c19f'
BRANCH='whale-proof-20261231'
def read_index():
    return json.loads(w.M.read_text().split('=',1)[1].strip().rstrip(';'))
def audible(pcm):
    a=array.array('h',pcm)
    return len(a)>4500 and max(a)>250 and min(a)<-250
def plan():
    records=read_index()
    todo={}
    targets=set()
    tracks={}
    assert len(SELECT)==53 and len(TARGETS)==39
    for n,p in enumerate(w.book['pages'],1):
        rec=records[str(n)]
        jobs=w.script(n,p)
        for k,rows in jobs.items():
            old=rec[k]
            assert len(rows)==len(old['cues'])
            assert old['sha']==w.digest((w.OUT/(k+'.mp3')).read_bytes())
            if not w.current(old,k,rows):targets.add(k)
            tracks[k]=(n,rows)
            for j,row in enumerate(rows):
                id_=f'{k}:{j}'
                if id_ in SELECT:todo[id_]=row
                if any('阿公' in t for t,r in row):assert id_ in SELECT
    assert list(todo)==SELECT
    assert len(tracks)==169 and targets in (TARGETS,set()),targets
    if targets:assert w.digest(w.M.read_bytes()).startswith(BASE_MANIFEST)
    speech=w.ssml
    markup=''.join(speech({id_:[row]}).decode() for id_,row in todo.items())
    assert markup.count('ph="ㄚˊ">阿</phoneme><phoneme alphabet="sapi" ph="ㄍㄨㄥ">公</phoneme>')==46
    for k,phone,glyph in [('020:1','ㄕㄡˊ','熟'),('021:3','ㄊㄧㄠˊ','調'),('031:1','ㄅㄧㄢ','邊'),
        ('034:3','ㄒㄧㄤˇ','想'),('041:4','ㄏㄠˋ','號'),('042:2','ㄓㄨㄢˇ','轉'),('055:0','ㄌㄨㄥˊ','籠'),
        ('055:1','ㄌㄨㄥˊ','籠'),('open-6:0','ㄘㄤˊ','藏')]:
        assert f'ph="{phone}">{glyph}</phoneme>' in speech({k:[todo[k]]}).decode()
    assert '不看手機' not in markup and '阿澄撥了撥' in markup
    count=sum(len(t) for row in todo.values() for t,r in row)
    assert count==1128
    print(f'Validated {count} characters in {len(todo)} reviewed sentences, {len(TARGETS)} tracks. All 46 grandpa readings checked.')
    return records,tracks,todo,bool(targets)
def render(todo):
    assert os.getenv('GITHUB_REF')=='refs/heads/'+BRANCH
    assert os.getenv('GITHUB_REPOSITORY')=='kenny80268-ctrl/story-library'
    assert os.getenv('GITHUB_RUN_ATTEMPT')=='1'
    pieces={}
    for i in range(0,len(SELECT),9):
        block=SELECT[i:i+9]
        xml=w.ssml({id_:[todo[id_]] for id_ in block})
        start=time.monotonic()
        raw=w.request(xml)  # single request per block, no quota retry or alternative
        for name,x in zip(block,w.segments(raw,len(block)),strict=True):
            assert audible(x),name
            pieces[name]=x
        print('Checked synthesis:',len(pieces),'of',len(todo),flush=True)
        if len(pieces)<len(todo):time.sleep(max(0,3.6-(time.monotonic()-start)))
    return pieces

# Lossless single-utterance audio only. Assembly into page tracks is private.
D=w.ROOT/'whale-proof-audio'
def path(k):
    return D/(k.replace(':','-')+'.flac')
def check():
    assert set(D.iterdir())==set(map(path,SELECT))
    for k in SELECT:
        raw=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(path(k)),'-ar','24000','-ac','1','-f','s16le','-'])
        assert audible(raw),k
    print('Verified 53 lossless, single-utterance audio files')
if __name__=='__main__':
    records,tracks,todo,needed=plan()
    assert needed
    if sys.argv[1:]==['--generate']:
        assert not D.exists()
        pieces=render(todo)
        assert set(pieces)==set(SELECT)
        D.mkdir()
        for k,x in pieces.items():
            subprocess.run(['ffmpeg','-nostdin','-v','error','-f','s16le','-ar','24000','-ac','1','-i','pipe:0','-c:a','flac',str(path(k))],input=x,check=True)
        check()
    elif sys.argv[1:]==['--verify']:
        check()
