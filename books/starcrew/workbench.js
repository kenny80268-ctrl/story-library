// The SVG diagrams are independent of the narrative illustrations. Each control
// changes the mechanism and gives immediate, reversible feedback.
(() => {
'use strict';
const ns = 'http://www.w3.org/2000/svg';
const envelope = '<rect x="-22" y="-14" width="44" height="28" rx="3" fill="#fff1cf" stroke="#cd9f66"/><path d="M-21-12L0 3 21-12" fill="none" stroke="#b08559" stroke-width="2"/><path d="M0-7L2-2 8-2 3 2 5 8 0 5-5 8-3 2-8-2-2-2Z" fill="#ee6349"/>';
const icon = (x,y) => '<g transform="translate('+x+','+y+')">'+envelope+'</g>';
function label(x,y,str,tint='#bfe8fa') {
  return '<text x="'+x+'" y="'+y+'" fill="'+tint+'" font-size="14" font-weight="bold" text-anchor="middle">'+str+'</text>';
}
function hub(x,y,color,rotate,teeth=false,offset=false) {
  const line = '<path d="M-15 0H15M0-15V15" stroke="#103455" stroke-width="6" stroke-linecap="round"/>';
  let rim='';
  if (teeth) {
    for(let k=0;k<12;k++) rim+='<path transform="rotate('+k*30+')" d="M-5-25L-3-34H3L5-25Z" fill="'+color+'"/>';
  }
  return '<g transform="translate('+x+' '+y+') rotate('+(offset?15:0)+')"><g class="'+rotate+'">'+rim+
    '<circle r="'+(teeth?26:27)+'" fill="'+color+'"/><circle r="20" fill="none" stroke="#fff" stroke-opacity=".43" stroke-width="2"/>'+
    line+'<circle r="6" fill="#effaff" stroke="#1a4261" stroke-width="3"/><circle cy="-20" r="3.5" fill="white"/></g></g>';
}
function mount(root,task,earned,onEarn) {
  function el(tag,cls,txt,parent=root) {
    const e=document.createElement(tag);e.className=cls;e.textContent=txt;parent.append(e);return e;
  }
  const head=el('div','work-head','');
  el('span','eyebrow','維修臺   /   '+String(window.STARCREW.pages.filter(p=>p.task).findIndex(p=>p.task.id===task.id)+1).padStart(2,'0'),head);
  const badge=el('span','work-award',earned?'★ '+task.award:'☆ 未解鎖',head);
  el('h2','',task.title);
  el('p','prompt',task.prompt);
  const rig=document.createElementNS(ns,'svg');
  rig.setAttribute('viewBox','0 0 360 147');
  rig.setAttribute('role','img');
  root.append(rig);
  const keys=el('div','work-keys','');
  const result=el('div','result','');
  result.setAttribute('role','status');
  const tools=el('div','work-options','');
  const tip=el('p','help',task.hint);
  tip.hidden=true;
  function key(name,text,action,parent=keys) {
    const b=el('button','ghost',text,parent);
    b.type='button';b.dataset.action=name;b.onclick=action;return b;
  }
  const hint=key('hint','看提示',()=>{
    tip.hidden=!tip.hidden;hint.textContent=tip.hidden?'看提示':'收起提示';
    hint.setAttribute('aria-expanded',String(!tip.hidden));
  },tools);
  hint.setAttribute('aria-expanded','false');
  function draw(svg,alt) {rig.innerHTML=svg;rig.setAttribute('aria-label',alt);}
  function select(id) {
    for(const b of keys.children) b.setAttribute('aria-pressed', String(b.dataset.action===id));
  }
  function feedback(text,success=false) {
    result.textContent=(success?'★ ':'')+text;
    result.classList.toggle('solved',success);
    if(success) {
      badge.textContent='★ '+task.award;
      if(!earned){earned=true;onEarn();}
    }
  }
  function belt() {
    const show=length=>{
      const fits=length===19,loose=length===24;
      const shape=fits?'M90 34H270A29 29 0 1 1 270 92H90A29 29 0 1 1 90 34Z':
        loose?'M90 34Q180 69 270 34A29 29 0 1 1 270 92Q180 146 90 92A29 29 0 1 1 90 34Z':
        'M90 34H194A29 29 0 1 1 194 92H90A29 29 0 1 1 90 34Z';
      const color=fits?'#79efd0':'#efb975';
      const rubber=length?'<path d="'+shape+'" fill="none" stroke="#061525" stroke-width="10"/><path d="'+shape+'" class="'+(fits?'moving-belt':'')+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-dasharray="8 6"/>':'';
      draw(hub(90,63,'#4ab0f3',length&&length!==16?'spin':'')+hub(270,63,'#ffae58',fits?'spin':'')+rubber+
        label(90,132,'藍輪')+label(270,132,'橘輪')+label(180,25,'18 – 20 cm','#ebf7ff'),
        fits?'藍輪用皮帶帶動橘輪':loose?'皮帶鬆垮，只有藍輪轉動':length?'皮帶碰不到橘輪':'選一條皮帶連接兩輪');
      select(String(length));
      if(!length)feedback('維修卡　適用周長 18～20 公分。');
      else if (length===16) feedback('太短了，另一端還勾不到橘輪。換一條長一點的。');
      else if(loose) feedback('藍輪在轉，橘輪還在睡。皮帶太鬆，轉動時會打滑。');
      else feedback('長度剛好！看兩顆輪子上的白點，橘輪也跟著轉了。',true);
    };
    for(const n of [16,19,24]) key(String(n),n+' 公分',()=>show(n));
    show(0);
  }
  function gears() {
    function show(count) {
      const good=count===3, start=good?96:156;
      const out=good?'spin':'reverse';
      const motion=good?'send-right':'send-left';
      const conveyor='<rect x="176" y="41" width="152" height="8" rx="4" fill="#7295ae"/>'+
        '<g class="'+motion+'">'+icon(250,25)+'</g>';
      draw(conveyor+hub(start,82,'#52baff','spin',true)+
        (good?hub(156,82,'#ffbe62','reverse',true,true):'')+
        hub(216,82,'#6ce0cf',out,true,!good)+
        label(start,137,'↻ 順時針')+(good?label(156,137,'↺','#ffca83'):'')+
        label(222,137,good?'↻ 順時針':'↺ 逆時針',good?'#89f1ce':'#ffa297')+
        label(311,78,'鯨魚號')+label(311,98,'目標 →','#ffcb7f'),
        good?'三個齒輪，轉向依序為順、逆、順。信往右走。':'兩個齒輪，左輪順時針，右輪逆時針。信往左走。');
      select(good?'three':'two');
    }
    key('two','試轉 2 顆',()=>{show(2);feedback('只反轉一次，最右邊的輪子逆時針轉。信往左跑了！');});
    key('three','加上銅齒輪，試轉 3 顆',()=>{show(3);feedback('反轉兩次，最右邊的輪子又是順時針。信正往鯨魚號前進！',true);});
    show(2);feedback('先看信往哪邊跑，再試著改變齒輪數量。');
  }
  function beam() {
    let step=0;
    const bot='<ellipse rx="30" ry="25" fill="#3bc6c7" stroke="#1c878f" stroke-width="3"/><path d="M0-24V-30" stroke="#84f8f1" stroke-width="3"/><circle cy="-32" r="5" fill="#ffb953"/><rect x="-22" y="-15" rx="12" width="44" height="29" fill="#092035"/><path d="M-9-6V2M8-6V2" stroke="#ffe58d" stroke-width="5" stroke-linecap="round"/>';
    function show() {
      const open=step===1||step===3;
      const read=open?'#80f6d0':'#ff9e75';
      let rollers='';
      for(let x=53;x<=310;x+=17)rollers+='<circle cy="103" cx="'+x+'" r="6" fill="#7e9bb0" stroke="#132f51" stroke-width="2"/>';
      const robot='<g data-part="bot" transform="translate('+(step===0?'180 72':'88 39')+')" style="cursor:pointer">'+bot+(step===0?icon(27,-6):'')+'</g>';
      const letter=step?'<g data-part="mail" style="cursor:pointer">'+icon([0,110,180,270][step],77)+'</g>':'';
      draw('<rect x="40" y="94" width="280" height="18" rx="8" fill="#365277"/>'+rollers+
        '<path d="M180 29V'+(open?117:69)+'" stroke="'+read+'" stroke-width="4" stroke-dasharray="5 3"/>'+
        '<rect x="168" y="7" width="24" height="23" rx="5" fill="#e6f7ff"/><circle cx="180" cy="26" r="4" fill="'+read+'"/>'+
        '<rect x="168" y="115" width="24" height="21" rx="5" fill="'+read+'"/>'+
        label(282,25,'已收 '+(step===3?24:23)+' / 24','#ffe198')+
        label(80,134,open?'收到光':'光被擋住',read)+label(283,134,'艙門 →')+robot+letter,
        ['豆豆擋住光，信貼在背上','信放回輸送帶，光已接通','信擋住光，尚未計數','信通過，光線恢復，共二十四封'][step]);
      lift.disabled=step!==0;
      move.disabled=step===3;
      move.textContent=step===2?'讓信通過 →':step===3?'已送達':'送信前進 →';
    }
    function relocate(){
      if(step!==0)return;
      step=1;show();feedback('光接通了！最後一封信在左邊，按「送信前進」讓它靠近電子眼。');
    }
    function advance(){
      if(step===0){feedback('先把豆豆移開，否則電子眼一直收不到光。');return;}
      if(step>=3)return;
      step++;show();
      if(step===2)feedback('信剛好擋住光，目前還是 23 封。再往前送一步試試。');
      else feedback('光又接通了！計數器只加一次，24 封信全到齊了。',true);
    }
    const lift=key('lift','移開豆豆，取下信',relocate);
    const move=key('advance','送信前進 →',advance);
    key('retry','再試一次',()=>{step=0;show();feedback('先找一找，現在是誰擋住了光？');},tools);
    rig.onclick=e=>{
      const part=e.target.closest('[data-part]')?.dataset.part;
      if(part==='bot')relocate();
      if(part==='mail')advance();
    };
    show();feedback('先找一找，現在是誰擋住了光？');
  }
  const original={belt,gears,beam}[task.id];
  if (original) original();
  else window.StarRepairs(task.id,{draw,key,feedback,tools,label,icon});
  el('span','quiet','隨時可以按下一頁，稍後從徽章回來挑戰。',tools);
}
window.StarWorkbench={mount};
})();
