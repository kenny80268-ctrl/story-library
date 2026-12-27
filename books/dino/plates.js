// Full resolution art uses the same crop on the spread, enlarge sheet and map.
(()=>{
'use strict';
const map={"1":[["A",0]],"3":[["A",1]],"14":[["A",2]],"15":[["A",3]],"5":[["B",0]],"6":[["B",1]],"7":[["B",2]],"16":[["B",3]],"11":[["C",0],["C",1],["C",2]],"12":[["C",3]],"13":[["M",0]],"17":[["D",1]],"18":[["D",2]],"21":[["D",3]],"22":[["E",0]],"28":[["E",1]],"61":[["M",1]],"64":[["E",3]],"29":[["F",0],["F",1],["F",2]],"38":[["F",3]],"35":[["G",0]],"36":[["M",2]],"37":[["G",2]],"40":[["G",3]],"8":[["H",0]],"54":[["H",1]],"63":[["H",2]],"56":[["H",3]],"43":[["I",0]],"49":[["I",1]],"59":[["I",2]],"55":[["I",3]],"60":[["J",0]],"58":[["J",1],["J",2],["J",3]]}, rev={"A":"db99730a62bf","B":"6bb991b8f292","C":"d55583435762","D":"9a3c2c9e02e4","E":"0b12dcdb1c8b","F":"5cbbdc4e64ce","G":"fd3ff87a7f6d","H":"fdbcb8805393","I":"668c05e73628","J":"3f45df128e25","K":"e5c76a4a5d04","L":"c8f06eccdb3a","M":"a99c31cf954d"};
const pre={12:['L',0,3],28:['L',1,10],36:['K',0,9],37:['L',2,2],40:['L',3,2],58:['K',1,7],64:['M',3,3]};
const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function brush(el, file, i, size, token=''){
  const p='books/dino/'+file+'.webp';
  const url=new URL(p+(token?'?v='+token:''),document.baseURI).href;
  el.style.setProperty('--pic','url("'+url+'")');
  const offset=(size===1?0:100/(size-1));
  el.style.setProperty('--sheet',size*100+'% '+size*100+'%');
  el.style.setProperty('--pos',(i%size*offset)+'% '+(Math.floor(i/size)*offset)+'%');
  el.dataset.plate=file;
  el.dataset.cell=i;
}
const plate=(el,k,i)=>brush(el,'plates/'+k,i,2,rev[k]);
function layer(el,timed=false){
  const tag=document.createElement('canvas');
  tag.setAttribute('aria-hidden','true');
  tag.width=tag.height=880;
  tag.className='dino-detail'+(timed?' timed':'');
  el.append(tag);
  const c=tag.getContext('2d');
  c.setTransform(4.4,0,0,4.4,0,0);
  c.lineCap='round';c.lineJoin='round';
  return c
}
function light(el,won,steps){
  const counts=Array.from({length:3},(_,i)=>won?2:steps.filter(x=>x===i).length);
  el.dataset.sunbeams=counts.join(',');
  const can=el.querySelector('.dino-detail');
  if(!can)return;
  const c=can.getContext('2d');c.clearRect(0,0,200,200);
  lamps(c,won,counts)
}
function mount(el,n,kind,pet,won=false,steps=[],old=false){
  el.querySelectorAll('.dino-detail,.dino-opening').forEach(x=>x.remove());
  el.classList.toggle('front',!n);
  el.classList.remove('cue-active','before-clue');
  el.style.removeProperty('--step-up');
  delete el.dataset.sunbeams;
  const i=n-1, p=Number.isInteger(pet)&&pet>=0&&pet<3?pet:0;
  el.dataset.pet=String(p);
  if(!n)brush(el,'cover',0,1);
  else if(kind!=='a'||!map[n]||old)brush(el,kind+(1+Math.floor(i/16)),i%16,4);
  else{
    const [id,slot]=map[n][p]||map[n][0];
    plate(el,id,slot);
    if(n===64){details(layer(el),n,p);if(el.id==='picture')portraits()}
    if(el.id==='picture'&&pre[n]){
      const opening=document.createElement('span');
      opening.setAttribute('aria-hidden','true');opening.className='dino-opening';
      const [which,j]=pre[n];plate(opening,which,j+(n===58?p:0));
      el.append(opening)
    }
    if(n===38){layer(el);light(el,won,steps)}
    if([8,12,29,54].includes(n))details(layer(el,n===29),n,p);
  }
  return el
}
function dot(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
}
function aura(c,x,y,r,strength=1,color='#ffbf31'){
  c.save();c.globalCompositeOperation='screen';c.globalAlpha*=strength;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fffde2');g.addColorStop(.32,color);g.addColorStop(1,color+'00');
  dot(c,x,y,r,g);c.restore()
}
function plaque(c,str,x,y,rotation,font,width){
  c.save();c.translate(x,y);c.rotate(rotation);
  c.font='900 '+font+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","Noto Sans CJK SC",sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#ffe4a7';c.fillText(str,0,.48,width);
  c.lineWidth=.17;c.strokeStyle='#48210b';c.strokeText(str,0,0,width);
  c.fillStyle='#36180c';c.fillText(str,0,0,width);c.restore()
}
function ticks(c,x,y,r,lit){
  c.save();c.translate(x,y);
  for(let i=0;i<72;i++){
    const on=i<lit,top=(i%6===0);
    c.strokeStyle=on?'#fffbb5':'#532806';c.lineWidth=(top?.041:.025)*r;
    c.beginPath();c.moveTo(0,-r);c.lineTo(0,-r*(top?.92:.95));c.stroke();
    if(on&&i===0)aura(c,0,-r,r*.22,.94);
    c.rotate(tau/72)
  }
  c.restore()
}
function sketch(c,x,y,f,rot){
  if(f<=0)return;
  c.save();c.translate(x,y);c.rotate(rot);
  c.lineWidth=1.8;c.lineCap='round';c.strokeStyle='#486375';
  c.shadowColor='#edffff';c.shadowBlur=3;c.shadowOffsetY=2;
  c.beginPath();c.arc(0,0,16.6,-2,-2+tau*clamp(f/.49));c.stroke();
  if(f>.45)dot(c,-5,-4,1.6*ease((f-.45)*10),'#395567');
  if(f>.55)dot(c,5,-4,1.6*ease((f-.55)*10),'#395567');
  if(f>.60){
    c.save();c.beginPath();c.rect(-10,0,20*clamp((f-.60)/.40),14);c.clip();
    c.fillStyle='#365365';c.beginPath();c.moveTo(-10,.5);
    c.quadraticCurveTo(0,3.5,10,.5);c.bezierCurveTo(6,13.8,-5,13.8,-10,.5);c.fill();
    // The same front tooth is missing in both finger drawings.
    c.shadowBlur=c.shadowOffsetY=0;c.fillStyle='#e7f6fa';
    c.fillRect(-7,1.62,3,3.8);c.fillRect(.1,1.91,3.4,4.45);c.fillRect(4.1,1.60,2.9,3.7);
    c.restore()
  }
  c.restore()
}
function smiles(c,a,b){sketch(c,130,100,a,-.12);sketch(c,171,109,b,.11)}
function details(c,n,p){
  if(n===8)ticks(c,105.6,94.1,47.2,0);
  if(n===12)plaque(c,'昨日失物招領處',60,134.5,-.166,12.3,87);
  if(n===29)smiles(c,1,1);
  if(n===54)ticks(c,144.5,101,32,1);
  if(n===64){
    c.save();c.translate(138.8,15.9);c.rotate(-.055);
    const wash=c.createLinearGradient(-37,0,37,0);
    for(const [pos,a] of [[0,'00'],[.085,'b9'],[.92,'b9'],[1,'00']])wash.addColorStop(pos,'#ffc673'+a);
    c.fillStyle=wash;c.fillRect(-37,-5.7,74,11.4);c.restore();
    plaque(c,'每個星期天，早餐以前',138.8,15.9,-.055,7.4,71)
  }
}
function lamps(c,won,counts){
  for(const [i,x] of [33,100,167].entries()){
    // The first lamp is already burning in the original state of the puzzle.
    if(won&&i!==0){
      const bulb=i===1?100:152;
      aura(c,bulb,24,31,.95,'#ff9c18');
      c.save();c.globalCompositeOperation='screen';c.fillStyle='#ffac1eb5';
      c.beginPath();c.ellipse(bulb,24,13.4,13,0,0,tau);c.fill();c.restore();
      c.save();c.translate(bulb,24);c.lineWidth=.9;c.strokeStyle='#994606d9';
      c.beginPath();
      for(let sign of [-1,1]){
        c.moveTo(sign*6,-12);c.quadraticCurveTo(sign*9,0,sign*4,13);
        c.moveTo(-13,sign*4.4);c.quadraticCurveTo(0,sign*4.4-3,13,sign*4.4)
      }
      c.stroke();c.restore()
    }
    for(let k=0;k<counts[i];k++){
      const end=x+(k===0?-6:6), from=100+(i-1)*18+(k===0?-4:4);
      c.save();c.globalCompositeOperation='screen';
      c.beginPath();c.moveTo(from,126);c.quadraticCurveTo((from+end)*.5,143,end,168);
      c.lineWidth=3.8;c.strokeStyle='#ffc32b59';c.stroke();
      c.lineWidth=.92;c.strokeStyle='#ffe585';c.stroke();
      aura(c,end,168,14,.82);dot(c,end,168,3.1,'#fffbd5');c.restore()
    }
    if(counts[i]===2)aura(c,x,171,26,.48,'#ffad28')
  }
}

// The final spread borrows the actual 30 portraits, in collection order.
let faces;
function portraits(){
  if(!faces&&typeof Image!=='undefined'){
    faces=[1,2].map(i=>{
      const f=new Image(),p='books/dino/z'+i+'.webp';
      f.src=new URL(p,document.baseURI).href;
      return f
    })
  }
  return faces
}
function gallery(c,t){
  const images=portraits();
  const eyelid=Math.pow(Math.max(0,1-Math.abs(t-.63)/.085),2);
  c.save();
  c.globalAlpha*=ease(t*5)*ease((1-t)*5);
  for(let i=0;i<30;i++){
    const k=i%15,l=i%16,sg=i<15?-1:1;
    const x=(sg===-1?19:112)+k%5*17.1,y=136+Math.floor(k/5)*16.8+Math.abs(x-98)*.064;
    c.save();c.translate(x,y);c.rotate(sg*.055);
    dot(c,0,0,8.35,'#885222');dot(c,0,0,7.86,'#fff3c6');
    const f=images?.[Math.floor(i/16)];
    if(f?.naturalWidth){
      c.save();c.beginPath();c.arc(0,0,7.15,0,tau);c.clip();
      const w=f.naturalWidth/4,h=f.naturalHeight/4;
      c.drawImage(f,((l%4)+.022)*w,(Math.floor(l/4)+.022)*h,.956*w,.956*h,-7.2,-7.2,14.4,14.4);
      c.restore()
    }
    if(eyelid>.001){
      c.globalAlpha*=Math.sqrt(eyelid);dot(c,0,0,7.2,'#ffeca3');
      c.beginPath();c.moveTo(-4,-.7);c.quadraticCurveTo(0,3.8,4,-.7);
      c.lineWidth=1.1;c.strokeStyle='#5c391c';c.stroke()
    }
    c.restore()
  }
  c.restore()
}
function timer(c,x,y,r,count,intensity){
  c.save();c.globalAlpha*=intensity;
  dot(c,x,y,r+2.2,'#49240dcc');dot(c,x,y,r+1.5,'#d89345');
  dot(c,x,y,r+1,'#10272f');ticks(c,x,y,r,count);
  c.font='bold '+r*.89+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#ffe8a0';c.fillText(''+count,x,y+.8);c.restore()
}
function charm(c,t){
  const s=.15*Math.sin(5*t)*Math.exp(-.62*t);
  c.save();c.translate(121,134);c.rotate(s);c.translate(0,17.3);
  const edge=c.createLinearGradient(-11,-10,10,12);
  for(const [k,v] of [[0,'#804020'],[.22,'#ffde86'],[.5,'#bb6a17'],[.78,'#ffe598'],[1,'#93420a']])edge.addColorStop(k,v);
  dot(c,0,0,13.7,'#613511');dot(c,0,0,13,edge);dot(c,0,0,10.9,'#342413');
  ticks(c,0,0,12.8,0);
  c.beginPath();c.ellipse(-4.2,-3.2,2.9,5.7,.6,0,tau);c.fillStyle='#81c54e';c.fill();c.strokeStyle='#ffde83';c.lineWidth=.65;c.stroke();
  c.beginPath();c.moveTo(-7,1);c.lineTo(-2,-6);c.stroke();
  for(let i=0;i<9;i++)dot(c,4.1+4*Math.cos(i*tau/9),-3.6+4*Math.sin(i*tau/9),.55,'#ffd96c');
  dot(c,4,-3.6,3.15,'#ffbd2f');dot(c,-.2,5,4.3,'#58c9fe');dot(c,1.3,3.6,3.53,'#352413');
  aura(c,-9+17*ease(t/2),-7,4,.8);c.restore()
}
function dynamic(c,t,n,p,cues,progress,start){
  const local=i=>clamp((t-start(i))/Math.max(.09,(cues[i][2]-cues[i][1])/100));
  const between=(i,j)=>progress(i,.32)*(1-progress(j,.35));
  if(n===10&&t>=start(3)&&t<start(6)+.4){
    const count=t<start(5)?72:71;
    timer(c,99,71,23,count,between(3,6));
    if(t<start(5))aura(c,99,48,6,.55+.35*Math.sin(5*t))
  }
  if(n===11&&t>start(11)){
    const f=local(11);
    aura(c,85+10*f,160-6*Math.sin(Math.PI*f),12,Math.sin(Math.PI*f))
  }
  if(n===13){
    c.globalAlpha*=Math.sin(local(3)*Math.PI)+Math.sin(local(7)*Math.PI);
    c.strokeStyle='#ffe7a9';c.lineWidth=1.4;c.beginPath();c.moveTo(93,178);c.lineTo(98.5,181);c.lineTo(92,184.2);c.stroke()
  }
  if(n===21&&t>=start(8)){
    const f=local(8),r=1-Math.sin(f*Math.PI)**18;
    c.globalAlpha*=Math.sin(f*Math.PI);c.beginPath();c.ellipse(137,20,3,1.9*r+.25,-.28,0,tau);
    c.fillStyle='#ffe996';c.fill();dot(c,136.7,20,1.32*r,'#38271a')
  }
  if(n===29)smiles(c,ease(local(4)),ease(local(6)));
  if(n===53&&t>=start(2)&&t<start(3)+.4)timer(c,119,89,22,1,between(2,3));
  if(n===54&&t>=start(9)){
    for(const [i,[x,y,color]] of [[132,94,'#a9ff70'],[156,91,'#ffda69'],[142,116,'#88dfff']].entries())
      aura(c,x,y,12,.73*ease((local(9)-i*.3)*5),color)
  }
  if(n===58){
    if(t>=start(1)&&t<start(3)+.35)timer(c,160,54,14,t<start(3)?1:0,between(1,3));
    if(t>=start(5)){
      const lit=progress(5,.65),g=c.createLinearGradient(186,11,89,43);
      g.addColorStop(0,'#ffedaaca');g.addColorStop(1,'#ffdc7c00');
      c.globalAlpha*=lit;c.globalCompositeOperation='screen';c.fillStyle=g;
      c.beginPath();c.moveTo(186,11);c.lineTo(70,38);c.lineTo(80,60);c.fill();
      aura(c,186,11,14,.87)
    }
  }
  if(n===61&&t>=start(4)&&t<start(5)){
    const f=local(4);
    for(let i=0;i<7;i++)aura(c,96+5*i,123,4,ease(9*f-i))
  }
  if(n===63&&t>=start(1)&&t<start(3)+.45){
    c.globalAlpha*=between(1,3);charm(c,t-start(1))
  }
  if(n===64){
    if(t>=start(2)&&t<start(3))gallery(c,local(2));
    if(t>=start(10)&&t<start(11)){
      const f=local(10);
      for(let j=0;j<3;j++){
        c.save();c.globalAlpha*=ease((f-j*.2)*6)*ease((1-f)*8);c.translate(61+39*j,147+10*(1-ease((f-j*.2)*6)));
        c.fillStyle=['#5b9971','#4884a5','#c65737'][j];c.strokeStyle='#593520';c.lineWidth=1;
        c.beginPath();c.moveTo(-13,0);c.bezierCurveTo(-11,17,11,17,13,0);c.closePath();c.fill();c.stroke();
        c.beginPath();c.ellipse(0,0,13,3.8,0,0,tau);c.fillStyle='#fff1ce';c.fill();c.stroke();c.restore()
      }
    }
  }
}

function stage(canvas,n,cues){
  const el=canvas.parentElement,opening=el?.querySelector('.dino-opening');
  const pet=+(el?.dataset.pet||0);
  const start=i=>cues[i][1]/100;
  function progress(t,i,duration){return ease((t-start(i))/duration)}
  return (c,t)=>{
    if(opening&&pre[n]){
      // The final word of the long seventh sentence is the audible crack.
      const f=n===58?ease((t-17.61)/.43):progress(t,pre[n][2],n===28?.16:n===12?1.25:n===36?.38:1.32);
      const v=String(Math.round((1-f)*1000)/1000);
      if(opening.style.opacity!==v)opening.style.opacity=v;
    }
    if(n===11&&el?.style){
      const u=clamp((t-start(11))/.74);
      const lift=-1.03*Math.sin(u*Math.PI*2)*Math.sin(u*Math.PI);
      el.style.setProperty('--step-up',lift.toFixed(3)+'%')
    }
    c.save();dynamic(c,t,n,pet,cues,(i,d)=>progress(t,i,d),start);c.restore()
  }
}
window.dinoPictures={mount,stage,light,map};
})();
