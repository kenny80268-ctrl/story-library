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

window.zeroMotion = function(fromPhrase){
  const $=id=>document.getElementById(id), audio=$('aiAudio'), img=$('pageImage'), canvas=$('kinetic');
  if(!window.ZERO_CUES || !window.createTheatre || !canvas.getContext('2d') || typeof Path2D==='undefined')return;
  const modes=[...document.querySelectorAll('#listenModes [data-mode]')], pref='story-zero-mode';
  let mode=matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'live';
  try{
    const saved=localStorage.getItem(pref);
    if(modes.some(b=>b.dataset.mode===saved))mode=saved;
  }catch{}
  const draw=createTheatre(canvas,img);
  let began=false,index=0,track=0,marks=[],parts=[],active=-1,lastTime=-1,visible=true,events=null;
  const change=i=>{
    if(i===active)return;
    parts[active]?.forEach(el=>el.classList.remove('z-current'));
    active=i;parts[i]?.forEach(el=>el.classList.add('z-current'));
  };
  const run=frameClock(()=>refresh());
  function clear(){
    run(false);canvas.hidden=true;change(-1);lastTime=-1;
  }
  function allowed(){
    return mode==='live'&&visible&&!document.hidden&&!$('readerBody').classList.contains('text-mode')
      &&img.complete&&img.naturalWidth>0&&Number(img.dataset.plateId)===track
  }
  function refresh(){
    if(!began||!index||!audio.hasAttribute('src')||audio.error||audio.readyState<1||audio.ended||mode==='still')return clear();
    const t=audio.currentTime;
    let k=-1;
    while(k+1<parts.length&&marks[k+1]<=t+.075)k++;
    change(k);
    if(!allowed()){canvas.hidden=true;return}
    if(t===lastTime&&!canvas.hidden)return;
    draw(index-1,t,events);
    canvas.hidden=false;lastTime=t;
  }
  function sync(){
    refresh();
    run(Boolean(index&&!audio.paused&&!audio.ended&&audio.readyState>=2&&allowed()))
  }
  function alignPlate(){
    if([11,20,65,78,93,98].includes(track)){
      window.zeroPlates.mount(img,$('plate'),$('stillCues'),track,mode==='live'&&!audio.ended);
      lastTime=-1;
    }
  }
  audio.addEventListener('ended',alignPlate);
  audio.addEventListener('play',alignPlate);
  function switchMode(){
    alignPlate();
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    $('cueHint').textContent=mode==='still'?'安靜看圖，也能聽配音':mode==='eco'?'只標示正在讀的句子':'點句子重聽';
    $('paragraphs').classList.toggle('z-read',mode!=='still');
    for(const group of parts)for(const el of group){
      if(el.matches('button'))continue;
      if(mode==='still'){el.removeAttribute('role');el.removeAttribute('tabindex')}
      else{el.setAttribute('role','button');el.tabIndex=0}
    }
    sync()
  }
  for(const b of modes)b.onclick=()=>{
    mode=b.dataset.mode;
    try{localStorage.setItem(pref,mode)}catch{}
    switchMode()
  };
  $('repeatPage').onclick=()=>fromPhrase(0);
  $('paragraphs').addEventListener('click',e=>{
    if(mode==='still'||window.getSelection()?.toString().trim())return;
    const span=e.target.closest('.z-phrase');
    if(span)fromPhrase(Math.max(0,marks[Number(span.dataset.cue)]-.06));
  });
  $('paragraphs').addEventListener('keydown',e=>{
    if(mode!=='still'&&e.target.matches('.z-phrase')&&['Enter',' '].includes(e.key)){
      e.preventDefault();e.target.click();
    }
  });
  // Preserve the live vocabulary buttons and speaker labels. The remaining
  // text nodes can straddle a single cue on either side of a word button.
  function bind(p){
    const pieces=p.lines.flatMap(([,line])=>line.match(/.+?(?:[，。！？：；…、]+[」』]*|$)/gu));
    if(marks.length!==pieces.length+1)throw Error('Cue count '+track);
    parts=pieces.map(()=>[]);
    let i=0,used=0;
    for(const para of $('paragraphs').querySelectorAll(':scope > p')){
      for(const elem of [...para.childNodes]){
        if(elem.nodeType===1&&elem.classList.contains('speaker'))continue;
        const content=elem.textContent;
        let n=0;
        while(n<content.length){
          const len=Math.min(content.length-n,pieces[i].length-used);
          let target=elem;
          if(elem.nodeType===3){
            target=document.createElement('span');target.className='z-phrase';
            target.dataset.cue=String(i);target.textContent=content.slice(n,n+len);
            elem.before(target)
          }
          parts[i].push(target);n+=len;used+=len;
          if(used===pieces[i].length){i++;used=0}
        }
        if(elem.nodeType===3)elem.remove()
      }
    }
    events=window.zeroChoreography(track,pieces,marks);
  }
  function page(n,id,p,recorded){
    began=false;clear();index=recorded?n:0;track=id;marks=[];parts=[];events=null;
    $('listenModes').hidden=!index;
    if(!index)return;
    marks=window.ZERO_CUES[id-1].map(cs=>cs/100);
    const width=n<=20||n>80?768:640;
    if(canvas.width!==width||canvas.height!==640){canvas.width=width;canvas.height=640}
    bind(p);switchMode()
  }
  img.addEventListener('load',sync);
  audio.addEventListener('playing',()=>{if(!audio.paused&&audio.hasAttribute('src'))began=true});
  audio.addEventListener('emptied',()=>{if(!audio.hasAttribute('src'))began=false});
  for(const ev of ['playing','pause','loadeddata','seeked','seeking','ended','emptied','error'])audio.addEventListener(ev,sync);
  audio.addEventListener('timeupdate',()=>{if(mode!=='live'||audio.paused||!visible||$('readerBody').classList.contains('text-mode'))refresh()});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',clear);
  new MutationObserver(sync).observe($('readerBody'),{attributes:true,attributeFilter:['class']});
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe($('plate'))
  }
  return {page,clear:()=>{began=false;clear()},live:()=>mode==='live'}
};

