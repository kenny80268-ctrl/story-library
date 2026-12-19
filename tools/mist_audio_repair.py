"""Foggy Town only: preserve existing voice roles/audio and repair verified phrases.
Six missing front/appendix page tracks plus separately voiced original quiz page.
Uses the existing Azure F0 resource; no paid fallback or automatic retries.
"""
import argparse, collections, hashlib, json, re, subprocess, time
from pathlib import Path
from xml.sax.saxutils import escape
from xml.etree import ElementTree as ET
import pronunciation_rules as old
import repair_pronunciation as r
import mist_cues
ROOT=r.ROOT
OUT=ROOT/'books/mist/audio'
MISSING=(1,2,3,52,53,54)
# Each pattern was reviewed in all 54 pages. See reading-pronunciation-preferences.json; user-selected 當成 is ㄉㄤ.
# MOE concise dictionary 30961 (轉動), 8127 (當成), 8128 (當作),
# 6711 (答應), 6283 (縫 as gap), 27108 (校 as school), 7704 (倒數計時).
OVERRIDES={
 '轉動': ((0,'ㄓㄨㄢˇ'),), '先轉太陽': ((1,'ㄓㄨㄢˇ'),),
 '雲縫': ((1,'ㄈㄥˋ'),), '當成': ((0,'ㄉㄤ'),), '當作': ((0,'ㄉㄤˋ'),),
 '校鈴': ((0,'ㄒㄧㄠˋ'),), '答應': ((0,'ㄉㄚ'),(1,'ㄧㄥˋ')),
 '不願': ((0,'ㄅㄨˊ'),), '倒數': ((0,'ㄉㄠˋ'),(1,'ㄕㄨˇ')),
}
def target_marks(text):
    return {m.start()+i:ph for word,vals in OVERRIDES.items()
            for m in re.finditer(re.escape(word),text) for i,ph in vals}
def marks(text):
    return old.marks(text)|target_marks(text)
def annotate(text):
    tags=marks(text)
    return ''.join(f'<phoneme alphabet="sapi" ph="{tags[i]}">{escape(c)}</phoneme>' if i in tags else escape(c) for i,c in enumerate(text))
def encode(p,pcm):
    tmp=p.with_suffix('.tmp')
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','pipe:0','-codec:a','libmp3lame','-b:a','48k','-f','mp3',str(tmp)],input=pcm,check=True)
    got=r.decode(tmp)
    assert abs(len(got)-len(pcm))<3840 and len(got)>48000
    tmp.replace(p)

olddata=r.partial('generate_audio','tracks = {}',remove=('if not key:\n    sys.exit("AZURE_SPEECH_KEY is missing.")\n',))
# The closure above has its own old annotate reference. Rebuild SSML with this
# exact same function after swapping only that reference, not the shared rules.
newdata=r.partial('generate_audio','tracks = {}',remove=('if not key:\n    sys.exit("AZURE_SPEECH_KEY is missing.")\n',))
newdata['annotate']=annotate
book=olddata['books']['mist']
tracks_path=ROOT/'audio-catalog.js'
tracks=r.load_js(tracks_path)
cues_path=ROOT/'books/mist/cues.js'
cue=r.load_js(cues_path)
manifest=json.loads((ROOT/'offline-library.json').read_text())
old_tracks=dict(tracks)
old_cue=json.loads(json.dumps(cue))
plan=[]
for b,n,xml,h in olddata['plan']:
    if b!='mist' or n in (13,46): continue # user listened: these original narrations are correct
    rows=mist_cues.phrases(n); timings=cue[str(n)]
    assert [r.utf16(s) for s in rows]==[x[0] for x in timings],n
    hits=[j for j,row in enumerate(rows) if target_marks(row)]
    if not hits:continue
    parts=r.row_parts(rows,xml,(b,n))
    assert all(any(target_marks(s) for s,_ in parts[j]) for j in hits)
    assert tracks[f'mist/{n}']==h,(n,'source hash mismatch',tracks[f'mist/{n}'],h)
    data=book['pages'][n-1]
    newxml=newdata['make_ssml'](b,n,data['paragraphs'],olddata['roles_by_book'][b].get(str(n),[]))
    plan.append((n,rows,timings,parts,hits,newxml))
# Only these changed story pages are possible after examining all occurrences.
assert {8,9,18,24,25,26,32,34,42,43,48,50} <= {x[0] for x in plan}
# Front/appendix text is the visible reader content, not PDF layout artifacts.
def lines(n):return '\n'.join(book['pages'][n-1]['paragraphs']).split('\n')
def appendix(n):
    a=lines(n); result=[a[3]+'。',a[4]]
    items=re.split(r'(?m)^([0-9]{2})\n','\n'.join(a[5:]))
    for number,body in zip(items[1::2],items[2::2]):
        result.append('第'+'一二三四五六'[int(number)-1]+'項。'+body.replace('\n',''))
    return result
a=lines(1)
extra={1:[a[1]+'。',a[0]+'。',a[2],a[3]+'。']}
a=lines(2);extra[2]=['目錄。',a[4]]+[t['title'].replace('｜','。')+'。' for t in book['toc'] if t['page']>=4]
a=lines(3);extra[3]=['認識冒險夥伴。','阿洛。'+''.join(a[6:10]),'墨墨。'+''.join(a[10:14]),''.join(a[15:])]
extra[52]=appendix(52);extra[54]=appendix(54)
q=json.loads(re.search(r'const QUIZZES=(\{[^\n]+\});',(ROOT/'app.js').read_text()).group(1))['mist/53']
extra[53]=[q['title']+'。',q['intro']]
for i,x in enumerate(q['questions']):
    extra[53].append('第'+'一二三四五六'[i]+'題。'+x['q'])
    extra[53].extend('選項'+'一二三'[j]+'。'+v for j,v in enumerate(x['options']))
extra['53-original']=appendix(53)
def extra_xml(key,rows):
    return newdata['make_ssml']('mist',key,rows,[]).encode()
extras={str(k):extra_xml(k,rows) for k,rows in extra.items()}
report={'story':{str(n):[{'cue':j,'text':rows[j],'marks':target_marks(rows[j])} for j in hits] for n,rows,c,parts,hits,xml in plan},
        'extras':{str(k):v for k,v in extra.items()}}
assert set(extras)=={'1','2','3','52','53','54','53-original'}
for n,rows,c,parts,hits,xml in plan:
    print(n,':',' / '.join(rows[j] for j in hits),flush=True)
print('Missing page narration:',list(extras),flush=True)
def run():
    # Validate shipped input hashes before any Azure call.
    for n,*_ in plan:
        p=OUT/f'{n:03}.mp3';rel=p.relative_to(ROOT).as_posix()
        assert manifest['files'][rel][1]==r.digest(p.read_bytes()),('stale original',n)
    # r.payload uses global annotate; override only in this repair process.
    r.annotate=annotate
    batches=[]; batch=[]; row_count=voice_count=0
    for item in plan:
        n,rows,c,parts,hits,xml=item
        nv=sum(len(parts[j]) for j in hits)
        if batch and (row_count+len(hits)>12 or voice_count+nv>44):
            batches.append(batch);batch=[];row_count=voice_count=0
        batch.append(item);row_count+=len(hits);voice_count+=nv
    if batch:batches.append(batch)
    payloads=[r.payload([parts[j] for n,rows,c,parts,hits,xml in batch for j in hits]) for batch in batches]
    chars=sum(len(''.join(ET.fromstring(x).itertext())) for x in payloads+list(extras.values()))
    assert chars<10000,chars
    print('F0 scope:',chars,'spoken characters; requests:',len(batches)+len(extras),flush=True)
    results=[]
    for batch,xml in zip(batches,payloads):
        raw=r.request(xml)
        pieces=iter(r.cut(raw,sum(len(g[4]) for g in batch)))
        for n,rows,c,parts,hits,newxml in batch:
            p=OUT/f'{n:03}.mp3'; pcm=r.decode(p)
            replacement={j:next(pieces) for j in hits}
            patched,positions=r.replace_spans(pcm,[(a*240,z*240) for _,a,z in c],replacement)
            assert patched!=pcm
            updated=[[x[0],round(a/240),round(z/240)] for x,(a,z) in zip(c,positions)]
            assert all(a<z and (i==0 or updated[i-1][2]<=a) for i,(_,a,z) in enumerate(updated))
            encode(p,patched)
            cue[str(n)]=updated
            tracks[f'mist/{n}']=r.digest(newxml.encode())
            results.append({'page':n,'phrases':len(hits),'sha256':r.digest(p.read_bytes()),'seconds':round(len(patched)/48000,3)})
        print('Repaired',len(results),'/',len(plan),'tracks',flush=True)
        time.sleep(4)
    for k,xml in extras.items():
        raw=r.request(xml)
        name='053-original' if k=='53-original' else f'{int(k):03}'
        p=OUT/(name+'.mp3')
        encode(p,raw)
        tracks[f'mist/{k}']=r.digest(xml)
        results.append({'page':k,'sha256':r.digest(p.read_bytes()),'seconds':round(len(raw)/48000,3)})
        print('Recorded',k,flush=True);time.sleep(4)
    assert len(results)==len(plan)+len(extras)
    modified={f'mist/{x[0]}' for x in plan}|{f'mist/{k}' for k in extras}
    assert {k for k in tracks if old_tracks.get(k)!=tracks[k]}<=modified
    assert {k for k in cue if old_cue[k]!=cue[k]}<={str(x[0]) for x in plan}
    r.js_write(tracks_path,tracks)
    cues_path.write_text(r.cue_doc(cues_path,cue))
    report['results']=results
    (ROOT/'mist-audio-repair-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print('All',len(results),'audio tracks encoded and verified',flush=True)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--generate',action='store_true')
    if parser.parse_args().generate:run()
