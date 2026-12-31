(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const pack = by('pack');
  if (!pack) return;
  const action = by('packAction'), info = by('packInfo'), dialog = by('packDialog');
  const guide = by('packGuide'), transfer = by('packMove'), remove = by('packDelete');
  const input = by('packCode'), note = by('packMoveStatus'), apply = by('packApply');
  const root = new URL('./', location.href).href;
  const shelf = 'wonder-library-v1:' + root;
  const db = root + '__shelf__/';
  const supported = window.isSecureContext && 'serviceWorker' in navigator &&
                    'caches' in window && !!window.crypto?.subtle;
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const onPad = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const type = {html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8',
    css:'text/css; charset=utf-8', webmanifest:'application/manifest+json',
    png:'image/png', webp:'image/webp', mp3:'audio/mpeg', pdf:'application/pdf'};
  const icon = {
    get:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    pause:'M8 5v14M16 5v14', check:'M4 12l5 5L20 6',
    sync:'M20 4v6h-6M4 20v-6h6M4 9a8.5 8.5 0 0 1 16 1M20 15a8.5 8.5 0 0 1-16-1'
  };
  let cache, current, plan, local, busy=false, checking=false, stop, complete=false;
  const mb = bytes => (bytes/1e6).toFixed(1)+' MB';
  const list = m => Object.entries(m?.files || {});
  const bookCount = m => Object.keys(m?.files || {}).filter(p=>/^[^/]+\.html$/.test(p)).length;
  const sum = entries => entries.reduce((s,[path,[bytes]])=>s+bytes,0);
  const missing = m => list(m).filter(([,v])=>!local.has(db+v[1]));
  const cacheKeys = async () => new Set((await cache.keys()).map(r=>r.url));
  const json = obj => new Response(JSON.stringify(obj), {headers:{'Content-Type':'application/json'}});
  const hex = data => Array.from(new Uint8Array(data),n=>n.toString(16).padStart(2,'0')).join('');
  function button(state,label,msg,shape='get',disabled=false) {
    pack.dataset.state=state;
    action.querySelector('span').textContent=label;
    action.querySelector('path').setAttribute('d',icon[shape]);
    action.disabled=disabled;
    info.textContent=msg;
    by('packRemove').hidden=busy || !local?.size;
  }
  function meter(done,total,count) {
    by('packMeter').hidden=false;
    by('packBar').max=total;
    by('packBar').value=done;
    by('packStats').textContent=Math.floor(done*100/total)+'% · '+mb(done)+' / '+mb(total)+' · '+count+' 個檔案';
  }
  function show(panel,title) {
    for(const p of [guide,transfer,remove]) p.hidden=p!==panel;
    by('packHeading').textContent=title;
    dialog.showModal();
    by('packClose').focus();
  }
  by('packHelp').onclick=()=>show(guide,'在 iPad 離線閱讀');
  by('packClose').onclick=by('keepPack').onclick=()=>dialog.close();
  by('packRemove').onclick=()=>show(remove,'移除離線書籍？');

  // Safari and an installed web app may have different storage. Only registered
  // book keys are admitted, and a transfer never removes a save at the source.
  const books = new Map([['story-library-v1','霧鎮怪奇事件簿'],['guozi-s1-preview-v1','國字咒術師'],
    ['guozi-s2-v1','國字咒術師Ⅱ'],['christmas-whale-2026-v1','聖誕夜，鯨魚來敲窗'],
    ['chess-v1','深海棋盤'],['dodgeball-s1-v1','熱血躲避球'],
    ['story-starcrew-01','星際維修小隊'],['story-island-100-v1','無人島生存100天'],
    ['story-dino-v1','恐龍島'],['story-zero-v1','第零號月台'],['story-explorer-v1','冒險家護照'],['story-reading-v2','全館閱讀設定']]);
  const prefix='STORY1-';
  let preview=null;
  function clearPreview() {
    preview=null; note.textContent=''; apply.textContent='查看要匯入的進度';
  }
  input.oninput=clearPreview;
  dialog.addEventListener('close',()=>{input.value='';clearPreview()});
  by('moveProgress').onclick=()=>show(transfer,'搬移閱讀進度');
  by('packCopy').onclick=async()=>{
    clearPreview();
    try {
      const records={};
      for(const k of books.keys()) {
        const raw=localStorage.getItem(k);
        if(raw) records[k]=JSON.parse(raw);
      }
      if (!Object.keys(records).length) {note.textContent='這裡還沒有閱讀紀錄。';return}
      const code=prefix+btoa(encodeURIComponent(JSON.stringify(records)));
      try {
        await navigator.clipboard.writeText(code);
        note.textContent='已複製。請到另一個書架的「搬移閱讀進度」貼上。';
      } catch {
        input.value=code;input.focus();input.select();
        note.textContent='請手動複製選取的進度碼。';
      }
    } catch {note.textContent='無法讀取進度，請確認裝置的儲存設定。'}
  };
  function unpack(code) {
    if(!code.startsWith(prefix) || code.length>500000) throw Error();
    const data=JSON.parse(decodeURIComponent(atob(code.slice(prefix.length))), (k,v)=>{
      if(['__proto__','constructor','prototype'].includes(k)) throw Error();
      return v;
    });
    if(!data || !Object.keys(data).length) throw Error();
    const rows=[];
    for(const [key,v] of Object.entries(data)) {
      if(!books.has(key) || !v || typeof v!=='object' || Array.isArray(v)) throw Error();
      if(key==='story-reading-v2' && (!['night','day'].includes(v.theme) ||
          !Number.isInteger(v.font) || v.font<16 || v.font>34 ||
          ![0.75,1,1.25,1.5].includes(v.speed) || !['sans','serif'].includes(v.face))) throw Error();
      const isMist=key==='story-library-v1';
      const limit=isMist?54:key==='story-dino-v1'?64:key==='story-zero-v1'?100:80;
      const n=(isMist?v.mist?.page:v.page)??0;
      if(!Number.isInteger(n) || n<0 || n>limit) throw Error();
      for (const field of ['quizzes','answers','medals','adventure','mist','rail']) {
        if(field in v && (!v[field] || typeof v[field]!=='object' || Array.isArray(v[field]))) throw Error();
      }
      const visited=isMist?v.mist?.visited:v.visited;
      if(visited!==undefined && (!Array.isArray(visited) || visited.length>limit ||
          visited.some(p=>!Number.isInteger(p) || p<1 || p>limit) ||
          new Set(visited).size!==visited.length))throw Error();
      if(key==='story-zero-v1' && v.rail){
        for(const [field,allowed] of Object.entries({
          solved:[4,7,10,12,16,19,23,26,30,33,37,39,43,46,50,53,57,59,63,66,69,72,75,79,83,87,90,93,95,98],
          paths:[20,21,40,41,60,61,80,81],ends:[0,1,2]
        })){
          const a=v.rail[field];
          if(a!==undefined&&(!Array.isArray(a)||a.some(x=>!allowed.includes(x))||new Set(a).size!==a.length))throw Error();
        }
        if(![0,1,2].includes(v.rail.pick??0))throw Error();
      }
      if(isMist && v.mist?.investigation!==undefined){
        const rec=v.mist.investigation;
        if(!rec||!Array.isArray(rec.clues)||rec.clues.length>18||
          rec.clues.some(x=>!Number.isInteger(x)||x<1||x>54)||
          !Number.isInteger(rec.through)||rec.through<1||rec.through>54||
          (rec.letter!=null&&![0,1,2].includes(rec.letter)))throw Error();
      }
      if(key==='story-dino-v1' && v.adventure) {
        for(const prop of ['seen','cards','trail','solved','fed']){
          const arr=v.adventure[prop];
          if(arr!==undefined && (!Array.isArray(arr) || arr.length>180 || arr.some(i=>!Number.isInteger(i)||i<0||i>64))) throw Error();
        }
      }
      if(key==='story-explorer-v1' && (typeof v.name!=='string'||v.name.length>48))throw Error();
      const old=localStorage.getItem(key);
      const description=books.get(key)+' · '+(key==='story-reading-v2'?v.font+' px ／ '+v.speed+'×':key==='story-explorer-v1'?'角色與成就':n?'第 '+n+(key==='story-dino-v1'?' 幕':' 頁'):'封面')+(old?'（取代原紀錄）':'');
      rows.push({key,old,value:JSON.stringify(v),description});
    }
    return rows;
  }
  apply.onclick=()=>{
    if(!preview) {
      try {
        preview=unpack(input.value.trim());
        note.textContent=preview.map(r=>r.description).join('\n')+'\n只會更新以上書籍及相關設定。';
        apply.textContent='確認匯入並重新開啟書架';
      } catch {note.textContent='進度碼無效，請重新複製完整內容。原有進度未變更。'}
      return;
    }
    const changed=[];
    try {
      for(const row of preview) {
        if(localStorage.getItem(row.key)!==row.old) throw Error();
        localStorage.setItem(row.key,row.value);
        changed.push(row);
      }
      dialog.close();
      location.reload();
    } catch {
      for(const r of changed) {
        if(r.old===null) localStorage.removeItem(r.key);
        else localStorage.setItem(r.key,r.old);
      }
      clearPreview();note.textContent='匯入未完成。請確認剩餘空間，並關閉其他書架分頁再試一次。';
    }
  };

  async function latest() {
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    try {
      const res=await fetch('offline-library.json',{cache:'no-store',signal:controller.signal});
      if(!res.ok) throw Error();
      const m=await res.json();
      if(m.format!==1 || !/^[a-f0-9]{64}$/.test(m.version) ||
        !['index.html','zero.html','dino.html','adventurer.js','island.html','starcrew.html','guozi_s1_full_color.html','guozi-s2.html','christmas-whale.html','dodgeball-s1.html','chess.html','offline.js'].every(p=>m.files[p]) ||
        !list(m).every(([p,[size,hash]])=>/^[a-zA-Z0-9_./-]+$/.test(p) && !p.includes('..') &&
        !p.startsWith('/') && type[p.split('.').pop()] && Number.isSafeInteger(size) && size>0 &&
        /^[a-f0-9]{64}$/.test(hash))) throw Error();
      return m;
    } finally {clearTimeout(timeout)}
  }
  async function inspect() {
    if(checking || busy) return;
    checking=true;
    try {
      cache=await caches.open(shelf);
      local=await cacheKeys();
      current=await (await cache.match(db+'current'))?.json();
      const pending=await (await cache.match(db+'pending'))?.json();
      const reg=await navigator.serviceWorker.getRegistration(root);
      complete=!!(reg?.active && reg.scope===root && current && !missing(current).length);
      plan=pending || current;
      render();
      if(navigator.onLine) {
        const remote=await latest().catch(()=>null);
        lastCheckOk=!!remote; if(remote) plan=remote;
      }
      render();
    } catch {
      button('error','重新檢查','無法存取離線空間。請使用一般瀏覽模式，並確認儲存空間足夠。','sync');
    } finally {
      checking=false;
      if(complete || plan || pack.dataset.state==='checking') render();
    }
  }
  function render() {
    by('packMeter').hidden=true;
    if(complete && current.version===plan?.version) {
      button('ready','檢查更新','已可離線閱讀 · '+bookCount(plan)+' 本書的插圖及 AI 配音已備妥。','sync',checking);
    } else if(!plan) {
      if(checking) button('checking','檢查中','正在取得書籍清單…','sync',true);
      else button('error','重新檢查','無法取得書籍清單。請連上網路再試一次。','sync');
    } else {
      const files=list(plan), total=sum(files), rest=missing(plan);
      const saved=files.length-rest.length;
      if (complete) {
        button('update','更新離線書籍','目前版本可離線閱讀。新版本還需下載 '+mb(sum(rest))+'。','get',checking);
      } else if(saved || current) {
        button('resume',current?'修復離線書籍':'繼續下載',current?'離線檔案不完整，請連網補齊。':'已保留下載進度，可隨時接著下載。','get',checking);
        meter(total-sum(rest),total,saved);
      } else {
        const hint=onPad && !standalone?'建議先加入主畫面，從圖示開啟再下載。':'建議使用 Wi-Fi 下載。';
        button('available','下載全部書籍',''+bookCount(plan)+' 本書含插圖及 AI 配音，約 '+mb(total)+'。'+hint,'get',checking);
      }
    }
  }
  async function worker() {
    const reg=await navigator.serviceWorker.register('shelf-worker.js',{scope:'./',updateViaCache:'none'});
    if(reg.scope!==root) throw Error('scope');
    let timer;
    try {
      await Promise.race([navigator.serviceWorker.ready,new Promise((_,fail)=>{
        timer=setTimeout(()=>fail(Error('timeout')),18000);
      })]);
    } finally {clearTimeout(timer)}
  }

  async function download([path,[size,hash]],signal) {
    for (let attempt=0; attempt<3; attempt++) {
      if(signal.aborted) throw Error('paused');
      const request=new AbortController(), cancel=()=>request.abort();
      signal.addEventListener('abort',cancel,{once:true});
      const timer=setTimeout(cancel,90000);
      try {
        const res=await fetch(path+'?shelf-file='+hash.slice(0,16),
          {signal:request.signal,cache:'no-store',credentials:'same-origin',redirect:'error'});
        if(res.status!==200) throw Error('http '+res.status);
        const bytes=await res.arrayBuffer();
        if(bytes.byteLength!==size || hex(await crypto.subtle.digest('SHA-256',bytes))!==hash)
          throw Error('mismatch');
        const headers={'Content-Type':type[path.split('.').pop()],'Content-Length':String(size),'Accept-Ranges':'bytes'};
        await cache.put(db+hash,new Response(bytes,{headers}));
        return;
      } catch(e) {
        if(signal.aborted || !navigator.onLine || e.name==='QuotaExceededError' || attempt===2) throw e;
      } finally {clearTimeout(timer);signal.removeEventListener('abort',cancel)}
      await new Promise(resolve=>setTimeout(resolve,600*(attempt+1)));
    }
  }
  async function install() {
    let reason;
    stop=new AbortController();
    button('busy','暫停下載','準備中，請保持書架開啟。','pause');
    try {
      cache=await caches.open(shelf);
      local=await cacheKeys();
      await worker();
      await cache.put(db+'pending',json(plan));
      const entries=list(plan), rest=missing(plan), total=sum(entries);
      let done=total-sum(rest), count=entries.length-rest.length;
      const space=await navigator.storage?.estimate?.().catch(()=>null);
      if(space && space.quota-space.usage < sum(rest)) throw new DOMException('storage','QuotaExceededError');
      meter(done,total,count);
      info.textContent='正在下載並核對圖文、互動內容與配音。請保持書架開啟。';
      async function next() {
        while (rest.length && !stop.signal.aborted) {
          const entry=rest.shift();
          try {
            await download(entry,stop.signal);
            done+=entry[1][0];meter(done,total,++count);
          } catch(e) {
            if(!stop.signal.aborted) {reason=e;stop.abort()}
          }
        }
      }
      await Promise.all(Array.from({length:4},next));
      if(stop.signal.aborted) throw reason || Error('paused');
      button('busy','正在核對','正在確認所有檔案都能離線使用…','check',true);
      local=await cacheKeys();
      if(missing(plan).length) throw Error('missing');
      const changed=!current || current.version!==plan.version;
      await cache.put(db+'current',json(plan));
      current=plan;
      complete=true;
      const keep=new Set([db+'current',...entries.map(([,v])=>db+v[1])]);
      for(const url of local) if(!keep.has(url)) await cache.delete(url).catch(()=>{});
      busy=false;
      render();
      if(changed) location.reload();
    } catch(e) {
      const paused=stop.signal.aborted && !reason;
      busy=false;
      local=await cacheKeys().catch(()=>new Set());
      render();
      if(e.name==='QuotaExceededError') info.textContent='空間不足。請先騰出空間，再繼續下載。';
      else if(paused) info.textContent='下載已暫停，已完成的檔案會保留。';
      else if(e.message==='mismatch') info.textContent='檔案版本不一致，請稍後重新檢查。已下載的內容會保留。';
      else info.textContent='下載中斷，請確認網路連線後再試。已完成的檔案會保留。';
    } finally {stop=null}
  }
  async function exclusive(fn) {
    if(checking || busy) return;
    busy=true;
    try {
      if(navigator.locks) {
        await navigator.locks.request(shelf,{ifAvailable:true},async lock=>{
          if(lock) await fn();
          else info.textContent='其他分頁正在處理下載。請等它完成後重新檢查。';
        });
      } else await fn();
    } catch {info.textContent='無法更新下載內容，請重新開啟書架再試。'}
    finally {busy=false}
  }
  by('deletePack').onclick=async()=>{
    dialog.close();
    await exclusive(async()=>{
      await caches.delete(shelf);
      complete=false;current=null;local=new Set();
    });
    await inspect();
  };
  action.onclick=async()=>{
    if(busy) {stop?.abort();return}
    if(checking) return;
    if(!plan || (complete && current.version===plan.version)) {
      await inspect();
      if(pack.dataset.state==='ready') info.textContent=navigator.onLine && lastCheckOk
        ?'已可離線閱讀 · '+bookCount(plan)+' 本書都已是最新版本。':'已可離線閱讀 · 暫時無法連線檢查更新。';
      return;
    }
    if(!navigator.onLine) {info.textContent='請先連上網路再下載。';return}
    navigator.storage?.persist?.().catch(()=>{});
    await exclusive(install);
  };
  let lastCheckOk=false;
  pack.hidden=false;
  if(supported) {
    inspect();
    addEventListener('online',inspect);
    addEventListener('pageshow',e=>{if(e.persisted) inspect()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden) inspect()});
    addEventListener('pagehide',()=>stop?.abort());
  } else button('error','無法下載','此瀏覽器無法使用離線書架，請用最新版 Safari 開啟網站。','get',true);
})();
