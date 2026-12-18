"""Check a fresh throwaway profile without contacting external services."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import os,threading
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1366,'height':940},has_touch=True)
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    slot='#c-rack button[data-book=mist]'
    def loaded(selector,name='cover.webp'):
        page.wait_for_function("""([q,n])=>{const i=document.querySelector(q);
          return i && i.complete && i.naturalWidth && i.src.endsWith('books/mist/'+n)}""",arg=[selector,name])
        image=page.locator(selector)
        assert image.is_visible(),selector
        if name=='cover.webp':
            assert image.evaluate('(i)=>[i.naturalWidth,i.naturalHeight]')==[1024,1536]
    def size(q):
        r=page.locator(q).bounding_box()
        return (round(r['width'],1),round(r['height'],1))
    def check_open():
        loaded('#pageImage')
        w,h=size('#pageImage')
        assert abs(w/h-2/3)<.005 and w>120
        assert ('阿洛' in page.locator('#pageImage').get_attribute('alt'))
        bounds=page.evaluate("""()=>{const i=document.querySelector('#pageImage'),a=i.getBoundingClientRect(),b=i.parentElement.getBoundingClientRect();
        return ['top','bottom','left','right'].map(k=>Math.abs(a[k]-b[k]))}""")
        assert max(bounds)<1.1,bounds
        assert page.locator('#openMystery').is_visible()
        assert page.input_value('#pageNum')=='1'
    def detail():
        page.click(slot)
        loaded('#c-big')
        assert page.locator('#c-title').inner_text()=='霧鎮怪奇事件簿'
    page.goto(base)
    loaded(slot+' img')
    assert page.locator('#c-rack .slot').count()==8
    for w,h in [(1366,940),(1180,820),(1024,768),(820,1180),(768,1024),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(260)
        loaded(slot+' img')
        s=size(slot+' img')
        ref=size('#c-rack button[data-book=zero] img')
        assert max(abs(x-y) for x,y in zip(s,ref))<0.5,(w,s,ref)
        assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1')
        detail()
        page.click('#c-dismiss')
        print('PASS shelf and details',w,h,s,flush=True)
    page.set_viewport_size({'width':1024,'height':768})
    detail()
    page.click('#c-open')
    for w,h in [(1024,768),(820,1180),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(220)
        check_open()
        print('PASS full jacket',w,h,size('#pageImage'),flush=True)
    page.click('#openMystery');loaded('#pageImage','001.webp')
    assert page.locator('#pageTitle').inner_text()=='目錄'
    page.click('#prev');check_open()
    page.click('#next');page.click('#next');loaded('#pageImage','003.webp')
    page.click('#next');loaded('#pageImage','004.webp')
    assert page.locator('#listenModes').is_visible()
    page.click('#back')
    detail();page.click('#c-open')
    loaded('#pageImage','004.webp')
    assert page.input_value('#pageNum')=='4'
    print('PASS contents, motion controls and resume',flush=True)
    page.click('#back')
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='available'")
    page.evaluate("()=>document.querySelector('#packAction').click()")
    page.wait_for_function("()=>document.querySelector('#pack').dataset.state==='ready'",timeout=120000)
    page.context.set_offline(True)
    page.reload()
    loaded(slot+' img');detail();page.click('#c-open')
    loaded('#pageImage','004.webp')
    page.fill('#pageNum','1');page.click('#go')
    check_open()
    page.click('#openMystery');loaded('#pageImage','001.webp')
    print('PASS downloaded entire shelf and reopened offline, new cover and original contents',flush=True)
    assert not errors,errors
    browser.close()
server.shutdown()
