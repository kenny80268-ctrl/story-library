"""Single, bounded pickup of the auditioned lines on the existing F0 proof branch."""
from pathlib import Path
from tempfile import TemporaryDirectory
import re, os, sys, json, subprocess
import record as r
BASE='a0f5c01e11ed63bef4fc934beba5a9bfa08fc755916beb75fa5aea50ef3ec866'
A=r.OUTPUT
# Track and zero-based row, then the exact written context and SAPI readings.
rules={
 ('open-0',5):{'喀啦':'ㄎㄚ ㄌㄚ'},
 ('003',6):{'先中':'ㄒㄧㄢ ㄓㄨㄥˋ','中了':'ㄓㄨㄥˋ -','得去':'ㄉㄟˇ -'},
 ('007',6):{'紙角':'ㄓˇ ㄐㄧㄠˇ'},
 ('010',6):{'喀啦':'ㄎㄚ ㄌㄚ'},
 ('012',2):{'落地':'ㄌㄨㄛˋ ㄉㄧˋ','得去':'ㄉㄟˇ -'},
 ('012',4):{'落地':'ㄌㄨㄛˋ ㄉㄧˋ'},
 ('019',1):{'得想':'ㄉㄟˇ -'},
 ('020',12):{'落地':'ㄌㄨㄛˋ ㄉㄧˋ'},
 ('026',4):{'得找':'ㄉㄟˇ -'},
 ('032',2):{'落地':'ㄌㄨㄛˋ ㄉㄧˋ'},
 ('036',4):{'衣襬':'ㄧ ㄅㄞˇ','落地':'ㄌㄨㄛˋ ㄉㄧˋ'},
 ('word-036',0):{'衣襬':'ㄧ ㄅㄞˇ'},
 ('037',11):{'衣襬':'ㄧ ㄅㄞˇ','落地':'ㄌㄨㄛˋ ㄉㄧˋ'},
 ('058',5):{'空處':'ㄎㄨㄥˋ ㄔㄨˋ'},
 ('075',5):{'衣襬':'ㄧ ㄅㄞˇ'},
 ('075',9):{'興奮':'ㄒㄧㄥ ㄈㄣˋ'},
 ('080',7):{'喀嚓':'ㄎㄚ ㄔㄚ'}}
tracks=sorted(set(k for k,i in rules))
def payload():
    original=r.marks
    rows=[r.script[k][i] for k,i in rules]
    marks_by_text={}
    for (_,t,_),mapping in zip(rows,rules.values()):
        d=original(t).copy()
        for key,ph in mapping.items():
            r.check(t.count(key)==1 and len(ph.split())==len(key),'Spoken context differs')
            for offset,s in enumerate(ph.split()):
                if s!='-':d[t.index(key)+offset]=s
        r.check(marks_by_text.setdefault(t,d)==d,'Inconsistent repeated line')
    r.marks=lambda t:marks_by_text[t].copy()
    try:xml=r.speech(rows)
    finally:r.marks=original
    plain=[''.join(n.itertext()) for n in r.ET.fromstring(xml)]
    chars=sum(map(len,plain))
    r.check(plain==[row[1] for row in rows] and len(rows)==17 and 0<chars<500 and len(xml)<45000,'Budget or script mismatch')
    receipt=dict(source_manifest=BASE,script=r.SHA,request_sha=r.digest(xml),lines=len(rows),characters=chars,tracks=tracks,positions=list(rules))
    return xml,receipt
def old_pieces(k,meta):
    path=A/(k+'.mp3')
    r.verify(path,meta)
    raw=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(path),'-ar','24000','-f','s16le','-ac','1','-'])
    t=[round(x*24000)*2 for x in meta['cues']+[meta['duration']]]
    r.check(t[-1]==len(raw),'Decoded length differs')
    parts=[]
    for j,(_,_,kind) in enumerate(r.script[k]):
        gap={'頁名':490,'扉頁標題':490,'題目':540,'選項':410}.get(kind,255) if j+1<len(r.script[k]) else 410
        seg=raw[t[j]+(4800 if j==0 else 0):t[j+1]-gap*48]
        r.check(2400<len(seg)<48000*45,'Original line missing')
        parts.append(seg)
    return parts
def check_inputs():
    path=A/'manifest.json'
    r.check(r.digest(path.read_bytes())==BASE and not (A/'fixes.json').exists() and not list(A.glob('pending-*.pcm')),'First take must be intact')
    m=json.loads(path.read_bytes())
    r.check(set(m)==set(r.script),'Incomplete source')
    for k,d in m.items():
        r.check(r.digest((A/(k+'.mp3')).read_bytes())==d['sha'],'Source MP3 differs')
    parts={p.name:json.loads(p.read_bytes()) for p in A.glob('part-*.json')}
    if parts:r.check({k:d for p in parts.values() for k,d in p.items()}==m and len(parts)==28,'Incomplete batch records')
    return m,parts,{k:old_pieces(k,m[k]) for k in tracks}
def assemble(folder,m,parts,old,new,receipt):
    r.check(len(new)==len(rules),'Unexpected number of pickups')
    for (k,i),piece in zip(rules,new):old[k][i]=piece
    r.OUTPUT=folder
    try:
        for k in tracks:
            got=r.make_track(k,iter(old[k]))
            for j in range(len(old[k])):
                if (k,j) in rules:continue
                def span(d):
                    ts=d['cues']+[d['duration']]
                    return ts[j+1]-ts[j]
                r.check(abs(span(got)-span(m[k]))<.00001,'A retained line moved within its slot')
            m[k]=got
    finally:r.OUTPUT=A
    for p,part in parts.items():
        if set(part).intersection(tracks):r.write(folder/p,{k:m[k] for k in part})
    r.write(folder/'manifest.json',m)
    receipt['final_manifest']=r.digest((folder/'manifest.json').read_bytes())
    r.write(folder/'fixes.json',receipt)
def main():
    xml,receipt=payload()
    m,parts,old=check_inputs()
    print('Targeted lines',len(rules),'of 900, tracks',len(tracks),'of 169, text characters',receipt['characters'],flush=True)
    op=sys.argv[1:]
    with TemporaryDirectory(dir=A) as d:
        folder=Path(d)
        if op==['--check']:
            kept=[old[k][i] for k,i in rules]
            assemble(folder,m,parts,old,kept,receipt)
            before=json.loads((A/'manifest.json').read_bytes())
            r.check(all(m[k]['duration']==before[k]['duration'] and m[k]['cues']==before[k]['cues'] for k in m),'Round trip mismatch')
            print('Offline round trip passed. No network requests.')
            return
        r.check(op==['--record'] and len(parts)==28,'Expected proof branch inputs')
        r.available()
        raw=r.request(xml)
        pending=A/'pending-fix.pcm'
        with pending.open('xb') as f:f.write(raw)
        assemble(folder,m,parts,old,r.cut(raw,len(rules)),receipt)
        for p in sorted(folder.iterdir(),key=lambda p:p.name=='manifest.json'):
            os.replace(p,A/p.name)
        pending.unlink()
        print('Updated selected lines in the existing recordings.')
if __name__=='__main__':main()
