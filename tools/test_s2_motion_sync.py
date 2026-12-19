import json, os, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];os.chdir(root)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/guozi-s2.html'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True,args=['--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={'width':1360,'height':850})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base)
    page.wait_for_function("()=>window.storyIndex&&window.ReaderUI")
    page.locator('[data-mode=live]').click()
    # Every story page plus cover and chapter openers is motionless before play.
    for n in range(81):
        page.evaluate("n=>window.storyIndex.go(n,false)",n)
        page.wait_for_function("()=>document.querySelector('#pageImage').complete")
        assert page.evaluate("()=>document.querySelector('#kinetic').hidden && document.querySelector('#aiAudio').paused && !document.querySelector('#artFrame').classList.contains('turn')"),n
        if n%10==1:
            page.evaluate("n=>window.storyIndex.go(n,true)",n)
            assert page.evaluate("()=>document.querySelector('#kinetic').hidden && document.querySelector('#aiAudio').paused")
    print('PASS 80 story pages, 8 openers, cover stay still before playback',flush=True)
    # Verify full actual text anchor mapping and every effect in the canvas.
    out=page.evaluate("""()=>{
      const src=window.CLOUD_BOOK.pages;
      const results=[];
      for(let n=1;n<=80;n++){
        const canvas=document.createElement('canvas');canvas.width=960;canvas.height=960;
        const rows=[{text:src[n-1].title},...src[n-1].p.flatMap(p=>[...p.matchAll(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu)].map(m=>({text:m[0]}))),{text:'完全無關的測試句子'},{text:'雞飛狗跳',question:true}];
        const draw=window.cloudScore(canvas,n,src[n-1].word,rows);
        if(draw(2,-1,.5,2)||draw(2,0,.5,2)||draw(2,rows.length-1,.5,2)||draw(2,rows.length-2,.5,2))throw Error('Unexpected cue on page '+n);
        let matched=0;
        rows.slice(1,-2).forEach((p,i)=>{if(draw(2,i+1,1,2)){matched++;draw(2,i+1,.3,2);draw(2,i+1,1.8,2)}});
        results.push(matched);
      }
      return results
    }""")
    assert sum(out)>=70 and sum(x>0 for x in out)>=60,out
    print('PASS full 80-page sentence cue rendering:',sum(out),'actual matching sentences,',sum(x>0 for x in out),'pages with targeted effects',flush=True)
    # Test real recordings: seek to matching sentence, pause, resume, seek to title,
    # stop, and page turn. No simulation of the playing event.
    for n,anchor in [(6,'門頂叮叮叮叮亮了四下'),(32,'竟沿著瀑布往上爬'),(44,'橋邊的雨從腳下飛上來'),(80,'魚乾長了兩片紙翅膀')]:
        page.evaluate("n=>window.storyIndex.go(n,false)",n)
        page.wait_for_function("()=>document.querySelector('#pageImage').complete&&document.querySelector('#pageImage').naturalWidth")
        page.locator('#audioPlay').click()
        page.wait_for_function("()=>{let a=document.querySelector('#aiAudio');return a.currentTime>.05&&!a.paused}")
        page.evaluate("""([n,anchor])=>{
          const p=window.CLOUD_BOOK.pages[n-1],rows=p.p.flatMap(p=>[...p.matchAll(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu)].map(m=>m[0]));
          const i=rows.findIndex(s=>s.includes(anchor))+1;
          if(i<1)throw Error(anchor);
          const cues=window.CLOUD_AUDIO[n][String(n).padStart(3,'0')].cues;
          document.querySelector('#aiAudio').currentTime=cues[i]+.3;
        }""",[n,anchor])
        page.wait_for_function("()=>!document.querySelector('#kinetic').hidden")
        page.locator('#audioPlay').click()
        page.wait_for_function("()=>document.querySelector('#aiAudio').paused")
        frame=page.evaluate("()=>document.querySelector('#kinetic').toDataURL()")
        page.wait_for_timeout(350)
        assert frame==page.evaluate("()=>document.querySelector('#kinetic').toDataURL()"),n
        page.locator('#audioPlay').click()
        page.wait_for_function("()=>!document.querySelector('#aiAudio').paused")
        page.evaluate("()=>document.querySelector('#aiAudio').currentTime=0")
        page.wait_for_function("()=>document.querySelector('#kinetic').hidden")
        page.locator('#stop').click()
        assert page.evaluate("()=>document.querySelector('#kinetic').hidden&&document.querySelector('#aiAudio').paused")
        page.evaluate("n=>window.storyIndex.go(n,false)",max(1,n-1))
        assert page.evaluate("()=>document.querySelector('#kinetic').hidden&&document.querySelector('#aiAudio').paused")
        print('PASS real narrated cue, pause, resume, title/stop/page turn',n,flush=True)
    assert not errors,errors
    browser.close()
server.shutdown()
