// P22 Hybrid POC V2: original-illustration layers + natural environment.
// Bigger, readable acting than V1, still no cartoon/geometry overlay:
// head layer (feathered original pixels) over enlarged diffusion-repaired
// background; sea = original water strips displaced in 3 depth bands;
// moon-glints follow the painted reflection column; ripples/drops are
// thin, low-alpha water effects. Clock = MP3 audio.currentTime (reader);
// pose(t) is a pure function: pause freezes, seek is deterministic,
// still/eco modes are gated by reader (never called), live only.
(() => {
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const easeOut=x=>1-(1-clamp(x))**3;
// sentence starts (s) from CHESS_CUES[21]: title,L1..L5
const T={title:.22,l1:2.67,l2:6.76,l3:12.42,l4:17.85,l5:22.22,end:25.75};
function blinkAt(t){
  // slower, fuller blinks: eye line x3, listening x1, before nod x1
  for(const s of [T.l3+.7,T.l3+2.4,T.l3+4.0,T.l4+2.2,T.l5-.55]){
    const u=(t-s)/.48; if(u>=0&&u<=1) return Math.sin(Math.PI*u)**.8;
  } return 0;
}
function pose(t){
  // dx,dy px in 392-space; rot deg about neck pivot; sea amplitude px
  let dx=0,dy=0,rot=0,sea=1.0,ripple=0;
  if(t<T.l1){dy=13;rot=1.2;sea=.7}                                   // title: submerged, still
  else if(t<T.l2){const u=easeOut((t-T.l1)/2.6);                     // L1 rises, overshoot+settle
    dy=13*(1-u)-2.2*Math.sin(Math.PI*clamp((t-T.l1)/3.4));
    rot=1.2*(1-u)-.7*Math.sin(Math.PI*u);dx=-3*u;sea=1.6;ripple=u}
  else if(t<T.l3){const u=t-T.l2,v=smooth(u/3.2);                    // L2 swims toward dock
    dx=-3-8*v;dy=-1+Math.sin(u*1.9)*3.4;rot=Math.sin(u*1.9-.7)*1.5-.4;
    sea=2.3;ripple=1}
  else if(t<T.l4){const u=t-T.l3;                                    // L3 eyes: lifts, gazes, blinks
    dx=-11;dy=-3.5+Math.sin(u*1.15)*1.5;rot=-1.1+Math.sin(u*.9)*.35;sea=1.3;ripple=.55}
  else if(t<T.l5){const u=smooth((t-T.l4)/1.1);                      // L4 listens: clear tilt toward girl
    dx=-11-3*u;dy=-3.5-2.5*u+Math.sin((t-T.l4)*1.3)*.8;
    rot=-1.1-2.4*u+Math.sin((t-T.l4)*2.1)*.28*u;sea=.95;ripple=.4}
  else{const u=clamp((t-T.l5)/3.1);                                  // L5 two clear nods + settle
    const n=Math.sin(Math.PI*Math.min(1,u*1.18))**2*(1-u*.3);
    dx=-14+3*u;dy=-6+4*u+9.5*n;rot=-3.5+2.7*u+7.6*n;sea=1.7;ripple=1}
  return{dx,dy,rot,sea,ripple,blink:blinkAt(t)};
}
const imgs={};let ready=false;
for(const n of['bg-patch','head','lid','orig']){
  const im=new Image();im.src='books/chess/poc22/'+n+'.webp';
  im.onload=()=>{imgs[n]=im;ready=['bg-patch','head','lid','orig'].every(k=>imgs[k])};
  imgs[n]=null;
}
let seaCanvas=null;
// depth bands: [y0,y1,ampMul,speed,phase] background/mid/foreground water
const BANDS=[[186,238,.45,1.15,0],[238,318,.8,1.55,1.7],[318,392,1.25,2.05,3.4]];
function drawSea(ctx,s,t,amp){
  const orig=imgs.orig;if(!orig)return;
  if(!seaCanvas){seaCanvas=document.createElement('canvas');seaCanvas.width=392;seaCanvas.height=392;}
  const c=seaCanvas.getContext('2d');c.clearRect(0,0,392,392);
  const strip=3;
  for(const[y0,y1,mul,sp,ph]of BANDS){
    for(let y=y0;y<y1;y+=strip){
      const depth=(y-186)/206;
      const off=Math.sin(t*sp+y*.05+ph)*amp*mul*(0.35+depth);
      const bob=Math.sin(t*sp*.8+y*.035+ph)*amp*.22*mul;
      c.drawImage(orig,118,y,274,strip,118+off,y+bob,274,strip);
    }
  }
  c.globalCompositeOperation='destination-in';
  const g=c.createLinearGradient(118,186,392,392);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.22,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,1)');
  c.fillStyle=g;c.fillRect(118,186,274,206);
  c.globalCompositeOperation='source-over';
  ctx.drawImage(seaCanvas,0,0,392*s,392*s);
}
const rand=i=>{const r=Math.sin(107.39*i+17.53)*13758.545;return r-Math.floor(r)};
function drawMoonGlints(ctx,s,t,strength){
  // sparkles confined to the painted moon-reflection column (x~140-215)
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<46;i++){
    const y=196+rand(i)*188, spread=9+(y-196)*.16;
    const x=176+(rand(i+50)-.5)*2*spread+Math.sin(t*1.6+i)*2.2;
    const tw=Math.max(0,Math.sin(t*2.3+i*2.7))**3;
    if(tw<.08)continue;
    const w=(2.5+rand(i+90)*7*(0.5+(y-196)/220))*s;
    ctx.fillStyle=`rgba(255,238,190,${(.30*tw*strength).toFixed(3)})`;
    ctx.beginPath();ctx.ellipse(x*s,y*s,w,.75*s,0,0,7);ctx.fill();
  }
  ctx.restore();
}
function drawRipples(ctx,s,t,strength,cx,cy){
  if(strength<=0)return;
  ctx.save();ctx.lineWidth=1.15*s;
  for(let i=0;i<3;i++){
    const u=((t*.34)+i/3)%1;
    ctx.strokeStyle=`rgba(190,230,255,${(.13*(1-u)*strength).toFixed(3)})`;
    for(const[a0,a1]of[[.15,2.5],[3.4,5.9]]){ctx.beginPath();ctx.ellipse(cx*s,cy*s,(14+u*46)*s,(4+u*10)*s,0,a0+u*.4,a1+u*.4);ctx.stroke();}
  }
  ctx.restore();
}
function drawDrops(ctx,s,t,headDx,headDy){
  // drops fall from jaw/chin during L5 nod, splash ripples on landing
  const starts=[T.l5+.25,T.l5+.85,T.l5+1.5,T.l5+2.15];
  ctx.save();
  starts.forEach((st,i)=>{
    const u=(t-st)/.85;if(u<0||u>1.25)return;
    const x=(212+i*17+headDx*.6), y0=258+headDy*.5;
    if(u<=1){const y=y0+u*u*34;
      ctx.fillStyle='rgba(215,242,255,.85)';
      ctx.beginPath();ctx.ellipse(x*s,y*s,1.7*s,(2.4+u*1.6)*s,0,0,7);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.9)';
      ctx.beginPath();ctx.ellipse((x-.5)*s,(y-1)*s,.6*s,.9*s,0,0,7);ctx.fill();
    }else{const v=(u-1)/.25;
      ctx.strokeStyle=`rgba(190,230,255,${(.4*(1-v)).toFixed(3)})`;ctx.lineWidth=1.1*s;
      ctx.beginPath();ctx.ellipse(x*s,(y0+34)*s,(3+v*13)*s,(1+v*3.4)*s,0,0,7);ctx.stroke();}
  });
  ctx.restore();
}
function draw(ctx,w,h,t){
  if(!ready||t<=0)return false;
  const size=Math.min(w,h),ox=(w-size)/2,oy=(h-size)/2,s=size/392;
  const p=pose(t);
  ctx.save();ctx.translate(ox,oy);
  ctx.drawImage(imgs['bg-patch'],0,0,size,size);       // repaired background
  drawSea(ctx,s,t,p.sea);                              // 3 depth bands of original water
  drawMoonGlints(ctx,s,t,.75+.45*p.ripple);            // background: moon reflection
  drawRipples(ctx,s,t,p.ripple,252+p.dx*.7,282+p.dy*.25); // mid: neck waterline
  // head layer: original pixels, neck pivot (320,245)
  ctx.save();ctx.translate((320+p.dx)*s,(245+p.dy)*s);ctx.rotate(p.rot*Math.PI/180);
  ctx.translate(-320*s,-245*s);
  ctx.drawImage(imgs.head,0,0,size,size);
  if(p.blink>0){                                       // eyelid: cloned skin texture
    ctx.save();ctx.beginPath();
    ctx.rect(218*s,174*s,60*s,38*s*p.blink);ctx.clip();
    ctx.globalAlpha=Math.min(1,p.blink*1.7);
    ctx.drawImage(imgs.lid,0,0,size,size);ctx.restore();
  }
  ctx.restore();
  if(t>=T.l5-.2)drawDrops(ctx,s,t,p.dx,p.dy);          // foreground: falling drops
  drawRipples(ctx,s,t,p.ripple*.35,302,364);           // foreground water near dock
  ctx.restore();return true;
}
window.CHESS_POC22={draw,pose,blinkAt,T,version:'hybrid-v2'};
})();
