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
        js("a.playbackRate=15")
    def viewport(width):
        post("goog/cdp/execute",cmd="Emulation.setDeviceMetricsOverride",
             params={"width":width,"height":852,"deviceScaleFactor":1,"mobile":width<1100})
    post("url",url=base+"/index.html")
    wait("by('books')?.children.length===5")
    card="document.querySelector('[data-book=island]')"
    js("localStorage.setItem('story-starcrew-01', JSON.stringify({page:11,medals:{belt:true}}))")
    js(card+".querySelector('.primary').click()")
    wait("by('pageTitle')?.textContent==='海螺裡的約定' && by('pageImage')?.naturalWidth>0")
    expect("by('toc').querySelectorAll('button').length===81 && by('toc').querySelectorAll('details').length===8")
    js("click('next')")
    for width in [320,360,390,640,768,820,1024,1280]:
        viewport(width)
        for n in [1,4,6,25,42,67,76,79]:
            js(f"jump({n})")
            fit()
            expect("by('plate').clientWidth>200 && by('pageImage').clientWidth>by('plate').clientWidth*4")
            expect("by('textPage').scrollWidth<=by('textPage').clientWidth+1")
        js("click('inventory')")
        expect("by('modal').open && by('modal').scrollWidth<=by('modal').clientWidth+1")
        js("click('close');click('viewMode');click('tocButton')")
        fit()
        expect("!by('toc').hidden && !by('vocabBox').hidden")
        js("click('viewMode');click('tocButton')")
    print("Five shelf cards, cover and reading controls at eight widths OK",flush=True)
    viewport(390)
    js("jump(1);document.querySelector('.inline-word').click()")
    expect("by('wordDialog').open && by('meaning').textContent")
    js("click('closeWord');jump(3);click('autoRead');click('audioPlay')")
    finish()
    wait("by('pageNum').value==='4' && a.currentTime>0")
    finish()
    wait("a.ended && by('voiceStatus').textContent.includes('海島任務')")
    js("click('next')")
    wait("by('pageNum').value==='5' && !a.paused && a.currentTime>0")
    js("click('stop');click('autoRead')")
    print("Real playback and auto-advance stopped at a mission and resumed OK",flush=True)
    js("""window.audioCheck=[];window.audioFail='';
       (async()=>{
        const ctx=new AudioContext();
        try{
          for(let n=1;n<=82;n++){
            const r=await fetch('books/island/audio/'+String(n).padStart(3,'0')+'.mp3');
            if(!r.ok)throw Error(n);
            const sound=await ctx.decodeAudioData(await r.arrayBuffer());
            if(sound.duration<2)throw Error('short track '+n);
            audioCheck.push(sound.duration);
          }
        }catch(e){window.audioFail=String(e)}finally{ctx.close()}
       })()""")
    poses=set()
    for n in range(1,81):
        js(f"jump({n})")
        wait("by('pageImage').complete && by('pageImage').naturalWidth>1000")
        expect("!by('audioPlay').hidden && by('paragraphs').textContent && by('vocabWords').textContent")
        pos=js("""const a1=by('pageImage').getBoundingClientRect(),p=by('plate').getBoundingClientRect();
          return [by('pageImage').src,Math.round((p.x-a1.x)/p.width),Math.round((p.y-a1.y)/p.height)]""")
        poses.add(tuple(pos))
    assert len(poses)==80, len(poses)
    wait("window.audioFail || window.audioCheck.length===82",60)
    assert not js("return window.audioFail")
    print("80 distinct frames and 82 decoded MP3s. Minutes by ending:",js("return audioCheck.slice(79).map(s=>((s+audioCheck.slice(0,79).reduce((x,y)=>x+y,0))/60).toFixed(2))"),flush=True)
    def new_run():
        js("document.querySelector('#challenge .primary').click();click('stay')")
        expect("by('pageNum').value==='80'")
        js("document.querySelector('#challenge .primary').click();click('sail')")
        expect("by('pageNum').value==='1' && by('inventory').textContent.includes('0/24')")
    new_run()
    key="JSON.parse(localStorage.getItem('story-island-100-v1')).adventure"
    solves={6:'0100',13:'021',25:'00122',36:'021',42:'120',54:'2002',67:'011222',76:'012'}
    choices=[4,7,14,19,24,30,33,39,43,48,52,56,61,69,71,74]
    js("jump(6);document.querySelector('[data-key]').click();document.querySelector('.work-options button').click()")
    expect("!document.querySelector('#challenge .result')")
    for n in sorted([*choices,*solves]):
        js(f"jump({n})")
        if n in solves:
            for k in solves[n]:
                js(f"""document.querySelector('[data-key="{k}"]').click()""")
        else:
            js("document.querySelector('[data-pick=\"0\"]').click()")
        assert js("return !!document.querySelector('#challenge .result.solved')"), (n, js("return by('challenge').innerText"))
        assert str(n) in js("return "+key+".solved"), n
    expect("by('inventory').textContent.includes('24/24')")
    js("click('inventory');document.querySelector('[data-build]').click();document.querySelector('[data-build]').click();click('close')")
    expect(key+".levels[0]===2")
    before=js('return '+key)
    post('refresh')
    wait("by('pageNum')?.value==='76'")
    js("jump(4);jump(25);jump(67);jump(76)")
    assert js('return '+key)==before
    for path,title in enumerate(['窗邊的小旅館','長出一座島的窗臺','地圖外的第一站']):
        if path:
            new_run()
            js(f"""jump(4);document.querySelector('[data-pick="{path}"]').click()""")
        js("jump(80);click('audioPlay')")
        wait("!a.paused && a.currentTime>0")
        expect(f"by('pageTitle').textContent==='{title}' && a.src.includes('/0{80+path}.mp3')")
        js("click('stop')")
        assert js('return '+key+'.endings.length')==path+1
    print('All 24 activities, building, no double rewards, saved replay and all voiced endings OK',flush=True)
    js("click('theme');click('back')")
    wait("by('books')?.textContent.includes('結局 3/3')")
    js(card+".querySelector('.reread').click()")
    wait("by('pageTitle')?.textContent==='海螺裡的約定'")
    expect(key+".endings.length===3")
    js("click('back')")
    wait("by('books')?.textContent.includes('結局 3/3')")
    js(card+".querySelector('.reset').click();click('cancelReset')")
    expect(key+".endings.length===3")
    js(card+".querySelector('.reset').click();click('confirmReset')")
    expect("Object.keys("+key+").length===0 && JSON.parse(localStorage.getItem('story-reading-v2')).theme==='day'")
    expect("JSON.parse(localStorage.getItem('story-starcrew-01')).medals.belt")
    print('Reread, cancellation, reset isolation and preference retention OK',flush=True)

if __name__ == "__main__":
    assert Path("island.html").is_file()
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
