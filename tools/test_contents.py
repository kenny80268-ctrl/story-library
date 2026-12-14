"""Chapter navigation, accessibility, real reading history and dinosaur locks on touch screens."""
from test_offline import ROOT, Handler, ThreadingHTTPServer, threading, partial, sync_playwright, which, sys

def check(p, base):
    errors=[]
    p.set_default_timeout(9000)
    p.on('pageerror',lambda e:(print('Page error',e),errors.append(str(e))))
    p.goto(base)
    def display(book):
        p.click('[data-book='+book+'] .primary')
        p.wait_for_selector('body[data-reader='+book+'] .r-prose')
    def shelf():
        p.click('#back')
        p.wait_for_selector('#library:visible')
    def assert_current(n):
        current=p.locator('#toc [aria-current="page"]')
        assert current.count()==1
        assert current.get_attribute('data-page')==str(n)
        assert current.is_visible()
        assert p.evaluate("""()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect(), a=rect('#toc [aria-current]'), box=rect('#toc');
          return a.top>=box.top-2 && a.bottom<=box.bottom+2
        }"""),(n,'current location outside menu')
    def opened(n):
        p.click('#tocButton')
        p.wait_for_selector('#contentsDialog[open]')
        assert p.get_attribute('#tocButton','aria-expanded')=='true'
        assert_current(n)
    def jump(n):
        row=p.locator('#toc [data-page="'+str(n)+'"]')
        if not row.is_visible():
            row.locator('xpath=ancestor::details/summary').click()
        row.click()
        assert not p.is_visible('#contentsDialog')
        assert p.get_attribute('#tocButton','aria-expanded')=='false'
    def fit():
        for w,h in [(320,668),(390,844),(768,1024),(1024,768),(1180,820),(820,1180)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))")
            issues=p.evaluate("""()=>[...document.querySelectorAll('#tocButton,#contentsDialog,#toc,#toc summary,#toc button,.ct-top,.ct-bottom,.ct-close,.ct-here')]
                .filter(b=>b.getClientRects().length && (b.scrollWidth>b.clientWidth+2 || b.getBoundingClientRect().right>innerWidth+1 || b.getBoundingClientRect().left< -1 || b.matches('summary,button') && b.getBoundingClientRect().height<43))
                .map(b=>[b.tagName,b.className,b.textContent.slice(0,16),b.clientWidth,b.scrollWidth,b.clientHeight])""")
            assert not issues,(w,h,issues[:4])
    for book,pages,tasks,chapter_count in [('mist',54,19,8),('guozi',80,17,8),('island',80,24,8),('starcrew',80,17,8),('zero',100,35,10)]:
        print('Reading',book)
        display(book)
        opened(1 if book=='mist' else 0)
        assert p.locator('#toc details').count()==chapter_count
        nums=p.locator('#toc [data-page]').evaluate_all('bs=>bs.map(b=>Number(b.dataset.page))')
        assert nums==list(range(1 if book=='mist' else 0,pages+1)),nums
        assert p.locator('#toc .ct-page .ct-star:not([hidden])').count()==tasks
        assert p.evaluate("""()=>[...document.querySelectorAll('#toc .ct-label')].every(t=>t.textContent.trim())""")
        if book=='guozi':
            assert p.locator('#toc [data-opening]').count()==8
            p.locator('#toc summary').nth(1).click()
            p.click('#toc [data-opening="11"]')
            assert '扉頁' in p.inner_text('#chapter')
            p.click('#tocButton')
            assert p.get_attribute('#toc [aria-current]','data-opening')=='11'
            assert p.locator('#toc .ct-read').count()==0
        jump(32)
        assert p.input_value('#pageNum')=='32'
        opened(32)
        assert p.locator('#toc [data-page="31"].ct-read').count()==0
        assert p.locator('#toc details[open]').count()==1
        fit()
        p.locator('#toc summary').last.click()
        p.click('.ct-here')
        assert_current(32)
        assert p.locator('#toc details[open]').count()==1
        p.keyboard.press('Escape')
        p.wait_for_selector('#contentsDialog',state='hidden')
        p.click('#audioPlay')
        p.wait_for_function("()=>document.querySelector('audio').currentTime>0")
        opened(32)
        assert p.evaluate("document.querySelector('audio').paused")
        jump(39)
        assert p.input_value('#pageNum')=='39'
        p.reload()
        p.wait_for_selector('.r-prose')
        opened(39)
        assert p.locator('#toc [data-page="32"].ct-read').count()==1
        assert p.locator('#toc [data-page="33"].ct-read').count()==0
        jump(53 if book=='mist' else 80)
        if book=='mist':assert p.is_visible('#interactiveQuiz')
        shelf()
        p.click('[data-book='+book+'] .reread')
        p.wait_for_selector('body[data-reader='+book+'] .r-prose')
        opened(1 if book=='mist' else 0)
        assert p.locator('#toc [data-page="32"].ct-read').count()==1
        p.click('.ct-close')
        shelf()
        p.click('[data-book='+book+'] .reset')
        p.click('#confirmReset')
        display(book)
        opened(1 if book=='mist' else 0)
        assert p.locator('#toc [data-page="32"].ct-read').count()==0
        p.click('.ct-close')
        shelf()
        print(book,'page sequence, tasks, orientation, seek, jumps, current chapter, reread and reset OK')

    display('dino')
    opened(0)
    assert p.locator('#toc details').count()==7
    assert p.locator('#toc [data-page]:disabled').count()==64
    assert p.locator('#toc [data-page="64"] .ct-label').text_content()=='隱藏結局'
    assert p.evaluate("""()=>window.DINO.pages.every((scene,i)=>{
      const b=document.querySelector('#toc [data-page="'+(i+1)+'"]');
      return b.disabled && !b.outerHTML.includes(scene.title)
    })""")
    p.locator('#toc summary').first.click()
    fit()
    p.click('.ct-close')
    for _ in range(4):p.click('#next')
    p.click('[data-action=egg0]')
    p.click('#next')
    opened(8)
    assert p.is_disabled('#toc [data-page="6"]') and p.is_disabled('#toc [data-page="7"]')
    p.evaluate("""()=>{const b=document.querySelector('#toc [data-page="64"]');b.disabled=false;b.click();b.disabled=true}""")
    assert_current(8)
    assert p.get_attribute('#reader','data-scene')=='8'
    jump(4)
    p.click('[data-action=egg1]')
    opened(6)
    jump(5)
    p.click('[data-action=switchPet]')
    assert p.get_attribute('#reader','data-scene')=='5'
    p.evaluate("""()=>{for(let i=0;i<9;i++)document.getElementById('next').click()}""")
    assert p.get_attribute('#reader','data-scene')=='16'
    p.click('#map')
    p.click('[data-action=zone2]')
    p.click('#next')
    p.click('[data-action=pick0]')
    p.click('#next')
    p.click('#next')
    p.click('[data-action=path1]')
    opened(47)
    assert p.is_disabled('#toc [data-page="45"]') and p.is_disabled('#toc [data-page="46"]')
    assert p.is_disabled('#toc [data-page="64"]')
    jump(42)
    assert p.get_attribute('#reader','data-scene')=='42'
    p.click('#prev')
    assert p.get_attribute('#reader','data-scene')=='47'
    p.reload()
    opened(47)
    assert p.is_disabled('#toc [data-page="45"]')
    p.click('.ct-close')
    p.click('#map')
    assert p.is_visible('#sheet')
    print('Dino egg switch, real map branch, hidden ending, guarded navigation, trail and reload OK')
    assert not errors,errors

if __name__=='__main__':
    engine=sys.argv[1]
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        opts=dict(executable_path=which('google-chrome') or which('chromium'),args=['--no-sandbox']) if engine=='chromium' else {}
        browser=getattr(pw,engine).launch(**opts)
        try:
            p=browser.new_page(viewport=dict(width=820,height=1180),is_mobile=True,has_touch=True)
            check(p,f'http://127.0.0.1:{server.server_port}/')
        finally:
            browser.close()
            server.shutdown()
            server.server_close()
