import os, re, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];os.chdir(root)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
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
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/guozi-s2.html'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True,args=['--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={'width':1360,'height':850})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(base)
    page.wait_for_function("()=>window.storyIndex&&window.ReaderUI")
    page.locator('[data-mode=live]').click()
    # Every story page plus cover and chapter openers is motionless before play.
    for n in range(81):
        page.evaluate("n=>window.storyIndex.go(n,false)",n)
        page.wait_for_function("()=>document.querySelector('#pageImage').complete")
        assert page.evaluate("()=>document.querySelector('#kinetic').hidden && !document.querySelector('#pageImage').style.transform && document.querySelector('#aiAudio').paused && !document.querySelector('#artFrame').classList.contains('turn')"),n
        if n%10==1:
            page.evaluate("n=>window.storyIndex.go(n,true)",n)
            assert page.evaluate("()=>document.querySelector('#kinetic').hidden && !document.querySelector('#pageImage').style.transform && document.querySelector('#aiAudio').paused")
    print('PASS 80 story pages, 8 openers, cover stay still before playback',flush=True)
    # Verify full actual text anchor mapping and every effect in the canvas.
    out,samples=page.evaluate("""()=>{
      const src=window.CLOUD_BOOK.pages;
      const results=[],samples=[];
      for(let n=1;n<=80;n++){
        const canvas=document.createElement('canvas');canvas.width=960;canvas.height=960;
        const rows=[{text:src[n-1].title},...src[n-1].p.flatMap(p=>[...p.matchAll(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu)].map(m=>({text:m[0]}))),{text:'完全無關的測試句子'},{text:'雞飛狗跳',question:true}];
        const draw=window.cloudScore(canvas,n,src[n-1].word,rows);
        if(draw(2,-1,.5,2)||draw(2,0,.5,2)||draw(2,rows.length-1,.5,2)||draw(2,rows.length-2,.5,2))throw Error('Unexpected cue on page '+n);
        const track=window.CLOUD_AUDIO[n][String(n).padStart(3,'0')];
        let matched=0, best=0, sample=0;
        
        rows.slice(1,-2).forEach((p,i)=>{
          const start=track.cues[i+1], span=(track.cues[i+2]??track.duration)-start;
          const rendered=[.02,.12,.25,.33,.46,.56,.63,.76,.89,.98].map(f=>draw(start+span*f,i+1,span*f,span));
          if(rendered.some(Boolean))matched++;
          if(rendered[5]&&span>best){best=span;sample=start+.56*span}
        });
        if(!sample)throw Error('No playable example on page '+n);
        samples.push(sample);
        results.push(matched);
      }
      return [results,samples]
    }""")
    assert sum(out)>=390 and min(out)>=3,out
    print('PASS full 80-page sentence cue rendering:',sum(out),'actual matching sentences,',sum(x>0 for x in out),'pages with targeted effects',flush=True)
    # For each MP3, use the real transport and verify the effect is visible
    # during a matched line. Changing page during playback must clear both layers.
    for n,sec in enumerate(samples,1):
        page.evaluate("n=>window.storyIndex.go(n,false)",n)
        assert page.evaluate("()=>document.querySelector('#kinetic').hidden&&!document.querySelector('#pageImage').style.transform&&document.querySelector('#aiAudio').paused"),n
        page.locator('#audioPlay').click()
        page.wait_for_function("()=>{const a=document.querySelector('#aiAudio');return !a.paused&&a.currentTime>.02}")
        page.evaluate("t=>{document.querySelector('#aiAudio').currentTime=t}",sec)
        page.wait_for_function("""t=>{
          const a=document.querySelector('#aiAudio');
          return !a.paused&&!a.seeking&&a.currentTime>=t-.02&&!document.querySelector('#kinetic').hidden&&!!document.querySelector('#pageImage').style.transform
        }""",arg=sec)
        assert page.evaluate("t=>document.querySelector('#aiAudio').currentTime-t<1",sec),n
        if n%10==0: print('PASS original recording and rendered action up to page',n,flush=True)
    page.evaluate("()=>window.storyIndex.go(27,false)")
    page.locator('#paragraphs .z-phrase').filter(has_text='小蛙化成').first.click()
    page.wait_for_function("()=>!document.querySelector('#kinetic').hidden && !document.querySelector('#aiAudio').paused")
    assert '小蛙化成' in ''.join(page.locator('#paragraphs .z-current').all_text_contents())
    page.locator('#stop').click()
    print('PASS direct sentence replay on page 27',flush=True)
    # Test real recordings: seek to matching sentence, pause, resume, seek to title,
    # stop, and page turn. No simulation of the playing event.
    for n,anchor in [(1,'金色信封，正鼓著肚子'),(13,'一隻白兔從畫紙蹦出'),(24,'小蛙鼓起兩邊臉頰'),(58,'大漩渦'),(73,'一盞接一盞的橘光'),(6,'門頂叮叮叮叮亮了四下'),(32,'竟沿著瀑布往上爬'),(44,'橋邊的雨從腳下飛上來'),(80,'魚乾長了兩片紙翅膀')]:
        page.evaluate("n=>window.storyIndex.go(n,false)",n)
        page.wait_for_function("()=>document.querySelector('#pageImage').complete&&document.querySelector('#pageImage').naturalWidth")
        page.locator('#audioPlay').click()
        page.wait_for_function("()=>{let a=document.querySelector('#aiAudio');return a.currentTime>.05&&!a.paused}")
        page.evaluate("""([n,anchor])=>{
          const p=window.CLOUD_BOOK.pages[n-1],rows=p.p.flatMap(p=>[...p.matchAll(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu)].map(m=>m[0]));
          const i=rows.findIndex(s=>s.includes(anchor))+1;
          if(i<1)throw Error(anchor);
          const cues=window.CLOUD_AUDIO[n][String(n).padStart(3,'0')].cues;
          document.querySelector('#aiAudio').currentTime=cues[i]+.43*((cues[i+1]||window.CLOUD_AUDIO[n][String(n).padStart(3,'0')].duration)-cues[i]);
        }""",[n,anchor])
        page.wait_for_function("()=>!document.querySelector('#kinetic').hidden && !!document.querySelector('#pageImage').style.transform")
        before=page.evaluate("()=>document.querySelector('#pageImage').style.transform")
        page.wait_for_timeout(190)
        assert before!=page.evaluate("()=>document.querySelector('#pageImage').style.transform"),n
        page.locator('#audioPlay').click()
        page.wait_for_function("()=>document.querySelector('#aiAudio').paused")
        paused=page.evaluate("()=>document.querySelector('#pageImage').style.transform")
        frame=page.evaluate("()=>document.querySelector('#kinetic').toDataURL()")
        if os.getenv("S2_SHOTS"):page.locator('#artFrame').screenshot(path=os.environ["S2_SHOTS"]+'/page-'+str(n)+'.png')
        page.wait_for_timeout(350)
        assert paused==page.evaluate("()=>document.querySelector('#pageImage').style.transform"),n
        assert frame==page.evaluate("()=>document.querySelector('#kinetic').toDataURL()"),n
        page.locator('#audioPlay').click()
        page.wait_for_function("()=>!document.querySelector('#aiAudio').paused")
        page.evaluate("()=>document.querySelector('#aiAudio').currentTime=0")
        page.wait_for_function("()=>document.querySelector('#kinetic').hidden")
        page.wait_for_function("()=>!!document.querySelector('#pageImage').style.transform")
        page.locator('#speed').select_option('1.5')
        page.wait_for_function("()=>document.querySelector('#aiAudio').playbackRate===1.5")
        for mode in ['eco','still']:
            page.locator('[data-mode='+mode+']').click()
            assert page.evaluate("()=>document.querySelector('#kinetic').hidden&&!document.querySelector('#pageImage').style.transform")
        page.locator('[data-mode=live]').click()
        page.wait_for_function("()=>!!document.querySelector('#pageImage').style.transform")
        page.locator('#speed').select_option('1')
        page.locator('#stop').click()
        assert page.evaluate("()=>document.querySelector('#kinetic').hidden&&!document.querySelector('#pageImage').style.transform&&document.querySelector('#aiAudio').paused")
        page.evaluate("n=>window.storyIndex.go(n,false)",max(1,n-1))
        assert page.evaluate("()=>document.querySelector('#kinetic').hidden&&!document.querySelector('#pageImage').style.transform&&document.querySelector('#aiAudio').paused")
        print('PASS real audio, camera, pause, resume, seek, 1.5x, eco, still, stop, page turn',n,flush=True)
    assert not errors,errors
    browser.close()
server.shutdown()
