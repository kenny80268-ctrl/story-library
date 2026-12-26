from pathlib import Path
import sys, json, os
sys.path.insert(0,'tools')
source=Path('tools/generate_guozi_s1_audio.py')
pre,run=source.read_text().split('if "--validate" in sys.argv: sys.exit(0)')
ctx={'__file__':str(source.resolve())}
exec(compile(pre,str(source),'exec'),ctx)
chosen=[4,11,15,46,59,70]
changed=[n for n,s,h in ctx['plan'] if ctx['prior'].get(str(n))!=h]
assert changed==chosen, changed
print('Only these pages changed',changed,flush=True)
pl=[x for x in ctx['plan'] if x[0] in chosen]
from xml.etree import ElementTree as ET
cost=sum(len(''.join(ET.fromstring(s).itertext())) for n,s,h in pl)
print('Characters including punctuation',cost,flush=True)
assert cost<1100 and len(ctx['prior'])==89
if '--plan' in sys.argv:
    print([(n,h[:10]) for n,s,h in pl])
    sys.exit(0)
ctx['plan']=pl
assert all((ctx['out']/f'{n:03}.mp3').is_file() for n in range(1,81))
assert run.count('tracks={}')==1 and run.count('len(tracks)==80')==1
# Skip all other pages including the cover + eight opening tracks. Stop on a quota error.
run=run.replace('tracks={}',"tracks=prior.copy()").replace('len(tracks)==80','len(tracks)==89').replace('0,429,500','0,500')
exec(compile(run,str(source),'exec'),ctx)
