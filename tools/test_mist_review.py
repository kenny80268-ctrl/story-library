"""Real Chromium smoke test for all 54 pages, narration, quiz and the shadow fix."""
import hashlib,json,os,subprocess,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
report=json.loads((ROOT/'mist-audio-repair-report.json').read_text())
before=json.loads(subprocess.check_output(['git','show','95be22375fba78f0875ee1c57dd954c9f59a25fb:offline-library.json'],cwd=ROOT))
after=json.loads((ROOT/'offline-library.json').read_text())
a,b=before['files'],after['files']
changes={p for p in set(a)|set(b) if a.get(p)!=b.get(p)}
assert all(p.startswith('books/mist/') or p in {'app.js','index.html','audio-catalog.js'} for p in changes)
assert {f'books/mist/audio/{n:03}.mp3' for n in range(1,55)}<=set(b)
assert 'books/mist/audio/053-original.mp3' in b
assert a['books/mist/013.webp']!=b['books/mist/013.webp']
assert a['books/mist/audio/046.mp3']==b['books/mist/audio/046.mp3'], 'User confirmed original 46 pronunciation'
assert a['books/mist/audio/013.mp3']==b['books/mist/audio/013.mp3'], 'User confirmed original 13 pronunciation'
assert all(p in b for p in a)
for r in report['results']:
    n=r['page']; filename='053-original' if n=='53-original' else f'{int(n):03}'
    p=ROOT/f'books/mist/audio/{filename}.mp3'
    assert hashlib.sha256(p.read_bytes()).hexdigest()==r['sha256']
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(p)]))
    assert abs(dur-r['seconds'])<0.15,(n,dur,r['seconds'])
server=subprocess.Popen([sys.executable,'-m','http.server','8765','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(0.8)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        page=browser.new_page(viewport={'width':1366,'height':900})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:8765/index.html#mist/1',wait_until='domcontentloaded')
        page.wait_for_function('window.ReaderUI && window.mistMotion && window.storyIndex?.source()?.id==="mist"')
        page.evaluate("localStorage.setItem('story-mist-mode','live')")
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('window.ReaderUI && window.mistMotion')
        for n in range(1,55):
            page.evaluate('(n)=>window.storyIndex.go(n)',n)
            page.wait_for_function('([n,expected])=>{const a=document.getElementById("aiAudio"); return Number(document.getElementById("pageNum").value)===n && a.src.includes(expected+"?v=") && a.readyState>=1 && a.duration>0}',arg=[n,f'/books/mist/audio/{n:03}.mp3'],timeout=8000)
            assert page.locator('#audioPlay').is_visible(),n
            assert page.locator('#stop').is_visible(),n
            assert page.locator('#autoRead').is_visible(),n
            assert page.locator('#speed').is_visible(),n
            assert page.locator('#audioSeek').is_visible(),n
            assert not page.locator('#speak').is_visible(),n
            if 4<=n<=51:
                assert page.locator('#listenModes').is_visible(),n
                assert page.evaluate('(n)=>window.MIST_CUES[n].length>0',n)
            if n in (1,2,3,8,9,13,18,24,25,26,32,34,42,43,48,50,52,53,54):
                page.locator('#audioPlay').click()
                page.wait_for_function('!document.getElementById("aiAudio").paused && document.getElementById("aiAudio").currentTime>0.1',timeout=8000)
                page.locator('#audioPlay').click()
                assert page.evaluate('document.getElementById("aiAudio").paused')
                page.locator('#audioPlay').click()
                page.wait_for_function('!document.getElementById("aiAudio").paused',timeout=5000)
                page.locator('#stop').click()
                assert page.evaluate('document.getElementById("aiAudio").paused')
            if n==13:
                page.wait_for_function("document.querySelector('#pageImage').complete && document.querySelector('#pageImage').naturalWidth===983")
                assert 'shadowfix1' in page.locator('#pageImage').get_attribute('src')
                page.locator('#audioPlay').click()
                page.wait_for_function("!document.querySelector('#kinetic').hidden && document.querySelectorAll('.z-current').length>0",timeout=8000)
                # The current-day apple seller does not regain a cast shadow.
                assert page.evaluate("""()=>{const s=window.mistScore(document.createElement('canvas'),13,window.MIST_CUES[13]); return !s.actions.some(a=>a.name==='shade'&&a.x>=118&&a.x<=135)}""")
                page.locator('#stop').click()
            if n==53:
                assert page.locator('#interactiveQuiz').is_visible()
                page.evaluate("document.querySelector('#viewMode').click()")
                page.wait_for_function("document.getElementById('aiAudio').src.includes('053-original.mp3') && document.getElementById('aiAudio').readyState>=1",timeout=8000)
                assert page.locator('#audioPlay').is_visible()
                page.evaluate("document.querySelector('#viewMode').click()")
                page.wait_for_function("document.getElementById('aiAudio').src.includes('/053.mp3') && document.getElementById('aiAudio').readyState>=1",timeout=8000)
                page.locator('#autoRead').click()
                page.locator('#audioPlay').click()
                page.wait_for_function("(()=>{const a=document.getElementById('aiAudio');return !a.paused&&Number.isFinite(a.duration)&&a.currentTime>0.1})()")
                page.evaluate("const a=document.getElementById('aiAudio');a.currentTime=a.duration-0.15")
                page.wait_for_function("document.getElementById('aiAudio').ended",timeout=5000)
                assert page.evaluate("window.storyIndex.current()") == 53
                assert page.locator('#interactiveQuiz').is_visible()
                page.locator('#autoRead').click()
            print('PASS page',n,flush=True)
        assert not errors,errors
        browser.close()
finally:
    server.terminate()
print('All 54 page audio controls, 19 playback/pause/resume/stop tests, quiz gate, P13 animation, and unchanged other-book offline assets PASS.')
