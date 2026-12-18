"""Finalize only after repair has recorded and verified every selected track."""
from pathlib import Path
import json,re,hashlib
ROOT=Path(__file__).resolve().parents[1]
plan=json.loads((ROOT/'pronunciation-plan.json').read_text())
results=json.loads((ROOT/'pronunciation-results.json').read_text())
expected={f'books/{b}/audio/{p}' for b,d in plan.items() for p in d['tracks']}
assert {r['path'] for r in results}==expected
old=json.loads((ROOT/'offline-library.json').read_text())
for r in results:
    assert hashlib.sha256((ROOT/r['path']).read_bytes()).hexdigest()==r['sha256']
# Persist the pronunciation rule in the source used by existing narration generators.
for name,needle,repl in [
 ('generate_audio','escape(text)','annotate(text)'),
 ('generate_guozi_s1_audio','escape(text)','annotate(text)'),
 ('dino_audio','escape(text)','annotate(text)'),
 ('island_audio','escape(text)','annotate(text)'),
 ('starcrew_audio','escape(text)','annotate(text)'),
 ('zero_audio','escape(text.replace','annotate(text.replace'),
 ('guozi_s2_audio','escape(words)','annotate(words)')]:
    p=ROOT/'tools'/f'{name}.py';s=p.read_text()
    assert needle in s,name
    s=s.replace(needle,repl)
    s=s.replace('from xml.sax.saxutils import escape','from xml.sax.saxutils import escape\nfrom pronunciation_rules import annotate')
    p.write_text(s)
# Bump cache stamps for the small reader HTML files only. Do not touch Season I HTML
# (doing so would trigger the original full-book audio workflow).
for page in ('zero.html','dino.html','island.html','starcrew.html','guozi-s2.html'):
    p=ROOT/page;s=p.read_text()
    s=re.sub(r'((?:books/[^"\s]+/(?:audio/manifest|cues)\.js|books/guozi-s2/sky\.js))\?v=[^"\s]+',r'\1?v=pronunciation-1',s)
    p.write_text(s)
import build_offline
new=build_offline.build()
assert set(old['files'])==set(new['files'])
assert {p for p in old['files'] if p.endswith('.mp3') and old['files'][p]!=new['files'][p]}==expected
(ROOT/'offline-library.json').write_text(json.dumps(new,separators=(',',':'))+'\n')
print('Offline version',old['version'],'->',new['version'],flush=True)
print('Verified all',len(new['files']),'offline assets including',len(expected),'repaired MP3 files',flush=True)
(ROOT/'pronunciation-release.json').write_text(json.dumps({'before':old['version'],'after':new['version'],
'tracks':{b:len(d['tracks']) for b,d in plan.items()},'phrases':{b:d['phrases'] for b,d in plan.items()},
'changed_paths':sorted(p for p in old['files'] if old['files'][p]!=new['files'][p])},indent=2)+'\n')
