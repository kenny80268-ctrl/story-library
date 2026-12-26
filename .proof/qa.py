from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, shutil
sys.path.insert(0,'tools')
import guozi_cues as align
tracks=[4,11,15,46,59,70]
expected=json.loads(Path("books/guozi-s1/cues.js").read_text().split('=',1)[1].strip().rstrip(';'))
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('google-chrome'),args=['--autoplay-policy=no-user-gesture-required','--allow-file-access-from-files','--no-sandbox'])
    def load(book):
        ctx=browser.new_context(viewport={'width':1180,'height':820},locale='zh-TW',reduced_motion='no-preference')
        ctx.set_offline(True)
        p=ctx.new_page()
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.on("request",lambda req:errors.append(req.url[:120]) if req.url.startswith(('http:','https:')) else None)
        p.set_default_timeout(10000)
        p.goto(Path(book).resolve().as_uri(),wait_until='load',timeout=60000)
        p.wait_for_function("()=>window.guoziMotion&&window.guoziScore&&window.ReaderUI&&window.storyIndex")
        return p
    p=load('guozi_s1_full_color.html')
    def click(sel):p.evaluate('s=>document.querySelector(s).click()',sel)
    def go(n):
        p.evaluate("n=>storyIndex.go(n,false)",n)
        p.wait_for_function("()=>pageImage.complete&&pageImage.naturalWidth>0")
        assert p.evaluate("()=>kinetic.hidden&&aiAudio.paused&&!document.querySelector('.z-current')"),n
    def play():
        click('#audioPlay')
        p.wait_for_function("()=>!aiAudio.paused&&aiAudio.currentTime>.055&&!kinetic.hidden")
    def stop():
        click('#stop')
        p.wait_for_function("()=>kinetic.hidden&&aiAudio.paused&&!document.querySelector('.z-current')")
    go(1);click('[data-mode=live]')
    check=p.evaluate('''async ()=>{
      let questions=0,num=0,marks=0;
      for(let i=1;i<=80;i++){
        storyIndex.go(i,false);
        await pageImage.decode();
        if(!kinetic.hidden||!aiAudio.paused)throw Error('early animation '+i);
        if(document.querySelector('#challenge .option'))questions++;
        let c=GUOZI_CUES[i-1];
        num+=c.length;marks+=document.querySelectorAll('.z-phrase').length;
        if(!document.querySelector('#pageTitle .z-phrase'))throw Error('no heading cues '+i);
        const all=storyIndex.source().pages[i-1];
        if(pageTitle.textContent!==all.title)throw Error('title '+i);
      }
      return [questions,num,marks]
    }''')
    print('Book: 80 decoded illustrations, questions, timings, rendered targets',check,flush=True)
    assert check[:2]==[17,1425] and not errors,errors
    for n in [10,11,14,53]:
        go(n);click('#vocabWords button')
        assert p.locator('#wordTitle').inner_text()=={10:'印章',11:'傳訊符',14:'分辨',53:'聲東擊西'}[n]
        click('#closeWord')
    p.locator('#challenge .option').nth(1).evaluate("e=>e.click()")
    assert '聲東擊西' in p.locator('#challenge .reward').inner_text()
    print('All four cards and correct answer on p53 confirmed',flush=True)
    total=0
    for n in tracks:
        go(n)
        play()
        assert p.evaluate("()=>aiAudio.src.split('?')[0]").endswith('/%03d.mp3'%n)
        for i,(length,b,e) in enumerate(expected[n-1]):
            t=(b+min(e,b+46))/200
            p.evaluate('t=>aiAudio.currentTime=t',t)
            wanted=align.phrases(align.pages[n-1])[i]
            p.wait_for_function('''([t,w])=>!aiAudio.paused&&!aiAudio.seeking&&aiAudio.currentTime>=t-.06&&!kinetic.hidden&&[...document.querySelectorAll('#pageTitle .z-current,#paragraphs p .z-current')].map(e=>e.textContent).join('')===w''',arg=[t,wanted],timeout=5000)
            total+=1
        stop()
        print('PASS actual MP3 and highlights',n,len(expected[n-1]),flush=True)
    assert total==95
    go(59);play()
    p.wait_for_function('()=>aiAudio.currentTime>.6')
    click('#audioPlay')
    p.wait_for_function('()=>aiAudio.paused')
    p.wait_for_timeout(210)
    snap=p.evaluate('()=>kinetic.toDataURL()')
    p.wait_for_timeout(280)
    assert p.evaluate('()=>kinetic.toDataURL()')==snap
    click('#audioPlay')
    p.wait_for_function('()=>!aiAudio.paused&&!kinetic.hidden')
    p.select_option('#speed','1.5')
    p.wait_for_function('()=>aiAudio.playbackRate===1.5')
    click('#paragraphs .z-phrase[data-cue="4"]')
    p.wait_for_function("()=>aiAudio.currentTime>10&&aiAudio.currentTime<13&&!kinetic.hidden")
    click('[data-mode=eco]')
    p.wait_for_function('()=>kinetic.hidden&&!!document.querySelector(".z-current")&&!aiAudio.paused')
    click('[data-mode=still]')
    p.wait_for_function('()=>kinetic.hidden&&!document.querySelector(".z-current")&&!aiAudio.paused')
    click('[data-mode=live]')
    p.wait_for_function('()=>!kinetic.hidden&&!aiAudio.paused')
    click('#next')
    p.wait_for_function('()=>storyIndex.current()===60&&aiAudio.paused&&kinetic.hidden')
    print('PASS pause/freeze, resume, speed, replay, 3 modes, page turn',flush=True)
    for w,h in [(375,812),(768,1024),(1024,768),(1366,1024)]:
        p.set_viewport_size(dict(width=w,height=h))
        for n in [5,23,40,59,70]:
            go(n)
            p.wait_for_timeout(75)
            assert p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+2'),(n,w)
    print('PASS layout checks',flush=True)
    assert not errors,errors
    p.context.close()
    p=load('Guozi_S1_Review_02.html')
    p.wait_for_function('()=>proofBook.open&&proofPage.options.length===37&&proofPage.value==="59"')
    for w,h in [(375,812),(768,1024),(1024,768),(1366,1024)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(80)
        assert p.evaluate("()=>proofBook.scrollWidth<=proofBook.clientWidth+2"),w
    p.evaluate('''async()=>{for(const option of proofPage.options){
       proofPage.value=option.value;proofPage.onchange();
       for(const img of proofBook.querySelectorAll('img'))await img.decode();
       if(!proofNote.innerText||!proofBefore.firstChild||!proofAfter.firstChild)throw Error(option.value);
    }}''')
    for n in tracks:
        p.select_option('#proofPage',str(n));p.locator('#proofPlay').click()
        p.wait_for_function('()=>!aiAudio.paused&&aiAudio.currentTime>.05&&!kinetic.hidden&&aiAudio.src.startsWith("data:audio/mpeg")')
        expect=expected[n-1][{4:4,11:0,15:10,46:2,59:0,70:5}[n]][1]/100
        p.wait_for_function("s=>Math.abs(aiAudio.currentTime-s)<1",arg=expect)
        assert p.evaluate('()=>storyIndex.current()')==n
        click('#back');p.wait_for_function("()=>proofBook.open")
    click('#proofCover')
    click('#audioPlay');p.wait_for_function("()=>!aiAudio.paused&&aiAudio.currentTime>.07")
    assert p.evaluate('()=>Object.keys(proofTracks).length===89')
    stop()
    assert not errors,errors
    print('PASS offline single-file proof: 37 comparisons, all six audio shortcuts, cover, layouts and zero network requests',flush=True)
    browser.close()
