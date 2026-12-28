"""Run only on the Island 100 verification branch, using a temporary browser profile."""
from pathlib import Path as P
import json, hashlib, subprocess, re, threading, http.server, shutil, os, time, tempfile
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
BASE='4b8acbffdf13ee9b34e4384fd7fc9aaf8e949009'
def old(path):return subprocess.check_output(['git','show',BASE+':'+path])
def check(ok,*more):
 if not ok:raise AssertionError(more)
expected=json.loads(P('.proof/ids.json').read_text())
for f,sha in expected.items():check(subprocess.check_output(['git','hash-object',f],text=True).strip()==sha,f)
check(len(expected)==28,'inventory')
prior=json.loads(old('offline-library.json'))
plan=json.loads(P('offline-library.json').read_text())
delta={f for f,item in plan['files'].items() if item!=prior['files'].get(f)}
check(len(delta)==24 and all(f=='island.html' or f.startswith('books/island/') for f in delta),delta)
check(not (prior['files'].keys()-plan['files'].keys()),'deletions')
check(delta==set(expected)-{'offline-library.json','tools/build_offline.py','tools/island_audio.py','tools/island_cues.py'},'unexpected list')
print('Release verified, 28 Git blobs and 24 changed offline assets',sum(plan['files'][p][0] for p in delta))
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
  p.evaluate("n=>storyIndex.go(n)",n)
  p.wait_for_function("()=>aiAudio.paused&&kinetic.hidden&&!document.querySelector('.z-current')&&pageImage.complete&&pageImage.naturalWidth")
 def play():
  click('#audioPlay')
  p.wait_for_function("()=>!aiAudio.paused&&aiAudio.currentTime>.08&&aiAudio.readyState>=2&&!kinetic.hidden")
 def stop():
  click('#stop')
  p.wait_for_function("()=>aiAudio.paused&&kinetic.hidden&&!document.querySelector('.z-current')")
 def seek(t):
  p.evaluate('v=>aiAudio.currentTime=v',t)
  p.wait_for_function('t=>!aiAudio.seeking&&Math.abs(aiAudio.currentTime-t)<.14&&!kinetic.hidden',arg=t)
 p.goto(url+'index.html',wait_until='domcontentloaded')
 state('available');click('#packAction');state('ready',170000)
 print('Old offline edition installed in fresh Chrome profile',prior['version'][:10],len(prior['files']))
 p.evaluate("""()=>{localStorage.setItem('story-island-100-v1',JSON.stringify({page:46,font:21,day:true,textMode:false,
 adventure:{endings:[1],levels:[0,0,0],solved:{4:1,6:true}}}));localStorage.setItem('story-island-mode','live')}""")
 save=p.evaluate("localStorage.getItem('story-island-100-v1')")
 use_previous=False;click('#packAction');state('update');print('Updating:',p.locator('#packInfo').text_content())
 with p.expect_navigation(wait_until='domcontentloaded',timeout=90000):click('#packAction')
 state('ready')
 check(set(downloads)==delta,set(downloads)-delta,delta-set(downloads))
 check(save==p.evaluate("localStorage.getItem('story-island-100-v1')"),'save reset on install')
 print('Incremental update, checked all 24 files. Existing save retained.')
 server.shutdown();server.server_close();ctx.set_offline(True)
 p.goto(url+'island.html',wait_until='load')
 p.wait_for_function('()=>window.islandScore&&window.ReaderUI&&window.storyIndex')
 check(p.evaluate("storyIndex.current()===46&&storyIndex.record().adventure.solved[4]===1&&storyIndex.record().adventure.solved[6]===true&&storyIndex.record().adventure.endings[0]===1&&!window.proofGo"),'offline resume')
 check(p.evaluate("!!navigator.serviceWorker.controller"),'no offline worker')
 play()
 audio_range=p.evaluate("""async()=>{const a=await fetch(aiAudio.src,{headers:{Range:'bytes=0-1'}});return [a.status,(await a.arrayBuffer()).byteLength]}""")
 check(audio_range==[206,2],'audio range',audio_range)
 stop()
 print('Disconnected server. Offline, resumed page 46, previous choices and ending. MP3 byte-range probe passed.')
 result=p.evaluate(r"""async()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=240;
   let rendered=0,cueCount=0,news=0;
   const log=storyIndex.record().adventure;
   delete log.solved[4];
   for(let n=1;n<=82;n++){
     if(n>=80)log.solved[74]=n-80;
     const pn=Math.min(n,80);
     storyIndex.go(pn);await Promise.resolve();await pageImage.decode();
     const data=ISLAND.pages.concat(ISLAND.alternates)[n-1],cuts=ISLE_CUES[n-1];
     if(storyIndex.current()!==pn||!kinetic.hidden||!aiAudio.paused||document.querySelector('.z-current'))throw Error('idle '+n);
     const content=data.title+data.lines.map(l=>l[1]).join('')+(data.task?data.task.title+data.task.prompt:'');
     if(content.length!==cuts.reduce((a,k)=>a+k[0],0)||pageTitle.textContent!==data.title)throw Error('cues '+n);
     if(pageImage.src.includes('/plates/'))news++;
     if(illustrationDetails.hidden!==(n!==75))throw Error('count '+n);
     if(!pageImage.naturalWidth||pageImage.getBoundingClientRect().width<plate.clientWidth)throw Error('picture '+n);
     const draw=islandScore(cv,n,cuts);for(const a of draw.actions){draw(a.start+a.duration*.45);rendered++}
     cueCount+=cuts.length;
   }
   delete log.solved[74];
   return [cueCount,rendered,news]
 }""")
 check(result==[973,1008,23],result)
 print('Offline Chrome, all 80 pages and three ending variants. Cues, actions and revised pictures',result)
 for n,i in [(19,4),(31,9),(42,4),(46,6),(75,2),(79,10)]:
  page(n)
  p.evaluate("i=>document.querySelector('.z-phrase[data-cue=\"'+i+'\"]').click()",i)
  p.wait_for_function("""i=>!aiAudio.paused&&!kinetic.hidden&&document.querySelector('.z-current[data-cue="'+i+'"]')""",arg=i)
  check(p.evaluate("aiAudio.src.split('?')[0].endsWith('/0"+str(n)+".mp3')"),'voice',n)
  click('#audioPlay');p.wait_for_function('()=>aiAudio.paused')
  frame=p.evaluate("kinetic.toDataURL()");p.wait_for_timeout(145)
  check(frame==p.evaluate("kinetic.toDataURL()"),'movement during pause',n)
  if n==75:check(p.evaluate("getComputedStyle(illustrationDetails).display==='none'"),'double birds')
  click('[data-mode=eco]');check(p.evaluate("kinetic.hidden&&!!document.querySelector('.z-current')"),'eco',n)
  if n==75:check(p.evaluate("getComputedStyle(illustrationDetails).display!=='none'"),'no birds')
  click('[data-mode=still]');check(p.evaluate("kinetic.hidden&&!document.querySelector('.z-current')"),'still',n)
  click('[data-mode=live]');stop()
 print('Phrase playback, paused frame, still / eco / live and stop passed.')
 for n,seq in [(25,'00122'),(42,'120'),(67,'011222')]:
  page(n)
  for key in seq:click('#challenge [data-key="'+key+'"]')
  check(p.evaluate("!!document.querySelector('#challenge .solved')&&!!document.querySelector('#challenge .prompt .z-phrase')"),'puzzle',n)
 p.reload(wait_until='load')
 check(p.evaluate("storyIndex.current()===67&&!!document.querySelector('#challenge .solved')"),'puzzle resume')
 for r in range(3):
  p.evaluate('()=>delete storyIndex.record().adventure.solved[74]')
  page(74);check(p.locator('.wish-rule').count()==1,'hint')
  click('#challenge [data-pick="'+str(r)+'"]')
  page(80);play();click('#audioPlay')
  p.wait_for_function("()=>aiAudio.paused&&birthday.complete&&cake.complete")
  check(p.evaluate(f"""aiAudio.src.split('?')[0].endsWith('/08{r}.mp3')&&pageImage.style.getPropertyValue('--row')==='{r//2}'&&pageImage.style.getPropertyValue('--col')==='{r%2}'"""),'route',r)
  for t,stage in [(5,1),(23,2),(32,0),(10,1)]:
   seek(t)
   check(p.evaluate("[birthday,cake].reduce((s,el,i)=>s+(getComputedStyle(el).display!=='none'?i+1:0),0)")==stage,'timing',t,r)
  stop()
  check(p.evaluate("!plate.matches('.hearing,.dessert')"),'ending reset',r)
 print('All three routes, narration, intro and rewind, 25 / 42 / 67 puzzles, score hint and progress check passed.')
 page(79);click('#autoRead');play()
 p.evaluate("aiAudio.currentTime=aiAudio.duration-.3");p.wait_for_function("()=>storyIndex.current()===80&&!aiAudio.paused&&aiAudio.currentTime>.15&&!kinetic.hidden")
 stop()
 print('Page 79 to 80 continuous playback passed.')
 for w,h in [(390,844),(768,1024),(1024,768),(1366,1024)]:
  p.set_viewport_size({'width':w,'height':h});page(75);p.wait_for_timeout(160)
  res=p.evaluate("[document.documentElement.scrollWidth,plate.getBoundingClientRect().width]")
  check(res[0]<=w+1 and res[1]>135,'layout',w,h,res)
 print('Layout widths 390, 768, 1024, 1366 OK. Errors',errors)
 check(not errors,'page exceptions',errors);b.close()

