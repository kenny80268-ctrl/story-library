from pathlib import Path as P
import hashlib,subprocess,json,shutil,sys,re
from playwright.sync_api import sync_playwright
verify=json.loads(P('.proof/release.json').read_text())
assert len(verify)==38
for f,h in verify.items():
 assert subprocess.check_output(['git','hash-object',f],text=True).strip()==h,f
assert hashlib.sha256(P('Mist_Review_08.html').read_bytes()).hexdigest()==P('.proof/preview.sha').read_text().strip()
parts=json.loads(P('.proof/mist-parts.json').read_text())
pges=json.loads(P('catalog.js').read_text().split('=',1)[1].strip().rstrip(';'))[0]['pages']
for page,roles in parts.items():
 assert ''.join(pges[int(page)-1]['paragraphs']).count('「')==len(roles)
print('38 proof assets and 2 dialogue maps checked')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--autoplay-policy=no-user-gesture-required'])
 ctx=b.new_context(viewport={'width':1194,'height':834},locale='zh-TW',reduced_motion='no-preference',offline=True)
 p=ctx.new_page();p.set_default_timeout(9000)
 errors=[];p.on('pageerror',lambda e:(errors.append(e.message[:200]),print('Page error',e.message[:200])))
 p.on('request',lambda r:errors.append('Remote request') if r.url.startswith(('http:','https:')) else None)
 p.goto(P('Mist_Review_08.html').resolve().as_uri(),timeout=60000)
 p.wait_for_selector('#proof[open]')
 assert not errors and p.locator('#pfSelect option').count()==22
 assert p.evaluate('document.querySelector("#pfSelect").value')=='49'
 def click(s):p.eval_on_selector(s,'x=>x.click()')
 def choose(k):p.select_option('#pfSelect',str(k))
 for w in [360,820,1194]:
  p.set_viewport_size(dict(width=w,height=830))
  for k in ['49','Q','40','B4','21']:
   choose(k)
   assert p.evaluate('()=>{const d=document.querySelector("#proof");return d.scrollWidth<=d.clientWidth+2}'),(w,k)
 print('22 comparison stops, narrow phone and tablet OK')
 choose(49)
 for sel in ['#pfOld','#pfNew']:
  click(sel);p.wait_for_function('s=>document.querySelector(s).getAttribute("aria-pressed")==="true"',arg=sel);p.wait_for_timeout(210)
  assert not p.inner_text('#listenMsg');click(sel)
 click('#pfPlay')
 p.wait_for_function('()=>aiAudio.currentTime>10&&!aiAudio.paused&&!kinetic.hidden&&!!document.querySelector(".z-current")')
 assert p.evaluate('storyIndex.current()')==49
 click('#stop')
 print('Audio comparison and jump to revised dialogue passed')
 numbers=p.evaluate("""async()=>{
   const cv=document.createElement('canvas');cv.width=480;cv.height=239;
   let frames=0,lines=0;
   for(let n=1;n<=54;n++){
     storyIndex.go(n);await Promise.resolve();await pageImage.decode();
     if(storyIndex.current()!==n||!kinetic.hidden||!aiAudio.paused||document.querySelector('.z-current'))throw Error('idle '+n);
     if(!pageImage.naturalWidth)throw Error('art '+n);
     if(n>=4&&n<=51){
       const cuts=MIST_CUES[n],draw=mistScore(cv,n,cuts),sheet=BOOKS[0].pages[n-1];
       if(n%8!==4&&sheet.paragraphs.join('').length!==cuts.reduce((a,k)=>a+k[0],0))throw Error('Page alignment '+n);
       if(new Set(draw.actions.map(a=>a.i)).size!==cuts.length)throw Error('Cue count '+n);
       for(const a of draw.actions){draw(a.start+a.duration*.48);frames++}
       lines+=cuts.length
     }
   }
   return [lines,frames]
 }""")
 assert numbers==[1032,1143],numbers
 print('Offline proof loaded all 54 pages. Cues and effects',numbers)
 for n,i in [(5,7),(19,2),(21,12),(22,19),(27,21),(33,9),(37,4),(39,11),(40,16),(41,7),(42,6),(43,21),(45,15),(49,21),(51,19)]:
  p.evaluate('n=>storyIndex.go(n)',n)
  p.wait_for_function('()=>aiAudio.readyState>=1&&pageImage.complete')
  if n==40:assert p.locator('#paragraphs .speaker').all_text_contents()==['程先生','小晴','程先生']
  if n==49:assert p.locator('#paragraphs .speaker').all_text_contents()==['外婆','小晴']
  click('.z-phrase[data-cue="'+str(i)+'"]')
  p.wait_for_function("""i=>!aiAudio.paused&&!kinetic.hidden&&!!document.querySelector('.z-current[data-cue="'+i+'"]')""",arg=i)
  click('#audioPlay');p.wait_for_function('()=>aiAudio.paused');p.wait_for_timeout(80)
  photo=p.evaluate('kinetic.toDataURL()');p.wait_for_timeout(150)
  assert photo==p.evaluate('kinetic.toDataURL()'),('paused',n)
  click('[data-mode=eco]');assert p.evaluate("kinetic.hidden&&!!document.querySelector('.z-current')"),n
  click('[data-mode=still]');assert p.evaluate("kinetic.hidden&&!document.querySelector('.z-current')"),n
  click('[data-mode=live]');click('#stop')
 print('Phrase replay, speaker tags, live, pause, eco, still and stop passed on 15 pages')
 click('#back');choose('Q');click('#pfPlay')
 assert '十三張站名卡' in p.inner_text('#mistDesk .mc-question')
 click('#mistDesk [data-mc=close]')
 for key in ['B1','B4']:
  click('#back');choose(key);click('#pfPlay')
  p.wait_for_function('()=>document.querySelector("#mistBonusAudio")?.currentTime>0.08 && document.querySelector(".mc-picture img")?.naturalWidth===768')
  if key=='B1':assert '本貓那天' in p.inner_text('#mistDesk')
  else:assert p.locator('.mc-keepsake').is_visible()
  click('#mistDesk [data-mc=close]')
 assert not errors,errors
 assert p.evaluate("localStorage.getItem('story-library-v1')===null")
 print('No network, no user progress changes. Investigation and both bonus shortcuts OK')
 b.close()
