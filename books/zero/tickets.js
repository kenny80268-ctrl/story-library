'use strict';
// Each question points back to primary evidence in the book. Arrays of answers
// are ordered sequences, not sets. Visiting a task never awards its stamp.
window.createTickets = function ({data,state,save,go,el,button,$,cast,audio}){
const clues={
  4:[[1,4],'報到','誰從月台一路跟著阿澈，還得了新名字？',['一顆飯糰','練習時的聽眾','遞票的白手套'],1,'月台上唯一的聽眾是橘貓，牠偷走早餐後就叫飯糰了。'],
  7:[[5,6],'空白的線','哪件事能讓阿澈懷疑，這條線上也許還有一站？',['圖上摸得到一個凹洞','飯糰在車廂裡跑','紅船裝得下硬幣'],0,'圖上看似只有一條線，手指卻摸到一個凹洞。'],
  10:[[7,8,9],'失去的時間','依照阿澈遇到的先後，排出這一趟的末尾。',['又濕了左鞋','水花停住','七點二十九分的問話'],[2,1,0],'從七點十七分走到七點半，正好十三分鐘。水花一停，月台就回來了。'],
  12:[[4,12],'多出來的早餐','為什麼海苔能證明有東西從上一趟留了下來？',['這次的飯糰還沒被偷','阿澈今天沒帶早餐','海苔換了顏色'],0,'食物還在阿澈手裡，貓的下巴卻已經沾著海苔。'],
  16:[[13,16],'鏡子轉彎','要找那道光，下一次該先看哪裡？',['手錶底下','鏡子正前方','阿澈的身後'],2,'鏡裡看得見後腦勺，連同阿澈背後的東西也映了進去。'],
  19:[[18,19],'窗上的信','把小滿畫的三筆，從左到右排出來。',['小浪花','長浪'],[1,0,0],'一長兩短。先把它留在車票上，看看誰也知道這個記號。'],
  23:[[20,22],'留給明天','下一趟要怎麼找回記憶？',['調慢手錶','用沾著銀粉的手摸藍票','盯著車上的鐘'],1,'藍面留下字，沾了銀粉再摸車票，還能帶回上一趟的記憶。'],
  26:[[15,24],'咿呀之前','七點二十一分，想趁婆婆還沒推車，應該去哪裡？',['車頭的鏡子旁','車廂前座','車尾'],2,'婆婆在車尾等到二十二分，才推車到前面。'],
  30:[[16,28,30],'黃光的旅行','把光走的路排出來。',['車頭圓鏡','阿澈的眼睛','座椅下的銅鈴'],[2,0,1],'光從車尾的鈴照到車頭的鏡面，再反射到眼睛。'],
  33:[[5,33],'兩張地圖','怎麼證明新舊兩張圖畫的是同一處？',['兩座山中間對得上凹洞','信封上有小鳥','兩張都是藍色的'],0,'把兩張圖對齊，原來的站就落在那個凹洞。'],
  37:[[19,37],'海上的招呼','爺爺看見哪種回音，會知道小滿在車上？',['短','長'],[0,0,1],'爺爺先揮一長兩短，小滿倒過來回兩短一長。'],
  39:[[35,38,39],'遲到的風景','為什麼同一座島，過了兩分鐘還出現在郵車窗外？',['列車開回來了','郵車留下信裡的舊景','車輪停住了'],1,'二十六分的長椅已經遠去，二十八分在郵車看見的是留在信裡的畫面。'],
  43:[[28,43],'不見的門','鏡子裡沒有光，就表示門不見了嗎？',['對，門只在七點半出現','對，門跟著餐車走了','不一定，也許光還沒照進來'],2,'鏡子要接到反射的光，才看得見那道黃光。'],
  46:[[45,46],'看得見的聲音','車輪聲太大時，可以看哪個變化判斷鈴聲長短？',['水滴震動多久','頭髮翹起多高','隧道有幾盞燈'],0,'繩子鬆開，水滴就安靜了。'],
  50:[[37,48,50],'誰先開口','照小滿的約定，排出完整的一問一答。',['回兩短一長','等旗子放下','看見一長兩短'],[2,1,0],'等問完才回答。兩組聲音中間的空拍一樣重要。'],
  53:[[27,52,53],'重播裡的客人','哪兩個聲音放在一起，讓阿澈認出了自己？',['沙沙聲和車輪聲','破音和貓毛引出的噴嚏','湯匙和茶杯聲'],1,'他不只認得說話的語氣，還認出了自己被貓毛搔到的反應。'],
  57:[[5,56,57],'沒有人嗎','阿澈第一次試音時，漏看了什麼？',['放在盆裡的硬幣','小滿已經下車','蒸籠後面舉起的手'],2,'看不到有人舉手，還不能推論全車沒有人要下車。'],
  59:[[58,59],'三個圓圈','如果沒錄到新的回答，喇叭會怎麼做？',['沿用第一次試音','把旗號再揮一遍','等到明天才問'],0,'紅燈亮時要先留三拍空白，再讓想下車的人開口。'],
  63:[[26,63],'沒有信封的鑰匙','怎麼認出銅海螺裡是誰的話？',['婆婆的頭巾','鬍子刷過的沙沙聲','說話有噴嚏'],1,'小滿熟悉那陣沙沙聲，那是爺爺講話時鬍子刷過海螺的聲音。'],
  66:[[33,66],'站長也有第一次','爺爺為什麼連行李箱都畫得在發抖？',['怕搭從沒搭過的車','怕螃蟹找不到海','擔心自己不會揮旗'],0,'替別人指路四十年，坐車離島卻是頭一回。'],
  69:[[36,68],'船底那一句','照紅船和普通票的線索，排出小滿打算做的事。',['和爺爺一起去學園前','在小耳站下車','接到爺爺'],[1,2,0],'小滿要下車，再帶爺爺一起上來。她一直留著另一張票。'],
  72:[[39,72],'看哪一扇窗','為什麼不能留在郵車等爺爺揮旗？',['銅鈴在車頭','小滿怕橘貓','窗外只有舊景'],2,'想看當下的旗子，得回到前面的車窗。'],
  75:[[74,75],'等手放下','照著這次成功的順序，敲出小滿的三個音。',['長','短'],[1,1,0],'兩短一長。這次她等到旗子完全放下才回鈴。'],
  79:[[59,79],'沉默了嗎','這一趟明明靠站了，為什麼門沒開？',['阿澈喊話占用了三拍','沒有帶皮箱','車輪滑回海裡了'],0,'他喊著要大家安靜，紅燈亮著的時間卻被他的聲音填滿了。'],
  83:[[78,83],'移動半個輪子','哪個細節讓他們能提早排除塞車？',['飯糰想買包子','輪子會卡在地板凹槽','婆婆要換頭巾'],1,'繞開地板上的小凹槽，通往車尾的路就暢通了。'],
  87:[[7,87],'一枚硬幣','小滿一直帶著硬幣，最想聽見的聲音是什麼？',['售票機找錢的聲音','掉進海裡的聲音','讓她敢說話的第一個音'],2,'用硬幣敲一下水盆，能讓她想起爺爺的陪伴。'],
  90:[[16,89,90],'換個角度','水牆擋住車窗，哪個老朋友又幫上忙？',['車頭圓鏡','車上的時鐘','郵車的舊路線圖'],0,'透過鏡子換個角度，就能看到旗子從水牆上方露出來。'],
  93:[[48,80,93],'無聲的指揮','紅燈亮起時，該怎麼提醒大家？',['喊三次安靜','把湯匙橫過來','反覆按白鈕'],1,'橫著的湯匙代表等一等，完全不必開口。'],
  95:[[68,94,95],'句點後面','若阿澈立刻說謝謝，大家可能漏聽哪句話？',['我沒有帶早餐','我要住在郵車裡','請等我帶一個人上車'],2,'小滿還把手放在麥克風上，她有第二句話要說。'],
  98:[[8,98],'同一頂皇冠','水花這回也像皇冠，怎麼知道時間往前走了？',['皇冠變成金色','水花落下，襪子濕了','飯糰閉上眼'],1,'上回水花一直停在半空，這次落下來才濺得到襪子。']
};
// Optional glimpses of two carriages at the same minute. No timer and no random rewards.
const stops={
  20:['07:22',['去車尾','婆婆在袖口縫了一個小口袋，剛好能放一枚銅海螺。每當餐車開始咿呀唱歌，她就伸手按住口袋，像是怕誰暈車。'],['留在前座','餐車一經過，座位上的女孩就被一整座蒸籠山吞掉了。最上頭有隻小手，向你揮了揮。']],
  40:['07:26',['看前窗','候車亭底下坐著一只皮箱。有人替它撐了一把傘，自己卻站在雨裡。'],['看郵車','信紙上的爺爺，外套一點都沒濕。那封信寄出的日子，島上是個大晴天。']],
  60:['07:23',['聽播音室','桌上一個小小的紅點閃了三下。每閃一次，空椅子就往麥克風靠近一點，像在等誰坐下。'],['聽餐車','婆婆輕敲了兩下茶杯，停了一拍。杯子沒有回答。她笑笑地說，有些人喜歡想久一點。']],
  80:['07:28',['跟著小滿','她一路練習「還有」這兩個字。她怕車子太乖，聽到她說下車，就再也不肯等她。'],['留在車窗','爺爺把皮箱從右手換到左手。他想讓右手空著，好牽小滿。換好以後，又拉平了襯衫。']]
};
const pages=data.pages, finales=[pages[99],...data.alternates], keys=[19,50,59];
const nums=Object.keys(clues).map(Number), side=Object.keys(stops).map(Number);
for(const n of [...nums,...side,99])pages[n-1].task=true;
const prev=state.rail||{}, keep=(arr,allowed)=>allowed.filter(n=>Array.isArray(arr)&&arr.includes(n));
const solved=keep(prev.solved,nums), ends=keep(prev.ends,[0,1,2]), paths=keep(prev.paths,side.flatMap(n=>[n,n+1]));
const unlocked=()=>keys.every(k=>solved.includes(k));
const rec=state.rail={solved,ends,paths,pick:prev.pick===1?1:prev.pick===2&&unlocked()?2:0};
let here=0;
function stamp(arr,k){if(!arr.includes(k)){arr.push(k);save()}}
function ride(n){return n<=8?6:7+Number(n>20)+Number(n>40)+Number(n>60)+Number(n>80)}
const trip=n=>n<10&&!state.visited?.includes(10)?'海線列車':'第 '+ride(n)+' 趟';
const mark=n=>trip(n)+'　·　'+pages[n-1].time;
const modal=$('modal'), content=$('modalBody');
$('close').onclick=()=>modal.close();
function sheet(title){
  audio.pause();
  window.speechSynthesis?.cancel();
  const h=el('h2',title);h.id='collectionTitle';
  content.replaceChildren(h);
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function show(n){if(modal.open)modal.close();go(n)}
function link(txt,func,key){
  const b=button(txt,func,'ghost z-link');
  if(key)b.dataset.visit=key;
  return b;
}
function review(n){
  sheet('回翻線索');
  const blocks=el('div',null,'z-compare');
  for(const id of clues[n][0]){
    const p=pages[id-1],block=el('section',null,'z-stub');
    block.append(el('small','第 '+id+' 頁　·　'+mark(id)),el('h3',p.title));
    for(const [who,line] of p.lines)block.append(el('p',(cast[who]?cast[who]+'　':'')+line));
    blocks.append(block);
  }
  content.append(blocks,link('回到第 '+n+' 頁作答',()=>modal.close(),'return'));
}
function journal(tab='線索'){
  sheet('我的車票簿');
  const nav=el('div',null,'z-tabs');
  for(const t of ['線索','時間軸','人物','結局']){
    const b=button(t,()=>journal(t));
    b.setAttribute('aria-pressed',String(t===tab));
    nav.append(b);
  }
  content.append(nav);
  const seen=n=>state.visited?.includes(n)||here===n;
  if(tab==='線索'){
    content.append(el('p','已找到 '+solved.length+' / 30 條線索。點車票回到當時的那一頁。'));
    for(const n of nums.filter(seen)){
      const tile=link((solved.includes(n)?'✓ ':'')+'第 '+n+' 頁　'+clues[n][1],()=>show(n),n);
      if(solved.includes(n))tile.append(el('span',clues[n][5]));
      content.append(tile);
    }
    if(!nums.some(seen))content.append(el('p','第一張車票藏在第 4 頁。','z-note'));
  }else if(tab==='時間軸'){
    content.append(el('p','同一分鐘，不同趟車。只顯示你到過的地方。'));
    for(let t=17;t<=42;t++){
      const ids=pages.map((p,i)=>p.time==='07:'+t&&seen(i+1)?i+1:0).filter(Boolean);
      if(!ids.length)continue;
      const slot=el('section',null,'z-stub');
      slot.append(el('b','07:'+t));
      for(const n of ids)slot.append(link(trip(n)+'　'+n+' 頁 · '+(n===100?'校園廣播':pages[n-1].title),()=>show(n),n));
      content.append(slot);
    }
    if(!here&&!state.visited?.length)content.append(el('p','從第 1 頁出發，讀過的時間就會留在這裡。'));
    for(const n of side)if(seen(n))content.append(link('↻ '+stops[n][0]+'　換一節車廂看看',()=>show(n),n));
  }else if(tab==='人物'){
    const names=[[1,'阿澈','趕著試音的小主持人，今天的第一位聽眾有四隻腳。'],[4,'飯糰','總比阿澈早一步找到早餐。'],[14,'小滿','摺船時把自己的名字藏在紙裡。'],[15,'紫巾婆婆','開著咿呀唱歌的餐車，依照心情分粽子。'],[37,'小滿的爺爺','隔著一片海，也能跟孫女打招呼。']];
    if(!names.some(([n])=>seen(n)))content.append(el('p','讀過角色出場的頁面，就能在這裡見到他們。'));
    for(const [n,name,desc] of names)if(seen(n)){
      const b=link(name+'　 ·　 第 '+n+' 頁',()=>show(n),n);
      b.append(el('span',desc));content.append(b);
    }
  }else{
    content.append(el('p','收錄了 '+ends.length+' / 3 段校園廣播。每一段都能為這趟旅程畫下句點。'));
    finales.forEach((p,i)=>{
      if(ends.includes(i))content.append(link('▷ '+p.title,()=>{rec.pick=i;show(100)},'final'+i));
      else content.append(el('p',i===2?'未讀 · 隱藏廣播':'未讀 · 第 '+(i+1)+' 段','z-note'));
    });
    if(seen(99))content.append(link('回到第 99 頁選擇開場',()=>show(99),99));
  }
}
$('inventory').onclick=()=>journal();
function quiz(root,n){
  const [refs,name,question,options,key,reason]=clues[n];
  const seq=Array.isArray(key), choices=el('div',null,'z-choices'), feed=el('p',null,'z-note'),tray=el('div',null,'z-tray');
  const correct=seq?key:[key];
  let picks=[];
  feed.setAttribute('role','status');
  root.append(el('div',mark(n)+'　／　'+name,'eyebrow'),el('h2',question));
  const evidence=link('回翻線索　·　第 '+refs.join('、')+' 頁',()=>review(n),'clues');
  function solvedView(){
    const line=el('p','✓ '+correct.map(v=>options[v]).join(' → '),'result solved');
    line.setAttribute('role','status');
    line.append(el('span',reason));
    tray.remove();choices.remove();feed.remove();root.append(line);
  }
  root.append(evidence);
  if(solved.includes(n)){solvedView();return}
  if(seq)root.append(tray);
  const prompt=seq?'依序點選三次，可重複點選。':'選一個最符合故事的答案。';
  function draw(){
    if(seq)tray.textContent=correct.map((_,i)=>options[picks[i]]||'____').join('　→　');
  }
  feed.textContent=prompt;draw();
  options.forEach((txt,i)=>{
    const b=button(txt,()=>{
      if(picks.length===correct.length)picks=[];
      picks.push(i);draw();
      if(picks.length<correct.length){feed.textContent='還有 '+(correct.length-picks.length)+' 個位置。';return}
      if(correct.every((x,j)=>x===picks[j])){
        stamp(solved,n);sync(n);solvedView();
      }else{
        feed.textContent='再看一眼第 '+refs.join('、')+' 頁。'+(seq?'重新點第一個就能再排一次。':'找找看，哪一句能支持你的選擇？');
      }
    });
    b.dataset.answer=i;choices.append(b);
  });
  if(seq)choices.append(button('重排',()=>{picks=[];draw();feed.textContent=prompt},'ghost'));
  root.append(choices,feed);
}
function stop(root,n){
  const [time,...rows]=stops[n];
  root.append(el('div','另一個視角　／　'+time,'eyebrow'),el('h2','如果這一分鐘，你在另一節車廂？'));
  const box=el('div',null,'z-compare');
  for(const [i,[where,story]] of rows.entries()){
    const b=link(where,()=>{stamp(paths,n+i);reveal()},i+1);
    function reveal(){
      b.textContent='✓ '+where;b.append(el('span',story));b.disabled=true;
    }
    if(paths.includes(n+i))reveal();
    box.append(b);
  }
  root.append(box);
}
function finale(root){
  root.append(el('div','學園前　／　最後一站','eyebrow'),el('h2','你要把麥克風交給誰？'),el('p','選一位開場，或直接翻頁收聽'+['小滿','爺爺','大家'][rec.pick]+'的廣播。'));
  ['讓小滿說早安','聽爺爺第一次出島','請全車一起接力'].forEach((name,i)=>{
    if(i===2&&!unlocked()){
      root.append(el('p','隱藏廣播還缺幾條線索。可以先選上面的開場，日後再回來。','z-note'));
      for(const k of keys)if(!solved.includes(k))root.append(link('回到第 '+k+' 頁 · '+clues[k][1],()=>show(k),k));
      return;
    }
    const b=link((ends.includes(i)?'✓ ':'')+name+' →',()=>{rec.pick=i;show(100)});
    b.dataset.broadcast=i;
    root.append(b);
  });
}
function mount(root,n){
  root.replaceChildren();root.hidden=!(pages[n-1]?.task||n===100);
  if(clues[n]){
    quiz(root,n);
    if(keys.includes(n)&&state.visited?.includes(99))root.append(link('回第 99 頁選擇開場 →',()=>show(99),99));
  }else if(stops[n])stop(root,n);
  else if(n===99)finale(root);
  else if(n===100)root.append(el('h2','這一趟，到站了。'),link('查看已讀的廣播',()=>journal('結局')),link('換一個開場 →',()=>show(99),99));
}
function sync(n){
  here=n;
  if(n===100)stamp(ends,rec.pick);
  $('inventory').textContent='車票簿 '+solved.length+'/30';
}
return {sync,mount,mark,finalPage:()=>finales[rec.pick],result:()=>rec.pick,completed:n=>solved.includes(n)};
};
