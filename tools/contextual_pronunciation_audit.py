"""Re-check existing sources and repair only changed pronunciation spans.
No Azure access in dry run. Previous rule source is pinned to the last release.
"""
import argparse,collections,json,os,re,subprocess,types
from pathlib import Path
import pronunciation_rules as prior
import contextual_pronunciation as new
import repair_pronunciation as r
ROOT=r.ROOT
parser=argparse.ArgumentParser()
parser.add_argument('--generate',action='store_true')
args=parser.parse_args()
def legacy():
    # The first five entries of the generator are the other published legacy books.
    # Do not plan or modify any Mist tracks.
    for rec in r.legacy_plans():
        if rec[0]=='mist':break
        yield rec
before=list(legacy())
old_module=r.load_module('guozi_s2_audio')
prior.annotate=new.annotate
after=list(legacy())
module=r.load_module('guozi_s2_audio')
assert len(before)==len(after)
def signature(row,rule):
    return [rule.marks(s) for s,_ in row]
def changed(row):return signature(row,prior)!=signature(row,new)
groups=[];old=[];s2=[];new_xml={}
report={}
def record(b,k,j,row):
    d=report.setdefault(b,{'tracks':[],'phrases':0,'examples':[]})
    track=k+'.mp3'
    if track not in d['tracks']:d['tracks'].append(track)
    d['phrases']+=1
    d['examples'].append({'track':k,'cue':j,'text':''.join(s for s,_ in row),
        'parts':[{'text':s,'before':prior.marks(s),'after':new.marks(s)} for s,_ in row]})
for (b,n,xml,chunks,c),(b2,n2,x2,chunks2,c2) in zip(before,after):
    assert (b,n,chunks,c)==(b2,n2,chunks2,c2)
    parts=r.row_parts(chunks,x2,(b,n))
    hits=[j for j,row in enumerate(parts) if changed(row)]
    if not hits:
        assert xml==x2,(b,n,'correction not represented in cue segmentation')
        continue
    assert xml!=x2,(b,n,'source not marked')
    p=dict(book=b,page=n,xml=xml,parts=parts,chunks=chunks,cues=c,hits=hits)
    old.append(p);new_xml[xml]=x2
    for j in hits:record(b,f'{n:03}',j,parts[j])
    groups.append({'id':f'{b}/{n:03}','p':ROOT/f'books/{b}/audio/{n:03}.mp3','r':p,'hits':hits,'rows':[parts[j] for j in hits]})
for n,p in enumerate(module.book['pages'],1):
    jobs=module.script(n,p);oldjobs=old_module.script(n,p)
    assert jobs==oldjobs
    targets={}
    for k,rows in jobs.items():
        hits=[j for j,row in enumerate(rows) if changed(row)]
        if not hits:continue
        targets[k]=rows
        ps=[]
        for j in hits:
            row=rows[j];segments=[]
            for words,role in row:
                voice,rate,pitch=module.cast['voices'][role]
                segments.append((words,(voice,(('rate',rate),('pitch',pitch)))))
            ps.append(segments);record('guozi-s2',k,j,row)
        groups.append({'id':'guozi-s2/'+k,'p':ROOT/f'books/guozi-s2/audio/{k}.mp3','n':n,'key':k,'jobs':jobs,'hits':hits,'rows':ps})
    if targets:s2.append((n,jobs,targets))
    else:assert old_module.ssml(jobs)==module.ssml(jobs),(n,'missing S2 change')
(ROOT/'contextual-pronunciation-plan.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
for b,d in report.items():print(b,len(d['tracks']),'tracks',d['phrases'],'phrases',flush=True)
print('Full audit:',len(before),'legacy recordings, 169 Season II recordings;',len(groups),'selected tracks;',sum(d['phrases'] for d in report.values()),'phrases.',flush=True)

assert len(groups)<150 and sum(d["phrases"] for d in report.values())<200
# Validate every prior S2 source and current legacy manifest before calling Azure.
s2map=r.load_js(ROOT/'books/guozi-s2/audio/manifest.js')
for n,jobs,_ in s2:
    assert s2map[str(n)]['hash']==r.digest(old_module.ssml(jobs)),('S2 old source mismatch',n)
for rec in old:
    b,n=rec['book'],rec['page']
    manifest=r.load_js(ROOT/f'books/{b}/audio/manifest.js')
    assert manifest[str(n)]==r.digest(rec['xml']),('legacy source mismatch',b,n)
print('Selected existing source hashes verified.',flush=True)
if not args.generate or not groups:raise SystemExit
# Reuse previously validated splice and cue implementation, with exact new
# serialized source hashes rather than an additional pass over phoneme tags.
r.track_groups=lambda *_:iter(groups)
r.corrected_original=lambda xml:new_xml.get(xml,xml)
r.annotate=new.annotate
r.marks=new.marks
r.repair(old,s2)
results=json.loads((ROOT/'pronunciation-results.json').read_text())
expected={str(g['p'].relative_to(ROOT)) for g in groups}
assert {x['path'] for x in results}==expected
for x in results:
    p=ROOT/x['path'];assert r.digest(p.read_bytes())==x['sha256']
    sec=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nokey=1:noprint_wrappers=1',str(p)]))
    assert abs(sec-x['seconds'])<0.2
# Only small HTML cache keys; no trigger of original full-book generators.
for filename in tuple({'guozi-s1':'guozi_s1_full_color.html'}.get(b,b+'.html') for b in report):
    p=ROOT/filename;s=p.read_text()
    s=re.sub(r'((?:books/[^"\s]+/(?:audio/manifest|cues)\.js|audio-catalog\.js))(?:\?v=[^"\s]+)?',r'\1?v=contextual-pronunciation-20261219',s)
    if filename=="guozi_s1_full_color.html":
        s=re.sub(r'guozi-reader\.js(?:\?v=[^"\s]+)?','guozi-reader.js?v=cover-openers-20261219',s)
    p.write_text(s)
import build_offline
previous=json.loads((ROOT/'offline-library.json').read_text())
updated=build_offline.build()
assert set(previous['files'])==set(updated['files'])
assert {p for p in previous['files'] if p.endswith('.mp3') and previous['files'][p]!=updated['files'][p]}==expected
(ROOT/'offline-library.json').write_text(json.dumps(updated,separators=(',',':'))+'\n')
(ROOT/'contextual-pronunciation-release.json').write_text(json.dumps({'before':previous['version'],'after':updated['version'],
    'results':results,'tracks':{b:len(d['tracks']) for b,d in report.items()},
    'phrases':{b:d['phrases'] for b,d in report.items()}},ensure_ascii=False,indent=2)+'\n')
print('Verified offline version',updated['version'],flush=True)
