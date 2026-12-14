"""Island playback and camp coverage. Runs with test_reader_v2.py."""
def check_island(p, base, engine):
    errors=[]
    p.on('pageerror',lambda e:(print('Island page error',e),errors.append(str(e))))
    p.set_default_timeout(14000)
    p.goto(base+'island.html')
    assert not p.is_visible('#listenModes')
    p.click('.begin')
    assert p.is_visible('#listenModes')
    def jump(n):
        p.evaluate("n=>window.storyIndex.go(n)",n)
        assert p.input_value('#pageNum')==str(n)
    jump(2)
    p.click('[data-mode="live"]')
    p.click('#paragraphs .z-phrase[data-cue="5"]')
    try:
        p.wait_for_function("""()=>{let a=document.querySelector('audio');
            return !a.paused && a.currentTime>10.65 && a.currentTime<12.87 && a.readyState>=2}""", timeout=8500)
    except Exception:
        print('Island initial seek',p.evaluate("""()=>{
          const a=document.querySelector('audio');
          return [a.currentSrc,a.currentTime,a.duration,a.readyState,a.networkState,a.seeking,
                  a.paused,a.error?.message,document.getElementById('voiceStatus').textContent]
        }"""))
        raise
    p.wait_for_selector('#kinetic:visible')
    p.click('#audioPlay')
    p.wait_for_function("()=>document.querySelector('audio').paused")
    p.eval_on_selector('#audioSeek',"e=>{e.value='11.7';e.dispatchEvent(new Event('input'))}")
    p.wait_for_selector('.z-current[data-cue="5"]')
    assert '海浪' in p.inner_text('.z-current[data-cue="5"]')
    p.wait_for_timeout(180)
    snapshot=p.evaluate("document.querySelector('#kinetic').toDataURL()")
    assert len(snapshot)>2400
    p.wait_for_timeout(180)
    assert p.evaluate("document.querySelector('#kinetic').toDataURL()")==snapshot
    for w,h in [(320,670),(390,844),(844,390),(1024,768),(820,1180)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate("window.scrollTo(0,0)")
        p.wait_for_function("()=>!document.querySelector('#kinetic').hidden")
        assert p.evaluate("""()=>{
          const r=id=>document.getElementById(id).getBoundingClientRect(),a=r('plate'),b=r('kinetic');
          return a.width>130&&['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1.1)
             && document.documentElement.scrollWidth<=innerWidth+1&&r('repeatPage').right<=innerWidth+1;
        }"""),(w,h)
    p.click('[data-mode="eco"]')
    assert not p.is_visible('#kinetic') and p.is_visible('.z-current')
    p.click('[data-mode="still"]')
    assert not p.is_visible('#kinetic') and not p.locator('.z-current').count()
    p.click('[data-mode="live"]')
    assert abs(p.evaluate("document.querySelector('audio').currentTime")-11.7)<.25
    p.click('#repeatPage')
    p.wait_for_function("()=>{let a=document.querySelector('audio');return !a.paused&&a.currentTime>.3&&a.currentTime<2.5}")
    p.wait_for_selector('#pageTitle .z-current')
    p.click('#stop')
    assert not p.is_visible('#kinetic')
    jump(1)
    p.locator('#paragraphs .inline-word').first.click()
    assert p.is_visible('#wordDialog')
    p.click('#closeWord')
    print('Island tap, pause, seek, three modes, replay, vocabulary and five layouts OK')
    report=p.evaluate("""async()=>{
      const work=document.createElement('canvas');work.width=300;work.height=300;
      let actions=0,cues=0;
      for(let n=1;n<=80;n++){
        storyIndex.go(n);
        const im=document.getElementById('pageImage');await im.decode();
        const seg=ISLE_CUES[n-1],p=ISLAND.pages[n-1];
        if(!im.naturalWidth||!document.querySelector('.inline-word')||!document.querySelector('.z-phrase'))throw Error('Artwork or word '+n);
        const paragraphs=[...document.querySelectorAll('#paragraphs > p')];
        if(paragraphs.length!==p.lines.length||paragraphs.some((el,i)=>!el.textContent.endsWith(p.lines[i][1])))throw Error('Text '+n);
        if(p.task&&!document.querySelector('#challenge .prompt .z-phrase'))throw Error('Prompt '+n);
      }
      for(let n=1;n<=82;n++){
        let seg=ISLE_CUES[n-1],render=islandScore(work,n,seg);
        if(render.actions.length<5) throw Error('Missing animation '+n);
        for(const a of render.actions){
          if(!Number.isFinite(a.start)||a.start>seg.at(-1)[2]/100||a.duration<=0)throw Error('Invalid cue '+n);
          render(a.start+.48*a.duration)
        }
        actions+=render.actions.length;cues+=seg.length
      }
      return {actions,cues}
    }""")
    print('Island 80 illustrations and motion scores OK',report)
    if engine=='chromium':
        durations=p.evaluate("""async()=>{
          const ctx=new AudioContext(), d=[];
          for(let n=1;n<=82;n++){
            const r=await fetch('books/island/audio/'+String(n).padStart(3,'0')+'.mp3');
            const sound=await ctx.decodeAudioData(await r.arrayBuffer()),seg=ISLE_CUES[n-1];
            if(!sound.getChannelData(0).some(v=>Math.abs(v)>.025)||sound.duration<seg.at(-1)[2]/100)throw Error('Track '+n);
            d.push(sound.duration)
          }
          await ctx.close();return d
        }""")
        print('Island decoded 82 recordings',round(sum(durations),1),'seconds')
    jump(3)
    p.click('#autoRead')
    p.click('#audioPlay')
    def finish():
        p.wait_for_function("()=>{let a=document.querySelector('audio');return a.duration>1 && !a.paused && a.currentTime>0}")
        p.evaluate("()=>{let a=document.querySelector('audio');a.currentTime=a.duration-.25}")
    finish()
    p.wait_for_function("()=>document.querySelector('#pageNum').value==='4'")
    finish()
    p.wait_for_function("()=>document.querySelector('audio').ended&&document.getElementById('voiceStatus').textContent.includes('海島任務')")
    assert p.input_value('#pageNum')=='4'
    p.click('#next')
    p.wait_for_function("()=>{let a=document.querySelector('audio');return !a.paused&&a.currentTime>0&&a.currentSrc.includes('005.mp3')}")
    p.click('#stop')
    key="JSON.parse(localStorage.getItem('story-island-100-v1')).adventure"
    solves={6:'0100',13:'021',25:'00122',36:'021',42:'120',54:'2002',67:'011222',76:'012'}
    choices=[4,7,14,19,24,30,33,39,43,48,52,56,61,69,71,74]
    for n in sorted([*choices,*solves]):
        jump(n)
        if n in solves:
            for k in solves[n]:
                p.locator('[data-key="'+k+'"]').evaluate('e=>e.click()')
        else:
            p.locator('[data-pick="0"]').evaluate('e=>e.click()')
        assert p.locator('#challenge .result.solved').count(), n
        assert str(n) in p.evaluate(key+'.solved')
        assert p.locator('#challenge .prompt .z-phrase').count(), n
        if n==4:
            p.click('#challenge .prompt .z-phrase[data-cue="10"]')
            p.wait_for_function("()=>document.querySelector('audio').currentTime>28.6")
            p.wait_for_selector('#challenge .prompt .z-current')
            p.click('#stop')
    assert '24/24' in p.inner_text('#inventory')
    p.click('#inventory')
    for _ in range(2):
        p.locator('[data-build]').first.click()
    p.click('#close')
    before=p.evaluate(key)
    assert before['levels'][0]==2
    p.reload()
    p.wait_for_function("()=>document.getElementById('pageNum').value==='76'")
    for n in [4,25,67,76]:
        jump(n)
    assert p.evaluate(key)==before
    print('Island 24 activities, prompt replay, auto pause, camp building and saved rewards OK')
    for path,title in enumerate(['窗邊的小旅館','長出一座島的窗臺','地圖外的第一站']):
        if path:
            p.click('#challenge .primary')
            p.click('#sail')
            jump(4)
            p.click('[data-pick="'+str(path)+'"]')
        jump(80)
        assert p.inner_text('#pageTitle')==title
        p.click('#paragraphs .z-phrase[data-cue="2"]')
        p.wait_for_function("""n=>{
            const a=document.querySelector('audio');
            return !a.paused && a.currentTime>=ISLE_CUES[n-1][2][1]/100 && a.currentSrc.includes('/0'+n+'.mp3')
        }""",arg=80+path)
        p.wait_for_selector('#kinetic:visible')
        p.wait_for_selector('.z-current[data-cue="2"]')
        p.click('#stop')
        assert p.evaluate(key+'.endings.length')==path+1
    print('Island all 3 endings, matching narration, animation and collection OK')
    assert not errors,errors
