"""Run from repo root with Chrome and chromedriver on PATH. No cloud calls or speech synthesis."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
import subprocess
import threading
import time
from urllib.request import urlopen, Request
from urllib.error import HTTPError

def wd(method, path, payload=None):
    url = "http://127.0.0.1:9515/" + path
    data = None if payload is None else json.dumps(payload).encode()
    req = Request(url, data, {"Content-Type":"application/json"}, method=method)
    try:
        with urlopen(req, timeout=45) as res:
            return json.load(res)["value"]
    except HTTPError as e:
        raise RuntimeError(json.load(e)["value"]["message"][:250]) from None

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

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
    post("url",url=base+"/index.html#mist/4")
    expect("by('pageNum').value==='4' && by('bookTitle').textContent.includes('霧鎮')")
    reference=js("return [...document.querySelectorAll('.read-tools button:not([hidden])')].map(b=>b.textContent)")
    post("url",url=base+"/guozi_s1_full_color.html")
    wait("document.body.classList.contains('r-active') && by('toc').querySelectorAll('details').length===8")
    expect("by('pageNum').value==='' && by('prev').disabled && by('audioPlay').hidden")
    js("click('next')")
    expect("by('chapter').textContent.includes('扉頁')")
    js("click('next')")
    wait("by('pageImage').naturalWidth > 0")
    expect("by('pageNum').value==='1' && !a.controls && by('speed').value==='1' && a.hidden && by('speak').hidden")
    buttons=js("return [...document.querySelectorAll('.read-tools button:not([hidden])')].map(b=>b.textContent)")
    assert all(text in buttons for text in reference), (reference,buttons)
    assert "連續播放：關" in buttons
    print("Matched Mist controls",reference,flush=True)
    for width,height in [(1152,850),(820,1180),(390,844),(360,800),(320,680),(390,844)]:
        post("goog/cdp/execute",cmd="Emulation.setDeviceMetricsOverride",params={"width":width,"height":height,"deviceScaleFactor":1,"mobile":True})
        fit()
        js("click('viewMode');click('tocButton')")
        expect("!by('toc').hidden && by('readerBody').classList.contains('text-mode')")
        fit()
        js("click('viewMode');click('tocButton')")
    print("Responsive layout and text mode OK", flush=True)
    js("click('characters')")
    wait("by('modal').open && by('modal').querySelector('img').naturalWidth>0")
    js("click('close');click('viewMode');click('larger');click('theme');by('vocabWords').firstElementChild.click()")
    expect("by('wordDialog').open && by('meaning').textContent")
    js("click('closeWord');click('viewMode');click('audioPlay')")
    wait("!a.hidden && !a.paused && a.currentTime>0 && a.src.includes('/001.mp3')")
    js("a.pause()")
    wait("by('voiceStatus').textContent.includes('暫停')")
    js("a.play()")
    finish()
    wait("a.ended")
    expect("by('pageNum').value==='1'")
    js("click('autoRead');click('audioPlay')")
    finish()
    wait("by('pageNum').value==='2' && a.currentTime>0 && !a.paused")
    js("click('stop')")
    expect("a.paused && a.hidden && !a.hasAttribute('src')")
    print("Real MP3 play/pause/resume/single/continuous/stop OK", flush=True)
    js("click('tocButton');by('toc').querySelectorAll('details')[1].querySelector('summary').click();by('toc').querySelectorAll('[data-opening]')[1].click()")
    expect("by('toc').hidden && by('pageNum').value==='11' && by('chapter').textContent.includes('扉頁')")
    js("click('prev');click('audioPlay')")
    finish()
    wait("by('chapter').textContent.includes('扉頁')")
    wait("by('pageNum').value==='11' && !a.paused && a.currentTime>0")
    js("jump(10);click('audioPlay')")
    finish()
    wait("by('chapter').textContent.includes('扉頁')")
    js("click('stop')")
    time.sleep(2.7)
    expect("by('chapter').textContent.includes('扉頁') && a.paused")
    print("Chapter transition and cancellation OK",flush=True)
    gate=js("return JSON.parse(by('bookdata').textContent).chapters.flatMap(c=>c.pages).find(p=>p.interaction && p.id%10).id")
    js(f"jump({gate});click('audioPlay')")
    finish()
    wait("a.ended && by('voiceStatus').textContent.includes('互動關卡')")
    expect(f"Number(by('pageNum').value)==={gate} && !by('challenge').hidden")
    js("document.querySelector('.hint-toggle').click();document.querySelector('.option').click();click('inventory')")
    expect("by('modal').open && !document.querySelector('.feedback').hidden && !document.querySelector('.hint-text').hidden")
    js("click('close');click('next')")
    wait(f"Number(by('pageNum').value)==={gate+1} && !a.paused && a.currentTime>0")
    js(f"jump({gate});")
    post("refresh")
    expect("document.querySelector('.option.chosen') && document.body.classList.contains('day') && by('autoRead').getAttribute('aria-pressed')==='false'")
    rendered=js("""
        let count=0, gates=0;
        for(let i=1;i<=80;i++){
          jump(i);
          if(by('pageTitle').textContent && !by('audioPlay').hidden &&
            by('pageImage').getAttribute('src').startsWith('data:image/') &&
            by('paragraphs').textContent.trim()) count++;
          if(by('challenge').querySelector('.option')) gates++;
        }
        return [count,gates];
        """)
    assert rendered==[80,17], rendered
    print("80 illustrated pages and 17 interactions OK",flush=True)
    js("jump(80);click('autoRead');click('audioPlay')")
    finish()
    wait("a.ended && by('voiceStatus').textContent.includes('第一季朗讀完畢')")
    expect("by('pageNum').value==='80'")
    js("click('next')")
    wait("by('library') && !by('library').hidden")
    expect("by('books').textContent.includes('80 / 80')")
    print("Challenge/continue, answer and position restore, ending and shelf OK",flush=True)

if __name__ == "__main__":
    assert Path("guozi_s1_full_color.html").is_file()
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
