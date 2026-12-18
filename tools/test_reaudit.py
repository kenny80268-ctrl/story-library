"""Read-only browser verification of the updated offline pack and targeted MP3s."""
from pathlib import Path
import os,threading,json
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];os.chdir(ROOT)
manifest=json.loads(Path('offline-library.json').read_text())
release=json.loads(Path('reaudit-release.json').read_text())
assert manifest['version']==release['after']
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1024,'height':768},has_touch=True)
    page.set_default_timeout(20000)
    page.goto(base)
    page.wait_for_selector('#c-rack button[data-book=mist]')
    total=page.locator('#c-rack .slot').count();assert total>=7,total
    page.locator('#c-query').fill('霧鎮');page.wait_for_function("()=>document.querySelectorAll('#c-rack .slot').length===1")
    page.reload();page.wait_for_selector('#c-rack button[data-book=mist]')
    assert page.locator('#c-query').input_value()=='' and page.locator('#c-rack .slot').count()==total
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='available'")
    page.evaluate("()=>document.querySelector('#packAction').click()")
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='ready'",timeout=180000)
    page.context.set_offline(True)
    page.reload();page.wait_for_selector('#c-rack button[data-book=mist]')
    page.goto(base+'#mist/14')
    page.wait_for_function("()=>document.querySelector('#pageNum').value==='14'")
    page.click('[data-mode=live]')
    page.click('#audioPlay')
    page.wait_for_function("()=>aiAudio.currentTime>.15 && aiAudio.duration>5 && !aiAudio.paused")
    assert page.evaluate("()=>new URL(aiAudio.src).pathname.endsWith('/mist/audio/014.mp3')")
    page.evaluate("()=>aiAudio.pause()")
    # Check phrase-specific actual offline MP3 bytes, using the same canonical
    # reader URL that is handled by the offline worker.
    for b,k in [('mist','014'),('guozi-s2','024')]:
        p=f'books/{b}/audio/{k}.mp3'
        sha=manifest['files'][p][1]
        got=page.evaluate("""async ({p,sha})=>{const r=await fetch(p+'?v='+sha.slice(0,16));
          if(!r.ok)throw Error(r.status);const bytes=await r.arrayBuffer();
          return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('')}""",{'p':p,'sha':sha})
        assert got==sha,(p,got,sha)
    print('PASS offline Mist page 14, exact MP3 hashes and search reset',flush=True)
    page.goto(base+'guozi-s2.html')
    page.wait_for_function("()=>window.storyIndex")
    page.evaluate("()=>window.storyIndex.go(24)")
    page.click('[data-mode=live]')
    page.click('#audioPlay')
    page.wait_for_function("()=>aiAudio.currentTime>.15 && aiAudio.duration>5 && !aiAudio.paused")
    assert page.evaluate("()=>new URL(aiAudio.src).pathname.endsWith('/024.mp3')")
    assert page.evaluate("""()=>{const x=window.CLOUD_AUDIO["24"]["024"];return Math.abs(aiAudio.duration-x.duration)<.2}""")
    page.locator('#paragraphs .z-phrase').last.click()
    page.wait_for_function("()=>!!document.querySelector('#paragraphs .z-current')")
    print('PASS Season II page 24 offline playback and sentence seeking',flush=True)
    browser.close()
server.shutdown()
