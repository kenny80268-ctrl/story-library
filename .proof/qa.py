from pathlib import Path as P
from playwright.sync_api import sync_playwright
import json,shutil,ast,re,subprocess
def read(f):return json.loads(P(f).read_text().split('=',1)[1].strip().rstrip(';'))
for f,sha in json.load(open('.proof/expected.json')).items():
 assert subprocess.check_output(['git','hash-object',f],text=True).strip()==sha,f
cues=read('books/zero/cues.js')
book=read('books/zero/story.js')
pages=book['pages']+book['alternates']
keys={9:2,11:5,24:4,54:6,57:0,70:0,93:6,94:0,100:5}
clues=ast.literal_eval('{'+P('books/zero/tickets.js').read_text().split('const clues={')[1].split('};')[0]+'}')
assert len(clues)==30
answers={str(n):(v[4] if isinstance(v[4],list) else [v[4]]) for n,v in clues.items()}
options=json.load(open('.proof/notes.json'))
sizes=[(390,844),(768,1024),(1024,768),(1366,1024)]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--autoplay-policy=no-user-gesture-required','--allow-file-access-from-files','--no-sandbox'])
 def load(name):
  ctx=b.new_context(viewport={'width':1180,'height':820},locale='zh-TW',reduced_motion='no-preference')
  ctx.set_offline(True)
  p=ctx.new_page()
  def fail(e):
   msg=str(e)[:300];print('Runtime error',msg);errors.append(msg)
  p.on('pageerror',fail)
  p.on('request',lambda req:fail(req.url[:130]) if req.url.startswith(('http://','https://')) else None)
  p.set_default_timeout(9500)
  p.goto(P(name).resolve().as_uri(),wait_until='load',timeout=60000)
  assert not errors,errors
  p.wait_for_function('()=>window.storyIndex&&window.ReaderUI&&window.zeroPlates')
  return p
 def click(selector):
  p.evaluate('s=>document.querySelector(s).click()',selector)
 def go(n):
  p.evaluate("async n=>{storyIndex.go(n);await pageImage.decode()}",n)
  p.wait_for_function('()=>pageImage.naturalWidth&&kinetic.hidden&&aiAudio.paused&&!document.querySelector(".z-current")')
 def stop():
  click('#stop')
  p.wait_for_function('()=>aiAudio.paused&&kinetic.hidden&&!document.querySelector(".z-current")')
 def waitplaying():
  p.wait_for_function('()=>!aiAudio.paused&&aiAudio.currentTime>.04&&aiAudio.readyState>=2')
 p=load('zero.html')
 click('[data-mode=live]')
 go(99)
 assert p.locator('[data-broadcast]').count()==2
 counts=p.evaluate(r'''async answers=>{
  let cues=0,questions=0,drawn=0;
  const cv=document.createElement('canvas');cv.width=385;cv.height=320;
  const all=[...ZERO.pages,...ZERO.alternates], finalTiles=new Set(), scores={};
  for(let n=1;n<=102;n++){
    if(n>=100){storyIndex.go(99);document.querySelector('[data-broadcast="'+(n-100)+'"]').click()}
    else storyIndex.go(n);
    await pageImage.decode();
    if(!kinetic.hidden||!aiAudio.paused||Number(pageImage.dataset.plateId)!==n||audioPlay.disabled)throw Error('idle '+n);
    const pic=zeroPlates.geometry(n,true);
    if(!pageImage.src.endsWith(pic.url))throw Error('URL '+n);
    if(n>=100)finalTiles.add(JSON.stringify(pic));
    const page=all[n-1],lines=page.lines.flatMap(([,l])=>l.match(/.+?(?:[，。！？：；…、]+[」』]*|$)/gu));
    const times=ZERO_CUES[n-1].map(cs=>cs/100);
    if(lines.length+1!==times.length||pageTitle.textContent!==page.title)throw Error('cue mismatch '+n);
    const score=zeroChoreography(n,lines,times),draw=createTheatre(cv,pageImage);scores[n]=score;
    if(n>=6&&score.events.length<2)throw Error('actions '+n);
    for(const t of times)draw(Math.min(99,n-1),t+.11,score);
    for(const item of score?.events||[]){draw(Math.min(99,n-1),item[0]+item[4]*.46,score);drawn++}
    cues+=lines.length;
    if(n in answers){
      questions++;
      for(const j of answers[n])document.querySelector('#challenge [data-answer="'+j+'"]').click();
      if(!document.querySelector('#challenge .solved'))throw Error('question '+n);
    }
  }
  if(finalTiles.size!==3||storyIndex.record().rail.ends.length!==3)throw Error('broadcast');
  const ev=(n,k)=>scores[n].events.find(row=>row[1]===k);
  if(ev(94,'strike')[0]!==15.12||Math.abs(ev(94,'strike')[0]+Number(ev(94,'strike')[5])-17.99)>.001||ev(94,'arc')[0]!==17.99)throw Error('third beat');
  if(ev(65,'letter')[0]!==10.53||ev(78,'flying')[0]!==18.35||ev(98,'sink')[0]!==9.08||ev(98,'standing')[0]!==10.78||ev(98,'ring')[0]!==17.74)throw Error('scene onset');
  if(ev(65,'glow')[0]!==12.43||scores[48].events.filter(e=>e[1]==='conduct').map(e=>e[0]).join(',')!=='6.82,9.7,12.51')throw Error('prop timing');
  return [cues,questions,drawn,finalTiles.size];
 }''',answers)
 print('PASS 100 pages and alternate pages. Phrases, solved clues, anchored effects and endings',counts)
 assert counts[:2]==[987,30] and not errors,errors
 marks=0
 for n in keys:
  if n==100:
   go(99);click('[data-broadcast="0"]')
  else:go(n)
  click('#audioPlay');waitplaying()
  assert p.evaluate('()=>aiAudio.src.split("?")[0]').endswith('/%03d.mp3'%n)
  lines=[s for _,line in pages[n-1]['lines'] for s in re.findall(r'.+?(?:[，。！？：；…、]+[」』]*|$)',line)]
  for i,cs in enumerate(cues[n-1][:-1]):
   t=cs/100
   p.evaluate('t=>aiAudio.currentTime=t+.09',t)
   p.wait_for_function('''([s,text])=>!aiAudio.seeking&&!aiAudio.paused&&aiAudio.currentTime>=s+.042&&
   [...document.querySelectorAll('#paragraphs .z-current')].map(el=>el.textContent).join('')===text''',arg=[t,lines[i]],timeout=4800)
   marks+=1
  stop();print('PASS revised narration and phrase highlights',n,len(lines))
 assert marks==101
 go(57);p.wait_for_timeout(400)
 assert p.evaluate('()=>kinetic.hidden&&aiAudio.paused&&!aiAudio.hasAttribute("src")')
 p.locator('#paragraphs .z-phrase').first.evaluate('el=>el.click()');waitplaying()
 p.wait_for_function('()=>!kinetic.hidden')
 click('#audioPlay');p.wait_for_function('()=>aiAudio.paused')
 p.wait_for_timeout(220)
 def held():return p.evaluate('()=>[kinetic.toDataURL(),aiAudio.currentTime]')
 a=held();p.wait_for_timeout(300);assert held()==a
 click('#audioPlay');waitplaying()
 p.select_option('#speed','1.5');p.wait_for_function('()=>aiAudio.playbackRate===1.5')
 click('[data-mode=eco]');p.wait_for_function('()=>kinetic.hidden&&!!document.querySelector(".z-current")&&!aiAudio.paused')
 click('[data-mode=still]');p.wait_for_function('()=>kinetic.hidden&&!document.querySelector(".z-current")&&!aiAudio.paused')
 click('[data-mode=live]');p.wait_for_function('()=>!kinetic.hidden&&!aiAudio.paused')
 click('#next');p.wait_for_function('()=>storyIndex.current()===58&&aiAudio.paused&&kinetic.hidden')
 print('PASS no autoplay, pause, phrase tap, resume, speed, eco, still, live, page turn')
 for n in [78,98]:
  go(n);click('#audioPlay');waitplaying()
  assert '/N.webp?' in p.evaluate('()=>pageImage.src')
  p.evaluate('()=>aiAudio.currentTime=aiAudio.duration-.2')
  p.wait_for_function('()=>aiAudio.ended&&kinetic.hidden&&pageImage.complete&&!pageImage.src.includes("/N.webp?")')
  click('#repeatPage');waitplaying();p.wait_for_function('()=>pageImage.src.includes("/N.webp?")&&!kinetic.hidden')
  stop()
 print('PASS animated stages and replay')
 for w,h in sizes:
  p.set_viewport_size(dict(width=w,height=h))
  p.wait_for_timeout(120)
  p.evaluate('''async()=>{
   for(const n of [2,3,11,43,54,57,...Array.from({length:20},(_,k)=>61+k),93,94,98,100]){
    storyIndex.go(n);await pageImage.decode();
    const a=plate.getBoundingClientRect(),r=pageImage.getBoundingClientRect(),pic=zeroPlates.geometry(+pageImage.dataset.plateId,true);
    const actualX=pic.mirror?(r.right-a.right)/r.width:(a.x-r.x)/r.width;
    const actualY=(a.y-r.y)/r.height;
    if(document.documentElement.scrollWidth>innerWidth+2||a.width<=0||a.height<=0)throw Error('layout '+innerWidth+' '+n);
    if(Math.abs(actualX-pic.x)>.002||Math.abs(actualY-pic.y)>.002||Math.abs(a.width/r.width-pic.w)>.002||Math.abs(a.height/r.height-pic.h)>.002)throw Error('crop '+n+' '+actualX+' '+actualY);
    if(n>=61&&n<=80&&pic.url.endsWith('a4.webp')){
      let k=n-61,j=Math.floor(k/5),i=k%5;
      const cols=[[0,317,598,880,1155,1402],[0,312,599,868,1130,1402],[0,286,599,869,1129,1402],[0,287,601,864,1130,1402]][j];
      const rows=[0,280,560,841,1122];
      if(actualX*1402<cols[i]+6||(actualX+a.width/r.width)*1402>cols[i+1]-6||actualY*1122<rows[j]+6||(actualY+a.height/r.height)*1122>rows[j+1]-6)throw Error('bleed '+n);
    }
   }
  }''')
  print('PASS browser crop P61-80 and layout',w,h)
 assert not errors,errors
 p.context.close()
 p=load('Zero_Review_04.html')
 p.wait_for_function('()=>proofBook.open&&proofPage.options.length===72&&proofPage.value==="57"')
 for w,h in sizes:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(140)
  assert p.evaluate("()=>proofBook.scrollWidth<=proofBook.clientWidth+2"),w
 p.evaluate('''async()=>{for(const option of proofPage.options){
    proofPage.value=option.value;await proofPage.onchange();
    if(!proofNote.innerText||!proofBefore.firstChild||!proofAfter.firstChild||proofBook.querySelectorAll('canvas[data-ready="'+option.value+'"]').length!==2)throw Error(option.value);
 }}''')
 print('PASS standalone original and revised art',len(options))
 for n,i in {**keys,101:0,102:0}.items():
  p.select_option('#proofPage',str(n));p.click('#proofPlay');waitplaying()
  t=cues[n-1][i]/100 if n in keys else 0
  p.wait_for_function('s=>Math.abs(aiAudio.currentTime-s)<1.1&&!aiAudio.seeking&&aiAudio.src.startsWith("data:audio/mpeg")',arg=t)
  assert p.evaluate('()=>Number(pageImage.dataset.plateId)')==n
  assert p.evaluate('n=>aiAudio.src===window.proofTracks[n]',n)
  click('#back')
 click('[data-jump="64"]');click('#proofRead')
 assert p.evaluate('()=>storyIndex.current()===64&&aiAudio.paused&&kinetic.hidden')
 click('#back');click('#proofCover')
 assert p.evaluate('()=>storyIndex.current()===0&&aiAudio.paused&&kinetic.hidden&&!localStorage.getItem("story-zero-v1")')
 print('PASS standalone direct audio, all three endings, cover, isolated progress, 4 widths, zero external requests')
 assert not errors,errors
 b.close()
