"""Read public Pages files for this release only. Never write from this workflow."""
import hashlib, time, json, concurrent.futures
from urllib.request import Request,urlopen
from pathlib import Path as P
base="https://kenny80268-ctrl.github.io/story-library/"
watch=json.load(open('.proof/ids.json'))
manifest=json.load(open('offline-library.json'))
def check(path,tag):
 try:
  f=P(path).read_bytes()
  url=base+path+tag
  with urlopen(Request(url,headers={'Cache-Control':'no-cache'}),timeout=23) as res:
   v=res.read()
  if v!=f:return 'previous revision'
  return ''
 except Exception as e:return str(e)[:85]
stamp=manifest['version'][:16]
html='dino.html'
todo={f:('?shelf-file='+manifest['files'][f][1][:16] if f in manifest['files'] else '?v='+stamp) for f in watch if not f.startswith('tools/')}
assert len(todo)==36
before=time.monotonic()
for tries in range(45):
 reason=check(html,'?v='+stamp)
 if not reason:break
 if not tries%4:print('Waiting for the approved revision to reach GitHub Pages.',reason)
 time.sleep(12)
else:raise SystemExit('Pages version not observed')
for i in range(8):
 with concurrent.futures.ThreadPoolExecutor(5) as pool:
  tasks={k:pool.submit(check,k,v) for k,v in todo.items()}
  for k,future in tasks.items():
   if not future.result():del todo[k]
   else:print(k,future.result())
 print('Public site, exact confirmed file count',36-len(todo))
 if not todo:break
 time.sleep(10)
assert not todo,todo
print('Release verified on Pages. File bytes agree for all reader files including HTML, scripts, styles, audio, images and offline list.')
for i in range(6):
 htmlres=check(html,'')
 manifestres=check('offline-library.json','')
 if not (htmlres or manifestres):break
 time.sleep(8)
print('Canonical dino.html',htmlres or 'MATCH','canonical manifest',manifestres or 'MATCH')

