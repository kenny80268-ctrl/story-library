(() => {
'use strict';
const {chapters,pages}=window.CLOUD_BOOK;
const by=id=>document.getElementById(id), key='guozi-s2-v1', prefsKey='story-reading-v2';
const menu=by('menu'), options=by('options'), zoom=by('zoom');
const synth=window.speechSynthesis, canSpeak=!!synth&&'SpeechSynthesisUtterance' in window;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const chapterName='一二三四五六七八';
const positions=[
'星墨學院','雲上的門','金色航線','麵包店屋頂','成語觀測站','玻璃鐘的細管',
'露天茶座','牆上的弓','石井旁','地下摺紙室','雲河','橘花紙船',
'下弦街','花燈店','聽雨臺','聽針與銅筒','電話的另一頭','風暴中心',
'鐘塔上空','露臺上的約定','中央鐘室','雲海城','花燈下的逗號','星墨學院'
];
// Sprite viewports are independent paintings. Clip inside each edge to avoid seams.
const sheets=[
 [[3,515,1021],[3,515,1027,1533]],
 [[4,772,1532],[3,319,653,1021]],
 [[3,772,1533],[3,329,662,1021]],
 [[4,775,1532],[3,341,682,1021]]
];
const cuts=[6,6,6,9];
const clamp=(n,min,max)=>Math.min(max,Math.max(min,Math.floor(Number(n)||0)));
let saveOK=true;
function read(k){
 try{
  const raw=localStorage.getItem(k);
  const v=raw===null?{}:JSON.parse(raw);
  if(v&&typeof v==='object'&&!Array.isArray(v))return v;
 }catch{}
 saveOK=false;return {};
}
const saved=read(key), common=read(prefsKey);
const state={page:clamp(saved.page,0,80),answers:{},visited:[],
 font:clamp(saved.font||common.font||22,16,34),song:saved.song??(common.face==='serif'),
 speed:[.75,1,1.25,1.5].includes(saved.speed||common.speed)?saved.speed||common.speed:1,
 day:saved.day??(common.theme==='day'),
 mode:['動態朗讀','靜態閱讀','省電模式'].includes(saved.mode)?saved.mode:(reduced.matches?'靜態閱讀':'動態朗讀')};
if(Array.isArray(saved.visited))state.visited=[...new Set(saved.visited.filter(n=>Number.isInteger(n)&&n>=1&&n<=80))];
pages.forEach((p,i)=>{if(p.quiz&&saved.answers?.[i+1]===p.quiz[2])state.answers[i+1]=p.quiz[2]});
function save(){
 try{if(saveOK)localStorage.setItem(key,JSON.stringify(state))}catch{saveOK=false}
 if(!saveOK)by('warn').textContent='目前無法儲存，請先記下頁碼。原有紀錄保留。';
}
function node(tag,text,cls){
 const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;
}
function btn(text,fn){const e=node('button',text);e.type='button';e.onclick=fn;return e}
function sayStatus(text=''){by('status').textContent=text}
let lines=[],speechId=0,speaking=false,active=null,auto=false,timer,utterance,glimmer=0;
function mode(){
 document.body.classList.toggle('day',state.day);
 document.body.classList.toggle('song',!!state.song);
 document.documentElement.style.setProperty('--size',state.font+'px');
 document.querySelector('meta[name="theme-color"]').content=state.day?'#fff9ee':'#0a1833';
}
function voiceControls(){
 by('voice').textContent=speaking?'■ 停止':'▶ 朗讀';
 by('auto').setAttribute('aria-pressed',String(auto));
 by('auto').textContent=auto?'連播中':'連播';
}
function unmark(){
 if(active)active.classList.remove('now');active=null;
}
function stop(text=''){
 speechId++;clearTimeout(timer);speaking=false;unmark();
 if(canSpeak&&utterance)synth.cancel();utterance=null;voiceControls();sayStatus(text);
}
function showLine(e){
 const r=e.getBoundingClientRect();
 if(r.top<8||r.bottom>innerHeight-by('dock').offsetHeight-12)e.scrollIntoView({block:'center'});
}
function sparkle(i){
 const fx=by('effects');
 if(reduced.matches||state.mode!=='動態朗讀')return;
 const e=node('i',null,'pulse');
 e.style.setProperty('--x',(14+(i*23+state.page*13)%68)+'%');
 e.style.setProperty('--y',(15+(i*17+state.page*27)%65)+'%');
 e.onanimationend=()=>e.remove();fx.append(e);
}
function speak(from=0,kind='page'){
 stop();
 if(!canSpeak){sayStatus('裝置不支援朗讀，仍可直接閱讀。');return}
 const n=state.page, p=pages[n-1], ticket=speechId;
 let i=from;
 const current=()=>ticket===speechId&&n===state.page;
 const failed=()=>{if(current())stop('無法朗讀，請檢查裝置的繁體中文語音。')};
 speaking=true;voiceControls();
 function done(){
  if(!current())return;
  unmark();utterance=null;
  if(kind!=='page'||!auto||n===80||p.quiz){
   speaking=false;voiceControls();
   if(kind==='page'&&p.quiz){
    sayStatus('小謎題時間，答題或翻頁都可以。');showLine(by('ask'));
   }else sayStatus(kind==='word'?'字詞朗讀完畢':kind==='line'?'點句子可以再聽一次。':n===80?'第二季完，謝謝你聽到最後。':'本頁朗讀完畢');
   return;
  }
  sayStatus('準備翻頁…');
  timer=setTimeout(()=>{if(current()&&auto){turn(n+1);speak()}},650);
 }
 function play(){
  if(!current())return;
  if(i>=lines.length&&kind!=='word'){done();return}
  const word=kind==='word', item=lines[i];
  const text=word?p.word+'。'+p.meaning:item.textContent;
  let u;
  try{
   u=utterance=new SpeechSynthesisUtterance(text);
   u.lang='zh-TW';u.rate=(word ? .81 : .91)*state.speed;
   u.pitch=word?1:/^[「『]/.test(text)?1.08:1;
   const voices=synth.getVoices().filter(v=>/^zh[-_]TW/i.test(v.lang));
   const voice=voices.find(v=>v.localService&&/enhanced|premium|美佳|siri/i.test(v.name))||voices.find(v=>v.localService)||voices[0];
   if(voice)u.voice=voice;
   u.onstart=()=>{
    if(!current()||u!==utterance)return;
    if(!word){unmark();active=item;item.classList.add('now');showLine(item);sparkle(i)}
    sayStatus(word?'字詞朗讀':('裝置朗讀　'+(i+1)+' / '+lines.length+' 句'));
   };
   u.onerror=()=>{if(u===utterance)failed()};
   u.onend=()=>{if(!current()||u!==utterance)return;unmark();i++;if(kind!=='page')done();else play()};
   sayStatus('準備朗讀…');synth.speak(u);
  }catch{failed()}
 }
 play();
}
function picture(no){
 const index=no-1, k=Math.floor(index/6), col=index%2,row=Math.floor((index%6)/2);
 const [xs,ys]=sheets[k],gap=cuts[k];
 const x=xs[col],y=ys[row],w=xs[col+1]-x-gap,h=ys[row+1]-y-gap;
 const img=by('plate'), frame=img.parentNode;
 const file='books/guozi-s2/sky-'+(k+1)+'.webp';
 if(img.getAttribute('src')!==file)img.src=file;
 img.alt=positions[index]+'，故事插畫第 '+no+' 幅';
 frame.style.cssText='--ratio:'+w/h+';--x:'+(-100*x/w)+'%;--y:'+(-100*y/h)+'%;--w:'+(100*(k?1536:1024)/w)+'%;--h:'+(100*(k?1024:1536)/h)+'%';
 by('scene').setAttribute('aria-label','放大插畫，'+positions[index]);
 by('spread').classList.toggle('square',!k);
 by('location').textContent=positions[index];by('artnum').textContent='圖 '+String(no).padStart(2,'0')+' / 24';
 const fx=by('effects');fx.replaceChildren();
 if(reduced.matches||state.mode!=='動態朗讀')return;
 const cue=[2,6,8,9,14,15,69].includes(state.page)?'blink':
  state.page===44?'rain':[35,48,65,71,72,73,74,76].includes(state.page)?'warm':
  [31,32,34,38,39,77,78].includes(state.page)?'boat':'';
 if(cue){
  const count={blink:4,rain:13,warm:7,boat:3}[cue];
  for(let j=0;j<count;j++){
   const el=node('b',null,cue);
   const x=cue==='blink'?31+j*12:cue==='boat'?12+j*26:6+(j*37)%86;
   const y=cue==='blink'?85:cue==='boat'?76+j*6:cue==='rain'?94:42+(j*19)%49;
   el.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:'+j*(cue==='blink' ? .36 : cue==='boat'?-2:-.54)+'s';
   fx.append(el);
  }
 }
 const storm=[10,11,15,18,19].includes(no);
 for(let j=0;j<(storm?22:13);j++){
  const i=node('i',null,storm&&j%3?'slip':j%3?'glint':'dot');
  const color=storm&&j%2?'#90e5ff':no===14||no===22?'#ffc054':'#fff3a1';
  const z=state.page*11+j*37;
  i.style.cssText='--x:'+z%101+'%;--y:'+((z*43)%95)+'%;--t:'+(storm?3:4+j%4)+'s;--d:-'+j*.53+'s;--s:'+(j%3?9+j%9:3)+'px;--color:'+color;
  fx.append(i);
 }
}
function quiz(p,n){
 const box=by('quiz');box.hidden=!p.quiz;by('answers').replaceChildren();by('feedback').textContent='';
 if(!p.quiz)return;
 const [ask,choices,right,why]=p.quiz;by('ask').textContent=ask;
 const show=()=>{
  [...by('answers').children].forEach((b,i)=>{b.disabled=true;b.classList.toggle('correct',i===right)});
  by('feedback').textContent='✦　'+why;
 };
 choices.forEach((s,i)=>{
  const b=btn(String.fromCharCode(65+i)+'　'+s,()=>{
   stop();if(i!==right){b.classList.add('no');by('feedback').textContent='回頭找找這一段的線索，再試一次。';return}
   state.answers[n]=i;save();show();sparkle(n);sayStatus('已收集 '+Object.keys(state.answers).length+' / 16 枚觀測星');
  });by('answers').append(b);
 });
 if(state.answers[n]===right)show();
}
function turn(no){
 stop();const n=state.page=clamp(no,0,80);
 by('jacket').hidden=!!n;by('spread').hidden=by('dock').hidden=!n;
 mode();
 if(n){
  if(!state.visited.includes(n))state.visited.push(n);
  const p=pages[n-1],c=Math.floor((n-1)/10);
  picture(p.art);by('chapter').textContent='第'+chapterName[c]+'章　✦　'+chapters[c];
  by('heading').textContent=p.title;by('paragraphs').replaceChildren();lines=[];
  for(const text of p.p){
   const para=node('p');
   for(const m of text.matchAll(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu)){
    const str=m[0];if(!str)continue;
    const i=lines.length, span=node('span');
    const pos=str.indexOf(p.word);
    if(pos===-1)span.textContent=str;
    else span.append(str.slice(0,pos),node('u',p.word),str.slice(pos+p.word.length));
    if(canSpeak){
     span.tabIndex=0;span.setAttribute('role','button');span.title='點這句重聽';
     span.onclick=()=>{if(!getSelection()?.toString())speak(i,'line')};
     span.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();speak(i,'line')}};
    }
    lines.push(span);para.append(span);
   }
   by('paragraphs').append(para);
  }
  by('word').querySelector('b').textContent=p.word;by('word').querySelector('small').textContent=p.sound;
  by('meaning').textContent=p.meaning;quiz(p,n);
  by('endnote').textContent=n===80?'✦　第二季完　✦':n%10===0?'下一章　✧　'+chapters[c+1]:'✦';
  by('page').textContent=n+' / 80';by('meter').firstElementChild.style.width=(n*1.25)+'%';
  by('next').textContent=n===80?'讀完了':'下一頁 ›';by('next').setAttribute('aria-label',n===80?'讀完回書架':'下一頁');
  sayStatus(canSpeak?'點句子重聽　·　'+state.mode+'　·　'+state.speed+'×':'本機不支援語音，可直接閱讀。');
  if(state.mode==='動態朗讀'&&!reduced.matches)sparkle(++glimmer);
 }
 save();window.scrollTo(0,0);
}
function next(){
 if(state.page===80){stop();location.href='index.html#home'}else turn(state.page+1)
}
by('start').onclick=()=>turn(1);by('next').onclick=next;by('prev').onclick=()=>turn(state.page-1);
by('voice').onclick=()=>speaking?stop('朗讀已停止'):speak();
by('replay').onclick=()=>speak();by('word').onclick=()=>speak(0,'word');
by('auto').onclick=()=>{
 auto=!auto;voiceControls();sayStatus(auto?'連播已開啟，朗讀到小謎題會暫停。':'連播已關閉。');
 if(!auto&&speaking&&!utterance)stop('連播已關閉。');
};
function open(title){
 stop();by('label').textContent=title;options.replaceChildren();
 if(!menu.open){menu.showModal();menu.scrollTop=0}
}
function toc(){
 open('雲海城目錄');
 options.append(node('p','讀過 '+state.visited.length+' / 80 頁　・　觀測星 '+Object.keys(state.answers).length+' / 16'));
 options.append(btn('回到封面',()=>{menu.close();turn(0)}));
 chapters.forEach((ch,c)=>{
  const d=node('details'),sum=node('summary','第'+chapterName[c]+'章　'+ch);
  sum.append(node('small',1+c*10+'–'+(10+c*10)));d.append(sum);
  d.open=state.page>c*10&&state.page<=(c+1)*10||(!state.page&&!c);
  const grid=node('div',null,'grid');
  for(let n=c*10+1;n<=(c+1)*10;n++){
   const b=btn(n+(state.answers[n]!==undefined?'✦':pages[n-1].quiz?'☆':''),()=>{menu.close();turn(n)});
   b.setAttribute('aria-label',n+' 頁，'+pages[n-1].title);b.title=pages[n-1].title;
   if(n===state.page)b.setAttribute('aria-current','page');
   if(state.visited.includes(n))b.classList.add('read');grid.append(b);
  }
  d.append(grid);options.append(d);
 });
 options.append(node('p','☆ 選讀謎題　✦ 已收集　綠底線表示讀過'));
 const here=options.querySelector('[aria-current]');if(here)here.scrollIntoView({block:'nearest'});
}
function settings(){
 open('閱讀設定');
 function group(title,values,prop,format=x=>x){
  options.append(node('h3',title));const row=node('div',null,'row opt');
  for(const v of values){
   const b=btn(format(v),()=>{
    state[prop]=v;mode();save();
    for(const other of row.children)other.setAttribute('aria-pressed',String(other===b));
    if(state.page&&prop==='mode')picture(pages[state.page-1].art);
   });
   b.setAttribute('aria-pressed',String(state[prop]===v));row.append(b);
  }options.append(row);
 }
 group('閱讀模式',['動態朗讀','靜態閱讀','省電模式'],'mode');
 group('紙色',[false,true],'day',v=>v?'晨光':'星夜');
 group('字型',[false,true],'song',v=>v?'黑體':'明體');
 group('字級',[16,19,22,25,28,31,34],'font',v=>v+'');
 group('朗讀速度',[.75,1,1.25,1.5],'speed',v=>v+'×');
 options.append(node('p','使用裝置中文語音。離線朗讀需先安裝本機語音。靜態閱讀和省電模式會關閉插畫光效，仍可點句子重聽。'));
 options.append(btn('完成',()=>menu.close()));
}
by('prefs').onclick=settings;by('index').onclick=by('page').onclick=toc;
by('close').onclick=()=>menu.close();
by('scene').onclick=()=>{
 stop();const art=by('plate').parentNode.cloneNode(true);art.firstElementChild.removeAttribute('id');
 zoom.style.setProperty('--ratio',art.style.getPropertyValue('--ratio'));by('large').replaceChildren(art);zoom.showModal();
};
zoom.onclick=()=>zoom.close();
menu.addEventListener('click',e=>{if(e.target===menu&&e.clientX<menu.getBoundingClientRect().left)menu.close()});
addEventListener('keydown',e=>{
 if(menu.open||zoom.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft'&&state.page)turn(state.page-1);
 if(e.key==='Escape')stop();
});
let finger;
by('spread').addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
by('spread').addEventListener('touchend',e=>{
 if(!finger||e.changedTouches.length!==1||e.touches.length)return;
 const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;finger=null;
 if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2){if(dx>0)turn(state.page-1);else if(state.page<80)next()}
},{passive:true});
addEventListener('pagehide',()=>stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('已暫停，點句子接著讀。')});
for(const k of ['voice','replay','auto'])by(k).disabled=!canSpeak;
turn(state.page);
})();
