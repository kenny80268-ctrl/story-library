// 深海棋盤 Hybrid animation (full book), based on accepted P22 Hybrid V2.
// Original-illustration layers: subject crop (feathered mask) moves over a
// repaired/blurred background patch; environment = original pixels displaced
// in depth strips; accents are small natural light/water/steam effects only.
// No large cartoon geometry over the art. Clock = MP3 audio.currentTime;
// pose is a pure function of (cue, lineProgress, t): pause freezes exactly,
// seek/jump lands deterministically. Reader gates still/eco modes.
(() => {
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const easeOut=x=>1-(1-clamp(x))**3;
const rand=i=>{const r=Math.sin(107.39*i+17.53)*13758.545;return r-Math.floor(r)};
const SPECS={"1":{"page":1,"subject":[0.03,0.27,0.53,1.0],"focal":[0.38,0.4],"env":"harbor","verbs":["lookFar","breathe","wind","boatRock","talk","still"]},"2":{"page":2,"subject":[0.22,0.09,0.8,1.0],"focal":[0.47,0.24],"env":"room","verbs":["sway","walk","point","breathe","talk","still"]},"3":{"page":3,"subject":[0.0,0.09,0.99,0.9],"focal":[0.39,0.78],"env":"room","verbs":["steam","cook","drink","talk","point","hug"]},"4":{"page":4,"subject":[0.0,0.0,0.99,0.86],"focal":[0.5,0.5],"env":"room","verbs":["openBox","still","shellGlow","write","tideOut","point"]},"5":{"page":5,"subject":[0.04,0.11,0.68,0.89],"focal":[0.42,0.32],"env":"shore","verbs":["waves","tideOut","walk","still","talk","point"]},"6":{"page":6,"subject":[0.0,0.21,0.61,0.94],"focal":[0.42,0.55],"env":"room","verbs":["think","walk","still","stonePlace","talk","waves"]},"7":{"page":7,"subject":[0.07,0.08,0.92,0.78],"focal":[0.5,0.42],"env":"room","verbs":["think","stoneCapture","still","breathe","talk","point"]},"8":{"page":8,"subject":[0.77,0.09,0.9,0.39],"focal":[0.83,0.18],"env":"night","verbs":["lighthouseDark","still","storm","boatRock","talk","lookFar"]},"9":{"page":9,"subject":[0.0,0.25,0.67,1.0],"focal":[0.52,0.47],"env":"night","verbs":["talk","beam","boatRock","lighthouseDark","think","point"]},"10":{"page":10,"subject":[0.24,0.49,0.36,0.83],"focal":[0.3,0.58],"env":"storm","verbs":["storm","rain","carry","wind","think","breathe"]},"11":{"page":11,"subject":[0.01,0.34,0.3,1.0],"focal":[0.17,0.47],"env":"harbor","verbs":["waves","sunrise","boatRock","walk","talk","still"]},"12":{"page":12,"subject":[0.0,0.27,0.8,0.94],"focal":[0.52,0.78],"env":"harbor","verbs":["waves","boardFloat","swim","still","talk","point"]},"13":{"page":13,"subject":[0.0,0.03,0.66,0.83],"focal":[0.5,0.28],"env":"sea","verbs":["think","point","boardFloat","carveGlow","talk","breathe"]},"14":{"page":14,"subject":[0.07,0.21,0.93,0.79],"focal":[0.35,0.68],"env":"sea","verbs":["still","point","sway","breathe","talk","waves"]},"15":{"page":15,"subject":[0.0,0.07,0.98,0.84],"focal":[0.62,0.62],"env":"harbor","verbs":["waves","netLift","carry","talk","breathe","hug"]},"16":{"page":16,"subject":[0.18,0.17,0.98,0.95],"focal":[0.62,0.65],"env":"harbor","verbs":["carveGlow","flipBoard","point","still","talk","breathe"]},"17":{"page":17,"subject":[0.0,0.23,0.85,0.98],"focal":[0.47,0.55],"env":"room","verbs":["carry","run","point","think","talk","still"]},"18":{"page":18,"subject":[0.01,0.37,0.56,1.0],"focal":[0.28,0.52],"env":"night","verbs":["talk","point","think","lighthouseDark","breathe","waves"]},"19":{"page":19,"subject":[0.0,0.31,0.47,1.0],"focal":[0.34,0.46],"env":"night","verbs":["lookFar","hug","beam","boatRock","talk","still"]},"20":{"page":20,"subject":[0.09,0.08,0.98,1.0],"focal":[0.5,0.52],"env":"room","verbs":["talk","point","still","steam","hug","walk"]},"21":{"page":21,"subject":[0.04,0.24,0.62,0.94],"focal":[0.36,0.44],"env":"night","verbs":["still","moonGlow","still","waves","talk","beam"]},"22":{"page":22,"subject":[0.0,0.35,1.0,0.92],"focal":[0.52,0.5],"env":"night","verbs":["turtleRise","turtleRise","swim","turtleBlink","talk","turtleNod"]},"23":{"page":23,"subject":[0.0,0.08,1.0,0.99],"focal":[0.48,0.4],"env":"sea","verbs":["sway","sway","still","breathe","talk","turtleNod"]},"24":{"page":24,"subject":[0.0,0.33,1.0,0.99],"focal":[0.5,0.55],"env":"harbor","verbs":["lighthouseDark","talk","still","think","lighthouseDark","breathe"]},"25":{"page":25,"subject":[0.01,0.28,1.0,0.92],"focal":[0.52,0.76],"env":"harbor","verbs":["lighthouseDark","talk","wind","boardFloat","think","talk"]},"26":{"page":26,"subject":[0.0,0.08,1.0,0.99],"focal":[0.45,0.62],"env":"night","verbs":["think","talk","turtleNod","still","talk","turtleBlink"]},"27":{"page":27,"subject":[0.03,0.08,0.97,0.92],"focal":[0.48,0.55],"env":"sea","verbs":["shellGlow","carveGlow","stonePlace","shellGlow","celebrate","point"]},"28":{"page":28,"subject":[0.0,0.14,1.0,1.0],"focal":[0.38,0.72],"env":"night","verbs":["think","point","think","talk","point","breathe"]},"29":{"page":29,"subject":[0.3,0.1,1.0,1.0],"focal":[0.68,0.36],"env":"harbor","verbs":["wind","sway","drink","still","talk","moonGlow"]},"30":{"page":30,"subject":[0.0,0.1,1.0,1.0],"focal":[0.4,0.72],"env":"night","verbs":["stonePlace","stonePlace","turtleNod","shellGlow","talk","waves"]},"31":{"page":31,"subject":[0.0,0.13,1.0,1.0],"focal":[0.42,0.73],"env":"night","verbs":["stonePlace","stonePlace","point","stoneCapture","celebrate","turtleBlink"]},"32":{"page":32,"subject":[0.0,0.24,1.0,1.0],"focal":[0.48,0.52],"env":"night","verbs":["think","still","tideOut","talk","think","turtleNod"]},"33":{"page":33,"subject":[0.07,0.08,0.93,0.92],"focal":[0.52,0.74],"env":"sea","verbs":["think","think","point","tideIn","talk","still"]},"34":{"page":34,"subject":[0.0,0.03,1.0,0.95],"focal":[0.5,0.62],"env":"sea","verbs":["vortex","vortex","stoneCapture","waves","talk","point"]},"35":{"page":35,"subject":[0.01,0.2,1.0,0.94],"focal":[0.55,0.7],"env":"sea","verbs":["waves","stonePlace","stoneCapture","still","point","talk"]},"36":{"page":36,"subject":[0.01,0.4,1.0,0.99],"focal":[0.5,0.89],"env":"night","verbs":["tideOut","talk","think","point","talk","turtleNod"]},"37":{"page":37,"subject":[0.07,0.08,0.93,0.92],"focal":[0.45,0.68],"env":"night","verbs":["stoneCapture","stoneCapture","point","breathe","talk","think"]},"38":{"page":38,"subject":[0.01,0.36,1.0,0.92],"focal":[0.5,0.78],"env":"sky","verbs":["point","point","talk","sunrise","turtleNod","talk"]},"39":{"page":39,"subject":[0.17,0.18,0.64,0.93],"focal":[0.47,0.3],"env":"shore","verbs":["walk","walk","sunrise","talk","talk","think"]},"40":{"page":40,"subject":[0.01,0.28,0.71,0.99],"focal":[0.44,0.56],"env":"sky","verbs":["lookFar","sunrise","hug","still","talk","tideOut"]},"41":{"page":41,"subject":[0.0,0.16,0.88,0.97],"focal":[0.38,0.58],"env":"room","verbs":["cook","steam","point","talk","talk","think"]},"42":{"page":42,"subject":[0.02,0.1,0.98,0.98],"focal":[0.55,0.74],"env":"room","verbs":["talk","tideOut","tideIn","think","talk","think"]},"43":{"page":43,"subject":[0.22,0.03,0.84,0.74],"focal":[0.58,0.68],"env":"shore","verbs":["walk","walk","still","tideOut","think","still"]},"44":{"page":44,"subject":[0.05,0.47,0.96,0.97],"focal":[0.42,0.66],"env":"night","verbs":["moonGlow","moonGlow","tideIn","tideOut","think","write"]},"45":{"page":45,"subject":[0.04,0.16,0.99,0.96],"focal":[0.62,0.68],"env":"harbor","verbs":["waves","tideIn","point","boatRock","think","write"]},"46":{"page":46,"subject":[0.0,0.04,0.8,0.96],"focal":[0.38,0.68],"env":"room","verbs":["stonePlace","shellGlow","stonePlace","think","talk","celebrate"]},"47":{"page":47,"subject":[0.02,0.1,0.98,0.94],"focal":[0.48,0.68],"env":"room","verbs":["stonePlace","stonePlace","think","still","talk","breathe"]},"48":{"page":48,"subject":[0.03,0.2,0.98,0.98],"focal":[0.5,0.58],"env":"shore","verbs":["shellGlow","shellGlow","lookFar","shellGlow","talk","think"]},"49":{"page":49,"subject":[0.16,0.16,0.9,0.97],"focal":[0.66,0.58],"env":"night","verbs":["carry","carry","carry","talk","talk","walk"]},"50":{"page":50,"subject":[0.08,0.36,0.99,0.94],"focal":[0.72,0.68],"env":"night","verbs":["turtleRise","turtleBlink","moonGlow","talk","talk","swim"]},"51":{"page":51,"subject":[0.0,0.16,0.98,0.98],"focal":[0.42,0.86],"env":"night","verbs":["stonePlace","boardFloat","think","stonePlace","talk","turtleBlink"]},"52":{"page":52,"subject":[0.1,0.4,0.95,0.97],"focal":[0.42,0.88],"env":"night","verbs":["still","stonePlace","stonePlace","breathe","think","still"]},"53":{"page":53,"subject":[0.0,0.18,1.0,0.96],"focal":[0.52,0.56],"env":"shore","verbs":["tideOut","tideOut","still","stonePlace","talk","think"]},"54":{"page":54,"subject":[0.24,0.4,0.87,0.8],"focal":[0.55,0.6],"env":"sea","verbs":["vortex","vortex","stonePlace","still","talk","waves"]},"55":{"page":55,"subject":[0.1,0.36,0.99,0.97],"focal":[0.62,0.82],"env":"night","verbs":["stonePlace","stonePlace","still","moonGlow","talk","think"]},"56":{"page":56,"subject":[0.0,0.3,0.99,0.98],"focal":[0.52,0.86],"env":"night","verbs":["think","think","still","point","talk","turtleBlink"]},"57":{"page":57,"subject":[0.08,0.06,0.99,0.97],"focal":[0.3,0.42],"env":"night","verbs":["celebrate","talk","turtleBlink","celebrate","talk","still"]},"58":{"page":58,"subject":[0.08,0.33,0.99,0.98],"focal":[0.52,0.88],"env":"night","verbs":["think","talk","point","think","talk","breathe"]},"59":{"page":59,"subject":[0.08,0.2,0.93,0.93],"focal":[0.5,0.52],"env":"sea","verbs":["still","point","boardFloat","point","talk","think"]},"60":{"page":60,"subject":[0.0,0.36,0.99,0.98],"focal":[0.68,0.72],"env":"storm","verbs":["wind","waves","lookFar","talk","think","wind"]},"61":{"page":61,"subject":[0.19,0.24,0.76,0.95],"focal":[0.5,0.42],"env":"storm","verbs":["rain","storm","walk","think","talk","walk"]},"62":{"page":62,"subject":[0.24,0.27,0.62,0.91],"focal":[0.42,0.42],"env":"storm","verbs":["waves","waves","boatRock","wind","walk","lookFar"]},"63":{"page":63,"subject":[0.07,0.23,0.62,0.56],"focal":[0.33,0.4],"env":"storm","verbs":["boatRock","beam","boatRock","storm","lookFar","talk"]},"64":{"page":64,"subject":[0.0,0.2,0.88,0.88],"focal":[0.27,0.28],"env":"storm","verbs":["point","talk","sway","lighthouseDark","talk","point"]},"65":{"page":65,"subject":[0.0,0.21,1.0,0.92],"focal":[0.48,0.74],"env":"storm","verbs":["stonePlace","breathe","lookFar","stonePlace","talk","think"]},"66":{"page":66,"subject":[0.0,0.18,1.0,0.99],"focal":[0.45,0.65],"env":"storm","verbs":["think","breathe","lighthouseDark","think","talk","point"]},"67":{"page":67,"subject":[0.08,0.07,0.92,0.93],"focal":[0.42,0.66],"env":"night","verbs":["think","point","still","boardFloat","talk","turtleBlink"]},"68":{"page":68,"subject":[0.08,0.07,0.92,0.93],"focal":[0.44,0.6],"env":"night","verbs":["stonePlace","breathe","stonePlace","still","turtleBlink","talk"]},"69":{"page":69,"subject":[0.0,0.22,1.0,0.94],"focal":[0.5,0.68],"env":"storm","verbs":["turtleNod","talk","talk","lookFar","carveGlow","carveGlow"]},"70":{"page":70,"subject":[0.0,0.05,0.98,0.97],"focal":[0.86,0.13],"env":"night","verbs":["beam","carveGlow","beam","beam","celebrate","celebrate"]},"71":{"page":71,"subject":[0.03,0.43,0.97,0.86],"focal":[0.4,0.55],"env":"harbor","verbs":["boatRock","boatRock","celebrate","celebrate","talk","beam"]},"72":{"page":72,"subject":[0.08,0.29,0.74,1.0],"focal":[0.4,0.45],"env":"harbor","verbs":["hug","walk","lookFar","beam","talk","hug"]},"73":{"page":73,"subject":[0.18,0.12,0.98,0.98],"focal":[0.89,0.25],"env":"harbor","verbs":["beam","beam","boatRock","waves","lookFar","beam"]},"74":{"page":74,"subject":[0.04,0.33,1.0,0.93],"focal":[0.48,0.76],"env":"night","verbs":["sway","walk","drink","stonePlace","talk","talk"]},"75":{"page":75,"subject":[0.09,0.08,1.0,0.9],"focal":[0.35,0.28],"env":"sky","verbs":["constellation","constellation","point","constellation","constellation","talk"]},"76":{"page":76,"subject":[0.09,0.39,1.0,0.9],"focal":[0.3,0.52],"env":"night","verbs":["moonGlow","talk","wind","waves","think","talk"]},"77":{"page":77,"subject":[0.0,0.35,1.0,0.88],"focal":[0.48,0.58],"env":"night","verbs":["talk","talk","turtleNod","still","talk","turtleNod"]},"78":{"page":78,"subject":[0.0,0.35,1.0,0.88],"focal":[0.71,0.71],"env":"night","verbs":["shellGlow","carry","lookFar","talk","turtleNod","sway"]},"79":{"page":79,"subject":[0.07,0.07,0.93,0.93],"focal":[0.48,0.74],"env":"night","verbs":["carveGlow","still","carveGlow","carveGlow","write","carveGlow"]},"80":{"page":80,"subject":[0.06,0.24,1.0,0.9],"focal":[0.26,0.42],"env":"night","verbs":["celebrate","lookFar","talk","celebrate","swim","beam"]}};
const imgs={}, layers={};
function img(page){
  if(imgs[page]!==undefined)return imgs[page];
  const im=new Image();
  im.src='books/chess/art/'+String(page).padStart(3,'0')+'.webp';
  imgs[page]=null; im.onload=()=>{imgs[page]=im}; im.onerror=()=>{imgs[page]=false};
  return null;
}
// Preload neighbours so page turns animate immediately.
function preload(page){[page-1,page,page+1].forEach(p=>{if(p>=1&&p<=80&&p!==22)img(p)});}
// Build feathered subject layer + repaired background patch for a page.
function layer(page,spec,im){
  if(layers[page])return layers[page];
  const W=im.naturalWidth,H=im.naturalHeight,[x0,y0,x1,y1]=spec.subject;
  const sx=x0*W,sy=y0*H,sw=(x1-x0)*W,sh=(y1-y0)*H;
  const subj=document.createElement('canvas');subj.width=Math.max(2,Math.round(sw));subj.height=Math.max(2,Math.round(sh));
  const sc=subj.getContext('2d');sc.drawImage(im,sx,sy,sw,sh,0,0,subj.width,subj.height);
  sc.globalCompositeOperation='destination-in';
  const fx=.16,fy=.16; // feather fraction each edge
  const mask=(x,y,w,h,vertical)=>{
    const g=vertical?sc.createLinearGradient(0,y,0,y+h):sc.createLinearGradient(x,0,x+w,0);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');
    sc.fillStyle=g;sc.fillRect(x,y,w,h);};
  // intersect four edge fades
  const tmp=document.createElement('canvas');tmp.width=subj.width;tmp.height=subj.height;
  const tc=tmp.getContext('2d');tc.drawImage(subj,0,0);
  sc.clearRect(0,0,subj.width,subj.height);sc.globalCompositeOperation='source-over';
  sc.drawImage(tmp,0,0);sc.globalCompositeOperation='destination-in';
  const grad=(x,y,w,h,dir)=>{
    const g=dir==='r'?sc.createLinearGradient(x,0,x+w,0):dir==='l'?sc.createLinearGradient(x+w,0,x,0)
      :dir==='b'?sc.createLinearGradient(0,y,0,y+h):sc.createLinearGradient(0,y+h,0,y);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');
    sc.fillStyle=g;sc.fillRect(x,y,w,h);};
  grad(0,0,subj.width*fx,subj.height,'r');
  // destination-in with partial rects erases outside; use full-canvas gradients instead:
  sc.clearRect(0,0,subj.width,subj.height);sc.globalCompositeOperation='source-over';sc.drawImage(tmp,0,0);
  const full=(horizontal)=>{
    const m=document.createElement('canvas');m.width=subj.width;m.height=subj.height;
    const mc=m.getContext('2d');
    const g=horizontal?mc.createLinearGradient(0,0,m.width,0):mc.createLinearGradient(0,0,0,m.height);
    const f=horizontal?fx:fy;
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(f,'rgba(0,0,0,1)');
    g.addColorStop(1-f,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
    mc.fillStyle=g;mc.fillRect(0,0,m.width,m.height);return m;};
  sc.globalCompositeOperation='destination-in';
  sc.drawImage(full(true),0,0);sc.drawImage(full(false),0,0);
  sc.globalCompositeOperation='source-over';
  // repaired background: subject region replaced by heavily softened surroundings
  const patch=document.createElement('canvas');patch.width=Math.max(2,Math.round(sw));patch.height=Math.max(2,Math.round(sh));
  const pc=patch.getContext('2d');
  const pad=.35,px=Math.max(0,sx-sw*pad),py=Math.max(0,sy-sh*pad);
  const pw=Math.min(W-px,sw*(1+2*pad)),ph=Math.min(H-py,sh*(1+2*pad));
  // tiny downscale/upscale = diffusion repair, keeps original colours/texture
  const tiny=document.createElement('canvas');tiny.width=14;tiny.height=14;
  tiny.getContext('2d').drawImage(im,px,py,pw,ph,0,0,14,14);
  pc.imageSmoothingEnabled=true;
  pc.drawImage(tiny,0,0,patch.width,patch.height);
  pc.globalAlpha=.55;pc.drawImage(im,sx,sy,sw,sh,0,0,patch.width,patch.height);pc.globalAlpha=1;
  const L={subj,patch,sx,sy,sw,sh,W,H};
  layers[page]=L;return L;
}
// Pose per verb: dx,dy in 392-space, rot deg, amp (env), glow, extra flags.
function pose(verb,u,t,page){
  const p={dx:0,dy:0,rot:0,amp:1,glow:0,rain:0,steam:0,sparkle:0,beam:0,stone:0,vortex:0,tide:0};
  const s1=Math.sin(t*1.6+page),s2=Math.sin(t*2.3+page*2);
  switch(verb){
    case 'still':p.amp=.35;break;
    case 'breathe':p.dy=s1*1.1;p.amp=.6;break;
    case 'sway':case 'wind':p.rot=s1*1.1;p.dx=s2*1.4;p.amp=1.1;break;
    case 'walk':p.dx=-9+18*smooth(u);p.dy=-Math.abs(Math.sin(t*5.2))*2.4;p.rot=Math.sin(t*5.2)*1.2;break;
    case 'run':p.dx=-12+24*smooth(u);p.dy=-Math.abs(Math.sin(t*8))*3.6;p.rot=2+Math.sin(t*8)*1.6;p.amp=1.3;break;
    case 'carry':p.dx=-7+14*smooth(u);p.dy=-Math.abs(Math.sin(t*4.4))*1.8;p.rot=Math.sin(t*4.4)*.8;break;
    case 'boatRock':p.rot=s1*1.8;p.dy=s2*2.2;p.amp=1.5;break;
    case 'waves':p.amp=2.1;p.dy=s1*1.6;break;
    case 'swim':p.dx=-8+13*smooth(u);p.dy=s1*3;p.rot=s2*1.6;p.amp=1.9;break;
    case 'tideOut':p.tide=-smooth(u);p.amp=1.4;break;
    case 'tideIn':p.tide=smooth(u);p.amp=1.4;break;
    case 'steam':case 'cook':case 'drink':p.steam=1;p.dy=s1*.8;p.amp=.4;break;
    case 'shellGlow':case 'carveGlow':p.glow=.5+.5*s2;p.dy=s1*.7;break;
    case 'stonePlace':p.stone=u;p.dy=s1*.6;p.amp=.7;break;
    case 'stoneCapture':p.stone=u;p.glow=.35+.35*s2;p.amp=.9;break;
    case 'boardFloat':p.dy=s1*3.2;p.rot=s2*1.4;p.amp=1.8;break;
    case 'boardRise':p.dy=10*(1-easeOut(u))-1.5*Math.sin(Math.PI*u);p.rot=(1-u)*2;p.amp=1.7;break;
    case 'flipBoard':p.rot=Math.sin(Math.PI*u)*4;p.dy=-Math.sin(Math.PI*u)*5;break;
    case 'netLift':p.dy=7*(1-easeOut(u));p.rot=s1*1.2;p.amp=1.5;break;
    case 'turtleRise':p.dy=11*(1-easeOut(u))-2*Math.sin(Math.PI*u);p.amp=1.7;break;
    case 'turtleNod':p.dy=Math.sin(Math.PI*Math.min(1,u*1.15))**2*6;p.rot=Math.sin(Math.PI*u)*3;p.amp=1.2;break;
    case 'turtleBlink':p.dy=s1*1.2;p.glow=.3;p.amp=1;break;
    case 'talk':p.dy=Math.abs(Math.sin(t*3.4))*1.5;p.rot=s1*.9;break;
    case 'think':p.rot=-1.6+Math.sin(t*.9)*.7;p.dy=s1*.7;p.amp=.6;break;
    case 'point':p.dx=3*smooth(u);p.rot=1.2*smooth(u);p.glow=.4;break;
    case 'lookFar':p.dx=2.5*smooth(u);p.dy=-1.5*smooth(u);p.amp=.8;break;
    case 'hug':p.dx=3.5*smooth(u);p.dy=s1*1;p.glow=.35;break;
    case 'celebrate':p.dy=-Math.abs(Math.sin(t*4.6))*6;p.rot=Math.sin(t*4.6)*2.4;p.sparkle=1;break;
    case 'beam':p.beam=.55+.45*s1;p.glow=.7;p.amp=1.2;break;
    case 'lighthouseDark':p.amp=.8;p.glow=.12;break;
    case 'sunrise':p.glow=smooth(u);p.amp=.9;p.sparkle=.5;break;
    case 'moonGlow':p.glow=.45+.4*s1;p.sparkle=.7;p.amp=1;break;
    case 'constellation':p.sparkle=1;p.glow=.5;p.amp=.5;break;
    case 'rain':p.rain=.7;p.amp=1.3;p.dy=s1*1;break;
    case 'storm':p.rain=1;p.amp=2.4;p.rot=s1*1.3;p.dy=s2*1.8;break;
    case 'vortex':p.vortex=1;p.rot=Math.sin(t*2.6)*2.2;p.amp=2;break;
    case 'clockTick':p.glow=.3+.3*(Math.floor(t)%2);p.amp=.5;break;
    case 'write':p.dx=Math.sin(t*3.1)*2.2;p.dy=Math.abs(Math.sin(t*6.2))*.9;break;
    case 'openBox':p.dy=-4*smooth(u);p.glow=smooth(u)*.7;p.sparkle=smooth(u)*.6;break;
    default:p.dy=s1*1.2;
  }
  return p;
}
function drawEnv(ctx,im,rect,spec,t,amp,tide){
  // original-pixel strip displacement in the environment band
  const env=spec.env;
  const band=env==='room'?[.62,1]:env==='sky'?[0,.55]:[.52,1];
  const W=im.naturalWidth,H=im.naturalHeight;
  const y0=band[0]*H,y1=band[1]*H,strip=Math.max(2,H/130);
  ctx.save();
  ctx.beginPath();ctx.rect(rect.x,rect.y+band[0]*rect.h,rect.w,(band[1]-band[0])*rect.h);ctx.clip();
  for(let y=y0;y<y1;y+=strip){
    const depth=(y-y0)/(y1-y0);
    const off=Math.sin(t*(1.1+depth)+y*.045+spec.page)*amp*(0.4+depth*1.5);
    const bob=Math.sin(t*.9+y*.03)*amp*.35*depth + tide*rect.h*.035*depth;
    ctx.drawImage(im,0,y,W,strip+1,rect.x+off*(rect.w/392),rect.y+(y/H)*rect.h+bob,rect.w,(strip+1)/H*rect.h);
  }
  ctx.restore();
}
function drawAccents(ctx,rect,spec,p,t,u){
  const fx=rect.x+spec.focal[0]*rect.w,fy=rect.y+spec.focal[1]*rect.h,s=rect.w/392;
  ctx.save();
  if(p.glow>0){ // soft light at focal object
    const r=(46+16*Math.sin(t*2))*s,g=ctx.createRadialGradient(fx,fy,0,fx,fy,r);
    g.addColorStop(0,`rgba(255,226,150,${(.20*p.glow).toFixed(3)})`);g.addColorStop(1,'rgba(255,226,150,0)');
    ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;
    ctx.beginPath();ctx.arc(fx,fy,r,0,7);ctx.fill();ctx.globalCompositeOperation='source-over';
  }
  if(p.beam>0){ // lighthouse beam, translucent, from focal lamp point
    ctx.globalCompositeOperation='lighter';
    const ang=-.32+Math.sin(t*.55)*.16,len=rect.w*.85;
    const g=ctx.createLinearGradient(fx,fy,fx+Math.cos(ang)*len,fy+Math.sin(ang)*len);
    g.addColorStop(0,`rgba(255,240,190,${(.34*p.beam).toFixed(3)})`);g.addColorStop(1,'rgba(255,240,190,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(fx,fy);
    ctx.lineTo(fx+Math.cos(ang-.09)*len,fy+Math.sin(ang-.09)*len);
    ctx.lineTo(fx+Math.cos(ang+.09)*len,fy+Math.sin(ang+.09)*len);ctx.closePath();ctx.fill();
    ctx.globalCompositeOperation='source-over';
  }
  if(p.steam>0){ // rising steam wisps from focal bowl/cup
    ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.6*s;ctx.lineCap='round';
    for(let i=0;i<3;i++){
      const ph=((t*.45)+i/3)%1,x=fx+(i-1)*11*s+Math.sin(t*2+i*2)*3*s,y=fy-ph*44*s;
      ctx.globalAlpha=.55*(1-ph);ctx.beginPath();
      ctx.moveTo(x,y+16*s);ctx.quadraticCurveTo(x+6*s,y+6*s,x,y-6*s);ctx.stroke();
    }ctx.globalAlpha=1;
  }
  if(p.rain>0){ // rain streaks, depth-varied
    ctx.strokeStyle='rgba(190,220,255,.45)';ctx.lineWidth=1.1*s;ctx.lineCap='round';
    for(let i=0;i<70;i++){
      const speed=260+rand(i+spec.page*7)*180;
      const x=rect.x+((rand(i*3+spec.page)*1.15+ (t*.06))%1.15)*rect.w;
      const y=rect.y+((rand(i*5)+t*speed/rect.h)%1)*rect.h;
      const l=(9+rand(i)*13)*s;
      ctx.globalAlpha=.16+.3*rand(i+9)*p.rain;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-l*.28,y+l);ctx.stroke();
    }ctx.globalAlpha=1;
  }
  if(p.sparkle>0){ // star / glint sparkles in upper area or at focal
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<36;i++){
      const x=rect.x+rand(i+spec.page*13)*rect.w;
      const y=rect.y+rand(i*7+spec.page)*rect.h*.62;
      const tw=Math.max(0,Math.sin(t*2.4+i*2.9))**3;if(tw<.15)continue;
      ctx.fillStyle=`rgba(255,244,200,${(.5*tw*p.sparkle).toFixed(3)})`;
      ctx.beginPath();ctx.arc(x,y,(1+rand(i)*1.8)*s,0,7);ctx.fill();
    }ctx.globalCompositeOperation='source-over';
  }
  if(p.stone>0){ // a Go stone drops onto the focal board point and settles
    const u2=clamp(p.stone*1.6),drop=(1-easeOut(u2))*34*s,bounce=u2>=1?Math.abs(Math.sin((p.stone-.62)*14))*2.2*s*(1-p.stone):0;
    const r=6.2*s,x=fx,y=fy-drop-bounce;
    ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(fx,fy+3*s,r*.95,r*.34,0,0,7);ctx.fill();
    const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.15,x,y,r);
    const dark=spec.page%2===0;
    g.addColorStop(0,dark?'#6a7684':'#ffffff');g.addColorStop(1,dark?'#141a22':'#cfd6dd');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    if(u2>=1){ctx.strokeStyle=`rgba(255,220,140,${(.45*(1-p.stone)).toFixed(3)})`;ctx.lineWidth=1.4*s;
      ctx.beginPath();ctx.ellipse(fx,fy+2*s,r*(1.4+p.stone*2.4),r*(.5+p.stone*.9),0,0,7);ctx.stroke();}
  }
  if(p.vortex>0){ // slow swirling current arcs around focal, thin and translucent
    ctx.lineWidth=1.5*s;
    for(let i=0;i<4;i++){
      const rr=(16+i*13+Math.sin(t*1.8+i)*2)*s,a0=t*(.9-i*.14)+i*1.7;
      ctx.strokeStyle=`rgba(170,225,255,${(.30-i*.055).toFixed(3)})`;
      ctx.beginPath();ctx.ellipse(fx,fy,rr,rr*.42,0,a0,a0+3.6);ctx.stroke();
    }
  }
  ctx.restore();
}
// cues: CHESS_CUES[page-1] = [[len,startCs,endCs],...] title first.
function cueState(cues,t){
  if(!cues||!cues.length)return{idx:0,u:clamp(t/4)};
  // group cue rows into 6 sentences by cumulative length is reader's job;
  // here approximate sentence boundaries from gaps: use row starts directly.
  let idx=0;
  for(let i=0;i<cues.length;i++){if(t>=cues[i][1]/100)idx=i;}
  return{row:idx};
}
function draw(ctx,w,h,page,t,cues,sentenceIdx,lineProgress){
  if(t<=0||page===22)return false;
  const spec=SPECS[page];if(!spec)return false;
  preload(page);
  const im=img(page);if(!im)return false;
  const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight);
  const rect={x:(w-im.naturalWidth*scale)/2,y:(h-im.naturalHeight*scale)/2,w:im.naturalWidth*scale,h:im.naturalHeight*scale};
  const verb=spec.verbs[Math.min(5,Math.max(0,sentenceIdx||0))]||'breathe';
  const u=clamp(lineProgress==null?.5:lineProgress);
  const p=pose(verb,u,t,page);
  const L=layer(page,spec,im);
  const s=rect.w/392;
  ctx.save();
  ctx.beginPath();ctx.rect(rect.x,rect.y,rect.w,rect.h);ctx.clip();
  // background repair under subject (only where subject will move away)
  const bx=rect.x+(L.sx/L.W)*rect.w,by=rect.y+(L.sy/L.H)*rect.h;
  const bw=(L.sw/L.W)*rect.w,bh=(L.sh/L.H)*rect.h;
  if(Math.abs(p.dx)+Math.abs(p.dy)+Math.abs(p.rot)>.4){
    ctx.save();ctx.globalAlpha=.92;ctx.drawImage(L.patch,bx,by,bw,bh);ctx.restore();
  }
  drawEnv(ctx,im,rect,spec,t,p.amp,p.tide);
  // subject layer: original pixels, pivot at subject bottom-centre
  const cx=bx+bw/2,cy=by+bh;
  ctx.save();
  ctx.translate(cx+p.dx*s,cy+p.dy*s);ctx.rotate(p.rot*Math.PI/180);ctx.translate(-cx,-cy);
  ctx.drawImage(L.subj,bx,by,bw,bh);
  ctx.restore();
  drawAccents(ctx,rect,spec,p,t,u);
  ctx.restore();
  return true;
}
window.CHESS_HYBRID={draw,preload,pose,SPECS,version:'hybrid-full-1'};
})();
