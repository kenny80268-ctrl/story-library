"""Record approved changes only. Preserve the other recordings and their cue lists."""
from pathlib import Path
from xml.etree import ElementTree as ET
import json,sys,time
sys.path.insert(0,'tools')
import guozi_s2_audio as a
allowed=[3,12,13,23,26,30,34,70]
records=json.loads(a.M.read_text().split('=',1)[1].strip().rstrip(';'))
plan={n:a.script(n,p) for n,p in enumerate(a.book['pages'],1)}
new={n:a.digest(a.ssml(j)) for n,j in plan.items()}
changed=[n for n in plan if records[str(n)]['hash']!=new[n]]
assert changed==allowed and len(plan)==len(records)==80,changed
jobs={n:{f'{n:03}':plan[n][f'{n:03}']} for n in changed}
total=sum(len(''.join(ET.fromstring(a.ssml(j)).itertext())) for j in jobs.values())
print('Approved pages',changed,'spoken characters including punctuation',total,flush=True)
assert 0<total<1600
if '--plan' in sys.argv:
 for n,j in jobs.items():print(n,len(j[f'{n:03}']),new[n][:12])
 sys.exit(0)
for n,work in jobs.items():
 t=time.monotonic()
 k=str(n)
 track=f'{n:03}'
 payload=a.ssml(work)
 audio=a.request(payload)
 rec=a.process(work,audio)
 assert list(rec)==[track]
 tmp={**records[k],**rec,'hash':new[n]}
 assert a.valid(tmp,plan[n],new[n])
 records[k]=tmp
 a.M.with_suffix('.tmp').write_text('window.CLOUD_AUDIO = '+json.dumps(records,separators=(',',':'))+';\n')
 a.M.with_suffix('.tmp').replace(a.M)
 print('Verified page',n,'duration',rec[track]['duration'],'cues',len(rec[track]['cues']),flush=True)
 time.sleep(max(0,4-(time.monotonic()-t)))
