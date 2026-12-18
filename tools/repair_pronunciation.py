"""Selective pronunciation repair. A dry run never calls Azure.
For old books, synthesize only marked cue phrases and replace their audio spans.
For Season II, use the existing authoring script and rebuild only the affected tracks.
Requires ffmpeg, numpy. Uses the previously authorized F0 credential only.
"""
import argparse, collections, hashlib, importlib.util, json, os, re, subprocess, sys, time
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from pronunciation_rules import annotate, marks
ROOT=Path(__file__).resolve().parents[1]
TOOLS=ROOT/'tools'
NS='{http://www.w3.org/2001/10/synthesis}'
def load_js(p):
    s=p.read_text(encoding='utf8')
    # mist cue JS uses numeric object keys
    return json.loads(re.sub(r'(?m)^(\s*)(\d+):',r'\1"\2":',s.split('=',1)[1].strip().rstrip(';')))
def load_module(name):
    spec=importlib.util.spec_from_file_location(name,TOOLS/(name+'.py'))
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
    return module
def partial(name,end,remove=()):
    file=TOOLS/(name+'.py')
    src=file.read_text().split(end,1)[0]
    for x in remove: src=src.replace(x,'')
    ns={'__file__':str(file),'__name__':'plan_only'}
    exec(compile(src,str(file),'exec'),ns)
    return ns
def digest(x):return hashlib.sha256(x).hexdigest()
def clean(s):return ''.join(c for c in s if c.isalnum())
def utf16(s):return len(s.encode('utf-16-le'))//2
def split(text):return re.findall(r'.+?(?:[，。！？：；…、]+[」』]*|$)',text)
def voice_spans(xml):
    root=ET.fromstring(xml)
    pairs=[]
    for v in root.findall(NS+'voice'):
        pros=v.find(NS+'prosody')
        s=''.join((pros if pros is not None else v).itertext())
        role=(v.attrib['name'],tuple(sorted(pros.attrib.items())) if pros is not None else ())
        pairs.extend((c,role) for c in clean(s))
    return pairs

def row_parts(rows,xml,label):
    pairs=voice_spans(xml)
    a=''.join(c for c,_ in pairs)
    b=''.join(clean(s) for s in rows)
    if a!=b:
        import difflib
        delta=[(op,a[i:j],b[k:l]) for op,i,j,k,l in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if op!='equal']
        raise ValueError((label,delta))
    offset=0;out=[]
    for row in rows:
        parts=[];role=pairs[offset][1] if offset<len(pairs) else pairs[-1][1]
        for ch in row:
            if ch.isalnum():
                role=pairs[offset][1];offset+=1
            if parts and parts[-1][1]==role:parts[-1]=(parts[-1][0]+ch,role)
            else:parts.append((ch,role))
        out.append(parts)
    assert offset==len(pairs)
    return out
def markup(parts):
    nodes=[]
    for i,(words,role) in enumerate(parts):
        name,attrs=role
        text=annotate(words)
        if attrs: text='<prosody '+' '.join(f'{k}="{v}"' for k,v in attrs)+'>'+text+'</prosody>'
        nodes.append(f'<voice name="{name}">{text}'+('<break time="2100ms"/>' if i==len(parts)-1 else '')+'</voice>')
    return ''.join(nodes)
def corrected_original(xml):
    # Keep the original serialization for source hashes and future reuse.
    import html
    def replace(m):
        s=html.unescape(m[0])
        if not marks(s): return m[0]
        return annotate(s)
    return re.sub(r'(?<=>)[^<>]+(?=<)',replace,xml.decode() if isinstance(xml,bytes) else xml).encode()
def payload(rows):
    nodes=''.join(map(markup,rows))
    assert nodes.count('<voice ')<=49
    xml='<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">'+nodes+'</speak>'
    ET.fromstring(xml)
    return xml.encode()
def legacy_plans():
    for book in ('dino','island','starcrew','zero'):
        g=load_module(book+'_audio');cue=load_js(ROOT/'books'/book/'cues.js')
        pages=g.data['pages']+g.data.get('alternates',[])
        for n,xml,_ in g.plan():
            i=int(n);p=pages[i-1]
            rows=[p['title']]+[x[1] for x in p['lines']]
            if 'task' in p and book!='zero':
                rows += ['維修任務' if book=='starcrew' else p['task']['title'],p['task']['prompt']]
            chunks=[]
            for line in rows:
                phrases=split(line)
                if line.startswith('「……') and book!='zero':phrases[:2]=[''.join(phrases[:2])]
                if book=='dino' and i in (24,48) and '……' in line:phrases=[line]
                if book=='starcrew' and line.startswith('「啦——」'):phrases[:1]=[line[:5],phrases[0][5:]]
                chunks.extend(phrases)
            # zero titles are not in cues; their audio is the prefix of the track.
            c=cue[i-1]
            if book=='zero':
                assert len(chunks)==len(c),(book,i,len(chunks),len(c))
                c=[[utf16(chunks[j]),a,b] for j,(a,b) in enumerate(zip([0]+c,c))]
            else:
                assert [utf16(s) for s in chunks]==[x[0] for x in c],(book,i,chunks,c)
            yield book,i,xml,chunks,c
    s1=partial('generate_guozi_s1_audio','print(f"Validated',remove=('art=embedded("artdata")\n','assert all(k in art for k in [str(i) for i in range(1,81)]+["chapter"+str(i) for i in range(1,9)])\n'))
    cue_module=load_module('guozi_cues');cue=load_js(ROOT/'books/guozi-s1/cues.js')
    for (i,xml,_),p,c in zip(s1['plan'],s1['pages'],cue):
        chunks=cue_module.phrases(p)
        assert [utf16(s) for s in chunks]==[x[0] for x in c],('guozi-s1',i)
        # Existing narration announces the option number in Chinese.
        chunks=[re.sub(r'^([A-D])\. $',lambda m:'選項'+'一二三四'[ord(m[1])-65]+'，',s) for s in chunks]
        yield 'guozi-s1',i,xml.encode(),chunks,c
    mist=partial('generate_audio','tracks = {}',remove=('if not key:\n    sys.exit("AZURE_SPEECH_KEY is missing.")\n',))
    cue_module=load_module('mist_cues');cue=load_js(ROOT/'books/mist/cues.js')
    for b,i,xml,_ in mist['plan']:
        if b!='mist':continue
        chunks=cue_module.phrases(i);c=cue[str(i)]
        assert [utf16(s) for s in chunks]==[x[0] for x in c],('mist',i)
        yield b,i,xml.encode(),chunks,c
def plan():
    old=[];s2=[]
    for book,n,xml,chunks,c in legacy_plans():
        hits=[j for j,s in enumerate(chunks) if marks(s)]
        if not hits: continue
        parts=row_parts(chunks,xml,(book,n))
        jobs=[(j,parts[j]) for j in hits]
        # preserve exact displayed lengths, correct explicit pronunciation in marked text
        for j,p in jobs:
            assert any(marks(s) for s,_ in p),(book,n,j,p)
        old.append(dict(book=book,page=n,xml=xml,parts=parts,chunks=chunks,cues=c,hits=hits))
    module=load_module('guozi_s2_audio')
    for n,p in enumerate(module.book['pages'],1):
        jobs=module.script(n,p)
        targets={k:rows for k,rows in jobs.items() if any(marks(s) for row in rows for s,r in row)}
        if targets:s2.append((n,jobs,targets))
    return old,s2

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--generate',action='store_true')
    parser.add_argument('--report',default='pronunciation-plan.json')
    args=parser.parse_args()
    old,s2=plan()
    report={}
    for r in old:
        d=report.setdefault(r['book'],{'tracks':[],'phrases':0,'examples':[]})
        d['tracks'].append(f"{r['page']:03}.mp3");d['phrases']+=len(r['hits'])
        d['examples'] += [(r['page'],r['chunks'][j],marks(r['chunks'][j])) for j in r['hits']]
    for n,_,targets in s2:
        d=report.setdefault('guozi-s2',{'tracks':[],'phrases':0,'examples':[]})
        for k,rows in targets.items():
            d['tracks'].append(k+'.mp3')
            for j,row in enumerate(rows):
                text=''.join(s for s,_ in row)
                if marks(text):d['phrases']+=1;d['examples'].append((k,text,marks(text)))
    Path(args.report).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    for k,d in report.items():print(k,len(d['tracks']),'tracks',d['phrases'],'marked phrases',flush=True)
    if args.generate:repair(old,s2)



def decode(p):
    return subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(p),'-f','s16le','-ar','24000','-ac','1','-'])
def request(xml):
    key=os.environ.get('AZURE_SPEECH_KEY','').strip()
    if not key:raise RuntimeError('Missing existing Azure F0 credential')
    req=Request('https://eastasia.tts.speech.microsoft.com/cognitiveservices/v1',data=xml,method='POST',headers={
        'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml',
        'X-Microsoft-OutputFormat':'raw-24khz-16bit-mono-pcm','User-Agent':'WonderLibraryPronunciationRepair'})
    try:
        with urlopen(req,timeout=115) as r:raw=r.read()
    except HTTPError as e:
        raise RuntimeError(f'Azure HTTP {e.code}: stop immediately; no retry or paid fallback') from None
    assert len(raw)>9600 and len(raw)%2==0
    return raw

def cut(raw,count):
    import numpy as np
    a=np.frombuffer(raw,dtype='<i2').astype(np.float64)
    rms=np.sqrt(np.mean(a[:len(a)//240*240].reshape(-1,240)**2,axis=1))
    loud=np.flatnonzero(rms>70)
    assert len(loud), 'No speech'
    gaps=sorted(((int(b-a-1),int(a+1),int(b)) for a,b in zip(loud,loud[1:]) if b-a>=170),reverse=True)[:count-1]
    assert len(gaps)==count-1,('Expected markers',count,'detected',len(gaps))
    spans=sorted((b,c) for a,b,c in gaps)
    pieces=[]
    for a,b in zip([int(loud[0])]+[c for b,c in spans],[b for b,c in spans]+[int(loud[-1])+1]):
        assert b-a>=5,(a,b)
        pieces.append(raw[max(a-3,0)*480:min(b+5,len(rms))*480])
    assert len(pieces)==count
    return pieces
def encode(p,pcm):
    module=load_module('guozi_s2_audio')
    module.encode(p,pcm)

def replace_spans(original, spans, replacement):
    # Audio frames are sample-aligned. Shift subsequent cue starts by the precise
    # length difference; retain every untouched PCM frame and all inter-phrase gaps.
    pos=0; new=b''; ends=[]; delta=0
    for j,(start,end) in enumerate(spans):
        start=max(0,min(start,len(original)//2));end=max(start,min(end,len(original)//2))
        assert start>=pos,(j,start,pos,end)
        new+=original[pos*2:start*2]
        st=len(new)//2
        if j in replacement:
            piece=replacement[j]
            assert len(piece)%2==0 and len(piece)>2400,(j,len(piece))
            new+=piece
        else:new+=original[start*2:end*2]
        ends.append((st,len(new)//2))
        pos=end
    new+=original[pos*2:]
    return new,ends

def cue_doc(path,rows):
    s=path.read_text()
    pre=s.split('=',1)[0]+'= '
    if isinstance(rows,dict):
        return pre+'{\n'+',\n'.join('  '+str(i)+':'+json.dumps(v,separators=(',',':')) for i,v in rows.items())+'\n};\n'
    return pre+'[\n'+',\n'.join('  '+json.dumps(v,separators=(',',':')) for v in rows)+'\n];\n'
def js_write(p,data):
    p.write_text(p.read_text().split('=',1)[0]+'= '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
def track_groups(old,s2):
    for r in old:
        b,n=r['book'],r['page']
        p=ROOT/f'books/{b}/audio/{n:03}.mp3'
        yield {'id':f'{b}/{n:03}','p':p,'r':r,'hits':r['hits'],'rows':[r['parts'][i] for i in r['hits']]}
    module=load_module('guozi_s2_audio')
    for n,all_jobs,targets in s2:
        for k,rows in targets.items():
            # A Season II cue spans its sentence plus the quiet gap before the next.
            # Retain original segmentation and voices, including word and chapter audio.
            h=[i for i,row in enumerate(rows) if any(marks(s) for s,_ in row)]
            chunks=[]
            for i in h:
                parts=[]
                for words,role in rows[i]:
                    voice,rate,pitch=module.cast['voices'][role]
                    parts.append((words,(voice,(('rate',rate),('pitch',pitch)))))
                chunks.append(parts)
            yield {'id':'guozi-s2/'+k,'p':ROOT/f'books/guozi-s2/audio/{k}.mp3',
                   'n':n,'key':k,'jobs':all_jobs,'hits':h,'rows':chunks}

def repair(old,s2):
    groups=list(track_groups(old,s2))
    # Preflight entire plan before issuing any requests.
    before_manifest=json.loads((ROOT/'offline-library.json').read_text())
    cue_files={b:ROOT/f'books/{b}/cues.js' for b in {r['book'] for r in old}}
    cue_maps={b:load_js(p) for b,p in cue_files.items()}
    manifest_paths={b:ROOT/('audio-catalog.js' if b=='mist' else f'books/{b}/audio/manifest.js') for b in cue_files}
    manifests={b:load_js(p) for b,p in manifest_paths.items()}
    s2manifest=ROOT/'books/guozi-s2/audio/manifest.js'
    s2map=load_js(s2manifest)
    module=load_module('guozi_s2_audio')
    for g in groups:
        rel=g['p'].relative_to(ROOT).as_posix()
        assert before_manifest['files'][rel][1]==digest(g['p'].read_bytes()),('stale MP3',rel)
        if 'r' in g:
            r=g['r'];b,n=r['book'],r['page']
            key=f'mist/{n}' if b=='mist' else str(n)
            assert manifests[b][key]==digest(r['xml']),(b,n,'original narration mismatch')
        else:
            assert s2map[str(g['n'])][g['key']]['sha']==digest(g['p'].read_bytes())
    # Batch by voice elements and number of rows, keeping a track's rows together.
    batches=[];batch=[];num=voice_count=0
    for g in groups:
        nr=len(g['rows']);nv=sum(map(len,g['rows']))
        assert nr and nv<=49
        if batch and (num+nr>13 or voice_count+nv>45):
            batches.append(batch);batch=[];num=voice_count=0
        batch.append(g);num+=nr;voice_count+=nv
    if batch:batches.append(batch)
    # Make the full request plan in advance and bound usage by the actual text/SSML.
    payloads=[payload([row for g in b for row in g['rows']]) for b in batches]
    characters=sum(len(''.join(ET.fromstring(x).itertext())) for x in payloads)
    print('Planned',len(groups),'tracks in',len(batches),'Azure F0 requests,',characters,'spoken characters',flush=True)
    assert characters*2<=60000,'Selective correction exceeds expected F0 budget'
    results=[]
    for i,(batch,xml) in enumerate(zip(batches,payloads),1):
        start=time.monotonic()
        raw=request(xml)
        pieces=iter(cut(raw,sum(len(g['rows']) for g in batch)))
        # Store sample boundaries and exact hashes for the update report.
        for g in batch:
            replacement=dict(zip(g['hits'],[next(pieces) for _ in g['hits']]))
            p=g['p'];original=decode(p)
            if 'r' in g:
                r=g['r'];b,n=r['book'],r['page']
                # ZERO marks are contiguous, so add the original-sized silence after each corrected phrase.
                if b=='zero':
                    replacement={j:x+bytes(480*12) for j,x in replacement.items()}
                spans=[(a*240,z*240) for _,a,z in r['cues']]
                new,positions=replace_spans(original,spans,replacement)
                values=[[c[0],round(a/240),round(z/240)] for c,(a,z) in zip(r['cues'],positions)]
                assert all(x[1]<x[2] and (i==0 or values[i-1][2]<=x[1]) for i,x in enumerate(values))
                if b=='zero':cue_maps[b][n-1]=[x[2] for x in values]
                elif b=='mist':cue_maps[b][str(n)]=values
                else:cue_maps[b][n-1]=values
                key=f'mist/{n}' if b=='mist' else str(n)
                manifests[b][key]=digest(corrected_original(r['xml']))
            else:
                record=s2map[str(g['n'])][g['key']]
                # Encode with the same PCM/MP3 settings as the original sequel.
                times=record['cues'];ends=times[1:]+[record['duration']]
                spans=[(round(a*24000),round(z*24000)) for a,z in zip(times,ends)]
                replacement={j:x+bytes(480*(25 if j==0 else 12)) for j,x in replacement.items()}
                new,positions=replace_spans(original,spans,replacement)
            # Ensure changes are real and new audio is valid; no write to untouched tracks.
            assert new!=original and len(new)>48000
            encode(p,new)
            got=decode(p)
            assert abs(len(got)-len(new))<3840
            if 'r' not in g:
                record.update(cues=[round(a/24000,3) for a,z in positions],duration=round(len(new)/48000,3),
                              size=p.stat().st_size,sha=digest(p.read_bytes()))
                assert all(a<b for a,b in zip(record['cues'],record['cues'][1:]+[record['duration']]))
            results.append({'path':p.relative_to(ROOT).as_posix(),'phrases':len(g['hits']),
                            'sha256':digest(p.read_bytes()),'seconds':round(len(new)/48000,3)})
        # Save metadata for completed MP3s on each batch. The release manifest
        # will only be rebuilt after all batches pass.
        for b,p in cue_files.items():p.write_text(cue_doc(p,cue_maps[b]))
        for b,p in manifest_paths.items():js_write(p,manifests[b])
        # Only mark a S2 source hash as corrected when all affected tracks for that page are finished.
        done={r['path'] for r in results}
        for n,jobs,targets in s2:
            if all(f'books/guozi-s2/audio/{k}.mp3' in done for k in targets):
                s2map[str(n)]['hash']=digest(corrected_original(module.ssml(jobs)))
        s2manifest.write_text('window.CLOUD_AUDIO = '+json.dumps(s2map,separators=(',',':'))+';\n')
        (ROOT/'pronunciation-results.json').write_text(json.dumps(results,indent=2)+'\n')
        print('Batch',i,'/',len(batches),'verified',len(results),'/',len(groups),'tracks',flush=True)
        time.sleep(max(0,3.6-(time.monotonic()-start)))
    assert len(results)==len(groups)
    print('All',len(results),'selected tracks encoded and timings updated.',flush=True)

if __name__=='__main__':main()
