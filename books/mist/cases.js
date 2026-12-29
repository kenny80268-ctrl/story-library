// The printed pages and recordings stay intact. An investigation sits between two pages.
(() => {
'use strict';
const chapters=['鐘樓的祕密','沒有影子的森林','午夜教室','第十三號月台','鏡中世界','第十三個小時'];
// Each entry belongs AFTER the named reader page, before the following revelation.
const cases=[
 [5,'停住的六點','碰一碰櫃檯上的四樣東西。把停在六點的三樣圈起來，再比對。','阿洛的肚子還會餓。你要找的是能顯示時間的三樣東西。','三個鐘都停了，肚子卻還會叫。鐘樓的影響有範圍。'],
 [6,'三道光的去處','銅牌寫著「月在水中，星在旅途，日在鏡後」。幫三個符號各找一個地點。','月亮找水池，星星跟著旅客走，太陽留在鏡子旁。','三道光指向不同地點。紙條上搶著排第一的太陽很可疑。'],
 [7,'會說話的門','門裡有人喊「先轉太陽！」先翻看鑰匙，再照刻號從小到大開鎖。','翻面後，短線的條數就是刻號。月亮一條、星星兩條、太陽三條。','月、星、日。三個刻號都跟銅牌對得上，喊得最大聲的人說錯了。'],
 [13,'兩張蘋果攤照片','切換昨天和今天的照片，找出少了哪一樣東西。找到後，點照片裡原來的位置。','注意路燈下方，大叔的腳邊。','照片裡人和路燈都在，少了影子。大叔可能也需要幫忙。'],
 [15,'不肯動的影子','在石牆前換兩個不同的照明位置。哪道影子一直指向同一邊？點它的編號。','把燈從東邊移到西邊，留意第三道影子的末端。','三道影子跟著燈光改變，第三道卻沒動。這是有人畫上去的痕跡。'],
 [17,'水晶折光臺','分別轉動兩面小鏡子，讓左光照亮月牙，右光落進銅鐘。','左邊的月牙在上排，右邊的鐘在下排。每按一次，光就往下一格。','光落在月牙和銅鐘上，困住影子的光圈終於有了缺口。'],
 [21,'少一人的合照','把照片背面的座號和名冊比一比。小晴是唯一沒出現在照片上的同學，點她的座號。','從 1 一路對到 13。找找 7 和 9 中間的號碼。','名冊有十三人，照片卻缺了一人。「第十三」也可能在說別的東西。'],
 [22,'會回答的鏡子','鏡裡有兩隻墨墨。請牠們各畫兩種不同的圖案，再找出會照做的那一隻。','輪流按圓和三角，會回應新要求的那隻才可能是真的。','只播舊聲音的鏡子不會回應新要求。右邊的墨墨聽見你了。'],
 [24,'把墨墨畫回來','選能傳遞求救的粉筆，敲校鈴，接著點亮缺線的兩端。','選淡藍色，按校鈴，再點圖上兩顆金色的圓點。','六線星補好了！聽，鏡子後面有金鈴的聲音。'],
 [30,'雨滴往哪裡走','把車程往前撥兩格，觀察雨滴和秒針。再分別標記它們移動的方向。','看左邊雨滴的高度、右邊紅針的位置。雨水往上，秒針照常順時針走。','車窗裡的雨往上飄，車內的秒針卻向前。倒著播放的只有窗外的景象。'],
 [32,'車票背面的記號','車尾桌上有十三張站名卡，列車長從中挑出三張。逐張翻到背面，找出哪一張把沒發生的事寫成了過去。','看學校紀錄及藍星的線數。小晴失蹤那天，不可能已經跟爸爸搭車離開。','父女團聚卡和校方紀錄矛盾。很想發生的事，也要先查證。'],
 [33,'混進廣播的聲音','列車長的鈴是兩聲清脆高音。試播三段錄音，再接通真正的廣播。靜音時也能看聲紋。','找有兩個高音的頻道。低音記為低，高音記為高。','只有乙頻道是兩聲清亮的高音。剛才要求交出名字的廣播是冒牌的。'],
 [37,'左右相反的街道','墨墨描下真實街道的路線。照鏡子後，從第一步起，各個箭頭會指向哪裡？','鏡中左右互換，上下不變。向右、向上、向左、向左。','翻轉左右後，鏡中小路通往麵包店。別把整段順序倒過來喔。'],
 [38,'花盆有話要說','找出有新變化的庭院。依序打開三天的窗戶，比較花盆的位置。','看每扇窗的左、中、右。第二戶的花盆每天都不在原來的地方。','第二戶每天搬動花盆。能做出新選擇的人，值得我們敲門問候。'],
 [41,'回程暗號','林叔叔喊「紅豆餅！」把外婆該回的三個字依序送進鏡門。','想一想剛出爐的紅豆餅。先按熱，再按兩次呼。','紅豆餅，熱呼呼！鏡子外的外婆一直等著你們。'],
 [45,'碎片歸位','點一枚碎片，再點它來自哪個地方。讓五個裝置都接上光。','光來自森林、記憶來自教室、旅途來自列車、鏡面來自鏡中世界，鐘形回到鐘樓。','五枚碎片都歸位了。第六個位置還在閃，卻沒有第六枚碎片。'],
 [48,'第六道線','如果今天的記憶會被改寫，你想先聽誰的意見？接通每一方，聽完再一起決定。','送出決定前，請先聽研究員、守護者和居民說完。','記憶屬於每個人。那道線要等所有受影響的人都能參與決定，才會發亮。'],
 [49,'最後一次校時','讓三根指針都對準正上方的藍星。先試轉一下，注意有一座鐘的方向相反。','每次轉四分之一圈。左鐘轉 1 次，中鐘轉 1 次，右鐘轉 2 次。','三座鐘一起對準藍星。現在，把最後一秒交給守鐘人！']
];
const pagesInBook=cases.map(c=>c[0]);
const cluesFor=m=>{
 const arr=m?.investigation?.clues;
 return Array.isArray(arr)?pagesInBook.filter(n=>arr.includes(n)):[];
};
const make=(tag,text,cls)=>el(tag,text,cls);
const group=(cls,...children)=>{const node=make('div',undefined,cls);node.append(...children);return node};
const row=(...children)=>group('mc-row',...children);
const hint=t=>make('p',t,'mc-muted');
const two=n=>String(n).padStart(2,'0');
function control(key,title,fn,cls=''){
 const b=make('button',title,'mc-btn '+cls);b.type='button';b.dataset.mc=key;b.onclick=fn;return b;
}
function svg(contents,label,box='0 0 360 145'){
 const span=make('span',undefined,'mc-svg');
 span.innerHTML='<svg aria-hidden="true" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+contents+'</svg>';
 if(label){span.setAttribute('role','img');span.setAttribute('aria-label',label)}
 return span;
}
const cat='<path d="M13 30L10 9L28 19Q36 16 44 19L61 9L58 33Q66 58 36 59Q5 58 13 30" fill="#131c30" stroke="#90b1d1" stroke-width="2"/><g fill="#ffda78"><ellipse cx="25" cy="36" rx="4" ry="5"/><ellipse cx="47" cy="36" rx="4" ry="5"/><path d="M32 42H40L36 46Z"/><circle cx="36" cy="61" r="6"/></g><path d="M20 54Q36 60 52 54" stroke="#dc694d" fill="none" stroke-width="4"/>';
const sealPaths=[
 '<circle cx="32" cy="32" r="20"/><path d="M32 16V32L43 38M26 7H38M12 14L8 18M52 14L56 18"/>',
 '<path d="M32 6L15 27H22L10 44H54L42 27H49ZM32 44V57M21 55H43"/>',
 '<path d="M11 9H48V49H11ZM17 17H42M17 25H32M27 45L49 23L55 29L33 51L24 54Z"/>',
 '<rect x="14" y="8" width="36" height="41" rx="9"/><path d="M15 30H49M17 53H47M25 49L17 59M39 49L47 59M32 13V30"/><circle cx="24" cy="39" r="2"/><circle cx="40" cy="39" r="2"/>',
 '<ellipse cx="32" cy="27" rx="18" ry="22"/><path d="M32 49V57M21 58H43M36 14L21 29M41 20L28 33"/>',
 '<path d="M32 5L55 46H9ZM9 18H55L32 59Z"/>'
];
const stamp=(i,lit)=>{const e=svg('<g stroke="currentColor" stroke-linecap="round" stroke-width="3" stroke-linejoin="round" fill="none">'+sealPaths[i]+'</g>',chapters[i],'0 0 64 64');e.classList.add('mc-seal');if(lit)e.classList.add('lit');return e};
const dialog=make('dialog');dialog.id='mistDesk';dialog.setAttribute('aria-labelledby','mcTitle');
const heading=make('h2');heading.id='mcTitle';
const eyebrow=make('div',undefined,'mc-kicker');
const body=group('mc-content'),close=control('close','✕',()=>dialog.close());
close.setAttribute('aria-label','關閉調查桌');
dialog.append(group('mc-head',group('mc-names',eyebrow,heading),close),body);
document.body.append(dialog);
const bar=group('mc-bar');bar.id='mistBar';bar.hidden=true;
$('readerBody').before(bar);
let audio,run=0,bonusVoice=null;
const inMist=()=>book?.id==='mist';
const completed=()=>cluesFor(store.mist);
const has=n=>completed().includes(n);
const log=()=>store.mist?.investigation;
const reached=()=>Math.max(page,Number.isInteger(log()?.through)?log().through:0);
function write(clues=completed(),letter=log()?.letter){
 store.mist.investigation={clues,through:reached(),letter:[0,1,2].includes(letter)?letter:null};
 try{localStorage.setItem(KEY,JSON.stringify(store));return true}catch{return false}
}
function tone(pitches){
 try{
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(!Ctx)return;
  audio=audio||new Ctx();audio.resume().catch(()=>{});
  pitches.forEach((pitch,i)=>{
   const osc=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime+i*.32;
   osc.frequency.value=pitch;osc.type='sine';gain.gain.setValueAtTime(.0001,time);
   gain.gain.exponentialRampToValueAtTime(.11,time+.015);gain.gain.exponentialRampToValueAtTime(.0001,time+.48);
   osc.connect(gain);gain.connect(audio.destination);osc.start(time);osc.stop(time+.5);
  })
 }catch{}
}
function show(tag,title,...items){
 stopVoice();eyebrow.textContent=tag;heading.textContent=title;body.replaceChildren(...items);
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;close.focus({preventScroll:true});
}
function leave(){run++;bonusVoice?.close();bonusVoice=null;bar.hidden=true;if(dialog.open)dialog.close()}
function goto(n,listen=false){
 dialog.close();setPage(n);if(listen&&trackFor(n))playAi()
}
const complete=i=>pagesInBook.slice(i*3,i*3+3).every(has);
const awards=()=>chapters.filter((_,i)=>complete(i)).length;
function refresh(){
 leave();if(!inMist())return;
 if(log()&&page>log().through)write();
 const i=pagesInBook.indexOf(page),done=completed().length;
 const journal=control('book','線索簿　'+done+'/18',notebook);
 const atEnd=page>=51&&done===18;
 const launch=i>=0?control('start',(has(page)?'✓ 重玩':'調查')+' · '+cases[i][1],()=>start(i,false,false),has(page)?'':'mc-gold'):
   atEnd?control('bonus','✦ 墨墨的第七件委託',bonus,'mc-gold'):
   page<=4?control('welcome','領取偵探證',welcome,'mc-gold'):
   control('index','徽記 '+awards()+'/6　·　查看案件',notebook);
 bar.replaceChildren(journal,launch);bar.hidden=false;
 if(i>=0&&!has(page))$('next').textContent='解謎 ›';
}
function welcome(){
 let nick='小小偵探';
 try{const value=readProgress('story-explorer-v1').name;if(typeof value==='string'&&value.trim())nick=value.slice(0,12)}catch{}
 show('霧鎮圖書館　／　調查許可證','墨墨在等你',
  group('mc-cert',svg(cat,'戴金鈴的黑貓墨墨','0 0 72 70'),group('mc-names',make('strong',nick),make('div','見習搭檔　·　編號 013'))),
  make('p','「有人偷走了鐘聲。阿洛會記筆記，你負責找證據。至於我，負責聞出哪一家在烤紅豆餅。」'),
  hint('第 5 頁開始調查。翻到解謎處會自動停下，答錯可以重試。集滿 6 枚徽記，還有我偷偷寫給你的信。'),
  row(control('ledger','打開線索簿',notebook),control('begin','去鐘樓 →',()=>goto(4),'mc-gold')));
}
function notebook(){
 
 const total=completed().length,seal=row(...chapters.map((_,i)=>stamp(i,complete(i))));
 seal.classList.add('mc-badges');
 show('阿洛的偵探手記　／　徽記 '+awards()+' / 6','已收集 '+total+' / 18 條線索',seal,
  hint('每案解開 3 個謎題就能蓋章。點任務可原地補解，關閉就能回到剛才讀的地方。'));
 if(total===18&&reached()>=51)body.append(row(control('bonus','開啟隱藏篇 · 墨墨的第七件委託',bonus,'mc-gold')));
 else body.append(hint('解開 18 關可獲得冒險家「墨墨」頭像。集齊後讀到第 51 頁，再來拆信。'));
 chapters.forEach((title,z)=>{
  const section=group('mc-case');
  const list=cases.slice(z*3,z*3+3);
  const label=make('strong',two(z+1)+'　'+title);
  section.append(group('mc-caption',label,make('span',complete(z)?'✓ 結案':list.filter(([n])=>has(n)).length+' / 3')));
  list.forEach(([n,title],j)=>{
   const i=z*3+j,done=has(n),known=done||n<=reached();
   const b=control('case'+n,'',()=>done?review(i):known?start(i,true,false):goto(n));
   b.classList.add('mc-entry');
   b.append(make('span',done?'✓':'P.'+two(n)),make('span',known?title:'前往第 '+n+' 頁'),make('small',done?'看筆記 ›':known?'調查 ›':'閱讀 ›'));
   if(done)b.classList.add('mc-done');
   section.append(b)
  });
  body.append(section)
 });
 body.append(row(control('resume','繼續閱讀',()=>dialog.close(),'mc-gold')));
}
function review(i){
 const [n,title,,,note]=cases[i];
 show('證物 '+two(i+1)+'　／　'+chapters[Math.floor(i/3)],title,
  group('mc-reward',stamp(Math.floor(i/3),true),make('p',note)),
  row(control('ledger','線索簿',notebook),control('retry','再玩一次',()=>start(i,true,false)),control('source','回第 '+n+' 頁',()=>goto(n),'mc-gold')));
}
function start(i,fromBook,listen){
 const [n,title,question,tip,note]=cases[i],z=Math.floor(i/3);
 const s={values:[],opened:[],step:0,info:'',selected:null};
 const stage=group('mc-stage'),output=make('div','','mc-message');output.setAttribute('role','status');
 const back=()=>fromBook?notebook():goto(n+1,listen);
 const help=control('help','墨墨提示',()=>{output.textContent='墨墨　'+tip});
 const bottom=row(help,control('restart','重來',()=>start(i,fromBook,listen)),
   control('later',fromBook?'回線索簿':'稍後再解 ›',back));
 const id=++run;
 dialog.dataset.case=n;
 show('案件 '+two(z+1)+'　／　'+chapters[z]+'　·　'+(i%3+1)+'/3',title,make('p',question,'mc-question'),stage,output,bottom);
 function finish(){
  if(id!==run)return;
  run++;
  const repeat=has(n);
  const ok=write(repeat?completed():[...completed(),n]);refreshBarOnly();
  tone([587,740,880]);
  const text=complete(z)?'✦ '+chapters[z]+'　徽記已點亮':'✓ 線索已收進偵探手記';
  show('線索 '+completed().length+' / 18　·　'+(repeat?'重溫成功':'調查成功'),text,
   group('mc-reward',stamp(z,complete(z)),make('p',note)),
   hint(complete(z)?'已完成 '+awards()+' / 6 個案件。':'這個案件還有 '+pagesInBook.slice(z*3,z*3+3).filter(n=>!has(n)).length+' 條線索。'),
   row(control('retry','再玩一次',()=>start(i,fromBook,listen)),control('continue',fromBook?'回線索簿':listen?'繼續聽故事 →':'下一頁 →',back,'mc-gold')));
  if(!ok)body.append(hint('暫時無法寫入裝置，離開後可能遺失這次進度。'));
  if(completed().length===18){
   body.append(hint('已解鎖墨墨頭像！回書架的角色換裝就能穿戴。'));
   if(reached()>=51)body.append(row(control('bonus','打開第七件委託',bonus,'mc-gold')));
   else body.append(hint('讀到第 51 頁，墨墨就會把第七件委託交給你。'));
  }
 }
 function draw(){
  stage.replaceChildren();
  puzzles[n]({s,stage,finish,draw,feedback:t=>{output.textContent=t}});
  output.textContent=s.info;
 }
 draw();
}
function refreshBarOnly(){
 const b=bar.querySelector('[data-mc=book]');if(b)b.textContent='線索簿　'+completed().length+'/18';
 if(has(page)){
  $('next').textContent='下一頁 →';
  const b=bar.querySelector('[data-mc=start]');
  if(b){b.textContent='✓ 重玩 · '+cases[pagesInBook.indexOf(page)][1];b.classList.remove('mc-gold')}
 }
}
function intercept(listen){
 if(!inMist()||!pagesInBook.includes(page)||has(page))return false;
 start(pagesInBook.indexOf(page),false,listen);return true;
}
dialog.addEventListener('close',()=>{
 if(dialog.open)return;
 bonusVoice?.close();
 bonusVoice=null;refresh()
});

// All coordinates, shapes and captions in the diagrams below are fixed book artwork.
function pick(key,text,fn,selected=false){
 const b=control(key,text,fn);b.setAttribute('aria-pressed',String(selected));return b;
}
const tap=(s,k)=>{if(!s.opened.includes(k))s.opened.push(k)};
const buttons=(items,fn,prefix='p')=>row(...items.map((v,i)=>control(prefix+i,v,()=>fn(i))));
function pair({s,stage,finish,draw,feedback},names,places,order){
 const left=group('mc-col'),right=group('mc-col');
 names.forEach((name,i)=>{
  const used=s.values.includes(i),button=pick('l'+i,(used?'✓ ':'')+name,()=>{s.selected=i;s.info='「'+name+'」要放在哪裡？';draw()},i===s.selected);
  button.disabled=used;left.append(button)
 });
 places.forEach((v,i)=>{
  const matched=s.values.includes(order[i]);
  const b=control('r'+i,v+(matched?'　'+names[order[i]]:''),()=>{
   if(s.selected===null)return feedback('先點左邊的一樣東西。');
   if(s.selected!==order[i])return feedback('這兩個對不上。換一個地點試試看。');
   s.values.push(s.selected);s.selected=null;s.info='接通了 '+s.values.length+' / '+names.length+' 處。';
   if(s.values.length===names.length)return finish();
   tone([659]);draw()
  });
  b.disabled=matched;right.append(b)
 });
 stage.append(group('mc-pair',left,right));
}
function sequence({s,stage,finish,draw,feedback},names,order){
 const slots=order.map((_,i)=>make('span',names[s.values[i]]||'·'));
 stage.append(group('mc-slots',...slots),buttons(names,i=>{
  if(order[s.values.length]!==i)return feedback('這一步不合。已經排好的會保留，試試別的。');
  s.values.push(i);if(s.values.length===order.length)return finish();
  tone([392+s.values.length*80]);draw()
 }));
}
const ticks=Array.from({length:12},(_,i)=>'<path stroke="#987343" stroke-width="2" transform="rotate('+i*30+')" d="M0 -28V-23"/>').join('');
function dial(x,y,angle,hands=false,scale=1){
 return '<g transform="translate('+x+' '+y+') scale('+scale+')"><circle r="32" fill="#f9ebcb" stroke="#cc9952" stroke-width="3"/>'+ticks+
 (hands?'<path d="M0 16V-19" stroke="#23364b" stroke-width="4" stroke-linecap="round"/>':'')+
 '<path d="M0 5V-22M-4 -16L0 -22L4 -16" stroke="#b23735" stroke-width="3" stroke-linecap="round" fill="none" transform="rotate('+angle+')"/><circle r="3" fill="#172945"/></g>'
}
function textAt(x,y,txt,size=14,color='#ffe5a1'){
 return '<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'">'+txt+'</text>'
}
const puzzles={
 5({s,stage,finish,draw,feedback}){
  const names=['手錶','肚子','掛鐘','計時器'];
  const grid=group('mc-grid');
  names.forEach((v,i)=>{
   const b=pick('p'+i,v,()=>{s.values=s.values.includes(i)?s.values.filter(x=>x!==i):s.values.concat(i);
    s.info=i===1?'咕嚕嚕……墨墨也餓了。':'指針停在六點，一動也不動。';draw()},s.values.includes(i));
   const image=i===1?'<g transform="translate(17 2)">'+cat+'</g>'+textAt(53,79,'咕嚕…'):
    (i===0?'<rect x="38" y="0" width="26" height="86" rx="6" fill="#986743"/>':i===3?'<rect x="10" y="10" width="80" height="67" rx="10" fill="#398078"/>':'')+dial(50,43,0,true);
   b.prepend(svg(image,'','0 0 100 86'));grid.append(b)
  });
  stage.append(grid,row(control('check','比對　'+s.values.length+' / 3',()=>s.values.length===3&&!s.values.includes(1)?finish():feedback('只圈出三樣會顯示時間、現在卻不走的東西。'),'mc-gold')))
 },
 6(ctx){pair(ctx,['☾ 月亮','★ 星星','☀ 太陽'],['古鏡','噴水池','車站'],[2,0,1])},
 7(ctx){
  const {stage,s,draw}=ctx;
  const keys=['太陽','月亮','星星'];
  const vals=[3,1,2];
  const holder=group('mc-keys');
  keys.forEach((name,i)=>{
   const b=control('flip'+i,name,()=>{tap(s,i);draw()});
   const back=s.opened.includes(i);
   const art='<g stroke="#f5ca7a" stroke-width="7" fill="none"><circle cx="50" cy="32" r="20"/><path d="M50 52V108H67M50 91H62"/></g>'+textAt(50,38,back?'Ⅰ'.repeat(vals[i]):['☀','☾','★'][i],17);
   b.prepend(svg(art,'','0 0 100 120'));b.append(make('small',back?'刻號 '+vals[i]:'點我翻面'));holder.append(b);
  });
  stage.append(holder);
  if(s.opened.length===3)sequence(ctx,keys,[1,2,0]);
  else stage.append(hint('已翻看 '+s.opened.length+' / 3 把鑰匙'));
 },
 13({stage,s,draw,finish,feedback}){
  const now=s.step===1;
  const art='<rect width="360" height="160" rx="10" fill="#285369"/><circle cx="302" cy="34" r="17" fill="#ffe4a2"/><path d="M0 95L50 14L93 84L119 49L183 115L233 55L300 100L360 62V160H0" fill="#1c3d48"/><path d="M0 113H360V160H0" fill="#65868a"/><path stroke="#142034" stroke-width="6" d="M55 132V20H96"/><path fill="#ffe4a2" d="M83 25H102V47H83Z"/><path fill="#ffe4a225" d="M83 47L8 137H318L103 47Z"/>'+
  (now?'':'<path d="M162 125L274 134Q319 154 241 147L153 129" fill="#13273d"/>')+
  '<path d="M147 99V126M169 99V126" stroke="#1a2944" stroke-width="11"/><rect x="133" y="61" width="50" height="46" rx="12" fill="#eea24e"/><circle cx="158" cy="49" r="18" fill="#f8cc9b"/><path d="M134 44H181M147 43V32H168V43" stroke="#482d35" stroke-width="7"/><rect x="213" y="83" width="119" height="39" rx="5" fill="#ad6538"/>'+
  [229,250,271,292,313].map(x=>'<circle cx="'+x+'" cy="81" r="10" fill="#e75a45"/><path d="M'+x+' 73l5 -8" stroke="#9cde8e" stroke-width="4"/>').join('')+textAt(300,26,now?'今天':'昨天',14,'#122f48');
  const photo=group('mc-photo',svg(art,now?'今天大叔站在燈下，身旁是蘋果攤':'昨天大叔站在燈下，腳邊有長影子，旁邊是蘋果攤','0 0 360 160'));
  ['路燈','蘋果','腳邊'].forEach((v,i)=>{
   const b=control('spot'+i,String.fromCharCode(65+i),()=>!s.opened.length?feedback('先按「今天」，比一比兩張照片。'):i===2?finish():feedback(v+'在兩張照片裡都看得到。'));
   b.setAttribute('aria-label',v);photo.append(b)
  });
  stage.append(photo,buttons(['昨天','今天'],i=>{s.step=i;if(i)tap(s,1);draw()},'photo'));
 },
 15({s,stage,finish,draw,feedback}){
  const x=[44,180,316][s.step];
  const shapes=[53,138,223,308].map((cx,i)=>{
   const dx=i===2?-29:[30,0,-30][s.step];
   return '<path d="M'+cx+' 93l'+dx+' 29" stroke="#071623" stroke-width="13" stroke-linecap="round"/><path d="M'+cx+' 94V64" stroke="#bccfcc" stroke-width="12" stroke-linecap="round"/><circle cx="'+cx+'" cy="54" r="10" fill="#f2d5ac"/>'+textAt(cx,146,'甲乙丙丁'[i]);
  }).join('');
  stage.append(svg('<path d="M'+x+' 17L0 109H360Z" fill="#ffcf612b"/><circle cx="'+x+'" cy="17" r="11" fill="#ffdc7e"/>'+shapes,'燈位 '+['西','北','東'][s.step]+'。甲乙丁的影子朝'+['右','下','左'][s.step]+'，丙朝左。','0 0 360 155'),
  buttons(['西邊點燈','北邊點燈','東邊點燈'],i=>{s.step=i;tap(s,i);s.info='已點亮 '+s.opened.length+' 個位置';draw()},'light'),
  buttons(['甲','乙','丙','丁'],i=>s.opened.length<2?feedback('先在兩個不同的地方點燈。'):i===2?finish():feedback('這道影子動過了。再交換一次東西兩邊的燈看看。')));
 },
 17({s,stage,finish,draw,feedback}){
  if(!s.values.length)s.values=[1,0];
  const [l,r]=s.values;
  const art='<path d="M180 4V74L49 '+(27+47*l)+'M180 74L311 '+(27+47*r)+'" stroke="#ffe58e" stroke-width="3" fill="none"/><path d="M180 41L203 75L180 108L157 75Z" stroke="#bdfbfa" fill="#56abce"/><path d="M180 41V108L157 75Z" fill="#e8fffe"/>'+
    ['月','樹','葉','星','雲','鐘'].map((v,i)=>{
      const x=i<3?31:329,y=27+i%3*47,on=i===(i<3?l:3+r);
      return '<circle cx="'+x+'" cy="'+y+'" r="19" fill="'+(on?'#ffd472':'#2e4c61')+'"/>'+textAt(x,y+6,v,17,on?'#10293b':'#f3f4ff')
    }).join('');
  stage.append(svg(art,'左光照到「'+'月樹葉'[l]+'」，右光照到「'+'星雲鐘'[r]+'」。'),
    buttons(['↻ 左鏡','↻ 右鏡'],i=>{s.values[i]=(s.values[i]+1)%3;draw()}),
    row(control('check','送出月光',()=>l===0&&r===2?finish():feedback('一束光要對著月亮，另一束要落到鐘裡。'),'mc-gold')))
 },
 21({stage,finish,feedback}){
  const names=[4,12,9,1,10,5,13,2,7,6,11,3];
  const photo=group('mc-roster',...names.map(n=>make('span',two(n))));
  const list=group('mc-roster',...Array.from({length:13},(_,i)=>control('p'+i,two(i+1),()=>i===7?finish():feedback('照片背面找得到 '+two(i+1)+' 號，看看下一個。'))));
  stage.append(hint('照片背面 · 兩排座號'),photo,hint('三年甲班 · 名冊'),list)
 },
 22({s,stage,finish,draw,feedback}){
  const mirrors=group('mc-pair');
  ['左邊','右邊'].forEach((v,i)=>{
   const b=control('p'+i,v+'的墨墨',()=>s.opened.length<2?feedback('先讓牠們試著畫兩種圖案。'):i===1?finish():feedback('左邊一直畫同一種圖。'));
   b.classList.add('mc-mirror');b.prepend(svg(cat,'','0 0 72 70'));
   b.append(make('strong',s.values.map(k=>i?['○','△'][k]:'○').join(' ')||'？'));mirrors.append(b)
  });
  stage.append(mirrors,buttons(['請畫 ○','請畫 △'],i=>{tap(s,i);s.values.push(i);s.values=s.values.slice(-3);draw()},'ask'))
 },
 24({s,stage,finish,draw,feedback}){
  const coords=[[210,24],[240,76],[210,128],[150,128],[120,76],[150,24]];
  let art='';
  coords.forEach(([x,y],i)=>{
   const [cx,cy]=coords[(i+2)%6];
   if(i!==0)art+='<path d="M'+x+' '+y+'L'+cx+' '+cy+'" stroke="#83d9ff" stroke-width="5"/>';
  });
  const board=group('mc-blackboard',svg(art,'右側直線缺了一段。','0 0 360 152'));
  [0,1].forEach(i=>{
   const b=pick('dot'+i,s.opened.includes(i)?'✓':'＋',()=>{
    if(!s.step)return feedback('先選好粉筆，等校鈴聲響。');
    tap(s,i);if(s.opened.length===2)return finish();draw()
   },s.opened.includes(i));
   b.setAttribute('aria-label',i?'下端':'上端');board.append(b)
  });
  stage.append(board,row(...['白','灰','淡藍'].map((v,i)=>pick('p'+i,v+'粉筆',()=>{s.selected=i;s.step=0;s.opened=[];s.info='選了'+v+'粉筆。';draw()},s.selected===i))),
  row(control('bell','敲校鈴',()=>{
   if(s.selected!==2)return feedback('查看鏡框後的說明，要用傳遞求救的顏色。');
   tone([659,880]);s.step=1;s.info='叮咚！現在可以點兩端了。';draw()
  })))
 },
 30({s,stage,finish,draw,feedback}){
  const k=s.step;
  const rain=Array.from({length:17},(_,i)=>'<path d="M'+(22+(i*31)%169)+' '+(64+(i*29)%52-k*21)+'v11" stroke="#8cdffa" stroke-width="3" stroke-linecap="round"/>').join('');
  const art='<rect x="8" y="10" width="198" height="117" rx="18" fill="#235276" stroke="#bca16e" stroke-width="4"/>'+rain+'<path d="M98 '+(100-32*k)+'q0 13 11 13t11 -13l-11 -15Z" fill="#ffda74"/>'+dial(281,68,45*k,false,1.55);
  stage.append(svg(art,'第 '+(k+1)+' 格，金色雨滴在'+['下','中','上'][k]+'方，秒針指向'+['正上方','右上方','右方'][k]+'。'),
    row(control('resetFrame','從頭看',()=>{s.step=0;draw()}),control('frame','前進一格 '+(k+1)+'/3',()=>{s.step=Math.min(2,k+1);if(s.step===2)tap(s,1);draw()})));
  if(s.opened.length){
   [['雨滴上升','雨滴下降'],['秒針逆時針轉','秒針順時針轉']].forEach((names,j)=>{
    stage.append(row(...names.map((v,i)=>pick('dir'+j+i,v,()=>{
      s.values[j]=i;
      if(s.values[0]===0&&s.values[1]===1)return finish();
      s.info=Number.isInteger(s.values[0])&&Number.isInteger(s.values[1])?'再撥一次，只看金色水滴和紅針。已選的方向可以修改。':'還有一個方向。';draw()
    },s.values[j]===i))))
   })
  }
 },
 32({s,stage,finish,draw,feedback}){
  const cards=['在車站等爸爸','父女搭車離開','明天的告別'],details=['失蹤當天 · 六線星','失蹤當天 · 五線星','沒有日期 · 六線星'];
  stage.append(hint('學校紀錄　／　那天小晴在車站附近失蹤，沒有和爸爸一起離開。'));
  cards.forEach((v,i)=>{
   const b=control('flip'+i,v,()=>{tap(s,i);draw()},'mc-ticket');b.append(make('small',s.opened.includes(i)?details[i]:'翻背面 ↻'));stage.append(b)
  });
  if(s.opened.length===3)stage.append(hint('收進假記憶盒'),buttons(['第一張','第二張','第三張'],i=>i===1?finish():feedback(i===2?'明天還沒到。找找看哪張卡把願望寫成已發生的事。':'在車站等爸爸，和學校紀錄並不衝突。')))
 },
 33({stage,s,finish,draw,feedback}){
  const tracks=[[330],[990,990],[330,990]];
  const groupBox=group('mc-waves');
  tracks.forEach((notes,i)=>{
   const b=control('play'+i,'▶ '+'甲乙丙'[i]+'頻道',()=>{tone(notes);tap(s,i);s.info='試播了 '+s.opened.length+' / 3 段';draw()});
   const lit=s.opened.includes(i);
   const wave=lit?notes.map((v,j)=>'<g transform="translate('+(16+j*53)+' 21)">'+[.4,.75,1,.6,.38,.22,.13].map((f,n)=>'<path stroke="#96ecd8" stroke-width="3" stroke-linecap="round" d="M'+n*5+' '+(-f*v/60)+'V'+(f*v/60)+'"/>').join('')+'</g>').join(''):'<path d="M14 21H109" stroke="#8eb0c6" stroke-dasharray="3 3"/>';
   b.append(svg(wave,'','0 0 122 42'),make('span',lit?notes.map(x=>x===990?'高':'低').join('　'):'試播'));
   groupBox.append(b)
  });
  stage.append(groupBox);
  if(s.opened.length===3)stage.append(buttons(['接通甲','接通乙','接通丙'],i=>i===1?finish():feedback('列車長的鈴聲裡，沒有低音。再試播一次。')))
 },
 37(ctx){
  ctx.stage.append(hint('真實街道 · 從左到右讀'),group('mc-slots',...['←','↑','→','→'].map(v=>make('span',v))),hint('鏡中街道 · 同樣從第一步開始'));
  sequence(ctx,['←','↑','→','↓'],[2,1,0,0])
 },
 38({s,stage,draw,finish,feedback}){
  const windows=group('mc-window');
  for(let i=0;i<3;i++){
   const x=[27,27+s.step*23,73][i];
   const art='<rect width="100" height="94" rx="6" fill="#2c5e72"/><path d="M50 0V83M0 37H100M0 85H100" stroke="#edc789" stroke-width="5"/><g transform="translate('+x+' 63)"><path d="M0 3V-30" stroke="#8fc47d" stroke-width="4"/><path d="M0 -8Q-20 -13 -15 -20Q-1 -19 0 -8M0 -14Q19 -17 15 -24Q1 -23 0 -14" fill="#8fc47d"/><circle cy="-33" r="10" fill="#83d9ff"/><circle cy="-33" r="4" fill="#ffdc86"/><path d="M-14 0H14L10 19H-10Z" fill="#ed8a65"/></g>';
   const b=control('p'+i,'第'+'一二三'[i]+'戶',()=>s.opened.length<3?feedback('先看看三天的紀錄。'):i===1?finish():feedback('這扇窗的花盆位置沒有改變喔。'));
   b.prepend(svg(art,'花盆在'+(x===50?'中間':x===27?'左側':'右側'),'0 0 100 94'));windows.append(b)
  }
  stage.append(windows,row(...['第一天','第二天','第三天'].map((v,i)=>pick('day'+i,v,()=>{s.step=i;tap(s,i);s.info='看過 '+s.opened.length+' 天的紀錄。';draw()},s.opened.includes(i)&&s.step===i))));
 },
 41(ctx){ctx.stage.append(hint('紅豆餅！　／　同一個字可以按兩次。'));sequence(ctx,['呼','紅','香','熱'],[3,0,0])},
 45(ctx){pair(ctx,['光','鏡面','鐘形','旅途','記憶'],['鐘樓','森林','教室','列車','鏡中世界'],[2,0,4,3,1])},
 48({stage,s,draw,finish,feedback}){
  const quotes=['程先生說：「我想把時間撥回去。我以為只要小晴能回來就好。」','守鐘人說：「改掉一分鐘，可能連其他人花了二十年存下來的記憶都會變。」','外婆說：「今天的事，明天我也想記得。請讓我們自己選。」'];
  stage.append(row(...['研究員','守護者','居民'].map((v,i)=>pick('call'+i,(s.opened.includes(i)?'✓ ':'')+v,()=>{
    tap(s,i);s.selected=i;draw()
  },s.selected===i))));
  if(s.selected!==null)stage.append(make('p',quotes[s.selected],'mc-quote'));
  s.info='已聽取 '+s.opened.length+' / 3 方意見';
  stage.append(row(control('check','送出共同決定',()=>s.opened.length===3?finish():feedback('還有人沒說話。試著點亮每一條通話線。'),'mc-gold')))
 },
 49({s,stage,finish,draw}){
  if(!s.values.length)s.values=[3,1,2];
  const groupBox=group('mc-dials');
  s.values.forEach((v,i)=>{
   const b=control('p'+i,['月','星','日'][i]+'鐘',()=>{
    s.values[i]=(v+(i===1?3:1))%4;
    if(s.values.every(k=>k===0))return finish();
    tone([440+i*110]);draw()
   });
   b.prepend(svg(textAt(48,16,'★',20,'#83defb')+dial(48,64,v*90,false,1.2),'指向'+['上','右','下','左'][v]+'方','0 0 96 109'));
   b.append(make('small',v===0?'✓ 已對準':'轉一格'));groupBox.append(b)
  });
  stage.append(groupBox)
 }
};

// Keep the main reader's audio and page state separate from the unlocked story.
// Use its transport layout, speed preference and listening mode.
function bonusPlayer(onEnd){
 const player=make('audio');
 player.preload='metadata';
 player.id='mistBonusAudio';
 player.hidden=true;
 const dock=group('r-dock mc-player'),nav=group('r-nav'),center=group('mc-center');
 const status=make('div','','mc-status');
 status.setAttribute('role','status');
 const play=control('readBonus','朗讀',toggle,'mc-play');
 const stop=control('stopBonus','■',resetPlayer);
 stop.title='停止朗讀';
 stop.setAttribute('aria-label',stop.title);
 let continuous=$('autoRead')?.getAttribute('aria-pressed')==='true';
 const auto=control('autoBonus','連播',()=>{continuous=!continuous;paintAuto()},'r-auto');
 function paintAuto(){
  auto.textContent=continuous?'✓ 連播':'連播';
  auto.setAttribute('aria-pressed',String(continuous));
 }
 paintAuto();
 const speed=$('speed').cloneNode(true);
 speed.id='mcSpeed';speed.hidden=false;speed.value=$('speed').value;
 speed.onchange=()=>{
  $('speed').value=speed.value;
  $('speed').dispatchEvent(new Event('change'));
  if(player.readyState>=2&&player.currentTime>0)player.playbackRate=Number(speed.value);
 };
 const seek=make('input',undefined,'r-seek');
 seek.type='range';seek.min=0;seek.step=0.05;seek.value=0;seek.setAttribute('aria-label','番外篇播放進度');
 const time=make('span','','r-time');
 const controls=group('r-transport',play,stop,auto,speed);
 center.append(controls,group('r-timeline',seek,time));
 const previous=group('mc-prev'),following=group('mc-next');
 nav.append(previous,center,following);dock.append(nav,status,player);dialog.append(dock);
 dialog.classList.add('mc-bonus');
 const meta=window.MIST_BONUS_AUDIO||{};
 const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 let main,selected,active=-1,serial=0,frame=0,closed=false,started=false;
 const alive=()=>!closed&&dialog.open&&inMist();
 const viewMode=()=>document.querySelector('#listenModes [aria-pressed="true"]')?.dataset.mode||'live';
 function unmark(){
  selected?.targets[active]?.classList.remove('mc-current');active=-1;
 }
 function paint(){
  const playing=!player.paused&&!player.ended;
  const title=playing?'暫停':started&&player.currentTime>0&&!player.ended?'繼續':'朗讀';
  play.replaceChildren(make('span',playing?'Ⅱ':'▶','r-play-icon'),document.createTextNode(title));
  play.title=title+' · '+(selected?.reply?'墨墨的回信':'AI 故事朗讀');
  play.setAttribute('aria-label',play.title);
 }
 function position(){
  if(!selected||closed)return;
  const t=player.currentTime||0;
  seek.value=t;
  const elapsed=clock(t)+' / '+clock(selected.data.duration);
  if(time.textContent!==elapsed){
   time.textContent=elapsed;
   seek.setAttribute('aria-valuetext',elapsed);
  }
  if(!started||player.ended||viewMode()==='still')return unmark();
  const cues=selected.data.cues;
  let i=0;
  while(i+1<cues.length&&t+.018>=cues[i+1])i++;
  if(i===active)return;
  unmark();active=i;
  const target=selected.targets[i];target.classList.add('mc-current');
  if(heading.contains(target))return;
  const el=target.getBoundingClientRect(),area=body.getBoundingClientRect();
  if(el.bottom>area.bottom-8||el.top<area.top+8)body.scrollTop+=el.top-area.top-24;
 }
 function stopFrame(){cancelAnimationFrame(frame);frame=0}
 function tick(){
  frame=0;
  if(!alive()||player.paused||player.ended||viewMode()!=='live')return;
  position();frame=requestAnimationFrame(tick);
 }
 function select(track){
  serial++;unmark();stopFrame();player.pause();started=false;selected=track;
  if(!track){
   play.disabled=seek.disabled=stop.disabled=true;
   status.textContent='番外篇配音未載入，請連網更新離線書籍。';
   player.removeAttribute('src');player.load();paint();return;
  }
  play.disabled=seek.disabled=stop.disabled=false;
  player.src='books/mist/audio/'+track.key+'.mp3?v='+track.data.sha.slice(0,16);
  player.load();
  seek.max=track.data.duration;
  status.textContent=track.reply?'墨墨的回信':'';
  position();paint();
 }
 function unavailable(){
  stopFrame();started=false;unmark();paint();
  status.textContent='無法播放這段配音，請確認連線或更新離線書籍，再按朗讀。';
 }
 function start(track,at){
  if(!alive()||!track)return;
  if(track!==selected||player.error)select(track);
  const token=++serial;
  if(at!=null||player.ended)player.currentTime=at||0;
  started=true;
  status.textContent=track.reply?'墨墨的回信':'';
  player.play().catch(error=>{
   if(token!==serial||!alive()||error.name==='AbortError')return;
   if(error.name==='NotAllowedError'){status.textContent='請按朗讀繼續。';paint()}
   else unavailable();
  });
 }
 function toggle(){
  if(!player.paused&&!player.ended){player.pause();return}
  start(selected);
 }
 function resetPlayer(){
  serial++;player.pause();stopFrame();
  if(selected!==main)return select(main);
  if(selected)player.currentTime=0;
  started=false;unmark();paint();
  seek.value=0;
  if(selected)time.textContent=clock(0)+' / '+clock(selected.data.duration);
  status.textContent=selected?'':'番外篇配音未載入，請連網更新離線書籍。';
 }
 seek.oninput=()=>{
  if(!selected)return;
  started=true;player.currentTime=Number(seek.value);position();paint();
 };
 player.onplaying=()=>{if(!alive())return;paint();stopFrame();tick()};
 player.onplay=paint;
 player.onpause=()=>{stopFrame();paint()};
 player.onseeked=()=>{position();paint()};
 player.ontimeupdate=()=>{
  if(player.currentTime>0&&player.readyState>=2&&!player.paused&&player.playbackRate!==Number(speed.value))player.playbackRate=Number(speed.value);
  position();
 };
 player.onerror=()=>{if(alive()&&selected&&player.error)unavailable()};
 player.onended=()=>{
  if(!alive()||!player.ended||!selected)return;
  stopFrame();started=false;position();paint();
  if(selected.reply){select(main);status.textContent='回信讀完了。';return}
  onEnd(continuous);
 };
 function bind(key,rows,isReply=false){
  const data=meta[key];
  if(!data||!data.lengths||!data.cues||data.lengths.length!==data.cues.length||!data.cues.length)return null;
  const track={key,data,reply:isReply,targets:[]};
  let i=0;
  // Match the exact printed paragraphs without carrying a cue into another row.
  const pieces=rows.map(el=>{
   let rest=el.textContent;
   const parts=[];
   while(rest&&i<data.lengths.length){
    const len=data.lengths[i];
    if(!Number.isInteger(len)||len<=0||len>rest.length)break;
    parts.push([rest.slice(0,len),i++]);rest=rest.slice(len);
   }
   return rest?null:parts;
  });
  if(i!==data.cues.length||pieces.includes(null))return null;
  rows.forEach((el,j)=>{
   el.replaceChildren();
   for(const [text,k] of pieces[j]){
    const part=make('span',text,'mc-phrase');
    const role=data.roles?.[k];
    if(!isReply&&text.startsWith('「')&&(role==='b'||role==='c')){
     const label=make('span',role==='b'?'阿洛':'墨墨','mc-speaker');
     label.dataset.role=role;el.append(label);
    }
    if(viewMode()!=='still'){
     part.setAttribute('role','button');part.tabIndex=0;part.title='從這句開始聽';
     part.onclick=()=>start(track,data.cues[k]);
     part.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();part.click()}};
    }
    el.append(part);track.targets.push(part);
   }
  });
  return track;
 }
 function closePlayer(){
  if(closed)return;
  closed=true;serial++;stopFrame();player.pause();unmark();selected=main=null;
  player.removeAttribute('src');player.load();
  dock.remove();body.replaceChildren();heading.replaceChildren();dialog.classList.remove('mc-bonus');
  window.removeEventListener('pagehide',resetPlayer);
 }
 window.addEventListener('pagehide',resetPlayer);
 return {
  page(n,rows,back,next,listen){
   previous.replaceChildren(...(back?[back]:[]));
   following.replaceChildren(...(next?[next]:[]));
   main=bind('bonus-'+(n+1),rows);select(main);
   if(listen&&main)start(main,0);
  },
  reply(n,el){return bind('reply-'+(n+1),[el],true)},
  listen(track){start(track,0)},
  stop:resetPlayer,close:closePlayer,canResume:()=>continuous&&player.ended,
  notice(text){status.textContent=text}
 };
}

// A separate illustration for each page. The detail view stays inside the
// page so that turning the page or leaving the book releases it as well.
const bonusScenes=[
 '阿洛在窗邊數著信封上的六個爪印，墨墨坐在半個紅豆餅旁舔嘴巴。',
 '桌上的海邊照片裡，沙灘上排著四雙鞋，沒有半個人。照片下緣有六個小圖案。',
 '大家追著被風吹起的草帽跑向浪花，墨墨卻回頭望向留在岸邊的相機。',
 '圖書館裡，阿洛抱著打噴嚏的墨墨，小晴舉起海邊的相片，洛影展示畫著草帽的記事本。'
];
function bonusPicture(n,title){
 const image=make('img');
 image.alt=bonusScenes[n];image.width=768;image.height=512;
 const button=make('button',undefined,'mc-picture');
 button.type='button';button.title='放大插圖';
 button.setAttribute('aria-label','放大插圖。'+image.alt);
 button.setAttribute('aria-haspopup','dialog');
 const glass=svg('<g fill="none" stroke="white" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></g>',null,'0 0 24 24');
 const retry=make('span','插圖未載入，點一下重試','mc-retry');
 retry.hidden=true;
 image.onerror=()=>{
  retry.hidden=false;image.hidden=glass.hidden=true;
  button.setAttribute('aria-label',image.alt+'　重新載入插圖');
 };
 function load(){
  retry.hidden=true;image.hidden=glass.hidden=false;
  button.setAttribute('aria-label','放大插圖。'+image.alt);
  image.src='books/mist/bonus/scene-'+(n+1)+'.webp';
 }
 button.append(image,glass,retry);load();
 const box=group('mc-memory',button);
 button.onclick=()=>{
  if(retry.hidden===false){load();return}
  if(!image.naturalWidth)return;
  const zoom=make('dialog',undefined,'mc-zoom');
  zoom.setAttribute('aria-label',title+'，插圖大圖');
  const large=image.cloneNode();
  const pane=group('mc-pan',large);
  pane.tabIndex=0;
  const size=control('magnify','＋ 放大',()=>{
   const on=pane.classList.toggle('mc-detail');
   size.textContent=on?'－ 縮小':'＋ 放大';
   pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;
   pane.scrollTop=(pane.scrollHeight-pane.clientHeight)/2;
  });
  const done=control('dismissArt','關閉 ✕',()=>zoom.close());
  zoom.append(group('mc-zoom-bar',make('strong',title),size,done),pane);
  zoom.addEventListener('click',e=>{if(e.target===zoom)zoom.close()});
  zoom.addEventListener('close',()=>zoom.remove(),{once:true});
  box.append(zoom);zoom.showModal();done.focus({preventScroll:true});
 };
 return box;
}

// A separate illustrated story reward. It never replaces a page or an audio track.
function bonus(){
 if(completed().length!==18||reached()<51)return;
 bonusVoice?.close();
 const story=[
  ['多出來的腳印','海邊回來的第三天，阿洛在窗臺上撿到一封信。信封有六個爪印，背面還有半個。','「第七件委託，找回本貓那天留在海邊的一樣東西。報酬是半個紅豆餅。」','阿洛把信倒過來。「剩下半個呢？」墨墨把嘴邊的紅豆泥舔乾淨。「辦案經費。」'],
  ['一張空白的相片','信裡只有一張相片。藍天，沙灘，四雙鞋，一個人也沒有。照片下緣印著六個小圖案。','「我請大家把鞋排好，自己跳上相機，按了那個會倒數的鈕。」墨墨說。「結果，回來才發現大家都沒拍到。」','阿洛把照片翻了過來。背後寫著「照你們破案的順序，把印章排好。」'],
  ['第七個人','六個章排好了。紙背浮出一行小字。「全員到齊，還差按快門的那一位。」','阿洛想起來了。那天海浪捲走小晴的草帽，他們全追了出去。墨墨追在最後面，跑兩步，回頭望一下相機。','「你想找的，是一張連你也在裡面的合照？」墨墨低下頭。「我想知道，假如我沒跟上，會不會有人回頭看。」'],
  ['今天的霧鎮','阿洛沒有回海邊。他把相機架在圖書館的還書箱上，按下倒數，把墨墨抱進懷裡。小晴舉起那張空白的海，洛影畫了一頂飛走的帽子。','快門響了。照片裡有人閉眼，有人笑歪了嘴，還有一隻黑貓，正好朝鏡頭打了個噴嚏。','墨墨小心地把照片夾進記事本。「好了，第七件結案。現在輪到你了。」']
 ];
 let current=0,resume=false;
 const player=bonusVoice=bonusPlayer(continuous=>{
  if(current===1){
   resume=continuous;player.notice('請依辦案順序蓋好六枚印章。');
   body.querySelector('.mc-badges')?.scrollIntoView({block:'nearest'});
  }else if(current===3){
   player.notice('選一樣紀念品，聽聽墨墨的回信。');
   body.querySelector('.mc-keepsake')?.scrollIntoView({block:'nearest'});
  }else if(continuous)showPage(current+1,true);
  else player.notice('本頁朗讀完畢');
 });
 function showPage(n,listen=false){
  current=n;resume=false;
  const [title,...lines]=story[n];
  const paragraphs=lines.map(t=>make('p',t,'mc-fiction'));
  const picture=bonusPicture(n,title);
  const prose=group('mc-story',...paragraphs);
  show('隱藏篇　／　墨墨的第七件委託　'+(n+1)+' / 4',title,picture,prose);
  body.scrollTop=0;
  const previous=n?control('previous','‹ 上一頁',()=>showPage(n-1)):null;
  let nextButton=null;
  if(n===1){
   let next=0;const grid=group('mc-badges'),count=hint('依辦案順序蓋章　0 / 6');
   [3,0,4,2,5,1].forEach(i=>{
    const b=control('seal'+i,chapters[i].slice(0,2),()=>{
     if(next!==i){count.textContent='下一枚印章是「'+chapters[next]+'」。';return}
     next++;b.disabled=true;tone([392+next*68]);count.textContent='蓋好了 '+next+' / 6 枚印章。';
     if(next===6)showPage(2,resume&&player.canResume())
    });
    b.prepend(stamp(i,true));grid.append(b)
   });
   prose.append(count,grid)
  }else if(n<3)nextButton=control('more','下一頁 ›',()=>showPage(n+1),'mc-gold');
  else{
   const letters=['「下次換你站中間，我負責按快門。放心，本貓這次學會用倒數了。」','「下次你去找帽子，我一定會回頭看。就算要多跑兩趟也沒關係。」','「這半個真的留給你了。要是看起來像四分之一，是紅豆餅縮水了。」'];
   const result=make('p','','mc-quote');
   let reply;
   const hear=control('readLetter','▶ 聽墨墨回信',()=>player.listen(reply));
   function choose(i){
    const chosen=Number.isInteger(i)&&i>=0&&i<letters.length;
    result.textContent=chosen?letters[i]:'選一樣留在記事本裡，看看墨墨的回信。';
    reply=chosen?player.reply(i,result):null;
    hear.hidden=!chosen;hear.disabled=!reply;
    [...choices.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
   }
   const choices=buttons(['合照','草帽','半個紅豆餅'],i=>{
    player.stop();resume=false;
    const ok=write(completed(),i);
    choose(i);tone([659,880]);
    if(!ok)player.notice('暫時無法儲存紀念品。');
    hear.scrollIntoView({block:'nearest'});
   },'keep');
   choices.classList.add('mc-keepsake');choose(log()?.letter);
   prose.append(choices,result,hear);
   nextButton=control('end','收好記事本',()=>dialog.close(),'mc-gold');
  }
  player.page(n,[heading,...paragraphs],previous,nextButton,listen);
 }
 showPage(0)
}
window.mistCase={isTask:n=>pagesInBook.includes(n),count:m=>cluesFor(m).length,refresh,leave,intercept};
if(inMist())refresh();else if(!book)shelf();
})();
