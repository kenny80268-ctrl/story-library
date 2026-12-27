// 國字咒術師 · 第二季沿用第一季的繪圖與動作，用每句朗讀事件對時。
(()=>{
'use strict';
const {sin,cos,PI,abs}=Math, turn=2*PI, gold='#ffcc54', pale='#fff6cc', blue='#80eaff',
      pink='#ff92cd', green='#b3fc94', ink='#60382e', red='#e65033', white='#ffffff';
const tint={o:'#ffa637',v:'#cf8bff',a:gold,b:blue,p:pink,g:green,r:'#ff704f',w:white,s:'#b6bfcd'};
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const rand=i=>{const r=sin(107.39*i+17.53)*13758.545;return r-Math.floor(r)};
const fade=(u,w=.18)=>smooth(u/w)*smooth((1-u)/w);
function paint(c){
  function shape(f,s,w=.6){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
  function oval(x,y,w,h,f,s,l,rot=0){
    c.beginPath();c.ellipse(x,y,w,h,rot,0,turn);shape(f,s,l)
  }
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
    for(let i=0;i<10;i++){
      const a=i*PI/5-PI/2,l=i%2?r*.5:r;
      c.lineTo(x+cos(a)*l,y+sin(a)*l)
    }
    c.closePath();shape(f,outline,r*.056)
  }
  function leaf(x,y,size,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    const g=c.createLinearGradient(-.35,0,.4,0);
    g.addColorStop(0,'#215739');g.addColorStop(.5,'#8aa92b');g.addColorStop(1,'#d8f472');
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.36,-.23,.42,-.65,0,-1);
    c.bezierCurveTo(-.48,-.72,-.37,-.18,0,0);shape(g,'#4f7827',.04);
    line([0,0,.04,-.46,0,-.86],'#fffbbe',.035);
    for(let i=0;i<3;i++)line([-.18,-.35-i*.14,.03,-.24-i*.14,.2,-.37-i*.14],'#eaff9f',.018);
    c.restore()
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
      if(k===0)twinkle(x,y,5,col);
      else dot(x,y,1.8-k*.108,col)
    }
  }
  function cue(name,t,u,args){
    let [a=15,b=0,h=0,d=0]=args;
    const col=typeof b==="string"?b:gold, pulse=.8+.2*sin(t*5),v=smooth(u);
    switch(name){
      case 'glow':
        halo(0,0,a*pulse,col,.88);twinkle(0,0,a*.34*pulse,col);
        break;
      case 'ping':
        for(let j=0;j<3;j++){
          const f=(j*.333+t*.7)%1;
          c.save();c.globalAlpha*=1-f;
          oval(0,0,3+a*f,3+a*f,null,col,1.6-.95*f);c.restore()
        }
        halo(0,0,9,col,.9);break;
      case 'burst':
        for(let i=0;i<15;i++){
          const z=i*2.4, q=1-(1-u)**3,r=a*q*(.5+.68*rand(i));
          line([r*cos(z),r*sin(z)+u*u*10,(r+4)*cos(z),(r+4)*sin(z)+u*u*10],i%3?col:white,1.45);
        }
        halo(0,0,18,col,1-u);break;
      case 'arc':
        c.rotate(t*(b||1));c.beginPath();c.arc(0,0,a,.2,4.75);shape(null,pale,1.1);
        line([-4,-a-3,1,-a,-4,-a+3],gold,1.3);
        for(let k=0;k<8;k++)dot(cos(k*PI/4)*a,sin(k*PI/4)*a,1.45,k%2?blue:gold);break;
      case 'signal': {
        const count=+a||1, f=(u*count)%1;
        const amp=fade(f,.17);halo(0,0,26,b||gold,.82*amp);
        twinkle(0,0,1+10*amp,b||gold);break
      }
      case 'lamp':
        beam(0,0,a,b,h||12,d||gold,pulse*.78);twinkle(0,0,6);halo(a,b,9,d||gold,.68);break;
      case 'travel':
        trail(u,f=>fly(f,0,0,a,b,h),d||gold);break;
      case 'line':
        line([0,0,a*v,b*v],h||gold,1.4);twinkle(a*v,b*v,5,h||gold);break;
      case 'wave':
        c.rotate((b||0)*PI/180);
        for(let i=0;i<3;i++){
          let f=(t*.8+i/3)%1;c.save();c.globalAlpha*=1-f;
          c.beginPath();c.arc(0,0,3+f*a,-.69,.69);shape(null,pale,2.2-f*1.3);c.restore()
        }
        break;
      case 'spark':
        for(let i=0;i<7;i++){
          const f=(t*.58+rand(i))%1;
          twinkle(cos(2.4*i)*a*f,sin(2.4*i)*a*f,(1-f)*5+.2,col)
        }
        break;
      case 'bolt': {
        const pts=[0,0];
        for(let j=1;j<11;j++)pts.push(a*j/11+sin(j*4+t*11)*2,b*j/11+sin(j*8+t*11)*2.8);
        pts.push(a,b);line(pts,'#8ed8ff88',3.2);line(pts,white,.86);twinkle(a,b,4,blue);break
      }
      case 'clock':
        oval(0,0,a,a,null,pale,1);
        c.rotate((b||1)*u*turn-.6);line([0,1,0,-a*.84],gold,1.3);dot(0,0,1.45,pale);break;
      case 'dots':
        for(let j=0;j<a;j++){
          const f=smooth(u*1.7*a-j);
          if(f>0){dot(j*(h||10),0,3.6*f,ink);dot(j*(h||10),0,2.9*f,col);dot(j*(h||10)-.6,-.65,f,white)}
        }
        break;
      case 'bud':
        for(let j=-1;j<=1;j+=2)leaf(0,0,a*(.02+smooth(u*1.5)),j*(.3+.63*v)+.05*sin(t*4));
        twinkle(0,-a*.7,3.5);break;
      case 'leaf':leaf(0,0,a*(.7+.3*v),.55+.1*sin(t*3));twinkle(0,-a*.38,4,green);break;
      case 'drip':{
        const f=Math.min(1,u*1.36);
        droplet(b*f,a*f*f,3.6);
        if(u>.73)oval(b,a,(u-.73)*52,(u-.73)*14,null,blue,1.1);
        break
      }
      case 'ripples':
        for(let j=0;j<3;j++){
          const f=(u+j/3)%1;
          c.save();c.globalAlpha*=1-f;oval(0,0,a*f,a*f*.27,null,blue,1);c.restore()
        }
        break;
      case 'fog':
        for(let i=0;i<11;i++){
          const f=(rand(i)*.8+u*.55)%1;
          halo(a*(rand(2*i+7)-.5)+10*cos(i+t),-f*b,16+26*rand(6+i),blue,.48*fade(f))
        }
        break;
      case 'heart':
        c.translate(0,-u*10);c.scale(a*pulse,a*pulse);
        c.beginPath();c.moveTo(0,.86);c.bezierCurveTo(-2,-.57,-.43,-1.44,0,-.58);
        c.bezierCurveTo(.43,-1.44,2,-.57,0,.86);shape('#fd6955',pale,.09);break;
      case 'tide':
        c.rotate(b*PI/180);
        for(let j=0;j<3;j++){
          const f=(u+j/3)%1;
          c.save();c.globalAlpha*=sin(PI*f);
          const pts=[];
          for(let k=0;k<=38;k++){
            const x=a*(k/38-.5),y=(f-.5)*(h||20)+sin(x*.2+6*f)*1.8+.6*cos(x*.6+t*3);
            pts.push(x,y);if(k%3===0)dot(x,y+2.6*rand(k),.42+.7*rand(65+k),white)
          }
          line(pts,'#2cb3de80',3.8);line(pts,'#efffff',1.12);c.restore()
        }
        break;
      case 'foam':
        for(let i=0;i<19;i++){
          const f=(u*1.4+rand(i))%1;
          const [x,y]=fly(f,0,0,(rand(i+5)-.5)*a*2,5,(.28+.75*rand(12+i))*(b||22));
          c.save();c.globalAlpha*=fade(f);
          oval(x,y,1.6-f,1.8-f,i%2?white:'#9ae3ff',white,.27);c.restore()
        }
        break;
      case 'shower':
        for(let i=0;i<a;i++){
          const z=(u*1.55-i*.12);
          if(z<0||z>=1)continue;
          const x=(i-(a-1)/2)*9;
          if(z<.7)droplet(x,b*(z/.7)**2,3.45);
          else oval(x,b,1+(z-.7)*28,1+(z-.7)*7,null,blue,.94)
        }
        break;
      case 'path':{
        const pts=[];let x,y;
        for(let i=0;i<=32;i++){
          [x,y]=fly(v*i/32,0,0,a,b,h);pts.push(x,y)
        }
        c.setLineDash([2,2.5]);line(pts,ink,1.9);line(pts,pale,1);c.setLineDash([]);
        twinkle(x,y,5);break
      }
      case 'key':
        c.rotate(-.68+.23*sin(t*3));c.scale(a,a);
        oval(0,0,5,5,null,ink,4);oval(0,0,5,5,null,'#e79f49',2.5);
        for(const [color,w] of [[ink,4],['#edb96f',2.45]]){
          line([0,5,0,21,5,21],color,w);line([0,16,3,16],color,w)
        }
        twinkle(3,-4,4);break;
      case 'mail':case 'ticket':{
        const [x,y]=fly(v,0,0,a,b,h);
        c.translate(x,y);c.rotate(-.24+.35*sin(7*u));c.scale(d||1,d||1);
        oval(0,8,12,1.7,'#39150f55');
        c.fillStyle=name==='ticket'?'#ffcd78':'#fff8d6';c.strokeStyle='#833a16';c.lineWidth=.76;
        c.fillRect(-12,-7,24,14);c.strokeRect(-12,-7,24,14);
        if(name==='mail'){
          line([-12,7,0,-2,12,7],'#d89862',.65);
          line([-12,-7,0,2,12,-7],'#a36239',.92,'#ffeeaf');
          dot(0,2,3,'#215393');for(let i=0;i<3;i++){const x=2.5*sin(i*PI/3),y=2.5*cos(i*PI/3);line([-x,2-y,x,2+y],blue,.47)}
        }else{
          for(let i=0;i<4;i++)line([5,-5+i*3,5,-4+i*3],ink,.7);
          for(let i=-1;i<=1;i++)line([-3+i*5-2,2,-3+i*5,-2,-3+i*5+2,2],ink,.45,ink);
          line([8,-3,8,3],'#bc4031',1.9)
        }
        twinkle(-10,-6,3.6);break
      }
      case 'crack':{
        let x=0,y=0;const p=[0,0];
        for(let j=1;j<=24;j++){
          const z=Math.min(j/24,v);
          x=a*z+sin(6*PI*z)*2.3; y=b*z+sin(8*PI*z)*1.7;
          p.push(x,y);if(z>=v)break
        }
        line(p,'#ffac2388',4);line(p,pale,1.15);twinkle(x,y,5);break
      }
      case 'flyingFish': {
        // A golden dried fish with folded-paper wings, making three loops.
        const angle=-PI/2+6*PI*Math.min(1,u/.83),rx=49,ry=23,flap=sin(t*12);
        const finish=smooth((u-.83)/.17);c.translate(55*finish,42*finish);c.scale(1-.85*finish,1-.85*finish);
        c.translate(rx*cos(angle),ry*sin(angle));c.rotate(Math.atan2(ry*cos(angle),-rx*sin(angle)));
        c.save();c.rotate(.35*flap);
        line([-2,-1,-15,-12,-9,-14,4,-4],pale,.55,'#e6f5ff');
        line([-15,-12,-5,-4],blue,.45);c.restore();
        c.save();c.rotate(-.35*flap);
        line([-2,1,-13,12,-7,14,4,3],pale,.55,'#c9e6ff');
        line([-13,12,-5,4],blue,.45);c.restore();
        line([-6,0,-13,-3,-12,3,-6,0],ink,.5,'#c9873b');
        oval(0,0,8,3.6,'#d99a41',pale,.7);line([-4,-2,2,-2],pale,.4);
        dot(4,-.7,.75,ink);twinkle(-9,0,1.4,gold);break
      }
      case 'paperPony': {
        // A small folded-paper horse, not the original full-size white steed.
        c.translate(12*sin(PI*u),-12*sin(PI*u));
        const f=sin(t*8),fold='#c2a46c',paper='#fff4cc';
        c.rotate(-.12*sin(PI*u));
        line([-12,0,-7,-5,6,-5,12,0,6,5,-8,4,-12,0],fold,.7,paper);
        line([-7,-5,-2,1,6,5,6,-5],fold,.5);
        line([6,-5,9,-13,12,-14,17,-8,13,-4,10,-7,6,-5],fold,.6,paper);
        line([10,-13,10,-17,13,-13],fold,.6,paper);
        line([-8,3,-6,10,-3,3,6,5,9,11,11,3],fold,.75,paper);
        line([-12,0,-18,-4,-16,1],fold,.6,paper);
        c.save();c.rotate(.25*f);line([-1,0,-13,-14,-6,-13,5,-4],fold,.55,'#e4f2ff');
        line([-13,-14,-4,-5],fold,.45);c.restore();dot(14,-9,.85,ink);break
      }
      case 'rollPaper': {
        // Unrolling paper tumbles down the stairs, rather than unrelated steps.
        const x=-21+42*u,y=-22+43*u;
        c.save();c.translate(x,y);c.rotate(u*PI*4);
        oval(0,0,10,5,pale,'#a78a56',.7);oval(6,0,4,5,'#e1c58d','#a78a56',.6);
        oval(6,0,1.7,2.5,'#816b4e');c.restore();
        line([-26,-26,x-12,y-1,x-3,y+4], '#c9b27a',1.2,'#fff5db88');break
      }
      case 'fallBlanket': {
        // A billowing, stitched quilt descends onto the clock, following its arch.
        const y=-72+66*smooth(u/.89);
        const wave=(x,row)=>y+row*(36+5*cos(x*.08)) + (5+row*3)*sin(x*.085+3*t-row)+7*(x/52)**2;
        const edge=(x,row)=>x+(row-.5)*4*sin(x*.1+t*3);
        const gradient=c.createLinearGradient(0,y,0,y+48);
        gradient.addColorStop(0,'#fff7eeed');gradient.addColorStop(.42,'#e9e5ffef');gradient.addColorStop(.83,'#b4bce4da');gradient.addColorStop(1,'#7766b4ba');
        for(let j=0;j<2;j++){
          const row=j?1:0;
          if(!j)c.beginPath();
          for(let k=0;k<=104;k++){
            const x=j?52-k:k-52;
            c.lineTo(edge(x,row),wave(x,row))
          }
        }
        c.closePath();shape(gradient,'#fff3c5e6',1.3);
        c.save();c.clip();
        for(let i=-54;i<=54;i+=12){
          for(const dir of [-1,1]){
            const pts=[];
            for(let k=0;k<=20;k++){
              const row=k/20,x=i+dir*22*(row-.5);
              pts.push(edge(x,row),wave(x,row))
            }
            line(pts,'#9181bea3',.85);line(pts.map((v,i)=>i%2?v-.65:v),'#fffcf2a1',.56)
          }
          star(edge(i,.5),wave(i,.5),2.25,'#ffdf86','#c99151')
        }
        for(const row of [.05,.95]){
          const pts=[];for(let x=-52;x<=52;x++)pts.push(edge(x,row),wave(x,row));
          line(pts,'#c68f4a',1.5);line(pts,pale,.69)
        }
        c.restore();break
      }
      case 'fish':{
        const [x,y]=fly(u,0,0,a,b,h);c.translate(x,y+sin(t*4)*2);c.scale(a<0?-1:1,1);
        line([-5,0,-12,-4*sin(7*t),-11,5*sin(7*t),-5,0],ink,.5,gold);
        oval(0,0,6.5,3.3,'#ff993e',pale,.6);oval(-1,0,1.8,3.3,pale);
        dot(3.4,-.6,1.1,ink);dot(3.7,-.9,.36,white);break
      }
      case 'sun':
        c.rotate(t*.8);halo(0,0,a*1.8,gold,.74);
        for(let j=0;j<12;j++){c.rotate(PI/6);line([0,-a*.75,0,-a*(.94+.15*sin(t*5+j))],pale,1.25)}
        oval(0,0,a*.56,a*.56,'#ffae29',pale,1);twinkle(-a*.24,-a*.19,3.5);break;
      case 'moon':
        c.rotate(-.42+.2*sin(t*2));halo(0,0,1.42*a,blue,.7);
        c.beginPath();c.arc(0,0,a,-PI/2,PI/2,true);
        c.bezierCurveTo(-a*.61,a*.53,-a*.61,-a*.53,0,-a);
        shape('#80eaff',pale,.86);twinkle(1,-a,4);break;
      case 'gear':
        c.rotate(v*PI*1.4);halo(0,0,a*1.25,gold,.55);
        for(let i=0;i<12;i++){
          c.rotate(turn/12);if(i===3)continue;
          line([-a*.12,-a*.76,-a*.1,-a,a*.1,-a,a*.12,-a*.76],pale,.56,'#dd8330')
        }
        oval(0,0,a*.72,a*.72,null,'#e89035',a*.26);oval(0,0,a*.83,a*.83,null,pale,.6);
        for(let j=0;j<3;j++){
          c.rotate(turn/3);line([0,-a*.68,0,0],gold,a*.14)
        }
        oval(0,0,a*.21,a*.21,ink,pale,1.17);twinkle(0,-a,4);break;
      case 'gateway':{
        const color=h||blue;
        oval(0,0,a,b,null,color+'66',3.5);
        for(let k=0;k<2;k++){
          const z=k*PI+u*turn;
          c.beginPath();c.ellipse(0,0,a,b,0,z-1.8,z);shape(null,white,1.04);
          twinkle(a*cos(z),b*sin(z),5,color)
        }
        break
      }
      case 'mist':
        for(let i=0;i<8;i++){
          const z=(rand(i)+t*.42)%1;
          const x=sin(t*2+i)*a*.3+(rand(i+30)-.5)*a*.8;
          halo(x,-z*b,4+z*a*.93,white,.62*fade(z,.25))
        }break;
      case 'smile':
        c.scale(a,a);c.rotate(.07*sin(t*3));oval(0,0,11,11,'#ffe6a338',pale,1.16);
        for(let j of [-1,1])dot(4*j,-3,1.16,pale);
        c.beginPath();c.arc(0,0,6.6,.38,.38+2.36*v);shape(null,pale,1.56);
        if(u>.46){c.fillStyle=white;c.fillRect(-3,5,2,2)}
        break;
      case 'ink':{
        c.translate(0,3-7*v);c.scale(.85+.15*smooth(u*4),.85+.15*smooth(u*4));
        c.textAlign='center';c.textBaseline='middle';
        c.font='800 '+(b||15)+'px "PingFang TC","Microsoft JhengHei",sans-serif';
        c.strokeStyle='#402511';c.lineWidth=1.85;c.strokeText(String(a),0,0);
        c.fillStyle=pale;c.fillText(String(a),0,0);twinkle(7,-6,2.8);break
      }
      case 'flash':
        star(0,0,a*pulse,col,ink);twinkle(-a*.4,-a*.55,3.6);break;
      case 'bell':{
        const phase=turn*u*a, k=b||.96;
        c.scale(k,k);c.rotate(.32*sin(phase));halo(0,8,15,gold,.44);
        oval(0,-1,1.8,1.9,null,pale,1.15);
        oval(-sin(phase-.7)*4,13,2.3,2.3,'#ffb244',ink,.72);
        const g=c.createLinearGradient(-9,0,8,0);
        for(const [i,s] of ['#90512d','#f9a53a','#fff9b5','#f9bc48','#935029'].entries())g.addColorStop(i/4,s);
        c.beginPath();c.moveTo(-9,12);c.bezierCurveTo(-5,9,-9,0,0,0);
        c.bezierCurveTo(9,0,5,9,9,12);c.closePath();shape(g,pale,.74);
        line([-9,12,9,12],ink,.83);twinkle(-3,4,3);
        const f=(a*u)%1;c.globalAlpha*=1-f;
        for(let i=0;i<2;i++){c.beginPath();c.arc(0,9,10+11*f,-.62,.62);shape(null,pale,1.18);c.translate(0,18);c.rotate(PI)}
        break
      }
      case 'steps':case 'paw':{
        for(let j=0;j<a;j++){
          const f=smooth(u*(a+.66)-j);if(!f)continue;
          c.save();c.translate(b*j,h*j);c.rotate(Math.atan2(h,b)+PI/2);
          c.translate(j%2?2:-2,0);c.scale(f,f);
          if(name==='paw'){
            oval(0,1,3.5,2.65,'#162442',pale,.49);
            for(let i=-1.5;i<=1.5;i++)oval(i*2.38,-3.8+abs(i)*1.25,1.1,1.48,'#162442',pale,.47,i*.39)
          }else{
            oval(0,-1.95,2.7,3.8,'#eabf6a',ink,.49,.2*(j%2?1:-1));
            oval(0,3.1,2,1.64,pale,ink,.49)
          }
          c.restore()
        }break
      }
      case 'gem':{
        c.translate(0,-sin(PI*u)*4);c.scale(a,a);c.rotate(.23*sin(t*3));
        halo(0,0,1.87,blue,.61);
        line([0,-1.24,1,-.25,.67,.72,0,1.13,-.63,.69,-1,-.25,0,-1.24],white,.085,'#498eeabf');
        line([-1,-.25,1,-.25,0,1.13,-1,-.25],blue,.095,'#8bdfff');
        line([0,-1.24,.32,-.25,0,1.13],white,.078);twinkle(.33,-.25,.54);break
      }
      case 'door':{
        const f=b===-1?1-v:v,w=a*.6,light=h||pale;
        halo(0,0,a,light,(1-f)*.5+.22);
        for(const i of [-1,1]){
          c.save();c.scale(i,1);const X=w*f,Y=a*(1+.13*f);
          const panel=c.createLinearGradient(X,0,w+.1,0);
          panel.addColorStop(0,'#fff4c7ab');panel.addColorStop(.35,'#f8ce73a1');panel.addColorStop(1,'#ae6e359b');
          line([w,-a,X,-Y,X,Y,w,a,w,-a],light,1.45,panel);
          if(f<.95){
            const dx=(w-X)*.12;
            line([w-dx,-a*.92,X+dx,-Y*.92,X+dx,Y*.92,w-dx,a*.92,w-dx,-a*.92],pale,.7);
            const mid=(X+w)/2;
            c.save();c.translate(mid,-Y*.42);c.scale(1-f,1);star(0,0,w*.25,gold,white);c.restore();
            dot(X+dx*1.5,0,1.25,gold)
          }
          line([X,-Y,X,Y],white,1);twinkle(X,-Y*.74,3,light);c.restore()
        }
        beam(0,-a*.58,0,a,1+f*a,light,.55*f);break
      }
      case 'book':{
        const f=.14+.86*smooth(u*2.6);
        for(let i of [-1,1]){
          c.save();c.scale(f*i,1);line([0,-8,7,-10,15,-9,15,8,8,7,0,9,0,-8],ink,.9,'#ffedba');
          for(let j=0;j<4;j++)line([3,-5+j*3.1,10,-6+j*3.1,13,-5.6+j*3.1],'#835638',.64);
          c.restore()
        }
        twinkle(11-22*v,-7+v*11,3);break
      }
      case 'photo':
        c.rotate(.19-.38*v);c.fillStyle='#ffeed2';c.fillRect(-14,-10,28,20);
        c.fillStyle='#4c5165';c.fillRect(-12,-8,24,14);
        for(let j=-1;j<=1;j++){dot(j*7,-2,2.25,'#ffcf92');oval(j*7,3.5,3.25,2.65,'#997454')}
        twinkle(-11+22*v,-7,5);break;
      case 'lens':
        c.translate(6*sin(turn*u),-4*sin(2*turn*u));
        line([a*.7,a*.7,a*1.55,a*1.55],ink,4.5);line([a*.7,a*.7,a*1.55,a*1.55],gold,2.2);
        oval(0,0,a,a,'#73dfff45',ink,2.9);oval(0,0,a,a,null,pale,1.45);
        twinkle(-.53*a,-.52*a,3.4);break;
      case 'write':{
        const p=[];let X=0,Y=0;
        for(let i=0;i<=50;i++){
          X=a*v*i/50;Y=sin(X*1.28)*1.55+cos(X*2.25)*.6;p.push(X,Y)
        }
        line(p,'#24385799',2.4);line(p,b||pale,1.1);line([X,Y,X+4,Y-9],ink,3.1);line([X,Y,X+4,Y-9],b||pale,2.3);
        twinkle(X,Y,2.4);break
      }
      case 'tiles':case 'blank':{
        const chars=Array.from(String(a)),r=chars.length>3?8.6:10.4;
        const color=b||gold;
        c.translate(0,-2.6*sin(u*PI));
        for(const [j,char] of chars.entries()){
          const f=smooth(u*3.1-j*.33);
          if(f===0)continue;
          c.save();c.translate((j-(chars.length-1)/2)*r*2.26,7*(1-f)+.94*sin(3*t+j));
          c.rotate((1-f)*.24);c.scale(.65+f*.35,.65+f*.35);
          halo(0,0,1.9*r,color,.75);
          const g=c.createLinearGradient(0,-r,0,r);
          g.addColorStop(0,'#555091');g.addColorStop(.6,'#24234b');g.addColorStop(1,'#31213d');
          const q=r*.68;
          line([-q,-r,q,-r,r,-q,r,q,q,r,-q,r,-r,q,-r,-q,-q,-r],color,1.05,g);
          for(const d of [-1,1])for(const k of [-1,1])dot(.72*d*r,.72*k*r,.53,pale);
          c.save();
          if(name==='blank'){
            c.beginPath();c.rect(-r,-r,r*2,2*r*(1-smooth((u-.23)*1.6)));c.clip()
          }
          c.textAlign='center';c.textBaseline='middle';
          c.font='bold '+(1.43*r)+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
          c.fillStyle=pale;c.fillText(char,0,.7);c.restore();
          if(name==='blank'){
            for(let k=0;k<8;k++)twinkle((rand(k)-.5)*r*2,r*(1-2*v)-3*rand(4+k),1.25+sin(k+t*6),white)
          }else twinkle(-r+2*r*v,-r,2.9,color);
          c.restore()
        }break
      }
      case 'moko':{
        // Spring off the page, compress on landing and flutter the ink tuft.
        const rise=sin(PI*u),blink=1-.89*Math.pow(Math.max(0,cos(9*t+2)),18);
        oval(a*v,8,9-2*rise,1.9,'#190d3044');
        c.translate(a*v, -rise*10+1.6*cos(t*6)-1.5);
        c.rotate(h?turn*h*v:.14*sin(t*4));
        const squash=.1*cos(2*PI*u);c.scale(1+squash,1-squash);
        const body=c.createRadialGradient(-4,-5,1,0,0,11);
        body.addColorStop(0,'#624990');body.addColorStop(.56,'#24193f');body.addColorStop(1,'#0c0c20');
        c.beginPath();c.moveTo(-4,-7);c.quadraticCurveTo(-8,-14,2+sin(t*6)*3,-17);
        c.quadraticCurveTo(-1,-12,5,-8);shape('#421d71','#d5a4ff',.83);
        for(let k of [-1,1])oval(k*10,1-1.7*sin(t*5),3.1,2.1,'#422b61','#dbbefe',.76,k*.48);
        oval(0,0,10.4,9.4,body,'#e1c1ff',.92);
        for(let k of [-1,1]){
          oval(4.5*k,-1.4,1.44,2.73*blink,gold);
          dot(4.5*k-.25,-2.45*blink,.64,white);oval(6*k,2.5,1.56,.8,'#e883ac')
        }
        c.beginPath();c.moveTo(-2.7,2);c.quadraticCurveTo(0,b===-1?-.8:6.3,2.7,2);shape(null,pale,.84);
        twinkle(1+sin(6*t)*3,-16,2.7,pink);break
      }
      case 'crest':case 'shield':{
        const r=a*(.72+.28*smooth(3*u)),color=b||blue;
        halo(0,0,1.53*r,color,.5);
        if(name==='shield'){
          c.beginPath();c.moveTo(0,-r);c.lineTo(r*.87,-r*.6);
          c.quadraticCurveTo(.88*r,.51*r,0,r*1.13);c.quadraticCurveTo(-.88*r,.51*r,-.87*r,-.6*r);
          c.closePath();shape('#265096b8',color,1.15)
        }else{oval(0,0,r,r,'#453277e0',gold,1.27);oval(0,0,r*.81,r*.81,null,pale,.43)}
        star(0,-1,r*.59,gold,pale);
        for(let i of [-1,1])twinkle(i*r*cos(4*t),i*r*sin(4*t),3.5,color);
        break
      }
      case 'flame':{
        halo(0,-9,23,'#ff9736',.67);
        for(let i=0;i<8;i++){
          const f=(rand(i)+t*.65)%1;
          dot((rand(i+23)-.5)*18+sin(t*7+i)*1.5,-27*f,1.1*(1-f),gold)
        }
        for(let j=0;j<3;j++){
          c.save();c.scale(1-.23*j,1-.26*j);
          c.beginPath();c.moveTo(0,1);
          c.bezierCurveTo(-12,-2,-9,-10,-3+sin(t*9)*2,-12);
          c.quadraticCurveTo(1,-15,3*sin(t*8),-23-2*sin(t*7));
          c.quadraticCurveTo(4,-18,5,-10);c.quadraticCurveTo(8,-11,7,-15);
          c.bezierCurveTo(13,-4,5,1,0,1);shape(['#f14820','#ff9f13','#fff9a5'][j],pale,.45);c.restore()
        }break
      }
      case 'crane':{
        const [x,y]=fly(v,0,0,a,b,h);
        c.translate(x,y+sin(7*t)*1.1);c.rotate(.07*cos(6*t)-.14);
        for(let i of [1,-1]){
          const w=sin(7*t)*10*i-3;
          line([-3,1,-12,w-6,6,1,-3,1],'#9d6e40',.57,i===1?'#ffc272':'#fff5d4');
          if(i===1)line([-17,-5,-6,0,5,-1,12,-11,15,-7,11,-8,7,2,-2,5,-17,-5],'#956140',.56,'#fff9e4')
        }
        twinkle(-12,-5,3);break
      }
      case 'bridge':{
        const arc=8+3*sin(t*5)*(1-v),drop=x=>arc*(1-x*x/900);
        for(let j of [0,-10]){
          const pts=[];for(let x=-30;x<=30;x++)pts.push(x,drop(x)+j);
          line(pts,'#50281d',2);line(pts,'#ffd383',.94)
        }
        for(let x=-30;x<=30;x+=5){
          const y=drop(x);if(x%10===0)line([x,y,x,y-11],pale,.84);
          line([x-2,y-1,x+2,y-1],x<60*v-30?gold:'#bd7954',2.4)
        }
        twinkle(60*v-30,drop(60*v-30)-3,4);break
      }
      case 'towers':{
        for(let k=0;k<4;k++){
          const x=(k-1.5)*14,y=k%2?0:3;
          c.save();c.translate(x,y);
          line([-4,6,-3,-5,3,-5,4,6,-4,6],pale,.7,'#454f89');
          line([-6,-4,0,-12,6,-4,-6,-4],gold,.62,'#734981');
          line([0,0,0,3],blue,1.9);c.restore()
        }
        trail(u,f=>[42*f-21,-11-3*sin(3*PI*f)],b||gold);break
      }
      case 'chain':{
        const f=a===1?v:0;
        for(let side of [-1,1])for(let i=0;i<4;i++){
          const x=side*(2.5+5*i+9*f),y=2*sin(i*.88+t*4)+12*f*f;
          oval(x,y,4,i%2?1.3:2.8,null,ink,2.52);oval(x,y,4,i%2?1.3:2.8,null,gold,1.46)
        }
        twinkle(0,0,4+3*sin(PI*v));break
      }
      case 'serpent':{
        const body=[],Y=x=>3.4*sin(x*.28-6*t);
        for(let x=-16;x<=16;x++)body.push(x,Y(x));
        for(let k of [-1,1])line([k*5,Y(k*5),k*5,8+sin(t*6)*k*2,k*5+3,8+sin(t*6)*k*2],pale,2.1);
        line(body,ink,5);line(body,green,3.7);
        oval(16,Y(16),4.5,3.4,green,ink,.78);dot(17,Y(16)-1,1,ink);
        line([20,Y(16),23+2*sin(12*t),Y(16)+1],red,.96);break
      }
      case 'boat':{
        c.translate(26*u,-1.7*cos(t*4));c.rotate(.18*sin(t*4));
        line([-16,0,16,0,10,6,-10,6,-16,0],pale,1,'#733e28');
        line([0,0,0,-20],ink,1.23);
        c.beginPath();c.moveTo(1,-19);c.quadraticCurveTo(13+sin(t*6)*2,-12,12,-2);
        c.lineTo(1,-2);shape('#fff7db','#c2793c',.76);star(5,-7,2.4,gold,ink);break
      }
      case 'beast':{
        c.translate(0,2*sin(3*t));c.scale(a,a);halo(0,0,28,white,.6);
        for(let i=0;i<9;i++){
          oval(10*sin(i*2.4),7*cos(i*2.4),7+1.5*sin(t*4+i),6,'#ddfaffc8')
        }
        for(let k of [-1,1]){
          line([k*15,-5,k*15,-16,k*6,-9],'#99c6fc',.77,'#effaff');
          oval(k*6,-1,2.73,1.45,'#45295a',white,.56,-k*.48)
        }
        oval(0,5,3.6,2.3+1.64*sin(8*t),'#4d497b',white,.64);break
      }
      case 'pegasus':{
        // Each pair of legs has a separate stride. Wings fold at the elbow.
        const beat=sin(t*5.6),y=3.4*sin(t*5.6+.7)-17*sin(u*PI);
        c.translate(136*u,y);c.rotate(-.14*cos(PI*u));c.scale(.88,.88);
        for(let j=0;j<4;j++){
          c.beginPath();c.moveTo(-9,1);
          c.bezierCurveTo(-19,-5+j,-20,9*sin(t*5+j*.6),-29,5+j*1.5+3*cos(6*t+j*.4));
          shape(null,j%2?'#f8cc5a':'#fff7ce',2.1)
        }
        const wing=(size,color)=>{
          c.save();c.scale(size,size);
          c.rotate(.28+beat*.63);
          for(let k=0;k<6;k++){
            const tip=-21+1.9*k;
            c.beginPath();c.moveTo(3,0);c.quadraticCurveTo(-1,-12,-21+k*3.2,tip);
            c.quadraticCurveTo(-21+k*3.2,tip+9,-6,0);shape(color,'#ad89d6',.66)
          }
          c.restore()
        };
        const leg=(origin,j,k)=>{
          const p=t*5.6+k*PI+.42*j;
          const knee=origin+3*j+3.4*cos(p),ky=7+1.6*sin(p),toe=knee+5*j+4*sin(p);
          const path=[origin,0,knee,ky,toe,11+2*cos(p)];
          line(path,'#9579b3',4.3);line(path,k?'#c4dafc':white,2.75);
          oval(toe,11+2*cos(p),2.5,1.6,gold,ink,.62,.2*j)
        };
        wing(1.18,'#cedbf8');leg(-8,-1,1);leg(8,1,1);
        oval(0,0,13,6,white,'#9678aa',.85);
        leg(-8,-1,0);leg(8,1,0);
        c.save();c.translate(8,-2);c.rotate(.1*beat);
        line([-3,-1,1,-15,4,-17,12,-9,11,-5,4,-7,3,2], '#9678aa',.85,white);
        line([1,-15,-4,-13,-9,-10,-5,-10,-7,-6,-1,-8,3,-15], '#dc972a',.6,'#ffe9a1');
        line([3,-14,4,-19,6,-14],ink,.52,white);
        oval(6.4,-11,1.25,1.32,ink);dot(6.8,-11.6,.46,white);
        oval(10,-7,2.9,1.8,'#ffcaba',ink,.54,.35);dot(11,-7,.47,ink);
        c.restore();wing(.98,'#fffdf1');star(0,-1,3.3,gold,ink);break
      }
      case 'chick':{
        const jump=abs(sin(3*PI*u)),phase=t*11;
        c.translate(a*v,0);oval(0,7,8-3*jump,1.2,'#3f1b2666');
        c.translate(0,-jump*18);c.rotate(.19*cos(phase));
        for(let k of [-1,1]){
          line([k*2,3,k*3+sin(phase)*2*k,7,k*3+sin(phase)*2*k+2,7],'#ffb145',1.28)
        }
        oval(0,0,7,5,white,ink,.64);oval(-5,1,5.4,2.8,'#ffd980',ink,.66,sin(phase)*1.2);
        for(let k=0;k<3;k++)oval(3.7+k*1.9,-9+abs(k-1),1.5,2.5,red,ink,.55);
        oval(5.6,-4,5.3,4.7,white,ink,.68);dot(7,-5,1,ink);
        line([10,-5,14,-3,10,-2],ink,.7,gold);break
      }
      case 'pup':{
        c.translate(a*v,-12*abs(sin(PI*u*2)));
        for(const k of [-1,1])line([k*4,1,k*(6+2*sin(t*9)),7],ink,3.9);
        line([-7,1,-10,-2+sin(t*10)*3,-13,-5+sin(t*10)*3],gold,2.8);
        oval(0,0,9,5,'#f2a845',ink,.79);oval(6,-5,7,6,'#ffc26b',ink,.83);
        oval(1,-6,3,6,'#994a27',ink,.67,sin(t*7)*1.2);oval(10,-3,4.8,3,pale,ink,.58);
        dot(8,-7,1.1,ink);dot(14,-4,1.4,ink);oval(10,.5,1.4,2.3,pink,ink,.4);
        break
      }
      case 'sew':{
        const x=128*u, Y=x=>3.4*sin(x*PI/18);
        const pts=[0,0];for(let i=1;i<=x;i++)pts.push(i,Y(i));
        line(pts,'#6a3c88',2.4);line(pts,gold,1.46);
        for(let i=0;i<x-2;i+=18)twinkle(i,Y(i),2+sin(5*t+i),white);
        c.translate(x,Y(x));c.rotate(.49*cos(x*PI/18));
        line([0,-1.44,24,0,0,1.44,-1,0,0,-1.44],ink,.52,'#fff4ae');
        oval(2,0,2,.68,'#935599');twinkle(22,0,3.4+sin(t*5));break
      }
      case 'sail':{
        for(let j=0;j<3;j++){
          const f=(u+j*.32)%1,x=156*f;
          c.save();c.translate(a<0?156-x:x,3*sin(f*9+t+j)-9*(j%2));c.rotate(.13*sin(4*t+j));
          c.scale(j===0?1:.67,j===0?1:.67);
          line([-9,0,1,-12,9,1],pale,.72,'#cdedff');
          line([-15,-5,0,-1,15,-5,8,4,-8,4,-15,-5],white,.8,'#4da4ef');
          line([0,0,8,4,15,-5],white,.7,'#9fddff');line([-13,7,9,7],blue,.93);
          c.restore()
        }break
      }
      case 'storm':{
        for(let j=0;j<12;j++){
          const theta=t*1.72+j*turn/12,r=28+8*(j%3);
          const x=r*cos(theta),y=.44*r*sin(theta);
          c.save();c.translate(x,y);c.rotate(.55*sin(theta+j));
          const a=sin(t*3+j);line([-6,-2,1,-2+a,7,-2,5,2,1,2+a,-6,2,-6,-2],pale,.48,j%3?'#83c4ff':'#ffde72');
          c.restore()
        }break
      }
      case 'bloom':{
        c.rotate(t*.46);const r=5+6*smooth(u*2);
        halo(0,0,r*2,gold,.72);for(let i=0;i<7;i++){c.rotate(turn/7);oval(0,-r*.72,r*.42,r*.76,'#fa8840','#fff2ae',.85)}
        star(0,0,r*.56,pale,ink);break
      }
      case 'upRain':{
        for(let i=0;i<19;i++){
          const x=rand(4+i)*185,y=-(180*u+rand(i)*180)%180;
          const h=5+4*rand(i);line([x,y+h,x,y],blue,.72);dot(x,y,1.3,white)
        }break
      }
      // Lights, marks, and lines follow details in the square page artwork.
      case 'trace':case 'loop':case 'coil':case 'comma':case 'stitchPath':{
        const color=typeof d==='string'?d:typeof h==='string'?h:gold;
        const at=f=>{
          if(name==='trace')return fly(f,0,0,a,b,h);
          if(name==='loop')return [a*sin(turn*f),-b*cos(turn*f)];
          if(name==='coil')return [(21-12*f)*cos(turn*3*f),(13-8*f)*sin(turn*3*f)];
          if(name==='comma')return [9*sin(6*f)-1,39*f-15];
          return [79*f+23*sin(3.7*PI*f),-113*f]
        };
        const pts=[];let X=0,Y=0;
        for(let j=0;j<68;j++){[X,Y]=at(v*j/67);pts.push(X,Y)}
        c.save();c.shadowColor=color;c.shadowBlur=10;
        line(pts,'#39225066',2.2);line(pts,color,1.18);line(pts,white,.36);c.restore();
        twinkle(X,Y,4*pulse,color);
        if(name==='stitchPath')for(let j=0;j<13*v;j++){const [x,y]=at(j/13);twinkle(x,y,2.3*pulse,gold)}
        break
      }
      case 'steady':case 'breath':{
        const f=name==='steady'?1:.68+.32*sin(turn*u-1.5);
        halo(0,0,a*f,col,.48*f);
        if(name==='steady')twinkle(0,0,a*.22,col);
        else{c.globalAlpha*=.45;oval(0,0,a*f,a*f*.85,null,col,.56)}
        break
      }
      case 'beads':case 'shineRow':case 'gaps':{
        const color=h||gold;
        for(let j=0;j<a;j++){
          const f=smooth(u*(a+.75)-j),x=j*(b||16),y=name==='shineRow'?sin(j*4)*5:0;
          if(!f)continue;
          if(name==='gaps'){c.save();c.globalAlpha*=f;c.setLineDash([2,1]);c.strokeStyle=pale;c.lineWidth=.85;c.strokeRect(x-31,-7,13,14);c.restore();continue}
          halo(x,y,(name==='shineRow'?17:10)*f,color,.8);
          if(name==='beads'){dot(x,y,3.6*f,color);dot(x-.7,y-1,1.7*f,white)}
          twinkle(x,y,(name==='shineRow'?6:4)*f,color)
        }break
      }
      case 'starsIn':case 'starsHome':case 'stars4':{
        for(let j=0;j<4;j++){
          const f=smooth(u*1.6-.2*j),a=j*PI/2+.72;
          let x=cos(a)*12,y=sin(a)*12;
          if(name==='starsIn'){x*=3.7-3.7*f;y*=3.7-3.7*f}
          if(name==='starsHome'){x=(j-1.5)*21;y=-22*(1-f)}
          star(x,y,5+.9*sin(6*t+j),gold,pale);twinkle(x-2,y-3,2.3,gold)
        }if(name==='starsIn')halo(0,0,25,gold,smooth((u-.68)*4));break
      }
      case 'beats':{
        const f=(u*a)%1;
        c.globalAlpha*=1-f;oval(0,0,3+20*f,3+20*f,null,pale,1.6-.95*f);
        for(let j=-1;j<=1;j++){const x=(9+14*f)*sin(j*.52),y=-(9+14*f)*cos(j*.52);line([x,y,x*1.36,y*1.36],gold,1.5)}
        break
      }
      case 'disperse':case 'gather':{
        const f=name==='gather'?1-v:v;
        halo(0,0,21,col,.88*(1-f));
        for(let i=0;i<21;i++){
          const r=f*(.36+rand(i)*.64)*(name==='gather'?57:a),q=i*2.4+f*1.5;
          twinkle(r*cos(q),r*sin(q)*.72+(name==='gather'?52*f:-15*f),(.4+2.6*rand(i+20))*(1.05-f),col)
        }break
      }
      case 'ribbon':case 'unravel':{
        for(let k=0;k<(name==='unravel'?4:1);k++){
          const top=[],bottom=[],mid=[];
          for(let j=0;j<=42;j++){
            const f=(j/42)*v,x=a*f+sin(f*7+t*2)*f*2,y=b*f+sin(12*f-t*3+k*.6)*5*f+k*f*2.3;
            const w=(h?7:4)*(.78+.22*cos(f*13-t*3)),dx=w*b/Math.hypot(a,b),dy=-w*a/Math.hypot(a,b);
            top.push(x+dx,y+dy);bottom.unshift(x-dx,y-dy);mid.push(x,y)
          }
          if(name==='unravel')line(mid,k%2?pale:gold,.8);
          else {line([...top,...bottom,top[0],top[1]],pale,.55,h?'#ffe3a7e6':'#72bdffe6');line(mid,white,.7)}
          twinkle(mid.at(-2),mid.at(-1),3.3,name==='unravel'?gold:blue)
        }break
      }
      case 'fold':{
        const w=22*(a===2?1:.12+.88*abs(cos(v*PI))),g=a===2?v:0;
        c.rotate(-.09+.2*v);
        line([-w,-12+10*g,w,-12+10*g,w*(1-.44*g),12,-w*(1-.44*g),12,-w,-12+10*g],'#a68352',.8,a===2?'#bce3ff':'#fff3cb');
        line([-w,-12+10*g,0,9-20*g,w,-12+10*g],'#b8a77f',.68,a===2?'#e1f5ff':'#ffe5b8');twinkle(w,-12+10*g,2.8);break
      }
      case 'stairs':{
        for(let k=0;k<7;k++){
          const f=smooth(u*8-k);if(!f)continue;
          c.save();c.translate(11*k,-9*k+6*(1-f));c.scale(1-.062*k,f);
          line([-17,0,1,-4,16,0,-1,5,-17,0],'#ad843d',.7,'#ffefad');
          line([-17,0,-1,5,-1,9,-17,4,-17,0],gold,.6,'#d9a149');
          line([-1,5,16,0,16,4,-1,9,-1,5],pale,.6,'#ffc95b');
          twinkle(12,0,3.7);c.restore()
        }break
      }
      case 'mirrorTower':{
        for(let j=0;j<a;j++){
          const x=(j-(a-1)/2)*20,H=a===1?26:14+(j%2)*9;
          for(let side of [-1,1]){
            c.save();c.translate(x,0);c.scale(1,side);
            c.globalAlpha*=side===1?.83:.5;
            c.beginPath();c.rect(-11,-(H+9)*(side===1?v:1),22,H+10);c.clip();
            line([-6,0,-6,-H,0,-H-8,6,-H,6,0],blue,.8,'#c5eaffbc');
            for(let k=1;k<H/6;k++)line([-4,-6*k,4,-6*k],pale,1);
            c.restore()
          }
        }
        line([-12*a,sin(t*3),12*a,-sin(t*3)],blue,.8);break
      }
      case 'outline':{
        // Trace the drawn mane, ears and tail on page 5.
        const p=[[-23,-31],[-18,-39],[-16,-31],[-9,-40],[-8,-29],[-4,-17],[13,-11],[20,-17],[36,-12],[43,-4],[49,-10]];
        const q=[];for(let i=0;i<=40;i++){const f=i*v*(p.length-1)/40,k=Math.min(Math.floor(f),p.length-2);q.push(...fly(f-k,...p[k],...p[k+1],0))}
        line(q,gold,1.6);line(q,white,.55);twinkle(q.at(-2),q.at(-1),4);break
      }
      case 'cart':{
        c.translate(8*v,-2*sin(PI*u));c.scale(.4+.6*v,.4+.6*v);
        line([-22,-10,-17,4,16,4,21,-9,-22,-10],gold,1.1,'#785139a9');
        for(let k=-2;k<=2;k++)line([k*8,-10,k*7,3],pale,.66);
        for(let x of [-12,12]){oval(x,8,5,5,'#a57634',pale,.8);c.save();c.translate(x,8);c.rotate(t*4);line([-4,0,4,0,0,0,0,-4,0,4],pale,.7);c.restore()}
        twinkle(18,-8,3);break
      }
      case 'ears':{
        for(let k of [-1,1]){
          c.save();c.translate(k*6,3);c.rotate(a===1?-.89*v:.42*sin(turn*u+k*PI/2));
          c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(-6,-4,0,-15);c.quadraticCurveTo(6,-4,0,1);shape('#fff8df','#937253',.73);
          oval(0,-6,1.35,5,'#edb4ad');c.restore()
        }break
      }
      case 'wing':{
        c.scale(a,1);c.rotate(.23*sin(t*4));
        for(let k=0;k<6;k++){
          const x=12+3.8*k,y=-24+3*k;
          c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(8,-15,x,y);
          c.quadraticCurveTo(x-1,y+12,1,6);shape('#edf4ffb3','#e0eeff',.76)
        }break
      }
      case 'egg':{
        c.translate(30*(1-v),-36*(1-v));c.rotate(-.3+.3*v);
        c.scale(1+.15*sin(v*PI),.86+.14*v);
        oval(0,0,12,8,'#fffbe8','#dcb77c',.68);oval(1,-.3,5.2,4.2,'#ffb72e','#d99032',.6);dot(-.7,-2.1,1.3,pale);break
      }
      case 'dive':case 'dash':{
        c.scale(.76,.76);c.translate(38*v,name==='dive'?108*v:-83*v);c.rotate(name==='dive'?.12:-.12);
        cue('pegasus',t,u,[]);break
      }
      case 'sixChicks':{
        for(let j=0;j<6;j++){
          const q=smooth(1.44*u-j*.075),f=a<0?1-q:q;
          c.save();c.translate(16*j+(j-2.5)*6*f,(-18-12*(j%2))*f);
          if(f>.08){c.scale(.72*f,.72*f);cue('chick',t,f,[0])}
          else if(a<0)twinkle(0,0,4,gold);
          c.restore()
        }break
      }
      case 'tumble':c.translate(112*u,-23*sin(PI*u));c.rotate(2*turn*u);cue('pup',t,u,[0]);break;
      case 'feather':{
        c.translate(12*sin(u*PI*3),a*v);c.rotate(.24+.6*sin(u*PI*3+.35));
        c.beginPath();c.moveTo(0,12);c.quadraticCurveTo(-12,-1,1,-16);c.quadraticCurveTo(12,-6,0,12);shape('#fff6dfed','#d3b894',.62);
        line([0,15,1,-12],'#a58d72',.66);for(let k=0;k<5;k++){let y=6-k*3;line([-4,y-3,0,y,5,y-4],'#cebb98',.47)}break
      }
      case 'horn':{
        c.rotate(.13-.56*v);if(a===1)c.scale(cos(PI*v),1);else c.translate(-9*v,6*v);
        line([-14,3,-14,-2,2,-3,13,-11,13,11,2,3,-14,3],ink,.8,'#eab252');
        oval(13,0,3.4,11,'#b66d34','#fff2b1',.9);line([-10,3,-10,7,-5,7,-5,3],gold,1);twinkle(7,-6,3);break
      }
      case 'threadPull':{
        const pts=[],color=a===3?'#352051':a===4?'#fe883b':'#f4d682';
        for(let k=0;k<=54;k++){const q=k/54;pts.push(-31+62*q,cos(q*PI*(5-3*v))*(8-5*v)+3*sin(q*PI+t*2)-(a===2?14*sin(PI*q)*v:0))}
        line(pts,a===3?'#dabdff':'#65421d',2.5);line(pts,color,1.43);break
      }
      case 'drape':{
        const f=a===-1?1-v:v;
        for(let k of [-1,1]){
          c.save();c.scale(k,1);c.globalAlpha*=.83;
          const X=34*f;
          line([X,-29,39,-29,39,34,X-4,34,X+4,7,X,-29],gold,.83,a===-1?'#274688':'#5c3082');
          line([X+4,7,38,12],pale,1.5);c.restore()
        }break
      }
      case 'rabbit':{
        const f=a<0?1-v:v,hop=sin(PI*u);
        c.translate(48*f,-65*f-24*hop);c.scale((a<0?-1:1)*(.5+.55*f),.5+.55*f);
        oval(-3,3,10,6,'#fff7e6','#9a866b',.68);oval(5,-3,6,6,'#fff7e6','#9a866b',.68);
        for(let k of [-1,1]){oval(4+k*2.4,-13,2,7,'#fff6ea','#ab967b',.55,k*.22+.27*hop);oval(3*k,8,3,1.8,pale,ink,.45)}
        dot(7,-4,1.05,ink);dot(10.5,-2,1,pink);oval(-13,0,3,3,pale,'#ab967b',.5);break
      }
      case 'plate':{
        c.scale(.07+.93*abs(cos(PI*v)),1);c.rotate(.1*sin(t*3));
        line([-16,-13,16,-13,16,13,-16,13,-16,-13],pale,.86,'#a86d31');
        const flower=a===1?v>.5:v<.5;
        if(flower){for(let j=0;j<6;j++){c.rotate(turn/6);oval(0,-5,3,5,'#fa9840',pale,.49)}dot(0,0,2,gold)}
        else for(let j of [-1,1])for(let k of [-1,1])star(j*7,k*6,4,gold,pale);break
      }
      case 'budFlower':case 'flowerWave':{
        const count=name==='flowerWave'?a:1;
        for(let j=0;j<count;j++){
          const f=smooth(u*1.6-.76*j/count),r=count>1?6:13;
          c.save();c.translate((j-(count-1)/2)*20,count===1?0:sin(j*2.4)*6);c.scale(r/10,r/10);
          const color=count>1?'#66bfff':'#ff912c',open=a===0?0:f;
          halo(0,0,17,color,.58*f);
          for(let k=0;k<7;k++){c.save();c.rotate((k-3)*(.13+.77*open));oval(0,-5,3.1,6,color,pale,.6);c.restore()}
          dot(0,0,2.4,pale);twinkle(0,-4,2+2.5*f);c.restore()
        }break
      }
      case 'shrink':{
        const color=a===1?green:gold;
        c.translate(0,24*v);if(v<.77){c.save();c.scale(1-v,1-v);cue(a===1?'frog':'pup',t,u,[0]);c.restore()}
        halo(0,0,13,color,v);dot(0,0,3*v,color);break
      }
      case 'clockFace':case 'lastTick':{
        const r=name==='lastTick'?25:a;oval(0,0,r,r,'#16144654',pale,.88);
        for(let j=0;j<12;j++)dot(r*.88*sin(j*PI/6),-r*.88*cos(j*PI/6),.75,pale);
        function hand(angle,sz,w){line([0,0,sz*sin(angle),-sz*cos(angle)],ink,w+1);line([0,0,sz*sin(angle),-sz*cos(angle)],gold,w)}
        if(name==='lastTick')hand(-.68*(1-v),r*.86,1.15);
        else {hand((b+h/60)*PI/6,r*.56,1.6);hand(h*PI/30,r*.79,1.2)}
        dot(0,0,1.4,pale);twinkle(-r*.55,-r*.67,3*pulse);break
      }
      case 'phone':{
        c.translate(0,a<0?16*v:-16*v);c.rotate(-.49+(a<0?-.61:.2)*v);
        c.beginPath();c.moveTo(-11,-7);c.quadraticCurveTo(-15,7,-3,12);c.quadraticCurveTo(3,15,7,10);
        shape(null,ink,6);shape(null,'#e3ac69',4);oval(-11,-7,5,3.2,'#704a32',pale,.64);oval(7,10,3.7,5,'#704a32',pale,.64);
        if(a===1){c.translate(5,-6);cue('wave',t,u,[17,-30])}break
      }
      case 'waterSnake':{
        // A blue, legless water snake. The later idiom on p.72 has feet.
        let x=0,y=0;const pts=[],height=a===2?60:52;
        for(let i=0;i<=50;i++){
          const f=i/50*smooth(u*1.65);
          x=(a===2?30:13)*sin(8*f-t*2.3)*f;y=-f*height+sin(9*f)*5*f;
          pts.push(x,y)
        }
        line(pts,'#164f9a99',5);line(pts,'#77d9ff',3.5);line(pts,'#daffff',.78);
        oval(x,y,6,3.6,blue,white,.6);dot(x-2.6,y-.9,.9,'#272059');line([x-5,y,x-9,y+sin(t*8)],pink,.75);
        if(a!==2)oval(0,0,10+6*v,3+2*v,null,blue,.69);break
      }
      case 'tongue':{
        const l=12*abs(sin(PI*u*3));line([0,0,-l,1,-l-3,0,-l,1,-l-3,3],'#ff8795',1);break
      }
      case 'hat':{
        c.translate(a===2?109*v:6*sin(PI*u),a===-1?-36*(1-v):a===2?-99*v:30*(1-v)-19*sin(PI*u));
        c.rotate(a===2?turn*v:.49*sin(PI*u));
        oval(0,4,16,4,'#57341e',pale,.65);line([-10,3,-9,-7,-4,-8,5,-6,9,-8,11,3,-10,3],pale,.65,'#855538');line([-10,0,10,0],gold,1.7);break
      }
      case 'frog':{
        c.translate(a===2?58*v:0,a===2?-27*sin(PI*u):1.4*sin(t*3));
        for(let k of [-1,1])oval(k*8,5,5,3.6,'#78a040','#475733',.55,-k*.7);
        oval(0,2,10,7,'#79b44c','#41703d',.65);oval(0,5,7,3.8,'#e5e9a7');
        for(let k of [-1,1]){oval(k*5,-4,4,4,'#a4d97f','#41703d',.6);dot(k*5,-4,2.4,'#30321a');dot(k*5-.48,-5,.78,white);
          const r=2.7+(a===1?4.4*sin(PI*u):0);oval(k*7,3,r,r,'#d3eaa8','#719249',.49)}
        c.beginPath();c.arc(0,-2,5,.53,PI-.53);shape(null,'#4c6b35',.7);break
      }
      case 'hop':{
        const x=68*u,y=-26*u-11*abs(sin(a*PI*u));
        halo(x,y,12,green,.9);dot(x,y,3.8,green);
        for(let j=0;j<=u*a;j++)dot(68*j/a,-26*j/a,1.7,green);break
      }
      case 'notes':{
        for(let i=0;i<3;i++){
          const f=(u*1.4-i*.19);if(f<0||f>=1)continue;
          c.save();c.globalAlpha*=fade(f);c.translate(f*41+3*sin(9*f),-29*f+i*2);c.rotate(.18*sin(t*3+i));
          oval(0,0,3.1,2.1,gold,ink,.53,-.3);line([2,0,2,-11,8,-8],gold,1.6);c.restore()
        }break
      }
      case 'skiff':case 'cascade':case 'turnFleet':case 'fleet':{
        const count=name==='cascade'?5:name==='fleet'?a:name==='turnFleet'?4:1;
        for(let j=0;j<count;j++){
          c.save();
          if(name==='skiff'){c.translate(a*v,b*v+1.6*sin(t*3)-3*sin(PI*u));c.rotate(.08*sin(t*3))}
          if(name==='turnFleet'){c.translate((j-1.5)*27,6*sin(t*2+j*3));c.scale(.76*cos(v*PI),.76)}
          if(name==='fleet'){c.translate((j-(count-1)/2)*16,j%2*10+2*sin(t*2+j*3)-12*smooth(u*2-j/count));c.scale(.59,.59)}
          if(name==='cascade'){
            const f=1.44*u-j*.115;if(f<0||f>1){c.restore();continue}
            c.globalAlpha*=fade(f,.1);const k=a===-1?-1:1;
            c.translate(k*(98*f+12*sin(f*PI*3)),k*(-115*f)+j*2);
            c.rotate(-.75+.23*cos(f*turn*1.5));c.scale(.78,.78)
          }
          line([-11,1,0,-11,10,1],pale,.72,'#caebff');line([0,-11,0,2,10,1],white,.6,'#689fdf');
          line([-15,-4,0,1,15,-4,8,6,-8,6,-15,-4],white,.86,'#478ad5');line([0,1,8,6,15,-4],white,.6,'#9ed7ff');
          line([-12,8,11,8],blue,.85);twinkle(-10,-2,2.3);c.restore()
        }break
      }
      case 'lever':{
        oval(0,5,9,4,'#806243',pale,.65);c.rotate(-.58+v*.45);line([0,4,0,-13],'#9e7341',2.6);dot(0,-14,3.7,'#da8558');dot(-1,-15,1,pale);break
      }
      case 'clamp':{
        for(let k of [-1,1]){c.save();c.scale(k,1);c.translate(-24+(a===1?15:9)*v,a===1?3*sin(PI*u*3):0);
          line([-14,12,-8,0,6,-3],ink,6);line([-14,12,-8,0,6,-3],'#e8b86b',4);
          dot(-8,0,3.7,'#976235');dot(-8,0,1.6,gold);
          line([10,-6,4,-3,4,3,10,5],ink,4.4);line([10,-6,4,-3,4,3,10,5],'#dfb277',2.7);c.restore()}
        break
      }
      case 'mailRows':{
        for(let j=0;j<a;j++){const f=smooth(u*(a+1)-j);if(!f)continue;
          c.save();c.translate(((j%4)-(j<4?1.5:1))*29,j<4?-9:9);c.scale(f,f);
          line([-12,-7,12,-7,12,7,-12,7,-12,-7],ink,.56,'#fff0cc');
          line([-12,-7,0,2,12,-7],'#af8442',.63);dot(0,2,1.55,gold);c.restore()}break
      }
      case 'ticketHoles':{
        for(let k=0;k<(a?2:1);k++){
          c.save();if(k){c.translate(0,-18*(1-v));c.globalAlpha*=.73}
          line([-26,-9,26,-9,26,9,-26,9,-26,-9],ink,.75,k?'#c4eaff':'#fee2a5');
          for(let j=0;j<2;j++){let x=j*33-16+(a===2&&j&&k?6:0);const f=a?1:smooth(u*2-j);dot(x,0,3*f,ink);if(!a&&f>0&&f<1)twinkle(x,0,5*f)}
          c.restore()
        }break
      }
      case 'wind':case 'shreds':case 'socks':case 'cotton':{
        const ct=name==='socks'?4:name==='wind'?7:17;
        for(let j=0;j<ct;j++){
          const f=(u+rand(j))%1;c.save();c.globalAlpha*=fade(f)*.87;
          if(name==='wind'){c.translate(a*f*167,(rand(j+3)-.5)*75+6*sin(t*3+j));c.scale(a,1);
            c.beginPath();c.moveTo(-31,0);c.quadraticCurveTo(-16,-5,7,1);shape(null,'#e1faffbf',.95)}
          else if(name==='socks'){c.translate(116*f,-109*f+24*rand(j+21));c.rotate(5*f+j);
            line([-4,-10,4,-10,4,3,10,4,10,9,-4,9,-4,-10],pale,.65,j%2?'#bb7fd4':'#f79d7e');line([-4,-6,4,-6],pale,1.6)}
          else{c.translate(112*(rand(j+5)-.5)+18*f,(f-.5)*73);c.rotate(j+t*1.6);
            if(name==='cotton'){for(let k=0;k<3;k++)oval(2.5*k,2*sin(k),3.1,3,white)}
            else line([-7,-2,6,-2,4,1,7,3,-6,2,-7,-2],white,.6,'#abd4ff')}
          c.restore()
        }break
      }
      case 'bowls':{
        const count=a===8?8:a;
        for(let j=0;j<count;j++){
          const f=a===8&&j<7?1:smooth(a===8?u*1.7:u*(count+.7)-j);
          if(!f)continue;c.save();c.translate((j-(count-1)/2)*17,j%2*6-9*(1-f));c.scale(f,f);
          c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-6,9,0,9);c.quadraticCurveTo(6,9,7,0);shape('#f5e5c6','#9c652c',.64);
          oval(0,0,7,2.3,'#d3a158',pale,.64);line([-5,5,5,5],'#418aa9',.8);c.restore()
        }break
      }
      case 'plunge':{
        c.translate(74*v,80*v-11*sin(PI*u));c.scale(1.1-v,1.1-v);cue('moko',t,u,[0,1,1]);break
      }
      case 'cameraFlash':halo(0,0,43,white,.75*Math.exp(-10*u));twinkle(0,0,12*(1-v),pale);break;
      case 'rewind':case 'needle':{
        c.rotate(v*(name==='needle'?PI*.65:a*turn));
        if(name==='needle'){line([-14,12,13,-11],ink,2.5);line([-14,12,13,-11],gold,1.32);oval(15,-13,2.7,2.1,null,pale,.97);twinkle(15,-13,4)}
        else{c.scale(a<0?-1:1,1);c.beginPath();c.arc(0,0,17,-PI*1.28,0);shape(null,gold,1.72);line([13,-2,17,3,21,-2],pale,1.08,gold);twinkle(17,1,4)}
        break
      }
      case 'steam':{
        for(let j=0;j<3;j++){
          const f=(u*a+j*.09)%1,pts=[];
          for(let i=0;i<13;i++)pts.push(j*5+2*sin(i*.51+t*4)+f*8,-i*1.8*f);
          c.save();c.globalAlpha*=1-f;line(pts,white,1.04);c.restore()
        }break
      }
      case 'vortex':{
        for(let i=0;i<3;i++){
          const pts=[];
          for(let j=0;j<=60;j++){
            const q=j/60,a=q*turn*1.6+turn*i/3-t*1.74,r=(14+70*q)*(.84+.16*v);pts.push(r*cos(a),r*.53*sin(a))
          }
          line(pts,'#4394df85',2.3);line(pts,'#def9ffbf',.82);twinkle(pts.at(-2),pts.at(-1),3,blue)
        }
        cue('storm',t,u,[]);break
      }
      case 'apple':{
        c.scale(1-.71*v,1-.71*v);c.rotate(-.4);
        c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(0,16,10,0);c.closePath();shape('#fff0bf','#b53927',1.3);
        if(a===0){line([-9,0,-2,-7,8,0],pale,.65,'#ffe9ae');dot(0,3,.8,ink)}break
      }
      case 'tearCloth':{
        c.beginPath();c.rect(-44,-29,88,58);
        for(let i=0;i<=36;i++){let q=turn*i/36,r=(28+3*sin(7*q))*v;const x=r*1.32*cos(q),y=r*.81*sin(q);if(i===0)c.moveTo(x,y);else c.lineTo(x,y)}
        c.closePath();c.fillStyle='#dee8f1c9';c.fill('evenodd');c.strokeStyle='#fffce2';c.lineWidth=.66;c.stroke();break
      }
      case 'runner':{
        c.translate(102*v,0);cue('serpent',t,u,[]);break
      }
      case 'pile':{
        for(let j=0;j<12;j++){let f=a===1?smooth(u*13-j):1;if(f<=0)continue;
          let w=(28-j*1.8)*(a===1?1:1-v)+18*(a===1?0:v),y=-j*(a===1?4.2:4.2-3.1*v);
          c.save();c.translate(0,y+7*(1-f));c.rotate((j%3-1)*.13*(a===1?1:1-v));
          line([-w,0,w,-2,w-2,4,-w,5,-w,0],'#9a8ab1',.6,'#fff9e8');line([-w+3,2,w-4,0],'#ae9981',.45);c.restore()}break
      }
      case 'towerShake':{
        c.translate(2.3*sin(t*14),0);c.rotate(.075*sin(t*14));
        line([-10,20,-10,-20,0,-29,10,-20,10,20,-10,20],pale,1,'#455285d9');
        oval(0,-12,6,6,null,gold,1);line([0,-12,0,-17,0,-12,4,-10],gold,.75);
        for(let k of [-1,1])line([k*14,-7,k*18,-10,k*15,-15],pale,1);break
      }
      case 'clothFlower':{
        c.save();c.scale(1-v,1-v);cue('cotton',t,u,[]);c.restore();
        c.scale(v,v);cue('budFlower',t,u,[1]);break
      }
      case 'flatten':{
        c.save();c.scale(.35+.65*v,.35+.65*v);line([-24,-15,24,-15,24,15,-24,15,-24,-15],ink,.6,pale);c.restore();
        c.scale(1-.22*v,1-.35*v);cue('serpent',Math.min(t,.95),u,[]);break
      }
      case 'school':{
        for(let j=0;j<5;j++){
          c.save();c.translate(48-j*17,-25+6*j);c.scale(1-.85*v,1-.85*v);cue('fish',t,u,[-30,48,j*4]);c.restore()
        }break
      }
      case 'pony':{
        c.translate(a===1?34*v:a===-1?-92*v:0,a===1?18*v:a===-1?-34*sin(PI*u):0);
        const size=a===1?1-.85*v:.92;c.scale(a===-1?-size:size,size);
        cue('paperPony',t,u,[]);break
      }
      // Match each glint to an object already present in the printed illustration.
      case 'rooftop':case 'paperHarbour':case 'sevenLetters':case 'plateBack':{
        const points=name==='rooftop'?[[27,61],[41,17],[72,14],[97,20],[116,35],[159,66]]:
          name==='paperHarbour'?[[122,155],[155,155],[111,167],[158,167],[98,181],[133,181],[169,181]]:
          name==='sevenLetters'?[[74,140],[103,140],[132,140],[163,140],[69,167],[111,167],[147,167]]:
          [[148,93],[166,92],[149,111],[167,110]];
        points.forEach(([x,y],i)=>{
          const j=a===-1?points.length-1-i:i;
          const f=clamp(1.62*u-.62*j/(points.length-1));
          if(!f||f===1)return;
          c.save();c.translate(x,y);c.globalAlpha*=fade(f,.21);
          if(name==='paperHarbour'){
            oval(0,4,10+8*f,2+2.6*f,null,blue,.9);
            oval(0,4,8+6*f,1.6+1.6*f,null,pale,.55);
            twinkle(7*cos(PI*f),-4*sin(PI*f),3.8,blue)
          }else if(name==='rooftop'){
            // A small trail follows each hen from the chimney to her place on the roof.
            const q=smooth(f);
            trail(q,z=>[(z-1)*(i%2?7:-7),22*(1-z)-8*sin(PI*z)],gold);
            for(const k of [-1,1]){
              c.beginPath();c.ellipse(0,0,11+6*q,11+7*q,0,k*PI/2+.38+q,k*PI/2+2+q);
              shape(null,pale,.96)
            }
          }else{
            halo(0,0,10+3*sin(PI*f),gold,.75);
            twinkle(-7+14*f,-4*sin(PI*f),4,gold)
          }
          c.restore()
        });break
      }
      case 'programmeTime':{
        // Show the performance time as a printed medallion on the schedule.
        c.rotate(.12);c.scale(.9+.1*smooth(u*3),.9+.1*smooth(u*3));
        oval(0,0,16,16,'#14233c',gold,1.1);oval(0,0,13.7,13.7,'#ffedc3',pale,.7);
        for(let j=0;j<12;j++)dot(11.7*sin(j*PI/6),-11.7*cos(j*PI/6),.67,ink);
        line([0,-10.3,0,0],ink,1.3);line([0,0,0,7.1],ink,2.3);
        dot(0,0,1.6,'#a05820');twinkle(15*sin(turn*v),-15*cos(turn*v),4,gold);break
      }
      case 'flowerSide':{
        // Conceal the four-star face while displaying the opposite side.
        c.rotate(-.043);
        const metal=c.createLinearGradient(-17,-18,17,18);
        metal.addColorStop(0,'#efb75e');metal.addColorStop(.46,'#884017');metal.addColorStop(1,'#be7638');
        c.beginPath();c.roundRect(-20,-19,40,38,2);shape(metal,pale,1.1);
        c.strokeStyle=gold;c.lineWidth=.64;c.strokeRect(-18,-17,36,34);
        cue('budFlower',t,.35+.65*v,[1]);break
      }
      case 'shadowStudy':{
        // Show the change of viewing angle in a small close-up against the counter.
        const f=a<0?1-v:v;
        oval(0,0,26,16,'#132c4be8',gold,1.1);
        oval(0,-2,21,10,'#f8df9e','#fff6d4',1.1);
        oval(0,-1,19,8,'#be712b','#fda737',.74);
        c.save();c.clip();c.globalAlpha*=clamp(f*3);
        c.translate(-26*(1-f),0);c.beginPath();c.moveTo(-17,-3);
        c.bezierCurveTo(-9,4,-5,6,5,0);c.quadraticCurveTo(10,-4,16,-2);
        shape(null,'#241d36',1.7);c.restore();
        twinkle(19*cos(PI*u),-1+8*sin(PI*u),3.6,gold);break
      }
      case 'archery':{
        // Follow the wooden stave and the taut string in two distinct strokes.
        const wood=q=>[186-77*q*(1-q),12+71*q];
        const z=clamp(v*1.35),pts=[];
        for(let i=0;i<=42;i++)pts.push(...wood(z*i/42));
        line(pts,'#fff2bb',1.55);line(pts,gold,.8);
        if(z<1)twinkle(...wood(z),4.2,gold);
        else{
          const y=83-71*clamp((v-1/1.35)/(1-1/1.35));
          line([186,83,186,y],pale,.94);twinkle(186,y,4,gold)
        }break
      }
      case 'looseStitch':{
        const pts=[];
        for(let k=0;k<=36;k++){
          const q=k/36;
          pts.push(a*q+sin(q*PI)*sin(5*t)*(1-v),b*q+h*sin(PI*q)*(1-v))
        }
        line(pts,'#803806',1.15);line(pts,'#ff9b2f',.79);
        const i=2*Math.round(36*v);
        twinkle(pts[i],pts[i+1],3.4,'#ff9b2f');break
      }
      case 'shutter':{
        c.rotate(-1.05*v);oval(0,0,6.5,6.5,'#122949af',gold,.8);
        for(let i=0;i<6;i++){
          c.rotate(turn/6);const w=4.4-3.6*Math.sin(PI*u);
          line([w,0,5,-3.2],pale,.54)
        }
        const s=Math.pow(sin(PI*u),9);
        halo(0,0,20,blue,.86*s);twinkle(0,0,2+9*s);break
      }
      default:throw Error('Unknown Guozi action '+name)
    }
  }
  return {cue}
}
// Per-page subject positions and effects, matched only against that page.
const focus=[null,[106,137],[96,96],[84,75],[102,87],[104,83],[101,84],[103,90],[89,74],[99,66],[58,55],[99,113],[96,75],[102,89],[87,125],[141,95],[117,86],[109,100],[106,120],[100,71],[98,113],[75,52],[100,95],[90,89],[100,143],[85,113],[98,125],[92,93],[120,103],[112,83],[109,111],[92,119],[105,77],[98,69],[133,115],[109,123],[100,124],[109,139],[99,127],[104,89],[127,106],[108,127],[93,106],[109,141],[103,81],[117,140],[117,74],[109,125],[107,130],[102,98],[119,105],[98,133],[103,87],[103,116],[106,131],[101,122],[119,91],[116,94],[99,59],[102,90],[122,102],[103,86],[96,88],[119,97],[102,92],[118,122],[123,101],[92,102],[83,121],[106,124],[110,73],[67,95],[100,83],[95,87],[100,92],[96,74],[92,86],[97,111],[100,80],[97,106],[110,111]];
const storyCues=[
  [],
  [["寫完最後一個","write 36 166 46 a"],["打了個嗝","ping 145 125 25 a"],["拉開拉鍊","trace 121 142 47 -6 6 a"],["正鼓著肚子","breath 142 124 24 a"],["噹！","bell 35 20 1|wave 58 26 24 0"],["回音後頭","wave 143 120 29 185"],["請等我","wave 139 126 15 180"]],
  [["墨球自首","wave 152 51 17 160"],["耳朵湊近金色封口","breath 100 98 16 a"],["四顆光珠輪流亮起","beads 32 141 4 22 a"],["小手敲敲信封","ping 113 98 20 a"],["吐出一截藍紙","ribbon 100 116 61 34"]],
  [["藍光大門前集合","gateway 120 37 14 23 b"],["收進胸前的小口袋","photo 159 117"],["別好星形徽章","crest 81 99 10|.28 spark 81 99 19 a"],["四枚星星靠在一起","starsIn 98 32"],["翻開小宇的簿子","book 51 178"],["銀星隊的隊長辰辰","breath 119 72 14 b"]],
  [["補上「條」","ink 68 145 條 19"],["門就飛了出來","gateway 101 42 24 29 a"],["懸空停在三樓高","trace 78 63 47 0 -9 b"],["信封已經沿著摺痕展開","fold 89 141 1"],["金色紙階一層層往上長","stairs 69 124"],["墨球蹦上第一階","moko 48 120 40 1 1"]],
  [["許多白塔倒映在天上","mirrorTower 46 27 3"],["可以在空中畫畫的筆","glow 140 90 13 a"],["請畫出你想走的航線","path 67 164 76 -7 17"],["以安畫了一道弧","trace 49 100 77 -43 31 a"],["拿筆添了兩隻耳朵","outline 110 102"]],
  [["長得像匹馬","trace 52 62 60 -30 18 a"],["天馬行空","tiles 103 23 天馬行空 a"],["門頂叮叮叮叮亮了四下","beads 65 22 4 23 a"],["金線繃緊","trace 36 54 120 -3 0 a"],["一匹長著雪白翅膀的馬","pegasus 31 157|.12 spark 93 103 28 a"],["低頭嗅了嗅","wave 88 92 15 70"],["往後退了半步","steps 172 178 2 8 -4"]],
  [["一頭鑽進牠的鬃毛","moko 29 90 36 1 1"],["金線折成一輛小車","cart 129 65"],["馬往左歪頭","ears 124 117 1"],["牠拍了一下翅膀","wing 28 158 -1"],["在雲裡畫出一個漂亮的圓","loop 98 74 83 41 a"],["打了個響鼻","wave 142 171 23 0"]],
  [["一顆煎蛋","egg 51 58"],["一隻母雞","chick 23 42 72"],["白馬俯衝","dive 30 46"],["一群雞追著一條小黃狗","chick 16 167 110|.12 chick 27 183 124|pup 67 165 112"],["雞飛狗跳","tiles 101 24 雞飛狗跳 a"],["四點金光一閃","beads 110 48 4 15 a"]],
  [["六隻新冒出來的雞","rooftop 0 0 1"],["一隻小狗在空中翻了兩圈","tumble 31 48"],["屋頂上又多了六隻雞和一隻狗","rooftop 0 0 -1|.2 loop 80 48 26 15 a"],["遞給他一張紙","fold 130 151 1"],["照寫了一遍","write 80 170 28 b"],["只飄下來一根羽毛","feather 175 43 101"]],
  [["圈起兩條線索","loop 98 153 25 12 a|.4 loop 139 161 19 10 a"],["有人鼓掌","wave 58 35 27 0"],["啪，啪，啪，啪","beats 53 34 4"],["銅喇叭從耳邊拿開","horn 31 52"],["她小聲問","wave 60 29 13 35"]],
  [["金色的信是我寄的","mail 42 157 103 -17 14"],["解開纏在腿上的麵線","threadPull 97 151 1"],["墨球搶著說","wave 104 104 19 12"],["她抬起眼睛，笑了","breath 133 72 21 a"]],
  [["走進鐘塔","trace 62 171 45 -44 5 b"],["成百上千支銅喇叭","shineRow 22 63 5 38 a"],["每支喇叭的另一端","trace 26 32 155 6 -13 a"],["拉開一幅紫絨布","drape 98 81"],["比房子還大的玻璃鐘","loop 101 80 24 31 b|.24 glow 98 90 17 a"],["一年一度的成語大戲","gateway 99 77 27 35 a"]],
  [["轉動一枚舊銅筒","arc 103 157 17 1"],["鐘面先映出","loop 94 57 49 48 a"],["一隻白兔從畫紙蹦出","rabbit 78 129 1"],["兔子又跳回紙上","rabbit 78 129 -1"],["傳來一陣狗叫","wave 170 28 18 160"]],
  [["分成兩條","trace 91 91 -77 28 -9 b|trace 94 94 75 49 10 b"],["聲音從粗管裡傳出","wave 75 109 20 180"],["雞、飛、狗、跳","tiles 87 140 雞飛狗跳 a"],["四顆金珠一一亮起","beads 39 147 4 21 a"],["細管抖了一下","ping 147 119 13 b"],["一條藍紙帶滑出來","ribbon 148 144 32 35"]],
  [["翻過一塊銅牌","plate 156 102 -1"],["正面刻著一朵花","flowerSide 157 102"],["背面是四顆星","plateBack 0 0 1"],["牌子卡在四顆星那邊","ping 157 102 23 a"],["小滿已經用兩隻手護住","trace 121 128 57 -13 4 a"]],
  [["把那條紙帶攤平","ribbon 29 124 50 -13"],["空了四個位置","gaps 103 169 4"],["把紙帶貼在銅喇叭口","trace 59 126 48 -47 4 b"],["喇叭咳了一聲","wave 106 80 28 -15"],["縮成六顆亮點","sixChicks 61 55 -1"],["變回一個小小的金句點","shrink 153 103"]],
  [["指著兩隻黃狗","trace 38 83 40 16 8 a"],["戴著紅項圈","loop 79 91 13 5 r"],["背上浮著四點金光","beads 107 103 4 6 a"],["第二批雞狗也走了","disperse 113 103 25 a"],["吃到香腸","paw 45 174 3 10 -3"]],
  [["翻開今晚的節目單","fold 83 141 1"],["六點整","programmeTime 63 141"],["節目單垂到地上","ribbon 81 94 21 90 1"],["紙卷滾過地板","rollPaper 131 149"],["它還在滾","rollPaper 154 152"]],
  [["離六點還有一大段","arc 26 22 19 0.3"],["先找出細管","trace 105 151 72 20 18 b"],["她打電話來說","phone 49 157 1"],["傳來一聲慘叫","wave 161 167 38 -125"],["把頭撞進了窗框","burst 154 43 16 a"]],
  [["茶杯正冒著藍色的煙","mist 96 153 29 46"],["一條蛇從裡面抬起頭","waterSnake 96 153 1"],["杯弓蛇影","tiles 92 24 杯弓蛇影 b"],["伸出舌頭來了","tongue 74 100"],["茶裡的倒影","ripples 97 160 28|.16 trace 77 161 39 -3 -3 a"]],
  [["藍蛇在空中盤旋","waterSnake 62 74 2"],["把方伯伯的帽子挑了起來","hat 82 27 1"],["辰辰往左移一步","steps 92 172 2 -11 0"],["黑蛇不見了","shadowStudy 78 166 -1|.38 disperse 78 166 16 b"],["它又出現了","shadowStudy 78 166 1|.35 ripples 78 166 17"],["掛在牆上的一張弓","archery 0 0"],["細細的黑蛇卻紋絲不動","shadowStudy 78 166 1"]],
  [["藍桌巾蓋住弓","drape 160 76 -1"],["茶裡的黑影立刻消失","ripples 100 158 29"],["杯弓蛇影","tiles 107 27 杯弓蛇影 b"],["藍蛇慢慢消散","disperse 92 32 35 b"],["帽子落回他的頭頂","hat 56 47 -1"],["墨球拍手叫好","beats 34 97 3"]],
  [["辰辰掏出合照","photo 63 99"],["後面的樹枝","trace 58 85 18 -11 5 g"],["墨球湊過去看","breath 107 51 19 v"],["照片一翻過去","fold 67 90 1"],["濕答答的藍紙","shower 55 119 3 36"],["紙尾不住往一個方向飄","ribbon 53 125 92 13"],["小滿望著紙尾","breath 77 142 14 b"],["能找到阿嬤沒說完的話嗎","travel 68 138 75 -22 8 b"]],
  [["跟著藍紙來到","ribbon 170 144 -56 28"],["紙尾也跟著往前一跳","trace 162 157 -42 9 17 b"],["坐在青苔上的綠色小蛙","frog 95 147 0"],["小蛙鼓起兩邊臉頰","frog 95 147 1"]],
  [["井底之蛙","tiles 111 24 井底之蛙 g"],["這裡就多了牠","frog 160 159 0"],["眼裡映著一小圈天空","loop 78 124 37 37 b"],["鐘塔最尖的那一截","trace 75 128 0 -34 0 a"],["一座倒著的塔","mirrorTower 78 128 1"]],
  [["拿出一張牛皮紙","fold 107 122 1"],["把地圖翻到背面","trace 55 155 94 -28 19 a"],["他指著背面一條彎彎的小街","path 52 150 72 -16 -14"],["我家在這裡","ping 121 133 13 a"],["阿嬤的花燈店也在這裡","glow 121 133 13 a|.23 budFlower 121 131 1"]],
  [["青蛙忽然一跳","frog 44 66 2"],["小舌頭吐到井壁上","trace 106 42 31 10 1 b"],["紙帶黏在一道凹槽裡","trace 159 44 -62 37 -9 g"],["小蛙化成一顆綠點","shrink 102 57 1"],["在紙上跳了三下","hop 50 159 3"],["恰好點出一條沒畫過的路","path 49 157 75 -31 10"],["通到觀測站的地板下","trace 44 158 85 -28 7 g"]],
  [["用學徒鑰匙打開","key 161 73 1|.45 ping 176 73 16 a"],["吸鼻子的聲音又來了","wave 93 142 29 -100"],["鞋帶都飛了起來","threadPull 71 149 2"],["半張船票","ticket 95 177 8 -7 5 .7"],["沿摺痕把紙打開","fold 98 171 1"],["小男孩在唱歌","notes 93 172"]],
  [["摺紙機正忙著工作","gear 111 105 19"],["長長的藍紙從細管出來","ribbon 48 15 35 56"],["尖角翻過去","fold 84 71 2"],["變成一艘船","skiff 80 77 33 6"],["阿哲推開一扇小窗","door 150 54 27"],["窗外的船","sail 21 84 1|.3 sail 28 104 1"]],
  [["撿到一張皺巴巴的尋針啟事","fold 104 129 1"],["一根細細的金針","trace 82 163 46 -47 0 a"],["星形的小孔","flash 128 114 8 a"],["阿嬤的筆跡","write 75 140 35 a"],["把紙翻到背後","fold 101 126 1"],["店門口積了水","ripples 107 166 26"],["妳千萬不要一個人來找我","breath 132 116 19 a"]],
  [["墨球提醒","wave 61 49 18 -12"],["檢查過機器","gear 83 144 17"],["寫著「逆轉」的拉桿","tiles 116 139 逆轉 a"],["接好收紙袋","trace 104 130 57 9 5 a"],["拉桿只動了一小格","lever 95 135"],["三個大噴嚏","beats 103 59 3|mist 110 63 33 33"]],
  [["一艘船滑回機器","skiff 140 142 -90 -16"],["攤開的紙帶上","ribbon 28 169 113 -9"],["雲河猛地起了波浪","tide 105 101 143 7 24"],["所有船頭一起轉向","turnFleet 105 104"],["沿著瀑布往上爬","cascade 55 136"],["碰到塔頂","spark 151 35 19 a"]],
  [["裝上兩隻夾船的木手","clamp 86 55 0"],["互相握住","clamp 86 55 1"],["上下搖了起來","beats 85 53 2"],["紙上寫下「畫蛇添足」","write 38 162 64 a|.18 tiles 92 133 畫蛇添足 a"],["穩穩夾住","skiff 169 123 -14 -31"]],
  [["紙帶平放在手心","ribbon 64 169 72 -29"],["孩子吹了一段笛","notes 113 129"],["順著節拍用指頭輕敲","beats 108 141 4"],["小花才慢慢張開","budFlower 166 128 1"],["接著順流而下","cascade 181 23 -1"],["阿嬤是不是還有話要說","breath 165 127 17 o"]],
  [["一艘特別小的船","skiff 92 148 25 -18"],["縫著一朵橘色花苞","budFlower 115 116 0"],["把花放到小宇的掌心","trace 81 111 32 14 4 a"],["花就開了","budFlower 115 116 1"]],
  [["最後一通電話","phone 33 124 1"],["一事無成","tiles 100 24 一事無成 a"],["把話筒掛了","phone 32 125 -1"],["寫了七封道歉信","write 62 145 65 a|.18 sevenLetters 0 0 1"],["寫到『可是』","ink 109 174 可是 13"]],
  [["穿過雲層的送信船","trace 25 123 141 -48 18 b"],["五個人同時喊","wave 99 93 25 -90"],["慢慢飄向行李架","moko 87 159 46 1"],["替牠把票補上","ticket 46 141 66 11 12"],["紙票打了兩個孔","ticketHoles 115 151 0"]],
  [["船票重疊","ticketHoles 97 128 1"],["前面一個孔完全重合","ping 75 123 11 a"],["後面那個卻差了一小段","ticketHoles 97 128 2"],["沾到雨漬的地方","drip 143 103 29 3"]],
  [["藍紙船之間穿梭","skiff 27 167 124 -21"],["一陣濃霧迎面撲來","fog 99 183 174 91"],["細細的說話聲","wave 161 72 19 155"],["替他擋住風","wind 172 74 -1"],["悄悄散成了一條金線","unravel 177 69 -80 30"]],
  [["亮起了花燈","shineRow 107 35 4 23 a"],["掛起牌子","fold 160 82 1"],["小滿第一個衝下船","steps 36 182 5 12 -6"],["門縫底下全是水","ripples 155 139 24"],["水面飄著七艘空船","paperHarbour 0 0 1"],["可是……","wave 134 166 17 -75"]],
  [["小滿一推門","door 167 36 23"],["湯端高一點","mist 101 104 26 32"],["冒出藍紙船","fleet 114 147 5"],["擺好七隻碗","bowls 102 166 7"],["又補了第八隻","bowls 102 166 8"],["一直舔窗戶的馬","breath 89 47 14 b"]],
  [["七封信都還在","mailRows 96 162 7"],["後院的大水管","loop 75 37 30 21 a"],["順著管子流下來","skiff 70 46 17 87|.3 skiff 67 46 -15 79"],["撞上小滿的鞋","skiff 32 171 46 0|.69 burst 86 169 15 a"]],
  [["修鐘師","gear 163 164 15"],["鐘裡有一根金針","trace 68 162 65 -15 0 a"],["把成語和前後的話縫合起來","sew 21 156"],["針眼裡的星星都會亮著","flash 132 148 9 a"],["從鐘塔掉進排水管","travel 117 15 38 155 -3 a"]],
  [["走上小橋","trace 17 113 167 12 6 a"],["橋邊的雨從腳下飛上來","upRain 8 194"],["啪嗒啪嗒","beats 149 23 4"],["上城的水從這兒回到天上","upRain 8 194"],["腳邊的水珠","ripples 96 131 19"],["每一滴雨裡，都有好多閃亮的東西","upRain 8 194|.24 spark 102 40 29 b"]],
  [["透明地板","trace 65 143 115 -27 6 b"],["藍色的紙海","tide 125 166 120 -10 16"],["滿是亮晶晶的星點","shineRow 62 150 6 20 a"],["海底撈針","tiles 101 25 海底撈針 b"],["花襪子套住了","trace 112 52 22 47 1 r"],["襪子鼓了四個小包","beads 125 59 4 6 p"]],
  [["關上花燈","trace 14 66 25 -20 2 a|.23 disperse 40 38 17 a"],["亮點熄滅了一大半","disperse 96 167 49 a"],["另外一半還在眨","spark 75 170 19 b"],["從口袋裡拿出照片","photo 161 104"],["水珠照常一閃一閃","spark 90 174 22 b"],["只有遠處一點金光","steady 141 46 15 a|.2 steady 110 164 12 a"]],
  [["屏息望著那顆星","steady 154 174 17 a"],["卡在出水口的濾網上","loop 158 172 26 22 a"],["足夠長的墨線交給小宇","threadPull 73 132 3"],["打開專給墨精靈進出的小圓孔","gateway 96 41 49 21 b"],["墨球一溜煙鑽進紙海","plunge 62 82"]],
  [["墨線輕輕一動","threadPull 55 181 3"],["一下、兩下","beats 61 170 2"],["小宇和阿哲一起拉","trace 97 145 -70 52 2 v"],["咚地滾回阿嬤懷裡","moko 93 114 65 1 2"],["金星柔柔地暗下來","disperse 185 93 13 a"],["掏出相機","shutter 98 44|.3 spark 98 44 10 a"]],
  [["白馬從窗外探頭","breath 149 36 18 a"],["搶到中間的位置","moko 42 143 55 1 1"],["喀嚓","cameraFlash 34 50"],["辰辰看著照片","photo 59 150"],["還有一個模糊的人影","mist 75 64 29 48"],["銅筒推到燈下","trace 61 182 60 0 6 a"]],
  [["金針裝在舊唱機上","trace 124 115 25 44 0 a"],["針尖碰到銅筒的紋路","spark 151 162 15 a"],["金色的人影立刻站直","breath 88 44 36 a"],["一事無成","tiles 97 132 一事無成 a"],["開關旁","glow 56 181 12 a"]],
  [["銅筒倒轉了半圈","rewind 107 166 -0.5"],["碗碰到桌面","bowls 138 99 1"],["有人吹涼一口湯","steam 134 67 2"],["傳來一句很完整的話","wave 67 39 22 0"],["一事無成","tiles 101 143 一事無成 a"]],
  [["後面的聲音","wave 112 106 29 180"],["快轉鈕","arc 109 148 14 1"],["一聲喀","ping 110 142 17 a"],["掛斷了電話","phone 140 75 -1"],["銅筒又轉了一圈","rewind 104 142 1"],["花生湯煮好了","steam 135 110 1"]],
  [["她吸了一口氣","breath 80 64 19 a"],["阿嬤拿起那艘","skiff 98 153 10 -39"],["八艘裝著","fleet 96 167 8"],["開了一地的小藍花","flowerWave 99 166 8"],["那朵橘色的，開得最大","budFlower 110 98 1"]],
  [["東橋封閉","tiles 93 25 東橋封閉 a"],["畫出兩條路","path 98 105 -66 61 -9|.24 path 100 105 59 60 -3"],["四個字馬上送到","travel 98 105 -60 57 -1 a"],["走花朵這邊","trace 98 106 31 33 -8 a|.5 budFlower 130 141 1"],["尋針啟事放在圖上","fold 84 171 1"]],
  [["翻開筆記本","book 93 96"],["轉動金針","loop 95 141 30 30 a|.14 needle 95 141"],["小小的橘色線圈","loop 111 137 6 7 o"],["袖口的橘線","trace 141 125 20 -4 3 o"],["少了一截","looseStitch 159 121 -7 22 2"]],
  [["袖口被勾了一下","looseStitch 137 101 42 -22 5|.22 looseStitch 32 42 26 -7 2"],["聽見叮的一聲","ping 180 78 14 a"],["只剩下那四個字","gaps 61 39 4"],["寫下「斷章取義」","write 25 169 55 a|.17 tiles 74 133 斷章取義 a"],["鐘把話剪開了","shreds 98 111"]],
  [["末班船已經開了","trace 86 37 81 1 3 a"],["懷錶高高舉起","glow 58 37 18 a"],["五點三十五分","clockFace 58 36 15 5 35"],["白馬努力張開翅膀","wing 143 90 1"],["羽毛一根接著一根鬆成金線","unravel 156 66 -78 58"],["車子也攤成一張紙","fold 150 165 1"],["天馬行空","tiles 100 25 天馬行空 a"]],
  [["一陣風捲走街角的帽子","hat 51 142 2"],["襪子全吹走","socks 46 139"],["藍紙船紛紛散開","turnFleet 98 76"],["伸直成幾千條","ribbon 13 67 167 7|.2 ribbon 29 98 157 -52"],["繞成一個大漩渦","vortex 102 55"],["玻璃鐘開始試音","wave 107 56 32 0|wave 99 56 32 180"],["風暴已經開始","wind 4 93 1"]],
  [["梯子還在","trace 94 157 0 -120 5 a"],["取出一把長鑰匙","key 85 104 1.4"],["以安畫路","path 20 175 45 -8 7"],["阿哲負責修針座","gear 92 158 13"],["小滿把金針交給小宇","trace 107 146 38 8 3 a"],["鼻子輕輕靠上他的肩","breath 173 116 18 a"]],
  [["攤開兩隻手","trace 80 138 53 -25 7 a"],["左邊是陪阿嬤","glow 87 143 13 a"],["右邊是跟我飛上去","glow 137 115 12 b"],["半顆蘋果吃了","apple 143 115 0"],["低頭碰了碰右手","ping 133 118 13 a"],["墨球翻譯","wave 50 48 20 26"]],
  [["白馬起飛後","pegasus 32 139"],["比一條被單還寬","ribbon 13 12 152 33"],["馬往右","trace 86 95 77 10 8 a"],["鑽過一條剛剛好的縫隙","dash 30 130"],["耳朵一前一後轉動","ears 133 77 0"],["墨球恍然大悟","spark 64 71 11 a"]],
  [["紙帶又急又快","ribbon 13 61 159 -43|.18 ribbon 43 29 130 12"],["風就會鬆一點點","wind 180 81 -1"],["白馬鑽過第一個空檔","dash 42 153"],["他們鑽過第二個","dash 22 117"],["一圈一圈捲好","coil 79 146"]],
  [["忽然喊出「鋪天蓋地」","tiles 103 30 鋪天蓋地 a"],["一條巨大的棉被從天而降","fallBlanket 136 47"],["墨球瞪大眼睛","burst 66 133 14 a"],["棉被裡傳出方伯伯的聲音","wave 153 81 27 155"],["漫天棉絮裡","cotton 99 89"]],
  [["方伯伯喊","wave 142 127 24 182"],["扯得零零散散","shreds 78 51"],["墨球趴在他耳邊","wave 70 127 14 2"],["好好喝杯茶","steam 134 47 1"],["一朵橘花亮起來","budFlower 63 61 1"],["被子破了一個大洞","tearCloth 130 43"]],
  [["墨球，你怎麼辦到的","wave 78 82 22 -15"],["暖呼呼的針","breath 126 115 25 a"],["穿過了一小截藍紙","sew 26 154"],["把散掉的話找回來","gather 113 148"],["一根針可以縫一句話","trace 93 171 28 -52 0 a"]],
  [["前腳踏上鐘塔露臺","trace 81 171 30 3 0 a"],["透過牠的翅膀","wing 132 75 1"],["只剩一圈發亮的輪廓","trace 86 65 94 -55 14 a"],["緊緊抱住牠","breath 106 99 23 a"],["額頭靠在他肩上","steady 102 90 20 a"],["羽毛輕輕飄到兩人中間","feather 138 67 96"]],
  [["小滿從樓梯口跑出來","steps 174 57 5 -4 10"],["五點五十七分","clockFace 161 36 16 5 57"],["針盒遞出去","trace 106 154 49 -29 14 a"],["沿著馬的鼻梁畫了一次","trace 62 88 27 27 3 a"],["額頭貼回去","breath 95 117 19 a"],["兩隻耳朵一起往左倒","ears 49 60 1"]],
  [["我想叫你逗號","comma 85 116"],["彎彎的小尾巴","comma 78 110"],["那天我說天馬行空","tiles 102 21 天馬行空 a"],["兩手之間只剩一束金光","loop 73 131 12 23 a|glow 72 142 16 a"],["直到那點溫暖也散了","disperse 75 140 29 a"]],
  [["聽針裝回去了","spark 65 96 20 a"],["按下快轉鈕旁的小扣子","ping 114 144 15 a"],["銅牌順利翻到花朵那一面","plate 127 147 1"],["四顆星也在警報管旁各自歸位","starsHome 110 171"],["小宇衝進來","steps 170 54 4 -6 8"],["挑了一支最小的","glow 46 41 14 a"]],
  [["她的聲音從全城屋簷傳出來","wave 45 26 33 20|.24 wave 150 27 33 163"],["秒針就要爬到最上面","lastTick 102 35"],["一個聲音從下弦街傳了上來","trace 147 180 -45 -105 20 a"],["我們在等","wave 91 97 15 15"],["他用力摀住自己的嘴巴","breath 43 105 12 a"]],
  [["升降梯開回下弦街","trace 108 25 0 94 3 a"],["在每一扇窗前放了一盞橘花燈","shineRow 42 73 5 29 o"],["小滿慢慢吐了一口氣","wave 141 118 15 166"],["把喇叭轉過來","horn 134 150 1"],["等他自己把花打開","budFlower 43 69 1"],["一個孩子問","wave 163 122 17 175"]],
  [["噹！","bell 95 32 1|wave 111 37 28 0"],["長了腳的蛇跑過噴水池","runner 40 148"],["一座紙山拔地而起","pile 111 116 1"],["成千上百句話擠進玻璃鐘","gather 102 29"],["紙帶此起彼落","vortex 104 51"],["整座塔晃得像要跳起來","towerShake 104 75"],["拉穩吊繩","trace 40 107 30 -70 2 a"],["四條街的收音管分開","beads 130 156 4 13 a"],["第一盞燈亮了","glow 49 29 22 o"]],
  [["方伯伯答","wave 79 97 19 21"],["拿出來","steam 82 150 1"],["父子倆不約而同地笑了","breath 100 116 32 a"],["棉被縮成一朵花","clothFlower 95 49"],["一盞接一盞的橘光","shineRow 24 88 6 31 o"],["沿著屋頂跑了起來","trace 20 79 157 -29 12 o"]],
  [["金針穿過藍紙","sew 24 95"],["縫出一條發亮的路","stitchPath 27 134"],["紙山還原成一大疊功課","pile 44 95 -1"],["長腳的蛇變回一張畫","flatten 52 142"],["天空裡游的魚","school 113 60"],["墨球連忙數","beats 153 137 3"]],
  [["亮著微弱的星光","steady 103 30 17 a"],["請等我","wave 102 80 23 100"],["信封裡漏出來的話","wave 151 159 18 186"],["信就飛走了","mail 144 161 -108 -80 33"],["還沒回信呢","loop 155 161 20 14 a"]],
  [["信封攤在收音口","fold 80 147 1"],["我們願意等","wave 69 121 18 18"],["吐出第七聲「叮」","ping 152 26 25 a|.13 bell 152 23 1"],["掛鐘上的長針停了一分鐘","steady 93 50 16 a"],["多留一分鐘","shineRow 42 20 7 18 a"]],
  [["航線圖攤在桌上","fold 74 167 1"],["一條長得不得了的尾巴","trace 93 170 -61 5 7 a"],["一路捲回來的金線","coil 97 153"],["教了我翅膀的摺法","fold 132 152 2"],["一匹小紙馬站在小宇的掌心","pony 121 112 0"],["小宇摸摸牠的鼻子","ping 130 104 10 a"],["一起往左倒了","ears 121 96 1"]],
  [["小紙馬輕巧地躍上墨球的頭頂","paperPony 39 40|.58 spark 39 49 11 a"],["遞來一封新信","mail 44 140 44 -43 10"],["上面有一整朵花","budFlower 89 94 1"],["逗號一頭鑽進信封","travel 40 39 49 55 9 a|.22 pony 51 65 1"],["信封咻地飛進了雲裡","mail 87 96 49 -58 12 1.2"],["四枚星形徽章疊在一起","starsIn 124 50"],["金色門扇從雲裡打開","door 144 57 45 0 a"],["咬第一片","apple 134 72 1"]],
  [["逗號叼著一片蘋果","pony 137 53 -1"],["又拍了一張照片留念","cameraFlash 95 118"],["兩張照片分給大家看","photo 35 144|.25 photo 66 150"],["墨球搶著站在中間","moko 51 162 51 1"],["最中間的位置留給了逗號","pony 102 163 0"],["小心地寫了第二行","write 45 163 57 a"]],
  [["如願以償","tiles 99 28 如願以償 a"],["逗號突然從書包飛出來","pony 165 153 -1|.05 travel 163 152 -28 -17 9 a"],["叼著一條金色的魚乾","fish 125 127 -45 -40 16"],["魚乾長了兩片紙翅膀，在屋裡繞了三圈","flyingFish 99 94"],["小宇笑著寫下","write 32 160 51 a"],["把筆遞過去","trace 83 150 57 -15 9 a"],["慢慢補完最後四個字","write 91 161 44 a"],["飛天魚乾","tiles 101 138 飛天魚乾 a"]]
];
// The drawing and the page share square coordinates (0..200). Group related
// gestures by the recorded sentence. Quizzes, openers and titles have no props.
const decode=code=>code.split('|').map(str=>{
 const parts=str.trim().split(/\s+/),wait=parts[0].startsWith('.')?Number(parts.shift()):0;
 const [name,x,y,...p]=parts;
 return {wait,name,x:+x,y:+y,args:p.map(v=>Object.hasOwn(tint,v)?tint[v]:isNaN(+v)?v:+v)}
});
window.cloudScore=function(canvas,n,word,lines){
 const c=canvas.getContext('2d');if(!c)return null;
 const {cue}=paint(c),anchors=storyCues[n]||[];
 const timeline=lines.map(({text,choice,question},i)=>{
   if(!n||!i||choice||question)return [];
   const hits=anchors.map(([key,code])=>({at:text.indexOf(key),code}))
     .filter(hit=>hit.at>=0).sort((a,b)=>a.at-b.at);
   // The original recordings supply sentence boundaries. Estimate the offsets
   // within long sentences from the text, reserving enough time for each beat.
   const phases=hits.map(({at},j)=>.68*at/text.length + .32*j/hits.length);
   return hits.flatMap(({code},j)=>{
     const start=phases[j],end=phases[j+1]??1;
     return decode(code).map(item=>({...item,start:start+(end-start)*item.wait,end}))
   })
 });
 let dirty=false;
 function draw(t,i,elapsed,seconds){
   const actions=timeline[i]||[];
   if(dirty){c.clearRect(0,0,200,200);dirty=false}
   if(!actions.length||!Number.isFinite(seconds)||seconds<=0)return false;
   const u=clamp(elapsed/seconds);
   c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
   c.lineCap='round';c.lineJoin='round';
   for(const a of actions){
     if(u<a.start||u>=a.end)continue;
     const pos=(u-a.start)/(a.end-a.start),span=seconds*(a.end-a.start);
     c.save();c.translate(a.x,a.y);
     c.globalAlpha=fade(pos,Math.min(.18,.2/span));
     cue(a.name,span*pos,pos,a.args);c.restore();dirty=true
   }
   return dirty
 }
 // The focal point comes from the illustration, not from a decorative cycle.
 draw.focus=focus[n];return draw
};
})();
