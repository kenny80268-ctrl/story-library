(() => {
'use strict';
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

const $=id=>document.getElementById(id);
const reader=$('reader'), audio=$('aiAudio'), modes=$('listenModes');
const spread=$('readerBody'), image=$('pageImage'), crop=image.parentElement;
const canvas=document.createElement('canvas');
canvas.id='kinetic';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
crop.append(canvas);
spread.before(modes);
const buttons=[...modes.querySelectorAll('[data-mode]')], key='story-mist-mode';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let mode=reduce.matches?'still':'live';
try{
  const saved=localStorage.getItem(key);
  if(buttons.some(b=>b.dataset.mode===saved))mode=saved
}catch{}
let scene=null, index=0, cues=[], targets=[], active=-1, visible=true, last=-1;
const run=frameClock(refresh);
function highlight(i){
  if(i===active)return;
  targets[active]?.forEach(el=>el.classList.remove('z-current'));
  targets[i]?.forEach(el=>el.classList.add('z-current'));
  active=i
}
function clear(){
  run(false);canvas.hidden=true;last=-1;highlight(-1)
}
function canPaint(){
  return scene && mode==='live' && visible && !document.hidden && image.complete && image.naturalWidth && !spread.classList.contains('text-mode')
}
function refresh(){
  if(!index || mode==='still' || !audio.hasAttribute('src') || !audio.readyState || audio.error || audio.ended)return clear();
  const t=audio.currentTime;
  let i=-1;
  while(i+1<cues.length && cues[i+1][1]<=t*100+7)i++;
  highlight(i);
  if(!canPaint()||t===0){canvas.hidden=true;return}
  if(last===t&&!canvas.hidden)return;
  scene(t);last=t;canvas.hidden=false
}
function sync(){
  refresh();
  run(Boolean(canPaint()&&!audio.paused&&!audio.ended&&audio.readyState>=2&&!audio.seeking))
}
function applyMode(){
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  $('cueHint').textContent=mode==='still'?'安靜看圖，也能聽配音':mode==='eco'?'只標示正在讀的句子':'點句子重聽';
  reader.classList.toggle('z-read',index>0&&mode!=='still');
  for(const el of reader.querySelectorAll('.z-phrase')){
    if(mode==='still'){el.removeAttribute('role');el.removeAttribute('tabindex')}
    else {el.setAttribute('role','button');el.tabIndex=0}
  }
  sync()
}
for(const b of buttons)b.onclick=()=>{
  mode=b.dataset.mode;
  try{localStorage.setItem(key,mode)}catch{}
  applyMode()
};
function playFrom(t){
  if(!index||document.querySelector('dialog[open]'))return;
  // The shared player creates the source on demand. A first tap may already
  // be halfway through the page, so do the initial seek inside playAi.
  if(!audio.hasAttribute('src')||audio.error){playAi(t);return}
  audio.currentTime=t;
  if(audio.paused)audio.play().catch(e=>{
    if(e.name!=='AbortError')$('voiceStatus').textContent='請再按一次朗讀。'
  });
  else sync()
}
$('repeatPage').onclick=()=>playFrom(0);
reader.addEventListener('click',e=>{
  if(mode==='still'||e.target.closest('button')||window.getSelection()?.toString().trim())return;
  const el=e.target.closest('.z-phrase');
  if(el)playFrom(Math.max(0,cues[Number(el.dataset.cue)][1]/100-.065))
});
reader.addEventListener('keydown',e=>{
  if(mode!=='still'&&e.target.matches('.z-phrase')&&['Enter',' '].includes(e.key)){
    e.preventDefault();if(!e.repeat)e.target.click()
  }
});

// Speaker badges are silent. Keep the original word buttons and their handlers.
// Normalize adjacent text nodes left by dialogue() before splitting the narration.
function bind(rows,start){
  let i=start,used=0;
  for(const row of rows){
    row.normalize();
    const walk=document.createTreeWalker(row,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walk.nextNode())if(!walk.currentNode.parentElement.closest('.speaker'))nodes.push(walk.currentNode);
    for(const node of nodes){
      const word=node.parentElement.closest('.inline-word');
      const frag=document.createDocumentFragment();
      let rest=node.data;
      while(rest && i<cues.length){
        const text=rest.slice(0,cues[i][0]-used);
        const part=word||document.createElement('span');
        if(!word){
          part.className='z-phrase';part.dataset.cue=String(i);part.textContent=text;
          frag.append(part)
        }
        targets[i].push(part);
        rest=rest.slice(text.length);used+=text.length;
        if(used===cues[i][0]){i++;used=0}
      }
      if(!word){if(rest)frag.append(rest);node.replaceWith(frag)}
    }
  }
  return i
}

function page(){
  clear();
  const source=window.storyIndex.source();
  const n=source?.id==='mist'&&!reader.hidden?Number(window.storyIndex.current()):0;
  cues=window.MIST_CUES?.[n]||[];
  index=cues.length?n:0;
  scene=null;targets=cues.map(()=>[]);
  modes.hidden=!index;
  reader.classList.remove('z-read');
  if(!index)return;
  const rows=[...$('paragraphs').querySelectorAll(':scope > p')];
  if(index%8===4){
    // The opening recordings say the part, title and question. Normal story
    // pages begin directly at the first line of prose.
    const part=document.createElement('span');
    part.className='mist-part';
    part.textContent=source.pages[n-1].title.split('｜')[0];
    $('pageTitle').prepend(part);
    rows.unshift($('pageTitle'))
  }
  bind(rows,0);
  canvas.width=848;canvas.height=n%8===4?850:418;
  if(window.mistScore&&canvas.getContext('2d'))scene=window.mistScore(canvas,index,cues);
  applyMode()
}
window.mistMotion={page};
window.addEventListener('shelf-ready',page);
image.addEventListener('load',sync);
for(const ev of ['playing','pause','loadeddata','seeked','seeking','ended','emptied','error','waiting'])audio.addEventListener(ev,sync);
audio.addEventListener('timeupdate',()=>{if(!canPaint()||audio.paused||audio.ended)refresh()});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pageshow',sync);
window.addEventListener('pagehide',clear);
new MutationObserver(sync).observe(spread,{attributes:true,attributeFilter:['class']});
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;sync()
}).observe(crop);
page()
})();
