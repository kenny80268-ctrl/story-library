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
1:'dusk;0 glow 140 110 2.2 24 a;1 glow 140 110 2.6 24 b;2.5 ping 140 121 1.7 25 b;3 boatLamp 140 112 2.0 27;4.5 ripples 140 136 2.0 30;6 boatLamp 140 112 2.9 -9;7.5 ripples 140 136 2.0 30;9 wave 105 165 2.3 60 18;10.45 foam 62 173 1.7 30;12 lampGlow 178 48 3.2 24 0;13.5 signal 178 58 1.5 1 a',
2:'wood;0 glow 100 80 2.2 24 a;1 gust 100 78 3.2 52 27;2.5 glow 127 96 1.7 20 p;3 spark 100 80 2.6 28 g;4.5 wave 91 134 1.8 36 -5;5 travel 100 78 2.0 0 2 20 w;6.55 ping 100 80 1.5 13 w;7 tide 100 168 3.5 -1 150;8.5 foam 86 174 1.8 34;10 rain 100 70 2.3 70;11.5 ping 118 95 1.7 27 b',
3:'wood;0 glow 108 145 2.2 24 a;1 steam 105 148 2.3 26;2.5 wave 96 190 1.8 36 -5;3 steam 105 148 3.2 26;4.5 signal 132 173 1.5 1 w;6 steam 105 148 2.6 26;7.5 spark 96 152 1.7 24 a;9 steam 105 148 2.0 26;10.5 ping 123 166 1.7 29 b;12 rain 100 70 2.9 70;13.5 glow 82 102 1.7 22 p',
4:'wood;0 glow 105 95 2.2 24 a;1 page 105 92 2.9 34;2.5 signal 132 110 1.5 1 w;3 shellOpen 105 92 2.3 20;4.5 spark 96 124 1.7 26 a;5 page 105 92 3.2 34;6.5 ping 123 103 1.7 19 b;7 tide 100 168 3.2 -1 150;8.5 foam 88 174 1.8 34;9 stone 105 145 2.0 0 9 -37;10.45 ping 105 145 1.6 15 g',
5:'sun;0 glow 150 140 2.2 24 a;1 tide 100 168 2.6 -1 150;2.5 foam 128 174 1.8 34;3 crab 168 122 2.9 20 18;4.5 ping 186 126 1.7 21 b;5 glow 150 140 2.3 24 p;6.5 glow 132 158 1.7 26 p;7 travel 148 78 3.2 2 62 16 g;8.55 ping 150 140 1.5 13 g;10 crab 168 122 2.6 20 -18;11.5 signal 150 154 1.5 1 w',
6:'wood;0 glow 95 150 2.2 24 a;1 boardLight 95 152 3.0 62 26;2.5 glow 95 144 1.8 22 a;3 stone 95 157 2.0 1 -9 -35;4.45 ping 95 157 1.6 15 p;6 stone 111 147 2.9 0 18 -28;7.45 ping 111 147 1.6 15 g;8 signal 68 102 2.3 16 w;9.5 signal 50 127 1.5 1 w;10 wave 105 165 3.2 60 9;11.45 foam 120 173 1.7 30',
7:'wood;0 glow 100 150 2.2 24 a;1 stone 84 158 3.2 1 -9 -37;2.45 ping 84 158 1.6 15 p;4 stone 100 168 2.6 0 18 -30;5.45 ping 100 168 1.6 15 g;6 glow 100 150 2.0 24 w;7.5 signal 82 168 1.5 1 w;9 signal 100 82 2.9 16 a;10.5 spark 109 114 1.7 20 a;11 path 100 82 2.3 0 81 15 b;12.55 ping 100 163 1.5 13 b',
8:'night;0 glow 150 58 2.2 24 a;1 lampGlow 150 52 2.3 24 0;2.5 signal 150 62 1.5 1 a;3 lampGlow 150 52 3.2 24 0;4.5 signal 150 62 1.5 1 a;5 boatLamp 85 140 2.6 9;6.5 ripples 85 164 2.0 30;8 lampGlow 150 52 2.0 24 0;9.5 signal 150 62 1.5 1 a;10 path 150 58 2.9 -65 82 19 p;11.55 ping 85 140 1.5 13 p',
9:'night;0 glow 150 95 2.2 24 a;1 beamSweep 166 44 3.7 169 150;2.4 spark 96 99 1.8 26 a;4 boatLamp 142 126 2.3 18;5.5 ripples 142 150 2.0 30;7 glow 150 95 3.2 24 b;8.5 ping 132 113 1.7 28 b;10 boatLamp 142 126 2.6 9;10.5 ripples 142 150 2.0 30;11 glow 150 95 2.0 24 g;12.5 wave 123 128 1.8 36 -14',
10:'storm;0 glow 105 115 2.2 24 a;1 wave 105 165 2.0 63 18;2.45 foam 79 173 1.7 30;3 boatLamp 58 122 2.9 -18;4.5 ripples 58 146 2.0 30;5 wave 105 165 2.3 53 9;6.45 foam 113 173 1.7 30;7 wave 105 165 3.2 48 -27;8.45 foam 130 173 1.7 30;9 glow 105 115 2.6 24 w;10.5 signal 105 133 1.5 1 w',
11:'dusk;0 glow 105 125 2.2 24 a;1 wave 105 165 2.6 50 -18;2.45 foam 110 173 1.7 30;3 spark 105 125 2.0 28 p;4.5 glow 114 143 1.7 25 p;6 rain 100 70 2.9 70;7.5 wave 73 124 1.8 36 -14;8 signal 36 118 2.3 16 w;9.5 signal 45 150 1.5 1 w;10 shellOpen 105 150 3.2 20;11.5 spark 78 161 1.7 27 a',
12:'sun;0 glow 105 158 2.2 24 a;1 boardLight 105 158 3.6 62 26;2.5 glow 105 150 1.8 22 a;3 spark 105 158 2.6 28 g;4.5 wave 87 190 1.8 36 -9;6 boardLight 105 158 2.4 62 26;7.5 glow 105 150 1.8 22 a;8 boardLight 105 158 3.3 62 26;9.5 glow 105 150 1.8 22 a;10 boardLight 105 158 2.6999999999999997 62 26;11.5 glow 105 150 1.8 22 a',
13:'sea:168;0 glow 125 158 2.2 24 a;1 boardLight 125 158 2.6999999999999997 62 26;2.5 glow 125 150 1.8 22 a;3 boardLight 125 158 3.6 62 26;4.5 glow 125 150 1.8 22 a;6 carve 125 158 3.2 54;7.5 spark 125 144 1.8 24 a;8 signal 84 92 2.0 16 b;9.5 ping 84 103 1.7 24 b;10 boardLight 125 158 3.3 62 26;11.5 glow 125 150 1.8 22 a',
14:'sea:150;0 glow 105 108 2.2 24 a;1 shellOpen 68 150 2.9 20;2.5 signal 77 161 1.5 1 w;3 boardLight 105 108 2.6999999999999997 62 26;4.5 glow 105 100 1.8 22 a;5 shellOpen 68 150 3.2 20;6.5 ping 68 154 1.7 26 b;7 signal 105 108 2.6 16 p;8.5 glow 78 112 1.7 18 p;9 boardLight 105 108 2.4 62 26;10.5 glow 105 100 1.8 22 a',
15:'sea:172;0 glow 135 162 2.2 24 a;1 net 176 118 2.0 44;2.5 spark 149 136 1.7 23 a;3 boardLight 135 162 3.3 62 26;4.5 glow 135 154 1.8 22 a;5 heart 92 88 2.3 11;6.5 glow 65 120 1.7 20 p;8 signal 92 88 3.2 16 g;9.5 wave 92 121 1.8 36 0;10 boardLight 135 162 3.0 62 26;11.5 glow 135 154 1.8 22 a',
16:'sun;0 glow 105 148 2.2 24 a;1 carve 105 148 3.2 54;2.5 spark 105 134 1.8 24 a;3 carve 105 148 2.6 54;4.5 spark 105 134 1.8 24 a;5 carve 105 148 3.5 54;6.5 spark 105 134 1.8 24 a;7 lampGlow 176 48 2.3 24 1;8.5 signal 176 58 1.5 1 a;10 heart 72 108 3.2 11;11.5 spark 63 140 1.7 25 a',
17:'wood;0 glow 95 140 2.2 24 a;1 boardLight 82 143 3.6 62 26;2.5 glow 82 135 1.8 22 a;3 carve 82 143 3.2 54;4.5 spark 82 129 1.8 24 a;5 path 68 122 2.0 14 21 20 w;6.55 ping 82 143 1.5 13 w;8 boardLight 82 143 3.3 62 26;9.5 glow 82 135 1.8 22 a;10 path 68 122 2.3 14 21 17 b;11.55 ping 82 143 1.5 13 b',
18:'night;0 glow 150 95 2.2 24 a;1 lampGlow 160 58 2.3 24 0;2.5 signal 160 68 1.5 1 a;4 lampGlow 160 58 3.2 24 0;5.5 signal 160 68 1.5 1 a;6 glow 150 95 2.6 24 a;7.5 spark 150 99 1.7 28 a;8 signal 68 128 2.0 16 b;8.5 ping 95 146 1.7 21 b;9 boardLight 150 95 3.3 62 26;10.5 glow 150 87 1.8 22 a',
19:'night;0 glow 150 95 2.2 24 a;1 lampGlow 166 48 2.9 24 0;2.5 signal 166 58 1.5 1 a;3 beamSweep 166 48 3.0999999999999996 152 150;4.4 spark 96 103 1.8 26 a;5 beamSweep 166 48 4.0 169 150;6.4 spark 96 103 1.8 26 a;7 path 62 128 2.6 24 14 22 p;8.55 ping 86 142 1.5 13 p;9 path 62 128 2.0 24 14 19 g;10.55 ping 86 142 1.5 13 g',
20:'wood;0 glow 118 125 2.2 24 a;1 travel 74 118 2.0 44 7 22 a;2.55 ping 118 125 1.5 13 a;3 spark 118 125 2.9 28 b;4.5 ping 145 129 1.7 25 b;6 steam 120 130 2.3 26;7.5 glow 111 148 1.7 18 p;8 path 74 118 3.2 44 7 23 g;9.55 ping 118 125 1.5 13 g;10 glow 118 125 2.6 24 w;11.5 signal 109 157 1.5 1 w',
21:'night;0 glow 120 95 2.2 24 a;1 moonPull 146 28 3.0 26;2.5 tide 100 172 2.2 -1 140;3 boardLight 76 124 2.4 62 26;4.5 glow 76 116 1.8 22 a;5 wave 105 165 2.9 50 27;6.45 foam 66 173 1.7 30;7 signal 54 108 2.3 16 w;8.5 signal 45 133 1.5 1 w;9 boatLamp 152 104 3.2 18;10.5 ripples 152 128 2.0 30',
22:'night;0 glow 128 102 2.2 24 a;1 turtleEye 122 99 3.0 15;1.5 glow 128 127 1.7 21 p;2 turtleEye 122 99 2.6 13;3.5 ripples 128 141 2.0 26;5 turtleEye 122 99 2.0 13;6.5 ripples 128 141 2.0 26;7 signal 44 118 2.9 16 a;8.5 spark 62 150 1.7 24 a;9 turtleEye 122 99 2.3 13;10.5 ripples 128 141 2.0 26',
23:'sea:170;0 glow 132 120 2.2 24 a;1 turtleEye 128 68 2.3 13;2.5 ripples 134 110 2.0 26;3 crab 162 44 3.2 20 -9;4.5 signal 153 55 1.5 1 w;5 heart 44 78 2.6 11;6.5 spark 62 103 1.7 26 a;7 signal 44 78 2.0 16 b;8.5 ping 26 82 1.7 19 b;9 signal 128 68 2.9 16 p;10.5 glow 146 72 1.7 23 p',
24:'night;0 glow 128 120 2.2 24 a;1 lampGlow 166 34 2.9 24 0;2.5 signal 166 44 1.5 1 a;4 lampGlow 166 34 2.3 24 0;5.5 signal 166 44 1.5 1 a;7 signal 54 112 3.2 16 b;8.5 ping 45 130 1.7 20 b;9 turtleEye 132 112 2.6 13;10.5 ripples 138 154 2.0 26;11 boardLight 100 164 2.4 62 26;12.5 glow 100 156 1.8 22 a',
25:'night;0 glow 108 148 2.2 24 a;1 lampGlow 186 34 2.0 24 0;2.5 signal 186 44 1.5 1 a;3 lampGlow 186 34 2.9 24 0;4.5 signal 186 44 1.5 1 a;5 lampGlow 186 34 2.3 24 0;6.5 signal 186 44 1.5 1 a;7 lampGlow 186 34 3.2 24 0;8.5 signal 186 44 1.5 1 a;9 signal 158 104 2.6 16 w;10.5 signal 167 122 1.5 1 w',
26:'night;0 glow 108 140 2.2 24 a;1 signal 54 98 2.6 16 b;2.5 ping 45 102 1.7 24 b;3 travel 54 98 2.0 46 66 21 p;4.55 ping 100 164 1.5 13 p;6 stone 116 159 2.9 0 -18 -30;7.45 ping 116 159 1.6 15 g;9 travel 54 98 2.3 46 66 15 w;10.55 ping 100 164 1.5 13 w;12 turtleEye 138 108 3.2 13;13.5 ripples 144 150 2.0 26',
27:'sea:176;0 glow 105 124 2.2 24 a;1 boardLight 105 126 3.6 62 26;2.5 glow 105 118 1.8 22 a;3 stone 105 131 2.6 1 -18 -32;4.45 ping 105 131 1.6 15 g;5 shellOpen 105 124 2.0 20;6.5 signal 114 128 1.5 1 w;7 stone 89 131 2.9 0 -18 -29;8.45 ping 89 131 1.6 15 a;9 stone 105 121 2.3 0 9 -34;10.45 ping 105 121 1.6 15 b',
28:'night;0 glow 108 140 2.2 24 a;1 boardLight 96 164 2.6999999999999997 62 26;2.5 glow 96 156 1.8 22 a;3 stone 96 169 3.2 0 18 -26;4.45 ping 96 169 1.6 15 w;5 signal 58 92 2.6 16 a;6.5 spark 40 124 1.7 23 a;7 stone 80 169 2.0 0 9 -36;8.45 ping 80 169 1.6 15 b;9 stone 96 159 2.9 0 -27 -29;10.45 ping 96 159 1.6 15 p',
29:'night;0 glow 120 95 2.2 24 a;1 moonPull 150 30 3.3 26;2.5 tide 100 172 2.2 -1 140;3 steam 96 66 2.3 26;4.5 spark 78 91 1.7 25 a;5 turtleEye 120 95 3.2 13;6.5 ripples 126 137 2.0 26;8 turtleEye 120 95 2.6 13;9.5 ripples 126 137 2.0 26;10 moonPull 150 30 2.4 26;11.5 tide 100 172 2.2 -1 140',
30:'night;0 glow 105 152 2.2 24 a;1 stone 80 155 2.0 0 -18 -35;2.45 ping 80 155 1.6 15 a;4 turtleEye 152 100 2.9 13;5.5 ripples 158 142 2.0 26;6 stone 112 155 2.3 1 -27 -33;7.45 ping 112 155 1.6 15 p;8 stone 80 165 3.2 0 9 -37;9.45 ping 80 165 1.6 15 g;11 wave 105 165 2.6 50 -27;12.45 foam 88 173 1.7 30',
31:'night;0 glow 105 155 2.2 24 a;1 stone 80 159 2.6 1 9 -30;2.45 ping 80 159 1.6 15 b;3 stone 96 169 2.0 1 -18 -34;4.45 ping 96 169 1.6 15 p;5 stone 112 159 2.9 1 9 -27;6.45 ping 112 159 1.6 15 g;7 signal 54 102 2.3 16 w;8.5 signal 27 120 1.5 1 w;9 turtleEye 152 104 3.2 13;10.5 ripples 158 146 2.0 26',
32:'night;0 glow 105 150 2.2 24 a;1 turtleEye 142 104 3.2 13;2.5 ripples 148 146 2.0 26;3 boardLight 90 164 3.0 62 26;4.5 glow 90 156 1.8 22 a;5 tide 100 168 2.6 -1 150;6.5 foam 126 174 1.8 34;7 tide 100 168 3.5 -1 150;7.5 foam 83 174 1.8 34;8 signal 142 104 2.3 16 b;8.5 ping 169 108 1.7 24 b',
33:'sea:176;0 glow 105 150 2.2 24 a;1 path 78 92 2.3 27 66 17 g;2.55 ping 105 158 1.5 13 g;3 stone 105 163 3.2 1 -27 -36;4.45 ping 105 163 1.6 15 w;5 stone 121 153 2.6 1 0 -29;6.45 ping 121 153 1.6 15 a;7 stone 89 163 2.0 0 -27 -33;8.45 ping 89 163 1.6 15 b;9 stone 105 153 2.9 0 0 -26;10.45 ping 105 153 1.6 15 p',
34:'sea:160;0 glow 105 132 2.2 24 a;1 vortex 105 134 3.5 46;2.4 stone 123 130 2.0 0 26 -18;3 stone 105 139 2.3 0 9 -30;4.45 ping 105 139 1.6 15 a;5 stone 121 129 3.2 0 -27 -35;6.45 ping 121 129 1.6 15 b;7 stone 89 139 2.6 0 0 -28;7.45 ping 89 139 1.6 15 p;8 vortex 105 134 2.6 46;9.4 stone 123 130 2.0 0 26 -18',
35:'sea:168;0 glow 128 142 2.2 24 a;1 stone 114 145 2.0 0 9 -32;2.45 ping 114 145 1.6 15 a;3 stone 130 155 2.9 1 -27 -37;4.45 ping 130 155 1.6 15 b;5 boardLight 130 150 2.6999999999999997 62 26;6.5 glow 130 142 1.8 22 a;7 signal 158 104 3.2 16 g;7.5 wave 185 158 1.8 36 13;8 signal 68 108 2.6 16 w;9.5 signal 59 119 1.5 1 w',
36:'night;0 glow 108 162 2.2 24 a;1 turtleEye 144 140 2.6 13;2.5 ripples 150 182 2.0 26;3 tide 100 168 2.6 1 150;4.5 foam 76 174 1.8 34;5 tide 100 168 3.5 1 150;6.5 foam 93 174 1.8 34;8 tide 100 168 2.9 -1 150;8.5 foam 73 174 1.8 34;9 signal 144 140 3.2 16 a;10.5 spark 171 144 1.7 26 a',
37:'sea:176;0 glow 105 150 2.2 24 a;1 stone 89 153 3.2 0 0 -34;2.45 ping 89 153 1.6 15 p;4 stone 105 163 2.6 1 -27 -26;5.45 ping 105 163 1.6 15 g;6 travel 72 98 2.0 33 60 21 w;7.55 ping 105 158 1.5 13 w;9 tide 100 168 3.5 1 150;10.5 foam 104 174 1.8 34;11 signal 158 110 2.3 16 b;12.5 ping 149 121 1.7 21 b',
38:'dusk;0 glow 108 155 2.2 24 a;1 turtleEye 144 140 2.3 13;2.5 ripples 150 182 2.0 26;4 turtleEye 144 140 3.2 13;5.5 ripples 150 182 2.0 26;6 constellation 105 42 3.4000000000000004 58;7.5 twinkleAt 129 26 1.6 12;8 signal 144 140 2.0 16 b;9.5 ping 135 144 1.7 23 b;10 turtleEye 144 140 2.9 13;11.5 ripples 150 182 2.0 26',
39:'dusk;0 glow 110 115 2.2 24 a;1 travel 94 108 2.9 68 20 19 w;2.55 ping 162 128 1.5 13 w;3 steam 110 115 2.3 26;4.5 spark 137 133 1.7 20 a;5 path 94 108 3.2 68 20 23 b;6.55 ping 162 128 1.5 13 b;7 vortex 110 115 3.2 46;8.4 stone 128 111 2.0 0 26 -18;10 glow 110 115 2.0 24 g;11.5 wave 101 148 1.8 36 -5',
40:'sun;0 glow 105 125 2.2 24 a;1 glow 105 125 2.0 24 a;2.5 spark 132 136 1.7 22 a;3 boardLight 82 132 3.3 62 26;4.5 glow 82 124 1.8 22 a;5 shellOpen 105 125 2.3 20;6.5 glow 132 150 1.7 19 p;8 wave 105 165 3.2 52 -9;9.45 foam 90 173 1.7 30;10 tide 100 168 3.2 -1 150;11.5 foam 117 174 1.8 34',
41:'wood;0 glow 108 135 2.2 24 a;1 steam 116 124 2.6 26;2.5 ping 116 128 1.7 28 b;3 boardLight 70 164 2.4 62 26;4.5 glow 70 156 1.8 22 a;5 crab 116 124 2.9 20 -9;6.5 wave 107 178 1.8 36 -5;8 spark 108 135 2.3 28 w;9.5 signal 126 146 1.5 1 w;11 glow 108 135 3.2 24 a;12.5 spark 90 160 1.7 24 a',
42:'wood;0 glow 112 140 2.2 24 a;1 shellOpen 116 142 3.2 20;2.5 glow 143 153 1.7 23 p;3 spark 112 140 2.6 28 g;4.5 wave 103 187 1.8 36 -5;6 signal 68 92 2.0 16 w;7.5 signal 86 96 1.5 1 w;8 heart 68 92 2.9 11;9.5 spark 50 110 1.7 26 a;11 heart 68 92 2.3 11;12.5 ping 86 110 1.7 18 b',
43:'sun;0 glow 112 138 2.2 24 a;1 tide 100 168 2.9 -1 150;2.5 foam 82 174 1.8 34;3 crab 150 130 3.2 20 18;4.5 signal 168 162 1.5 1 w;5 crab 150 130 2.6 20 -9;6.5 spark 141 162 1.7 27 a;7 signal 84 88 2.0 16 b;8.5 ping 102 99 1.7 20 b;9 path 84 88 2.9 28 50 17 p;10.55 ping 112 138 1.5 13 p',
44:'night;0 glow 112 120 2.2 24 a;1 moonPull 70 128 3.3 26;2.5 tide 100 172 2.2 -1 140;3 tide 100 168 2.9 1 150;4.5 foam 93 174 1.8 34;6 tide 100 168 3.8000000000000003 -1 150;7.5 foam 110 174 1.8 34;9 signal 112 120 2.6 16 p;10.5 glow 94 138 1.7 27 p;11 path 112 120 2.0 34 -24 18 g;12.55 ping 146 96 1.5 13 g',
45:'sun;0 glow 128 128 2.2 24 a;1 glow 128 128 2.0 24 a;2.5 spark 119 146 1.7 19 a;4 tide 100 168 3.5 1 150;5.5 foam 124 174 1.8 34;7 tide 100 168 2.9 -1 150;8.5 foam 81 174 1.8 34;9 tide 100 168 3.8000000000000003 1 150;10.5 foam 98 174 1.8 34;11 tide 100 168 3.2 1 150;12.5 foam 78 174 1.8 34',
46:'wood;0 glow 96 148 2.2 24 a;1 shellOpen 80 140 2.6 20;2.5 ping 98 165 1.7 26 b;3 shellOpen 80 140 2.0 20;4.5 glow 62 144 1.7 19 p;6 glow 96 148 2.9 24 g;7.5 wave 114 174 1.8 36 9;9 signal 68 92 2.3 16 w;10.5 signal 50 110 1.5 1 w;12 turtleEye 96 148 3.2 13;13.5 ripples 102 190 2.0 26',
47:'wood;0 glow 105 148 2.2 24 a;1 boardLight 105 150 3.6 62 26;2.5 glow 105 142 1.8 22 a;3 stone 105 155 2.6 0 18 -33;4.45 ping 105 155 1.6 15 g;5 glow 105 148 2.0 24 w;6.5 signal 87 159 1.5 1 w;7 path 150 102 2.9 -45 48 17 a;8.55 ping 105 150 1.5 13 a;9 glow 105 148 2.3 24 b;10.5 ping 78 152 1.7 28 b',
48:'dusk;0 glow 100 118 2.2 24 a;1 shellOpen 100 118 2.3 20;1.5 wave 118 165 1.8 36 9;2 spark 100 118 3.2 28 w;3.5 signal 82 122 1.5 1 w;4 shellOpen 100 118 2.6 20;5.5 spark 109 136 1.7 25 a;6 signal 54 102 2.0 16 b;7.5 ping 27 134 1.7 18 b;8 glow 100 118 2.9 24 p;9.5 glow 109 150 1.7 22 p',
49:'night;0 glow 112 115 2.2 24 a;1 boardLight 140 140 3.3 62 26;2.5 glow 140 132 1.8 22 a;4 shellOpen 58 92 2.3 20;5.5 spark 67 103 1.7 27 a;7 travel 136 118 3.2 4 22 15 b;8.55 ping 140 140 1.5 13 b;9 path 136 118 2.6 4 22 22 p;10.55 ping 140 140 1.5 13 p;11 travel 136 118 2.0 4 22 19 g;12.55 ping 140 140 1.5 13 g',
50:'night;0 glow 128 135 2.2 24 a;1 turtleEye 150 122 2.0 13;2.5 ripples 156 164 2.0 26;3 moonPull 182 28 3.3 26;4.5 tide 100 172 2.2 1 140;5 signal 150 122 2.3 16 p;6.5 glow 159 140 1.7 26 p;7 signal 54 122 3.2 16 g;8.5 wave 27 176 1.8 36 -14;10 turtleEye 150 122 2.6 13;11.5 ripples 156 164 2.0 26',
51:'night;0 glow 108 158 2.2 24 a;1 boardLight 106 170 3.0 62 26;2.5 glow 106 162 1.8 22 a;3 stone 106 175 2.0 0 9 -36;4.45 ping 106 175 1.6 15 p;6 stone 122 165 2.9 0 -27 -29;7.45 ping 122 165 1.6 15 g;8 stone 90 175 2.3 0 0 -34;9.45 ping 90 175 1.6 15 w;11 signal 134 128 3.2 16 a;12.5 spark 107 132 1.7 18 a',
52:'night;0 glow 108 158 2.2 24 a;1 turtleEye 138 134 3.2 13;2.5 ripples 144 176 2.0 26;3 turtleEye 138 134 2.6 13;4.5 ripples 144 176 2.0 26;6 stone 112 169 2.0 0 0 -36;7.45 ping 112 169 1.6 15 w;8 signal 54 132 2.9 16 a;9.5 spark 27 164 1.7 20 a;10 stone 96 169 2.3 0 0 -33;11.45 ping 96 169 1.6 15 b',
53:'sun;0 glow 105 112 2.2 24 a;1 crab 56 150 2.3 20 -27;2.5 wave 29 183 1.8 36 -14;3 stone 105 117 3.2 0 9 -37;4.45 ping 105 117 1.6 15 w;5 turtleEye 105 112 2.6 13;6.5 ripples 111 154 2.0 26;7 signal 105 112 2.0 16 b;8.5 ping 105 116 1.7 27 b;9 crab 56 150 2.9 20 27;10.5 glow 83 168 1.7 20 p',
54:'sea:150;0 glow 100 108 2.2 24 a;1 vortex 100 108 3.5 46;2.4 stone 118 104 2.0 0 26 -18;3 path 100 108 2.3 0 0 16 a;4.55 ping 100 108 1.5 13 a;5 stone 116 103 3.2 0 0 -37;6.45 ping 116 103 1.6 15 b;7 wave 105 165 2.6 54 27;8.45 foam 136 173 1.7 30;9 vortex 100 108 2.6 46;10.4 stone 118 104 2.0 0 26 -18',
55:'night;0 glow 122 155 2.2 24 a;1 stone 120 165 2.0 1 -27 -34;2.45 ping 120 165 1.6 15 a;3 steam 122 155 2.9 26;4.5 ping 122 180 1.7 19 b;5 moonPull 150 42 2.6999999999999997 26;6.5 tide 100 172 2.2 -1 140;7 turtleEye 148 134 3.2 13;8.5 ripples 154 176 2.0 26;9 stone 136 165 2.6 0 27 -29;10.45 ping 136 165 1.6 15 w',
56:'night;0 glow 118 152 2.2 24 a;1 boardLight 126 164 3.0 62 26;2.5 glow 126 156 1.8 22 a;3 stone 126 169 2.0 1 -27 -33;4.45 ping 126 169 1.6 15 p;6 glow 118 152 2.9 24 g;7.5 wave 118 190 1.8 36 0;8 turtleEye 148 128 2.3 13;9.5 ripples 154 170 2.0 26;10 turtleEye 148 128 3.2 13;11.5 ripples 154 170 2.0 26',
57:'night;0 glow 105 140 2.2 24 a;1 signal 134 138 3.2 16 p;2.5 glow 107 149 1.7 27 p;3 turtleEye 134 138 2.6 13;4.5 ripples 140 180 2.0 26;5 heart 54 92 2.0 11;6.5 signal 81 96 1.5 1 w;7 lampGlow 176 82 2.9 24 1;7.5 signal 176 92 1.5 1 a;8 path 54 92 2.3 62 82 23 b;9.55 ping 116 174 1.5 13 b',
58:'night;0 glow 112 155 2.2 24 a;1 signal 148 134 2.3 16 g;2.5 wave 148 174 1.8 36 0;3 travel 58 138 3.2 58 32 23 w;4.55 ping 116 170 1.5 13 w;5 travel 58 138 2.6 58 32 20 a;6.55 ping 116 170 1.5 13 a;7 path 58 138 2.0 58 32 20 b;9.55 ping 116 170 1.5 13 b;11 boardLight 116 170 3.3 62 26;12.5 glow 116 162 1.8 22 a',
59:'sea:172;0 glow 105 112 2.2 24 a;1 stone 89 107 2.9 0 27 -37;2.45 ping 89 107 1.6 15 w;3 stone 105 117 2.3 0 0 -29;4.45 ping 105 117 1.6 15 a;5 glow 105 112 3.2 24 b;6.5 ping 132 116 1.7 26 b;7 stone 89 117 2.6 0 -9 -27;8.45 ping 89 117 1.6 15 p;9 signal 174 40 2.0 16 g;10.5 wave 186 94 1.8 36 9',
60:'storm;0 glow 112 140 2.2 24 a;1 wave 105 165 2.0 61 0;2.45 foam 77 173 1.7 30;4 turtleEye 138 132 2.9 13;5.5 ripples 144 174 2.0 26;6 wave 105 165 2.3 51 -9;7.45 foam 111 173 1.7 30;8 turtleEye 138 132 3.2 13;9.5 ripples 144 174 2.0 26;10 gust 54 128 2.6 52 -18;11.5 signal 36 132 1.5 1 w',
61:'storm;0 glow 105 115 2.2 24 a;1 moonPull 150 34 3.0 26;2.5 tide 100 172 2.2 -1 140;4 boardLight 76 122 2.4 62 26;5.5 glow 76 114 1.8 22 a;7 travel 72 108 2.9 4 14 16 g;8.55 ping 76 122 1.5 13 g;9 wave 105 165 2.3 46 -9;10.45 foam 62 173 1.7 30;11 travel 72 108 3.2 4 14 23 a;12.55 ping 76 122 1.5 13 a',
62:'storm;0 glow 112 120 2.2 24 a;1 wave 105 165 3.2 57 -9;2.45 foam 139 173 1.7 30;3 boatLamp 104 82 2.6 18;4.5 ripples 104 106 2.0 30;5 gust 54 102 2.0 52 -9;6.5 signal 45 113 1.5 1 w;7 wave 105 165 2.9 55 18;8.45 foam 93 173 1.7 30;9 lampGlow 176 48 2.3 24 0;10.5 signal 176 58 1.5 1 a',
63:'storm;0 glow 95 105 2.2 24 a;1 boatLamp 86 94 2.3 27;2.5 ripples 86 118 2.0 30;3 boatLamp 86 94 3.2 -9;4.5 ripples 86 118 2.0 30;5 boatLamp 86 94 2.6 18;6.5 ripples 86 118 2.0 30;7 boatLamp 86 94 2.0 -18;7.5 ripples 86 118 2.0 30;8 carve 95 105 3.5 54;9.5 spark 95 91 1.8 24 a',
64:'storm;0 glow 110 95 2.2 24 a;1 boatLamp 140 130 2.9 -9;1.5 ripples 140 154 2.0 30;2 boatLamp 140 130 2.3 18;3.5 ripples 140 154 2.0 30;4 lampGlow 166 58 3.2 24 0;5.5 signal 166 68 1.5 1 a;7 boatLamp 140 130 2.6 9;8.5 ripples 140 154 2.0 30;10 signal 84 82 2.0 16 g;11.5 wave 66 108 1.8 36 -9',
65:'storm;0 glow 115 145 2.2 24 a;1 glow 115 145 2.0 24 a;2.5 spark 133 149 1.7 21 a;3 boatLamp 140 130 2.9 -18;4.5 ripples 140 154 2.0 30;5 stone 136 149 2.3 0 18 -26;6.45 ping 136 149 1.6 15 p;8 boatLamp 140 130 3.2 -18;9.5 ripples 140 154 2.0 30;10 path 58 102 2.6 62 52 20 w;12.55 ping 120 154 1.5 13 w',
66:'storm;0 glow 112 148 2.2 24 a;1 boardLight 116 158 3.0 62 26;2.5 glow 116 150 1.8 22 a;3 boatLamp 166 72 2.0 18;4.5 ripples 166 96 2.0 30;6 turtleEye 144 122 2.9 13;7.5 ripples 150 164 2.0 26;9 beamSweep 176 48 3.0999999999999996 166 150;10.4 spark 106 103 1.8 26 a;11 stone 116 153 3.2 0 -27 -31;12.45 ping 116 153 1.6 15 a',
67:'night;0 glow 105 148 2.2 24 a;1 stone 89 153 3.2 0 18 -30;2.45 ping 89 153 1.6 15 p;3 stone 105 163 2.6 0 -18 -35;4.45 ping 105 163 1.6 15 g;5 glow 105 148 2.0 24 w;6.5 signal 114 180 1.5 1 w;7 boardLight 105 158 3.3 62 26;8.5 glow 105 150 1.8 22 a;9 signal 146 94 2.3 16 b;9.5 ping 155 105 1.7 29 b',
68:'night;0 glow 102 145 2.2 24 a;1 stone 84 149 2.3 0 -18 -37;2.45 ping 84 149 1.6 15 g;3 stone 100 154 3.2 0 9 -34;4.45 ping 100 159 1.6 15 w;5 stone 116 149 2.6 0 -18 -34;6.45 ping 116 149 1.6 15 a;7 turtleEye 148 88 2.0 13;8.5 ripples 154 130 2.0 26;9 stone 100 149 2.9 0 -27 -32;10.45 ping 100 149 1.6 15 p',
69:'dusk;0 glow 115 150 2.2 24 a;1 stone 100 153 2.9 0 18 -31;2.45 ping 100 153 1.6 15 w;4 lampGlow 172 52 2.3 24 0;5.5 signal 172 62 1.5 1 a;7 turtleEye 144 122 3.2 13;8.5 ripples 150 164 2.0 26;9 lampGlow 172 52 2.6 24 0;11.5 signal 172 62 1.5 1 a;13 boardLight 116 158 2.4 62 26;14.5 glow 116 150 1.8 22 a',
70:'night;0 glow 150 95 2.2 24 a;1 lampGlow 176 38 2.0 24 1;2.5 signal 176 48 1.5 1 a;3 beamSweep 176 38 3.7 159 150;4.4 spark 106 93 1.8 26 a;5 beamSweep 176 38 3.0999999999999996 154 150;6.4 spark 106 93 1.8 26 a;7 beamSweep 176 38 4.0 171 150;8.4 spark 106 93 1.8 26 a;9 heart 54 118 2.8 13;10.5 signal 73 88 1.5 1 w',
71:'night;0 glow 105 125 2.2 24 a;1 beamSweep 178 32 3.4000000000000004 151 150;2.4 spark 108 87 1.8 26 a;3 boatLamp 86 138 2.0 -27;4.5 ripples 86 162 2.0 30;5 boatLamp 86 138 2.9 9;6.5 ripples 86 162 2.0 30;7 travel 105 125 2.3 -19 13 15 w;8.55 ping 86 138 1.5 13 w;9 beamSweep 178 32 4.0 166 150;10.4 spark 108 87 1.8 26 a',
72:'dusk;0 glow 118 118 2.2 24 a;1 travel 64 108 3.2 66 66 15 p;2.55 ping 130 174 1.5 13 p;3 beamSweep 156 56 3.4000000000000004 168 150;4.4 spark 86 111 1.8 26 a;5 glow 118 118 2.0 24 w;6.5 signal 91 122 1.5 1 w;8 signal 64 108 2.9 16 a;10.5 spark 64 126 1.7 22 a;12 heart 64 108 2.3 11;13.5 ping 91 140 1.7 27 b',
73:'dusk;0 glow 128 110 2.2 24 a;1 beamSweep 150 76 3.0999999999999996 160 150;2.4 spark 80 131 1.8 26 a;3 boatLamp 96 148 3.2 -27;4.5 ripples 96 172 2.0 30;5 heart 128 110 2.6 11;6.5 spark 128 121 1.7 24 a;7 lampGlow 150 76 2.0 24 1;8.5 signal 150 86 1.5 1 a;9 beamSweep 150 76 3.7 153 150;10.4 spark 80 131 1.8 26 a',
74:'dusk;0 glow 128 125 2.2 24 a;1 glow 128 125 2.9 24 w;2.5 signal 101 150 1.5 1 w;3 turtleEye 154 140 2.3 13;4.5 ripples 160 182 2.0 26;5 turtleEye 154 140 3.2 13;6.5 ripples 160 182 2.0 26;7 signal 154 140 2.6 16 p;8.5 glow 154 158 1.7 23 p;9 signal 94 122 2.0 16 g;10.5 wave 121 176 1.8 36 13',
75:'night;0 glow 138 78 2.2 24 a;1 constellation 138 78 2.8 58;2.5 twinkleAt 162 62 1.6 12;3 spark 138 78 2.9 28 b;4.5 ping 111 110 1.7 20 b;5 constellation 138 78 3.0999999999999996 58;6.5 twinkleAt 162 62 1.6 12;7 constellation 138 78 4.0 58;8.5 twinkleAt 162 62 1.6 12;9 constellation 138 78 3.4000000000000004 58;10.5 twinkleAt 162 62 1.6 12',
76:'dusk;0 glow 118 130 2.2 24 a;1 rain 100 70 2.6 70;2.5 ping 73 95 1.7 22 b;3 path 54 162 2.0 68 -22 19 p;4.55 ping 122 140 1.5 13 p;5 wave 105 165 2.9 62 27;6.45 foam 122 173 1.7 30;7 rain 100 70 2.3 70;8.5 signal 91 102 1.5 1 w;9 rain 100 70 3.2 70;10.5 spark 118 81 1.7 18 a',
77:'night;0 glow 112 155 2.2 24 a;1 turtleEye 148 138 3.2 13;2.5 ripples 154 180 2.0 26;3 lampGlow 182 66 2.6 24 1;4.5 signal 182 76 1.5 1 a;5 signal 148 138 2.0 16 w;6.5 signal 139 163 1.5 1 w;7 path 58 138 2.9 48 32 17 a;8.55 ping 106 170 1.5 13 a;9 heart 58 138 2.3 11;10.5 ping 49 142 1.7 24 b',
78:'night;0 glow 112 158 2.2 24 a;1 shellOpen 136 164 2.3 20;2.5 wave 163 190 1.8 36 13;3 spark 112 158 3.2 28 w;4.5 signal 112 162 1.5 1 w;5 heart 58 138 2.6 11;6.5 spark 85 156 1.7 21 a;7 signal 154 138 2.0 16 b;7.5 ping 145 170 1.7 26 b;8 crab 136 164 2.9 20 18;9.5 glow 154 175 1.7 19 p',
79:'night;0 glow 112 150 2.2 24 a;1 lampGlow 150 92 2.9 24 1;2.5 signal 150 102 1.5 1 a;3 carve 106 174 2.9 54;4.5 spark 106 160 1.8 24 a;5 beamSweep 150 92 4.0 164 150;6.4 spark 80 147 1.8 26 a;7 carve 106 174 3.2 54;8.5 spark 106 160 1.8 24 a;9 beamSweep 150 92 2.8 154 150;10.4 spark 80 147 1.8 26 a',
80:'night;0 glow 112 140 2.2 24 a;1 lampGlow 176 70 2.0 24 1;2.5 signal 176 80 1.5 1 a;3 lampGlow 176 70 2.9 24 1;4.5 signal 176 80 1.5 1 a;5 signal 60 112 2.3 16 p;6.5 glow 78 144 1.7 23 p;7 turtleEye 154 142 3.2 13;8.5 ripples 160 184 2.0 26;9 beamSweep 176 70 3.6 158 150;10.5 signal 176 80 1.5 1 a'
};
window.chessScore=function(canvas,n,cues){
  const c=canvas.getContext('2d'),{cue,ambient}=paint(c);
  const [light,...entries]=scenes[n].split(';');
  const actions=entries.map(row=>{
    const [k,name,x,y,seconds,...args]=row.split(' ');
    const i=Math.floor(+k),[,from,to]=cues[i];
    const start=(from+(to-from)*(+k-i))/100;
    return {name,start,x:+x,y:+y,duration:+seconds,
      args:args.map(v=>v in tint?tint[v]:isNaN(+v)?v:+v)}
  });
  const draw=t=>{
    c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
    c.clearRect(0,0,200,200);c.lineCap='round';c.lineJoin='round';
    ambient(light,t,n);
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
