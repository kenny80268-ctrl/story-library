// Shared presentation. Story engines keep control of navigation, gates, saves and track selection.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const one = selector => document.querySelector(selector);
const node = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const button = (text, id, action) => {
  const b = node('button','ghost',text);
  b.type = 'button';
  b.id = id;
  b.onclick = action;
  return b;
};
const book = $('library') ? 'mist' : $('picture') ? 'dino' : $('bookdata') ? 'guozi' : window.ZERO ? 'zero' : window.CHESS ? 'chess' : $('islandBar') ? 'island' : 'starcrew';
const dino = book === 'dino', mist = book === 'mist';
const body = document.body, reader = $('reader'), spread = $('readerBody') || reader;
const stage = $('pageStage') || $('art'), article = $('textPage') || one('#reader article');
const story = $('paragraphs') || $('lines'), head = one('.readerhead') || one('header');
const audio = $('aiAudio') || $('voice'), play = $('audioPlay'), stop = $('stop');
const prefsKey = 'story-reading-v2', speeds = [0.75, 1, 1.25, 1.5];
const number = () => Number(dino ? reader.dataset.scene : $('pageNum').value);
body.dataset.reader = book;
head.classList.add('r-header');
spread.classList.add('r-book');
stage.classList.add('r-art');
article.classList.add('r-paper');
story.classList.add('r-prose');
$('back').textContent = '‹ 書架';
$('back').setAttribute('aria-label','回到書架');

// Keep each book's own equipment and collection controls at the top.
const equipment = node('div','r-equipment');
if (dino) {
  equipment.append($('map'), $('pal'), $('album'));
  head.append($('settings'));
  one('.bar').remove();
} else {
  for (const id of ['characters','inventory']) if ($(id)) equipment.append($(id));
}
const dialog = node('dialog','r-settings');
dialog.id = 'readingPrefs';
dialog.setAttribute('aria-labelledby','rHeading');
body.append(dialog);
const close = button('✕','closePrefs',()=>dialog.close());
close.setAttribute('aria-label','關閉設定');
const heading = node('h2',null,'閱讀設定');
heading.id = 'rHeading';
const settings = $('settings') || button('Aa','settings');
head.append(settings);
head.insertBefore(equipment, $('tocButton'));
settings.textContent = 'Aa';
settings.setAttribute('aria-label','閱讀設定');
settings.setAttribute('aria-haspopup','dialog');
// Capture selected prose before the settings dialog moves focus.
let passage='';
settings.addEventListener('pointerdown',()=>{
  const selection=window.getSelection();
  passage=selection && article.contains(selection.anchorNode) ? selection.toString().trim() : '';
});
settings.onclick = () => dialog.showModal();
dialog.addEventListener('close',()=>{passage='';});
const group = (...items) => {
  const line = node('div','r-row');
  line.append(...items);
  dialog.append(line);
  return line;
};
const sample = node('p','r-sample','翻開一頁，故事就開始了。');
const note = node('p','r-note','全館共用字級、字體、日夜模式和語速。');
group(heading, close);
dialog.append(sample);
const size = node('output');
const minus = $('smaller') || button('A−','smaller');
const plus = $('larger') || button('A＋','larger');
minus.setAttribute('aria-label','縮小文字');
plus.setAttribute('aria-label','放大文字');
group(node('strong',null,'字級'),minus,size,plus);
const sans = button('黑體','sans',()=>change({face:'sans'}));
const serif = button('明體','serif',()=>change({face:'serif'}));
group(node('strong',null,'字體'),sans,serif);
const day = button('☀ 日間','useDay',()=>change({theme:'day'}));
const night = button('☾ 夜間','useNight',()=>change({theme:'night'}));
group(node('strong',null,'色調'),day,night);
dialog.append(note);
const mode = $('viewMode') || button('文字模式','viewMode',()=>{
  spread.classList.toggle('text-mode');
  mode.setAttribute('aria-pressed',String(spread.classList.contains('text-mode')));
  mode.textContent = spread.classList.contains('text-mode') ? '回到圖文頁' : '文字模式';
});
const options = group(mode);
if (!dino) {
  options.append($('full'),$('selectedSpeak'));
  if (mist) {
    $('pdf').textContent='原書 PDF';
    options.append($('pdf'));
  }
  one('.text-options').hidden = true;
}
options.addEventListener('click',e=>{
  if (!e.target.closest('button,a')) return;
  dialog.close();
  if (e.target === mode) {
    if (mist && number()!==53) article.hidden=false;
    showVocabulary();
    window.scrollTo(0,0);
  }
});
dialog.addEventListener('click',e=>{
  if (e.target!==dialog) return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close();
});

// Same transport, including seeking, for all prerecorded stories. Move the original
// controls, retaining each engine's own rules for reaching a decision during autoplay.
const dock = dino ? one('footer') : one('.bottom');
const nav = dino ? one('footer nav') : one('.bottom .nav');
const controls = dino ? $('deck') : one('.read-tools');
dock.classList.add('r-dock');
nav.classList.add('r-nav');
controls.classList.add('r-controls');
const counter = dino ? node('span','r-position') : one('.page-counter');
const status = $('voiceStatus');
const center = node('div','r-center');
const seek = node('input','r-seek');
seek.type='range';
seek.id='audioSeek';
seek.setAttribute('aria-label','配音播放進度');
seek.min=0;
seek.step=0.1;
seek.value=0;
const elapsed = node('span','r-time');
const speed = node('select');
speed.id='speed';
speed.setAttribute('aria-label','配音速度');
for (const n of speeds) speed.add(new Option(n+'×',String(n)));
speed.onchange=()=>change({speed:Number(speed.value)});
const auto = dino ? $('auto').parentElement : $('autoRead');
auto.classList.add('r-auto');
if(dino) $('auto').setAttribute('aria-label','連續播放');
const transport = node('div','r-transport');
transport.append(play,stop,auto,speed);
stop.textContent='■';
stop.setAttribute('aria-label','停止朗讀');
stop.title='停止朗讀';
const timeline = node('div','r-timeline');
timeline.append(seek,elapsed);
controls.append(transport,timeline);
if (!dino) center.append($('speak'));
center.append(controls,counter);
nav.replaceChildren($('prev'),center,$('next'));
dock.append(status);
audio.controls=false;
audio.classList.add('r-source');
const time = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function clock() {
  const end=audio.duration, ready=Number.isFinite(end) && end>0 && audio.hasAttribute('src');
  timeline.hidden=!ready;
  if (!ready) return;
  seek.max=end;
  seek.value=audio.currentTime;
  elapsed.textContent=time(audio.currentTime)+' / '+time(end);
  seek.setAttribute('aria-valuetext',elapsed.textContent);
}
seek.oninput=()=>{ if(Number.isFinite(audio.duration)) audio.currentTime=Number(seek.value); };
function paintPlayer() {
  const paused=audio.paused;
  const title=paused ? (audio.currentTime>0&&!audio.ended?'繼續':'朗讀') : '暫停';
  play.replaceChildren(node('span','r-play-icon',paused?'▶':'Ⅱ'),title);
  play.setAttribute('aria-label',title+' · AI 故事朗讀');
  play.title=title+' · AI 故事朗讀';
  clock();
}
if (!dino) {
  const start=play.onclick;
  play.onclick=()=>{
    if (!audio.paused) return audio.pause();
    if (audio.hasAttribute('src') && !audio.error && !audio.ended && audio.currentTime>0) {
      audio.play().catch(e=>{if(e.name!=='AbortError')status.textContent='請再按一次朗讀。'});
    } else start();
  };
}
for(const e of ['pause','play','ended','emptied','error','seeked']) audio.addEventListener(e,paintPlayer);
for(const e of ['timeupdate','durationchange','loadedmetadata']) audio.addEventListener(e,clock);
for(const control of [speed,seek])control.addEventListener('keydown',e=>e.stopPropagation());
// Recalculate the safe area when the controls change. Write outside the
// layout pass, so WebKit can finish resizing the viewport before the update.
let frame;
function measure() {
  if(frame)return;
  frame=requestAnimationFrame(()=>{
    frame=0;
    if(!body.classList.contains('r-active'))return;
    const style=document.documentElement.style;
    const height=dock.offsetHeight+'px';
    if(style.getPropertyValue('--r-bottom')!==height)style.setProperty('--r-bottom',height);
  });
}
const sizeChanges=new MutationObserver(measure);
sizeChanges.observe(status,{childList:true,characterData:true,subtree:true});
sizeChanges.observe(dock,{attributes:true,attributeFilter:['hidden','aria-pressed'],subtree:true});
window.addEventListener('resize',measure);
document.fonts?.ready.then(measure);

const baseFont = parseInt(document.documentElement.style.getPropertyValue(dino?'--scale':'--reading-size')) || 22;
const defaults={theme:body.classList.contains('day')?'day':'night',font:baseFont,face:'sans',speed:1};
let prefs;
function load() {
  let v;
  try { v=JSON.parse(localStorage.getItem(prefsKey)); } catch {}
  prefs={
    theme:['night','day'].includes(v?.theme)?v.theme:defaults.theme,
    font:Number.isInteger(v?.font)&&v.font>=16&&v.font<=34?v.font:defaults.font,
    face:v?.face==='serif'?'serif':'sans',
    speed:speeds.includes(v?.speed)?v.speed:1
  };
  apply();
}
function apply() {
  const light=prefs.theme==='day';
  body.classList.toggle('day',light);
  if(dino)body.classList.toggle('night',!light);
  if($('theme'))$('theme').textContent=light?'☀ 日間':'☾ 夜間';
  body.classList.toggle('r-serif',prefs.face==='serif');
  document.documentElement.style.setProperty('--reading-size',prefs.font+'px');
  size.textContent=prefs.font+' px';
  minus.disabled=prefs.font<=16;
  plus.disabled=prefs.font>=34;
  for (const [control,on] of [[day,light],[night,!light],[serif,prefs.face==='serif'],[sans,prefs.face==='sans']])
    control.setAttribute('aria-pressed',String(on));
  speed.value=String(prefs.speed);
  if(audio.currentTime>0 && audio.readyState>=2)audio.playbackRate=prefs.speed;
}
function change(fields) {
  Object.assign(prefs,fields);
  apply();
  try {localStorage.setItem(prefsKey,JSON.stringify(prefs));}
  catch {note.textContent='這台裝置暫時無法儲存設定，本次閱讀仍可使用。';}
}
plus.onclick=()=>change({font:Math.min(34,prefs.font+2)});
minus.onclick=()=>change({font:Math.max(16,prefs.font-2)});
if($('theme'))$('theme').onclick=()=>change({theme:body.classList.contains('day')?'night':'day'});
window.addEventListener('storage',e=>{if(e.key===prefsKey)load();});
window.addEventListener('pageshow',e=>{if(e.persisted)load();});
// Some media engines treat a rate change during MP3 decoding as an
// immediate end of track. Apply once per new source, after playback begins.
let speedPending=true;
audio.addEventListener('loadstart',()=>{speedPending=true;});
audio.addEventListener('timeupdate',()=>{
  if(!speedPending || audio.paused || audio.currentTime<=0 || audio.readyState<2)return;
  speedPending=false;
  if(prefs.speed!==1 && audio.playbackRate!==prefs.speed)audio.playbackRate=prefs.speed;
});
load();

// Entries follow each page's quoted phrases. Empty slots are written clues,
// passwords and other quotations that should not receive a speaker.
const mistVoices={
  5:['老闆'],6:['墨墨','阿洛',null,'阿洛'],8:['門後','老人','墨墨','阿洛','老人'],
  9:['墨墨','阿洛'],10:['阿洛','墨墨'],11:['墨墨',null,'林叔叔'],13:['阿洛'],
  14:[null,null,'墨墨'],16:['墨墨','身後'],17:['阿洛'],18:['墨墨','墨墨'],
  21:[null,'墨墨'],22:[null,'阿洛'],23:['錄音','墨墨','阿洛'],24:[null,'阿洛'],
  25:['墨墨'],26:[null,'阿洛'],27:['灰帽人'],29:['列車長'],30:['女孩',null,'阿洛'],
  31:['廣播','墨墨'],32:['程先生','墨墨'],34:['阿洛','女孩','墨墨'],
  35:['墨墨','阿洛'],37:['墨墨',null,null,'男孩'],38:['阿洛'],
  39:['阿洛','女孩','小晴'],40:['程先生','小晴','程先生'],41:['小晴','程先生'],42:['林叔叔','外婆'],
  43:['阿洛','墨墨'],46:[null,null,'墨墨','阿洛'],48:['小晴'],49:[null,'外婆','小晴'],
  50:['墨墨','墨墨'],51:['小晴','墨墨']
};
const roles=$('voiceroles') ? JSON.parse($('voiceroles').textContent) : {};
function speakers(n) {
  if (mist) return mistVoices[n] || [];
  const cast={x:'小宇',m:'墨球',y:'以安',c:'辰辰',a:'阿哲',t:n<10?'老師':'紀老師',
    d:n===19?'夢中聲音':n===46?'人影':n>=76?'沈老師':'無名師',
    p:n===10?'紙偶':'紙鶴',r:n===43?'錄音':'機械聲'};
  return (roles[n]||[]).map(role=>cast[role]);
}
const dinoCast={kid:'阿澄',bird:'快快',gran:'織籃婆婆',young:'九歲爸爸',dad:'爸爸'};
function dialogue(n) {
  const names=speakers(n);
  let i=0;
  if(dino) {
    dinoCast.gran=n===3?'神祕訊息':'織籃婆婆';
    dinoCast.bird=n===14?'郵差':'快快';
  }
  for(const p of story.querySelectorAll('p')) {
    if (dino && dinoCast[p.dataset.who]) p.prepend(node('span','speaker',dinoCast[p.dataset.who]));
    if (names.length) {
      // Split only text nodes. Inline word buttons and their handlers stay intact.
      const walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
      const texts=[];
      while(walk.nextNode())texts.push(walk.currentNode);
      for(const text of texts) {
        let tail=text;
        for(const match of [...text.data.matchAll(/「/g)]) {
          const name=names[i++];
          const start=tail.data.indexOf('「');
          tail=tail.splitText(start);
          if(name)tail.before(node('span','speaker',name));
          tail=tail.splitText(1);
        }
      }
    }
  }
  for(const tag of story.querySelectorAll('.speaker')) {
    const name=tag.textContent;
    tag.dataset.color=/^(小宇|阿洛|阿澄|阿禾|阿澈|小葵)$/.test(name)?'orange':
      /^(墨球|墨墨|小米|豆豆|快快|阿龜)$/.test(name)?'mint':
      /婆|奶奶|阿哲|小晴|女孩|紙鶴|爸爸/.test(name)?'violet':
      /小逗|以安|男孩|叔叔|老師/.test(name)?'blue':'rose';
  }
}
// Place the word card below the illustration on wide displays and after the
// story on narrow ones. Keep word buttons outside the swipe area.
const scene=node('div','r-scene');
stage.before(scene);
scene.append(stage);
if (dino) {
  const box=node('section','vocab'), words=node('div');
  box.id='vocabBox';
  words.id='vocabWords';
  box.append(node('h3',null,'✧ 字詞小助手'),words);
  $('extras').before(box);
}
const wide=matchMedia('(min-width: 721px) and (orientation: landscape)');
function placeVocabulary() {
  const box=$('vocabBox');
  if (wide.matches && !spread.classList.contains('text-mode')) scene.append(box);
  else if(dino) $('extras').before(box);
  else article.append(box);
}
wide.addEventListener('change',placeVocabulary);
function showVocabulary() {
  if(dino) {
    const key=one('#extras [data-action=word]');
    if(key) {
      const [term,sound]=window.DINO.pages[number()-1].vocab;
      key.textContent=term+'　'+sound;
      $('vocabWords').replaceChildren(key);
    }
  } else one('.text-options').hidden=true;
  $('vocabBox').hidden=!number() || !$('vocabWords').childElementCount;
  placeVocabulary();
}

// The original printed spreads are 983 x 1390. Show just their illustration
// with the very same cached asset. All coordinates are in source pixels.
const crop=mist ? node('div','r-crop') : null;
if (mist) {
  stage.append(crop);
  crop.append($('pageImage'));
}
function mistPage(n) {
  const data=window.BOOKS.find(b=>b.id==='mist');
  const sheet=data.pages[n-1];
  const title=$('pageTitle');
  const lines=sheet.paragraphs.join('\n').split('\n');
  article.hidden=n===53;
  spread.classList.toggle('r-appendix',n>=52);
  const img=$('pageImage');
  const opener=n>=4 && n<=44 && n%8===4;
  // The new jacket is a complete 2:3 painting. Only the contents page
  // still uses the clock tower detail from the original printed cover.
  const [x,y,w,h]=n===1 || n>=52?[0,0,983,1390]:n===3?[67,218,848,368]:
    n===2 || opener?[66,265,851,853]:[67,183,848,418];
  if(n===2)img.src='books/mist/001.webp';
  img.alt=n===1?'霧鎮怪奇事件簿封面，阿洛與墨墨在鐘樓前':n===2?'霧鎮鐘樓':sheet.title+' 插圖';
  crop.classList.toggle('front',n===1);
  crop.style.aspectRatio=n===1?'2 / 3':w+' / '+h;
  img.style.width=(98300/w)+'%';
  img.style.left=(-100*x/w)+'%';
  img.style.top=(-100*y/h)+'%';
  const prose = (...sentences)=>story.replaceChildren(...sentences.map(t=>node('p',null,t)));
  if(n===1) {
    title.textContent=lines[0];
    prose(lines[2],lines[3]);
    story.append(button('翻開事件簿 →','openMystery',()=>$('next').click()));
  } else if(n===2) {
    title.textContent='目錄';
    prose(lines[4]);
    for(const item of data.toc.filter(t=>t.page>=4)) {
      const jump=button(item.title,'case'+item.page,()=>window.storyIndex.go(item.page));
      jump.classList.add('r-link');
      story.append(jump);
    }
  } else if(n===3) {
    title.textContent='認識冒險夥伴';
    prose('阿洛　'+lines.slice(6,10).join(''),'墨墨　'+lines.slice(10,14).join(''),lines.slice(15).join(''));
  } else if(opener) {
    title.textContent=lines[1];
    prose(lines[2]);
  } else if(n===52||n===54) {
    title.textContent=lines[3];
    const entries=lines.slice(5).join('\n').split(/^(?=\d\d$)/m).filter(Boolean);
    prose(lines[4],...entries.map(text=>text.trim().replace('\n','　').replace(/\n/g,'')));
  }
}
const contents=window.createStoryContents(book,window.storyIndex,audio);
function render() {
  if(reader.hidden)return;
  const n=number();
  body.classList.add('r-active');
  contents.sync();
  if(mist)mistPage(n);
  if(dino) {
    counter.textContent=n?'第 '+n+' 幕  /  64':'共 64 幕';
    mode.hidden=!n;
    if(!n){
      spread.classList.remove('text-mode');
      mode.setAttribute('aria-pressed','false');
      mode.textContent='文字模式';
    }
  }
  dialogue(n);
  showVocabulary();
  paintPlayer();
  dock.classList.toggle('r-silent',play.hidden);
  speed.hidden=play.hidden;
  measure();
}
function home() {
  contents.close();
  body.classList.remove('r-active');
  if(dialog.open)dialog.close();
  document.documentElement.style.removeProperty('--r-bottom');
}
window.ReaderUI={render,home,selection:()=>passage};
render();
})();
