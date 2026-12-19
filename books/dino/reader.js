(() => {
'use strict';
const {pages,field}=window.DINO;
const key='story-dino-v1', $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag); if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function button(text,action,cls,tag){
  const b=make('button',text,cls);b.type='button';b.onclick=action;
  if(tag)b.dataset.action=tag;
  return b;
}
const row=(...items)=>{const r=make('div',null,'row');r.append(...items);return r};
const sheet=$('sheet'), panel=$('panel'), voice=$('voice');
const pals=[
 ['星星蛋','豆角',10,'尋蹤','用鼻尖推了推正確的線索'],
 ['條紋蛋','藍調',7,'回聲','哼出了下一個答案'],
 ['斑點蛋','紅豆',5,'微光','用背板照亮了下一步']
];
const zones=[
 ['蕨葉森林',17,'葉子','等','風中吊橋','溪谷洞穴'],
 ['琥珀火山',29,'太陽','我','山頂列車','黑玻璃洞'],
 ['失落實驗室',41,'月亮','喔','舊影片庫','海底長廊']
];
const forks=[20,32,44], last=[28,40,52];
const puzzles={
 19:[['劍龍','腕龍','三角龍'],[1],'找找看，誰有最長的脖子？','腕龍的前腿也很長，抬頭就能吃到高處的葉子。'],
 26:[['短','長'],[0,0,1],'把兩個小腳步和一個大腳步連起來。','短、短、長。樹根深處傳來相同的回音！'],
 30:[['牠在數隊員','牠怕同伴迷路','最後一隻甲龍回了頭'],[2],'攝影機拍得到動作，拍得到心裡的想法嗎？','可以先記下回頭的動作。至於為什麼回頭，還需要更多線索。'],
 38:[['左巢','中巢','右巢'],[0,0,1,1,2,2],'看每個巢旁的數字，找還沒滿 2 的。','六束陽光剛剛好。三盞燈一起亮起來！'],
 42:[['腳印的形狀','牠的名字','牠身上的顏色'],[0],'把腳印畫在紙上，你能照著畫出什麼？','可以描出形狀。要知道誰留下腳印，還要比對更多資料。'],
 50:[['白','紅'],[1,0,1],'兩邊都是紅色，中間是白色。','紅、白、紅。玻璃罩喀啦一聲，鬆開了。'],
 54:[['月亮','葉子','太陽'],[1,2,0],'葉子刻著「等」，太陽是「我」，月亮是「喔」。','等我喔。那是誰一直想說的話？'],
 55:[['舊車票','紅白陀螺','星星紗布'],[1],'還記得玻璃罩裡那朵轉動的紅花嗎？','陀螺剛好填滿了最後一個空位。']
};
const endings=['在樹下等','一起走下山','寄一封信','打開第四扇門'];
const num=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
const list=(arr,valid)=>Array.isArray(arr)?[...new Set(arr.filter(valid))]:[];
let save={},canSave=true;
function warn(){
  $('saveAlert').hidden=false;
  $('saveAlert').textContent='這次無法儲存進度。仍能繼續閱讀，離開前請確認瀏覽器儲存設定。';
}
try{
  save=JSON.parse(localStorage.getItem(key)||'{}');
  if(!save||typeof save!=='object'||Array.isArray(save))throw Error();
}catch{save={};canSave=false;warn()}
let page=num(save.page,64), a=save.adventure||{};
const seen=list(a.seen,n=>num(n,64)>0);
const solved=list(a.solved,n=>Number.isInteger(n)&&puzzles[n]);
const discovered=()=>field.map(([p],i)=>seen.includes(p)?i:-1).filter(i=>i>=0);
const food=()=>Math.min(6,1+solved.length+last.filter(n=>seen.includes(n)).length);
const fed=Array.from({length:3},(_,i)=>Math.min(food(),num(a.fed?.[i],6)));
let pet=Number.isInteger(a.pet)&&pals[a.pet]?a.pet:null;
let trail=Array.isArray(a.trail)&&page?a.trail.filter(n=>Number.isInteger(n)&&(n===0||seen.includes(n))).slice(-180):[];
let steps=[], note='', font=[18,21,25,29].includes(save.font)?save.font:21;
let night=save.night===true, auto=save.auto===true;
const bond=()=>fed[pet]||0;
const ready=()=>last.every(n=>seen.includes(n));
const secret=()=>discovered().length===30&&bond()>=4;
const wins=()=>endings.filter((_,i)=>seen.includes(61+i)).length;
const zone=p=>zones.findIndex(([,s])=>p>=s&&p<s+12);
const countIn=z=>discovered().filter(i=>zone(field[i][0])===z).length;
const chapter=p=>zones[zone(p)]?.[0] || (p>=61?'結局手札':p>=53?'白燈塔':p>=11?'昨日碼頭':'雨夜的包裹');
const name=()=>pals[pet]?.[1]||'夥伴';
function store(){
  if(!canSave)return;
  try{localStorage.setItem(key,JSON.stringify({page,font,night,auto,adventure:
    seen.length?{pet,seen,solved,fed,trail:trail.slice(-180),cards:discovered()}:{} }))}catch{warn()}
}
function pic(el,n,kind='a'){
  el.classList.toggle('front',!n);
  const i=n-1;
  el.style.setProperty('--pic','url("'+new URL('books/dino/'+(n?kind+(1+Math.floor(i/16)):'cover')+'.webp',document.baseURI).href+'")');
  el.style.setProperty('--pos',((i%4)*100/3)+'% '+(Math.floor((i%16)/4)*100/3)+'%');
  return el;
}
const tile=(n,kind='a')=>pic(make('span',null,'tile'),n,kind);
const face=i=>tile(i+1,'z');
function popup(title,...children){
  pause();
  $('heading').textContent=title;
  panel.replaceChildren(...children);
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;$('close').focus({preventScroll:true});
}
$('close').onclick=()=>sheet.close();
function card(i){
  const [,cn,en,fact]=field[i];
  const image=face(i);image.classList.add('specimen');
  const link=make('a','延伸閱讀 · 倫敦自然史博物館 ↗');
  link.href='https://www.nhm.ac.uk/discover/dino-directory/'+en+'.html';link.target='_blank';link.rel='noopener noreferrer';
  popup(cn,image,make('p',en,'latin'),make('p',fact),link,row(button('回圖鑑',album),button('繼續故事',()=>sheet.close(),'gold')));
}
function album(){
  const ids=discovered();
  popup('恐龍圖鑑　'+ids.length+' / 30',make('small','快快的化石筆記 · 點亮的卡片可翻閱，問號藏著地點提示。這座島把不同年代的生物聚在一起，是故事的想像。外形與顏色採用繪本畫法。'));
  zones.forEach(([title,s],z)=>{
    const g=make('div',null,'species');
    panel.append(make('h3',title+'　'+countIn(z)+' / 10'),g);
    field.forEach(([p,cn],i)=>{
      if(zone(p)!==z)return;
      const owned=ids.includes(i), image=face(i), fork=forks[z];
      const area=p>fork&&p<=fork+4?zones[z][p<=fork+2?4:5]:title;
      const b=button('',()=>owned?card(i):popup('足跡線索',make('p',area+' · 第 '+p+' 幕'),make('p','讀到〈'+pages[p-1].title+'〉，就會收進圖鑑。'),row(button('回圖鑑',album),button('島嶼地圖',map,'gold'))));
      if(!owned)image.classList.add('missing');
      b.append(image,owned?cn:'線索 '+p);b.dataset.species=i;g.append(b);
    });
  });
}
function partner(){
  if(pet===null){popup('選一位旅伴',face(30),make('p','讀到第 4 幕，就能抱起一顆蛋。'));return}
  const [,title,i,skill,effect]=pals[pet], love=bond(), level=love>=4?3:love>=2?2:1;
  const head=make('div',null,'identity'), bio=make('div');
  bio.append(make('b',field[i][1]+'　Lv. '+level),make('small',['','剛孵化','探險助手','最佳拍檔'][level]),make('span','親密度 '+love+' / 6'));
  head.append(face(i),bio);
  const meter=make('progress');meter.max=6;meter.value=love;
  const feed=button(love===6?'肚子飽飽的':'餵食蕨葉　× '+(food()-love),()=>{if(bond()>=food())return;fed[pet]++;store();render();partner()},'gold','feed');
  feed.disabled=love>=food();
  popup(title+'的背包',head,meter,row(feed),make('small','每完成一道謎題或一個區域，就能補充蕨葉，最多 6 份。每位夥伴都有自己的背包。'),
    make('h3',(level===1?'親密度 2 解鎖':'已學會')+' · '+skill),
    make('p',title+effect+'。遇到謎題時可以請牠幫忙一次走對一步。'),
    make('h3',level===3?'已學會 · 時間跳躍':'親密度 4 解鎖 · 時間跳躍'),
    make('p','完成一區後，可以從地圖直接回到那一區的岔路。集滿 30 張卡，再帶最佳拍檔去試試最後一扇門。'));
}
function map(){
  const grid=make('div',null,'places');
  const open=seen.includes(16)&&pet!==null;
  popup('島嶼地圖　'+last.filter(p=>seen.includes(p)).length+' / 3',make('small',open?'自由選擇一區。完成後可再進入，補走另一條路。':'先讀到第 16 幕，才能打開三扇門。'),grid);
  zones.forEach(([title,s,token,letter],z)=>{
    const done=seen.includes(last[z]);
    const b=button('',()=>go(s),'','zone'+z);b.disabled=!open;
    b.append(tile(s),title,make('small',(done?'✓ '+token+'・'+letter:'尋找'+token)+'　'+countIn(z)+'/10'));grid.append(b);
  });
  if(open&&last.some(n=>seen.includes(n))){
    panel.append(make('h3','重回岔路'));
    if(bond()<4)panel.append(make('small','親密度達到 4 就能直接回到岔路。也可以點上方的圖片從區域入口再走一次。'));
    const links=row();
    last.forEach((n,z)=>{
      if(!seen.includes(n))return;
      const b=button(zones[z][0]+' ↺',()=>go(forks[z]),'','fork'+z);b.disabled=bond()<4;links.append(b)
    });panel.append(links);
  }
  const finish=button(ready()?'前往白燈塔 →':'白燈塔 · 等待三枚信物',()=>go(53),'gold','tower');
  finish.disabled=!ready()||!open;panel.append(row(finish));
  if(seen.includes(60)&&open)panel.append(row(button('回到最後的選擇 · 結局 '+wins()+'/4',()=>go(60),'','final')));
  const details=make('details');
  details.append(make('summary','已讀場景　'+seen.length+' / 64'));
  const links=row();
  for(const n of [...seen].sort((a,b)=>a-b)){
    if(n>4&&pet===null||n>=5&&n<=7&&n!==5+pet)continue;
    links.append(button(n+' '+pages[n-1].title,()=>go(n)));
  }
  details.append(links);panel.append(details);
  if(seen.includes(4))panel.append(row(button('重新選蛋 · 保留收藏',()=>go(4),'','eggs')));
}
function preferences(){
  const size=row();
  [18,21,25,29].forEach((v,i)=>{
    const b=button(['小字','標準','大字','特大'][i],()=>{font=v;style();store();preferences()});b.setAttribute('aria-pressed',v===font);size.append(b);
  });
  popup('閱讀設定',make('p','阿澄的口袋裡，藏著一個星期天。'),size,
    row(button(night?'換成紙張色':'換成夜間色',()=>{night=!night;style();store();preferences()})),
    make('h3','聽故事'),make('small','開啟連播後按朗讀。遇到選擇、謎題和結局會停下來等你。左右滑動插圖也能翻頁。'));
  panel.firstChild.style.fontSize=font+'px';
}
function style(){
  document.body.classList.toggle('night',night);
  document.documentElement.style.setProperty('--scale',font+'px');
}
function word([term,sound,meaning]){
  const read=button('聽發音',()=>{
    if(!window.speechSynthesis)return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(term);u.lang='zh-TW';u.rate=.8;
    u.onerror=()=>{read.textContent='請確認中文語音已安裝'};speechSynthesis.speak(u);
  });
  read.disabled=!window.speechSynthesis;
  popup(term,make('p',sound,'latin'),make('p',meaning),row(read),make('small','字詞發音使用這台裝置的中文語音。'));
}
$('map').onclick=map;$('pal').onclick=partner;$('album').onclick=album;$('settings').onclick=preferences;
sheet.onclose=()=>window.speechSynthesis?.cancel();

function puzzle(host){
  const [options,answer,hint,reward]=puzzles[page];
  if(solved.includes(page)){
    host.append(make('p','✓ '+reward,'solved'));
    return;
  }
  const counts=options.map((_,i)=>steps.filter(x=>x===i).length);
  const correct=page===38?counts.findIndex(c=>c<2):answer[steps.length];
  function pick(i,assist=false){
    if(page===38?counts[i]>=2:i!==correct){
      note=page===38?'這個巢已經暖了，試試旁邊的巢。':'再想一下。'+hint;
    }else{
      steps.push(i);note=assist?name()+pals[pet][4]+'！':'';
      if(steps.length===answer.length){
        solved.push(page);store();render();return;
      }
    }
    activity();
  }
  if(answer.length>1&&page!==38)host.append(make('p',answer.map((_,i)=>options[steps[i]]||'◯').join('　'),'beats'));
  host.append(row(...options.map((v,i)=>button(v+(page===38?' '+counts[i]+'/2':''),()=>pick(i),'','pick'+i))));
  const tools=row();
  if(steps.length)tools.append(button('重排',()=>{steps=[];note='';activity()},'subtle'));
  tools.append(button('提示',()=>{note=hint;activity()},'subtle','hint'));
  if(bond()>=2)tools.append(button(name()+' · '+pals[pet][3],()=>pick(correct,true),'subtle','skill'));
  host.append(tools);
  const msg=make('p',note,'note');msg.setAttribute('role','status');host.append(msg);
}
function activity(){
  const host=$('task'),task=pages[page-1]?.task;
  host.replaceChildren();
  if(task)host.append(make('h3',task.title),make('p',task.prompt));
  if(puzzles[page])puzzle(host);
  if(page===4){
    host.append(row(...pals.map(([egg,title],i)=>{
      const b=button(egg+(seen.includes(5+i)?' · '+title:''),()=>{pet=i;go(5+i)},'','egg'+i);
      b.prepend(make('span',i?'':'★','egg egg'+i));return b;
    })));
  }
  if(page===16){
    host.append(row(button(ready()?'帶著三枚信物去燈塔':'打開地圖 · '+last.filter(n=>seen.includes(n)).length+'/3',ready()?()=>go(53):map,'gold','explore')));
    if(ready())host.append(row(button('補探岔路',map,'subtle')));
  }
  if(forks.includes(page)){
    host.append(row(...zones[forks.indexOf(page)].slice(4).map((label,i)=>{
      const dest=page+1+2*i;
      return button(label+(seen.includes(dest+1)?' ✓':''),()=>go(dest),'','path'+i);
    })));
  }
  if(last.includes(page)){
    const [,s,token,letter]=zones[zone(page)];
    host.append(make('p','✓ 收到'+token+'「'+letter+'」 · 圖鑑 '+countIn(zone(page))+'/10'));
  }
  if(page===60){
    const choices=row();
    endings.forEach((v,i)=>{
      const locked=i===3&&!secret();
      const b=button(locked?'？ 隱藏結局':v+(seen.includes(i+61)?' ✓':''),()=>go(i+61),i===3?'gold':'','end'+i);
      b.disabled=locked;choices.append(b);
    });
    host.append(choices);
    if(!secret())host.append(make('p','第四扇門需要圖鑑 '+discovered().length+'/30 和親密度 '+Math.min(4,bond())+'/4。打開地圖補探岔路，或點夥伴餵食。','note'));
  }
  if(page>=61){
    host.append(make('h3','✦ 結局收藏　'+wins()+' / 4'),row(button('回到最後的選擇',()=>go(60),'gold','again'),button('補探岔路',map),button('換一顆蛋',()=>go(4))));
  }
}
function blocked(){
  return page===4||page===16||forks.includes(page)||page>=60||(puzzles[page]&&!solved.includes(page));
}
function next(){
  if(blocked())return;
  if(page>=5&&page<=7)return go(8);
  if(last.includes(page))return go(16);
  if([22,34,46].includes(page))return go(page+3);
  go(page+1);
}
function previous(){
  if(!page)return;
  const dest=trail.pop()??0;
  go(dest,true);
}
function go(n,back=false){
  if(sheet.open)sheet.close();
  stop();
  if(!back&&n!==page)trail.push(page);
  page=n;
  if(page&& !seen.includes(page))seen.push(page);
  if(!page)trail=[];
  steps=[];note='';store();render();window.scrollTo(0,0);
}
function render(){
  const p=pages[page-1],found=field.findIndex(([s])=>s===page);
  $('reader').dataset.scene=page;
  $('title').textContent=p?p.title:'失落的實驗室';
  $('zone').textContent=p?chapter(page):'恐龍島　／　時空冒險';
  $('counter').textContent=p?'第 '+String(page).padStart(2,'0')+' 幕':'共 64 幕';
  $('lines').replaceChildren(...(p?p.lines.map(([who,t])=>{
    const line=make('p',t.replaceAll('「「','「『').replaceAll('」」','』」').replace(/『([^」]+)」/g,'『$1』').replace('「去還一隻恐龍」','『去還一隻恐龍』'));
    line.dataset.who=who;
    const term=p.vocab[0], pos=line.textContent.indexOf(term);
    if(term && pos>=0){
      const content=line.textContent;
      line.replaceChildren(content.slice(0,pos),button(term,()=>word(p.vocab),'inline-word'),content.slice(pos+term.length));
    }
    return line;
  }):[make('p','爸爸出差帶回的襪子，半夜打了個嗝。裡頭躺著一顆石頭，還有一封遲到三千年的信。'),make('p','選一顆蛋，帶著小恐龍找回爸爸忘記的約定。')]));
  pic($('picture'),page);
  $('picture').setAttribute('aria-label','放大插圖 · '+(p?.title||'恐龍島封面'));
  $('found').hidden=found<0;
  if(found>=0){
    $('found').replaceChildren(face(found),'圖鑑 ＋ '+field[found][1]+' ›');
    $('found').onclick=()=>card(found);
  }
  $('pal').textContent=name()+(pet!==null&&food()>bond()?' •':'');
  $('album').textContent='圖鑑 '+discovered().length;
  activity();
  const extra=$('extras');extra.replaceChildren();
  if(p)extra.append(button('字詞 · '+p.vocab[0],()=>word(p.vocab),'','word'));
  if(p&&pet!==null&&page>=5&&bond()<food())extra.append(button('餵'+name()+'　♡ '+bond(),partner,'','care'));
  if(!p)extra.append(make('span','3 位夥伴　·　30 張圖鑑　·　4 個結局'));
  $('next').textContent=!page?'翻開故事 ›':last.includes(page)?'回地圖 ›':blocked()?(puzzles[page]?'先解謎':'請選擇'):'下一頁 ›';
  $('next').disabled=!!blocked();$('prev').disabled=!page;
  $('deck').hidden=$('audioPlay').hidden=false;
  $('auto').parentElement.hidden=!page;
  $('voiceStatus').textContent=page?(auto?'連播開啟 · 遇到任務會暫停':'多角色配音 · 點朗讀開始'):'封面介紹 · 點朗讀開始';
  if(p || window.DINO_AUDIO?.[0]){
    const src='books/dino/audio/'+String(page).padStart(3,'0')+'.mp3?v='+(window.DINO_AUDIO?.[page]||'').slice(0,12);
    if(voice.getAttribute('src')!==src)voice.src=src;
  }else{voice.removeAttribute('src');voice.load()}
  window.ReaderUI?.render();
}
let seq=0;
function pause(){seq++;voice.pause();window.speechSynthesis?.cancel()}
function stop(){pause();try{voice.currentTime=0}catch{}}
function play(){
  if(sheet.open||(!page&&!window.DINO_AUDIO?.[0]))return;
  const ticket=++seq;
  voice.play().catch(()=>{if(ticket===seq)$('voiceStatus').textContent='請再點一次朗讀，或連線檢查離線下載。'});
}
voice.onplay=()=>{$('audioPlay').textContent='Ⅱ 暫停';$('voiceStatus').textContent=auto?'連播中 · 遇到任務會暫停':'正在朗讀本頁'};
voice.onpause=()=>{$('audioPlay').textContent='▶ 朗讀';$('voiceStatus').textContent=auto?'連播開啟':'多角色配音'};
voice.onended=()=>{
  if(!voice.ended)return;
  if(!page){$('voiceStatus').textContent='封面朗讀完畢';return;}
  if(!auto||sheet.open)return;
  if(pages[page-1].task||page>=61||last.includes(page)){
    $('voiceStatus').textContent='朗讀完畢，換你決定下一步。';return;
  }
  next();play();
};
$('auto').checked=auto;
$('auto').onchange=()=>{auto=$('auto').checked;store();$('voiceStatus').textContent=auto?'開啟連播 · 遇到任務會暫停':'僅朗讀本頁'};
$('audioPlay').onclick=()=>voice.paused?play():pause();
$('stop').onclick=stop;$('next').onclick=next;$('prev').onclick=previous;
let touch=null,swiped=0;
$('picture').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
$('picture').ontouchend=e=>{
  if(!touch||!e.changedTouches.length)return;
  const t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6){swiped=Date.now();dx<0?next():previous()}
  touch=null;
};
$('picture').onclick=()=>{if(Date.now()-swiped>400)popup($('title').textContent,tile(page))};
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||['INPUT','AUDIO','SELECT'].includes(e.target.tagName)||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='ArrowRight')next();
  if(e.key==='ArrowLeft')previous();
});
window.addEventListener('pagehide',pause);
window.addEventListener('pageshow',e=>{
  if(e.persisted&&canSave){try{if((JSON.parse(localStorage.getItem(key)||'{}').page||0)!==page)location.reload()}catch{}}
});
// A menu may replay a discovered scene. Only the adventure can discover one.
const canRevisit=n=>n===0 || (seen.includes(n) && (n<=4 || pet!==null));
window.storyIndex={
  current:()=>page, source:()=>({pages}), chapter,
  visited:()=>seen, canRevisit,
  go(n){
    if(!canRevisit(n))return;
    if(n>=5 && n<=7 && n!==5+pet){
      const title=pals[n-5][1];
      popup('和'+title+'再見面？',make('p','回到這一幕會換成'+title+'陪你探險。夥伴的親密度和所有收藏都會保留。'),
        row(button('取消',()=>sheet.close()),button('換成'+title,()=>{pet=n-5;go(n)},'gold','switchPet')));
      return;
    }
    go(n);
  }
};
style();render();
})();
