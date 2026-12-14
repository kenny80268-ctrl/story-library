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
const reader=$('reader'), audio=$('aiAudio'), modes=document.createElement('div');
modes.id='listenModes';modes.hidden=true;
modes.innerHTML=`
<div class="z-modes" role="group" aria-label="朗讀模式">
<button type="button" data-mode="still">靜態閱讀</button>
<button type="button" data-mode="live">動態朗讀</button>
<button type="button" data-mode="eco">省電模式</button>
</div>
<small id="cueHint">點句子重聽</small>
<button type="button" id="repeatPage" aria-label="從本頁開頭重播" title="從本頁開頭重播"><svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 1.4 7"/></svg>重播</button>
`;
const spread=$('readerBody'), image=$('pageImage'), crop=image.parentElement;
const canvas=document.createElement('canvas');
canvas.id='kinetic';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');
crop.append(canvas);
spread.before(modes);
const buttons=[...modes.querySelectorAll('[data-mode]')], key='story-guozi-mode';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let mode=reduce.matches?'still':'live';
try{
  const saved=localStorage.getItem(key);
  if(buttons.some(b=>b.dataset.mode===saved))mode=saved
}catch{}
let question=Infinity, scene=null, index=0, cues=[], targets=[], active=-1, visible=true, last=-1;
const run=frameClock(refresh);
function highlight(i){
  if(i===active)return;
  targets[active]?.forEach(el=>el.classList.remove('z-current'));
  targets[i]?.forEach(el=>el.classList.add('z-current'));
  if(i>=question && active<question && !audio.paused && !document.hidden && !document.querySelector('dialog[open]')){
    const box=$('challenge'),rect=box.getBoundingClientRect();
    if(rect.top<0||rect.bottom>window.innerHeight-(document.querySelector('.r-dock')?.offsetHeight||0))
      box.scrollIntoView({block:'center'})
  }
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
  for(const b of reader.querySelectorAll('.g-replay')) b.hidden=mode==='still';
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
  if(index)window.storyIndex.playFrom(t)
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
          part.className=row.matches('.option')?'g-choice-text':'z-phrase';part.dataset.cue=String(i);part.textContent=text;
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

// The choice text retains its original submit action. Only the adjacent
// speaker button seeks, so listening cannot commit or change an answer.
function task(first,labels){
  const box=$('challenge'), label=box.querySelector('.eyebrow'), call=document.createElement('span');
  call.textContent='互動挑戰';
  const choice=label.textContent.startsWith('◆');
  label.replaceChildren(choice?'◆ ':'✦ ',call,choice?' · 劇情選擇，兩條路都可行':' · 文字咒術');
  let pos=bind([call,box.querySelector('h3')],first);
  for(const [j,option] of [...box.querySelectorAll('.option')].entries()){
    const row=document.createElement('div'), replay=document.createElement('button');
    const start=pos,letter=String.fromCharCode(65+j);
    pos=bind([option],pos);
    for(let i=start;i<pos;i++)labels[i]=letter;
    replay.type='button';replay.className='g-replay';
    replay.title='從選項 '+letter+' 開始重聽';
    replay.setAttribute('aria-label',replay.title);
    replay.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z M16 9q3 3 0 6 M19 6q6 6 0 12"/></svg>';
    replay.onclick=()=>playFrom(Math.max(0,cues[start][1]/100-.065));
    row.className='g-option-row'; option.before(row);row.append(option,replay)
  }
}
function fit(){
  if(!image.naturalWidth||!image.naturalHeight||!index)return;
  const scale=Math.min(image.clientWidth/image.naturalWidth,image.clientHeight/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  Object.assign(canvas.style,{width:w+'px',height:h+'px',left:(crop.clientWidth-w)/2+'px',top:(crop.clientHeight-h)/2+'px'})
}
function page(){
  clear();
  const n=window.storyIndex.opening()?0:window.storyIndex.current();
  cues=window.GUOZI_CUES?.[n-1]||[];
  index=cues.length?n:0;
  question=Infinity;scene=null;targets=cues.map(()=>[]);
  modes.hidden=!index;
  reader.classList.remove('z-read');
  if(!index)return;
  const count=bind([$('pageTitle'),...$('paragraphs').querySelectorAll(':scope > p')],0);
  const labels=[];
  if($('challenge').querySelector('.option')){question=count;task(count,labels)}
  if(n===5){
    for(const [i,chip] of [...$('paragraphs').querySelectorAll('.spell-demo span')].entries()){
      targets[i+3].push(chip);targets[i+9].push(chip)
    }
  }
  canvas.width=930;canvas.height=624;fit();
  if(window.guoziScore&&canvas.getContext('2d'))scene=window.guoziScore(canvas,index,cues,count,labels);
  applyMode()
}
window.guoziMotion={page};
image.addEventListener('load',()=>{fit();sync()});
if('ResizeObserver' in window)new ResizeObserver(fit).observe(image);
else window.addEventListener('resize',fit);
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
