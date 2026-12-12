'use strict';
const $=id=>document.getElementById(id),books=window.BOOKS, KEY='story-library-v1';
const getStore=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return {}}};let store=getStore(),book=null,page=1,mode=false,activeWord=null,readingSize=22;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function path(b,p){return `books/${b.id}/${String(p).padStart(3,'0')}.webp`}
function pos(b){return Math.min(b.pages.length,Math.max(1,Number(store[b.id]?.page)||1))}
let voiceRun=0;
function stopVoice(){voiceRun++;if('speechSynthesis'in window)speechSynthesis.cancel();$('voiceStatus').textContent=''}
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
function shelf(){stopVoice();book=null;document.body.classList.remove('reading');$('library').hidden=false;$('reader').hidden=true;$('count').textContent=`${books.length} 本故事`;const root=$('books');root.replaceChildren();for(const b of books){const card=el('article',undefined,'book'),img=el('img',undefined,'cover');img.src=path(b,1);img.alt=b.title+' 封面';const info=el('div',undefined,'book-info'),p=pos(b),started=!!store[b.id];info.append(el('span',b.genre,'genre'),el('h3',b.title),el('p',b.subtitle),el('p',b.description));const bar=el('div',undefined,'mini-progress'),fill=el('i');fill.style.width=(started?p/b.pages.length*100:0)+'%';bar.append(fill);info.append(bar,el('p',started?`上次停在 ${p} / ${b.pages.length} 頁`:`${b.pages.length} 頁 · 尚未開始`));const btn=el('button',started?'繼續閱讀 →':'打開故事 →','primary');btn.onclick=()=>openBook(b,p);info.append(btn);card.append(img,info);root.append(card)}const last=books.find(b=>b.id===store.lastBook)||books[0];$('resume').textContent=store[last.id]?'繼續上次的冒險　→':'開始冒險　→';$('resume').onclick=()=>openBook(last,pos(last));window.scrollTo(0,0)}
function openBook(b,p){book=b;page=p;mode=!!store.textMode;document.body.classList.add('reading');$('library').hidden=true;$('reader').hidden=false;$('bookTitle').textContent=b.title;$('pageTotal').textContent=' / '+b.pages.length;$('pageNum').max=b.pages.length;$('pdf').href=`books/${b.id}/book.pdf`;$('toc').hidden=true;$('tocButton').setAttribute('aria-expanded','false');const toc=$('toc');toc.replaceChildren();for(const item of b.toc){const btn=el('button',undefined,'ghost');btn.dataset.page=item.page;btn.append(el('span',item.title),el('small',String(item.page)));btn.onclick=()=>{setPage(item.page);toc.hidden=true;$('tocButton').setAttribute('aria-expanded','false')};toc.append(btn)}setPage(p)}
function showWord(v){activeWord=v;$('wordTitle').textContent=v.word;$('zhuyin').textContent=v.zhuyin;$('meaning').textContent=v.meaning;if(!$('wordDialog').open)$('wordDialog').showModal()}
function richParagraph(t,vs){const p=el('p');let cursor=0;while(cursor<t.length){let hits=vs.map(v=>({v,i:t.indexOf(v.word,cursor)})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i||b.v.word.length-a.v.word.length);if(!hits.length){p.append(document.createTextNode(t.slice(cursor)));break}const {v,i}=hits[0];p.append(document.createTextNode(t.slice(cursor,i)));const btn=el('button',v.word,'inline-word');btn.onclick=()=>showWord(v);p.append(btn);cursor=i+v.word.length}return p}
function renderMode(){ $('textPage').hidden=!mode;$('readerBody').classList.toggle('text-mode',mode);$('viewMode').textContent=mode?'回到圖文頁':'文字模式';$('viewMode').setAttribute('aria-pressed',String(mode));store.textMode=mode;save()}
function setPage(n){if(!book)return;stopVoice();n=Number(n);if(!Number.isFinite(n))n=page;page=Math.max(1,Math.min(book.pages.length,Math.trunc(n)));const d=book.pages[page-1],src=path(book,page),img=$('pageImage');img.src=src;img.alt=`${book.title} 第${page}頁：${d.title}`;img.classList.remove('turn');void img.offsetWidth;img.classList.add('turn');$('pageTitle').textContent=d.title;$('paragraphs').replaceChildren(...d.paragraphs.map(t=>richParagraph(t,d.vocab)));$('vocabWords').replaceChildren();$('vocabBox').hidden=!d.vocab.length;for(const v of d.vocab){const btn=el('button',v.word+'　'+v.zhuyin);btn.append(el('span',v.meaning));btn.onclick=()=>showWord(v);$('vocabWords').append(btn)}const part=book.toc.filter(t=>t.page<=page).at(-1);$('chapter').textContent=part?.title||d.title;$('pageNum').value=page;$('progressBar').style.width=page/book.pages.length*100+'%';$('prev').disabled=page===1;$('next').disabled=false;$('next').textContent=page===book.pages.length?'完成・回書架':'下一頁 →';for(const btn of $('toc').children)btn.classList.toggle('active',Number(btn.dataset.page)===part?.page);store[book.id]={page};store.lastBook=book.id;save();history.replaceState(null,'',`#${book.id}/${page}`);renderMode();window.scrollTo(0,0);if(page<book.pages.length){const pre=new Image();pre.src=path(book,page+1)}}
function home(){history.replaceState(null,'','#home');shelf()}
$('back').onclick=home;$('prev').onclick=()=>setPage(page-1);$('next').onclick=()=>{if(page===book.pages.length)home();else setPage(page+1)};$('go').onclick=()=>setPage($('pageNum').value);$('pageNum').addEventListener('keydown',e=>{if(e.key==='Enter')setPage(e.target.value)});$('tocButton').onclick=()=>{$('toc').hidden=!$('toc').hidden;$('tocButton').setAttribute('aria-expanded',String(!$('toc').hidden))};$('viewMode').onclick=()=>{mode=!mode;renderMode()};$('speak').onclick=()=>{const d=book.pages[page-1];say(d.paragraphs.join('\n'))};$('stop').onclick=stopVoice;$('selectedSpeak').onclick=()=>{const t=window.getSelection()?.toString().trim();if(t)say(t);else $('voiceStatus').textContent='先長按或拖曳選取想聽的文字。'};$('wordSpeak').onclick=()=>{if(activeWord)say(activeWord.word,'word')};$('closeWord').onclick=()=>{$('wordDialog').close();stopVoice()};$('wordDialog').addEventListener('click',e=>{if(e.target===$('wordDialog'))$('wordDialog').close()});$('larger').onclick=()=>{readingSize=Math.min(34,readingSize+2);document.documentElement.style.setProperty('--reading-size',readingSize+'px')};$('smaller').onclick=()=>{readingSize=Math.max(16,readingSize-2);document.documentElement.style.setProperty('--reading-size',readingSize+'px')};$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else $('voiceStatus').textContent='此裝置可使用 Safari 加入主畫面，或橫向／直向閱讀。'}catch{$('voiceStatus').textContent='此瀏覽器目前不支援全螢幕。'}};
function theme(){document.body.classList.toggle('day',store.theme==='day');$('theme').textContent=store.theme==='day'?'☀ 日間':'☾ 夜間'}$('theme').onclick=()=>{store.theme=store.theme==='day'?'night':'day';save();theme()};theme();
let touch=null;$('pageStage').addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});$('pageStage').addEventListener('touchend',e=>{if(!touch||!book)return;let dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)setPage(page+(dx<0?1:-1))},{passive:true});document.addEventListener('keydown',e=>{if(!book||$('wordDialog').open||['INPUT','TEXTAREA','BUTTON'].includes(document.activeElement?.tagName))return;if(e.key==='ArrowRight')setPage(page+1);if(e.key==='ArrowLeft')setPage(page-1)});
function route(){const [id,p]=location.hash.slice(1).split('/'),b=books.find(b=>b.id===id);if(b)openBook(b,Number(p)||pos(b));else shelf()}window.addEventListener('hashchange',route);route();
