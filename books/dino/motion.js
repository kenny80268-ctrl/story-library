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
const reader=$('reader'), audio=$('voice'), canvas=$('kinetic'), modes=$('listenModes');
const buttons=[...modes.querySelectorAll('[data-mode]')], key='story-dino-mode';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let mode=reduce.matches?'still':'live';
try{
  const saved=localStorage.getItem(key);
  if(buttons.some(b=>b.dataset.mode===saved))mode=saved
}catch{}
let started=false,scene=null, index=0, cues=[], targets=[], active=-1, visible=true, last=-1;
const run=frameClock(refresh);
function highlight(i){
  if(i===active)return;
  targets[active]?.forEach(el=>el.classList.remove('z-current'));
  targets[i]?.forEach(el=>el.classList.add('z-current'));
  active=i
}
function hideScene(){
  canvas.hidden=true;
  $('picture').classList.remove('cue-active');
}
function clear(){
  run(false);hideScene();last=-1;highlight(-1)
}
function canPaint(){
  return scene && mode==='live' && visible && !document.hidden && !reader.classList.contains('text-mode')
}
function refresh(){
  $('picture').classList.toggle('before-clue',mode==='live' && !audio.ended && (!started||audio.currentTime===0));
  if(!started || !index || mode==='still' || !audio.hasAttribute('src') || !audio.readyState || audio.error || audio.ended)return clear();
  const t=audio.currentTime;
  let i=-1;
  while(i+1<cues.length && cues[i+1][1]<=t*100+7)i++;
  highlight(i);
  if(!canPaint()||t===0){hideScene();return}
  if(last===t&&!canvas.hidden)return;
  scene(t);last=t;canvas.hidden=false;$('picture').classList.add('cue-active')
}
function sync(){
  refresh();
  run(Boolean(started&&canPaint()&&!audio.paused&&!audio.ended&&audio.readyState>=2&&!audio.seeking))
}
function applyMode(){
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  $('cueHint').textContent=mode==='still'?'安靜看圖，也能聽配音':mode==='eco'?'只標示正在讀的句子':'點句子重聽';
  reader.classList.toggle('z-read',mode!=='still');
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
  if(!index||!audio.hasAttribute('src')||$('sheet').open)return;
  audio.currentTime=t;
  if(audio.paused)$('audioPlay').click();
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

// Preserve vocabulary buttons and speaker labels. The recorded question is always
// the first heading and paragraph. Hints, score and puzzle feedback have no audio.
function bind(rows,start){
  let i=start,used=0;
  for(const row of rows){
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
let question=0;
function task(){
  if(!index||!window.DINO.pages[index-1].task)return;
  if(active>=question)highlight(-1);
  for(let j=question;j<targets.length;j++)targets[j]=[];
  const host=$('task');
  bind([host.querySelector('h3'),host.querySelector('p')].filter(Boolean),question)
}
function page(){
  const changed=index!==Number(reader.dataset.scene);
  if(changed)started=false;
  clear();
  index=Number(reader.dataset.scene);
  cues=window.DINO_CUES?.[index-1]||[];
  scene=null;targets=cues.map(()=>[]);
  modes.hidden=!cues.length;
  if(!cues.length)return;
  question=bind(reader.querySelectorAll('#title,#lines p'),0);
  task();
  if(window.dinoScore && canvas.getContext('2d'))scene=window.dinoScore(canvas,index,cues);
  applyMode()
}
// reader.js replaces the story and the challenge together on a page change.
// A hint only replaces the challenge. Do not reset the soundtrack or the story.
const observer=new MutationObserver(records=>{
  if(records.some(r=>r.target===$('lines')))page();
  else {task();applyMode()}
});
for(const id of ['lines','task'])observer.observe($(id),{childList:true});
// Only a real audio start can arm the stage. Restoring a paused position cannot.
audio.addEventListener('playing',()=>{if(!audio.paused && audio.hasAttribute('src'))started=true});
audio.addEventListener('ended',()=>{started=false});
audio.addEventListener('emptied',()=>{if(!audio.hasAttribute('src'))started=false});
$('stop').addEventListener('click',()=>{started=false;clear();refresh()});
for(const ev of ['playing','pause','loadeddata','seeked','seeking','ended','emptied','error','waiting'])audio.addEventListener(ev,sync);
audio.addEventListener('timeupdate',()=>{if(!canPaint()||audio.paused||audio.ended)refresh()});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pageshow',sync);
window.addEventListener('pagehide',clear);
new MutationObserver(sync).observe(reader,{attributes:true,attributeFilter:['class']});
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;sync()
}).observe($('picture'));
page()
})();
