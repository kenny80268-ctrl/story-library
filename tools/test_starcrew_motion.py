"""Starcrew playback and workbench coverage. Runs with test_reader_v2.py."""
def check_crew(p, base, engine):
    errors=[]
    p.on('pageerror',lambda e:(print('Crew page error',e),errors.append(str(e))))
    p.set_default_timeout(14000)
    p.goto(base+'starcrew.html')
    assert not p.is_visible('#listenModes')
    p.click('.begin')
    assert p.is_visible('#listenModes')
    def jump(n):
        p.evaluate("n=>window.storyIndex.go(n)",n)
        assert p.input_value('#pageNum')==str(n)
    jump(2)
    p.click('[data-mode="live"]')
    p.click('#paragraphs .z-phrase[data-cue="5"]')
    p.wait_for_function("()=>{let a=document.querySelector('audio');return !a.paused && a.currentTime>15.1}")
    p.wait_for_selector('#kinetic:visible')
    p.click('#audioPlay')
    p.wait_for_function("()=>document.querySelector('audio').paused")
    p.eval_on_selector('#audioSeek',"e=>{e.value='17.2';e.dispatchEvent(new Event('input'))}")
    p.wait_for_selector('.z-current[data-cue="6"]')
    assert '二十四封信' in p.inner_text('.z-current[data-cue="6"]')
    p.wait_for_timeout(180)
    snapshot=p.evaluate("document.querySelector('#kinetic').toDataURL()")
    assert len(snapshot)>2400
    p.wait_for_timeout(180)
    assert p.evaluate("document.querySelector('#kinetic').toDataURL()")==snapshot
    for w,h in [(320,670),(390,844),(844,390),(1024,768),(820,1180)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate("window.scrollTo(0,0)")
        p.wait_for_function("()=>!document.querySelector('#kinetic').hidden")
        if w in (390,1024) and engine=='chromium':
            import base64,textwrap
            for line in textwrap.wrap(base64.b64encode(p.screenshot(type='jpeg',quality=78)).decode(),840):print('CREW_IMG_'+str(w)+' '+line)
        assert p.evaluate("""()=>{
          const r=id=>document.getElementById(id).getBoundingClientRect(),a=r('pageImage'),b=r('kinetic');
          return a.width>130&&['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1.1)
             && document.documentElement.scrollWidth<=innerWidth+1&&r('repeatPage').right<=innerWidth+1;
        }"""),(w,h)
    p.click('[data-mode="eco"]')
    assert not p.is_visible('#kinetic') and p.is_visible('.z-current')
    p.click('[data-mode="still"]')
    assert not p.is_visible('#kinetic') and not p.locator('.z-current').count()
    p.click('[data-mode="live"]')
    assert abs(p.evaluate("document.querySelector('audio').currentTime")-17.2)<.25
    p.click('#repeatPage')
    p.wait_for_function("()=>{let a=document.querySelector('audio');return !a.paused&&a.currentTime>.3&&a.currentTime<2.5}")
    p.wait_for_selector('#pageTitle .z-current')
    p.click('#stop')
    assert not p.is_visible('#kinetic')
    p.locator('#paragraphs .inline-word').first.click()
    assert p.is_visible('#wordDialog')
    p.click('#closeWord')
    print('Starcrew tap, pause, seek, three modes, replay, vocabulary and five layouts OK')
    report=p.evaluate("""async()=>{
      const work=document.createElement('canvas');work.width=450;work.height=300;
      let actions=0,cues=0;
      for(let n=1;n<=80;n++){
        storyIndex.go(n);
        const im=document.getElementById('pageImage');await im.decode();
        const seg=CREW_CUES[n-1],p=STARCREW.pages[n-1];
        if(!im.naturalWidth||!document.querySelector('.inline-word')||!document.querySelector('.z-phrase'))throw Error('Artwork or word '+n);
        const paragraphs=[...document.querySelectorAll('#paragraphs > p')];
        if(paragraphs.length!==p.lines.length||paragraphs.some((el,i)=>!el.textContent.endsWith(p.lines[i][1])))throw Error('Text '+n);
        if(p.task&&!document.querySelector('#challenge .prompt .z-phrase'))throw Error('Prompt '+n);
        let render=crewScore(work,n,seg);
        for(const a of render.actions){
          if(!Number.isFinite(a.start)||a.start>seg.at(-1)[2]/100||a.duration<=0)throw Error('Invalid cue '+n);
          render(a.start+.48*a.duration)
        }
        actions+=render.actions.length;cues+=seg.length
      }
      return {actions,cues}
    }""")
    print('Starcrew 80 illustrations and motion scores OK',report)
    if engine=='chromium':
        durations=p.evaluate("""async()=>{
          const ctx=new AudioContext(), d=[];
          for(let n=1;n<=80;n++){
            const r=await fetch('books/starcrew/audio/'+String(n).padStart(3,'0')+'.mp3');
            const sound=await ctx.decodeAudioData(await r.arrayBuffer()),seg=CREW_CUES[n-1];
            if(!sound.getChannelData(0).some(v=>Math.abs(v)>.025)||sound.duration<seg.at(-1)[2]/100)throw Error('Track '+n);
            d.push(sound.duration)
          }
          await ctx.close();return d
        }""")
        print('Starcrew decoded 80 recordings',round(sum(durations),1),'seconds')
    jump(3)
    p.click('#autoRead')
    p.click('#audioPlay')
    def finish():
        p.wait_for_function("()=>{let a=document.querySelector('audio');return a.duration>1 && !a.paused && a.currentTime>0}")
        p.evaluate("()=>{let a=document.querySelector('audio');a.currentTime=a.duration-.25}")
    finish()
    p.wait_for_function("()=>document.querySelector('#pageNum').value==='4'")
    finish()
    p.wait_for_function("()=>document.querySelector('audio').ended&&document.getElementById('voiceStatus').textContent.includes('維修任務')")
    assert p.input_value('#pageNum')=='4'
    p.click('#next')
    p.wait_for_function("()=>{let a=document.querySelector('audio');return !a.paused&&a.currentTime>0&&a.currentSrc.includes('005.mp3')}")
    p.click('#stop')
    moves={4:['19'],6:['three'],8:['lift','advance','advance'],
        14:['短','短','長'],18:['plus']*2,24:['sw0','sw1','sw2'],28:['plus']*2,
        34:['sw0','sw1','sw2'],38:['cup0','cup1','cup1','cup2','cup2','cup2'],
        45:['plus']*3,49:['plus']*6,55:['plus']*3,59:['上','下'],65:['sw1','sw2'],
        68:['葉','星'],74:['右','右','右','上','上'],78:['長','短','短','長']}
    for n,steps in moves.items():
        jump(n)
        if n==14:
            p.locator('#challenge .prompt .z-phrase').first.click()
            p.wait_for_function("()=>document.querySelector('audio').currentTime>32")
            p.wait_for_selector('#challenge .prompt .z-current')
            p.click('#stop')
        for name in steps:p.click('[data-action="'+name+'"]')
        assert p.locator('#challenge .solved').count(),n
    jump(80)
    p.click('[data-mode="eco"]')
    p.reload()
    p.wait_for_selector('#listenModes')
    assert p.input_value('#pageNum')=='80'
    assert '17/17' in p.inner_text('#inventory')
    assert p.get_attribute('[data-mode="eco"]','aria-pressed')=='true'
    p.click('#inventory')
    assert p.locator('.badge.earned').count()==17
    assert not errors,errors
    print('Starcrew autoplay, task stop and resume, prompt replay, 17 badges and saved mode OK')
