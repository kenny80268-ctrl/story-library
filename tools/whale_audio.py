"""Build Christmas whale recordings and sentence cues. Default is a no-network dry run.
Use --generate only for the approved F0 resource. Never retry on a quota error.
"""
from pathlib import Path
import hashlib, json, os, re, subprocess, sys, time, struct, math
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from xml.sax.saxutils import escape
from pronunciation_rules import marks

# Only override these readings within this story. Keep all on-screen characters intact.
PHRASES={
    '轉了個圈':'ㄓㄨㄢˋ','轉了一圈':'ㄓㄨㄢˋ','轉成':'ㄓㄨㄢˇ','當禮物':'ㄉㄤ',
    '興奮':'ㄒㄧㄥ','高興':(1,'ㄒㄧㄥˋ'),'薄紗':'ㄅㄛˊ','薄霧':'ㄅㄛˊ',
    '變薄':(1,'ㄅㄛˊ'),'輕薄':(1,'ㄅㄛˊ'),'屏住':'ㄅㄧㄥˇ',
    '長音':'ㄔㄤˊ','長短':'ㄔㄤˊ','長度':'ㄔㄤˊ','長長':'ㄔㄤˊ',
    '樂譜':'ㄩㄝˋ','樂器':'ㄩㄝˋ','縫起金線':'ㄈㄥˊ','朝牠':'ㄔㄠˊ',
    '重畫':'ㄔㄨㄥˊ','彎曲':(1,'ㄑㄩ'),'曲面':'ㄑㄩ','散射':'ㄙㄢˋ','調亮':'ㄊㄧㄠˊ',
    '捨不得':'ㄕㄜˇ','還得':(1,'ㄉㄟˇ'),'確切':(1,'ㄑㄧㄝˋ'),
    '擊掌':'ㄐㄧˊ','胸鰭':(1,'ㄑㄧˊ'),'星點數':(2,'ㄕㄨˇ'),
}
def annotate(text):
    tags=marks(text)
    for phrase,sound in PHRASES.items():
        offset,phone=sound if isinstance(sound,tuple) else (0,sound)
        for match in re.finditer(re.escape(phrase),text):
            tags[match.start()+offset]=phone
            if phrase=='長長': tags[match.start()+1]=phone
    # Reader-specific Taiwanese pronunciation. Match the two syllables together.
    for m in re.finditer('阿公',text):
        tags[m.start()]='ㄚˊ'
        tags[m.start()+1]='ㄍㄨㄥ'
    # Scope each other reading to the reviewed phrase, including the chapter heading.
    for phrase, offset, phone in (
        ('熟人的船屋',0,'ㄕㄡˊ'), ('調好的光束',0,'ㄊㄧㄠˊ'),
        ('往西邊看',2,'ㄅㄧㄢ'), ('阿澄想，',2,'ㄒㄧㄤˇ'),
        ('按記號走',2,'ㄏㄠˋ'), ('運轉的設備',1,'ㄓㄨㄢˇ'),
        ('被霧藏起來的路',2,'ㄘㄤˊ'), ('燈籠',1,'ㄌㄨㄥˊ')
    ):
        for m in re.finditer(re.escape(phrase),text):
            tags[m.start()+offset]=phone
    return ''.join(f'<phoneme alphabet="sapi" ph="{tags[i]}">{escape(c)}</phoneme>' if i in tags else escape(c) for i,c in enumerate(text))
from xml.etree import ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
B=ROOT/'books/christmas-whale-2026'
OUT=B/'audio'
M=OUT/'manifest.js'
book=json.loads((B/'book.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
cast=dict(roles=book['roles'],openings=book['openings'],voices={'n': ['zh-TW-HsiaoChenNeural', '-12%', '+0%'], 'x': ['zh-TW-HsiaoYuNeural', '-12%', '+7%'], 'w': ['zh-TW-HsiaoYuNeural', '-7%', '+22%'], 'a': ['zh-TW-HsiaoYuNeural', '-13%', '-8%'], 'g': ['zh-TW-YunJheNeural', '-19%', '-12%'], 'h': ['zh-TW-YunJheNeural', '-12%', '+0%']})
def digest(b): return hashlib.sha256(b).hexdigest()
def sentences(s):
    v=re.findall(r'[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*',s)
    assert ''.join(v)==s
    return v

def script(n,p):
    jobs={f'{n:03}':[[(p['title']+'。','n')]]}
    rows=jobs[f'{n:03}']
    roles=iter(cast['roles'][n])
    for para in p['p']:
        role='n'
        for sentence in sentences(para):
            parts=[]
            for part in re.split('(「|」)',sentence):
                if part=='「': role=next(roles).replace('-','n')
                elif part=='」':role='n'
                elif part:
                    if parts and (role==parts[-1][1] or not re.search(r'[\w\u3400-\u9fff]',part)):
                        parts[-1]=(parts[-1][0]+part,parts[-1][1])
                    else: parts.append((part,role))
            assert parts and all(re.search(r'\w',w) for w,_ in parts),(n,parts)
            rows.append(parts)
        assert role=='n'
    assert next(roles,None) is None
    if 'quiz' in p:
        question,answers=p['quiz'][:2]
        rows.append([('互動挑戰。'+question,'n')])
        for i,a in enumerate(answers): rows.append([('選項'+'一二三'[i]+'，'+a+'。','n')])
    jobs[f'word-{n:03}']=[[(p['word']+'。'+p['meaning'],'n')]]
    if n==1 or n%10==1:
        ch=(n-1)//10+1
        for j in ([0,ch] if n==1 else [ch]):
            title=book['chapters'][j-1] if j else '聖誕夜，鯨魚來敲窗'
            jobs[f'open-{j}']=[[(title+'。','n')]]+[[(s,'n')] for s in sentences(cast['openings'][j])]
    return jobs

def ssml(jobs):
    # Each sentence has a long, measurable silence as a production marker.
    # Trim these markers out before encoding the final continuous track.
    nodes=[]
    for rows in jobs.values():
        for row in rows:
            for i,(words,role) in enumerate(row):
                v,rate,pitch=cast['voices'][role]
                gap='<break time="2100ms"/>' if i==len(row)-1 else ''
                nodes.append(f'<voice name="{v}"><prosody rate="{rate}" pitch="{pitch}">{annotate(words)}</prosody>{gap}</voice>')
    assert len(nodes)<50
    xml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">'+''.join(nodes)+'</speak>'
    ET.fromstring(xml)
    return xml.encode()

def segments(raw,count):
    # 10 ms windows, 24 kHz 16-bit mono.
    import array
    a=array.array('h',raw)
    if sys.byteorder!='little': a.byteswap()
    rms=[math.sqrt(sum(x*x for x in a[j:j+240])/240) for j in range(0,len(a),240)]
    loud=[i for i,r in enumerate(rms) if r>70]
    assert loud, 'Empty synthesis'
    gaps=sorted(((b-a-1,a+1,b) for a,b in zip(loud,loud[1:]) if b-a>=170),reverse=True)[:count-1]
    assert len(gaps)==count-1, ('Check speech boundaries',count,[(a,b) for a,b,c in gaps])
    spans=sorted((b,c) for a,b,c in gaps)
    for a,b in zip([loud[0]]+[c for b,c in spans],[b for b,c in spans]+[loud[-1]+1]):
        assert b-a>=5
        yield raw[max(a-6,0)*480:(b+10)*480]

def encode(path,pcm):
    work=path.with_suffix('.tmp')
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','pipe:0',
        '-codec:a','libmp3lame','-b:a','48k','-f','mp3',str(work)],input=pcm,check=True)
    got=subprocess.check_output(['ffmpeg','-v','error','-i',str(work),'-f','s16le','-ar','24000','-ac','1','-'])
    assert abs(len(got)-len(pcm))<480*8 and len(got)>480*20
    work.replace(path)

def process(jobs,raw):
    pieces=iter(segments(raw,sum(map(len,jobs.values()))))
    records={}
    for key,rows in jobs.items():
        pcm=b'';starts=[]
        for i,row in enumerate(rows):
            if i: pcm+=bytes(480*(25 if i==1 else 12))
            starts.append(round(len(pcm)/48000,3))
            pcm+=next(pieces)
        pcm+=bytes(480*16)
        path=OUT/(key+'.mp3')
        encode(path,pcm)
        data=path.read_bytes()
        records[key]=dict(cues=starts,duration=round(len(pcm)/48000,3),size=len(data),sha=digest(data))
    return records

def request(payload):
    key=os.environ.get('AZURE_SPEECH_KEY','').strip()
    if not key: sys.exit('Azure Speech credential unavailable.')
    req=Request('https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1',data=payload,headers={
        'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml',
        'X-Microsoft-OutputFormat':'raw-24khz-16bit-mono-pcm','User-Agent':'StoryLibraryWhale'})
    try:
        with urlopen(req,timeout=115) as r: return r.read()
    except HTTPError as e:
        sys.exit(f'Azure returned HTTP {e.code}. Stopping with no retries or paid fallback.')

def current(t,name,rows):
    path=OUT/(name+'.mp3')
    return (t.get('script')==digest(ssml({name:rows})) and path.is_file()
            and t.get('size')==path.stat().st_size and digest(path.read_bytes())==t.get('sha'))

def valid(rec,jobs,h):
    if rec.get('hash')!=h: return False
    for name,rows in jobs.items():
        t=rec.get(name,{})
        path=OUT/(name+'.mp3')
        if not current(t,name,rows): return False
        c=t['cues']
        assert c[0]==0 and len(c)==len(rows) and all(a<b for a,b in zip(c,c[1:]+[t['duration']]))
    return True

def main():
    plan=[script(i,p) for i,p in enumerate(book['pages'],1)]
    assert len(plan)==80
    payloads=list(map(ssml,plan))
    print('Validated',len(plan),'pages,',sum(len(next(iter(j.values()))) for j in plan),'story cues,',
          sum(len(''.join(ET.fromstring(x).itertext())) for x in payloads),'spoken characters incl. punctuation',flush=True)
    if '--test' in sys.argv:
        import tempfile
        with tempfile.TemporaryDirectory() as t:
            global OUT
            OUT=Path(t)
            raw=bytes(480*20)+struct.pack('<hh',1300,-1300)*6000+bytes(480*210)
            assert len(process(plan[0],raw*sum(map(len,plan[0].values()))))==4
        return
    generate='--generate' in sys.argv
    if not generate and '--check' not in sys.argv:return
    if generate: OUT.mkdir(exist_ok=True)
    records=json.loads(M.read_text().split('=',1)[1].strip().rstrip(';')) if M.exists() else {}
    for n,(jobs,payload) in enumerate(zip(plan,payloads),1):
        k=str(n);h=digest(payload)
        if valid(records.get(k,{}),jobs,h):continue
        assert generate, f'Missing or stale recording {n}'
        start=time.monotonic()
        rec=records.get(k,{})
        dirty={name:rows for name,rows in jobs.items() if not current(rec.get(name,{}),name,rows)}
        if dirty:
            rec.update(process(dirty,request(ssml(dirty))))
            for name,rows in dirty.items():rec[name]['script']=digest(ssml({name:rows}))
            print('Updated',*dirty,flush=True)
        records[k]={**rec,'hash':h}
        assert valid(records[k],jobs,h)
        M.with_suffix('.tmp').write_text('window.CLOUD_AUDIO = '+json.dumps(records,separators=(',',':'))+';\n')
        M.with_suffix('.tmp').replace(M)
        print('Saved and verified',n,'of 80, seconds:',records[k][f'{n:03}']['duration'],flush=True)
        time.sleep(max(0,3.6-(time.monotonic()-start)))
    assert len(records)==80
    print('Validated 80 pages, 80 vocabulary recordings and 9 openings.')
if __name__=='__main__': main()
