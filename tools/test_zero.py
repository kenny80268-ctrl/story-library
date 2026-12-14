"""End-to-end tests for Platform Zero. Run with chromium or webkit after recording."""
from test_reader_v2 import MediaHandler, ROOT, ThreadingHTTPServer, threading, partial, sync_playwright, which, sys
def check(p, url):
    errors=[]
    p.on('pageerror',lambda e:(print('Page error',e),errors.append(str(e))))
    p.set_default_timeout(11000)
    p.goto(url)
    p.click('[data-book=zero] .primary')
    p.wait_for_selector('body[data-reader=zero] .r-prose')
    if sys.argv[1]=="chromium":
        seconds=p.evaluate("""async()=>{
          const ac=new AudioContext(), durations=[];
          for(let n=1;n<=102;n++){
            const r=await fetch("books/zero/audio/"+String(n).padStart(3,"0")+".mp3");
            const decoded=await ac.decodeAudioData(await r.arrayBuffer());
            if(decoded.duration<4||!decoded.getChannelData(0).some(x=>Math.abs(x)>.02))throw Error("Blank track "+n);
            durations.push(decoded.duration);
          }
          await ac.close();return durations;
        }""")
        print("Decoded",len(seconds),"tracks. Durations of all 3 readings in seconds",[round(sum(seconds[:99])+v) for v in seconds[99:]])
    def save():
        return p.evaluate("JSON.parse(localStorage.getItem('story-zero-v1'))")
    def jump(n):
        p.evaluate("n=>window.storyIndex.go(n)",n)
        assert p.input_value('#pageNum')==str(n)
    def play(i):
        p.click('#audioPlay')
        p.wait_for_function("()=>document.querySelector('audio').currentTime>0")
        assert f'{i:03}.mp3' in p.evaluate("document.querySelector('audio').src")
        p.click('#stop')
    assert p.locator('#plate').is_visible()
    p.click('.begin')
    assert save()['visited']==[1]
    jump(99)
    assert not p.locator('[data-broadcast="2"]').count()
    p.click('[data-broadcast="1"]')
    play(101)
    assert save()['rail']['ends']==[1]
    p.reload()
    p.wait_for_selector('.r-prose')
    assert p.inner_text('#pageTitle')=='第一次看海'
    p.click('#inventory')
    p.click('.z-tabs button:nth-child(2)')
    assert not p.locator('[data-visit="40"]').count()
    p.click('#close')
    jump(3)
    p.click('#autoRead')
    p.click('#audioPlay')
    def near_end():
        p.wait_for_function("()=>document.querySelector('audio').currentTime>0.15")
        p.evaluate("()=>{const a=document.querySelector('audio');a.currentTime=a.duration-.15}")
    near_end()
    p.wait_for_function("()=>document.querySelector('#pageNum').value==='4'")
    near_end()
    p.wait_for_function("()=>document.querySelector('audio').ended")
    assert p.input_value('#pageNum')=='4'
    p.click('#autoRead')
    p.click('[data-answer="0"]')
    assert save()['rail']['solved']==[]
    print('Audio advanced to page 4, paused at a clue. Alternate ending and guarded deep link OK')
    answers={4:'1',7:'0',10:'210',12:'0',16:'2',19:'100',23:'1',26:'2',30:'201',33:'0',37:'001',39:'1',43:'2',46:'0',50:'210',53:'1',57:'2',59:'0',63:'1',66:'0',69:'120',72:'2',75:'110',79:'0',83:'1',87:'2',90:'0',93:'1',95:'2',98:'1'}
    for n in range(1,101):
        jump(n)
        p.wait_for_function("()=>document.querySelector('#pageImage').naturalWidth>1000")
        assert p.locator('.inline-word').count()>0,(n,'word')
        assert p.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"),n
        if n in answers:
            if n==19:
                p.click('[data-answer="1"]')
                p.click('[data-visit=clues]')
                assert p.locator('#modal .z-stub').count()==2
                assert '半個手掌' in p.inner_text('#modal')
                p.click('[data-visit="return"]')
                assert '長浪' in p.inner_text('.z-tray')
                p.get_by_role('button',name='重排',exact=True).click()
            for k in answers[n]:
                p.click('[data-answer="'+k+'"]')
            assert p.is_visible('#challenge .solved'),n
        if n in (20,40,60,80):
            for k in ['1','2']:p.click('#challenge [data-visit="'+k+'"]')
        if n==60:
            p.reload()
            p.wait_for_selector('.r-prose')
            assert len(save()['rail']['paths'])==6
        if n==99:
            p.click('[data-broadcast="2"]')
            assert p.inner_text('#pageTitle')=='第零號廣播站'
            play(102)
    assert len(save()['rail']['solved'])==30 and len(save()['rail']['paths'])==8
    assert len(save()['visited'])==100
    jump(99);p.click('[data-broadcast="0"]')
    play(100)
    assert sorted(save()['rail']['ends'])==[0,1,2]
    p.click('#inventory')
    assert '一長兩短' in p.inner_text('#modal [data-visit="19"]')
    p.click('.z-tabs button:nth-child(4)')
    p.click('[data-visit=final2]')
    assert p.inner_text('#pageTitle')=='第零號廣播站'
    p.click('#back')
    p.wait_for_selector('#passport')
    assert '30/30' in p.inner_text('[data-book=zero]')
    assert '1/6' in p.inner_text('#achieve')
    xp=p.inner_text('#xp')
    p.click('[data-book=zero] .reread')
    p.wait_for_selector('.r-prose')
    assert len(save()['rail']['solved'])==30
    p.click('#back')
    p.click('[data-book=zero] .reset')
    p.click('#confirmReset')
    assert save()['rail']=={} and 'visited' not in save()
    assert p.inner_text('#xp')==xp
    assert not errors,errors
    print('100 illustrations and vocabulary entries, 30 clues, 8 carriage views, all three endings, journal and reset OK')
if __name__=='__main__':
    engine=sys.argv[1]
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(MediaHandler,directory=ROOT))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        opts=dict(executable_path=which('google-chrome') or which('chromium'),args=['--no-sandbox']) if engine=='chromium' else {}
        b=getattr(pw,engine).launch(**opts)
        try:check(b.new_page(viewport=dict(width=820,height=1180),is_mobile=True,has_touch=True),f'http://127.0.0.1:{server.server_port}/')
        finally:
            b.close()
            server.shutdown()
            server.server_close()
