"""Local only. Needs Playwright and installed Chrome. Does not request any synthesis."""
import threading,os,re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        path=Path(self.translate_path(self.path))
        match=re.fullmatch('bytes=([0-9]+)-([0-9]*)',self.headers.get('Range',''))
        if match and path.suffix=='.mp3' and path.exists():
            raw=path.read_bytes()
            start=int(match[1])
            end=min(int(match[2] or len(raw)-1),len(raw)-1)
            if start>end:
                self.send_error(416)
                return
            self.send_response(206)
            self.send_header('Content-Type','audio/mpeg')
            self.send_header('Accept-Ranges','bytes')
            self.send_header('Content-Range',f'bytes {start}-{end}/{len(raw)}')
            self.send_header('Content-Length',str(end-start+1))
            self.end_headers()
            self.wfile.write(raw[start:end+1])
            return
        super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0), Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_address[1])+'/'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1180,'height':820},has_touch=True)
    page.set_default_timeout(11000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    def visit(name):
        page.goto(base+name)
        page.wait_for_selector('.r-dock')
        return page.evaluate("""()=>['.r-header','.z-modes','.r-nav','.r-transport'].map(q=>
        Array.from(document.querySelectorAll(q+' button,'+q+' input,'+q+' select'),e=>e.id||e.dataset.mode))""")
    previous=visit('guozi_s1_full_color.html')
    current=visit('guozi-s2.html')
    print(previous,current,flush=True)
    assert current==previous
    click=page.click
    jump=lambda n:page.evaluate('(n)=>window.storyIndex.go(n)',n)
    click('[data-mode=live]')
    jump(4)
    page.wait_for_function('()=>pageImage.complete && pageImage.naturalWidth>0 && !kinetic.hidden')
    for w,h in [(1180,820),(1024,768),(820,1180),(768,1024),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(180)
        result=page.evaluate("""()=>{const rect=q=>document.querySelector(q).getBoundingClientRect();
         const buttons=[...document.querySelectorAll('.z-modes button,#repeatPage,#pageNum,#go,#prev,#next,.r-transport>*')];
         return [document.documentElement.scrollWidth,innerWidth,rect('#artFrame').width,rect('#artFrame').height,
         buttons.filter(e=>{const r=e.getBoundingClientRect();return r.x<-.2||r.right>innerWidth+.2||r.width<1||r.height<1}).map(e=>e.id||e.dataset.mode)]}""")
        print('Viewport',w,h,result,flush=True)
        assert result[0]<=w+1 and min(result[2:4])>100 and not result[4]
    page.set_viewport_size({'width':1180,'height':820})
    page.evaluate('()=>scrollTo(0,0)')
    image=lambda:page.locator('#kinetic').screenshot()
    still=image();page.wait_for_timeout(490);assert image()!=still
    click('#audioPlay')
    page.wait_for_function('()=>aiAudio.currentTime>.4 && aiAudio.duration>8 && !aiAudio.paused')
    assert page.evaluate("()=>aiAudio.src.endsWith('004.mp3')")
    click('#audioPlay')
    assert page.evaluate('()=>aiAudio.paused')
    click('#audioPlay')
    page.select_option('#speed','1.25')
    page.wait_for_function('()=>aiAudio.playbackRate===1.25 && !aiAudio.paused')
    page.locator('#paragraphs .z-phrase').last.click()
    page.wait_for_function('()=>aiAudio.currentTime>=23.29 && !!document.querySelector("#paragraphs .z-current")')
    print('Actual sound',page.evaluate('()=>[aiAudio.duration,aiAudio.currentTime,aiAudio.playbackRate]'),flush=True)
    click('[data-mode=eco]');assert page.locator('#kinetic').is_hidden()
    click('[data-mode=still]');assert page.locator('.z-current').count()==0
    click('[data-mode=live]');click('#repeatPage')
    page.wait_for_function('()=>aiAudio.currentTime<2 && aiAudio.currentTime>.08')
    click('#stop')
    click('#autoRead');jump(6);click('#audioPlay')
    page.wait_for_function('()=>aiAudio.currentTime>0')
    page.evaluate('()=>aiAudio.currentTime=aiAudio.duration-.25')
    page.wait_for_timeout(600)
    print('Audio gate',page.evaluate('()=>[aiAudio.currentTime,aiAudio.duration,aiAudio.ended,voiceStatus.textContent]'),flush=True)
    page.wait_for_function('()=>voiceStatus.textContent.includes("停在互動")')
    assert page.evaluate('()=>storyIndex.current()')==6
    click('#next')
    page.wait_for_function('()=>storyIndex.current()===7 && aiAudio.currentTime>0')
    click('#stop');click('#autoRead')
    for n in range(1,81):
        jump(n)
        page.wait_for_function('()=>pageImage.complete && pageImage.naturalWidth>0')
        assert page.evaluate('()=>!audioPlay.disabled && vocabWords.children.length===1')
    page.reload()
    page.wait_for_function('()=>storyIndex.current()===80')
    assert not errors,errors
    print('PASS original dock, five viewport sizes, motion, Azure MP3, pause, repeat, speed, seek, quiz stop, autoplay, 80 pages and progress',flush=True)
    page.goto(base+'index.html')
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='available'")
    page.evaluate("()=>document.querySelector('#packAction').click()")
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='ready'",timeout=120000)
    print('Stage full library downloaded',flush=True)
    page.context.set_offline(True)
    page.goto(base+'guozi-s2.html')
    page.wait_for_selector('.r-dock')
    for n in [1,4,6,45,80]:
        jump(n)
        click('#audioPlay')
        page.wait_for_function('()=>aiAudio.currentTime>0 && aiAudio.duration>5')
        page.evaluate('()=>aiAudio.currentTime=aiAudio.duration/2')
        page.wait_for_function('()=>aiAudio.currentTime>=aiAudio.duration/2 && !aiAudio.paused')
        print('PASS offline page',n,flush=True)
        click('#stop')
    assert not errors,errors
    browser.close()
server.shutdown()
