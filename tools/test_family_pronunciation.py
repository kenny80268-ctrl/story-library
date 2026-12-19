import json, threading, os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];os.chdir(root)
release=json.loads(Path('family-pronunciation-release.json').read_text())
manifest=json.loads(Path('offline-library.json').read_text())
assert manifest['version']==release['after']
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True,args=['--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.goto(base)
    for x in release['results']:
        result=page.evaluate("""async x=>{
          const response=await fetch(x.path+'?v='+x.sha256.slice(0,16));
          if(!response.ok) throw Error(response.status);
          const bytes=await response.arrayBuffer();
          const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
          const a=new Audio(URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})));
          await a.play();
          await new Promise((resolve,reject)=>{setTimeout(resolve,350);a.onerror=reject});
          const info={sha,duration:a.duration,time:a.currentTime};a.pause();URL.revokeObjectURL(a.src);return info;
        }""",x)
        assert result['sha']==x['sha256'] and abs(result['duration']-x['seconds'])<.2 and result['time']>.05,(x,result)
        print('PASS browser audio',x['path'],flush=True)
    # Verify all six readers retain their existing entry point and load successfully.
    for filename in ('guozi_s1_full_color.html','guozi-s2.html','starcrew.html','island.html','dino.html','zero.html'):
        page.goto(base+filename)
        page.wait_for_load_state('load')
        assert page.locator('body').inner_text().strip(),filename
        print('PASS reader loads',filename,flush=True)
    browser.close()
server.shutdown()
