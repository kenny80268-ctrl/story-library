// 深海棋盤 · mention-fx: image objects do not move; an effect appears
// only when narration mentions it, at that object's place. Not every sentence.
// 深海棋盤 · original-style score animation (80 pages, 880 events)
// Restored to the other nine books' original specification.
// Following the other nine books (island/dino/starcrew): the transparent stage
// is 200 x 200 in illustration coordinates. Every cue is a pure function of
// the MP3 position, including after seeking. No timers, no network.
// Scene = ambience, then cue[.fraction] motif x y duration [parameters].
// Cue index refers to CHESS_CUES (0 = title, then spoken phrases).
(() => {
'use strict';
const {sin,cos,PI,abs}=Math, turn=2*PI, gold='#ffcc54', pale='#fff6cc', blue='#80eaff',
      pink='#ff92cd', green='#b3fc94', ink='#60382e', red='#e65033', white='#ffffff';
const tint={a:gold,b:blue,p:pink,g:green,r:'#ff704f',w:white};
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const rand=i=>{const r=sin(107.39*i+17.53)*13758.545;return r-Math.floor(r)};
const fade=(u,w=.18)=>smooth(u/w)*smooth((1-u)/w);
function paint(c){
  function shape(f,s,w=.6){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
  function oval(x,y,w,h,f,s,l,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,turn);shape(f,s,l)}
  function dot(x,y,r,f){oval(x,y,r,r,f)}
  function line(path,s,w=1,f=null){
    c.beginPath();c.moveTo(path[0],path[1]);
    for(let i=2;i<path.length;i+=2)c.lineTo(path[i],path[i+1]);
    shape(f,s,w)
  }
  function halo(x,y,r,color,intensity=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,white);g.addColorStop(.17,color);g.addColorStop(1,color+'00');
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=intensity;dot(x,y,r,g);c.restore()
  }
  function twinkle(x,y,r,col=pale){
    halo(x,y,r*1.55,col,.58);
    c.beginPath();c.moveTo(x,y-r);
    c.quadraticCurveTo(x+r*.055,y-r*.08,x+r*.78,y);
    c.quadraticCurveTo(x+r*.055,y+r*.08,x,y+r);
    c.quadraticCurveTo(x-r*.055,y+r*.08,x-r*.78,y);
    c.quadraticCurveTo(x-r*.055,y-r*.08,x,y-r);
    shape(white)
  }
  function star(x,y,r,f=red,outline=ink){
    c.beginPath();
    for(let i=0;i<10;i++){const a=i*PI/5-PI/2,l=i%2?r*.5:r;c.lineTo(x+cos(a)*l,y+sin(a)*l)}
    c.closePath();shape(f,outline,r*.056)
  }
  function droplet(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);c.beginPath();c.moveTo(0,-1.55);
    c.bezierCurveTo(.18,-.6,.85,-.19,.75,.4);c.bezierCurveTo(.52,1.4,-.84,1.08,-.75,.25);
    c.quadraticCurveTo(-.68,-.25,0,-1.55);shape('#54c6f9ba','#ddffff',.14);
    dot(-.3,.05,.2,white);c.restore()
  }
  function beam(x,y,ex,ey,w,color,power){
    c.save();c.translate(x,y);c.rotate(Math.atan2(ey-y,ex-x));
    const l=Math.hypot(ex-x,ey-y),g=c.createLinearGradient(0,0,l,0);
    g.addColorStop(0,white);g.addColorStop(.17,color+'ef');g.addColorStop(1,color+'08');
    c.globalCompositeOperation='screen';c.globalAlpha*=power;
    line([0,-1,l,-w,l,w,0,1],null,0,g);
    line([0,0,l,0],color+'aa',.65);c.restore()
  }
  function fly(t,x,y,X,Y,h){return [x+(X-x)*t,y+(Y-y)*t-4*h*t*(1-t)]}
  function trail(t,at,col){
    for(let k=13;k>=0;k--){
      const u=t-k*.014;if(u<0)continue;
      const [x,y]=at(u);
      if(k===0)twinkle(x,y,5,col);else dot(x,y,1.8-k*.108,col)
    }
  }
  // ---- chess props: the object itself, drawn at the painted object's place ----
  function stoneBody(x,y,r,dark,lift=0){
    // Go stone: shadow ellipse stays on the board, body lifts toward the hand.
    oval(x,y+r*.55,r*1.02,r*.34,'rgba(20,26,34,.34)');
    const yy=y-lift,g=c.createRadialGradient(x-r*.35,yy-r*.4,r*.1,x,yy,r*1.15);
    if(dark){g.addColorStop(0,'#7d8794');g.addColorStop(.45,'#2b323c');g.addColorStop(1,'#0d1117')}
    else{g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#f3ead2');g.addColorStop(1,'#c9b992')}
    oval(x,yy,r,r*.92,g,dark?'#05070a':'#9a865e',.7);
    oval(x-r*.34,yy-r*.38,r*.2,r*.12,'rgba(255,255,255,.55)');
  }
  function shellBody(x,y,s,open,col='#ffd9c9'){
    c.save();c.translate(x,y);c.rotate(-.12);
    const g=c.createLinearGradient(0,-s,0,s*.4);
    g.addColorStop(0,'#fff6e8');g.addColorStop(.55,col);g.addColorStop(1,'#d98f6f');
    c.beginPath();c.moveTo(0,s*.38);
    c.bezierCurveTo(-s,-s*.1,-s*.72,-s*.95,0,-s);
    c.bezierCurveTo(s*.72,-s*.95,s,-s*.1,0,s*.38);shape(g,'#a8643f',.8);
    for(let i=-3;i<=3;i++){
      const a=i*.34*(0.7+0.5*open);
      line([0,s*.34,sin(a)*s*.88,s*.34-cos(a)*s*1.22],'rgba(168,100,63,.55)',.7)
    }
    oval(0,s*.36,s*.34,s*.16,'#b9794f');
    c.restore()
  }
  function crabBody(x,y,s,walk){
    c.save();c.translate(x,y);
    for(const dir of[-1,1])for(let i=0;i<3;i++){
      const ph=sin(walk*turn+i*2.1)*s*.16;
      line([dir*s*.32,s*.08+i*s*.1,dir*s*.78,s*.3+i*s*.14+ph],'#c84b2a',1.5)
    }
    const g=c.createRadialGradient(-s*.2,-s*.25,1,0,0,s*.75);
    g.addColorStop(0,'#ffb08a');g.addColorStop(.6,'#e65033');g.addColorStop(1,'#a82f18');
    oval(0,0,s*.58,s*.42,g,'#7c2412',.9);
    for(const dir of[-1,1]){
      line([dir*s*.2,-s*.34,dir*s*.3,-s*.62],'#a82f18',1.4);
      dot(dir*s*.31,-s*.66,s*.11,'#241611');dot(dir*s*.27,-s*.7,s*.04,white);
      c.save();c.translate(dir*s*.72,-s*.34);c.rotate(dir*(.5+.25*sin(walk*turn)));
      oval(0,0,s*.3,s*.2,g,'#7c2412',.8);c.restore()
    }
    c.restore()
  }
  // Ambient light/weather: continuous layer, still only a function of audio t.
  function ambient(light,t,n){
    const [air,k]=light.split(':'),level=+k||0;
    const rain=air==='rain'||air==='storm',sea=air==='sea',night=air==='night'||air==='dusk';
    if(sea||night){
      const y0=sea?level:150;
      for(let i=0;i<22;i++){
        const r=rand(n*71+i),x=(i*47.3+t*(3+r*5))%214-7,y=y0+((i*29.7)%Math.max(8,196-y0));
        const a=Math.pow(.5+.5*sin(t*2.2+i*7.3),2);
        c.save();c.globalAlpha*=.07+.22*a;
        line([x,y,x+4+r*7,y],night?'#ffe9b0':'#dff6ff',.8);c.restore()
      }
    }
    if(night)for(let i=0;i<16;i++){
      const x=rand(n*31+i*3)*200,y=rand(i*7+n)*74,a=.25+.55*Math.abs(sin(t*1.4+i*2.6));
      c.save();c.globalAlpha*=a;dot(x,y,.7+(i%3)*.35,pale);c.restore()
    }
    if(rain){
      const count=air==='storm'?64:38;
      c.save();c.lineCap='round';
      for(let i=0;i<count;i++){
        const r=rand(i*13+n),q=(t*(.55+.8*r)+i*.618)%1;
        const y=q*224-12,x=((i*37.7+cos(i)*30-0.16*y)%224+224)%224-12;
        c.strokeStyle='rgba(205,232,255,'+(.14+.34*r)+')';c.lineWidth=.5+.6*r;
        c.beginPath();c.moveTo(x,y);c.lineTo(x-2.4-3*r,y+7+13*r);c.stroke()
      }
      c.restore()
    }
    if(air==='sun'||air==='wood'||air==='dusk'){
      for(let i=0;i<14;i++){
        const f=(t*.045+i*.137)%1,x=(i*53.1+9*sin(t*.7+i))%200,y=196-196*f;
        c.save();c.globalAlpha*=sin(f*PI)*.4;
        if(i%4===0)twinkle(x,y,2.2,gold);else dot(x,y,.8+(i%3)*.3,pale);
        c.restore()
      }
    }
  }
  function cue(name,t,u,args){
    const s=smooth(u),a=args;
    switch(name){
      case 'glow':halo(0,0,(a[0]||24)*(0.75+0.35*s),typeof a[1]==='string'?a[1]:gold,.8);break;
      case 'spark':{
        const r=a[0]||28,col=typeof a[1]==='string'?a[1]:gold;
        halo(0,0,r,col,.5);
        for(let i=0;i<7;i++){const f=(u+i/7)%1,ang=i*2.4+t*.4;
          twinkle(cos(ang)*r*.72*f,sin(ang)*r*.55*f-6*f,3.4*sin(f*PI)+.1,col)}
        break}
      case 'twinkleAt':twinkle(0,0,(a[0]||12)*(0.6+0.5*sin(u*PI)),pale);break;
      case 'ping':{
        const r=a[0]||15,col=typeof a[1]==='string'?a[1]:blue;
        for(let i=0;i<3;i++){const f=clamp(u*1.25-i*.22);if(f<=0)continue;
          c.save();c.globalAlpha*=(1-f)*.9;oval(0,0,2+r*f,1.2+r*.42*f,null,col,1.1);c.restore()}
        dot(0,0,1.6,col);break}
      case 'signal':{
        const col=typeof a[1]==='string'?a[1]:gold,n=a[0]||1;
        for(let i=0;i<2;i++){const f=(u*1.6+i*.5)%1;
          c.save();c.globalAlpha*=(1-f)*.85;
          c.beginPath();c.arc(0,0,4+13*f,-.9,.9);c.strokeStyle=col;c.lineWidth=1.6;c.stroke();
          c.beginPath();c.arc(0,0,4+13*f,PI-.9,PI+.9);c.stroke();c.restore()}
        if(n>1)twinkle(0,-8,4,col);
        break}
      case 'wave':{
        const w=a[0]||44,dir=(a[1]||0)>=0?1:-1;
        for(let row=0;row<3;row++){
          c.save();c.globalAlpha*=.75-row*.18;c.strokeStyle='#dff6ff';c.lineWidth=1.7;c.lineCap='round';
          c.beginPath();
          for(let x=-w;x<=w;x+=4){
            const y=row*6+sin(x*.16+dir*t*4.2+row*1.7)*2.6*(1-abs(x)/w*.5);
            x===-w?c.moveTo(x,y):c.lineTo(x,y)
          }
          c.stroke();c.restore()
        }
        break}
      case 'foam':{
        const w=a[0]||32;
        for(let i=0;i<16;i++){const r=rand(i*7+3),x=-w+2*w*r,y=sin(i*3.1+t*3)*4;
          c.save();c.globalAlpha*=.35+.5*r;oval(x,y,2.4+r*4,1.4+r*2,null,'#eafaff',.9);c.restore()}
        break}
      case 'ripples':{
        const r=a[0]||28;
        for(let i=0;i<3;i++){const f=(u+i/3)%1;
          c.save();c.globalAlpha*=.8*(1-f);oval(0,0,3+r*f,1.4+r*.34*f,null,'#cfefff',1.2);c.restore()}
        break}
      case 'tide':{
        const dir=a[0]||1,w=a[1]||150,level=dir*(s-.5)*13;
        for(let row=0;row<3;row++){
          c.save();c.globalAlpha*=.8-row*.2;c.strokeStyle=row?'#aee6ff':'#ffffff';c.lineWidth=2-row*.4;c.lineCap='round';
          c.beginPath();
          for(let x=-w/2;x<=w/2;x+=5){
            const y=level+row*7+sin(x*.07+t*2.6+row*2)*2.4;
            x===-w/2?c.moveTo(x,y):c.lineTo(x,y)
          }
          c.stroke();c.restore()
        }
        for(let i=0;i<10;i++){const x=-w/2+rand(i*11)*w;
          c.save();c.globalAlpha*=.5;oval(x,level+3+rand(i*5)*8,3,1.6,null,'#eafaff',.8);c.restore()}
        break}
      case 'stone':{
        // args: dark(0/1), start dx, start dy. Falls in an arc, lands, ring.
        const dark=a[0]===0||a[0]==='0',dx=a[1]||0,dy=a[2]||-30;
        const drop=smooth(clamp(u/.62)),x=dx*(1-drop),y=dy*(1-drop)-sin(drop*PI)*7;
        if(u<.62)trail(drop,v=>[dx*(1-v),dy*(1-v)-sin(v*PI)*7],dark?blue:gold);
        stoneBody(x,y,4.7,dark,0);
        if(u>=.55){const f=clamp((u-.55)/.4);
          c.save();c.globalAlpha*=(1-f)*.95;oval(0,4,5+17*f,2+6*f,null,gold,1.4);c.restore();
          if(f<.5)twinkle(0,-9,4.5*(1-f*2)+.1,pale)}
        break}
      case 'boardLight':{
        // Grid lines light one by one across the painted board (perspective quad).
        const w=a[0]||62,h=a[1]||26,skew=w*.16;
        halo(0,0,w*.55,gold,.18*s);
        c.save();c.globalCompositeOperation='screen';c.lineCap='round';
        const rows=5;
        for(let i=0;i<rows;i++){
          const f=i/(rows-1),on=smooth(clamp(u*1.5-i*.13));
          if(on<=0)continue;
          const y=-h/2+h*f,x0=-w/2+skew*(1-f),x1=w/2-skew*f;
          c.globalAlpha=.18+.55*on;c.strokeStyle='#ffe9a8';c.lineWidth=1.5;
          c.beginPath();c.moveTo(x0,y);c.lineTo(x0+(x1-x0)*on,y);c.stroke()
        }
        for(let i=0;i<rows;i++){
          const f=i/(rows-1),on=smooth(clamp(u*1.5-.35-i*.1));
          if(on<=0)continue;
          const xt=-w/2+skew+f*(w-2*skew),xb=-w/2+f*w;
          c.globalAlpha=.2+.7*on;c.strokeStyle='#fff3c4';c.lineWidth=1.2;
          c.beginPath();c.moveTo(xt,-h/2);c.lineTo(xt+(xb-xt)*on,-h/2+h*on);c.stroke()
        }
        c.restore();
        twinkle(0,0,5*s+.1,pale); // tengen
        break}
      case 'turtleEye':{
        // Blink + eye-shine on the painted eye; a breath ring at the waterline.
        const blink=Math.pow(Math.abs(sin(u*PI*2.2)),8),r=a[0]||13;
        halo(0,0,r*1.7,green,.4);
        c.save();c.strokeStyle='rgba(30,42,30,.85)';c.lineWidth=1.8;c.lineCap='round';
        c.beginPath();c.arc(0,0,r*.42,PI*1.12,PI*1.88);c.stroke();
        if(blink>.35){c.beginPath();c.moveTo(-r*.4,0);c.quadraticCurveTo(0,r*.3*blink,r*.4,0);c.stroke()}
        c.restore();
        dot(r*.16,-r*.2,1.7,white);
        if(u>.55)twinkle(r*.5,-r*.55,3.6,pale);
        break}
      case 'lampGlow':{
        const r=a[0]||24,lit=a[1]===1||a[1]==='1';
        if(lit){halo(0,0,r*1.9,gold,.95);dot(0,0,3.4,'#fff3c4');twinkle(0,0,7,pale)}
        else{halo(0,0,r*.8,'#8fa8c8',.28+.1*sin(t*2));
          c.save();c.globalAlpha*=.55;oval(0,0,4.6,4.6,null,'#cfe0f2',1.1);c.restore()}
        break}
      case 'beamSweep':{
        // Lighthouse beam sweeping from the lamp; args: centre angle deg, length.
        const base=(a[0]||-80)*PI/180,len=a[1]||150;
        const ang=base+sin(s*PI*1.15)*.42,power=smooth(clamp(u/.25))*(1-smooth(clamp((u-.86)/.14))*.55);
        beam(0,0,cos(ang)*len,sin(ang)*len,17,gold,power);
        halo(0,0,26,gold,power);dot(0,0,3.6,'#fff6d8');
        for(let i=0;i<6;i++){const f=.25+i*.13;
          twinkle(cos(ang)*len*f,sin(ang)*len*f+(rand(i*9)-.5)*16,2.6,pale)}
        break}
      case 'boatLamp':{
        const dx=a[0]||0,rock=sin(t*2.4)*2.2,shift=dx*s*.4;
        halo(shift,-8,20,gold,.75);dot(shift,-8,2.6,'#ffe9a8');
        c.save();c.translate(shift,10+rock*.4);c.rotate(sin(t*2.4)*.045);
        c.strokeStyle='rgba(255,232,190,.8)';c.lineWidth=1.6;c.lineCap='round';
        c.beginPath();c.moveTo(-24,0);c.quadraticCurveTo(0,7,24,0);c.stroke();c.restore();
        for(let i=0;i<3;i++){const f=(u+i/3)%1;
          c.save();c.globalAlpha*=.65*(1-f);oval(shift,16,8+30*f,2.4+8*f,null,'#cfefff',1.1);c.restore()}
        break}
      case 'vortex':{
        const r=a[0]||46;
        c.save();c.lineCap='round';
        for(let k=0;k<3;k++){
          c.strokeStyle='rgba(165,225,255,'+(.85-k*.2)+')';c.lineWidth=2.1-k*.4;
          c.beginPath();
          for(let q=0;q<=1.001;q+=.045){
            const ang=q*turn*1.7+t*3.4+k*2.1,rr=3+q*r*s;
            const x=cos(ang)*rr,y=sin(ang)*rr*.42;
            q===0?c.moveTo(x,y):c.lineTo(x,y)
          }
          c.stroke()
        }
        c.restore();
        for(let i=0;i<5;i++){const ang=t*3.4+i*1.26,rr=Math.max(7,r*(.92-.55*s)-i*3);
          stoneBody(cos(ang)*rr,sin(ang)*rr*.42,3.6,i%2===0,0)}
        halo(0,0,r*.6,blue,.35);
        break}
      case 'shellOpen':{
        const size=a[0]||20,open=.5+.5*sin(u*PI*2);
        halo(0,-4,size*1.5,pink,.4);
        shellBody(0,2,size*.72,open);
        if(u>.5)twinkle(size*.4,-size*.8,3.6,pale);
        break}
      case 'crab':{
        const size=a[0]||20,dir=(a[1]||0)>=0?1:-1;
        crabBody(dir*(u-.5)*34,sin(u*turn*3)*1.6,size*.62,u*3);
        for(let i=0;i<4;i++){const f=clamp(u*1.4-i*.18);
          if(f>0){c.save();c.globalAlpha*=.4*(1-f);
            oval(dir*(f-.5)*34-dir*8,9,3+f*5,1.4+f*2,null,'#ffe2c4',.8);c.restore()}}
        break}
      case 'net':{
        const w=a[0]||44,lift=smooth(clamp(u/.7));
        c.save();c.rotate(-.5+lift*.34);c.translate(0,-lift*12);
        c.strokeStyle='#8a5a33';c.lineWidth=3;c.lineCap='round';
        c.beginPath();c.moveTo(-w*.9,16);c.lineTo(0,0);c.stroke();
        oval(w*.28,-4,w*.42,w*.3,null,'#d9e8e2',2.2,-.5);
        c.strokeStyle='rgba(217,232,226,.55)';c.lineWidth=.8;
        for(let i=-2;i<=2;i++){c.beginPath();
          c.moveTo(w*.28+i*w*.15,-4-w*.26);c.lineTo(w*.28+i*w*.1,-4+w*.24);c.stroke();
          c.beginPath();c.moveTo(w*.28-w*.38,-4+i*w*.11);c.lineTo(w*.28+w*.38,-4+i*w*.08);c.stroke()}
        c.restore();
        for(let i=0;i<7;i++){const f=clamp(u*1.5-i*.1);
          if(f>0)droplet(-14+i*6,8+f*16,2.2*(1-f)+.4)}
        break}
      case 'carve':{
        const w=a[0]||54;
        halo(0,0,w*.8,gold,.4*s);
        c.save();c.strokeStyle='#ffe9a8';c.lineCap='round';c.shadowColor='rgba(255,210,110,.9)';c.shadowBlur=5;
        const strokes=7;
        for(let i=0;i<strokes;i++){
          const on=smooth(clamp(u*1.45-i*.14));if(on<=0)continue;
          const x=-w/2+i*(w/(strokes-1)),h=7+((i*37)%5);
          c.globalAlpha=.35+.65*on;c.lineWidth=2;
          c.beginPath();c.moveTo(x,-h);c.lineTo(x+3*on,h*on);c.stroke();
          c.beginPath();c.moveTo(x-4,-h*.3);c.lineTo(x-4+8*on,-h*.3);c.stroke()
        }
        c.restore();
        break}
      case 'constellation':{
        const r=a[0]||58;
        const pts=[[-.85,.32],[-.5,-.18],[-.12,-.3],[.24,-.12],[.52,.18],[.3,.52],[-.05,.62],[-.48,.5]];
        c.save();c.strokeStyle='rgba(255,244,190,.85)';c.lineWidth=1.3;c.lineCap='round';
        const upto=Math.max(1,Math.round(pts.length*s));
        c.beginPath();
        pts.slice(0,upto).forEach(([fx,fy],i)=>i===0?c.moveTo(fx*r,fy*r):c.lineTo(fx*r,fy*r));
        c.stroke();c.restore();
        pts.forEach(([fx,fy],i)=>twinkle(fx*r,fy*r,3.6+1.4*sin(t*3+i),pale));
        // five-times extension toward Polaris
        if(s>.65){const f=smooth(clamp((s-.65)/.35));
          line([pts[1][0]*r,pts[1][1]*r,pts[1][0]*r+(pts[2][0]-pts[1][0])*r*2.4*f,
                pts[1][1]*r+(pts[2][1]-pts[1][1])*r*2.4*f],'rgba(160,220,255,.7)',1.1);
          twinkle(pts[1][0]*r+(pts[2][0]-pts[1][0])*r*2.4,pts[1][1]*r+(pts[2][1]-pts[1][1])*r*2.4,5*f+.1,blue)}
        break}
      case 'moonPull':{
        const r=a[0]||26;
        halo(0,0,r*1.8,'#fff2bd',.8);
        oval(0,0,r*.42,r*.42,'#fdf3c4','#e8d391',.8);
        oval(-r*.14,-r*.1,r*.09,r*.07,'rgba(220,200,150,.7)');
        for(let i=0;i<3;i++){const f=(u+i/3)%1;
          c.save();c.globalAlpha*=.5*(1-f);
          c.beginPath();c.arc(0,r*.7,6+20*f,.25,PI-.25);
          c.strokeStyle='#cfefff';c.lineWidth=1.3;c.stroke();c.restore()}
        break}
      case 'steam':{
        const w=a[0]||26;
        for(let i=0;i<4;i++){
          const f=(u+i/4)%1,x=(i-1.5)*w*.3+sin(f*turn+i)*4,y=-f*w*1.15;
          c.save();c.globalAlpha*=.55*sin(f*PI);c.strokeStyle='#ffffff';c.lineWidth=2.4;c.lineCap='round';
          c.beginPath();c.moveTo(x,y+8);c.quadraticCurveTo(x+5,y+2,x,y-6);c.stroke();c.restore()
        }
        halo(0,2,w*.8,gold,.3);
        break}
      case 'gust':{
        const w=a[0]||52,dir=(a[1]||0)>=0?1:-1;
        c.save();c.strokeStyle='rgba(220,245,255,.85)';c.lineWidth=2;c.lineCap='round';
        for(let i=0;i<3;i++){
          const y=-12+i*12+sin(t*3+i*1.6)*3,x0=dir*(-w/2+((u*1.3+i*.33)%1)*w);
          c.globalAlpha=.85-i*.2;
          c.beginPath();c.moveTo(x0,y);
          c.quadraticCurveTo(x0+dir*w*.3,y-7,x0+dir*w*.55,y);c.stroke()
        }
        c.restore();
        for(let i=0;i<5;i++){const f=(u+i/5)%1;
          dot(dir*(-w/2+f*w),-16+rand(i*7)*30,1.3,pale)}
        break}
      case 'rain':{
        const w=a[0]||70;
        c.save();c.lineCap='round';
        for(let i=0;i<26;i++){
          const r=rand(i*13+5),q=(u*2.2+i*.618)%1;
          const x=-w/2+((i*29.7)%w),y=-34+q*78;
          c.strokeStyle='rgba(205,232,255,'+(.25+.45*r)+')';c.lineWidth=.7+.7*r;
          c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+9+10*r);c.stroke()
        }
        c.restore();
        break}
      case 'heart':{
        const r=(a[0]||11)*(0.8+0.3*sin(u*PI));
        halo(0,0,r*2.2,pink,.55);
        c.save();c.translate(0,-sin(u*PI)*7);c.scale(r/10,r/10);
        c.beginPath();c.moveTo(0,6);
        c.bezierCurveTo(-11,-3,-6,-11,0,-5);c.bezierCurveTo(6,-11,11,-3,0,6);
        shape('#ff7fa8','#c94f78',.9);c.restore();
        break}
      case 'page':{
        const w=a[0]||34,flip=smooth(clamp((u-.15)/.6));
        c.save();
        oval(0,w*.34,w*.62,w*.16,'rgba(60,40,25,.25)');
        const g=c.createLinearGradient(-w/2,0,w/2,0);
        g.addColorStop(0,'#f7ecd2');g.addColorStop(.5,'#fffaf0');g.addColorStop(1,'#eeddba');
        c.beginPath();c.moveTo(-w/2,-w*.36);c.quadraticCurveTo(0,-w*.48,w/2,-w*.36);
        c.lineTo(w/2,w*.32);c.quadraticCurveTo(0,w*.2,-w/2,w*.32);c.closePath();
        shape(g,'#b49b6d',1);
        line([0,-w*.44,0,w*.26],'#cbb384',1);
        // turning leaf
        const fx=cos(flip*PI)*w/2;
        c.beginPath();c.moveTo(0,-w*.44);c.quadraticCurveTo(fx*.7,-w*.55,fx,-w*.36);
        c.lineTo(fx,w*.32);c.quadraticCurveTo(fx*.7,w*.18,0,w*.26);c.closePath();
        shape('rgba(255,250,238,.92)','#b49b6d',.8);
        for(let i=0;i<3;i++)line([-w*.38,-w*.18+i*w*.16,-w*.1,-w*.2+i*w*.16],'rgba(120,150,190,.65)',1.1);
        c.restore();
        break}
      case 'travel':case 'path':{
        const dx=a[0]||40,dy=a[1]||0,h=a[2]||14,col=typeof a[3]==='string'?a[3]:gold;
        if(name==='path'){
          c.save();c.setLineDash([3,4]);c.strokeStyle=col;c.globalAlpha*=.75;c.lineWidth=1.4;
          c.beginPath();c.moveTo(0,0);
          c.quadraticCurveTo(dx/2,dy/2-h,dx*s,dy*s-h*2*s*(1-s));c.stroke();c.restore();
          c.setLineDash([]);
        }
        trail(s,v=>fly(v,0,0,dx,dy,h),col);
        break}
      default:halo(0,0,22,gold,.6);
    }
  }
  return {cue,ambient}
}
const scenes={
1:'none;8.95 gust 140 136 3.40 58 1;21.82 wave 140 136 3.40 46 1;28.15 lampGlow 178 48 3.40 24 0',
2:'none;8.64 spark 100 80 3.40 24 a;19.20 tide 91 134 3.40 -1 150;25.58 rain 100 46 3.40 86',
3:'none;2.98 steam 108 145 3.40 26',
4:'none;8.16 spark 105 92 3.40 24 a;19.19 tide 100 168 3.40 -1 150',
5:'none;2.21 tide 100 168 3.40 -1 150;11.78 spark 100 168 3.40 24 a;22.44 ping 168 122 3.40 16 b',
6:'none;8.37 boardLight 95 152 3.40 62 26;25.13 wave 105 165 3.40 46 1',
7:'none;3.23 ping 84 158 3.40 16 b;8.91 ping 84 158 3.40 16 b',
8:'none;3.46 lampGlow 150 52 3.40 24 0;9.20 wave 85 164 3.40 46 1;14.40 boatLamp 85 140 3.40 0',
9:'none;3.24 beamSweep 166 44 3.40 165 145;15.78 lampGlow 166 44 3.40 24 0',
10:'none;2.99 gust 100 46 3.40 58 1;13.77 foam 105 165 3.40 34',
11:'none;8.81 ripples 105 165 3.40 28;23.59 spark 105 150 3.40 24 a',
12:'none;3.28 ripples 105 158 3.40 28;14.29 ripples 105 158 3.40 28',
13:'none;8.39 ripples 125 158 3.40 28;14.83 boardLight 125 158 3.40 62 26',
14:'none;13.29 ping 68 150 3.40 16 b;23.06 wave 100 166 3.40 46 1',
15:'none;3.25 ping 176 118 3.40 16 b;25.46 ripples 92 121 3.40 28',
16:'none;2.98 carve 105 148 3.40 52;12.78 spark 105 148 2.16 24 a',
17:'none;8.46 spark 82 143 3.40 24 a',
18:'none;10.00 boardLight 150 95 3.40 62 26;15.66 lampGlow 160 58 3.40 24 1',
19:'none;3.03 lampGlow 166 48 3.30 24 0;7.68 beamSweep 166 48 3.40 165 145',
20:'none;13.47 steam 118 125 3.40 26',
21:'none;2.95 moonPull 146 28 3.40 24;14.06 ripples 100 172 3.40 28;24.05 boatLamp 152 104 3.40 0',
22:'none;3.02 ripples 122 99 2.73 28;12.77 spark 122 99 3.40 24 a;22.57 ripples 122 99 3.40 28',
23:'none;3.04 spark 128 68 3.40 24 a;8.38 ping 128 68 3.40 16 b',
24:'none;3.05 lampGlow 166 34 3.40 24 0;20.12 lampGlow 166 34 3.40 24 0',
25:'none;3.14 lampGlow 186 34 3.40 24 0;8.20 wave 100 166 3.40 46 1;23.93 lampGlow 186 34 3.40 24 1',
26:'none;13.08 ping 116 159 3.40 16 b',
27:'none;3.26 boardLight 105 126 3.40 62 26;9.21 stone 105 126 3.40 1 0 -26',
28:'none;3.38 boardLight 96 164 3.40 62 26;18.96 ping 96 164 3.40 16 b',
29:'none;3.08 gust 100 172 3.40 58 1;7.96 steam 120 95 3.18 26;21.72 moonPull 150 30 2.68 24',
30:'none;3.08 stone 80 155 3.40 1 0 -26;8.82 stone 80 155 3.40 0 0 -26',
31:'none;8.20 stone 80 159 3.40 1 0 -26;13.37 ping 80 159 3.26 16 b',
32:'none;8.07 tide 148 146 3.40 -1 150',
33:'none;7.66 ping 105 163 3.40 16 b;12.93 wave 105 163 3.40 46 1',
34:'none;2.92 vortex 123 130 3.40 42;7.79 ping 123 130 3.40 16 b',
35:'none;7.77 ping 114 145 3.40 16 b;12.55 wave 185 158 3.40 46 1',
36:'none;6.42 boardLight 100 152 3.40 62 26;11.87 wave 150 182 3.40 46 1',
37:'none;2.52 ping 89 153 3.40 16 b;7.25 boardLight 89 153 3.40 62 26',
38:'none;3.34 ping 100 152 3.40 16 b;13.80 spark 100 46 3.40 24 a',
39:'none;7.90 steam 110 115 3.40 26;18.20 vortex 128 111 3.40 42',
40:'none;3.29 spark 100 46 3.40 24 a;13.60 ping 82 132 3.40 16 b;23.95 tide 105 165 3.40 -1 150',
41:'none;3.41 steam 108 135 3.40 26;13.41 ping 116 124 3.40 16 b',
42:'none;3.47 tide 103 187 3.40 -1 150',
43:'none;3.13 tide 100 168 3.26 -1 150;7.70 ping 150 130 3.40 16 b',
44:'none;3.33 moonPull 70 128 3.40 24;8.41 tide 100 172 3.40 1 150;13.69 tide 100 172 3.40 -1 150',
45:'none;3.45 tide 100 168 3.40 1 150;14.24 boatLamp 122 126 3.40 0',
46:'none;2.54 spark 80 140 3.40 24 a;7.90 ping 100 152 3.40 16 b',
47:'none;3.34 boardLight 105 150 3.40 62 26',
48:'none;2.94 spark 100 118 3.40 24 a;12.74 wave 100 118 3.40 46 1',
49:'none;8.44 steam 112 115 3.40 26',
50:'none;2.83 ripples 150 122 3.40 28;7.61 moonPull 182 28 3.40 24',
51:'none;2.31 boardLight 106 170 3.40 62 26;12.19 stone 106 170 3.40 1 0 -26',
52:'none;21.76 boardLight 112 169 3.28 62 26',
53:'none;2.82 tide 29 183 3.07 -1 150;7.23 ping 105 117 3.40 16 b',
54:'none;3.15 vortex 118 104 3.37 42;7.88 ping 118 104 3.24 16 b',
55:'none;2.90 stone 120 165 3.11 1 0 -26;11.79 moonPull 150 42 3.40 24',
56:'none;3.02 boardLight 126 164 3.22 62 26;7.58 ping 126 164 3.40 16 b',
57:'none;8.62 spark 134 138 3.07 24 a;17.51 lampGlow 176 82 2.05 24 0',
58:'none;5.90 lampGlow 168 48 3.40 24 1;21.58 ping 116 170 3.40 16 b',
59:'none;3.03 ping 89 107 3.27 16 b;7.58 boardLight 89 107 3.40 62 26',
60:'none;2.77 gust 105 165 3.40 58 1;21.11 gust 100 46 3.40 58 1',
61:'none;3.02 gust 100 46 3.40 58 1;24.24 spark 105 115 3.40 24 a',
62:'none;2.94 foam 105 165 3.40 34;7.98 boatLamp 104 82 3.40 0;13.02 gust 100 46 3.25 58 1',
63:'none;2.98 boatLamp 86 94 3.40 0;8.17 ripples 86 94 3.40 28',
64:'none;7.27 boatLamp 140 130 3.40 0;12.60 lampGlow 166 58 3.40 24 0',
65:'none;7.66 boatLamp 140 130 3.23 0;12.16 stone 136 149 3.40 1 0 -26',
66:'none;8.29 lampGlow 176 48 3.40 24 0;23.45 ping 116 158 3.28 16 b',
67:'none;2.93 ping 89 153 3.31 16 b;12.59 boardLight 89 153 3.40 62 26',
68:'none;2.79 stone 84 149 3.40 1 0 -26;11.98 boardLight 84 149 3.40 62 26',
69:'none;18.75 spark 172 52 3.40 24 a;24.79 boardLight 100 153 3.32 62 26',
70:'none;8.12 lampGlow 176 38 2.62 24 1;12.10 beamSweep 176 38 3.40 165 145;21.78 rain 100 46 3.40 86',
71:'none;2.98 beamSweep 178 32 3.00 165 145;12.02 ping 86 138 3.40 16 b',
72:'none;6.80 lampGlow 156 56 3.40 24 1',
73:'none;2.79 lampGlow 150 76 3.40 24 1;21.84 beamSweep 150 76 3.40 165 145',
74:'none;8.18 steam 128 125 2.88 26;12.40 boardLight 100 152 3.35 62 26',
75:'none;3.28 constellation 138 78 3.40 54;13.45 constellation 138 78 3.40 54',
76:'none;8.50 gust 100 46 3.40 58 1;13.34 wave 105 165 3.40 46 1;23.80 rain 100 46 3.40 86',
77:'none;3.44 ping 148 138 3.19 16 b;13.14 lampGlow 182 66 2.92 24 0',
78:'none;3.44 spark 136 164 3.40 24 a;21.03 ping 136 164 3.40 16 b',
79:'none;6.36 carve 106 174 3.40 52;19.60 spark 106 174 3.40 24 a',
80:'none;3.07 lampGlow 176 70 2.95 24 1;16.82 ripples 154 142 3.40 28;22.21 beamSweep 176 70 3.40 165 145'
};
window.chessScore=function(canvas,n,cues){
  const c=canvas.getContext('2d'),{cue,ambient}=paint(c);
  const [light,...entries]=scenes[n].split(';');
  const actions=entries.map(row=>{
    const [k,name,x,y,seconds,...args]=row.split(' ');
    const start=+k; // absolute MP3 seconds (mention-fx)
    return {name,start,x:+x,y:+y,duration:+seconds,
      args:args.map(v=>v in tint?tint[v]:isNaN(+v)?v:+v)}
  });
  const draw=t=>{
    c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
    c.clearRect(0,0,200,200);c.lineCap='round';c.lineJoin='round';
    // no ambient: nothing moves unless narration mentions it
    for(const {start,duration,name,x,y,args} of actions){
      const elapsed=t-start;
      if(elapsed<0||elapsed>=duration)continue;
      const u=elapsed/duration;
      c.save();c.translate(x,y);c.globalAlpha=fade(u,Math.min(.18,.32/duration));
      cue(name,elapsed,u,args);c.restore()
    }
  };
  draw.actions=actions;
  return draw
};
})();
