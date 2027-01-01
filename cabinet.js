// The standard shelf supplies books, progress, actions and any special preview.
// With scripts disabled or a missing stylesheet the regular shelf remains available.
(() => {
'use strict';
const by=id=>document.getElementById(id), $=id=>by('c-'+id);
const cabinet=by('cabinet'), rack=$('rack'), dialog=$('detail'), query=$('query'), kind=$('kind');
// Do not restore a stale search when the reader reloads the bookshelf.
query.value='';
if(!cabinet || !dialog?.showModal || !getComputedStyle(rack).getPropertyValue('--cols').trim())return;
const previewTab=cabinet.querySelector('[data-tab="preview"]');
const icon=name=>'<svg aria-hidden="true"><use href="#c-'+name+'"/></svg>';
const prefix='story-shelf-wish-v1:';
function saved(id){try{return localStorage.getItem(prefix+id)==='1'}catch{return false}}
let stories=[],tab='all',page=0,cols=0,current=null,origin=null,lastPick=null,dirty=false;
const liked=new Set();
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s、，・｜：]/g,'').replace(/二|ii/g,'2');
const dateLabel=s=>s.release.split('-').slice(1).map(Number).join('/');
const categories={'dodgeball-s1':'運動','christmas-whale-2026':'奇幻',zero:'推理',dino:'冒險',mist:'推理',guozi:'奇幻','guozi-s2':'奇幻',starcrew:'科幻',island:'冒險'};
function category(id,tags){
 if(Object.hasOwn(categories,id))return categories[id];
 if(/偵探|推理|懸疑|解謎/.test(tags))return '推理';
 if(/科幻|星際/.test(tags))return '科幻';
 if(/魔法|奇幻|咒術/.test(tags))return '奇幻';
 if(/探險|冒險|生存/.test(tags))return '冒險';
 return '其他';
}
const classic=['zero','dino','guozi','starcrew','island','mist'];
function readCard(card){
 const id=card.dataset.book;
 const full=card.querySelector('h3').textContent;
 const [name,second]=full.split(/[：｜]/);
 const [subtitle,description]=card.querySelectorAll('.book-info p');
 const detail=subtitle.textContent.split(/\s*·\s*/);
 let sub=second||'',meta=subtitle.textContent;
 if(['guozi','starcrew','island'].includes(id)){
   sub=detail.shift();meta=detail.join('・');
 }else if(id==='mist'){
   sub='阿洛與墨墨的連環謎團';meta='6 個案件・54 頁';
 }else if(id==='zero'||id==='dino') meta=detail.filter(p=>!p.includes('配音')).join('・');
 const genre=card.querySelector('.genre').textContent;
 return {id,name,sub,card,cover:card.querySelector('.cover').getAttribute('src'),
   text:description.textContent,type:category(id,genre+full),meta};
}
function catalog(){
 const books=[...document.querySelectorAll('#books .book[data-book]')].map(readCard);
 // New additions come first. Keep the original pairs together.
 const byID=new Map(books.map(s=>[s.id,s]));
 const result=books.filter(s=>!classic.includes(s.id)).concat(classic.map(id=>byID.get(id)).filter(Boolean));
 const panel=by('upcoming');
 if(panel?.dataset.preview && !byID.has(panel.dataset.preview)){
   const id=panel.dataset.preview;
   // Line breaks on the cover are typographic. Only explicit subtitles are secondary.
   const title=by('nextTitle').textContent.trim(),sub=panel.dataset.subtitle||'';
   const blurb=panel.querySelector('.next-blurb').cloneNode(true);
   for(const br of blurb.querySelectorAll('br'))br.replaceWith('\n');
   const time=panel.querySelector('time');
   const preview={id,name:title,sub,type:category(id,title+sub),release:time.dateTime,
     when:time.textContent,cover:by('nextCover').getAttribute('src'),text:blurb.textContent.trim()};
   result.splice(Math.min(result.length,3),0,preview);
 }
 return result;
}
function syncTheme(){
 const day=document.body.classList.contains('day');
 $('theme').innerHTML=icon(day?'moon':'sun');
 $('theme').title=day?'切換到夜間模式':'切換到日間模式';
 $('theme').setAttribute('aria-label',$('theme').title);
}
$('theme').onclick=()=>{by('theme').click();syncTheme()};
function chooseOne(pool,from){
 if(!pool.length)return;
 const list=pool.length>1?pool.filter(s=>s.id!==lastPick):pool;
 const s=list[Math.floor(Math.random()*list.length)];lastPick=s.id;openStory(s,from);
}
function put(parent,cls,text=''){
 const el=document.createElement('span');el.className=cls;el.textContent=text;parent.append(el);return el;
}
const newBookDuration=7*24*60*60*1000;
let badgeTimer;
// Only touch the badges so an expiry never moves focus or interrupts a dialog.
function refreshNewBadges(){
 clearTimeout(badgeTimer);
 const now=Date.now();
 let next=Infinity;
 for(const button of rack.querySelectorAll('[data-published-at]')){
  const start=Date.parse(button.dataset.publishedAt),end=start+newBookDuration;
  const badge=button.querySelector('.new-badge');
  if(start<=now && now<end){
   if(!badge){
    put(button.querySelector('.volume'),'new-badge','NEW').setAttribute('aria-hidden','true');
    button.setAttribute('aria-description','新上架');
   }
   next=Math.min(next,end);
  }else{
   badge?.remove();
   button.removeAttribute('aria-description');
   if(start>now)next=Math.min(next,start);
  }
 }
 if(Number.isFinite(next))badgeTimer=setTimeout(refreshNewBadges,Math.min(next-now,2147483647));
}
function bookButton(s){
 const b=document.createElement('button');b.dataset.book=s.id;b.className='slot';
 if(s.card?.dataset.publishedAt)b.dataset.publishedAt=s.card.dataset.publishedAt;
 if(s.release)b.classList.add('cloud');
 else if(s.id==='guozi'||s.id==='mist')b.classList.add(s.id);
 if(liked.has(s.id))b.classList.add('saved');
 const label=s.name+(s.sub?'，'+s.sub:'')+(s.release?'，新書預告，'+s.when:'')+(liked.has(s.id)?'，已加入想看':'');
 b.setAttribute('aria-label',label);b.setAttribute('aria-haspopup','dialog');b.title=s.name+(s.sub?'・'+s.sub:'');
 const volume=put(b,'volume'), cover=new Image();
 cover.alt=s.name;
 cover.onerror=()=>{cover.hidden=true;put(volume,'fallback',s.name)};
 cover.src=s.cover;volume.append(cover);
 if(s.release){
  put(volume,'ribbon',dateLabel(s)+' 預告');
  put(volume,'twinkle');put(volume,'twinkle small');
 }
 if(liked.has(s.id))put(volume,'wish').innerHTML=icon('heart');
 b.onclick=()=>openStory(s,b);
 return b;
}
function bookList(){
 const word=norm(query.value);
 return stories.filter(s=>
  (tab==='all'||(tab==='preview'&&s.release)||(tab==='liked'&&liked.has(s.id))) &&
  (!kind.value||kind.value===s.type) &&
  (!word||norm([s.name,s.sub,s.text,s.type].join(' ')).includes(word))
 );
}
const columnCount=()=>Number(getComputedStyle(rack).getPropertyValue('--cols'))||4;
function render(){
 cols=columnCount();
 for(const b of cabinet.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.tab));
 $('picked').textContent=kind.options[kind.selectedIndex].text;
 const list=bookList(),ready=list.filter(s=>s.card),upcoming=list.length-ready.length;
 $('count').textContent=[ready.length?ready.length+' 本故事':'',upcoming?upcoming+' 本預告':''].filter(Boolean).join('　·　');
 $('count').parentNode.hidden=!list.length;
 const size=cols===3?9:8,pages=Math.ceil(list.length/size);
 page=Math.max(0,Math.min(page,pages-1));
 $('pages').hidden=pages<2;
 $('prevPage').disabled=page===0;$('nextPage').disabled=page+1>=pages;
 $('pageNo').textContent=(page+1)+' / '+pages;
 const items=list.slice(page*size,(page+1)*size).map(bookButton);
 // Keep the picker beside the wish list. Only published books in this view qualify.
 $('random').disabled=!ready.length;
 $('random').onclick=()=>chooseOne(ready,$('random'));
 const fragment=document.createDocumentFragment();
 for(let i=0;i<items.length;i+=cols){
  const row=document.createElement('div');row.className='tier';
  row.innerHTML='<div class="board" aria-hidden="true"><i></i><i></i></div>';
  row.append(...items.slice(i,i+cols));
  if(items.length<cols)row.classList.add('few');
  fragment.append(row);
 }
 rack.replaceChildren(fragment);
 refreshNewBadges();
 $('empty').hidden=!!items.length;
 if(!items.length){
  const noLikes=tab==='liked'&&!liked.size;
  $('noResult').textContent=noLikes?'還沒有想看的書':'沒找到這本故事';
  $('tryAgain').textContent=noLikes?'點開喜歡的封面，按一下愛心，這本書就會出現在這裡。':'換個關鍵字，或回到全部故事看看。';
 }
}
function syncLike(failed=false){
 const on=liked.has(current.id);
 $('like').setAttribute('aria-pressed',String(on));
 $('like').querySelector('span').textContent=on?'已加入想看':'我想看';
 $('tip').textContent=failed?'這台裝置暫時無法儲存。':on?'再按一次愛心即可取消。':current.release?'上架後就可以打開這本書。':'';
}
function progress(){
 const card=current?.card;
 for(const id of ['progress','extras','open'])$(id).hidden=!card;
 if(!card){$('progress').replaceChildren();return}
 $('progress').replaceChildren(card.querySelector('.book-progress').cloneNode(true));
 $('open').querySelector('span').textContent=card.querySelector('.primary').textContent.replace(/\s*→$/,'');
 for(const [id,sel] of [['again','.reread'],['resetBook','.reset']]){
   const a=card.querySelector(sel);
   $(id).disabled=a.disabled;$(id).title=a.title;
 }
}
function openStory(s,from){
 current=s;origin=from;dirty=false;
 $('big').src=s.cover;$('big').alt=s.name+'封面';
 $('title').textContent=s.name;$('subtitle').textContent=s.sub;
 $('subtitle').hidden=!s.sub;$('synopsis').textContent=s.text;
 $('facts').textContent=s.release?'新書預告　'+s.when:s.type+'　・　'+s.meta;
 $('like').classList.toggle('solid',!!s.release);
 progress();syncLike();dialog.showModal();dialog.scrollTop=0;
}
$('like').onclick=()=>{
 const id=current.id;
 try{
  if(liked.has(id)){localStorage.removeItem(prefix+id);liked.delete(id)}
  else{localStorage.setItem(prefix+id,'1');liked.add(id)}
  dirty=true;syncLike();
 }catch{syncLike(true)}
};
// Reuse each book's actual controls. They already know how to save, resume,
// and show the confirmation dialog before clearing any record.
$('open').onclick=()=>{
 const card=current?.card;if(!card)return;
 dialog.close();card.querySelector('.primary').click();
};
$('again').onclick=()=>{
 const card=current?.card;if(!card)return;
 card.querySelector('.reread').click();
 if(card.querySelector('.book-progress p').textContent.startsWith('無法更新'))progress();
 else dialog.close();
};
$('resetBook').onclick=()=>current?.card?.querySelector('.reset')?.click();
by('resetDialog').addEventListener('close',()=>{if(dialog.open)progress()});
$('dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{
 if(!origin)return;
 if(dirty||cols!==columnCount())render();
 if(!by('library').hidden){
  const match=origin.dataset.book?[...rack.querySelectorAll('[data-book]')].find(el=>el.dataset.book===origin.dataset.book):
    (origin.disabled?null:origin);
  (match||cabinet.querySelector('[data-tab][aria-pressed=true]')).focus({preventScroll:true});
 }
 current=origin=null;dirty=false;
};
function choose(name){
 if(name==='preview'&&previewTab.hidden)return;
 tab=name;page=0;query.value='';kind.value='';render();
}
for(const b of cabinet.querySelectorAll('[data-tab]'))b.onclick=()=>choose(b.dataset.tab);
query.oninput=()=>{page=0;render()};
kind.onchange=()=>{page=0;render()};
$('reset').onclick=()=>{choose('all');cabinet.querySelector('[data-tab=all]').focus({preventScroll:true})};
for(const id of ['prevPage','nextPage'])$(id).onclick=()=>{
 page+=id==='prevPage'?-1:1;render();window.scrollTo(0,0);rack.querySelector('button')?.focus({preventScroll:true});
};
window.addEventListener('resize',()=>{if(!dialog.open&&columnCount()!==cols)render()});
function updateWishes(){
 liked.clear();
 for(const s of stories)if(saved(s.id))liked.add(s.id);
 if(dialog.open){dirty=true;syncLike()}else if(stories.length)render();
}
// Move the live passport with its portrait and handlers. Leave the journal
// outside the cabinet so the existing dialogs keep their own styles.
const mast=cabinet.querySelector('header'),passport=by('passport');
function dockPassport(on){
 if(!passport)return;
 if(on && !passport.hidden && passport.parentNode!==mast){
  mast.querySelector('.search').before(passport);
  mast.classList.add('has-passport');
 }else if(!on && passport.parentNode===mast){
  by('journal').before(passport);
  mast.classList.remove('has-passport');
 }
}
function refresh(){
 if(by('library').hidden)return;
 try {
  const items=catalog();
  if(!items.some(s=>s.card))return;
  if(dialog.open)dialog.close();
  stories=items;
  // A special preview is opt-in through #upcoming. Hide the tab once its book is live.
  previewTab.hidden=!stories.some(s=>s.release);
  if(previewTab.hidden && tab==='preview'){tab='all';page=0;query.value='';kind.value=''}
  const original=kind.value;
  kind.replaceChildren(new Option('所有類型',''));
  for(const item of new Set(stories.map(s=>s.type)))kind.append(new Option(item,item));
  if(stories.some(s=>s.type===original))kind.value=original;
  syncTheme();updateWishes();
  dockPassport(true);
  cabinet.hidden=false;
  document.body.classList.add('has-cabinet');
 }catch(error){
  cabinet.hidden=true;document.body.classList.remove('has-cabinet');
  dockPassport(false);
  console.error('Cabinet unavailable. Using the regular shelf.',error);
 }
}
const pack=by('pack');
function updateNotice(){$('update').hidden=!['update','resume'].includes(pack.dataset.state)}
$('update').onclick=()=>{
 pack.scrollIntoView({block:'center'});by('packAction').focus({preventScroll:true});
};
new MutationObserver(updateNotice).observe(pack,{attributes:true,attributeFilter:['data-state']});
updateNotice();
window.addEventListener('shelf-ready',refresh);
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))updateWishes()});
window.addEventListener('pageshow',e=>{
 if(e.persisted){if(!by('library').hidden){syncTheme();refreshNewBadges()}return}
 query.value='';page=0;
 if(stories.length)render();
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!by('library').hidden){
  refreshNewBadges();
  const preview=stories.find(s=>s.release);
  if(preview)preview.when=by('upcoming').querySelector('time').textContent;
  if(preview&&dialog.open&&current?.release)$('facts').textContent='新書預告　'+preview.when;
 }
});
refresh();
// Hand-drawn constellations and a quiet evergreen skyline.
function night(){
 let seed=58;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const dot=(x,y,r,a)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+a+'"/>';
 const flare=(x,y,r)=>'<path transform="translate('+x+' '+y+') scale('+r/8+')" d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10Z"/>';
 let sky='';
 for(let i=0;i<540;i++){
  const x=~~(rand()*1440),y=~~(rand()*970);
  sky+=i%26?dot(x,y,(rand()*1.2+.35).toFixed(1),(rand()*.65+.18).toFixed(2)):flare(x,y,rand()*3+2);
 }
 for(const pts of [[[15,296],[71,180],[126,199],[95,121],[147,78]],[[1321,103],[1342,164],[1408,230],[1385,294],[1333,311],[1291,371]],[[30,642],[82,589],[130,629],[98,702]]]){
  sky+='<polyline fill="none" stroke="currentColor" stroke-width="1" opacity=".19" points="'+pts.join(' ')+'"/>';
  for(const [x,y] of pts) sky+=dot(x,y,10,.07)+flare(x,y,5);
 }
 $('stars').innerHTML=sky;
 let woods='<defs><path id="pine" d="M0 0l-8 25 5-2-12 21 8-4-14 24 10-5-15 23 14-5-17 23h58L12 77l14 5-15-23 10 5L7 40l8 4L3 23l5 2Z"/></defs>';
 for(let j=0;j<3;j++){
  const ridge=x=>142+j*73+89*Math.sin(x/1600*Math.PI)+20*Math.cos(x/117+j*2);
  let path='M0 380 ';
  for(let x=-10;x<1631;x+=25)path+='L'+x+' '+~~ridge(x)+' ';
  woods+='<g opacity="'+[.18,.4,.75][j]+'"><path d="'+path+'L1640 380Z"/>';
  for(let x=-10;x<1650;x+=8+j*6){
   const h=18+rand()*(32+j*18+120*Math.pow(Math.abs(x-800)/800,8));
   woods+='<use href="#pine" transform="translate('+x+' '+~~(ridge(x)-h+6)+') scale('+h*.006+' '+h*.01+')"/>';
  }
  woods+='</g>';
 }
 $('trees').innerHTML=woods;
}
night();
})();
