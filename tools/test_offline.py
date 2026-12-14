"""Use real publications, a temporary browser profile & a disposable subpath server.
Run python3 tools/build_offline.py first. Requires Python Playwright and a browser.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
    def do_GET(self):
        if 'shelf-file=' in self.path:
            time.sleep(.018)
        super().do_GET()
    def copyfile(self,src,dst):
        try: super().copyfile(src,dst)
        except (BrokenPipeError,ConnectionResetError): pass

def verify(ctx, server, url, restart=None):
    page=ctx.new_page()
    errors=[]
    def observe(p):
        p.on('pageerror',lambda e: (errors.append(str(e)),print('Page error',e)))
        p.set_default_timeout(16000)
    def status(state):
        page.wait_for_selector('#pack[data-state="'+state+'"] #packAction:enabled',timeout=120000)
    def jump(n):
        page.evaluate("n=>{document.getElementById('pageNum').value=n;document.getElementById('go').click()}",n)
        page.wait_for_function("()=>document.getElementById('pageImage').naturalWidth>0")
    def stats():
        print(page.locator('#packInfo').text_content(),page.locator('#packStats').text_content())
    observe(page)
    page.goto(url)
    status('available')
    page.evaluate("localStorage.setItem('story-library-v1',JSON.stringify({mist:{page:13},theme:'day'}))")
    for w in [320,390,768,820,1024,1280]:
        page.set_viewport_size({'width':w,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),w
        page.click('#packHelp')
        assert page.evaluate('document.getElementById("packDialog").scrollWidth<=document.getElementById("packDialog").clientWidth+1'),w
        page.click('#packClose')
    page.set_viewport_size({'width':820,'height':1180})
    page.click('#packAction')
    try:
        page.wait_for_function("()=>document.getElementById('packBar').value>120000",timeout=20000)
        page.click('#packAction')
        status('resume')
        assert '暫停' in page.inner_text('#packInfo')
        page.reload()
        status('resume')
        print('Download resumed after reload')
        page.click('#packAction')
        page.wait_for_function("()=>document.getElementById('pack').dataset.state==='busy'")
        page.wait_for_function("()=>document.getElementById('pack').dataset.state!=='busy'",timeout=150000)
        stats()
        status('ready')
        # Simulate selective cache loss. Re-check before trusting the ready label.
        assert page.evaluate("""async()=>{const s=await caches.open('wonder-library-v1:'+new URL('./',location.href).href);
            const r=(await s.keys()).find(k=>k.url.endsWith('/current'));
            const m=await(await s.match(r)).json();
            return s.delete(r.url.replace(/current$/,m.files['books/island/audio/082.mp3'][1]))}""")
        page.reload()
        status('resume')
        assert '修復' in page.inner_text('#packAction')
        page.click('#packAction')
        status('ready')
        print('Repair, layout and status OK')
    except Exception:
        stats()
        raise
    server.shutdown()
    server.server_close()
    page.close()
    if restart:
        ctx=restart()
        print('Browser restarted with the same on-disk profile')
    print('HTTP server offline. Opening new tab with no HTTP cache.')
    page=ctx.new_page()
    observe(page)
    page.goto(url)
    status('ready')
    assert page.locator('.book').count()==6
    assert '13 /' in page.inner_text('[data-book=mist]')
    page.wait_for_function("()=>[...document.querySelectorAll('.book .cover, .top img')].every(i=>i.naturalWidth>0)")
    # Read all bytes using normal reader URLs, including the PDF and all alternate endings.
    verified=page.evaluate("""async()=>{
      const cache=await caches.open('wonder-library-v1:'+new URL('./',location.href).href);
      const record=await cache.match(new URL('__shelf__/current',location.href).href);
      const {files}=await record.json();
      let count=0,audio=0;
      for(const [name,[length,hash]] of Object.entries(files)){
        const r=await fetch(name+'?v=test',{cache:'no-store'});
        const bytes=await r.arrayBuffer();
        const hex=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
        if(!r.ok || length!==bytes.byteLength || hex!==hash) throw Error(name);
        count++;if(name.endsWith('.mp3'))audio++;
      }
      for(const [value,code,len] of [['0-1',206,2],['100-129',206,30],['-10',206,10],['999999999-',416,0]]){
        const r=await fetch('books/island/audio/082.mp3?v=trial',{headers:{Range:'bytes='+value}});
        if(r.status!==code || !r.headers.get('content-range') || (await r.arrayBuffer()).byteLength!==len)throw Error('Range '+value+' '+r.status)
      }
      return [count,audio]
    }""")
    print('Offline integrity & byte ranges OK',verified)
    assert verified[1]==456
    for book in ('mist','island','starcrew','guozi','zero'):
        page.click('[data-book='+book+'] .primary')
        page.wait_for_selector('#reader:visible')
        page.wait_for_function("()=>document.getElementById('pageImage')?.naturalWidth>0 && document.getElementById('bookTitle')?.textContent")
        page.wait_for_selector(".r-prose")
        if book=='mist':
            page.click('#settings')
            page.click('#useDay')
            page.click('#larger')
            page.click('#closePrefs')
        assert page.evaluate("document.body.classList.contains('day') && getComputedStyle(document.querySelector('.r-prose')).fontSize==='24px'")
        jump(4)
        print(book, page.input_value('#pageNum'), page.inner_text('.read-tools').splitlines())
        assert page.input_value('#pageNum')=='4'
        page.click('#audioPlay')
        try:
            page.wait_for_function("()=>{const a=document.querySelector('audio');return !a.paused&&a.currentTime>0&&a.duration>0}")
            page.eval_on_selector('#audioSeek',"e=>{e.value=1.5;e.dispatchEvent(new Event('input'))}")
            page.wait_for_function("()=>document.querySelector('audio').currentTime>1.5")
        except Exception:
            print('Audio diagnostic',page.evaluate("()=>{const a=document.querySelector('audio');return [a.src,a.currentTime,a.error?.message,a.readyState,a.canPlayType('audio/mpeg'),document.getElementById('voiceStatus').textContent]}"))
            raise
        page.click('#stop')
        page.click('#next')
        assert page.input_value('#pageNum')=='5'
        if book=='mist':
            page.click('#next')
            for name in ('p0','p2','p3','check','continue'):
                page.click('[data-mc="'+name+'"]')
            assert page.input_value('#pageNum')=='6'
            page.reload()
            page.wait_for_selector('#mistBar:visible')
            assert '1/18' in page.inner_text('#mistBar')
            jump(53)
            page.locator('.quiz-option').first.click()
            assert page.locator('.quiz-option[aria-pressed=true]').count()==1
        elif book=='island':
            jump(2)
            page.click('[data-mode="live"]')
            page.click('#paragraphs .z-phrase[data-cue="5"]')
            page.wait_for_function("()=>document.querySelector('audio').currentTime>10.6")
            page.wait_for_selector('#kinetic:visible')
            page.wait_for_selector('.z-current')
            page.click('#stop')
            print('Cold offline Island motion and tapped replay OK')
            jump(4)
            page.click('[data-pick="0"]')
            assert page.locator('#challenge .solved').count()
            jump(80)
        elif book=='zero':
            jump(94)
            page.click('[data-mode="live"]')
            page.click('.z-phrase[data-cue="2"]')
            page.wait_for_selector('#kinetic:visible')
            page.wait_for_selector('.z-current')
            assert page.evaluate("document.querySelector('audio').currentTime>3")
            page.click('#stop')
            print('Cold offline motion and cue replay OK')
            jump(4)
            page.click('[data-answer="1"]')
            assert page.locator('#challenge .solved').count()==1
            jump(99)
            page.click('[data-broadcast="1"]')
            assert page.input_value('#pageNum')=='100'
        elif book=='starcrew':
            jump(2)
            page.click('[data-mode="live"]')
            page.click('#paragraphs .z-phrase[data-cue="5"]')
            page.wait_for_function("()=>document.querySelector('audio').currentTime>15.1")
            page.wait_for_selector('#kinetic:visible')
            page.wait_for_selector('.z-current')
            page.click('#stop')
            print('Cold offline starcrew motion and tapped replay OK')
            jump(14)
            for key in ['短','短','長']:
                page.click('[data-action="'+key+'"]')
            assert page.locator('#challenge .solved').count()
            jump(80)
        else:
            gate=page.evaluate("JSON.parse(document.getElementById('bookdata').textContent).chapters.flatMap(c=>c.pages).find(p=>p.interaction).id")
            jump(gate)
            page.locator('.option').first.click()
            assert page.locator('.option.chosen').count()
            jump(80)
        page.click('#back')
        page.wait_for_selector('#library:visible')
        print(book,'offline illustration / audio playback / seek / activity / shelf OK')
    page.click('[data-book=dino] .primary')
    page.wait_for_selector('#reader[data-scene="0"]')
    page.click('#next')
    page.click('#audioPlay')
    page.wait_for_function("()=>document.getElementById('voice').currentTime>0")
    page.evaluate("document.getElementById('voice').currentTime=1.5")
    page.wait_for_function("()=>document.getElementById('voice').currentTime>1.5")
    page.click('#stop')
    for i in range(3): page.click('#next')
    page.click('[data-action=egg1]')
    page.reload()
    page.wait_for_selector('#reader[data-scene="6"]')
    page.click('#back')
    print('Dino audio, seek, egg choice and offline reload OK')
    status('ready')
    page.click('#moveProgress')
    page.fill('#packCode','incorrect')
    page.click('#packApply')
    assert '無效' in page.inner_text('#packMoveStatus')
    transfer=page.evaluate("""()=>'STORY1-'+btoa(encodeURIComponent(JSON.stringify({
        'story-library-v1':JSON.parse(localStorage.getItem('story-library-v1')),
        'story-zero-v1':JSON.parse(localStorage.getItem('story-zero-v1')),
        'story-dino-v1':JSON.parse(localStorage.getItem('story-dino-v1')),
        'story-reading-v2':JSON.parse(localStorage.getItem('story-reading-v2')),
        'story-explorer-v1':{...JSON.parse(localStorage.getItem('story-explorer-v1')),name:'小藍'}
    })))""")
    page.fill('#packCode',transfer)
    page.click('#packApply')
    assert '第零號月台' in page.inner_text('#packMoveStatus') and '第 100 頁' in page.inner_text('#packMoveStatus')
    assert '全館閱讀設定' in page.inner_text('#packMoveStatus')
    assert '第 6 幕' in page.inner_text('#packMoveStatus') and '冒險家' in page.inner_text('#packMoveStatus')
    page.click('#packApply')
    page.wait_for_function("()=>document.getElementById('heroName')?.textContent==='小藍'")
    status('ready')
    page.click('#moveProgress')
    assert '1/18' in page.inner_text('[data-book=mist]')
    code=page.evaluate("'STORY1-'+btoa(encodeURIComponent(JSON.stringify({'story-library-v1':{mist:{page:21}}})))")
    page.fill('#packCode',code)
    page.click('#packApply')
    assert '第 21 頁' in page.inner_text('#packMoveStatus')
    assert '53 /' in page.inner_text('[data-book=mist]')
    page.click('#packApply')
    page.wait_for_function("()=>document.querySelector('[data-book=mist]')?.innerText.includes('21 /')")
    status('ready')
    before=page.evaluate("JSON.stringify(localStorage)")
    page.click('#packRemove')
    page.click('#keepPack')
    page.click('#packRemove')
    page.click('#deletePack')
    page.wait_for_function("()=>document.querySelector('#packRemove').hidden")
    assert page.evaluate('JSON.stringify(localStorage)')==before
    assert not errors,errors
    print('Import preview, invalid input, cancel and remove without losing saves OK')

def main(engine):
    with TemporaryDirectory() as tmp, TemporaryDirectory() as profile, sync_playwright() as pw:
        (Path(tmp)/'story-library').symlink_to(ROOT,target_is_directory=True)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=tmp))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/story-library/'
        opts={}
        if engine=='chromium':
            opts.update(executable_path=which('google-chrome') or which('chromium'),args=['--no-sandbox'])
        settings=dict(has_touch=True,is_mobile=True,viewport={'width':820,'height':1180})
        browser=None
        ctx=None
        def restart():
            nonlocal ctx
            if ctx: ctx.close()
            ctx=pw.chromium.launch_persistent_context(profile,headless=True,**opts,**settings)
            return ctx
        try:
            if engine=='chromium':
                verify(restart(),server,url,restart)
            else:
                browser=getattr(pw,engine).launch(headless=True,**opts)
                ctx=browser.new_context(**settings)
                verify(ctx,server,url)
        finally:
            if ctx: ctx.close()
            if browser: browser.close()
            server.shutdown()
            server.server_close()

if __name__=='__main__':
    main(sys.argv[1] if len(sys.argv)>1 else 'chromium')
