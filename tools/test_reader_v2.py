"""Touch layouts, vocabulary, persistent settings and playback across all books."""
from test_offline import ROOT, Handler, ThreadingHTTPServer, threading, partial, sync_playwright, which, sys

def check(p,url):
    errors=[]
    p.on("pageerror",lambda e:(print("JavaScript error",e),errors.append(str(e))))
    p.set_default_timeout(9000)
    p.goto(url)
    def size(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('window.scrollTo(0,0)')
        p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')
        dims=p.evaluate("""()=>{
          const q=s=>document.querySelector(s), r=s=>q(s).getBoundingClientRect();
          const a=r('.r-art'), t=r('.r-paper'), bar=r('.r-dock');
          const errors=[];
          if(document.documentElement.scrollWidth>innerWidth+1)errors.push('overflow');
          if(a.width<100 || a.height<40 || t.width<100 || t.height<40)errors.push('empty');
          if(innerWidth>720 && innerWidth>innerHeight ? a.right>t.left+2 : a.bottom>t.top+2)errors.push('orientation');
          if(Math.abs(bar.bottom-innerHeight)>2 || getComputedStyle(q('.r-dock')).position!='fixed')errors.push('dock');
          for(const s of ['#prev','#audioPlay','#next','#stop','#speed','.r-auto','#settings','#back']){
            const b=r(s);
            if(b.width<40||b.height<40||b.left<-.5||b.right>innerWidth+.5)errors.push([s,b.toJSON()]);
          }
          return errors;
        }""")
        assert not dims,(book,w,h,dims)
    for book,n,speaker in [('mist',6,'墨墨'),('guozi',2,'小宇'),('island',1,'小米'),('starcrew',1,'阿澈'),('dino',1,'阿澄')]:
        print('Testing',book)
        p.click('[data-book='+book+'] .primary')
        p.wait_for_selector('.r-prose')
        if book=='dino':p.click('#next')
        else:
            p.fill('#pageNum',str(n))
            p.click('#go')
            p.wait_for_function('()=>document.querySelector("#pageImage").naturalWidth>0')
        assert speaker in p.locator('.r-prose .speaker').all_text_contents()
        if book=='mist':
            assert len(p.locator('.r-prose .speaker').all_text_contents())==3
            p.click('#settings')
            p.click('#larger')
            p.click('#serif')
            p.click('#useDay')
            p.click('#closePrefs')
            p.select_option('#speed','1.25')
        assert p.input_value('#speed')=='1.25'
        assert p.evaluate("""()=>document.body.matches('.day.r-serif') &&
                            getComputedStyle(document.querySelector('.r-prose p')).fontSize==='24px'""")
        for w,h in [(820,1180),(1180,820),(768,1024),(1024,768),(390,844),(320,710),(820,1180)]:
            size(w,h)
        p.click('#settings')
        p.click('#viewMode')
        assert not p.is_visible('.r-art')
        p.click('#settings')
        p.click('#viewMode')
        assert p.is_visible('.r-art')
        p.locator('.r-prose .inline-word,#vocabWords button,#extras [data-action=word]').first.click()
        panel='#sheet' if book=='dino' else '#wordDialog'
        assert '聽發音' in p.inner_text(panel) and any('ㄅ'<=c<='ㄩ' for c in p.inner_text(panel))
        p.click('#close' if book=='dino' else '#closeWord')
        p.click('#audioPlay')
        p.wait_for_function("""()=>{const a=document.querySelector('audio');return a.currentTime>.22 && a.playbackRate===1.25}""")
        p.click('#audioPlay')
        assert p.evaluate("document.querySelector('audio').paused")
        p.eval_on_selector('#audioSeek',"e=>{e.value=2;e.dispatchEvent(new Event('input'))}")
        p.wait_for_function("()=>document.querySelector('audio').currentTime>1.85")
        size(320,670)
        p.click('#audioPlay')
        p.wait_for_function("()=>document.querySelector('audio').currentTime>2.2")
        p.click('#stop')
        p.wait_for_function("()=>document.querySelector('audio').paused && document.querySelector('audio').currentTime<.1")
        p.set_viewport_size(dict(width=1024,height=768))
        p.reload()
        p.wait_for_selector('.r-prose')
        assert (p.get_attribute('#reader','data-scene') if book=='dino' else p.input_value('#pageNum'))==str(n)
        assert p.input_value('#speed')=='1.25'
        p.click('#back')
        p.wait_for_selector('#library:visible')
        assert not p.is_visible('.r-dock')
        print(book,'portrait/landscape, typography, vocabulary, playback, seek, resume and shelf OK')
    assert not errors,errors

if __name__=='__main__':
    engine=sys.argv[1]
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        opts=dict(executable_path=which('google-chrome') or which('chromium'),args=['--no-sandbox']) if engine=='chromium' else {}
        browser=getattr(pw,engine).launch(**opts)
        try:
            page=browser.new_page(viewport=dict(width=820,height=1180),is_mobile=True,has_touch=True)
            check(page,f'http://127.0.0.1:{server.server_port}/')
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
