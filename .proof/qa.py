import sys,shutil,json
from pathlib import Path
from playwright.sync_api import sync_playwright
audio=json.loads(Path('books/guozi-s2/audio/manifest.js').read_text().split('=',1)[1].strip().rstrip(';'))
targets={3:1,12:6,13:0,23:11,26:9,30:8,34:9,70:7}
pages=sorted(map(int,json.load(open('.proof/notes.json'))))
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--autoplay-policy=no-user-gesture-required','--allow-file-access-from-files','--no-sandbox'])
 def load(name):
  ctx=b.new_context(viewport={'width':1180,'height':820},locale='zh-TW',reduced_motion='no-preference')
  ctx.set_offline(True)
  p=ctx.new_page()
  p.on('pageerror',lambda e:errors.append(str(e)[:200]))
  p.on('request',lambda req:errors.append(req.url[:130]) if req.url.startswith(('http://','https://')) else None)
  p.set_default_timeout(8000)
  p.goto(Path(name).resolve().as_uri(),wait_until='load',timeout=60000)
  assert not errors,errors
  p.wait_for_function('()=>window.storyIndex&&window.ReaderUI&&window.cloudScore')
  return p
 def click(selector):
  p.evaluate('s=>document.querySelector(s).click()',selector)
 def go(n):
  p.evaluate("n=>storyIndex.go(n,false)",n)
  p.wait_for_function('()=>pageImage.complete&&pageImage.naturalWidth&&kinetic.hidden&&aiAudio.paused&&!document.querySelector(".z-current")')
 def stop():
  click('#stop')
  p.wait_for_function('()=>aiAudio.paused&&kinetic.hidden&&!document.querySelector(".z-current")')
 def waitplaying():
  p.wait_for_function('()=>!aiAudio.paused&&aiAudio.currentTime>.04&&aiAudio.readyState>=2')
 p=load('guozi-s2.html')
 click('[data-mode=live]')
 counts=p.evaluate('''async()=>{
  let cues=0,questions=0,drawn=0;
  const cv=document.createElement('canvas');cv.width=cv.height=400;
  for(let n=1;n<=80;n++){
    storyIndex.go(n,false);await pageImage.decode();
    if(!kinetic.hidden||!aiAudio.paused||pageImage.style.transform||audioPlay.disabled)throw Error('idle '+n);
    const k=String(n).padStart(3,'0'),p=CLOUD_BOOK.pages[n-1],r=CLOUD_AUDIO[n][k];
    const lines=[p.title,...p.p.flatMap(x=>x.match(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu))].map(text=>({text}));
    if(p.quiz){
       questions++;lines.push({text:p.quiz[0],question:true},...p.quiz[1].map(text=>({text,choice:true})));
       if(document.querySelectorAll('#challenge .option').length!==3)throw Error('quiz '+n)
    }
    if(lines.length!==r.cues.length||pageTitle.textContent!==p.title)throw Error('cue mismatch '+n);
    const draw=cloudScore(cv,n,p.word,lines);
    const count=lines.reduce((cnt,line,i)=>{
       let active=false;
       const start=r.cues[i],d=(r.cues[i+1]??r.duration)-start;
       for(let t=.05;t<1;t+=.10)if(draw(start+d*t,i,d*t,d))active=true;
       if(active&&(i===0||line.choice||line.question))throw Error('misplaced cue '+n+' '+i);
       return cnt+Number(active);
    },0);
    if(count<2)throw Error('Missing actions '+n);
    drawn+=count;cues+=lines.length
  }
  return [cues,questions,drawn]
 }''')
 print('80 decoded illustrations, word and page data loaded. Cues, quizzes, lines with timed effects',counts,flush=True)
 assert counts[:2]==[835,16] and not errors,errors
 marks=0
 for n in targets:
  go(n);click('#audioPlay');waitplaying()
  assert p.evaluate('()=>aiAudio.src.split("?")[0]').endswith('/%03d.mp3'%n)
  times=audio[str(n)][f'{n:03}']['cues']
  for i,t in enumerate(times):
   p.evaluate('t=>aiAudio.currentTime=t+.095',t)
   p.wait_for_function('''([n,i,start])=>{
    if(aiAudio.seeking||aiAudio.paused||aiAudio.currentTime<start+.045)return false;
    const page=CLOUD_BOOK.pages[n-1];
    const rows=[page.title,...page.p.flatMap(x=>x.match(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu))];
    if(page.quiz)rows.push(page.quiz[0],...page.quiz[1].map((v,i)=>'ABC'[i]+'. '+v));
    return [...document.querySelectorAll('#reader .z-current')].map(el=>el.textContent).join('')===rows[i]
   }''',arg=[n,i,t],timeout=4500)
   marks+=1
  stop();print('Passed audio and timing',n,len(times),flush=True)
 assert marks==86
 go(26);click('#challenge .option:nth-child(1)')
 p.evaluate("document.querySelectorAll('#challenge .option')[2].click()")
 assert p.locator('.reward').count()==1
 go(22);p.evaluate("document.querySelectorAll('#challenge .option')[2].click()")
 assert p.locator('.reward').count()==1
 go(20);p.wait_for_timeout(350)
 assert p.evaluate("()=>kinetic.hidden&&aiAudio.paused&&pageImage.style.transform===''")
 p.locator('#paragraphs .z-phrase').first.evaluate('el=>el.click()')
 waitplaying()
 p.wait_for_function('()=>!kinetic.hidden')
 click('#audioPlay');p.wait_for_function('()=>aiAudio.paused')
 p.wait_for_timeout(200)
 def held():return p.evaluate('()=>[kinetic.toDataURL(),pageImage.style.transform,aiAudio.currentTime]')
 a=held();p.wait_for_timeout(310);assert held()==a
 click('#audioPlay');waitplaying()
 p.select_option('#speed','1.5');p.wait_for_function('()=>aiAudio.playbackRate===1.5')
 click('[data-mode=eco]');p.wait_for_function('()=>kinetic.hidden&&!!document.querySelector(".z-current")&&!aiAudio.paused')
 click('[data-mode=still]');p.wait_for_function('()=>kinetic.hidden&&!document.querySelector(".z-current")&&!aiAudio.paused')
 click('[data-mode=live]');p.wait_for_function('()=>!kinetic.hidden&&!aiAudio.paused')
 click('#next');p.wait_for_function('()=>storyIndex.current()===21&&aiAudio.paused&&kinetic.hidden')
 print('PASS pause and resume, sentence tap, speed, mode switching, challenge, page turn',flush=True)
 sizes=[(390,844),(768,1024),(1024,768),(1366,1024)]
 for w,h in sizes:
  p.set_viewport_size(dict(width=w,height=h))
  for n in [3,13,20,26,34,55,80]:
   go(n)
   assert p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+2'),(n,w)
 assert not errors,errors
 p.context.close()
 p=load('Guozi_S2_Review_03.html')
 p.wait_for_function('()=>proofBook.open&&proofPage.options.length===24&&proofPage.value==="20"')
 for w,h in sizes:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(120)
  assert p.evaluate("()=>proofBook.scrollWidth<=proofBook.clientWidth+2"),w
 p.evaluate('''async()=>{for(const option of proofPage.options){
    proofPage.value=option.value;proofPage.onchange();
    for(const img of proofBook.querySelectorAll('img'))await img.decode();
    if(!proofNote.innerText||!proofBefore.firstChild||!proofAfter.firstChild)throw Error(option.value);
 }}''')
 for n,i in targets.items():
  p.select_option('#proofPage',str(n));p.click('#proofPlay');waitplaying()
  t=audio[str(n)][f'{n:03}']['cues'][i]
  p.wait_for_function('s=>Math.abs(aiAudio.currentTime-s)<1.1&&!aiAudio.seeking&&aiAudio.src.startsWith("data:audio/mpeg")',arg=t)
  assert p.evaluate('()=>storyIndex.current()')==n
  click('#back')
 p.select_option('#proofPage','21');p.click('#proofPlay');waitplaying()
 p.wait_for_function('()=>!kinetic.hidden')
 click('#back');click('#proofCover')
 assert p.evaluate('()=>storyIndex.current()===0&&aiAudio.paused&&kinetic.hidden')
 print('PASS 24 comparisons, 8 direct recordings and 4 widths with the complete offline review file',flush=True)
 assert not errors,errors
 b.close()
