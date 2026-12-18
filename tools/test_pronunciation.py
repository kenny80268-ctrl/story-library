"""Release checks for corrected audio, browser search, and offline playback."""
from pathlib import Path
import json,os,re,subprocess,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];os.chdir(ROOT)
plan=json.loads(Path('pronunciation-plan.json').read_text())
result=json.loads(Path('pronunciation-results.json').read_text())
assert len(result)==sum(len(v['tracks']) for v in plan.values())
for r in result:
    p=Path(r['path']);assert p.is_file()
    seconds=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nokey=1:noprint_wrappers=1',str(p)]))
    assert abs(seconds-r['seconds'])<.2,(p,seconds,r['seconds'])
print('PASS',len(result),'audio tracks with valid duration',flush=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1366,'height':940},has_touch=True)
    page.set_default_timeout(15000)
    for w,h in [(1366,940),(820,1180),(1024,768),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        page.goto(base)
        page.wait_for_selector('#c-rack button[data-book=mist]')
        total=page.locator('#c-rack .slot').count()
        assert total>=7,total
        query=page.locator('#c-query')
        query.fill('霧鎮')
        page.wait_for_function("()=>document.querySelectorAll('#c-rack .slot').length===1")
        page.reload()
        page.wait_for_selector('#c-rack button[data-book=mist]')
        assert query.input_value()=='' and page.locator('#c-rack .slot').count()==total
        query.fill('霧鎮')
        page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:false}))")
        assert query.input_value()=='' and page.locator('#c-rack .slot').count()==total
        print('PASS search reset and all shelf books',w,h,flush=True)
    page.set_viewport_size({'width':1024,'height':768})
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='available'")
    page.evaluate("()=>document.querySelector('#packAction').click()")
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='ready'",timeout=150000)
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector('#c-rack button[data-book=mist]')
    page.goto(base+'guozi-s2.html')
    page.wait_for_function("()=>window.storyIndex")
    page.evaluate("()=>window.storyIndex.go(5)")
    page.click('[data-mode=live]')
    page.click('#audioPlay')
    page.wait_for_function("()=>aiAudio.currentTime>.15 && aiAudio.duration>5 && !aiAudio.paused")
    assert page.evaluate("()=>new URL(aiAudio.src).pathname.endsWith('/005.mp3')")
    assert page.evaluate("""()=>{const x=window.CLOUD_AUDIO["5"]["005"];return Math.abs(aiAudio.duration-x.duration)<.2}""")
    page.locator('#paragraphs .z-phrase').last.click()
    page.wait_for_function("()=>!!document.querySelector('#paragraphs .z-current')")
    print('PASS entire offline download, corrected Season II MP3 and sentence seeking',flush=True)
    browser.close()
server.shutdown()
