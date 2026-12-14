(()=>{
'use strict';
const $=id=>document.getElementById(id), audio=$('voice'), art=$('picture'), reader=$('reader');
const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
canvas.width=canvas.height=600;
canvas.setAttribute('aria-hidden','true');
art.append(canvas);
const label=document.createElement('label');
label.className='r-row';
label.innerHTML='<strong>恐龍島朗讀</strong><select id="dinoMode"><option value="live">動態朗讀</option><option value="eco">省電・只標句</option><option value="still">靜態</option></select>';
$('readingPrefs').append(label);
const menu=$('dinoMode'), key='story-dino-mode';
let mode=matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'live';
try{mode=localStorage.getItem(key)||mode}catch{}
menu.value=mode;
let n,cues=[],active=-1,frame=0,visible=true,last=-1;
menu.onchange=()=>{
  mode=menu.value;
  try{localStorage.setItem(key,mode)}catch{}
  sync();
};
// Centres in percent of the original square illustration, in reading order.
const shots=[
 'rain 76 6','spark 48 48','beam 54 51','spark 50 51',
 'spark 38 70','song 58 43','fire 33 41','ring 51 52',
 'rain 49 5','beam 52 50','water 46 72','beam 50 26',
 'dust 42 72','song 54 58','mail 50 31','ring 50 38',
 'leaf 55 5','leaf 35 8','leaf 73 6','song 37 51',
 'wind 52 40','mail 52 35','bubble 44 72','water 43 85',
 'song 38 48','song 48 44','spark 49 49','leaf 34 6',
 'wind 56 37','dust 44 79','steam 48 37','fire 72 76',
 'steam 62 41','fire 48 60','spark 54 52','fire 61 72',
 'spark 48 66','ring 55 47','ring 49 53','spark 54 69',
 'bubble 37 91','water 51 76','beam 46 35','bubble 67 83',
 'spark 56 38','dust 48 63','bubble 49 86','beam 53 58',
 'spark 49 62','ring 51 56','ring 51 45','beam 51 40',
 'beam 46 38','ring 49 49','ring 51 43','spark 72 61',
 'dust 38 65','spark 53 62','mail 48 41','beam 51 49',
 'wind 55 37','leaf 48 5','mail 52 32','spark 50 66'
].map(s=>s.split(' '));
const tau=2*Math.PI;
function draw(t,i){
  const [kind,x,y]=shots[n-1], u=t/100, beat=Math.sin(Math.PI*(t-cues[i][1])/(cues[i][2]-cues[i][1]));
  c.save();c.scale(6,6);c.translate(+x,+y);
  c.lineCap='round';
  const cold=['water','bubble','beam','rain'].includes(kind);
  c.fillStyle=c.strokeStyle=cold?'#b1f7ff':'#ffdf80';
  function path(points,w){
    c.lineWidth=w;c.beginPath();for(const p of points)c.lineTo(...p);c.stroke();
  }
  if(kind==='beam'||kind==='ring'){
    c.globalAlpha=.18+.22*beat;
    c.globalCompositeOperation='lighter';
    const glow=c.createRadialGradient(0,0,0,0,0,16+beat*6);
    glow.addColorStop(0,c.fillStyle);glow.addColorStop(1,'transparent');
    c.fillStyle=glow;c.fillRect(-23,-23,46,46);
  }
  for(let j=0;j<({rain:52,ring:3,water:4,mail:1,wind:4,song:3}[kind]||13);j++){
    const a=(u*(kind==='rain'?1.1:.26+j%4*.034)+j*.618)%1,b=Math.sin(j*31+n),f=Math.sin(Math.PI*a);
    c.save();c.globalAlpha=f*(.52+.42*beat);
    switch(kind){
      case 'rain': c.translate((j*37%115)-x-6*a,110*a-10);path([[0,0],[-.3,4]],.23);break;
      case 'water':case 'ring':
        c.lineWidth=.45;c.beginPath();c.ellipse(0,0,3+a*16,(3+a*16)*(kind==='water'?.21:1),0,0,tau);c.stroke();break;
      case 'wind':case 'mail':
        c.translate(84*a-42,5*Math.sin(a*tau)+b*9);c.rotate(.35*Math.cos(a*tau));
        if(kind==='mail'){
          c.fillStyle='#fff7d8';c.fillRect(-4,-2.6,8,5.2);c.strokeStyle='#ab562d';path([[-4,-2.6],[0,1],[4,-2.6]],.5);
        }else path([[-16,0],[-8,-.6],[0,0]],.46);break;
      case 'leaf':
        c.translate(b*44+6*Math.sin(9*a+j),92*a);c.rotate(a*9+j);c.fillStyle=j%2?'#cce982':'#f4c355';
        c.beginPath();c.ellipse(0,0,1.6,.6,0,0,tau);c.fill();break;
      case 'song':
        c.translate(b*9+12*a,-23*a);c.font='bold 7px serif';c.fillText('♪',0,0);break;
      case 'spark':case 'beam':
        c.translate(18*b,15*Math.cos(j*27+i));c.scale(f,f);path([[-1,0],[1,0]],.45);path([[0,-1.7],[0,1.7]],.5);break;
      default:
        c.translate(b*13+2*Math.sin(a*7+j),-a*26);
        c.beginPath();c.arc(0,0,kind==='bubble'?1.6:kind==='steam'?2+3*a:.6,0,tau);
        if(kind==='bubble'){c.lineWidth=.32;c.stroke()}
        else{if(kind==='steam'){c.fillStyle='white';c.globalAlpha*=.17}c.fill()}
    }
    c.restore();
  }
  c.restore();
}
function paint(){
  const t=audio.currentTime*100;
  const i=mode==='still'||audio.ended?-1:cues.findIndex(([,s,e])=>s<=t&&t<e);
  if(i!==active){
    reader.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
    if(i>=0)reader.querySelectorAll('[data-cue="'+i+'"]').forEach(el=>el.classList.add('speaking'));
    active=i;
  }
  c.clearRect(0,0,600,600);
  if(i>=0&&mode==='live'&&visible)draw(t,i);
}
function tick(now){
  if(now-last>=32){paint();last=now}
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);
  paint();
  if(n&&visible&&!audio.paused&&!document.hidden&&mode==='live'&&!reader.classList.contains('text-mode'))frame=requestAnimationFrame(tick);
}
function bind(){
  n=+reader.dataset.scene;cues=window.DINO_CUES[n-1]||[];active=-1;
  let i=0,used=0;
  for(const row of reader.querySelectorAll('#title,#lines p,#task>h3,#task>p')){
    const walk=document.createTreeWalker(row,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walk.nextNode())if(!walk.currentNode.parentElement.closest('.speaker'))nodes.push(walk.currentNode);
    for(const node of nodes){
      let rest=node.data;
      const frag=document.createDocumentFragment();
      while(rest&&i<cues.length){
        const span=document.createElement('span');
        span.dataset.cue=i;
        span.textContent=rest.slice(0,cues[i][0]-used);
        frag.append(span);used+=span.textContent.length;rest=rest.slice(span.textContent.length);
        if(used===cues[i][0]){i++;used=0}
      }
      frag.append(rest);node.replaceWith(frag);
    }
  }
  sync();
}
reader.addEventListener('click',e=>{
  const hit=e.target.closest('[data-cue]');
  if(!hit||e.target.closest('button')||!getSelection().isCollapsed)return;
  audio.currentTime=Math.max(0,cues[+hit.dataset.cue][1]/100-.05);
  if(audio.paused)$('audioPlay').click();
});
const changes=new MutationObserver(()=>{
  // A hint or puzzle answer replaces the task, leaving the story intact.
  reader.querySelectorAll('[data-cue]').forEach(el=>el.replaceWith(el.textContent));
  bind();
});changes.observe($('task'),{childList:true});changes.observe($('lines'),{childList:true});
for(const event of ['playing','pause','seeking','seeked','ended','emptied','loadeddata'])audio.addEventListener(event,sync);
audio.addEventListener('timeupdate',()=>{if(mode!=='live'||!visible||reader.classList.contains('text-mode'))paint()});
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(reader,{attributes:true,attributeFilter:['class']});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(art);
bind();
})();
