"""Exercise the published reader UI on a new touch profile, never using a real save."""
from test_offline import ROOT, Handler, ThreadingHTTPServer, threading, partial, sync_playwright, which, sys

# GitHub Pages and the shelf worker both serve byte ranges. Some browsers
# clamp seeks to zero on a plain SimpleHTTPRequestHandler.
class AudioHandler(Handler):
    def do_GET(self):
        from pathlib import Path
        import re
        path=Path(self.translate_path(self.path))
        if path.suffix!='.mp3' or not path.is_file():
            return super().do_GET()
        data=path.read_bytes()
        match=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range',''))
        if match:
            start=int(match[1])
            end=min(len(data)-1,int(match[2] or len(data)-1))
            if start>end:
                self.send_error(416)
                return
            self.send_response(206)
            self.send_header('Content-Range',f'bytes {start}-{end}/{len(data)}')
            data=data[start:end+1]
        else:
            self.send_response(200)
        self.send_header('Content-Type','audio/mpeg')
        self.send_header('Accept-Ranges','bytes')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError,ConnectionResetError):
            pass


SOLVE={
    5:'p0 p2 p3 check',6:'l0 r1 l1 r2 l2 r0',7:'flip0 flip1 flip2 p1 p2 p0',
    13:'photo1 spot2',15:'light0 light2 p2',17:'p0 p0 p1 p1 check',
    21:'p7',22:'ask0 ask1 p1',24:'p2 bell dot0 dot1',
    30:'frame frame dir00 dir11',32:'flip0 flip1 flip2 p1',33:'play0 play1 play2 p1',
    37:'p2 p1 p0 p0',38:'day0 day1 day2 p1',41:'p3 p0 p0',
    45:'l0 r1 l1 r4 l2 r0 l3 r3 l4 r2',48:'call0 call1 call2 check',49:'p0 p1 p2 p2'
}

def check_bonus(p):
    """Open on page 1 of the bonus. Verify real MP3 playback, not just the labels."""
    p.evaluate("""()=>{window.__voiceTest=0;
        Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
          getVoices:()=>[],speak:()=>window.__voiceTest++,cancel:()=>{}
        }});
        Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class {}});
    }""")
    def press(key):
        p.locator('#mistDesk [data-mc="'+key+'"]').click()
    def picture(n):
        p.wait_for_function("""n=>{
            const img=document.querySelector('#mistDesk .mc-picture img');
            return img && img.naturalWidth===768 && img.naturalHeight===512 &&
                img.src.endsWith('/bonus/scene-'+n+'.webp') && !!img.alt;
        }""",arg=n)
    def playing(key):
        p.wait_for_function("""key=>{
            const a=document.querySelector('#mistBonusAudio'),meta=window.MIST_BONUS_AUDIO[key];
            return a && !a.paused && !a.error && a.readyState>=2 && a.currentTime>.12 &&
              Math.abs(a.duration-meta.duration)<.15 && a.src.endsWith('/'+key+'.mp3?v='+meta.sha.slice(0,16)) &&
              document.querySelector('#aiAudio').paused;
        }""",arg=key)
    def finish():
        p.eval_on_selector('#mistBonusAudio','a=>a.currentTime=a.duration-.16')
    assert p.eval_on_selector('#mistBonusAudio','a=>a.paused')
    picture(1)
    p.click('.mc-picture')
    press('magnify')
    assert p.eval_on_selector('.mc-pan','el=>el.scrollWidth>el.clientWidth && el.scrollHeight>el.clientHeight')
    press('dismissArt')
    assert p.is_visible('#mistDesk') and not p.is_visible('.mc-zoom')
    assert p.locator('.mc-speaker').all_text_contents()==['墨墨','阿洛','墨墨']
    if p.get_attribute('[data-mc=autoBonus]','aria-pressed')=='false':
        press('autoBonus')
    press('readBonus')
    playing('bonus-1')
    press('readBonus')
    p.wait_for_function("""document.querySelector('[data-mc=readBonus]').textContent.includes('繼續')""")
    position=p.eval_on_selector('#mistBonusAudio','a=>a.paused && a.currentTime')
    assert position>0 and '繼續' in p.inner_text('[data-mc=readBonus]')
    press('readBonus')
    p.wait_for_function('t=>document.getElementById("mistBonusAudio").currentTime>t',arg=position)
    p.select_option('#mcSpeed','1.25')
    p.wait_for_function('document.getElementById("mistBonusAudio").playbackRate===1.25')
    assert p.input_value('#speed')=='1.25'
    p.locator('#mistDesk .mc-phrase').nth(6).click()
    p.wait_for_function("""()=>document.querySelectorAll('#mistDesk .mc-phrase')[6].classList.contains('mc-current')""")
    assert 20.2<=p.eval_on_selector('#mistBonusAudio','a=>a.currentTime')<22.1
    p.eval_on_selector('.mc-player .r-seek',"s=>{s.value=7;s.dispatchEvent(new Event('input'))}")
    p.wait_for_function("""()=>document.querySelectorAll('#mistDesk .mc-phrase')[2].classList.contains('mc-current')""")
    press('stopBonus')
    p.wait_for_function("""()=>{const a=document.querySelector('#mistBonusAudio');
        return a.paused && !a.currentTime && !document.querySelector('.mc-current')}""")
    press('readBonus')
    playing('bonus-1')
    finish()
    playing('bonus-2')
    picture(2)
    finish()
    p.wait_for_function("document.querySelector('.mc-status').textContent.includes('印章')")
    assert p.eval_on_selector('#mistBonusAudio','a=>a.ended') and not p.locator('[data-mc=more]').count()
    press('seal3')
    assert p.locator('.mc-badges button:disabled').count()==0
    for i in range(6):
        press('seal'+str(i))
    playing('bonus-3')
    picture(3)
    finish()
    playing('bonus-4')
    picture(4)
    finish()
    p.wait_for_function("document.querySelector('.mc-status').textContent.includes('紀念品')")
    for i in range(3):
        press('keep'+str(i))
        press('readLetter')
        playing('reply-'+str(i+1))
        p.wait_for_selector('.mc-quote .mc-current')
        finish()
        p.wait_for_function("document.querySelector('.mc-status').textContent.includes('回信讀完')")
    assert p.evaluate("window.__voiceTest===0")
    press('readBonus')
    playing('bonus-4')
    p.evaluate("window.__priorTrack=document.querySelector('#mistBonusAudio')")
    press('end')
    p.wait_for_function("window.__priorTrack.paused && !window.__priorTrack.hasAttribute('src') && !document.querySelector('#mistBonusAudio')")
    assert p.input_value('#pageNum')=='51'
    print('Four bonus tracks, pause, resume, seek, speed, six seals, three voiced replies, close and no device TTS OK')


def run(p,url):
    errors=[]
    p.on('pageerror',lambda e:(print('JS error',e),errors.append(str(e))))
    p.set_default_timeout(12000)
    def act(actions):
        p.evaluate("""actions=>{for(const a of actions){
            const scope=document.querySelector('#mistDesk[open]') || document.querySelector('#mistBar');
            const button=scope.querySelector('[data-mc="'+a+'"]');
            if(!button||!button.getClientRects().length||button.disabled)throw Error(a+' '+document.getElementById('mcTitle').textContent);
            button.click()
        }}""",actions.split())
    def jump(n):
        p.evaluate("n=>{document.querySelector('#pageNum').value=n;document.querySelector('#go').click()}",n)
        assert p.input_value('#pageNum')==str(n)
    def get():
        return p.evaluate("JSON.parse(localStorage.getItem('story-library-v1')).mist")
    def check(sizes):
        for w in sizes:
            p.set_viewport_size(dict(width=w,height=970))
            assert p.evaluate("""()=>document.documentElement.scrollWidth<=innerWidth+1 &&
              [...document.querySelectorAll('dialog[open],#mistBar,.mc-stage,.mc-content')].every(d=>d.scrollWidth<=d.clientWidth+1)"""),(w,p.inner_text('#mistDesk')[:150])
    p.goto(url)
    p.wait_for_selector('#c-rack .slot')
    p.evaluate("""()=>{
        localStorage.setItem('story-library-v1',JSON.stringify({mist:{page:5},theme:'day',quizzes:{'mist/53':{0:1}}}));
        localStorage.setItem('story-dino-v1',JSON.stringify({page:11}));
    }""")
    p.evaluate("localStorage.setItem('story-mist-mode','live')")
    p.reload()
    p.click('#c-rack [data-book=mist]')
    p.click('#c-open')
    assert p.input_value('#pageNum')=='5'
    p.click('#next')
    act('p1 check')
    assert '圈' in p.inner_text('.mc-message')
    act('help restart later')
    assert p.input_value('#pageNum')=='6'
    act('book case5')
    act(SOLVE[5]+' continue close')
    assert p.input_value('#pageNum')=='6' and get()['investigation']['clues']==[5]
    p.reload()
    assert p.input_value('#pageNum')=='6'
    p.click('#autoRead')
    p.click('#audioPlay')
    p.wait_for_function("()=>document.querySelector('#aiAudio').currentTime>0")
    p.evaluate("const a=document.querySelector('#aiAudio');a.currentTime=a.duration-.25")
    p.wait_for_selector('#mistDesk[open]',timeout=30000)
    assert p.input_value('#pageNum')=='6'
    act(SOLVE[6]+' continue')
    p.wait_for_function("()=>document.querySelector('#aiAudio').currentTime>0")
    p.click('#stop')
    assert p.input_value('#pageNum')=='7'
    print('Legacy save, wrong answer, defer, journal replay, reload, narration pause/resume OK')
    for n,actions in list(SOLVE.items())[2:]:
        jump(n)
        p.click('#next')
        check([320,820])
        act('help restart')
        act(actions)
        assert '線索' in p.inner_text('#mistDesk') or '徽記' in p.inner_text('#mistDesk')
        act('continue')
        assert p.input_value('#pageNum')==str(n+1)
        print('Solved',n)
    assert get()['investigation']['clues']==list(SOLVE)
    jump(51)
    act('book')
    check([320,375,768,820,1180])
    assert p.locator('.mc-badges .lit').count()==6
    act('bonus')
    check([320,390,820])
    check_bonus(p)
    assert get()['investigation']['letter']==2
    jump(53)
    assert p.locator('.quiz-option[aria-pressed=true]').count()==1
    p.click('#back')
    assert '18/18' in p.text_content('#books [data-book=mist]')
    p.click('#dress')
    p.locator('#aw-choices button').filter(has_text='墨墨').click()
    p.click('#saveHero')
    p.click('#journalClose')
    xp=p.inner_text('#xp')
    p.click('#c-rack [data-book=mist]')
    p.click('#c-again')
    assert p.input_value('#pageNum')=='1'
    act('welcome ledger case7 retry')
    act(SOLVE[7]+' continue close')
    assert len(get()['investigation']['clues'])==18
    p.click('#back')
    assert p.inner_text('#xp')==xp
    p.click('#c-rack [data-book=mist]')
    p.click('#c-resetBook')
    p.click('#confirmReset')
    p.reload()
    assert p.evaluate("JSON.parse(localStorage.getItem('story-library-v1')).mist===undefined")
    assert p.evaluate("JSON.parse(localStorage.getItem('story-dino-v1')).page===11")
    assert p.evaluate("JSON.parse(localStorage.getItem('story-explorer-v1')).face===6")
    assert p.inner_text('#xp')==xp
    assert not errors, errors
    print('18 puzzles, all seals, 3 keepsakes, old quiz, cat avatar, reread, no duplicate XP and selective reset OK')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(AudioHandler,directory=str(ROOT))) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
        opts={'executable_path':which('google-chrome') or which('chromium'),'args':['--no-sandbox']} if engine=='chromium' else {}
        browser=getattr(pw,engine).launch(headless=True,**opts)
        try:
            run(browser.new_page(is_mobile=True,has_touch=True,viewport=dict(width=820,height=1180)),f'http://127.0.0.1:{server.server_port}/')
        finally:
            browser.close()
            server.shutdown()
