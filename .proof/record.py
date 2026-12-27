import time,sys,json,os
from pathlib import Path
from xml.etree.ElementTree import fromstring
sys.path.insert(0,"tools")
import zero_audio as a
allowed=[9,11,24,54,57,70,93,94,100]
tasks=[(n,b,h) for n,b,h in a.plan() if a.saved.get(n)!=h]
assert [int(n)for n,b,h in tasks]==allowed
total=sum(len(''.join(fromstring(b).itertext())) for n,b,h in tasks)
print('Approved recording plan',allowed,total,flush=True)
assert 0<total<1350
if '--plan' in sys.argv:
 for n,b,h in tasks:print(n,h,flush=True)
 sys.exit(0)
for n,b,h in tasks:
 started=time.monotonic()
 raw=a.render(b)
 assert a.valid(raw) and len(raw)>25000
 (a.out/f'{int(n):03}.mp3').write_bytes(raw)
 a.saved[n]=h
 tmp=a.manifest.with_suffix('.tmp')
 tmp.write_text(a.prefix+json.dumps(a.saved,indent=2)+';\n')
 tmp.replace(a.manifest)
 print('Verified',n,len(raw),flush=True)
 time.sleep(max(0,4-(time.monotonic()-started)))
