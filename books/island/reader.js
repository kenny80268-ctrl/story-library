// 無人島生存100天。Story, artwork, audio, and interaction state have separate files.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const data = window.ISLAND;
const tracks = window.ISLAND_AUDIO || {};
const pages = data.pages;
const KEY = 'story-island-100-v1';
const missions = pages.flatMap((p,i) => p.task ? [{...p.task, page:i+1}] : []);
const chapterOf = n => Math.max(0, Math.floor((n-1)/10));
const heading = i => '第'+'一二三四五六七八'[i]+'章｜'+data.chapters[i];
const cast = {kid:'阿禾',mi:'小米',bird:'小逗',gran:'奶奶'};
// Keys 80–82 follow the ending track. All three are still page 80.
const revisions = {"3":"F3","4":"B3","7":"C0","11":"B2","21":"D2","22":"D1","25":"C3","29":"D3","39":"B1","46":"B0","49":"E0","50":"E1","67":"D0","68":"C1","69":"E2","71":"E3","72":"F0","74":"F1","75":"C2","78":"F2","80":"A0","81":"A1","82":"A2"};
const editions = {"A":"53192160308f","B":"42c2aca9c0c1","C":"3462198b2def","D":"38dbe6cbf609","E":"bf60dde16063","F":"87ad927c6be4","G":"306a81f61269"};
function sheet(letter) {
  return 'books/island/plates/'+letter+'.webp?v='+editions[letter];
}
function illustrate(n, p) {
  const img=$('pageImage'), id=trackId(), pick=revisions[id];
  const tile=pick ? +pick[1] : (n-1)%16, side=pick?2:4;
  img.classList.toggle('quartet',Boolean(pick));
  img.style.setProperty('--col',tile%side);
  img.style.setProperty('--row',Math.floor(tile/side));
  img.src=pick?sheet(pick[0]):n?'books/island/a'+Math.ceil(n/16)+'.webp':'books/island/cover.webp';
  img.alt=p?'第 '+n+' 頁插畫，'+p.title:'阿禾和小米捧著發光的海螺，小逗正咬著紅鞋帶。';
  // These two close-ups appear only while their lines are being read.
  if(n===last && !$('birthday').hasAttribute('src')) {
    $('birthday').src=sheet('A');
    $('cake').src=sheet('G');
  }
  window.islandStill($('illustrationDetails'),id);
}
const last = pages.length;
const audio = $('aiAudio');
const status = $('voiceStatus');
const home = 'index.html#home';
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, action, cls = 'ghost') {
  const b = el('button', text, cls);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Math.trunc(Number(value) || 0)));
}
function readState() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {}
  return {};
}
const state = readState();
let page = clamp(state.page, 0, last);
let textMode = !!state.textMode;
let readingSize = clamp(state.font || 22, 16, 34);
let activeWord = null;
function save() {
  Object.assign(state, {page, font: readingSize, textMode});
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
const camp = window.createIslandCamp({data,state,save,go,el,button,$,missions});
function current() { return page===last ? camp.finalPage() : page ? pages[page - 1] : null; }
function trackId() { return page===last ? last+camp.result() : page; }
function track() {
  return /^[a-f0-9]{64}$/.test(tracks[trackId()]) ? tracks[trackId()] : null;
}

// As in Mist, each visit starts in single-page mode. No audio on page load.
let continuous = false;
let voiceRun = 0;
let gate = false;
function resetAudio() {
  motion?.clear();
  ++voiceRun;
  gate = false;
  audio.onended = audio.onplay = audio.onpause = audio.onerror = null;
  audio.pause();
  if (audio.hasAttribute('src')) {
    audio.removeAttribute('src');
    audio.load();
  }
  audio.hidden = true;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  status.textContent = '';
}
function stopVoice() { resetAudio(); }
function syncControls() {
  const hasAi = !!track();
  $('speak').hidden = hasAi;
  $('audioPlay').hidden = !hasAi;
  $('autoRead').hidden = !hasAi || !page;
  $('autoRead').setAttribute('aria-pressed', String(continuous));
  $('autoRead').textContent = '連續播放：' + (continuous ? '開' : '關');
}
$('autoRead').onclick = () => {
  continuous = !continuous;
  gate = false;
  syncControls();
  status.textContent = continuous
    ? (audio.paused ? '連續播放已開啟，點擊 AI 故事朗讀開始。' : '連續播放已開啟。')
    : '連續播放已關閉。';
};
function playAi(offset=0) {
  const digest = track();
  if (!digest) return;
  resetAudio();
  const run = voiceRun;
  const n = page;
  const valid = () => run === voiceRun && n === page;
  const failed = () => {
    if (!valid()) return;
    resetAudio();
    $('speak').hidden = false;
    status.textContent = '音檔載入失敗，請重試或使用裝置朗讀。';
  };
  audio.onplay = () => {
    if (valid() && !audio.paused) status.textContent = '正在播放 AI 多角色配音';
  };
  audio.onpause = () => {
    if (valid() && audio.paused && !audio.ended) status.textContent = 'AI 配音已暫停';
  };
  audio.onerror = () => { if (audio.error) failed(); };
  audio.onended = () => {
    if (!valid() || !audio.ended) return;
    if (!page) { status.textContent = '封面朗讀完畢'; return; }
    if (current().task && !continuous) {
      status.textContent = '到下方完成海島任務吧！';
      $('challenge').scrollIntoView({block:'center'});
    } else if (page === last || !continuous) {
      status.textContent = page === last ? '旅程朗讀完畢！' : 'AI 配音播放完畢';
    } else if (current().task) {
      gate = true;
      status.textContent = '已停在海島任務。按「下一頁」繼續朗讀。';
      $('challenge').scrollIntoView({block: 'center'});
    } else {
      forward(true);
    }
  };
  audio.src = 'books/island/audio/' + String(trackId()).padStart(3, '0') + '.mp3?v=' + digest.slice(0,12);
  if(offset>0){
    audio.addEventListener('loadedmetadata',()=>{
      if(valid()) audio.currentTime=Math.min(offset,audio.duration);
    },{once:true});
  }
  audio.hidden = false;
  status.textContent = '載入 AI 配音…';
  audio.play().catch(error => {
    if (!valid()) return;
    if (error.name === 'NotSupportedError' || audio.error) failed();
    else status.textContent = '請按播放器上的播放鍵繼續朗讀。';
  });
}
$('audioPlay').onclick = () => playAi();
function fromPhrase(t){
  if (!track()) return;
  if (!audio.hasAttribute('src') || audio.readyState<1 || audio.error) return playAi(t);
  gate=false;
  audio.currentTime=t;
  if(audio.paused) audio.play().catch(e=>{if(e.name!=='AbortError')status.textContent='請按朗讀繼續。'});
}
const motion=window.islandMotion?.(fromPhrase);
$('stop').onclick = stopVoice;
window.addEventListener('pagehide', resetAudio);

function say(t,kind='story'){
  if(!('speechSynthesis'in window)){$('voiceStatus').textContent='這個瀏覽器不支援朗讀。';return}
  if(!t.trim())return;
  stopVoice();const run=voiceRun;
  const voices=speechSynthesis.getVoices(),tw=voices.filter(v=>v.lang.toLowerCase().replace('_','-')==='zh-tw');
  const v=tw.find(v=>/natural|neural|enhanced|premium|siri/i.test(v.name))||tw.find(v=>v.default)||tw[0]||voices.find(v=>v.lang.toLowerCase().startsWith('zh'));
  const parts=[];
  if(kind==='word')parts.push({text:t.trim(),dialogue:false});
  else{
    for(const block of t.split(/(「[^」]*」|『[^』]*』)/u)){
      const dialogue=/^[「『]/u.test(block);
      const cleaned=block.replace(/[「」『』]/gu,'').trim();
      if(!cleaned)continue;
      for(const sentence of cleaned.match(/[^。！？!?；;\n]+[。！？!?；;…]*|[。！？!?；;…]+/gu)||[]){
        const text=sentence.trim();if(!text||!/[\p{L}\p{N}]/u.test(text))continue;
        parts.push({text,dialogue});
      }
    }
  }
  if(!parts.length)return;
  let i=0;
  function next(){
    if(run!==voiceRun)return;
    if(i>=parts.length){$('voiceStatus').textContent='朗讀完畢';return}
    const part=parts[i++],u=new SpeechSynthesisUtterance(part.text);
    u.lang='zh-TW';if(v)u.voice=v;
    const question=/[？?]/u.test(part.text),excited=/[！!]/u.test(part.text),mystery=/[……]|突然|低聲|悄悄|神祕/u.test(part.text);
    u.rate=kind==='word'?.80:part.dialogue?(excited?1.02:0.96):mystery?.89:.94;
    u.pitch=kind==='word'?1.0:part.dialogue?(question||excited?1.16:1.10):mystery?.97:1.04;
    u.volume=1;
    u.onstart=()=>{if(run===voiceRun)$('voiceStatus').textContent='正在故事朗讀…'};
    u.onend=()=>{if(run===voiceRun)next()};
    u.onerror=e=>{if(run===voiceRun)$('voiceStatus').textContent=e.error==='canceled'||e.error==='interrupted'?'':'無法朗讀，請確認裝置已安裝中文語音。'};
    speechSynthesis.speak(u);
  }
  next();
}
function pageText() {
  const p = current();
  if (p) return [p.title,...p.lines.map(row=>row[1])].concat(p.task?.prompt || '').join('\n');
  return [data.title, $('pageTitle').textContent, ...Array.from($('paragraphs').querySelectorAll('p')).map(p=>p.textContent)].join('\n');
}
$('speak').onclick = () => say(pageText());
$('selectedSpeak').onclick = () => {
  const selection = window.ReaderUI?.selection() || window.getSelection()?.toString().trim();
  if (selection) say(selection);
  else status.textContent = '先長按或拖曳選取想聽的文字。';
};
function showWord(v) {
  stopVoice();
  activeWord = v;
  $('wordTitle').textContent = v.word;
  $('zhuyin').textContent = v.zhuyin;
  $('meaning').textContent = v.meaning;
  $('wordDialog').showModal();
}
// The dialog close event can arrive after a new page or a new MP3 has started.
let wordRun = null;
$('wordSpeak').onclick = () => {
  if (!activeWord) return;
  say(activeWord.word, 'word');
  wordRun = voiceRun;
};
$('wordDialog').onclose = () => {
  if (wordRun === voiceRun) stopVoice();
  wordRun = null;
};
$('closeWord').onclick = () => $('wordDialog').close();
for (const dialog of [$('wordDialog'), $('modal')]) {
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
}
function richParagraph(t,vs){const p=el('p');let cursor=0;while(cursor<t.length){let hits=vs.map(v=>({v,i:t.indexOf(v.word,cursor)})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i||b.v.word.length-a.v.word.length);if(!hits.length){p.append(document.createTextNode(t.slice(cursor)));break}const {v,i}=hits[0];p.append(document.createTextNode(t.slice(cursor,i)));const btn=el('button',v.word,'inline-word');btn.onclick=()=>showWord(v);p.append(btn);cursor=i+v.word.length}return p}

function renderMode() {
  $('readerBody').classList.toggle('text-mode', textMode && page>0);
  $('viewMode').hidden = !page;
  $('viewMode').textContent = textMode ? '回到圖文頁' : '文字模式';
  $('viewMode').setAttribute('aria-pressed',String(textMode));
  $('textPage').querySelector('.text-options').hidden = !page || !textMode;
  $('vocabBox').hidden = !page || !textMode;
}
function render() {
  const p = current();
  $('bookTitle').textContent = data.title;
  $('chapter').textContent = p ? heading(chapterOf(page)) : data.subtitle;
  $('readerBody').classList.toggle('jacket', !page);
  illustrate(page,p);
  $('pageImage').classList.remove('turn');
  void $('pageImage').offsetWidth;
  $('pageImage').classList.add('turn');
  $('folio').textContent = !p ? '螺旋島　／　探險日記' : (page===last?'第 100 天 · 結局　':'第 '+p.day+' 天　／　') + page+' － '+last;
  $('pageTitle').textContent = p ? p.title : data.subtitle;
  const story = $('paragraphs');
  story.replaceChildren();
  if (!p) {
    story.append(el('p','海螺輕輕敲了三下，把阿禾和小米捲到一座島上。回家的船一百天後才開，船上的小抽屜，卻只裝得下一個心願。'),
                 el('p','沿路收集物資，在「背包與營地」建造木屋、花園和觀星塔。你的選擇會決定最後帶回家的禮物。'),
                 el('p','8 章 · 80 頁 · 24 個任務 · 3 種結局','facts'),
                 button('翻開探險日記 →',()=>go(1),'primary begin'));
  } else {
    const [word,zhuyin,meaning] = p.word;
    const v = {word,zhuyin,meaning};
    for (const [role,line] of p.lines) {
      const para = richParagraph(line,[v]);
      if (role !== 'n') {
        para.className='dialogue '+role;
        para.prepend(el('span',cast[role],'speaker'));
      }
      story.append(para);
    }
    const explain=button(word+'　'+zhuyin,()=>showWord(v),'');
    explain.append(el('span',meaning));
    $('vocabWords').replaceChildren(explain);
    if (p.task) story.append(button(camp.completed(page)?'回顧我的任務 ↓':'動手試一試 ↓',()=>$('challenge').scrollIntoView({block:'center',behavior:'smooth'}),'jump-task'));
    if (page<last && page%10===0) {
      story.append(button('接著讀 '+heading(chapterOf(page+1))+' →',()=>forward(),'jump-task'));
    }
    if (page===last) story.append(button('查看結局收藏 ↓',()=>$('challenge').scrollIntoView({block:'center'}),'jump-task'));
  }
  camp.sync(page);
  camp.mount($('challenge'),page);
  $('pageNum').value = page || '';
  $('pageNum').placeholder = '封面';
  $('pageTotal').textContent = ' / '+last;
  $('prev').disabled = !page;
  $('next').textContent = !page ? '開始閱讀 →' : page===last ? '完成・回書架' : '下一頁 →';
  $('progressBar').style.width = page/last*100+'%';
  renderMode();
  syncControls();
  $('speak').hidden = !!track();
  $('stop').hidden = false;

  save();
  motion?.page(trackId(),p,Boolean(page && track()));
  window.ReaderUI?.render();
}
function go(n, resume=false) {
  resetAudio();
  page=clamp(n,0,last);
  render();
  window.scrollTo(0,0);
  if (resume && continuous && track()) playAi();
}
function forward(auto=false) {
  if (page===last) return back();
  go(page+1,auto || gate);
}
function backward() { if(page) go(page-1); }
function back() { resetAudio(); location.href = home; }
function jump() {
  const n = $('pageNum').valueAsNumber;
  if (Number.isFinite(n)) go(clamp(n, 1, last));
  else $('pageNum').value = page || '';
}
window.storyIndex={
  current:()=>page, source:()=>data, record:()=>state, save, go:n=>go(n)
};
$('back').onclick = back;
$('prev').onclick = backward;
$('next').onclick = () => forward();
$('go').onclick = jump;
$('pageNum').onkeydown = e => { if (e.key === 'Enter') jump(); };
$('viewMode').onclick = () => { textMode = !textMode; renderMode(); save(); };
function theme() {
  document.body.classList.toggle('day', !!state.day);
  $('theme').textContent = state.day ? '☀ 日間' : '☾ 夜間';
}
$('theme').onclick = () => { state.day = !state.day; theme(); save(); };
function size(delta) {
  readingSize = clamp(readingSize + delta, 16, 34);
  document.documentElement.style.setProperty('--reading-size', readingSize + 'px');
}
$('larger').onclick = () => { size(2); save(); };
$('smaller').onclick = () => { size(-2); save(); };
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else status.textContent = '此裝置可使用 Safari 加入主畫面，或橫向／直向閱讀。';
  } catch { status.textContent = '此瀏覽器目前不支援全螢幕。'; }
};
document.addEventListener('keydown', e => {
  if ($('sailAgain').open || $('modal').open || $('wordDialog').open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (document.querySelector('dialog[open]')) return;
  if (['INPUT','SELECT','TEXTAREA','AUDIO','BUTTON'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowRight') forward();
  if (e.key === 'ArrowLeft') backward();
});
let touch = null;
$('pageStage').addEventListener('touchstart', e => {
  touch = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
$('pageStage').addEventListener('touchcancel', () => {touch = null;});
$('pageStage').addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 65 && Math.abs(dx) > 1.5 * Math.abs(dy)) dx < 0 ? forward() : backward();
}, {passive:true});

theme();
size(0);
render();
})();

