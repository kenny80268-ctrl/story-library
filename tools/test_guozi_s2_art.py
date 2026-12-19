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
    page.set_default_timeout(15000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 and not r.url.endswith('favicon.ico') else None)
    page.goto(base+'guozi-s2.html')
    page.wait_for_selector('.r-dock')
    click=page.click
    jump=lambda n:page.evaluate('(n)=>storyIndex.go(n)',n)
    click('[data-mode=live]')
    import hashlib
    seen=set()
    for n in range(1,81):
        jump(n)
        page.wait_for_function("n=>pageImage.complete && pageImage.naturalWidth>0 && pageImage.src.endsWith('/art-v2/'+String(n).padStart(3,'0')+'.webp')",arg=n)
        data=page.evaluate("()=>[pageImage.src,pageImage.naturalWidth,pageImage.naturalHeight,kinetic.width,kinetic.height,storyIndex.current(),vocabWords.children.length]")
        assert data[0] not in seen and data[1]==data[2] and data[1]>=400 and data[3:]==[960,960,n,1],(n,data)
        seen.add(data[0])
        if n in [1,2,3,10,20,30,40,50,60,70,80]:
            page.evaluate("()=>artFrame.scrollIntoView({block:'center'})")
            page.wait_for_function('()=>!kinetic.hidden')
            frame=page.evaluate('()=>kinetic.toDataURL()')
            page.wait_for_timeout(360)
            assert page.evaluate('()=>kinetic.toDataURL()')!=frame,n
            print('Page art and live animation',n,data[:5],flush=True)
    assert len(seen)==80
    jump(4)
    page.wait_for_function('()=>pageImage.complete && pageImage.naturalWidth>0')
    for w,h in [(1180,820),(1024,768),(820,1180),(768,1024),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(250)
        result=page.evaluate("""()=>{const rect=q=>document.querySelector(q).getBoundingClientRect();
         const buttons=[...document.querySelectorAll('.z-modes button,#repeatPage,#pageNum,#go,#prev,#next,.r-transport>*')];
         return [document.documentElement.scrollWidth,innerWidth,rect('#artFrame').width,rect('#artFrame').height,
         buttons.filter(e=>{const r=e.getBoundingClientRect();return r.x<-.2||r.right>innerWidth+.2||r.width<1||r.height<1}).map(e=>e.id||e.dataset.mode)]}""")
        print('Viewport',w,h,result,flush=True)
        assert result[0]<=w+1 and min(result[2:4])>100 and not result[4],result
    page.set_viewport_size({'width':1180,'height':820})
    page.evaluate('()=>scrollTo(0,0)')
    click('#audioPlay')
    page.wait_for_function('()=>aiAudio.currentTime>.4 && aiAudio.duration>8 && !aiAudio.paused')
    assert page.evaluate("()=>aiAudio.src.split('?')[0].endsWith('004.mp3')")
    click('#audioPlay');assert page.evaluate('()=>aiAudio.paused')
    click('#audioPlay');page.select_option('#speed','1.25')
    page.wait_for_function('()=>aiAudio.playbackRate===1.25 && !aiAudio.paused')
    page.locator('#paragraphs .z-phrase').last.click()
    target=page.evaluate("()=>CLOUD_AUDIO[4]['004'].cues.at(-1)")
    page.wait_for_function('t=>aiAudio.currentTime>=t && !!document.querySelector("#paragraphs .z-current")',arg=target)
    click('[data-mode=eco]');assert page.locator('#kinetic').is_hidden()
    click('[data-mode=still]');assert page.locator('.z-current').count()==0
    click('[data-mode=live]');click('#repeatPage')
    page.wait_for_function('()=>aiAudio.currentTime<2 && aiAudio.currentTime>.08')
    click('#stop')
    jump(3)
    page.wait_for_function('()=>pageImage.complete && pageImage.naturalWidth>0')
    click('#artFrame');assert page.locator('#modal').is_visible()
    assert page.locator('#modal img').get_attribute('src').endswith('003.webp')
    click('#close')
    jump(80);page.reload()
    page.wait_for_function('()=>storyIndex.current()===80')
    assert not errors,errors
    print('PASS 80 unique loaded illustrations, 11 animated page checks, original MP3, speed, seek, pause, zoom, three modes, five viewport sizes and progress',flush=True)
    browser.close()
server.shutdown()
