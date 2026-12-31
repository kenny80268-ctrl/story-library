// Shared Season I reader and multi-role Azure Speech recordings.
(()=>{
'use strict';
const $=id=>document.getElementById(id),key='christmas-whale-2026-v1';
const {chapters:titles,pages}=window.CLOUD_BOOK;
const numbers='一二三四五六七八';
const chapters=titles.map((t,i)=>({title:'第'+numbers[i]+'章｜'+t,pages:pages.slice(i*10,i*10+10)}));
pages.forEach((p,i)=>{p.id=i+1;p.interaction=!!p.quiz});
const contents={pages,chapters};
const intros=window.CLOUD_BOOK.openings.slice(1);
const names={x:'小漁',w:'星點',a:'阿澄',g:'阿公',h:'阿宏伯伯'};
const roles=window.CLOUD_BOOK.roles;
const near=$('readerBody'),frame=$('artFrame'),img=$('pageImage'),canvas=$('kinetic');
const status=$('voiceStatus'),speaking=$('audioPlay'),modal=$('modal'),wordDialog=$('wordDialog');
const modes=[...$('listenModes').querySelectorAll('[data-mode]')];
const audio=$('aiAudio');let canSpeak=false;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,Math.floor(Number(n)||0)));
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function button(text,fn,cls='ghost'){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
let canSave=true;
function warn(){
 canSave=false;$('warn').hidden=false;$('warn').textContent='目前無法儲存，請先記下頁碼。原有紀錄保留。'
}
function stored(k){
 try{const v=JSON.parse(localStorage.getItem(k)??'{}');if(v&&typeof v==='object'&&!Array.isArray(v))return v}catch{}
 if(k===key)warn();return {}
}
const previous=stored(key),prefs=stored('story-reading-v2');
const modeNames={still:'靜態閱讀',live:'動態朗讀',eco:'省電模式'};
const savedMode=Object.keys(modeNames).find(code=>[code,modeNames[code]].includes(previous.mode));
const state={...previous,page:clamp(previous.page,0,80),visited:[],answers:{},
 mode:savedMode||(matchMedia('(prefers-reduced-motion: reduce)').matches?'still':'live'),
 textMode:previous.textMode===true};
if(Array.isArray(previous.visited))state.visited=[...new Set(previous.visited.filter(n=>Number.isInteger(n)&&n>=1&&n<=80))];
for(const p of pages)if(p.quiz&&previous.answers?.[p.id]===p.quiz[2])state.answers[p.id]=p.quiz[2];
state.chapterIntro=!!previous.chapterIntro&&state.page%10===1;
if(!prefs.font&&previous.font)document.documentElement.style.setProperty('--reading-size',clamp(previous.font,16,34)+'px');
if(!prefs.theme&&previous.day)document.body.classList.add('day');
function save(){
 if(!canSave)return;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{warn()}
}
const inDialog=()=>!!document.querySelector('dialog[open]');
const stars=()=>Object.keys(state.answers).length;
const chapter=()=>Math.floor((state.page-1)/10);
const current=()=>!state.chapterIntro&&pages[state.page-1]||null;
const rate=()=>Number($('speed')?.value)||1;
// Each story page owns an individual square WebP illustration.
const artRevision={"004":"6e06302776cc","011":"bd7d30d635c1","026":"2338069a1423","027":"4ab44954328c","030":"7de1cc0aa2e8","032":"a75d004fa173","035":"7fa5b7a00222","036":"dfae72aebf1b","037":"361151959f98","038":"de10c6a4aba6","051":"86891a4e859b","055":"98a2640413dd","057":"7f062c7638a4","059":"205e730e5e59","072":"319b83f44707","079":"5023d7e68bf0","080":"cc4da0cfdc88","chapter-4":"8a1f3a62397e"};
const still=el('canvas');
still.width=still.height=960;
still.setAttribute('aria-hidden','true');
still.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:0';
frame.insertBefore(still,canvas);
function setProp(no){
  still.hidden=no!==4&&no!==29;
  still.style.opacity='1';
  if(!still.hidden)window.whaleStill(still,no);
}
function picture(no,opening){
 let ratio=.75,style='--x:0%;--y:0%;--w:100%;--h:100%',src='books/previews/christmas-whale-2026.webp',alt='聖誕夜，鯨魚來敲窗封面';
 if(no){
  if(!Number.isInteger(no)||no<1||no>80)throw new Error('Unknown story illustration: '+no);
  ratio=1;
  const key=opening?'chapter-'+Math.ceil(no/10):String(no).padStart(3,'0');
  src='books/christmas-whale-2026/art-v2/'+key+'.webp'+(artRevision[key]?'?v='+artRevision[key]:'');
  alt=opening?chapters[chapter()].title+'・扉頁':'第 '+no+' 頁・'+pages[no-1].title;
 }
 setProp(opening?0:no);
 frame.style.cssText='--ratio:'+ratio+';'+style;
 if(img.getAttribute('src')!==src)img.src=src;
 img.alt=alt;frame.setAttribute('aria-label','放大插畫，'+alt);
 resetCamera();
 canvas.width=960;canvas.height=Math.round(960/ratio);
}
// Effects follow the decoded audio clock, never a silent wall-clock preview.
// Pause/buffering freezes the last matching frame; stop/end/page turn clears it.
let lines=[],paint=null,frameId=0,visible=true,last=-Infinity,cueSpan=2;
let active=-1,narrating=false,auto=false,gate=false,timer,sequence=0;
function allowed(){return paint&&state.mode==='live'&&!state.textMode&&visible&&!document.hidden&&!inDialog()&&img.complete&&img.naturalWidth}
function running(){return !!(allowed()&&narrating&&audio.hasAttribute('src')&&!audio.paused&&!audio.ended&&!audio.seeking&&audio.readyState>=2&&desired==null&&active>=0)}
// During dialogue, use a slow push toward the page's focal point. Never start
// a timed transition on render, and never continue moving after audio stalls.
const actionPages=new Set([3,4,5,6,7,10,15,18,19,21,22,26,28,30,33,35,39,40,42,45,46,48,51,52,56,57,59,60,61,62,63,70,71,77,79,80]);
const lockedArt=new Set([4,11,14,26,27,29,30,32,35,36,37,38,44,51,55,57,59,72,79,80]);
function resetCamera(){img.style.transform='';canvas.style.transform='';still.style.opacity='1'}
function storyCamera(t){
 if((state.chapterIntro?state.page===31:lockedArt.has(state.page))||!paint.focus||lines[active]?.choice||lines[active]?.question){resetCamera();return}
 const [x,y]=paint.focus,action=actionPages.has(state.page);
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const span=track.cues[lines.findIndex(l=>l.question)]??track.duration;
 const blend=ease(t/2.2)*ease((span-t)/1.35);
 const phase=t*(action ? .47 : .32);
 const zoom=blend*((action ? .072 : .052)-.025*Math.cos(phase));
 // Travel stays inside the extra crop so a pan can never reveal a blank edge.
 const tx=zoom*((100-x)*.41+9*Math.sin(phase*.71));
 const ty=zoom*((100-y)*.41+7*Math.sin(phase*.89+.24));
 const transform='translate3d('+tx.toFixed(4)+'%,'+ty.toFixed(4)+'%,0) scale('+(1+zoom).toFixed(6)+')';
 img.style.transform=transform;canvas.style.transform=transform
}
function hideMotion(){cancelAnimationFrame(frameId);frameId=0;canvas.hidden=true;resetCamera()}
function draw(){
 if(!running())return;
 timeSync();
 if(!running())return;
 const dt=Math.max(0,Math.min(cueSpan-.001,audio.currentTime-track.cues[active]));
 storyCamera(audio.currentTime);
 canvas.hidden=!paint(audio.currentTime,active,dt,cueSpan);
 if(!still.hidden)still.style.opacity=paint.lifted&&!canvas.hidden?'0':'1';
}
function loop(now){
 frameId=0;if(!running())return;
 if(now-last>=32){last=now;draw()}
 if(running())frameId=requestAnimationFrame(loop)
}
function motion(){
 cancelAnimationFrame(frameId);frameId=0;last=-Infinity;
 if(!allowed()||!audio.hasAttribute('src')||audio.ended||audio.seeking||active<0){canvas.hidden=true;resetCamera();return}
 if(running())loop(performance.now())
}
img.addEventListener('load',motion);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;motion()}).observe(frame);
function mark(i){
 active=i;
 const on=state.mode!=='still';
 lines.forEach((l,k)=>l.targets.forEach(e=>e.classList.toggle('z-current',k===i&&on)));
 if(i<0)return;
 cueSpan=(track.cues[i+1]??track.duration)-track.cues[i];
 if(!on)return;
 const e=lines[i].targets[0],box=e.getBoundingClientRect();
 if(box.top<0||box.bottom>window.innerHeight-(document.querySelector('.r-dock')?.offsetHeight||0)-10)e.scrollIntoView({block:'center'});
}
function syncMode(){
 const still=state.mode==='still';
 for(const b of modes)b.setAttribute('aria-pressed',String(state.mode===b.dataset.mode));
 $('cueHint').textContent=still?'安靜看圖，也能聽朗讀':state.mode==='eco'?'只標示正在讀的句子':'點句子重聽';
 $('reader').classList.toggle('z-read',!still);
 for(const b of $('challenge').querySelectorAll('.g-replay'))b.hidden=still||!canSpeak;
 for(const s of $('reader').querySelectorAll('.z-phrase')){
  if(still||!canSpeak){s.removeAttribute('role');s.removeAttribute('tabindex');s.removeAttribute('title')}
  else{s.setAttribute('role','button');s.tabIndex=0;s.title='點句子重聽'}
 }
 if(active>=0)mark(active);
 motion()
}
for(const b of modes)b.onclick=()=>{state.mode=b.dataset.mode;save();syncMode()};
// Keep the shared reader's play/pause, duration, seek and speed controls.
// A single MP3 per page prevents speech resets between lines. Cue indices
// are measured in the decoded recording, including all dialogue and quizzes.
const trackName=()=>state.chapterIntro?'open-'+(chapter()+1):state.page?String(state.page).padStart(3,'0'):'open-0';
const path=k=>'books/christmas-whale-2026/audio/'+k+'.mp3?v='+(info(k)?.sha||'').slice(0,12);
const wordAudio=document.createElement('audio');
wordAudio.preload='none';
const info=k=>window.CLOUD_AUDIO?.[Math.max(1,state.page)]?.[k];
let track=null,desired=null,from=0,endAt=Infinity;
function loadTrack(){
 track=info(trackName());
 canSpeak=!!track && track.cues.length===lines.length;
 for(const id of ['audioPlay','autoRead','repeatPage','selectedSpeak'])$(id).disabled=!canSpeak;
 if(!canSpeak)status.textContent='這一頁的配音未載入，請連線更新離線書籍。'
}
function transport(){
 $('autoRead').setAttribute('aria-pressed',String(auto));$('autoRead').textContent='連續播放：'+(auto?'開':'關');
}
function clearTimer(){clearTimeout(timer);timer=null}
function stop(msg=''){
 ++sequence;clearTimer();gate=false;endAt=Infinity;desired=null;
 wordAudio.pause();audio.pause();
 if(audio.hasAttribute('src')){audio.removeAttribute('src');audio.load()}
 narrating=false;mark(-1);status.textContent=msg;hideMotion()
}
function pause(){
 clearTimer();narrating=false;audio.pause();wordAudio.pause();motion();
}
function timeSync(){
 if(!track||!audio.hasAttribute('src')||audio.ended||desired!=null)return;
 const t=audio.currentTime;
 if(t>=endAt){stop('已讀完選取的句子。');return}
 const points=track.cues;
 let i=0;while(i+1<points.length&&points[i+1]<=t)i++;
 if(i!==active)mark(i);
}
function ready(){
 if(!canSpeak||!audio.hasAttribute('src'))return;
 if(desired!=null){
  const t=desired;desired=null;
  if(Math.abs(audio.currentTime-t)>.02)audio.currentTime=t
 }
 audio.playbackRate=rate();timeSync()
}
function speak(index=0,limit=Infinity){
 if(!canSpeak)return;
 clearTimer();wordAudio.pause();gate=false;
 const token=++sequence,k=trackName(),src=path(k);
 const alreadyPlaying=narrating&&!audio.paused&&!audio.ended&&audio.getAttribute('src')===src;
 narrating=alreadyPlaying;hideMotion();
 from=clamp(index,0,lines.length-1);endAt=limit;desired=track.cues[from];
 status.textContent='正在載入 AI 配音…';
 if(audio.getAttribute('src')!==src||audio.error){
  audio.setAttribute('src',src);audio.load()
 }else if(audio.readyState>=1)ready();
 mark(from);motion();
 audio.play().catch(e=>{
  if(token===sequence&&e.name!=='AbortError')stop('配音未能播放，請確認已下載或連線後再按一次朗讀。')
 })
}
speaking.onclick=()=>speak();
audio.addEventListener('loadedmetadata',ready);
audio.addEventListener('playing',()=>{
 if(!audio.hasAttribute('src'))return;
 narrating=true;ready();motion();status.textContent='正在播放 AI 多角色配音'
});
audio.addEventListener('pause',()=>{
 if(!audio.hasAttribute('src')||audio.ended||!audio.paused)return;
 narrating=false;motion();status.textContent='已暫停'
});
audio.addEventListener('timeupdate',timeSync);
audio.addEventListener('waiting',()=>{narrating=false;motion()});
audio.addEventListener('seeking',hideMotion);
audio.addEventListener('seeked',()=>{timeSync();motion()});
audio.addEventListener('error',()=>{if(audio.hasAttribute('src'))stop('讀不到本頁配音。請連線更新離線書籍後再試。')});
audio.addEventListener('ended',()=>{
 if(!audio.ended||!audio.hasAttribute('src'))return;
 narrating=false;mark(-1);hideMotion();
 if(Number.isFinite(endAt)){stop('已讀完選取的句子。');return}
 gate=!!current()?.quiz&&auto;
 if(gate){status.textContent='已停在互動關卡。按「下一頁」繼續朗讀。';return}
 if(state.page===80||!auto){status.textContent=state.page===80?'全書朗讀完畢！':'本頁朗讀完畢';return}
 status.textContent='準備翻頁…';const token=sequence;
 timer=setTimeout(()=>{if(token===sequence&&auto)forward(true)},650)
});
function pronounce(){
 const k='word-'+trackName();
 if(!info(k))return;
 wordAudio.src=path(k);wordAudio.playbackRate=rate();
 wordAudio.play().catch(e=>{if(e.name!=='AbortError')status.textContent='請連線更新字詞配音。'})
}
function phrase(text,line){
 if(!text)return;
 const e=el('span',text,'z-phrase');
 const i=lines.indexOf(line);
 e.onclick=()=>{if(canSpeak&&state.mode!=='still'&&!window.getSelection()?.toString().trim())speak(i)};
 e.onkeydown=ev=>{if(['Enter',' '].includes(ev.key)&&!ev.repeat){ev.preventDefault();e.click()}};
 line.targets.push(e);return e
}
function showWord(p){
 pause();$('wordTitle').textContent=p.word;$('zhuyin').textContent=p.sound;$('meaning').textContent=p.meaning;
 $('wordSpeak').onclick=pronounce;wordDialog.showModal();motion()
}
function prose(p,text,row,cast){
 for(const m of text.matchAll(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu)){
  const s=m[0],line={text:s,targets:[]};lines.push(line);
  const parts=s.split(/(?=「)/u);
  for(const part of parts){
   if(part.startsWith('「')){
    const label=names[cast.shift()];if(label)row.append(el('span',label,'speaker'))
   }
   const j=p?part.indexOf(p.word):-1;
   if(j<0)row.append(phrase(part,line));
   else{
    if(j)row.append(phrase(part.slice(0,j),line));
    const w=button(p.word,()=>showWord(p),'inline-word');
    w.setAttribute('aria-label',p.word+'，字詞解釋');line.targets.push(w);row.append(w);
    const suffix=part.slice(j+p.word.length);if(suffix)row.append(phrase(suffix,line))
   }
  }
 }
}
function inventory(){
 const list=el('div',null,'collection');
 for(const p of pages.filter(q=>q.quiz)){
  const success=Object.hasOwn(state.answers,p.id);
  list.append(button((success?'★ ':'☆ ')+'第 '+p.id+' 頁 · '+p.word,()=>{modal.close();go(p.id)},success?'ghost earned':'ghost'))
 }
 showModal('星光收藏　星光徽章 '+stars()+' / 16',el('p','點選星星回到那一頁，找找故事裡的線索。'),list)
}
function count(){$('inventory').textContent='星光收藏 '+stars()}
function challenge(p){
 const box=$('challenge');box.replaceChildren();box.hidden=!p?.quiz&&p?.id!==80;
 if(p?.id===80){box.append(el('h3','全書・完'),el('p','謝謝你陪小漁和星點找到了回家的光。'),button('查看星光收藏',inventory,'primary'));return}
 if(!p?.quiz)return;
 const [question,choices,correct,why]=p.quiz,label=el('div','✦ 互動挑戰 · 港灣觀察隊','eyebrow');
 const q=el('h3');box.append(label,q);const ask={text:question,question:true,targets:[]};
 lines.push(ask);q.append(phrase(question,ask));
 const feedback=el('div',null,'feedback');feedback.setAttribute('role','status');feedback.hidden=true;
 const buttons=[];
 const solved=()=>{
  buttons.forEach((b,i)=>{b.classList.toggle('good',i===correct);b.classList.remove('miss');b.setAttribute('aria-pressed',String(i===correct));b.disabled=true});
  feedback.hidden=false;feedback.replaceChildren(el('div',why),el('div','★ 已收集星光徽章　'+stars()+' / 16','reward'))
 };
 choices.forEach((text,i)=>{
  const char='ABC'[i],row=el('div',null,'g-option-row');
  const b=button(char+'. '+text,()=>{
   const wasGate=gate;stop();gate=wasGate;
   if(correct!==i){b.classList.add('miss');feedback.hidden=false;feedback.textContent='回頭找找這一段的線索，再試一次。';return}
   state.answers[p.id]=i;save();count();solved()
  },'ghost option');
  b.setAttribute('aria-pressed','false');buttons.push(b);
  const idx=lines.length;lines.push({text:'選項'+['一','二','三'][i]+'。'+text,choice:char,targets:[b]});
  const replay=button('',()=>speak(idx),'g-replay');
  replay.title='從選項 '+char+' 開始重聽';replay.setAttribute('aria-label',replay.title);
  replay.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z M16 9q3 3 0 6 M19 6q6 6 0 12"/></svg>';
  row.append(b,replay);box.append(row)
 });
 box.append(feedback,el('p','自由挑戰・不必作答也可直接按下一頁，之後可以回來挑戰。','quiet'));
 if(state.answers[p.id]===correct)solved()
}
function showModal(title,...body){
 pause();modal.classList.remove('character-modal');$('modalBody').replaceChildren(el('h2',title),...body);
 modal.showModal();motion()
}
$('inventory').onclick=inventory;
$('characters').onclick=()=>{
 const cast=[['小漁','喜歡觀察自然的九歲女孩，紅色毛帽、藍色筆記本和金色提燈是她的好夥伴。'],['星點','會飛的星光小鯨魚，正在找尋失散的媽媽。'],['阿澄','戴著芥末黃圍巾的小漁朋友，喜歡做自然課小實驗。'],['阿公','熟悉港灣與燈塔的管理員，提醒孩子用安全又可靠的方式觀察。'],['阿宏伯伯','觀測站的管理員，擅長解讀聲音與光的線索。'],['媽媽','星點的母鯨，身上閃著如銀河般的光芒。']];
 showModal('角色圖鑑',...cast.map(([n,t])=>{const row=el('p',null,'cast-line');row.append(el('strong',n),t);return row}))
};
frame.onclick=()=>{
 const box=el('div',null,'cloud-picture');box.style.cssText=frame.style.cssText;
 const image=img.cloneNode();image.removeAttribute('id');image.style.transform='';box.append(image);
 if(!still.hidden){
   const overlay=still.cloneNode();overlay.style.opacity='1';overlay.getContext('2d').drawImage(still,0,0);box.append(overlay)
 }
 box.onclick=()=>modal.close();showModal(img.alt,box);modal.classList.add('character-modal')
};
$('close').onclick=()=>modal.close();$('closeWord').onclick=()=>wordDialog.close();
modal.addEventListener('close',motion);
wordDialog.addEventListener('close',()=>{wordAudio.pause();motion()});
function textMode(){
 near.classList.toggle('text-mode',state.textMode);$('viewMode').textContent=state.textMode?'回到圖文頁':'文字模式';
 $('viewMode').setAttribute('aria-pressed',String(state.textMode));motion()
}
function render(){
 const n=state.page,p=current(),ch=chapter(),intro=state.chapterIntro;
 const title=p?p.title:intro?titles[ch]:'聖誕夜，鯨魚來敲窗';
 $('bookTitle').textContent='聖誕夜，鯨魚來敲窗';
 $('chapter').textContent=n?chapters[ch].title+(intro?'・扉頁':''):'封面';
 $('pageNum').value=intro?'':n||'';$('pageNum').placeholder=intro?'扉頁':'封面';$('pageNum').setAttribute('aria-label',intro?'第 '+(ch+1)+' 章扉頁，輸入正文頁碼跳頁':'正文頁碼');$('pageTotal').textContent=intro?' · 第 '+(ch+1)+' 章 / 80 頁':' / 80';
 $('progressBar').style.width=((intro?n-1:n)*1.25)+'%';$('prev').disabled=!n;
 $('next').textContent=n===80?'完成・回書架':!n?'打開圓窗 →':intro?'進入本章 →':'下一頁 →';
 paint=null;canvas.hidden=true;resetCamera();
 picture(n?pages[n-1].art:0,intro);
 const paras=$('paragraphs'),vocab=$('vocabWords'),heading=$('pageTitle');
 lines=[];paras.replaceChildren();vocab.replaceChildren();heading.replaceChildren();
 const titleLine={text:title,targets:[]};lines.push(titleLine);heading.append(phrase(title,titleLine));
 const cast=[...(roles[n]||'')];
 if(p){
  for(const text of p.p){const row=el('p');prose(p,text,row,cast);paras.append(row)}
  const b=button(p.word+'　'+p.sound,()=>showWord(p),'');b.append(el('span',p.meaning));vocab.append(b)
 }else{
  const row=el('p');prose(null,intro?intros[ch]:window.CLOUD_BOOK.openings[0],row,[]);
  paras.append(row,el('small',intro?'故事第 '+n+'–'+(n+9)+' 頁':'8 章 · 80 個故事頁 · 16 道選讀謎題'))
 }
 count();challenge(p);loadTrack();textMode();save();
 window.ReaderUI?.render();
 paint=window.cloudScore(canvas,p?n:0,p?.word,lines);
 syncMode();transport()
}
function go(n,opening=false,resume=false){
 stop();state.page=clamp(n,0,80);state.chapterIntro=!!opening&&state.page%10===1;
 render();window.scrollTo(0,0);
 if(resume&&auto){
  speak()
 }
}
function forward(resume=false){
 const n=state.page,again=resume||gate||!!timer;
 if(state.chapterIntro)go(n,false,again);
 else if(n>=80)back();
 else go(n+1,n%10===0,again)
}
function backward(){const n=state.page;if(n)go(!state.chapterIntro&&n%10===1?n:n-1,!state.chapterIntro&&n%10===1)}
function back(){stop();location.href='index.html#home'}
function jump(){const n=$('pageNum').valueAsNumber;if(Number.isFinite(n))go(clamp(n,1,80));else $('pageNum').value=state.chapterIntro?'':state.page||''}
window.storyIndex={current:()=>state.page,opening:()=>state.chapterIntro,source:()=>contents,record:()=>state,save,go,hold:pause};
$('back').onclick=back;$('prev').onclick=backward;$('next').onclick=()=>forward();$('go').onclick=jump;
$('pageNum').onkeydown=e=>{if(e.key==='Enter')jump()};
$('viewMode').onclick=()=>{state.textMode=!state.textMode;textMode();save()};
$('selectedSpeak').onclick=()=>{
 const text=window.ReaderUI?.selection()||window.getSelection()?.toString().trim();
 const combined=lines.map(l=>l.text).join('');
 const at=text?combined.indexOf(text):-1;
 if(at<0){status.textContent='請先選取正文裡要重聽的句子。';return}
 let first=0,last=0,pos=0;
 for(const [i,l] of lines.entries()){
  if(pos<=at)first=i;
  if(pos<at+text.length)last=i;
  pos+=l.text.length
 }
 speak(first,track.cues[last+1]??track.duration)
};
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else status.textContent='可用 Safari 加入主畫面，或轉動裝置橫向閱讀。'
 }catch{status.textContent='此瀏覽器目前不支援全螢幕。'}
};
$('autoRead').onclick=()=>{
 auto=!auto;gate=false;if(!auto&&timer)stop();transport();
 status.textContent=auto?'連續播放已開啟，遇到互動挑戰會暫停。':'連續播放已關閉。'
};
$('stop').onclick=()=>stop('朗讀已停止');$('repeatPage').onclick=()=>speak(0);

document.addEventListener('keydown',e=>{
 if(inDialog()||e.altKey||e.ctrlKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
 if(e.key==='ArrowRight')forward();if(e.key==='ArrowLeft')backward();if(e.key==='Escape')stop()
});
let finger;
near.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
near.addEventListener('touchcancel',()=>{finger=null});
near.addEventListener('touchend',e=>{
 if(!finger||e.changedTouches.length!==1||e.touches.length)return;
 const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;finger=null;
 if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2){if(dx>0)backward();else if(state.page<80)forward()}
},{passive:true});
window.addEventListener('pagehide',()=>{stop();cancelAnimationFrame(frameId)});
window.addEventListener('pageshow',motion);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();motion()});
render();
// reader-v2 creates its shared transport, then we bind the speech source.
document.addEventListener('DOMContentLoaded',()=>{
 const seek=$('audioSeek'),speed=$('speed');
 seek.addEventListener('input',()=>{endAt=Infinity;desired=null;timeSync()});
 speed.addEventListener('change',()=>{audio.playbackRate=rate()});
 if(!prefs.speed&&[.75,1,1.25,1.5].includes(previous.speed))speed.value=String(previous.speed);
 if(!prefs.face&&previous.song)$('serif').click();
 for(const id of ['readingPrefs','contentsDialog'])$(id).addEventListener('close',motion);
 $('settings').addEventListener('click',()=>{pause();motion()});
 $('tocButton').addEventListener('click',motion);
 transport();syncMode();

});
})();
