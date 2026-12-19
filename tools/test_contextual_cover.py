import json, threading, os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];os.chdir(root)
report=json.loads(Path('cover-narration-report.json').read_text())
manifest=json.loads(Path('offline-library.json').read_text())
assert report['version']==manifest['version']
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True,args=['--autoplay-policy=no-user-gesture-required'])
    for item in report['results'][:4]:
        book=item['book'];page=browser.new_page(viewport={'width':1280,'height':800})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base+book+'.html')
        page.locator('#audioPlay').wait_for(state='visible')
        assert page.locator('#stop').is_visible()
        page.locator('#audioPlay').click()
        page.wait_for_function("""()=>{const a=document.querySelector('#aiAudio,#voice');return a&&a.currentTime>.1&&!a.paused&&a.currentSrc.includes('/000.mp3')}""")
        got=page.evaluate("""()=>{const a=document.querySelector('#aiAudio,#voice');return {duration:a.duration,src:a.currentSrc}}""")
        assert abs(got['duration']-item['seconds'])<.2,(book,got,item)
        assert page.locator('#audioSeek').is_visible()
        page.locator('#audioPlay').click()
        page.wait_for_function("""()=>document.querySelector('#aiAudio,#voice').paused""")
        page.locator('#audioPlay').click()
        page.wait_for_function("""()=>!document.querySelector('#aiAudio,#voice').paused""")
        page.locator('#stop').click()
        page.wait_for_function("""()=>document.querySelector('#aiAudio,#voice').paused""")
        page.locator('#audioPlay').click()
        page.wait_for_function("""()=>!document.querySelector('#aiAudio,#voice').paused""")
        page.locator('#next').click()
        page.wait_for_function("""()=>document.querySelector('#aiAudio,#voice').paused""")
        assert not errors,(book,errors)
        print('PASS cover play/pause/resume/stop/page turn',book,flush=True)
        page.close()
    print('PASS four cover controls',flush=True)
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.goto(base+'guozi_s1_full_color.html')
    page.wait_for_function("()=>window.storyIndex&&window.ReaderUI")
    items=report['results'][4:]
    assert len(items)==9
    for j,item in enumerate(items):
        n=10*j-9 if j else 0
        page.evaluate("([n,j])=>window.storyIndex.go(n,!!j)",[n,j])
        assert page.locator('#pageNum').input_value()==''
        if j:assert '第 '+str(j)+' 章' in page.locator('#pageTotal').inner_text()
        page.locator('#audioPlay').click()
        page.wait_for_function("name=>{const a=document.querySelector('#aiAudio');return a.currentSrc.includes(name+'.mp3')&&a.currentTime>.1&&!a.paused}",arg=item['key'])
        page.locator('#next').click()
        page.wait_for_function("()=>document.querySelector('#aiAudio').paused")
        if j:
            assert page.locator('#pageNum').input_value()==str(n)
            page.locator('#audioPlay').click()
            page.wait_for_function("n=>document.querySelector('#aiAudio').currentSrc.includes('/'+String(n).padStart(3,'0')+'.mp3')",arg=n)
            page.locator('#stop').click()
        print('PASS independent S1 opening and body page',item['key'],flush=True)
    page.goto(base+'guozi-s2.html')
    page.wait_for_function("()=>window.storyIndex")
    for j in range(1,9):
        n=10*j-9
        page.evaluate("n=>window.storyIndex.go(n,true)",n)
        assert page.locator('#pageNum').input_value()=='' and '第 '+str(j)+' 章' in page.locator('#pageTotal').inner_text()
        page.locator('#audioPlay').click()
        page.wait_for_function("j=>document.querySelector('#aiAudio').currentSrc.includes('open-'+j+'.mp3')",arg=j)
        page.locator('#next').click()
        assert page.locator('#pageNum').input_value()==str(n)
        print('PASS independent S2 chapter number',j,flush=True)
    page.close()
    browser.close()
server.shutdown()
