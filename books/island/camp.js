'use strict';
// The journal is the only source for scores and supplies. Revisiting a page never pays twice.
window.createIslandCamp = function ({data, state, save, go, el, button, $, missions}) {
  const supplies = ['木料','雨水','果乾'];
  const trails = ['築屋','照護','探索'];
  const projects = [['海風木屋','旅人小屋'],['育苗圃','樹苗花園'],['觀察臺','觀星塔']];
  
  const endings = [data.pages[79],...data.alternates];
  const labels = ['風起','陣雨','晴朗','大雨','月夜','海霧','星夜'];
  function weather(n) {
    if (n===20) return 5;
    if ([8,9,10,72,73,74].includes(n)) return 6;
    if ([30,31].includes(n)) return 3;
    if ([1,11,12,13,14,15,16,17,18,19,80].includes(n)) return 1;
    if ([7,23,24,26,29,32,33,34,39,42,46,47,53,56,61,64,68,69,75,77,78].includes(n)) return 0;
    return 2;
  }
  const natural = n => [0,1,2,1,0,1,0][weather(n)];
  let log;
  function read(raw={}) {
    const solved={};
    for (const m of missions) {
      const v=raw?.solved?.[m.page];
      if (m.kind==='choice' ? [0,1,2].includes(v) : v===true) solved[m.page]=v;
    }
    log=state.adventure={
      solved,
      endings:[0,1,2].filter(n=>Array.isArray(raw?.endings)&&raw.endings.includes(n)),
      levels:[0,1,2].map(n=>[1,2].includes(raw?.levels?.[n])?raw.levels[n]:0)
    };
  }
  read(state.adventure);
  const completed = n => log.solved[n] !== undefined;
  const total = () => Object.keys(log.solved).length;
  function score() {
    const points=log.levels.map(l=>l*2), last=[0,0,0];
    const stock=[1,1,1];
    for (const m of missions) {
      if (!completed(m.page)) continue;
      if(m.kind==='choice'){
        const pick=log.solved[m.page];
        stock[pick]+=2;
        points[pick]++;
        last[pick]=m.page;
      } else {
        stock.forEach((_,i)=>stock[i]++);
      }
      const resource=natural(m.page);
      stock[resource]++;
    }
    for (let i=0;i<3;i++) stock[i]-=[0,4,11][log.levels[i]];
    const win=[0,1,2].sort((a,b)=>points[b]-points[a]||last[b]-last[a])[0];
    return {points,stock,win};
  }
  const stockLine=()=>score().stock.map((v,i)=>supplies[i]+' '+v).join('　');
  const result=()=>score().win;
  const finalPage=()=>endings[result()];
  function sync(n) {
    $('islandBar').hidden=!n;
    $('islandDay').textContent='第 '+(data.pages[n-1]?.day||1)+' 天';
    $('weather').textContent=labels[weather(n)];
    $('bag').textContent=stockLine();
    $('inventory').textContent='背包與營地 · '+total()+'/24';
    if(n===80 && !log.endings.includes(result())) log.endings.push(result());
  }
  function startOver(){
    $('sailAgain').showModal();
  }
  $('stay').onclick=()=>$('sailAgain').close();
  $('sail').onclick=()=>{
    $('sailAgain').close();
    read({endings:log.endings});
    go(1);
  };
  function notice(host,txt,cls='result solved') {
    const p=el('p',txt,cls);
    p.setAttribute('role','status');host.append(p);return p;
  }
  function ending(host){
    const {points,win}=score();
    host.append(el('p','結局收藏　'+log.endings.length+' / 3','eyebrow'),
      el('h2',trails[win]+'篇 · '+finalPage().title),
      el('p',points.every(v=>v===0)?'這次是自由閱讀的結局。試著完成不同的選擇，找找另外兩個故事。':
      '你的探險紀錄　'+points.map((v,i)=>trails[i]+' '+v).join(' ／ ')));
    const row=el('div',null,'work-keys');
    row.append(button('看看我的營地',openBag),button('再玩一趟',startOver,'primary'));
    host.append(row,el('p','再玩一趟會保留結局收藏。想保留這次的背包和營地，可以從書架按「重新閱讀」。','quiet'));
  }
  function reward(n,v,host) {
    if(completed(n))return;
    log.solved[n]=v;
    sync(n);save();
    mount(host,n);
    const result=host.querySelector('.result');
    if(result) {result.tabIndex=-1;result.focus({preventScroll:true});}
  }
  function mount(host,n){
    host.replaceChildren();
    const m=data.pages[n-1]?.task;
    host.hidden=!m&&n!==80;
    if(n===80) return ending(host);
    if(!m)return;
    const done=completed(n),choice=m.kind==='choice';
    const head=el('div',null,'work-head');
    head.append(el('p',(choice?'島上選擇':'動手解謎')+'　·　'+(missions.findIndex(x=>x.page===n)+1)+' / 24','eyebrow'),
      el('span',done?'✓ 已完成':labels[weather(n)]+'加成　'+supplies[natural(n)]+' +1','work-award'));
    host.append(head,el('h2',m.title),el('p',m.prompt,'prompt'));
    if(n===74) host.append(el('p','這個心願會替一條路線加 1 分。一路上的選擇和營地升級都算分，分數最高的路線決定結局。同分時，看你在這幾條路線中最後選了哪一條。','quiet wish-rule'));
    if(done) {
      const v=log.solved[n];
      const gains=choice? supplies[v]+' +2 · '+trails[v]+' +1':'三種物資各 +1';
      if(choice) host.append(el('strong','你的決定　'+m.options[v][0]));
      notice(host,choice?m.options[v][1]:m.success);
      host.append(el('p',gains+' ／ '+labels[weather(n)]+'加成　'+supplies[natural(n)]+' +1','quiet'),
        button('查看物資，建造營地',openBag));
      return;
    }
    const keys=el('div',null,'work-keys');
    if(choice){
      keys.classList.add('paths');
      const order=[[1,0,2],[2,1,0],[0,2,1],[0,1,2]][n%4];
      for(const i of order){
        const b=button(m.options[i][0],()=>reward(n,i,host));
        b.dataset.pick=i;
        b.append(el('small',trails[i]+' · '+supplies[i]+' +2'));
        keys.append(b);
      }
      host.append(keys,el('small','這一題每趟只能選一次，點選後就會記下來。改天也能開新旅程，試試別的選擇。','quiet'));
      return;
    }
    const split=m.kind==='split', beam=m.kind==='beam';
    let seq=[],value=beam?[0,3,2]:[0,0,0];
    const display=el('div',null,'sequence');display.setAttribute('aria-live','polite');
    const feedback=el('p','','help');feedback.hidden=true;feedback.setAttribute('role','status');
    const places=()=>m.keys.map((k,i)=>k+' '+(beam?'↑→↓←'[value[i]]:value[i]+' 顆'));
    function paint() {
      const words=split||beam?places():[...m.answer].map((_,i)=>m.keys[seq[i]]||'？');
      display.replaceChildren(...words.map(w=>el('span',w,w==='？'?'empty':'')));
    }
    function reset() {
      feedback.hidden=true;seq=[];value=beam?[0,3,2]:[0,0,0];paint();
    }
    const hint=()=>beam?'每點一下順時針轉四分之一圈，三個箭頭都要朝右。':
      split?'第一袋放 2 顆，第二袋放 1 顆，第三袋放 2 顆。':
      '可以這樣試　'+[...m.answer].map(ch=>m.keys[Number(ch)]).join(' → ');
    function hit(i){
      if(beam)value[i]=(value[i]+1)%4;
      else if(split){
        if(value.reduce((a,b)=>a+b,0)===5)reset();
        value[i]++;
      } else {
        if(seq.length===m.answer.length)reset();
        seq.push(i);
      }
      paint();
      const code=beam||split?value.join(''):seq.join('');
      if(code===m.answer){reward(n,true,host);return;}
      if(!beam&&(split?value.reduce((a,b)=>a+b,0)===5:seq.length===m.answer.length)){
        feedback.textContent=(split?'袋子裡的數量不太對。':'差一點！再看看順序。')+'下一次按鍵會從頭開始。';
        feedback.hidden=false;
      }
    }
    m.keys.forEach((label,i)=>{
      const b=button(label,()=>hit(i));b.dataset.key=i;keys.append(b);
    });
    const tools=el('div',null,'work-options');
    tools.append(button('重新試',reset),button('看提示',()=>{feedback.textContent=hint();feedback.hidden=false;}));
    host.append(display,keys,tools,feedback);paint();
  }
  function openBag(){
    const body=$('modalBody'),dlg=$('modal');
    const title=el('h2','我的背包與營地');title.id='collectionTitle';
    body.replaceChildren(title);
    const {stock,points}=score();
    const scene=el('div',undefined,'camp-scene');
    const icons=[['⛺','🛖','🏡'],['🌱','🌿','🌳'],['🪵','🔭','🗼']];
    log.levels.forEach((v,i)=>scene.append(el('span',icons[i][v])));
    scene.setAttribute('aria-hidden','true');
    body.append(scene,el('p',stockLine(),'stock'),el('p','選擇可得 2 份物資，解謎能各得 1 份。天氣另送 1 份。每升一級，該路線加 2 分。','quiet'));
    projects.forEach((names,i)=>{
      const level=log.levels[i],cost=level?7:4;
      const b=button(null,()=>{
        if(level>=2||score().stock[i]<cost||log.levels[i]!==level)return;
        const scroll=dlg.scrollTop;
        log.levels[i]++;
        $('bag').textContent=stockLine();
        save();openBag();dlg.scrollTop=scroll;
        body.querySelector('.stock').textContent='完成'+names[level]+'！　'+stockLine();
      },'badge project'+(level?' earned':''));
      b.dataset.build=i;
      b.append(el('span',level===2?'✓ '+names[1]:(level?'升級':'建造')+names[level]),
        el('small',level===2?'滿級':supplies[i]+' '+stock[i]+' / '+cost));
      b.disabled=level===2||stock[i]<cost||state.page===80;
      body.append(b);
    });
    if(state.page===80)body.append(el('p','這趟已抵達終點，回到前頁就能繼續建造。','quiet'));
    body.append(el('h3','三條路線 · 結局 '+log.endings.length+'/3'),
      el('p','分數最高的路線決定結局。同分時看故事裡最後一個相關選擇。','quiet'));
    endings.forEach((p,i)=>body.append(el('p',trails[i]+' '+points[i]+'　'+(log.endings.includes(i)?'★ '+p.title:'尚未發現'),'trail')));
    body.append(button('再玩一趟，保留結局',()=>{dlg.close();startOver();}));
    body.append(el('h3','任務手冊　'+total()+' / 24'));
    for(const m of missions){
      const b=button((completed(m.page)?'✓ ':'○ ')+m.title,()=>{
        dlg.close();go(m.page);$('challenge').scrollIntoView({block:'center'});
      },completed(m.page)?'badge earned':'badge');
      b.append(el('small','第 '+m.page+' 頁 →')); body.append(b);
    }
    if(!dlg.open){dlg.showModal();dlg.scrollTop=0;}
  }
  $('inventory').onclick=$('bag').onclick=openBag;
  $('close').onclick=()=>$('modal').close();
  return {mount, sync, result, finalPage, completed, total};
};
