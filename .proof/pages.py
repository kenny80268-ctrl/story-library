"""Verify the published island book using public, read-only requests and a temporary Chrome profile."""
from pathlib import Path as P
import concurrent.futures as futures, hashlib, json, shutil, subprocess, time
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
base='https://kenny80268-ctrl.github.io/story-library/'
manifest=json.loads(P('offline-library.json').read_text())
files=manifest['files']
expected=json.loads(P('.proof/ids.json').read_text())
for path,sha in expected.items():
 assert subprocess.check_output(['git','hash-object',path],text=True).strip()==sha,path
todo={f for f in expected if not f.startswith('tools/')}
assert len(todo)==25 and all(f in ('island.html','offline-library.json') or f.startswith('books/island/') for f in todo)
def match(path,query=''):
 try:
  with urlopen(Request(base+path+query,headers={'Cache-Control':'no-cache'}),timeout=20) as res:
   return res.status==200 and res.read()==P(path).read_bytes()
 except OSError as err:
  print(path,err);return False
def check_group(requests):
 pending=dict(requests)
 for i in range(30):
  with futures.ThreadPoolExecutor(5) as pool:
   entries={k:pool.submit(match,k,v) for k,v in pending.items()}
   for key,future in entries.items():
    if future.result():del pending[key]
  if not pending:return
  if i%4==0:print('Still propagating',len(pending),sorted(pending)[:8])
  time.sleep(12)
 raise RuntimeError('Not current on Pages '+str(pending))
check_group({'island.html':'','offline-library.json':''})
print('Canonical island.html and offline-library.json match',manifest['version'])
check_group({k:'?shelf-file='+files[k][1][:16] for k in todo if k!='offline-library.json'})
print('Exact Pages contents verified for all 25 updated public files including eight MP3s and seven WebP sheets.')
errors=[]
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--autoplay-policy=no-user-gesture-required'])
 ctx=b.new_context(viewport={'width':1024,'height':768},locale='zh-TW',reduced_motion='no-preference',service_workers='block')
 p=ctx.new_page();p.set_default_timeout(16000);p.on('pageerror',lambda exc:errors.append(str(exc)[:120]))
 p.goto(base+'island.html',wait_until='load',timeout=45000)
 p.wait_for_function('()=>window.storyIndex&&window.ReaderUI&&window.ISLE_CUES')
 assert p.evaluate("ISLE_CUES.length===82 && ISLAND.pages.length===80 && !window.proofGo && !document.getElementById('proofBook')")
 assert p.evaluate("ISLAND.pages[41].lines[1][1]")== '「句、一、後。最、這、完、聽、請。」'
 def gotopage(n):
  p.evaluate('n=>storyIndex.go(n)',n)
  p.wait_for_function('()=>pageImage.complete&&pageImage.naturalWidth>0&&kinetic.hidden&&aiAudio.paused')
 def start():
  p.evaluate("document.querySelector('#audioPlay').click()")
  p.wait_for_function('()=>aiAudio.currentTime>.32&&!aiAudio.paused&&!kinetic.hidden&&!!document.querySelector(".z-current")')
  p.evaluate("document.querySelector('#audioPlay').click()")
  p.wait_for_function('()=>aiAudio.paused')
 def seek(t):
  p.evaluate('t=>aiAudio.currentTime=t',t)
  p.wait_for_function('t=>!aiAudio.seeking&&Math.abs(aiAudio.currentTime-t)<.12&&!kinetic.hidden',arg=t)
 for n in [19,31,42,46,68,75,79]:
  gotopage(n);start()
  assert p.evaluate("n=>aiAudio.src.includes('/'+String(n).padStart(3,'0')+'.mp3?v=')",n),n
  if n==42:
   for i in range(4,12):
    seek(p.evaluate('i=>ISLE_CUES[41][i][1]/100+.08',i))
    assert p.evaluate('i=>document.querySelector(".z-current").dataset.cue===String(i)',i)
  if n==75:
   assert p.evaluate("getComputedStyle(illustrationDetails).display==='none'")
   p.evaluate("document.querySelector('[data-mode=eco]').click()")
   assert p.evaluate("kinetic.hidden && getComputedStyle(illustrationDetails).display!=='none'")
   p.evaluate("document.querySelector('[data-mode=live]').click()")
  p.evaluate("document.querySelector('#stop').click()")
  assert p.evaluate("kinetic.hidden&&!document.querySelector('.z-current')")
 print('Public Chrome playback passed on 19, 31, 42, 46, 68, 75 and 79. Eight chime cues and bird layer switch passed.')
 for route in range(3):
  p.evaluate('()=>delete storyIndex.record().adventure.solved[74]')
  gotopage(74)
  p.evaluate('r=>document.querySelector("#challenge [data-pick=\\""+r+"\\"]").click()',route)
  gotopage(80);start()
  p.wait_for_function('()=>birthday.complete&&birthday.naturalWidth&&cake.complete&&cake.naturalWidth')
  assert p.evaluate('r=>aiAudio.src.includes("/08"+r+".mp3?v=")&&+pageImage.style.getPropertyValue("--col")+2*(+pageImage.style.getPropertyValue("--row"))===r',route)
  for t,stage in [(6,1),(23,2),(32,0),(10,1)]:
   seek(t)
   assert p.evaluate("[birthday,cake].reduce((v,e,i)=>v+(getComputedStyle(e).display==='none'?0:i+1),0)")==stage,(route,t)
  p.evaluate("document.querySelector('#stop').click()")
  print('Correct track, images, birthday cut and rewind on Pages',route,p.locator('#pageTitle').text_content())
 assert not errors,errors
 print('Public Chrome checks passed without exceptions.')
 b.close()

