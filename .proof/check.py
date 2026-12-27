"""Run only on the Dinosaur Island verification branch, using a temporary browser profile."""
from pathlib import Path as P
import json, hashlib, subprocess, re, threading, http.server, shutil, os, time, tempfile
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
BASE='dbeda2953dbf7fb5a97c6f3f351706413aa12bb3'
def old(path):return subprocess.check_output(['git','show',BASE+':'+path])
def check(ok,*more):
 if not ok:raise AssertionError(more)
expected=json.loads(P('.proof/ids.json').read_text())
for f,sha in expected.items():check(subprocess.check_output(['git','hash-object',f],text=True).strip()==sha,f)
check(len(expected)==38,'inventory')
prior=json.loads(old('offline-library.json'))
plan=json.loads(P('offline-library.json').read_text())
delta={f for f,item in plan['files'].items() if item!=prior['files'].get(f)}
check(len(delta)==35 and all(f=='dino.html' or f.startswith('books/dino/') for f in delta),delta)
check(not (prior['files'].keys()-plan['files'].keys()),'deletions')
check(delta==set(expected)-{'offline-library.json','tools/build_offline.py','tools/dino_audio.py'},'unexpected list')
print('Release verified, 38 Git blobs and 35 changed offline assets',sum(plan['files'][p][0] for p in delta))
tmp=tempfile.TemporaryDirectory(); path=P(tmp.name)
for f in (delta & prior['files'].keys())|{'offline-library.json'}:
 dest=path/f;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(old(f))
use_previous=True
downloads=[]
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if 'shelf-file=' in self.path and not use_previous:downloads.append(urlsplit(self.path).path[1:])
  super().do_GET()
 def translate_path(self,url):
  full=P(super().translate_path(url))
  if use_previous and full.is_relative_to(P.cwd()):
   historic=path/full.relative_to(P.cwd())
   if historic.is_file():return str(historic)
  return str(full)
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Server)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/'
errors=[]
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--autoplay-policy=no-user-gesture-required','--no-sandbox'])
 ctx=b.new_context(viewport={'width':1180,'height':820},locale='zh-TW',reduced_motion='no-preference')
 p=ctx.new_page();p.set_default_timeout(12000)
 def err(e):
  print('Page error',str(e)[:250]);errors.append(str(e)[:250])
 p.on('pageerror',err)
 def click(selector):p.evaluate("s=>document.querySelector(s).click()",selector)
 def state(name,timeout=25000):
  try:p.wait_for_function("s=>document.querySelector('#pack')?.dataset.state===s&&!document.querySelector('#packAction').disabled",arg=name,timeout=timeout)
  except Exception:
   print('Shelf',p.evaluate("[document.querySelector('#pack')?.dataset.state,document.querySelector('#packInfo')?.innerText]"));raise
 def page(n):
  p.evaluate("""async n=>{
    storyIndex.go(n);
    if(sheet.open)sheet.querySelector('[data-action=switchPet]')?.click();
    await Promise.resolve();
    if(storyIndex.current()!==n)throw Error('go '+n)
  }""",n)
  p.wait_for_function("()=>voice.paused&&kinetic.hidden&&!document.querySelector('.z-current')")
 def play():
  click('#audioPlay')
  p.wait_for_function("()=>!voice.paused&&voice.currentTime>.08&&voice.readyState>=2&&!kinetic.hidden")
 def stop():
  click('#stop')
  p.wait_for_function("()=>voice.paused&&kinetic.hidden&&!document.querySelector('.z-current')")
 def seek(t):
  p.evaluate('v=>voice.currentTime=v',t)
  p.wait_for_function('t=>!voice.seeking&&Math.abs(voice.currentTime-t)<.10&&!kinetic.hidden',arg=t)
 p.goto(url+'index.html',wait_until='domcontentloaded')
 state('available');click('#packAction');state('ready',170000)
 print('Old offline edition installed in fresh Chrome profile',prior['version'][:10],len(prior['files']))
 p.evaluate("""()=>{localStorage.setItem('story-dino-v1',JSON.stringify({page:58,font:21,night:true,auto:false,
 adventure:{seen:Array.from({length:64},(_,i)=>i+1),fed:[4,4,4],pet:1,trail:[16,57],solved:[]}}));localStorage.setItem('story-dino-mode','live')}""")
 save=p.evaluate("localStorage.getItem('story-dino-v1')")
 use_previous=False;click('#packAction');state('update');print('Updating:',p.locator('#packInfo').text_content())
 with p.expect_navigation(wait_until='domcontentloaded',timeout=90000):click('#packAction')
 state('ready')
 check(set(downloads)==delta, set(downloads)-delta,delta-set(downloads))
 check(save==p.evaluate("localStorage.getItem('story-dino-v1')"),'save reset on install')
 print('Incremental update, checked all 35 files. Existing save retained.')
 server.shutdown();server.server_close();ctx.set_offline(True)
 p.goto(url+'dino.html',wait_until='load')
 p.wait_for_function('()=>window.dinoPictures&&window.ReaderUI&&window.storyIndex')
 check(p.evaluate("storyIndex.current()===58&&picture.dataset.pet==='1'&&!document.querySelector('#proofBook')&&!window.proofGo"),'offline resume')
 check(p.evaluate("!!navigator.serviceWorker.controller"),'no offline worker')
 audio_range=p.evaluate("""async()=>{const a=await fetch(voice.src,{headers:{Range:'bytes=0-1'}});return [a.status,(await a.arrayBuffer()).byteLength]}""")
 check(audio_range==[206,2],'audio range',audio_range)
 print('Disconnected server. Offline, resumed scene 58 with blue companion. MP3 byte-range probe passed.')
 result=p.evaluate(r"""async()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=240;
   let rendered=0,cueCount=0,news=0;
   const pic=async el=>{
     const prop=el.style.getPropertyValue('--pic');
     const img=new Image();img.src=prop.slice(5,-2);await img.decode();if(!img.naturalWidth)throw Error(prop)
   };
   for(let n=1;n<=64;n++){
     storyIndex.go(n);if(sheet.open)sheet.querySelector('[data-action=switchPet]')?.click();
     await Promise.resolve();
     const data=DINO.pages[n-1],cuts=DINO_CUES[n-1];
     if(storyIndex.current()!==n||!kinetic.hidden||!voice.paused||document.querySelector('.z-current'))throw Error('idle '+n);
     const content=data.title+data.lines.map(l=>l[1]).join('')+(data.task?data.task.title+data.task.prompt:'');
     if(content.length!==cuts.reduce((a,k)=>a+k[0],0))throw Error('cues '+n);
     if(!voice.src.split('?')[0].endsWith('/'+String(n).padStart(3,'0')+'.mp3'))throw Error('voice '+n);
     await pic(picture);
     const opening=picture.querySelector('.dino-opening');
     if(opening)await pic(opening);
     if(picture.dataset.plate.startsWith('plates/'))news++;
     if(!getComputedStyle(picture,'::before').backgroundImage.includes('.webp'))throw Error('picture missing '+n);
     const draw=dinoScore(cv,n,cuts);for(const a of draw.actions){draw(a.start+a.duration*.45);rendered++}
     cueCount+=cuts.length;
   }
   return [cueCount,rendered,news]
 }""")
 check(result==[654,813,34],result)
 print('Offline Chrome: 64 main images, 7 opening states and 64 voice URLs. Cues, actions and revised pictures',result)
 for n,i in [(3,6),(10,3),(22,4),(35,2),(46,1),(52,5),(53,2),(57,2),(58,1),(61,6),(62,9),(63,4),(64,6)]:
  page(n)
  p.evaluate("i=>document.querySelector('.z-phrase[data-cue=\"'+i+'\"]').click()",i)
  p.wait_for_function("""i=>!voice.paused&&!kinetic.hidden&&document.querySelector('.z-current[data-cue="'+i+'"]')""",arg=i)
  click('#audioPlay');p.wait_for_function('()=>voice.paused')
  frame=p.evaluate("kinetic.toDataURL()");p.wait_for_timeout(145)
  check(frame==p.evaluate("kinetic.toDataURL()"),'movement during pause',n)
  click('[data-mode=eco]');check(p.evaluate("kinetic.hidden&&!!document.querySelector('.z-current')"),'eco',n)
  click('[data-mode=still]');check(p.evaluate("kinetic.hidden&&!document.querySelector('.z-current')"),'still',n)
  click('[data-mode=live]');stop()
 print('All 13 re-recordings played from changed phrase, pause, still / eco / live and stop passed.')
 for pet in [0,1,2]:
  page(4);click('[data-action=egg'+str(pet)+']')
  for n in [11,29,58]:
   page(n)
   check(p.evaluate('Number(picture.dataset.cell)')==pet+int(n==58),n,pet)
   click('#picture');check(p.evaluate("document.querySelector('#panel .tile').dataset.cell===picture.dataset.cell"),'zoom',n,pet)
   click('#close')
  play();click('#audioPlay')
  seek(17.48);check(p.evaluate("picture.querySelector('.dino-opening').style.opacity")=='1','early hatch',pet)
  seek(18.15);check(p.evaluate("picture.querySelector('.dino-opening').style.opacity")=='0','late hatch',pet)
  seek(17.30);check(p.evaluate("picture.querySelector('.dino-opening').style.opacity")=='1','rewind',pet);stop()
 page(28);play();click('#audioPlay')
 for t,v in [(23.28,'1'),(23.83,'0')]:
  seek(t);check(p.evaluate("picture.querySelector('.dino-opening').style.opacity")==v,'chair',t)
 page(38)
 for i in [0,1,2,0,2,1]:
  check(p.evaluate("!document.querySelector('#task .solved')"),'early solution')
  click('[data-action=pick'+str(i)+']')
 check(p.evaluate("picture.dataset.sunbeams==='2,2,2'&&!!document.querySelector('#task .solved')"),'puzzle 38')
 p.reload(wait_until='load')
 check(p.evaluate("storyIndex.current()===38&&picture.dataset.sunbeams==='2,2,2'"),'persisted puzzle')
 page(45);p.evaluate("()=>{auto.checked=true;auto.onchange()}");play()
 p.evaluate("voice.currentTime=voice.duration-.28");p.wait_for_function("()=>storyIndex.current()===46&&!voice.paused&&voice.currentTime>.15&&!kinetic.hidden")
 stop()
 print('Three variants, enlarged pictures, hatching, rewind, chair, 38 puzzle/resume and 45 to 46 autoplay passed.')
 for w,h in [(390,844),(768,1024),(1024,768),(1366,1024)]:
  p.set_viewport_size({'width':w,'height':h});page(58);p.wait_for_timeout(160)
  res=p.evaluate("[document.documentElement.scrollWidth,picture.getBoundingClientRect().width]")
  check(res[0]<=w+1 and res[1]>135,'layout',w,h,res)
 print('Layout widths 390, 768, 1024, 1366 OK. Errors',errors)
 check(not errors,'page exceptions',errors);b.close()

