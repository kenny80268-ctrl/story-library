// The drawing clock is independent of narrative time, which comes from the MP3.
// While visible, bridge slow display callbacks at 15 Hz. Fully stop when idle.
function frameClock(paint){
  let frame=0,guard=0,previous=-Infinity,enabled=false;
  const period=1000/30;
  function draw(now){
    if(now-previous>=period-1){previous=now;paint(now)}
  }
  function recover(){
    if(!enabled||document.hidden)return;
    const now=performance.now();
    if(now-previous>=2*period-1)draw(now);
    guard=setTimeout(recover,Math.max(10,Math.ceil(previous+2*period-now)))
  }
  function refresh(){
    if(!enabled||document.hidden)return;
    draw(performance.now());
    frame=requestAnimationFrame(refresh)
  }
  return function run(active){
    cancelAnimationFrame(frame);clearTimeout(guard);frame=guard=0;
    enabled=active&&!document.hidden;
    if(enabled){previous=-Infinity;refresh();guard=setTimeout(recover,67)}
  }
}

window.islandMotion = function(fromPhrase) {
  const $=id=>document.getElementById(id), audio=$('aiAudio'), img=$('pageImage'), canvas=$('kinetic');
  if(!window.ISLE_CUES||!window.islandScore||!canvas.getContext('2d'))return;
  const modeKeys=[...$('listenModes').querySelectorAll('[data-mode]')],pref='story-island-mode';
  let mode=matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'live';
  try{
    const saved=localStorage.getItem(pref);
    if(modeKeys.some(b=>b.dataset.mode===saved))mode=saved
  }catch{}
  let started=false, sceneId=0;
  let cues=[],parts=[],active=-1,scene=null,visible=true,last=-1,url='';
  const run=frameClock(refresh);
  function highlight(i){
    if(i===active)return;
    parts[active]?.forEach(el=>el.classList.remove('z-current'));
    active=i;
    parts[i]?.forEach(el=>el.classList.add('z-current'))
  }
  function holdStill(){
    canvas.hidden=true;
    $('plate').classList.remove('animated-ink','hearing','dessert');
    last=-1
  }
  function clear(){run(false);holdStill();highlight(-1)}
  function reset(){started=false;clear()}
  function canPaint(){
    return mode==='live' && visible && !document.hidden && scene && img.complete && img.naturalWidth &&
      img.currentSrc===url && !$('readerBody').classList.contains('text-mode')
  }
  function refresh(){
    if(!started || !scene || mode==='still' || !audio.hasAttribute('src') || audio.readyState<1 || audio.error || audio.ended)return clear();
    const t=audio.currentTime;
    let i=-1;
    while(i+1<cues.length&&cues[i+1][1]<=100*t+7)i++;
    highlight(i);
    if(!canPaint()||t===0){holdStill();return}
    if(t===last&&!canvas.hidden)return;
    const plate=$('plate');
    if(sceneId>=80){
      const atTable=t<cues[17][1]/100;
      plate.classList.toggle('hearing',atTable && t<cues[14][1]/100);
      plate.classList.toggle('dessert',atTable && t>=cues[14][1]/100);
    }
    scene(t);last=t;canvas.hidden=false;
    if(sceneId===75)plate.classList.add('animated-ink')
  }
  function sync(){
    refresh();
    run(Boolean(started&&canPaint()&&!audio.paused&&!audio.ended&&audio.readyState>=2))
  }
  function switchMode(){
    for(const b of modeKeys)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    $('cueHint').textContent=mode==='still'?'安靜看圖，也能聽配音':mode==='eco'?'只標示正在讀的句子':'點句子重聽';
    $('reader').classList.toggle('z-read',mode!=='still');
    for(const el of $('reader').querySelectorAll('.z-phrase')){
      if(mode==='still'){el.removeAttribute('role');el.removeAttribute('tabindex')}
      else {el.setAttribute('role','button');el.tabIndex=0}
    }
    sync()
  }
  modeKeys.forEach(b=>b.onclick=()=>{
    mode=b.dataset.mode;
    try{localStorage.setItem(pref,mode)}catch{}
    switchMode()
  });
  $('repeatPage').onclick=()=>fromPhrase(0);
  $('reader').addEventListener('click',e=>{
    if(mode==='still'||window.getSelection()?.toString().trim())return;
    const el=e.target.closest('.z-phrase');
    if(el)fromPhrase(Math.max(0,cues[Number(el.dataset.cue)][1]/100-.065));
  });
  $('reader').addEventListener('keydown',e=>{
    if(mode!=='still'&&e.target.matches('.z-phrase')&&['Enter',' '].includes(e.key)){
      e.preventDefault();e.target.click()
    }
  });
  let rebindTask=null;
  // When an answer is accepted, camp.js rebuilds the result panel, replacing
  // the question. Restore its cue targets without resetting the playing track.
  new MutationObserver(()=>{
    if(rebindTask && !$('challenge').querySelector('.z-phrase'))rebindTask()
  }).observe($('challenge'),{childList:true});
  function page(n,p,recorded){
    rebindTask=null;
    if(n!==sceneId)started=false;
    sceneId=n;
    clear();scene=null;
    $('listenModes').hidden=!recorded;
    if(!recorded)return;
    url=img.src;
    cues=window.ISLE_CUES[n-1];parts=cues.map(()=>[]);

    let i=0,used=0;
    // Walk text nodes only, preserving the original vocabulary and speaker buttons.
    function bind(para){
      for(const elem of [...para.childNodes]){
        if(elem.nodeType===1&&elem.classList.contains('speaker'))continue;
        const content=elem.textContent;
        let k=0;
        while(k<content.length){
          const len=Math.min(content.length-k,cues[i][0]-used);
          const value=content.slice(k,k+len);
          let target=elem;
          if(elem.nodeType===3){
            target=document.createElement('span');target.className='z-phrase';
            target.dataset.cue=String(i);target.textContent=value;
            elem.before(target)
          }
          parts[i].push(target);k+=len;used+=len;
          if(used===cues[i][0]){i++;used=0}
        }
        if(elem.nodeType===3)elem.remove()
      }
    }
    bind($('pageTitle'));
    for(const para of $('paragraphs').querySelectorAll(':scope > p'))bind(para);
    if(p.task){
      const start=i;
      function bindTask(){
        i=start;used=0;
        for(let j=start;j<parts.length;j++)parts[j]=[];
        bind($('challenge').querySelector('h2'));
        bind($('challenge').querySelector('.prompt'));
        if(active>=start)active=-1;
      }
      bindTask();
      rebindTask=()=>{bindTask();switchMode()}
    }
    if(i!==cues.length||used)throw Error('Island narration mismatch '+n);
    scene=window.islandScore(canvas,n,cues);
    switchMode()
  }
  img.addEventListener('load',sync);
  audio.addEventListener('playing',()=>{
    if(!audio.paused && audio.hasAttribute('src'))started=true
  });
  audio.addEventListener('ended',reset);
  audio.addEventListener('emptied',()=>{if(!audio.hasAttribute('src'))reset()});
  for(const ev of ['playing','pause','loadeddata','seeked','seeking','ended','emptied','error','waiting'])audio.addEventListener(ev,sync);
  audio.addEventListener('timeupdate',()=>{if(mode!=='live'||audio.paused||!visible||$('readerBody').classList.contains('text-mode'))refresh()});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',clear);
  new MutationObserver(sync).observe($('readerBody'),{attributes:true,attributeFilter:['class']});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe($('plate'));
  return {page,clear:reset}
};

