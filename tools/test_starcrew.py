"""Run with Chrome and chromedriver from the project root, in an isolated browser profile."""
from test_guozi_reader import QuietHandler, wd
from http.server import ThreadingHTTPServer
from shutil import which
from pathlib import Path
import time
import threading
import subprocess

def test(base, session):
    def post(path, **body):
        return wd("POST", "session/" + session + "/" + path, body)
    def js(code):
        return post("execute/sync", script="const by=id=>document.getElementById(id), click=id=>by(id).click(), a=by('aiAudio'), jump=n=>{by('pageNum').value=n;click('go')};" + code, args=[])
    def expect(code):
        assert js("return !!(" + code + ")"), code
    def wait(code, timeout=20):
        end=time.monotonic()+timeout
        while time.monotonic()<end:
            if js("return !!(" + code + ")"): return
            time.sleep(.1)
        raise AssertionError("Timed out: "+code+"; status: "+str(js("return [by('voiceStatus')?.textContent,a?.readyState,a?.error?.code,a?.hidden,a?.paused,a?.currentTime,a?.getAttribute('src')]")))
    def fit():
        expect("document.documentElement.scrollWidth <= innerWidth + 1")
        expect("by('next').getBoundingClientRect().right <= innerWidth + 1")
    def finish():
        wait("a.duration>0 && Number.isFinite(a.duration) && !a.paused && a.currentTime>0")
        # SimpleHTTPRequestHandler has no range support. Let actual MP3s finish.
        js("a.playbackRate=12")
    def viewport(width):
        post("goog/cdp/execute",cmd="Emulation.setDeviceMetricsOverride",
             params={"width":width,"height":852,"deviceScaleFactor":1,"mobile":width<1100})
    def action(name):
        js(f"""document.querySelector('[data-action="{name}"]').click()""")
    post("url",url=base+"/index.html")
    expect("by('books').children.length===3 && by('count').textContent.includes('3')")
    expect("by('books').textContent.includes('霧鎮') && by('books').textContent.includes('國字咒術師')")
    for width in [320,360,390,768,1024,1280]:
        viewport(width)
        expect("document.documentElement.scrollWidth<=innerWidth+1")
    js("by('books').lastElementChild.querySelector('button').click()")
    wait("by('pageTitle')?.textContent==='打嗝的鯨魚號' && by('pageImage')?.naturalWidth>0")
    expect("by('audioPlay').hidden && by('toc').children.length===11")
    js("document.querySelector('.begin').click()")
    expect("by('pageNum').value==='1' && by('autoRead').textContent==='連續播放：關'")
    for width in [320,360,390,768,1024,1280]:
        viewport(width)
        for n in [1,4,6,8,10]:
            js(f"jump({n})")
            fit()
            expect("by('textPage').scrollWidth<=by('textPage').clientWidth+1")
            js("click('viewMode');click('tocButton')")
            fit()
            expect("!by('toc').hidden && !by('vocabBox').hidden")
            js("click('viewMode');click('tocButton')")
    print("Shelf, cover, reading and interactive layouts at six widths OK",flush=True)
    js("jump(1);click('theme');click('viewMode');click('larger');by('vocabWords').firstElementChild.click()")
    expect("by('wordDialog').open && by('zhuyin').textContent")
    js("click('closeWord');click('viewMode');click('audioPlay')")
    wait("!a.hidden && !a.paused && a.currentTime>0")
    js("a.pause()")
    wait("by('voiceStatus').textContent.includes('暫停')")
    js("a.play()")
    finish()
    wait("a.ended")
    expect("by('pageNum').value==='1'")
    js("click('autoRead');click('audioPlay')")
    for n in range(1,11):
        wait(f"by('pageNum').value==='{n}' && !a.paused && a.currentTime>0 && a.currentSrc.includes('/{n:03}.mp3')")
        wait("by('pageImage').naturalWidth>0")
        print("Now playing",n,js("return [by('pageTitle').textContent, a.duration]"),flush=True)
        finish()
        if n not in (4,6,8,10):
            continue
        wait("a.ended")
        expect(f"by('pageNum').value==='{n}'")
        if n==10: break
        expect("!by('challenge').hidden && by('voiceStatus').textContent.includes('維修任務')")
        action('hint')
        expect("!document.querySelector('#challenge .help').hidden")
        if n==4:
            action("16")
            expect("document.querySelector('.result').textContent.includes('太短')")
            action("24")
            expect("document.querySelector('.result').textContent.includes('打滑')")
            action("19")
        if n==6:
            action("two")
            expect("document.querySelector('.send-left') && !document.querySelector('.solved')")
            action("three")
            expect("document.querySelector('.send-right') && document.querySelectorAll('.spin').length===2")
        if n==8:
            action("advance")
            expect("!document.querySelector('.solved')")
            action("lift")
            action("advance")
            expect("by('challenge').querySelector('svg').textContent.includes('23 / 24')")
            action("advance")
            expect("by('challenge').querySelector('svg').textContent.includes('24 / 24')")
        expect("document.querySelector('.solved') && document.querySelector('.work-award').textContent.includes('★')")
        js("click('next')")
    expect("by('voiceStatus').textContent.includes('第一章朗讀完畢')")
    js("click('inventory')")
    wait("by('modal').open && by('modal').querySelector('img')?.naturalWidth>0")
    expect("by('modal').querySelectorAll('.badge.earned').length===3")
    js("click('close');click('next')")
    wait("by('books')?.textContent.includes('10 / 10 頁 · 徽章 3/3')")
    js("by('books').lastElementChild.querySelector('button').click()")
    wait("by('pageNum')?.value==='10'")
    expect("by('inventory').textContent.includes('3/3') && document.body.classList.contains('day')")
    js("click('inventory');document.querySelector('.badge').click()")
    expect("by('pageNum').value==='4'")
    js("click('audioPlay');click('next')")
    expect("a.paused && a.hidden && by('pageNum').value==='5'")
    print("Ten actual recordings, auto-advance, three tasks, badges, stop and resume OK",flush=True)

if __name__ == "__main__":
    assert Path("starcrew.html").is_file()
    with ThreadingHTTPServer(("127.0.0.1",0),QuietHandler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        driver=subprocess.Popen([which("chromedriver"),"--port=9515"])
        sid=None
        try:
            for i in range(60):
                try:
                    wd("GET","status")
                    break
                except OSError: time.sleep(.1)
            options={"args":["--headless=new","--mute-audio","--disable-dev-shm-usage","--autoplay-policy=no-user-gesture-required"]}
            sid=wd("POST","session",{"capabilities":{"alwaysMatch":{"browserName":"chrome","goog:chromeOptions":options}}})["sessionId"]
            test(f"http://127.0.0.1:{server.server_port}",sid)
        finally:
            if sid: wd("DELETE","session/"+sid)
            driver.terminate()
            server.shutdown()
