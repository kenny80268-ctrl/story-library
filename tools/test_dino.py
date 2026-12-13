"""Play every Dinosaur Island path on a clean, touch-enabled browser."""
from test_offline import ROOT,Handler,ThreadingHTTPServer,threading,partial,sync_playwright,which,sys

def run(p,url):
    errors=[]
    p.set_default_timeout(10000)
    p.on("pageerror",lambda x:(errors.append(str(x)),print("JS error",x)))
    p.on("response",lambda r:errors.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
    def scene(n):
        assert p.get_attribute('#reader','data-scene')==str(n),(n,p.inner_text("body")[:160])
    def check_layout():
        for w in (320,390,768,820,1024,1280):
            p.set_viewport_size(dict(width=w,height=900))
            assert p.evaluate("""()=>document.documentElement.scrollWidth<=innerWidth+1 &&
             [...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)"""),(w,p.inner_text("body")[:160])
        p.set_viewport_size(dict(width=820,height=1180))
    def press(*actions):
        p.evaluate("""keys=>{for(const key of keys){
          const b=key.startsWith('#')?document.querySelector(key):document.querySelector('[data-action="'+key+'"]');
          if(!b||b.disabled||b.hidden||!b.getClientRects().length)throw Error(key+' at '+document.getElementById('reader').dataset.scene);
          b.click()
        }}""",actions)
    def jump(n):
        p.evaluate("""n=>{let left=65;const b=document.querySelector('#next');
          while(Number(document.querySelector('#reader').dataset.scene)!==n && left-->0 && !b.disabled)b.click()
        }""",n)
        scene(n)
    def expect_save():
        return p.evaluate("JSON.parse(localStorage.getItem('story-dino-v1'))")
    p.goto(url)
    p.wait_for_selector('#passport')
    assert '0/5' in p.inner_text('#achieve')
    p.click('#dress')
    check_layout()
    p.fill('#nickname','恐龍隊長')
    assert p.locator('.wardrobe button:disabled').count()==8
    p.click('#saveHero')
    p.click('[data-book=dino] .primary')
    p.wait_for_selector('#reader[data-scene="0"]')
    check_layout()
    assert p.locator('#picture').bounding_box()['width']>130
    p.click('#next')
    scene(1)
    p.click('#auto')
    p.click('#audioPlay')
    p.wait_for_function('()=>document.querySelector("audio").currentTime>0')
    p.evaluate('document.querySelector("audio").playbackRate=12')
    p.wait_for_selector('#reader[data-scene="2"]',timeout=30000)
    press('#stop')
    jump(4)
    p.click('#audioPlay')
    p.wait_for_function('()=>document.querySelector("audio").currentTime>0')
    p.evaluate('document.querySelector("audio").playbackRate=12')
    p.wait_for_function('()=>document.querySelector("audio").ended',timeout=30000)
    scene(4)
    check_layout()
    for egg in [0,1,2]:
        press('egg'+str(egg))
        scene(5+egg)
        press('#next','#prev','#prev')
        scene(4)
    press('egg0')
    jump(16)
    press('explore')
    check_layout()
    assert p.is_disabled('[data-action=tower]')
    press('zone2')
    jump(42)
    press('pick1')
    assert p.is_disabled('#next')
    press('pick0')
    jump(44)
    press('path1')
    scene(47)
    press('#found')
    assert p.inner_text('#heading')=='棘龍'
    press('#close')
    jump(50)
    press('pick1','pick0','pick1')
    jump(52)
    press('#next','explore','zone0')
    jump(19)
    press('pick1')
    press('#pal','feed','feed','feed','feed')
    p.reload()
    scene(19)
    assert expect_save()['adventure']['fed']==[4,0,0]
    jump(20)
    press('path0')
    jump(26)
    press('skill','skill','skill')
    jump(28)
    press('#next','explore','zone1')
    jump(30)
    press('pick2')
    jump(32)
    press('path0')
    jump(38)
    press('pick2','pick2','pick2','pick1','pick0','pick0')
    assert p.is_disabled('#next')
    press('pick1')
    jump(40)
    press('#next','explore')
    jump(54)
    press('pick1','pick2','pick0','#next','pick1')
    jump(60)
    assert p.is_disabled('[data-action=end3]')
    assert len(expect_save()['adventure']['cards'])==24
    for i in range(3):
        press('end'+str(i))
        scene(61+i)
        press('again')
    print('Three pets, listen, autoplay gate, any-order map, growth, puzzle retries, save, first 3 endings OK')
    for z,path,end in [(0,1,28),(1,1,40),(2,0,52)]:
        press('#map','fork'+str(z),'path'+str(path))
        jump(end)
    press('#album')
    check_layout()
    assert p.locator('.species button').count()==30 and not p.locator('.missing').count()
    press('#close','#map','final','end3')
    scene(64)
    assert len(expect_save()['adventure']['seen'])==64
    assert len(expect_save()['adventure']['solved'])==8
    check_layout()
    p.click('#back')
    p.wait_for_selector('#passport')
    assert '1/5' in p.inner_text('#achieve')
    assert '30/30' in p.inner_text('[data-book=dino]')
    p.evaluate("""()=>{
     const write=(key,v)=>localStorage.setItem(key,JSON.stringify(v));
     write('story-library-v1',{mist:{page:53},quizzes:{'mist/53':{0:1,1:0,2:2,3:0,4:1,5:2}}});
     write('guozi-s1-preview-v1',{page:80,answers:{9:1,14:2,17:0,23:1,27:2,32:1,34:1,37:0,44:2,48:0,52:0,53:1,56:2,63:0,72:1,74:2,75:1}});
     write('story-starcrew-01',{page:80,medals:Object.fromEntries(medalIds.map(k=>[k,true]))});
     write('story-island-100-v1',{page:80,adventure:{endings:[0,1,2]}});
    }""")
    p.reload()
    p.click('#achieve')
    assert p.locator('.mission.earned').count()==5
    assert '傳說冒險家' in p.inner_text('#level')
    p.click('#journalClose')
    p.click('#dress')
    p.locator('.wardrobe button').nth(3).click()
    p.locator('.wardrobe button').last.click()
    p.click('#saveHero')
    p.reload()
    assert p.inner_text('#heroName')=='恐龍隊長'
    assert p.evaluate("JSON.parse(localStorage.getItem('story-explorer-v1')).coat")==5
    xp=p.inner_text('#xp')
    p.click('[data-book=dino] .reread')
    p.wait_for_selector('#reader[data-scene="0"]')
    assert len(expect_save()['adventure']['cards'])==30
    p.click('#back')
    p.click('[data-book=dino] .reset')
    p.click('#cancelReset')
    assert len(expect_save()['adventure']['seen'])==64
    p.click('[data-book=dino] .reset')
    p.click('#confirmReset')
    assert expect_save()['adventure']=={}
    p.reload()
    assert p.inner_text('#xp')==xp and '5/5' in p.inner_text('#achieve')
    assert not errors,errors[:10]
    print('All 64 scenes, 8 puzzles, 30 cards, secret ending and 5 legacy awards, wardrobe, reread and reset OK')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT))) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
        opts={'executable_path':which('google-chrome') or which('chromium'),'args':['--no-sandbox']} if engine=='chromium' else {}
        browser=getattr(pw,engine).launch(headless=True,**opts)
        try:
            run(browser.new_page(is_mobile=True,has_touch=True,viewport=dict(width=820,height=1180)),f'http://127.0.0.1:{server.server_port}/')
        finally:
            browser.close()
            server.shutdown()
