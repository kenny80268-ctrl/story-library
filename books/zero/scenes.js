'use strict';
// All movement is evaluated in seconds on the narration timeline. No timers or network.
function createTheatre(canvas,atlas) {
  const c=canvas.getContext('2d'), tau=Math.PI*2, {sin,cos,exp,pow}=Math;
  const fit=n=>Math.max(0,Math.min(1,n));
  const ease=n=>fit(n)**2*(3-2*fit(n));
  const ramp=(t,a,b)=>ease((t-a)/(b-a));
  const span=(t,a,b,w=.5)=>ramp(t,a,a+w)*(1-ramp(t,b-w,b));
  const ink='#1b253a', brass='#f6c76f', light='#fff5c7', ice='#c4f5ff';
  const path=d=>new Path2D(d);
  function paint(fill,stroke,w=.65,p) {
    if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;p?c.stroke(p):c.stroke()}
  }
  function draw(d,f,s,w){paint(f,s,w,path(d))}
  function oval(x,y,w,h,f,s,b,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,tau);paint(f,s,b)}
  function line(x,y,X,Y,s,w=.7){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,s,w)}
  function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
  function type(str,x,y,size,f=ink,weight=700){c.font=weight+' '+size+'px "PingFang TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif';c.textAlign='center';c.fillStyle=f;c.fillText(str,x,y)}
  function layer(x,y,ang=0,k=1,alpha=1){c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);c.globalAlpha*=fit(alpha)}
  function done(){c.restore()}
  function grad(x,y,X,Y,...cols){const g=c.createLinearGradient(x,y,X,Y);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
  function lightAt(x,y,r,col,alpha=1){
    if(alpha<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
    layer(x,y,0,1,alpha);c.globalCompositeOperation='lighter';rect(-r,-r,r*2,r*2,g);done()
  }
  function star(x,y,r,a=1,col=light){
    if(r<=0||a<=0)return;
    layer(x,y,0,r,a);draw('M0 -1 Q.09 -.08 .78 0 Q.09 .08 0 1 Q-.09 .08 -.78 0 Q-.09 -.08 0 -1',col);done()
  }
  function stars(x,y,r,t,opacity=1){
    for(let i=0;i<8;i++){
      let f=(i*.531+t*.66)%1, a=i*2.4;
      star(x+cos(a)*r*(.5+.6*f),y+sin(a)*r*.64-8*f, (2+i%5)*sin(f*3.14),opacity*sin(f*3.14))
    }
  }
  function frame(n){
    const x=Math.round(n*(atlas.naturalWidth||atlas.width)/5), end=Math.round((n+1)*(atlas.naturalWidth||atlas.width)/5);
    c.drawImage(atlas,x+2,2,end-x-4,252,0,0,307.2,256)
  }
  function rain(t,n,wind=0){
    for(let i=1;i<=n;i++){
      const k=(i*47%103)/102, q=(t*(.49+1.08*k)+i*.618033)%1;
      let y=q*302-28,x=(i*31.358+cos(i)*38+410-.055*y+wind*sin(t+i))%330-10;
      line(x,y,x-.35-.84*k,y+3+15*k,'rgba(211,241,255,'+(.13+.36*k)+')',.28+.5*k)
    }
  }
  function ripple(x,y,t,size=1,col=ice){
    if(t<=0||t>1.55)return;
    for(let i=0;i<3;i++){
      let f=(t-i*.17)/1.2;if(f<=0||f>1)continue;
      layer(x,y,0,size,.95*(1-f));oval(0,0,1+34*f**.65,1+6*f,null,col,1-.8*f);done()
    }
    if(t<.57)for(let i=0;i<10;i++){
      const u=t/.57, dir=i%2?-1:1;
      layer(x+dir*u*(14+3*i)*size,y-(32+i*5)*u*(1-u)*size,.55*dir,size,1-u);
      oval(0,0,.9,2.2,col);done()
    }
  }
  function drop(x,y,t){
    if(t>-.88&&t<0){
      const v=(1+t/.88)**2;
      layer(x,y*v,0,1,v+.32);
      draw('M0 -15 C-1 -6 -9 1 0 2 C9 1 1 -6 0 -15','#84d9faad',ice,.7);
      oval(-1.3,-1.7,.68,1.5,'white');done()
    }
    ripple(x,y,t,1.13)
  }
  function boot(x,y,rot){
    layer(x,y,rot);
    draw('M-11 -30 L8 -30 L9 -13 Q10 -10 19 -9 Q26 -8 24 -1 L-11 -1 Z',grad(-10,0,21,0,'#b25921','#ffcc54','#e38a27'),ink,1.25);
    draw('M-13 -31 L10 -31 L10 -27 L-13 -27 Z M-12 -3 Q5 -1 25 -4 L24 .5 Q11 4 0 1 L-1 0 L-2 2 L-12 2Z','#174356',ink,1.1);
    draw('M-5 -24 L-5 -13 M13 -7 L17 -7',null,'#fff8b2',1.65);
    line(-10,-19,8,-19,'#ffedab',2);done()
  }
  function cat(x,y,s,angle){
    layer(x,y,angle,s);
    const coat=grad(-22,-30,14,0,'#ffdfa5','#f5a03c','#b9481d');
    draw('M-26 -8 Q-30 -18 -25 -36 Q-21 -36 -10 -26 Q-1 -29 9 -27 Q21 -37 25 -36 Q28 -25 25 -13 Q30 -3 20 4 Q0 18 -21 5 Z',coat,'#642f24',1.1);
    draw('M-23 -22 L-23 -31 L-15 -25 Z M23 -22 L23 -32 L14 -25 Z','#ad4932');
    draw('M-8 -26 L-6 -20 L-12 -25 M-3 -27 L0 -18 L3 -27 M10 -26 L6 -20 L14 -27 M-26 -8 L-17 -6 L-25 -4 M25 -9 L17 -6 L25 -4','#9a411c');
    oval(0,1,14,8,'#ffe5b7');draw('M-3 -4 Q0 -6 3 -4 L0 -1Z',ink);
    draw('M-15 -9 Q-11 -12 -7 -10 M7 -10 Q11 -12 15 -9 M-4 1 Q-2 2 0 -1 Q2 2 4 1',null,ink,1.25);
    for(let i=-1;i<2;i++)for(let a of [-1,1])line(a*12,0+i*1.8,a*34,1+i*5,'#fff6dc',.65);
    done()
  }
  function first(t){
    lightAt(92,25,38,'#ffbb54',.28+.08*sin(t*3));
    rain(t,77);
    for(let i=0;i<5;i++)ripple(245+(i*13)%57,185+(i*25)%72,((t+i*.48)%1.95),.26);
    let a=span(t,4.3,14.95,.68);
    if(a>0){
      layer(0,44*(1-a),0,1,a);
      rect(0,164,308,99,grad(0,164,0,250,'#09243700','#0a2c48d9','#164963fa'));
      for(let i=0;i<20;i++){
        let x=(i*43.7)%302+1.5*sin(t*2+i);line(x,208+(i*7)%47,x+11+(i%4)*4,208+(i*7)%47,'#96cee440',.65)
      }
      let left=ramp(t,10.02,10.64),right=ramp(t,9.66,10.27);
      for(let n of [0,1]){
        let u=n?right:left, x=90+47*n+72*u,b=sin(u*3.14159);
        oval(x+5,234,24,3.6,'#061728ab');boot(x,232-13*b,b*.21)
      }
      drop(94,224,t-8.32);drop(218,224,t-11.83);
      if(t>8.3&&t<9.34)star(94,218,8*sin((t-8.3)*3),.96);
      if(t>11.83&&t<13)star(217,218,9*sin((t-11.83)*2.7),.96);
      done()
    }
    if(t>14.9&&t<21.9){
      for(let i=0;i<4;i++){
        const q=(t*1.5+i*.25)%1;
        layer(162,132,0,1,.86*sin(q*3.14)*(span(t,14.9,18.6,.25)+span(t,19.18,21.9,.22)));
        c.beginPath();c.arc(0,0,6+q*26,-.48,.36);paint(null,'#ffe998',1.6-q*.8);done()
      }
    }
    a=ramp(t,24.25,24.96);
    if(a>0){cat(261,298-54*a+sin(t*4)*1.4,1.05,.14*sin(t*2.1));stars(260,220,33,t,a)}
  }
  function buoy(x,y,r,t,a){
    layer(x,y,-.22*exp(-t*.48)*sin(t*5),r/33,a);
    line(0,-184,0,-31,'#382821',2.5);line(-.6,-184,-.6,-31,'#f1cc96',.85);
    oval(0,0,35,35,null,'#f8e2b1',1.1);
    oval(0,0,27,27,null,'#572725',13);
    oval(0,0,27,27,null,grad(-24,-10,20,28,'#ff9d60','#dd4929','#9d2919'),11);
    for(let i=0;i<4;i++){
      c.rotate(tau/4);c.beginPath();c.arc(0,0,27,-.25,.25);c.lineCap='butt';paint(null,'#fff2d2',10.9);
      line(32,0,35,0,'#fff1d2',2.1);c.beginPath();c.arc(0,0,30,.33,.98);paint(null,'#ffda9b',.9)
    }
    done()
  }
  // In this spread the atlas has four cells. Draw only on the transparent
  // layer; the registered photograph of the train stays in the reader.
  function second(t){
    rain(t,54);
    const tick=span(t,2,7.85,.4),sign=span(t,7.81,11.72,.42);
    layer(259,48,0,1,tick);c.scale(1,.832);c.rotate(t*tau/60);
    line(0,5,0,-23,'#992707',1);oval(0,0,2,2,brass);done();
    if(sign){
      layer(-86+158*sign,76,-.05,1,sign);
      draw('M-58 -15 H58 V15 H-58 Z','#12426b','#bedcf2',1.1);
      type('第一月台',10,5,13,'#fff7dc');draw('M-45 0 H-25 M-39 -6 L-45 0 L-39 6',null,'white',2);
      done()
    }
    stars(55,97,34,t,span(t,11.73,15.1));
    const go=ramp(t,14.38,16.65), x=175+7*go,y=90+4*go;
    if(go){
      layer(x,y,0,1+go*.23);c.translate(-175,-90);
      c.clip(path('M111 118 L150 95 L151 91 L159 87 Q166 73 179 76 L192 83 L202 96 L202 138 L185 146 L156 138 L123 132Z'));
      const {x:X,y:Y,w,h}=window.zeroPlates.geometry(2);
      const W=atlas.naturalWidth||atlas.width,H=atlas.naturalHeight||atlas.height;
      c.drawImage(atlas,X*W,Y*H,w*W,h*H,0,0,307.2,256);done();
      for(let m=0;m<9;m++){
        const X=111+12*m+5*sin(t+m),Y=132+1.8*m,g=c.createRadialGradient(X,Y,0,X,Y,19);
        g.addColorStop(0,'#98b5d17a');g.addColorStop(1,'#53739900');
        rect(X-19,Y-19,38,38,g)
      }
    }
    const beam=ramp(t,16.65,18.01)*(1-.52*ramp(t,19.52,21.64));
    lightAt(x,y,24+beam*32,'#ffb138',.25+.72*beam+.12*sin(t*3));
    if(beam){
      layer(0,0,0,1,beam);
      draw('M182 94 L44 86 Q55 98 42 114 L91 204 Q122 226 160 205 L72 98 Z',grad(179,94,101,211,'#fffbeeb8','#ffdc5922','#ffdc5966'));
      lightAt(55,99,37,'#ffd978',.68);lightAt(128,204,51,'#ffcd57',.46);done()
    }
    const a=ramp(t,18.94,20.56);
    if(a){
      layer(128,203,-.07,1,a);
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(0,0,31,20,0,-tau/4,-tau/4+(tau-.0001)*a);
        paint(null,['#b35709b3','#ffb017','#ffffc9'][i],[8,4.5,1.8][i])
      }
      for(let i=0;i<9;i++){let v=t*.9+i*.698;star(31*cos(v),20*sin(v),3.2+sin(v*4+t)*2)}
      done();ripple(128,222,t-20.18,1.25,brass)
    }
  }
  function ticket(t){
    const k=ramp(t,5.28,6.76), out=ramp(t,17.79,18.97),flip=ramp(t,9.24,10.16);
    if(!k||out===1)return;
    layer(229-74*k,82+121*k+115*out,-.6+.56*k+.02*sin(t*2)-out*.25,.16+.84*k,k*(1-out));
    c.scale(.04+.96*Math.abs(cos(flip*Math.PI)),1);
    const shape='M-106 -40 H106 V-31 C74 -37 74 0 106 -5 V40 H-106Z';
    const p=path(shape);
    c.fillStyle=grad(-96,-40,100,45,'#87d4e8','#30628a','#073052');
    c.shadowColor='#001124bd';c.shadowBlur=7;c.shadowOffsetY=6;c.fill(p,'evenodd');c.shadowBlur=0;c.shadowOffsetY=0;
    draw(shape,null,'#ffedba',1.1);
    draw('M-101 -35 H87 M101 1 V35 H-101 V-35',null,'#cbeef5',.72);
    c.setLineDash([2,2]);line(67,-34,67,34,'#e6f7fc',.75);c.setLineDash([]);

    type('07',85,14,12,light);type('18',85,28,12,light);

    type('第 零 號 月 台',1,-19,8.3,'#ffefc2');star(-37,-22,3);star(39,-22,3);
    line(-58,-12,54,-12,'#d6f3ff99',.65);
    if(flip<.5){
      type('單 程 車 票',-15,14,17,'#fffcdb');
    }else{
      let f=ramp(t,10.02,11.1);
      layer(-14,7,0,1,f);
      type('寫在藍面，帶到明天。',0,4,15.5,'#f6fbff');done();
      let x=-93+159*ramp(t,11.91,14.04);
      if(t>=11.91&&t<14.05){star(x,12,8);lightAt(x,11,11,ice,.84)}
    }
    line(-91,21,52,21,'#d6f3ff91',.55);
    type('Nº  000  •  0718',-18,31,6.5,'#d9f5ff');
    if(t>7.15&&t<9.31){stars(92,-17,17,t,span(t,7.15,9.31));lightAt(92,-18,22,brass,.48)}
    done()
  }
  function third(t){
    let k=span(t,2.58,6.1,.79);
    rain(t,24);
    lightAt(223,80,45,ice,k*.45);
    stars(226,79,42,t,k);
    ticket(t);
    let a=ramp(t,18.75,19.7);
    if(a){
      layer(0,0,0,1,a);
      rect(0,0,308,256,grad(0,0,300,0,'#0d203caa','#ecac2900','#ffce5944'));
      const x=306-a*52;
      rect(x,0,310-x,256,grad(x,0,307,0,'#fff6c2bd','#ffc25478','#fff8ca35'));
      line(x,0,x,256,'#fff9c9',2);
      for(let i=0;i<19;i++)star(x+23+25*sin(i*4+t),((i*37+560-14*t)%260),i%3+1,.75);
      done()
    }
    if(t>20.1){
      const v=fit((t-20.1)/1.88),x=-64+442*v*v;
      layer(x,244-17*Math.abs(sin(v*10))-26*v,0,.78,1);
      const sw=11*sin(t*11);c.beginPath();c.moveTo(-22,12);c.bezierCurveTo(-73,0,-51,-35,-81,-33+sw);paint(null,'#72301a',13);paint(null,'#e69137',10);
      oval(-16,11,35,18,'#dd772d');
      for(let i=0;i<2;i++){const z=sin(t*16+i*3);line(-32+i*35,18,-35+i*39+z*19,29,'#ffc76f',8)}
      cat(12,0,.86,.12);done()
    }
  }
  function bell(x,y,t){
    const q=Math.max(t-15.26,0), a=q?1.28*sin(q*11.5)*exp(-1.44*q):.07*sin(t*3);
    layer(x,y,a,1+.38*span(t,15.13,16.86,.31),1);
    oval(0,3,2.5,3,null,brass,1.36);
    oval(0,14,11.15,11,grad(-11,14,11,14,'#72411d','#f0a83d','#ffe99e','#a46621','#7b4116'),'#643416',.7);
    draw('M-11 12 Q0 15 11 12',null,'#4c2d18',1.9);draw('M-11 11 Q0 14 11 11',null,light,.82);
    oval(-3.5,18,1.95,2.1,'#562f15');line(-3.5,18,-4,23,'#562f15',1.3);oval(-4,8,2.7,1.5,'#fffbe2',null,0,-.4);
    done();
    if(q>0&&q<1.92){
      for(let i=0;i<3;i++){
        const f=(q-i*.31)/1.14;
        if(f<0||f>1)continue;
        layer(x,y+12,0,1,1-f);
        for(let n of [0,Math.PI]){c.beginPath();c.arc(0,0,16+27*f,n-.68,n+.68);paint(null,light,2-f)}
        done()
      }
      stars(x,y+11,32,t,span(q,0,1.92,.3))
    }
  }
  function fourth(t){
    const run=span(t,4.69,9.54,.5);
    if(run)for(let i=0;i<18;i++){
      let x=(i*71+5000-t*(330+i*11))%453;
      layer(x,32+i*13,0,1,run*.71);line(0,0,i%4*16+11,-1.5,'#ffedbd',i%3*.39+.35);done()
    }
    for(let i=0;i<21;i++){
      let dt=(t-4.62-i*.17)/1.01;
      if(dt<=0||dt>1)continue;
      layer(228+dt*(i%2?-1:1)*(26+i*6),166+77*dt-(i%5*23+110)*dt*(1-dt),i+9*dt,1,1-dt**4);
      oval(0,0,1.8,3.65,'#fff1cd','#946541',.36);done()
    }
    for(let n=0;n<2;n++){
      let a=span(t,n?11.14:9.41,n?12.93:11.02,.15);
      if(!a)continue;
      layer(57+n*12,198+n*10,n?.085:-.1,.79+.21*a,a);
      draw('M-40 -20 Q-48 -19 -48 -10 V9 Q-48 18 -40 18 H-28 L-32 30 L-12 18 H35 Q43 18 43 9 V-10 Q43 -20 35 -20 Z','#fff3d4','#602f22',1.6);
      type(n?'飯糰！':'回來！',0,7,20,'#8b361f',800);
      done()
    }
    oval(176,181,11,11,'#422e20');
    bell(176,166,t);
    let stop=span(t,13,14.55,.24);
    if(stop)for(let i=0;i<3;i++){
      layer(271,65,-1+i*.55,1,stop);draw('M0 0 L13 -5 L15 -1 Z',light);done()
    }
    stars(178,180,36,t,span(t,18.55,20.32));
    let f=fit((t-20.79)/2.06);
    if(f>0&&f<1){
      layer(230-119*f,182-48*sin(f*Math.PI)+86*f,6*f,1,span(f,0,1,.16));
      draw('M-11 -16 L7 -15 L11 -1 L7 13 L-9 15 L-8 2Z',grad(-9,0,11,7,'#092219','#506141','#162b25'),'#1a281e');
      draw('M-8 -9 L5 -12 M-5 -4 L6 -6 M-6 7 L4 3',null,'#819266',.69);
      done()
    }
  }
  function fifth(t){
    let travel=ramp(t,0,12.4);
    for(let i=1;i<=58;i++){
      let x=(i*33.556+3*t)%169+137,y=143+(i*87.72)%112;
      if(x<216&&(y<200||x<179))continue;
      const a=(.5+.49*sin(i*71+t*2.85))**2;
      layer(x,y+1.4*sin(t*2+i),-.11,1,a*.92);
      line(-3,0,3+i%4,0,y<150?light:ice,.67);
      if(i%5===0)star(0,0,2+i%4,.88);done()
    }
    lightAt(249,115,51,'#ffb154',.17+.08*sin(t*.92));
    if(travel>0){
      layer(40-travel*77,186+20*travel,0,1+.52*travel);
      c.translate(-40,-186);
      c.clip(path('M34 188 L34 160 Q36 150 46 150 L144 141 L152 143 L152 160 L55 190Z'));
      frame(4);done()
    }
    if(t<9.23)return;
    let a=ramp(t,9.23,10.02);
    layer(154,9+56*a,-.026,1,a);
    const map='M-122 -31 H122 V31 H-122Z';
    c.shadowColor='#0009';c.shadowBlur=12;c.shadowOffsetY=5;
    draw(map,'#f8eed5','#a36532',.8);c.shadowBlur=0;c.shadowOffsetY=0;
    draw('M-118 -27 H118 V27 H-118 Z',null,'#b18e54',.55);
    for(let i=-2;i<=2;i++){
      line(i*42,-26,i*42,26,'#a7834638',.55)
    }
    let f=ramp(t,10.38,13.32);
    type('這裡',-86,-8,11);type('學園前',86,-8,11);
    if(f>0)line(-85,8,-85+170*f,8,'#1565a0',3);
    for(let x of [-86,86])oval(x,8,4,4,'#fff6cf','#174463',2);
    let z=ramp(t,14.46,17.65);
    if(t>14.46){
      layer(-85+85*z,8,0,1,span(t,14.46,19.23,.48));
      lightAt(0,0,11,brass,.87);
      draw('M1 45 L-6 36 L-14 26 Q-16 20 -11 21 L-5 26 L-5 6 C-5 -1 3 -1 3 6 L4 15 Q7 11 11 16 Q16 14 18 19 Q26 18 24 29 L20 46Z',grad(-11,16,23,28,'#ffe2ae','#ed9b61'),'#975534',1);
      draw('M4 14 L4 21 M11 16 L11 22 M18 18 L18 25',null,'#b26a47',.85);
      done()
    }
    if(t>18.6){
      let v=ramp(t,18.6,19.75);
      layer(0,8,0,v,v);
      oval(0,0,5.1,5.1,'#855e3b','#fff9d8',1.2);
      oval(0,-1,4,3.55,grad(0,-5,0,3,'#091630','#b89667'));
      oval(0,0,8+2*sin(5*t),8+2*sin(5*t),null,'#c56820',1.28);
      stars(0,0,24,t,.95);done()
    }
    done()
  }

  // The subsequent carriages share props. Their locations and strokes are
  // separately scored against the words on each page, in the key below.
  function sparkle(x,y,t,r=28){
    lightAt(x,y,r,'#ffbc4b',.32+.15*cos(4*t));
    stars(x,y,r,t);star(x,y,5+4*sin(t*5))
  }
  function hull(x,y,k,white,t){
    layer(x,y+1.6*sin(t*3),.065*sin(t*2),k);
    oval(0,4,36,4,'#152c4838');
    const colors=white?['#fef4da','#eee0b8','#b6afb4']:['#ff9771','#da4934','#98332e'];
    const edge=white?'#e2d3aa':'#82241f';
    draw('M-32 -14 L0 -6 L32 -14 L20 2 L-20 2Z',colors[2],edge,.7);
    draw('M-14 -6 L0 -27 L15 -4 L0 1Z',colors[0],edge,.6);
    draw('M0 -27 L14 -4 L0 0 Z',colors[1]);
    draw('M-32 -14 L0 -3 L32 -14 L20 2 L-20 2Z',grad(-30,0,17,6,...colors),edge,.7);
    draw('M-31 -14 L0 -3 L31 -14 M0 -3 L0 1',null,'#fff1c6',.83);done()
  }
  function money(x,y,s,t){
    layer(x,y,t*.46,s);
    c.scale(.7+.3*cos(4*t),1);
    oval(0,2,13,13,'#643819',ink,1);oval(0,0,13,13,grad(-13,-8,10,10,'#ffeba1','#d88d38','#fcd572'),'#8c5021',.8);
    oval(0,0,10,10,null,'#fff5b9',.86);
    for(let i=0;i<8;i++){c.rotate(tau/8);oval(0,-5,1.3,3,'#b06b2b','#fce2a4',.33)}
    oval(0,0,2.7,2.7,light);star(9,-8,3+2.8*sin(6*t));done()
  }
  function watch(x,y,t,d,exact=false){
    layer(x,y,exact?0:.1,1);
    oval(0,0,28,28,grad(0,-26,0,26,'#ffefcd','#ceaa73'),'#603f2c',2.2);
    oval(0,0,25,25,null,'#fffae4',1);
    for(let i=0;i<12;i++){c.rotate(tau/12);line(0,-21,0,-24,ink,1.3)}
    const minute=Number(d||17);
    layer(0,0,(7+minute/60)*tau/12);line(0,3,0,-13,ink,2.4);done();
    layer(0,0,(minute+(exact?0:30-minute)*(1-ramp(t,.08,1.58)))*tau/60);line(0,3,0,-20,ink,1.8);done();
    layer(0,0,t*tau/3);line(0,5,0,-22,'#b52c2e',.9);done();
    oval(0,0,2.1,2.1,brass,ink,.7);done()
  }
  function flag(x,y,t,f,k){
    const w=sin(t*6);
    layer(x,y,.5*sin(f*6.28)-.28,k);
    line(0,3,0,-68,'#774322',3.5);line(-.6,3,-.6,-68,'#ffebb5',1.2);oval(0,-68,2,2,brass);
    c.beginPath();
    for(let i=0;i<=52;i++){
      let b=i/52,dy=(4+4*b)*sin(t*6-b*7.1)*b;
      c.lineTo(i,-65+dy+b*3)
    }
    for(let i=52;i>=0;i--){
      let b=i/52,dy=(4+4*b)*sin(t*6-b*7.1+.36)*b;
      c.lineTo(i,-36+dy-b*3)
    }
    c.closePath();paint(grad(0,0,52,0,'#ffd86e','#e89122','#ffe590','#f19d18','#ffe689'),'#ffedaf',.85);
    line(4,-62,4,-39,'#c88a2a',.7);done()
  }
  function stamp(x,y,s,f){
    const w=Math.max(46,s.length*14+15);
    layer(x,y,-.12,1+Math.pow(1-fit(f*4),2)*.7);
    rect(-w/2-1,-16,w+2,32,'#fff5dfe8');
    c.strokeStyle='#ac3931';c.lineWidth=1.8;c.strokeRect(-w/2,-15,w,30);
    c.lineWidth=.5;c.strokeRect(-w/2+3,-12,w-6,24);
    type(s,0,5.5,13,'#ad2924');done()
  }
  function slip(x,y,t,f,s,cream=false){
    let w=Math.max(80,s.length*14+36),l=-w/2;
    layer(x,y+11*(1-ramp(f,0,.2)),-.055+.018*sin(t*2),1);
    rect(l-2,-16,w+4,40,'#00162655');
    rect(l,-19,w,38,cream?'#fbefd1':grad(l,-18,-l,14,'#277995','#113953'));
    c.strokeStyle=cream?'#b57f46':'#f2cd80';c.lineWidth=.9;c.strokeRect(l+3,-16,w-6,32);
    if(!cream){for(let j of [-1,1])oval(j*(w/2),0,3,3,'#312e2d')}
    const count=fit((f-.08)/.58),dx=Math.min(s.length*14,w-17);
    layer(-dx/2,0);rect(0,11,dx*count,.48,cream?'#aa7345':brass);
    c.beginPath();c.rect(-3,-14,6+dx*count,29);c.clip();
    type(s,dx/2,5,13,cream?'#24506a':'#fffae0');done();
    if(count<1)star((count-.5)*dx,9,4.5);done()
  }
  function envelope(x,y,t,k,open){
    layer(x,y,.08*sin(t*3)-.09,k);
    rect(-29,-17,58,36,'#812f2a');rect(-28,-16,56,34,'#b63b2f');
    draw('M-28 -16 L0 5 L28 -16Z','#8e251f','#f9a867',.6);
    if(open){
      layer(0,-16);c.scale(1,-open);draw('M-28 0 L0 21 L28 0Z','#da654b','#ffc297',.6);done();
      rect(-24,-17-18*open,48,25,'#ffefc5');
      for(let i=0;i<3;i++)line(-18,-12-18*open+5*i,14-i*3,-12-18*open+5*i,'#ba8546',.72)
    }
    draw('M-28 -15 L0 4 L28 -15 L28 18 H-28Z','#be372b','#f3a56b',.6);
    draw('M-28 18 L-4 0 Q0 -2 4 0 L28 18','#db5336','#f6a362',.8);
    oval(0,3,6,6,'#a66a32','#ffdc86',1);star(0,3,4);done()
  }
  function sound(x,y,t,s,colour=light){
    for(let j=0;j<3;j++){
      const f=(t*1.2+j/3)%1;
      layer(x,y,0,s,(1-f)**.8);
      for(const a of [0,3.14]){c.beginPath();c.arc(0,0,11+f*26,a-.63,a+.63);paint(null,colour,2.2-f)}
      done()
    }
  }
  function rhythm(x,y,u,seq){
    const nr=seq.length;
    let total=0;
    for(let i=0;i<nr;i++)total+=seq[i]==='L'?2.1:1;
    const beat=fit(u*1.19)*total;
    let at=0;
    layer(x,y);
    for(let i=0;i<nr;i++){
      const v=seq[i]==='L'?2.1:1,q=(beat-at)/v,xx=(at+v/2-total*.5)*24;
      const w=v>1?17:5;
      oval(xx,0,w+2,7,'#14324b99','#fff3c399',.7);
      if(q>0){
        oval(xx,0,w,4.8,v>1?brass:ice);
        if(q<1){lightAt(xx,0,23,brass,sin(q*3.14));oval(xx,0,w+q*9,6+q*9,null,light,1.35-q)}
      }
      at+=v
    }
    done()
  }
  function stroke(d,x,y,f,col,scale=1){
    layer(x,y,0,scale);
    c.beginPath();c.rect(-95,-54,190*fit(f*1.36),108);c.clip();
    draw(d,null,'#183a5d92',4.7);draw(d,null,col,2.05);done()
  }
  function action([a,kind,x,y,d,arg],t){
    const z=t-a,f=z/d;
    if(z<=0||f>=1)return;
    const hold=['letter','six','flying','sink','standing','strike','beamRed','catWait','release'].includes(kind);
    const s=kind==='release'||kind==='conduct'?1:hold?ramp(z,0,.12):span(z,0,d,Math.min(.37,d*.22)),u=ramp(f,.06,.85);
    layer(0,0,0,1,s);
    switch(kind){
      case 'six':case 'letter':{
        c.save();c.scale(307.2/600,256/600);
        if(kind==='six')window.zeroPlates.scratches(c,6*ramp(z,.6,4.1));
        else window.zeroPlates.letter(c,ramp(z,0,2.6));
        c.restore();break
      }
      case 'conch':{
        // The full shell is already in the drawing. Follow the mouth and
        // trace its spiralling ridges with light, without adding a new prop.
        if(arg==='down'){
          const q=1.1*tau*.5*u-.4;
          c.beginPath();c.arc(x,y,29,-.4,q);paint(null,'#ffe6a4',1.7);
          const tx=x+29*cos(q),ty=y+29*sin(q);
          layer(tx,ty,q);draw('M-4 -3 L0 5 L4 -3Z',light);star(0,0,4);done()
        }else{
          const a=arg==='ear' ? .74:-.64;
          layer(x,y,a);
          for(let j=0;j<6;j++){
            const v=ramp(u,j*.137,.14+j*.137);
            if(v){
              c.beginPath();c.ellipse(-27+8*j,0,3+1.55*j,4+1.14*j,-.07,Math.PI,Math.PI+v*3.1);
              paint(null,'#ffdc8499',1)
            }
          }
          star(-27+48*u,-6,5+2*sin(z*6));lightAt(18,0,22,'#ffb341',.42*u);done()
        }
        break
      }
      case 'flying':{
        // Leave the steamer only after the cart refuses to move.
        const p=ramp(z,.45,2.52),bounce=fit((z-2.52)/.46);
        const X=x+(231-x)*p,Y=y+(31-y)*p-42*p*(1-p)-4*sin(Math.PI*bounce);
        layer(X,Y,.46*sin(p*Math.PI)*cos(7*p),1);
        c.scale(1+.09*sin(Math.PI*bounce),1-.15*sin(Math.PI*bounce));
        oval(0,10,16,3,'#38261766');
        oval(0,0,16,12,grad(0,-12,0,12,'#fff9de','#ffe0a8','#d69551'),'#925c36',.7);
        for(let j=-2;j<=2;j++)line(0,-10,j*4,-4,'#d0945b',.81);
        done();if(z>2.52)stars(X,Y,23,z,1-bounce);break
      }
      case 'strike':{
        // The offset is the measured distance from 阿澈才 to 噹.
        const contact=+arg,p=ramp(z,0,contact),v=ramp(z,contact,contact+.67);
        layer(x,y,0,1);
        oval(0,23,59,22,grad(-60,0,56,25,'#513927','#a8c6d3','#364557','#b48b59'),'#182538',1);
        oval(0,10,60,14,'#364557','#e6b67a',2);
        oval(0,11,56,11,grad(0,0,0,25,'#182538','#7fb9da','#254b61'),'#eff9ff',1);
        money(-24+20*p,-54+39*p-8*v,.88,1.7*p);
        if(z>=contact){lightAt(-4,-3,24,brass,1-v);ripple(-4,6,z-contact,1.24)}
        done();break
      }
      case 'sink':{
        const b=fit(z/Number(arg))**2;
        if(b<1)money(x,y-127*(1-b),1.09,z);
        else ripple(x,y,z-Number(arg),1.5);
        break
      }
      case 'conduct':{
        // Rotate the painted spoon around the index finger, in the square
        // illustration's own coordinates. Keep the handle under the thumb.
        const {x:X,y:Y,w,h}=window.zeroPlates.geometry(48);
        const W=atlas.naturalWidth||atlas.width,H=atlas.naturalHeight||atlas.height;
        const down=arg==='up' ? .35*(1-ramp(f,0,.3)):arg==='rest'?1.57+(2.02-1.57)*(1-ramp(f,0,.13)):2.02*ramp(f,0,.31);
        const turn=arg==='up'?down:Math.max(0,down-.547);
        layer(0,0);c.scale(307.2/365,256/365);
        const clip=path('M177 46 L183 49 L193 35 Q208 29 212 10 Q210 -1 198 4 Q184 12 184 28 Z');
        function sample(dx){
          c.save();c.clip(clip);
          c.drawImage(atlas,X*W,Y*H,w*W,h*H,dx,0,365,365);c.restore()
        }
        sample(37);c.translate(180,48);c.rotate(turn);c.translate(-180,-48);sample(0);
        star(197,19,3+1.7*sin(z*5),.85);done();break
      }
      case 'cord':{
        const tip=ramp(f,0,.44);
        layer(x,0);
        line(0,0,0,y*tip,'#fece83b3',1.45);star(0,y*tip,5);
        if(tip>.94){lightAt(0,y+8,20,'#ffbf64',.43);stars(0,y+6,13,z,.72)}
        done();break
      }
      case 'chime':watch(x,y,z,arg,true);break;
      case 'beamRed':{
        lightAt(x,y,34,'#ff381f',.81);oval(x,y,10,10,'#e42913',brass,.8);
        oval(x-1,y-1,7,7,'#ff6542');oval(x-3,y-3,3,3,light);break
      }

      case 'glow':sparkle(x,y,z,Number(arg)||25);break;
      case 'silver':stars(x,y,41,z);star(x+55*(u-.5),y-4,9);break;
      case 'arc':sound(x,y,z,Number(arg)||1);break;
      case 'ring':for(let i=0;i<3;i++)ripple(x,y,z-i*.58,1.1);break;
      case 'tap':for(let i=0;i<3;i++)ripple(x,y,z-i*.42,.64,light);break;
      case 'coin':money(x,y-6*sin(f*3.14),1.1,z);break;
      case 'fall':{
        const b=fit(z/Math.min(1.1,d*.52))**2;
        if(b<1)money(x,y-84*(1-b),1,z);
        ripple(x,y,z-Math.min(1.1,d*.52),1.3);
        break
      }
      case 'drip':drop(x,y,z-1.03);break;
      case 'boat':case 'white':hull(x+64*(u-.5),y,1,kind==='white',z);break;
      case 'pair':{
        let g=arg==='away'?1-u:u;
        const l=80-g*48;
        oval(x,y+3,96,14,null,'#e1faffaa',.85);
        hull(x-l,y+2*sin(z),.88,false,z);hull(x+l,y-4,.88,true,z+.38);
        break
      }
      case 'time':watch(x,y,z,arg);break;
      case 'bell':bell(x,y,15.26+z);sound(x,y+12,z,1);break;
      case 'flag':flag(x,y,z,u,1);break;
      case 'signal':rhythm(x,y,f,arg||'SSL');break;
      case 'dot':{
        const n=Number(arg)||1;
        oval(x,y,15,15,'#1c354de3',brass,1.2);
        type('一二三'[n-1],x,y+5,15,'#fffad7');oval(x,y,16+8*f,16+8*f,null,'#fff2c77f',1);break
      }
      case 'red':lightAt(x,y,29,'#ff381f',.76);oval(x,y,7,7,'#f33523',light,1);oval(x-2,y-3,2,1.8,'#ffdfc1');break;
      case 'note':case 'ink':slip(x,y,z,f,arg,kind==='ink');break;
      case 'seal':stamp(x,y,arg,f);break;
      case 'mail':envelope(x+21*sin(f*3.14),y+30-30*u,z,1.2,ramp(f,.26,.65));break;
      case 'post':for(let i=0;i<8;i++){
        const v=(z*.42+i*.165)%1;layer(x+(i*103%228)-114,y+180-v*243,.45*sin(i+z*3),.48+i%3*.07,sin(v*3.14));
        envelope(0,0,z,1,0);done()
      }break;
      case 'steam':for(let j=0;j<5;j++){
        const v=(z*.45+j*.2)%1;
        layer(x+(j-2)*9,y-v*32,0,1,sin(v*3.14)*.8);
        c.beginPath();for(let i=0;i<22;i++)c.lineTo(sin(i*.32+j+z*3)*(1+i*.14),-i*1.6);
        paint(null,grad(0,0,0,-36,'#ffffff00','#fff9dcaa','#ffffff00'),3.9);done()
      }break;
      case 'beam':{
        layer(x,y,-.35+.7*u);
        draw('M-3 0 L-27 116 L27 116 L3 0Z',grad(0,0,0,116,'#fff7bbbf','#ffd97000'));done();
        lightAt(x,y,36,'#ffc23e',.7);break
      }
      case 'rope':{
        const end=y+(arg==='hold'?30*u:32*sin(f*3.14)),dx=6*sin(z*3.6);
        c.beginPath();c.moveTo(x,-2);c.bezierCurveTo(x-dx*.48,y*.42,x+dx,y*.6,x+dx,end);
        paint(null,'#5e2020',4.8);paint(null,'#d03b29',3.4);
        c.setLineDash([1,3]);paint(null,'#ffba83',2);c.setLineDash([]);
        oval(x+dx,end+6,5,8,null,'#c73623',3);
        for(let j=0;j<7;j++)line(x+dx,end+12,x+dx+j*1.4-4,end+23,'#bd361b',1.7);
        break
      }
      case 'catWait':{
        const settle=ramp(z,0,.88);
        // As the cat lands, the last of the approaching tail leaves the foreground.
        const {x:X,y:Y,w,h}=window.zeroPlates.geometry(70);
        const W=atlas.naturalWidth||atlas.width,H=atlas.naturalHeight||atlas.height;
        layer(0,0,0,1,settle);
        c.beginPath();c.ellipse(153,249,28,38,.53,0,tau);c.clip();
        c.drawImage(atlas,(X+w*66/307.2)*W,(Y+h*201/256)*H,w*66/307.2*W,h*55/256*H,117,201,66,55);
        done();
        layer(x,y+137*(1-settle)-15*sin(settle*Math.PI),-.02+.035*sin(z),.95);
        const fur=grad(-26,-18,23,28,'#ffda91','#ed8737','#9b411f');
        oval(0,22,37,7,'#26132299');
        draw('M12 12 Q44 8 30 37 Q22 54 5 47 Q-4 43 -8 50',null,'#763219',12);
        draw('M12 12 Q44 8 30 37 Q22 54 5 47 Q-4 43 -8 50',null,'#eb8c3e',9);
        for(let j=0;j<3;j++)line(28+j,22+6*j,36-j,22+6*j,'#ad471b',3);
        oval(0,2,26,24,fur,'#6f381f',1);
        oval(0,4,16,19,'#ffe4b7');
        for(let j of [-1,1]){
          oval(13*j,19,10,6,'#ffd395','#864523',.8);
          for(let k=-1;k<2;k++)line(13*j+4*k,22,13*j+4*k,24,'#ad7039',.58)
        }
        cat(0,-20,1.05,.06*sin(z*2));done();break
      }
      case 'release':{
        // Hide only the coin in the painted hand. The water and fingertips stay still.
        const {x:X,y:Y,w,h}=window.zeroPlates.geometry(7);
        const W=atlas.naturalWidth||atlas.width,H=atlas.naturalHeight||atlas.height;
        layer(0,0);
        c.beginPath();c.ellipse(163,157,28,25,0,0,tau);c.clip();
        c.drawImage(atlas,(X+w*68/307.2)*W,(Y+h*127/256)*H,w*64/307.2*W,h*62/256*H,132,127,64,62);
        done();
        money(163,156+41*fit(z/1.7)**2,1.7,.22*z);
        break
      }

      case 'cat':cat(x,y+42*(1-s),1,.12*sin(z*3));break;
      case 'paw':for(let i=0;i<4;i++){
        layer(x+i*28,y+(i%2?6:-6),.87,.76,ramp(f,i*.18,i*.18+.09));
        oval(0,3,7,5,'#ffcb8b',ink,.7);
        for(let j=0;j<4;j++)oval(-7+4.7*j,-3-3*sin(j),2,2.8,'#ffd99c',ink,.55);
        done()
      }break;
      case 'wave':stroke('M-86 15 Q-71 13 -58 0 C-17 -43 1 -11 -12 -4 Q-19 0 -22 -7 Q-25 10 4 10 Q26 -13 32 2 Q34 7 29 9 Q48 14 56 3 Q74 -11 74 4 L86 11',x,y,f,ice,.87);break;
      case 'hook':stroke('M-35 -16 Q-34 41 -52 4 M14 -10 Q16 29 1 2 M-67 22 H30',x,y,f,light);break;
      case 'trace':for(let j=0;j<Number(arg||3);j++)line(x-32,y+6*j,x-32+64*fit(f*(+arg||3)*1.26-j),y+6*j-2,'#ffe5a1',1.68);break;
      case 'spoon':{
        layer(x,y,arg==='rest'?1.57*ramp(z,0,.85):.83*sin(z*3.8),1);
        const metal=grad(-9,0,9,0,'#916834','#ffc776','#fffad7','#dc9731','#824316');
        draw('M-2 -28 L-4 20 Q0 27 4 20 L2 -28Z',metal,'#6a452d',1);
        oval(0,-35,9.3,14,metal,'#85541e',.8);oval(-2,-37,4,9,null,'#fff9d5',.68);star(4,-42,4.5);done();break
      }
      case 'shell':{
        layer(x,y,-.45+.28*sin(t*3),1);
        for(let i=0;i<10;i++){layer(0,6,-1.05+i*.23);oval(0,-12,4,14,grad(-4,0,4,0,'#934522','#fff7a9','#ce7c2a'),'#93562d',.5);done()}
        oval(0,6,10,4,brass,ink,.5);star(10,-14,6);done();break
      }
      case 'bird':for(let j=0;j<3;j++){
        layer(x-72+148*u-j*17,y-33*u+11*j,.06,.8-j*.14);
        let q=-3+sin(z*7+j)*6;
        c.beginPath();c.moveTo(-12,q);c.quadraticCurveTo(-6,q-3,0,3);c.quadraticCurveTo(6,q-3,12,q);paint(null,'#fff6ce',1.85);done()
      }break;
      case 'route':{
        layer(x,y,-.04);rect(-92,-20,184,40,'#fff5dae6');
        line(-74,7,74,7,'#286391',2.5);
        for(let j of [-74,74])oval(j,7,4,4,'white',ink,1);
        oval(0,7,2+u*4,2+u*4,arg?'#e09d25':ink,light,1);
        if(arg){layer(0,7-18*u,0,u,u);type(arg,0,4,12);done()}
        done();break
      }
      case 'wheel':{
        layer(x,y,(arg==='stop'?1-(1-u)**3:z*.57)*tau,1,.9);
        for(let i=0;i<10;i++){c.rotate(tau/10);line(0,5,0,25,'#ffd583',1.25)}
        oval(0,0,26,26,null,'#ffe095',1.7);oval(0,0,6,6,'#bf6c2f',light,1);done();break
      }
      case 'wind':for(let i=0;i<10;i++){
        const q=(z*.75+i*.263)%1;
        layer(x+240*(q-.5),y-26+i*6,0,1,sin(q*3.14));
        line(-21,0,10,-3,'#fff2cfbd',.85);done()
      }break;
      case 'door':for(let j of [-1,1]){
        layer(x+u*74*j,y,0,1,1-u*.58);
        rect(-1,-87,2,174,grad(0,-87,0,87,'#ffe58a00','#ffeb9d','#fff19100'));
        lightAt(0,0,44,brass,.52);done()
      }break;
      case 'swirl':for(let i=0;i<19;i++){
        const angle=i*2.4-z*1.55,r=9+(i*23+180*(1-u))%192;
        layer(x+r*cos(angle),y+.74*r*sin(angle),angle,.65,.9);
        if(i%4===0){rect(-13,-6,26,12,'#76bddc');line(-8,-2,8,-2,light,1);line(-6,1,4,1,ink,.5)}
        else star(0,0,2+(i%6));done()
      }break;
      case 'heart':for(let i=0;i<3;i++){
        const v=(z*.45+i*.31)%1;
        layer(x+(i-1)*16+sin(6*v)*4,y-39*v,.07,.65+i*.1,sin(v*3.14));draw('M0 6 C-19 -5 -5 -13 0 -6 C6 -14 18 -4 0 6','#f88865','#ffe4bf',.8);done()
      }break;
      case 'bag':{
        layer(x+sin(z*25),y,.06*sin(z*14));
        for(let j of [-1,1])line(j*13,11,j*14+sin(z*17)*3,22,ink,2);
        draw('M-7 -15 L-7 -21 H7 V-15',null,ink,2);
        rect(-24,-14,48,30,'#773c26');rect(-22,-12,44,26,'#b56a38');
        for(let j of [-1,1])rect(j*14-2,-13,4,29,brass);done();break
      }
      case 'bun':{
        layer(x,y-42*sin(u*3.14),.25*sin(z*3));
        oval(0,0,19,14,grad(0,-13,0,14,'#fff9de','#ffe0a8','#d69551'),'#925c36',.7);
        for(let j of [-1,0,1])line(0,-13,j*7,-6,'#d0945b',.86);done();break
      }
      case 'rise':{
        const h=245-163*sin(f*3.14);
        c.beginPath();c.moveTo(0,258);for(let j=0;j<=310;j+=2)c.lineTo(j,h+sin(j*.055+z*3)*7+4*cos(z*4+j*.135));
        c.lineTo(310,258);paint(grad(0,h,0,257,'#b0f4ffc7','#1684aa9e','#0f344c64'),'#defaff',2);
        for(let j=0;j<20;j++){const k=(j*.327+z*.5)%1;oval(j*16,h+(255-h)*(1-k),1+j%3,1+j%3,null,'#e4ffffa3',.55)}break
      }
      case 'crown':case 'standing':{
        const rise=kind==='standing'?ramp(z,0,.85)*(1-ramp(z,+arg,+arg+.44)):ramp(f,0,.21)*(1-ramp(f,.74,1));
        layer(x,y,0,1);
        for(let i=0;i<15;i++){
          const q=(i*43%17)/17,side=i%2?1:-1;
          oval((i*13%60)*side*rise,-(25+45*q)*rise,1.3+i%3,2+i%3,'#b9ecff88','#e6ffff',.7)
        }
        if(kind==='standing'&&rise>.05)money(0,-7,1.55*rise,.22);
        c.scale(1,Math.max(.01,rise));
        draw('M-33 1 Q-35 -18 -51 -38 Q-18 -7 -22 -50 Q-1 -15 4 -40 Q14 -16 37 -47 Q32 -10 53 -31 L31 1 Q0 10 -33 1Z',grad(0,-45,0,3,'#dafdffb9','#78d8ee44'),'#d9fdff',1.15);
        done();if(kind==='crown'&&f>.72)ripple(x,y,(f-.72)*5,1.6);break
      }
    }
    done()
  }
  function ambience(style,t){
    const [what,sy]=style.split(':'),y=Number(sy||155);
    if(what==='rain')rain(t,40,1.7);
    if(what==='sea')for(let i=0;i<28;i++){
      const x=(i*63.5+3*t)%310,v=y+(i*21.48)%(258-y);
      const a=Math.pow(.5+.5*sin(t*2.3+i*9.3),2);
      layer(x,v+2*sin(t+i),-.03,1,a);
      line(-3,0,3+i%4,0,'#d6faff',.74);if(i%4===0)star(0,0,2.5);done()
    }
    if(what==='mist')for(let j=0;j<5;j++){
      layer((j*119+12*t)%470-80,y+11*j,0,1,.22);
      c.scale(2.4,.57);const mist=c.createRadialGradient(0,0,0,0,0,58);
      mist.addColorStop(0,'#f3fbff');mist.addColorStop(1,'#d4f1ff00');rect(-58,-58,116,116,mist);done()
    }
    if(what==='sun'||what==='dust')for(let i=0;i<17;i++){
      let f=(t*.065+i*.127)%1;
      const x=i*91.1%314+5*cos(t+i);
      if(what==='sun'&&i%3===0)star(x,256-265*f,1.6+sin(2*t+i),sin(f*3.14)*.9);
      else{layer(x,256-265*f,0,1,sin(f*3.14)*.55);oval(0,0,.48+i%3*.38,.48+i%3*.38,light);done()}
    }
  }
  const scenes=[first,second,third,fourth,fifth];
  return function render(n,t,score){
    c.setTransform(canvas.width/307.2,0,0,canvas.height/256,0,0);
    c.lineCap=c.lineJoin='round';
    if(n<5){if(n===1||n===2)c.clearRect(0,0,308,256);else frame(n);scenes[n](t);return}
    c.clearRect(0,0,308,256);
    ambience(score.style,t);
    for(const event of score.events)action(event,t)
  }
}


// Each entry is a layer followed by cues. Cue fields are the spoken anchor,
// prop, origin, duration and optional lettering/parameter. A leading ^ means
// start on the phrase boundary, and a trailing ~ uses the last occurrence.
const zeroScore = {
  6:'rain;紙船 silver 103 183 3;硬幣 coin 96 175 2.5;三條線 trace 201 219 2.7 3',
  7:'rain;硬幣 glow 164 154 3;廣播 arc 54 63 3;沒有 arc 259 87 1.7;^硬幣往下掉 release 163 209 2',
  8:'sea:211;水花 crown 149 204 5.1;立在 silver 154 168 3;碰了 tap 165 202 2.4;唰 swirl 164 141 3.3',
  9:'rain;滴 drip 74 211 2.2;銀粉 silver 100 156 2.6;皺紙 glow 108 162 2.2;右鞋 drip 124 211 2.2;七點十七 time 238 97 4.2 17;舔舔 heart 188 161 2',
  10:'dust;藍車票 silver 156 148 3;第七次 note 166 213 3.6 第七趟;沒下車 arc 241 109 2;魚鉤 hook 158 164 3.2;就是他 glow 147 144 2.3',
  11:'dust;鉛筆 glow 169 132 2.3;大魚鉤 hook 159 156 3.1;^第一行 six 120 100 10;六道 silver 111 102 2.8;^眼前 crown 84 213 3.6',
  12:'sea:199;海苔 arc 164 147 2.3;下巴 glow 166 147 2.1;銀粉 silver 167 148 4;亮亮 silver 189 198 2.8',
  13:'sea:204;撥慢 chime 113 154 3.3 18;七點二十 glow 241 63 3.2;撥快 chime 114 154 3.4 25;浪頭 wave 212 197 3.3;不看鐘 wind 245 66 2',
  14:'rain;摺船 glow 124 193 2;兩角 boat 220 210 3;我叫小滿 ink 112 215 3.3 小滿;第一道 silver 129 196 3;船翻 white 228 211 2.7',
  15:'dust;咿呀 wheel 214 235 3.6;推車 steam 207 98 4;花生 steam 227 80 3;想家 steam 166 54 3;坐下來 bun 206 75 2.6',
  16:'dust;黃光 glow 257 65 4.2;湯匙 spoon 241 110 2.1;又亮 beam 248 52 3.2;反射 silver 216 80 2.8',
  17:'sea:149;白船 silver 215 95 2;轉彎 ring 157 178 4;撞上 tap 106 170 2;細字 glow 126 167 3;護在 heart 127 156 2.1',
  18:'dust;伸出 glow 118 95 2;紅繩 cord 94 58 5.3;自己 arc 201 129 2;廣播 arc 258 53 2;沒有 arc 79 76 2.2',
  19:'rain;霧氣 silver 132 88 2.1;長浪 wave 153 90 4.1;車尾 glow 99 90 2.4;月牙 glow 73 224 2.6;鉛筆 trace 150 232 2.5 1',
  20:'sun;白邊 ink 83 173 6.3 買粽子;藍面 note 148 207 5.3 去車尾，找小滿;旋轉 swirl 221 97 7;散開 silver 74 144 3;抓得 note 147 204 2.6 小滿',

  21:'rain;一長兩短 wave 208 61 4.3;一筆 silver 200 50 2.4;尾巴 tap 203 109 2.3;噴嚏 arc 213 91 2.3',
  22:'sun;銀粉 silver 101 136 2.6;上一趟 swirl 222 86 3;海苔 glow 89 148 2.2;書包 paw 47 203 3;打了個嗝 cat 248 244 2.3',
  23:'rain;她的票 glow 141 140 2.8;長浪 wave 143 142 3.7;這個記號 silver 175 146 2.3;畫到 route 149 219 3',
  24:'dust;縫隙 paw 124 224 3;蹲下 steam 87 161 3;出場 arc 243 82 2.4;車尾 note 129 205 2.5 車尾;二十二分 time 241 190 3.3 22;看戲 heart 81 110 2.3',
  25:'dust;一籠 steam 137 91 4.3;金黃 glow 193 116 3;舔了 paw 96 207 2.3;海螺 silver 165 132 4;小站 bird 92 62 2',
  26:'dust;海螺 conch 103 102 3.6 ear;眉毛 arc 161 74 2;鬍子 wind 142 117 3;沙沙 arc 111 117 3;回音 arc 98 114 3',
  27:'rain;試音 arc 148 49 3;噴嚏 wind 152 47 2.5;噓 dot 63 124 1.8 1;再聽 arc 147 47 3',
  28:'sea:181;隧道 beam 65 108 3.3;黃光 glow 64 104 3.7 44;轉身 wind 173 124 2;細縫 door 153 149 3',
  29:'dust;地板 paw 50 211 3;鉛筆 silver 44 193 2;小門 door 190 138 3;口香糖 arc 91 70 2.6',
  30:'sea:214;銅鈴 glow 196 86 3;圓鏡 silver 252 138 3;推開 door 153 122 3.5;地圖 route 135 198 3;座椅 beam 194 100 2.5',

  31:'dust;小木格 glow 211 76 2;明天再說 ink 100 74 2.5 明天再說;還沒說完 ink 157 159 3.1 還沒說完;幾百封 post 154 110 5;游起 cat 87 245 2.5',
  32:'sun;紅信 silver 140 125 3;查無此站 seal 125 108 3.4 查無此站;退回 seal 208 136 2.9 退回;郵票 glow 228 65 3;小鳥 bird 202 76 3.5',
  33:'dust;路線圖 route 135 215 3.3;尖尖 glow 94 92 3;山中間 trace 111 111 2.1 1;凹陷 tap 94 110 2.8;擦掉 wind 108 126 2.7',
  34:'mist:93;三角形 silver 111 67 3;喵 arc 53 169 1.8;左耳 glow 110 67 1.8;右耳 glow 202 56 1.8;虎牙 glow 163 99 3.5',
  35:'rain;木頭 glow 66 167 2.1;大鐘 arc 168 72 2.65;交朋友 heart 86 151 2.7;慢下來 wind 153 142 3;火柴 silver 49 186 2',
  36:'sea:144;透光 beam 155 80 3;鉛筆字 silver 154 139 3;最後幾個字 glow 201 144 2;這回換我 ink 154 197 4.2 爺爺，這回換我…;留著 heart 143 122 2.5',
  37:'sea:197;碼頭 glow 92 89 2.7;旗子 flag 128 123 4.6;一下長 signal 169 211 5 LSS;敲兩聲 bell 63 86 3;兩聲短 signal 169 211 4.3 SSL',
  38:'sun;舊風景 silver 215 76 2.4;尖山 bird 209 40 3;深藍帽 glow 175 63 2.4;黃旗 arc 64 39 2.6;一長兩短 signal 154 218 2.3 LSS',
  39:'rain;拍窗 tap 161 120 2.3;^短、 signal 165 189 2.6 SSL;沒有再動 glow 69 151 2;沒有」 arc 253 47 2;低頭 chime 241 193 3.2 29',
  40:'dust;鉛筆 glow 238 167 2.5;提醒 trace 144 192 3 3;二十四分 note 146 215 2.55 二十四分找鈴;二十六分 note 146 218 2.35 二十六分看島;^別等到 note 148 217 2 別等到二十九分才回答;回捲 swirl 184 120 3;吐出 mail 253 72 2.9',


  41:'rain;早餐 bun 67 96 2.4;下巴 heart 96 152 2.8;眨了 silver 83 172 2;二十四分 note 181 211 3 二十四分找鈴',
  42:'dust;手錶 chime 81 185 3.5 19;秒針 glow 205 72 2.6;滴答 arc 203 69 3;梳頭 wind 97 34 2;火柴 silver 212 162 2.2',
  43:'sun;鏡子 silver 149 48 3;兩顆 glow 165 131 2;更毛茸茸 cat 158 217 2.4;電線桿 wind 218 97 3',
  44:'dust;紅繩 rope 160 108 4;銅鈴 glow 245 59 3;^叮 arc 245 72 2.7 1.5;輕響 arc 204 34 2;連到 silver 178 23 3',
  45:'dust;一滴水 glow 146 109 2.3;好長 arc 152 112 3.3 1.6;震動 ring 147 119 2.4;安靜 silver 147 107 1.8;多長 signal 153 214 2.2 L',
  46:'rain;隧道 wind 78 121 2.4;燈光 beam 238 32 3.7;銅鈴 bell 249 119 2.7;叮叮 signal 151 219 2.9 SSL;空位 trace 102 219 2 2',
  47:'sea:168;海橋 glow 262 104 2.4;喀啦 arc 233 117 2.6;四聲 signal 143 178 3.3 SSSS;混淆 wind 115 88 2.6;安靜 silver 90 141 2',
  48:'dust;指揮棒 silver 168 25 2;茶杯 tap 237 212 2;^湯匙舉起 conduct 140 120 2.88 up;^湯匙落下 conduct 140 120 2.81;^湯匙橫過來 conduct 128 120 7.35 rest;停了一拍 dot 123 174 2 1;站得 signal 154 222 3 SSL',
  49:'sun;小耳島 bird 158 50 2.4;鼻子 spoon 81 134 2;包子 steam 139 204 3.5;裂開 heart 198 183 2.3;揮旗 flag 64 134 2.5',
  50:'dust;木珠 silver 101 110 2.7;一長兩短 signal 94 161 4.3 LSS;兩短一長 signal 214 161 4.1 SSL;旗子 flag 60 96 2.2;鈴聲 bell 249 94 2.6;空位 glow 155 111 2.2',

  51:'sun;橘色 beam 212 83 3;金色 glow 223 81 3.6;親熱 arc 226 73 2.5;一塊牌 silver 98 151 2;試音只收一次 ink 153 190 3.7 試音只收一次',
  52:'rain;白鈕 glow 198 188 2.4;繞一圈 tap 198 190 2.3;重播 arc 155 92 3;哈啾 wind 153 91 2.3;很輕的 arc 158 92 2 .7;喵 cat 253 238 1.8',
  53:'dust;桌上 paw 43 205 2;尾巴 wind 126 81 2.5;哈啾 arc 114 106 2;過敏 silver 184 85 2;小船 boat 174 223 2.8',
  54:'sun;紅船 glow 161 160 2.6;對著它 arc 158 162 3;有點怕 heart 169 156 2;第一趟 time 252 176 2.8 17;飯糰 paw 61 211 2.4;小門 door 154 127 2.9;麥克風 arc 209 94 2.2;廣播員 silver 147 149 2.2',
  55:'dust;小主持人 glow 157 81 3;流利 wind 143 128 2.6;拍手 arc 245 181 2;清楚 silver 154 76 2;換氣 signal 145 207 2.4 SLS',
  56:'dust;攤平 trace 122 155 3.1 3;訪問 glow 153 133 2;半路下車 ink 154 186 3.2 有人想下車嗎？;學園前 route 162 104 3;自己答 arc 149 145 2',
  57:'dust;銀粉 silver 242 162 3.1;記得 glow 229 109 2;舉手 silver 210 35 3;餐車 wheel 55 222 2.6;蒸籠 steam 110 80 4;喊過 arc 242 126 2;沒有 arc 29 87 3 1.8;紙痕 trace 150 200 2.3 1',
  58:'sun;七點二十九 time 48 167 2.8 29;喇叭 arc 244 149 3.2;紙片 silver 245 207 2.4;若無 ink 150 218 3.6 若無新聲音…;橘色 wind 170 154 2.9',
  59:'dust;兩隻耳朵 glow 193 112 2.8;吹走 wind 188 134 2.3;揮旗 flag 42 151 2.3;回鈴 bell 173 183 2;紅燈 red 76 60 3;三拍空白 signal 135 224 3.6 SSS;最要緊 silver 174 192 2.7',
  60:'sea:184;水花 crown 67 199 2.4;月牙 glow 211 88 3;小字 silver 156 118 3;折返 swirl 158 119 3.5;小圓圈 signal 145 169 3 SSS;從頭 time 240 53 2.6 17',

  61:'rain;身影 glow 222 109 2.4;十七句 swirl 94 92 2.6;早安 arc 224 86 2;早餐 bun 142 144 2;貓 cat 172 232 2.4',
  62:'sun;一半的飯 glow 110 111 2.5;貓食 paw 45 200 2.4;三個人 signal 159 212 2.8 SSS;對不起 heart 159 98 2;一半了 silver 176 121 2.2',
  63:'dust;銅海螺 glow 167 165 2.8;開信 mail 123 198 3;轉過來 conch 173 165 3 down;沙沙 wind 171 144 2.6;我也會怕 arc 227 109 2.3',
  64:'dust;尾巴 wind 154 204 2.4;三圈 tap 141 209 2.3;紅信 mail 177 189 3;濕濕 drip 198 205 2.5;貓口水 paw 90 184 2.2',
  65:'sun;白得 silver 97 106 3;海螺 conch 175 136 3.3;沙沙 wind 156 132 2;^幾行藍字 letter 90 111 13;^「小滿 glow 43 92 1.8;收好 bag 221 173 2.6',
  66:'rain;退休 silver 102 81 2;揮旗 flag 120 145 2;迷路 wave 213 170 2.5;出過島 wind 167 117 3;皮箱 bag 126 194 4;發抖 arc 126 210 2.4',
  67:'dust;船放進 ring 149 212 3;紅船 glow 124 197 2;白船 white 227 192 3;兩艘船 pair 166 198 5;敢出門 heart 167 105 2.5',
  68:'sun;月牙票 silver 92 129 2.7;普通車票 glow 225 125 2.4;小耳到 seal 179 185 3 小耳到學園前;接他 pair 159 204 3;去接你 ink 150 198 2.7 去接你啦',
  69:'mist:210;袖口 silver 125 139 2;看學校 bird 169 41 2.6;小長椅 heart 169 161 2.8;揮旗 flag 234 150 2.1',
  70:'dust;空位 glow 154 146 3;陪伴 heart 149 121 2.8;飯糰 paw 112 206 2.3;^把空位 catWait 154 147 8;謝謝 heart 183 121 3',
  71:'sea:115;白船 glow 194 145 2;紅船 glow 98 166 2;筷子 pair 155 174 4;矛盾 tap 146 151 2.5;一起上來 pair 155 155 3.3;「再」 seal 156 199 2 再',
  72:'dust;蜂蜜 beam 174 39 3.5;拉繩 rope 52 145 3.2;旗子 flag 223 138 2.5;海螺 shell 146 110 2.6;嗡嗡 arc 168 40 3.6',
  73:'sun;紅繩 rope 156 113 4 hold;接得住 glow 154 155 2.3;彈回 rope 142 96 2.2;鬆手 silver 131 126 1.7;參加 cat 248 244 2.4',
  74:'sun;三角 silver 126 39 2.6;兩短 signal 138 190 3 SSL;毫無 glow 113 39 2;左耳朵 arc 57 98 2;白鳥 bird 162 91 2.8;黃旗 flag 176 124 2.1',
  75:'sun;^黃旗 flag 77 107 4.3;^黃旗 signal 201 58 4.6 LSS;回應 bell 62 173 2.4;^短。 signal 148 216 4 SSL;車頂 wind 129 59 2.8;一口氣 arc 37 119 2.5',

  76:'rain;白浪 ring 88 105 3;漣漪 ring 188 145 3.4;尖山 tap 109 195 2.6;它聽到 silver 158 100 2;椅子 ring 181 150 3.3',
  77:'rain;七點 time 71 73 3 27;靠站 glow 244 84 3;揮手 heart 79 94 2;麥克風 red 163 154 4;三拍 signal 157 210 2.4 SSS',
  78:'dust;餐車 steam 145 65 3;輪子 wheel 148 224 3;一起用力 wind 154 128 2;^最上層 flying 147 24 4',
  79:'dust;^紅燈一 beamRed 240 176 6.81;大家沉默 signal 160 209 2.9 SSS;噴嚏 arc 80 106 2.2;皮箱 bag 219 95 3',
  80:'dust;水珠 silver 158 40 3;講話 arc 103 112 2.2;^橫過來 glow 164 76 3.1;小湯匙 spoon 83 223 3 rest;包子 bun 118 219 2.2',


  81:'rain;^滴 drip 219 216 2.2;挪了 wind 193 185 2.4;右鞋 drip 102 227 2.3;晾乾 glow 141 56 3;不想等 bird 144 51 2.5',
  82:'rain;淋到 drip 189 131 2.2;潦草 trace 140 99 2.4 2;最後一句 silver 147 119 3;碰水花 crown 147 200 3;我記得 note 149 187 3.6 我記得了;朋友 heart 187 92 2',
  83:'sun;半個輪子 wheel 197 169 3.5;繞道 trace 137 222 2.6 1;包子 steam 223 43 3;提早下班 wind 129 123 2;前腳 paw 42 201 2.6',
  84:'sun;銅海螺 glow 73 111 3;棉線 trace 72 79 2.1 1;末端 silver 73 68 3;握得到 arc 119 147 2.6;剛剛好 glow 77 119 2.1',
  85:'dust;尾巴 wind 69 42 2;紙袋 mail 221 173 2.7;第十二趟 seal 173 212 3.2 第十二趟的林澈;現在就拆 mail 93 194 3;收吧 silver 218 178 2.3',
  86:'dust;主持稿 trace 128 183 2 4;還沒填 silver 176 216 2.3;硬幣 coin 231 166 3;落地 tap 182 204 2.6',
  87:'dust;噴嚏 arc 237 157 2;擦了 wind 215 145 2.4;爺爺送 coin 152 195 3;敲一下 tap 144 206 2.3;聽到噹 arc 214 152 2.5;記下 silver 124 194 2.5',
  88:'dust;練習說 arc 105 136 2.4 .69;像針 trace 87 159 2.5 1;站在 heart 123 120 2.4;替我說 glow 65 149 2.2;湯匙 spoon 219 188 2.7 rest',
  89:'sea:153;水牆 rise 151 93 6.7;往上跳 paw 57 215 2;圓鏡 silver 202 78 2.8;高處 glow 207 54 2.6',
  90:'sea:157;帽子 glow 198 137 2.3;黃旗 flag 82 153 4.8;弧線 signal 127 53 4.5 LSS;早安 arc 158 153 2;海螺 shell 88 182 2.7;招呼 heart 151 112 2.2',
  91:'sun;第一聲 arc 157 137 1.7;第二聲 arc 157 137 1.8;間隔 silver 154 170 2.1;長鈴 arc 156 143 3 1.65;飛到 bird 146 107 2.6;凹洞 route 156 208 3.1;小耳站 route 156 208 5.9 小耳站',
  92:'dust;車輪 wheel 126 106 3 stop;停好 glow 125 101 1.9;滑了 wind 177 180 2.2;橘貓 paw 93 193 2.1;硬幣 coin 186 168 2.3;樂隊 silver 142 159 2.5',
  93:'sun;麥克風 silver 178 120 2.7;發抖 heart 139 185 2.1;七點二十 time 45 181 2.6 29;^小耳站 arc 177 116 4.5;^紅燈 beamRed 217 166 5;湯匙 silver 122 109 2.6',
  94:'dust;^一。 dot 111 213 3 1;^二。 dot 154 213 3.3 2;^三。 dot 197 213 2.6 3;^阿澈才 strike 149 207 5.2 2.87;^噹 arc 151 204 2.1;我叫 silver 99 154 2.2;小耳站 arc 94 156 3.4;聽見 heart 220 92 2.8',
  95:'sun;謝謝 arc 109 143 2.1;耐心 heart 86 165 2.4;我想再 pair 131 218 3.4;叮咚 arc 226 151 2;車門打開 door 143 117 2.9;小門 door 206 162 2.7',
  96:'sun;擁抱 heart 163 122 3;門口 bird 220 72 2.9;兩個芝麻 bun 95 191 2.7;芝麻包子 bun 57 192 2.7;擠一點 silver 151 202 2;交朋友 heart 139 107 3.1',
  97:'sea:173;紅船 glow 206 128 3;慢慢念 silver 198 142 3;去接你 ink 145 195 3 爺爺，這回換我去接你啦;黃旗 flag 73 149 3.6;海風 wind 168 62 3;啟程 bird 153 69 3',
  98:'sea:183;七點 time 55 60 2.2 30;^硬幣墜落 sink 154 174 2.6 1.7;^皇冠 standing 154 173 7.5 6.96;一秒 dot 72 134 1.8 1;兩秒 dot 238 134 1.7 2;^水花啪 ring 154 174 2.8;左鞋 drip 49 217 2.3;全濕 arc 139 145 2.4',
  99:'sun;七點三十一 time 253 48 3.6 31;箱蓋 paw 52 168 3;操場 bird 183 39 2;開場 wind 129 142 2.7;鉛筆 silver 167 202 3.1;第一句話 glow 201 210 2.6',
  100:'sun;七點四十二 time 251 51 2.7 42;清脆 arc 180 133 2;^早安 boat 157 198 4.4;走了十三 signal 144 217 3.2 SSL;四十年 pair 154 201 3.7;男孩 heart 201 107 2.7;慢慢說 silver 166 180 2.3;湯匙 spoon 112 198 3 rest',
  101:'sun;沙沙 wind 181 91 3.2;四十年 flag 84 141 3.6;看出去 bird 122 44 3;一隻貓 cat 229 231 3;寄給 mail 154 162 3.1;寄到 seal 156 189 2.6 小耳站;揮手 flag 156 177 3.7',
  102:'sun;一聲喵 arc 228 147 3.2;旗子 flag 78 145 2.4;兩短 signal 153 207 2.4 SSL;接力 pair 155 191 3.2;藍票 note 151 125 3.5 第零號月台;今天我 ink 153 188 3.6 今天我第一次把話說完;謝謝 ink 153 190 2.7 謝謝你等我;最後三拍 signal 155 193 3.8 SSS'
};
// Locate each action within the measured phrase. Sub-phrase offsets are
// estimates based on the character position, capped at the end of the voice.
window.zeroChoreography=function(id,pieces,marks){
  if(id<6)return null;
  const [style,...rows]=zeroScore[id].split(';'),text=pieces.join('');
  const events=rows.map(row=>{
    const [key,kind,x,y,d,arg]=row.split(' ');
    const term=key.replace(/^\^/,'');
    let pos=text.indexOf(term),k=0;
    if(pos<0)throw Error('Missing narration cue '+id+' '+key);
    while(pos>=pieces[k].length){pos-=pieces[k].length;k++}
    const part=(marks[k+1]-marks[k])*.8;
    const a=marks[k]+(key.startsWith('^')?0:pos/pieces[k].length*part);
    return [a,kind,+x,+y,Math.min(+d,marks[marks.length-1]-a),arg]
  });
  return {style,events}
};

