from pathlib import Path
from xml.etree.ElementTree import fromstring
import time,json,sys
sys.path.insert(0,'tools')
import dino_audio as a
approved=[3,10,22,35,46,52,53,57,58,61,62,63,64]
tasks=[(n,b,h) for n,b,h in a.plan() if a.saved.get(n)!=h]
assert [int(n) for n,b,h in tasks]==approved
size=sum(len(''.join(fromstring(b).itertext())) for n,b,h in tasks)
assert size==1410
print('Checked 13 selected pages, character count',size,flush=True)
if '--plan' in sys.argv: sys.exit(0)
for n,b,h in tasks:
 start=time.monotonic()
 body=a.render(b)
 assert a.valid(body) and len(body)>50000
 (a.out/f'{int(n):03d}.mp3').write_bytes(body)
 a.saved[n]=h
 tmp=a.manifest.with_suffix('.tmp')
 tmp.write_text(a.prefix+json.dumps(a.saved,indent=2)+';\n')
 tmp.replace(a.manifest)
 print('Verified track',n,len(body),flush=True)
 time.sleep(max(0,4.4-(time.monotonic()-start)))
