// One table of contents for all five readers. A book owns its navigation and save.
// The menu never changes a quest, allocates a reward, or infers a route from a page number.
window.createStoryContents = function createStoryContents(book, engine, audio) {
  'use strict';
  const $ = id => document.getElementById(id);
  const dino = book === 'dino', magic = book === 'guozi';
  const unit = dino ? '幕' : '頁';
  const trigger = $('tocButton'), list = $('toc');
  const el = (tag, cls, text) => {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (text != null) item.textContent = text;
    return item;
  };
  function icon(kind) {
    const paths = {
      lock:'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
      pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
      book:'M12 6C8 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-6-1-10 2v14',
      close:'M6 6l12 12 M18 6L6 18',
      check:'M4 12l5 5L20 6',
      arrow:'M6 9l6 6 6-6'
    };
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg'), path = document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',paths[kind]);
    svg.append(path);
    return svg;
  }
  const modal = el('dialog');
  modal.id='contentsDialog';
  modal.setAttribute('aria-labelledby','contentsHeading');
  const top = el('div','ct-top'), title = el('h2'), exit = el('button','ct-close');
  title.id = 'contentsHeading';
  title.append(icon('book'),'目錄');
  exit.type = 'button';
  exit.setAttribute('aria-label','關閉目錄');
  exit.append(icon('close'));
  const count = el('span','ct-count'), progress = el('div','ct-progress');
  const fill = el('span');
  progress.append(fill);
  top.append(title,count,exit,progress);
  const bottom = el('div','ct-bottom');
  const here = el('button','ct-here');
  here.type='button';
  here.append(icon('pin'), '目前位置');
  const legend = el('span','ct-legend');
  legend.append(icon('check'),'已讀',el('span','ct-star','★'),'任務');
  if (dino) legend.append(icon('lock'),'未探索');
  bottom.append(legend,here);
  modal.append(top,list,bottom);
  document.body.append(modal);
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls',modal.id);
  list.setAttribute('aria-label','章節與'+(dino?'場景':'頁碼'));

  // Keep Guozi openers separate from the first numbered page of each chapter.
  // A Mist chapter illustration, by contrast, already has a printed page number.
  function sections(data) {
    if (magic) return data.chapters.map(c=>({
      name:c.title, first:c.pages[0].id, pages:c.pages
    }));
    if (dino) {
      const groups=[];
      data.pages.forEach((p,i)=>{
        const name=engine.chapter(i+1);
        if(groups.at(-1)?.name!==name)groups.push({name,first:i+1,pages:[]});
        groups.at(-1).pages.push(p);
      });
      return groups;
    }
    if (book==='mist') {
      if(data.id!=='mist')return [{name:data.title,first:2,pages:data.pages.slice(1)}];
      const starts=[{page:2,title:'開始閱讀'},...data.toc.filter(t=>t.page>=4 && t.page<54)];
      return starts.map(({page,title},i)=>({
        name:title,first:page,pages:data.pages.slice(page-1,(starts[i+1]?.page || data.pages.length+1)-1)
      }));
    }
    const per=data.pagesPerChapter||10;
    return data.chapters.map((title,i)=>({
      name:'第'+'一二三四五六七八九十'[i]+'章｜'+title, first:per*i+1, pages:data.pages.slice(per*i,per*i+per)
    }));
  }

  function taskAt(page,n) {
    if(book==='mist')return !!window.mistCase?.isTask(n) || n===53;
    return !!(page.task || page.interaction);
  }
  function pageTitle(page,n) {
    if(book==='mist'){
      if(n===52)return '六個案件的線索';
      if(n===53)return '小偵探推理挑戰';
      if(n===54)return '參考解答';
      return page.title.split('｜').at(-1);
    }
    if(book==='zero' && n===100)return '校園廣播';
    if(book==='island' && n===80)return '我的結局';
    return page.title;
  }

  let source=null, active=null;
  const entries=[], groups=[];
  function item(n,label,task=false,opening=false) {
    const b=el('button','ct-page');
    b.type='button';
    if(opening)b.dataset.opening=String(n);
    else b.dataset.page=String(n);
    const number=el('span','ct-number',opening?'扉頁':n?String(n).padStart(2,'0'):'');
    if(!n) number.append(icon('book'));
    const text=el('span','ct-label');
    const badge=el('span','ct-star','★');
    badge.setAttribute('aria-hidden','true');
    const mark=el('span','ct-mark');
    b.append(number,text,badge,mark);
    const entry={n,label,task,opening,b,text,badge,mark};
    entries.push(entry);
    b.onclick=()=>{
      if(dino && !engine.canRevisit(n) && n!==engine.current())return;
      close();
      if(entry!==active)engine.go(n,opening);
    };
    return b;
  }
  function build(data) {
    source=data;
    entries.length=groups.length=0;
    list.replaceChildren();
    list.append(item(book==='mist'?1:0,'封面'));
    for (const group of sections(data)) {
      const part=el('details');
      const summary=el('summary');
      const name=el('span','ct-chapter');
      const bits=group.name.split('｜');
      if(bits.length>1)name.append(el('small',null,bits.shift()));
      name.append(el('strong',null,bits.join('｜')));
      const last=group.first+group.pages.length-1;
      const range=el('span','ct-range',group.first+'–'+last+' '+unit);
      const tally=el('span','ct-tally');
      summary.append(name,range,tally,icon('arrow'));
      const rows=el('div','ct-rows');
      if(magic)rows.append(item(group.first,'章節扉頁',false,true));
      group.pages.forEach((p,i)=>{
        const n=group.first+i;
        rows.append(item(n,pageTitle(p,n),taskAt(p,n)));
      });
      part.append(summary,rows);
      list.append(part);
      groups.push({part,tally,first:group.first,last});
    }
  }
  function record(n,opening,total) {
    if (dino) return new Set(engine.visited());
    const state=engine.record();
    const visited=new Set((Array.isArray(state.visited)?state.visited:[])
      .filter(x=>Number.isInteger(x) && x>0 && x<=total));
    if(n>0 && !opening && !visited.has(n)){
      visited.add(n);
      state.visited=[...visited].sort((a,b)=>a-b);
      engine.save();
    }
    return visited;
  }
  function sync() {
    if(modal.open)close();
    const data=engine.source();
    if(!data)return;
    if(!source || source.pages!==data.pages)build(data);
    const n=engine.current(), opening=!!engine.opening?.();
    const total=data.pages.length;
    const visited=record(n,opening,total);
    count.textContent='已讀 '+visited.size+' / '+total+' '+unit;
    fill.style.width=100*visited.size/total+'%';
    for(const group of groups) {
      let read=0;
      for(let i=group.first;i<=group.last;i++)if(visited.has(i))read++;
      group.tally.textContent=read+'/'+(group.last-group.first+1);
      group.tally.setAttribute('aria-label','已讀 '+read+' '+unit);
      group.part.classList.toggle('ct-current',n>=group.first && n<=group.last);
    }
    for(const entry of entries) {
      const {b,label,mark,badge,text,task}=entry;
      const current=entry.n===n && entry.opening===opening;
      if(current)active=entry;
      const locked=dino && !current && !engine.canRevisit(entry.n);
      const read=!entry.opening && visited.has(entry.n);
      const state=[current,locked,read].join('-');
      if(state===entry.state)continue;
      entry.state=state;
      b.disabled=locked;
      b.classList.toggle('active',current);
      b.classList.toggle('ct-read',read);
      if(current)b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
      // Never put a locked scene title in the DOM, even in tooltips or accessible names.
      text.textContent=locked?(entry.n===64?'隱藏結局':entry.n>60?'未探索的結局':'尚未探索'):label;
      badge.hidden=locked || !task;
      mark.replaceChildren();
      if(current)mark.append(icon('pin'),'現在');
      else if(locked)mark.append(icon('lock'));
      else if(read)mark.append(icon('check'));
      const number=entry.n && !entry.opening?'第 '+entry.n+' '+unit+'，':'';
      b.setAttribute('aria-label',number+text.textContent+(badge.hidden?'':'，互動任務')+
        (current?'，目前位置':locked?'，尚未解鎖':read?'，已讀':''));
    }
  }

  function locate() {
    if(!active || !modal.open)return;
    const chapter=active.b.closest('details');
    for(const {part} of groups)part.open=part===chapter;
    const row=active.b.getBoundingClientRect(), box=list.getBoundingClientRect();
    list.scrollTop+=row.top-box.top-Math.max(0,(box.height-row.height)*.4);
  }
  function close() {
    if(modal.open)modal.close();
    list.hidden=true;
    trigger.setAttribute('aria-expanded','false');
  }
  function open() {
    if(modal.open)return close();
    // Browsing pauses a track without losing its position or triggering a new choice.
    audio.pause();
    window.speechSynthesis?.cancel();
    engine.hold?.();
    list.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    modal.showModal();
    exit.focus({preventScroll:true});
    locate();
  }
  exit.onclick=close;
  trigger.onclick=open;
  here.onclick=()=>{locate();active?.b.focus({preventScroll:true});};
  modal.addEventListener('cancel',event=>{event.preventDefault();close();});
  modal.addEventListener('click',event=>{
    if(event.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)close();
  });
  return {sync,close};
};
