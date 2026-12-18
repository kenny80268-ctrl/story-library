"""Re-check existing sources and repair only changed pronunciation spans.
No Azure access in dry run. Previous rule source is pinned to the last release.
"""
import argparse,collections,json,os,re,subprocess,types
from pathlib import Path
import pronunciation_rules as new
import repair_pronunciation as r
ROOT=r.ROOT
OLD='696f6504319723fbbad465adb93d3abc529261b9'
parser=argparse.ArgumentParser()
parser.add_argument('--generate',action='store_true')
parser.add_argument('--previous-rules',type=Path)
args=parser.parse_args()
prior=types.ModuleType('previous_rules')
source=args.previous_rules.read_text() if args.previous_rules else subprocess.check_output(['git','show',OLD+':tools/pronunciation_rules.py'],cwd=ROOT).decode()
exec(compile(source,'previous_rules','exec'),prior.__dict__)
# Generate exact previous source with the previous annotate function, then
# regenerate from identical book text using the new rule. Compare the phoneme
# assignments for every spoken row (including role-specific SSML).
new_annotate=new.annotate
new.annotate=prior.annotate
before=list(r.legacy_plans())
old_module=r.load_module('guozi_s2_audio')
new.annotate=new_annotate
after=list(r.legacy_plans())
module=r.load_module('guozi_s2_audio')
assert len(before)==len(after)==456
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
(ROOT/'reaudit-plan.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
for b,d in report.items():print(b,len(d['tracks']),'tracks',d['phrases'],'phrases',flush=True)
print('Full audit:',len(before),'legacy recordings, 169 Season II recordings;',len(groups),'selected tracks;',sum(d['phrases'] for d in report.values()),'phrases.',flush=True)
if not args.generate:raise SystemExit
assert not args.previous_rules,'Generation requires pinned published Git source'
assert groups and len(groups)<65
# Validate every prior S2 source and current legacy manifest before calling Azure.
s2map=r.load_js(ROOT/'books/guozi-s2/audio/manifest.js')
for n,p in enumerate(old_module.book['pages'],1):
    assert s2map[str(n)]['hash']==r.digest(old_module.ssml(old_module.script(n,p))),('S2 old source mismatch',n)
# Reuse previously validated splice and cue implementation, with exact new
# serialized source hashes rather than an additional pass over phoneme tags.
r.track_groups=lambda *_:iter(groups)
r.corrected_original=lambda xml:new_xml.get(xml,xml)
r.repair(old,s2)
results=json.loads((ROOT/'pronunciation-results.json').read_text())
expected={str(g['p'].relative_to(ROOT)) for g in groups}
assert {x['path'] for x in results}==expected
for x in results:
    p=ROOT/x['path'];assert r.digest(p.read_bytes())==x['sha256']
    sec=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nokey=1:noprint_wrappers=1',str(p)]))
    assert abs(sec-x['seconds'])<0.2
# Only small HTML cache keys; no trigger of original full-book generators.
for filename in ('index.html','zero.html','dino.html','island.html','starcrew.html','guozi-s2.html'):
    p=ROOT/filename;s=p.read_text()
    s=re.sub(r'((?:books/[^"\s]+/(?:audio/manifest|cues)\.js|audio-catalog\.js))\?v=[^"\s]+',r'\1?v=pronunciation-2',s)
    p.write_text(s)
import build_offline
previous=json.loads((ROOT/'offline-library.json').read_text())
updated=build_offline.build()
assert set(previous['files'])==set(updated['files'])
assert {p for p in previous['files'] if p.endswith('.mp3') and previous['files'][p]!=updated['files'][p]}==expected
(ROOT/'offline-library.json').write_text(json.dumps(updated,separators=(',',':'))+'\n')
(ROOT/'reaudit-release.json').write_text(json.dumps({'before':previous['version'],'after':updated['version'],
    'results':results,'tracks':{b:len(d['tracks']) for b,d in report.items()},
    'phrases':{b:d['phrases'] for b,d in report.items()}},ensure_ascii=False,indent=2)+'\n')
print('Verified offline version',updated['version'],flush=True)
