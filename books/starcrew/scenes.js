// Starcrew • the transparent stage is 300 × 200 in illustration coordinates.
// Every cue is a pure function of the original soundtrack position, including after seeking.
(()=>{
'use strict';
const {sin,cos,PI,abs,sqrt}=Math, turn=2*PI, gold='#ffcc54', pale='#fff6cc', blue='#80eaff',
      pink='#ff92cd', green='#b3fc94', ink='#60382e', red='#e65033', white='#ffffff';
const tint={a:gold,b:blue,p:pink,g:green,r:'#ff704f',w:white};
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
  function letter(x,y,r,theta=0,col='#fff0cd',flip=1){
    c.save();c.translate(x,y);c.rotate(theta);c.scale(r/12,r/12*flip);
    c.shadowColor='#49291566';c.shadowBlur=3;c.shadowOffsetY=1;
    const g=c.createLinearGradient(-12,-7,11,7);
    g.addColorStop(0,white);g.addColorStop(.55,col);g.addColorStop(1,'#e7ac64');
    c.beginPath();c.rect(-12,-7.6,24,15.2);shape(g,'#935135',.6);
    c.shadowColor='transparent';
    line([-12,7.6,-2,-.7,2,-.7,12,7.6],'#d89b62',.5);
    line([-12,-7.5,0,1.8,12,-7.5],'#b47b51',.55,col);
    star(0,-.2,3.4);c.restore()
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
  function petal(x,y,size,angle,w=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size*w,size);
    const g=c.createLinearGradient(0,0,0,-1);
    g.addColorStop(0,'#d36108');g.addColorStop(.4,'#ffab0d');g.addColorStop(.78,'#ffe23e');g.addColorStop(1,'#fffaaa');
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.22,-.32,-.18,-.7,0,-1);
    c.bezierCurveTo(.18,-.77,.28,-.42,0,0);shape(g,'#a66419',.018);
    line([0,0,.035,-.39,0,-.82],'#fff7a4',.023);c.restore()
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
  function ambient(type,t,n){
    const snow=type==='snow',sun=type==='sun',sky=type==='sky',wet=type==='wet';
    const col=type==='rose'?pink:sun?gold:sky?blue:pale;
    for(let i=0;i<(snow?49:22);i++){
      const r=rand(i+n*37),a=rand(i+11)*turn+t*(.5+r),v=rand(i+2.6);
      let x=(311*v+(sky?-t*(.5+r):4*sin(a*.4))+310)%310-5;
      let y=(rand(4*i+n)*212+t*(snow?8+12*r:wet?13+24*r:-1-r)+420)%210-5;
      c.save();c.globalAlpha=(.28+.72*sin(a)**2)*(.23+.68*r);
      if(snow){
        dot(x+4*cos(a),y,.43+1.35*r,white);
      }else if(wet){
        line([x,y,x-.5,y+3*r],blue,.6);
      }else if(i%4===0&&y<(sky?154:110)){
        twinkle(x,y,(1.5+3.3*r)*(.65+.35*sin(a)),col)
      }else dot(x,y,.42+.74*r,col);
      c.restore()
    }
  }
  function cue(name,t,u,args){
    let [a=15,b=0,h=0,d=0]=args;
    const col=tint[b]||gold, pulse=.8+.2*sin(t*5),v=smooth(u);
    switch(name){
      case 'watchFocus': {
        // Zoom into the full-resolution painting. The same area in the page is a fallback.
        const detail=watchImage?.complete && watchImage.naturalWidth>0;
        const img=detail?watchImage:typeof document!=='undefined' && document.getElementById('pageImage');
        if(!img?.complete || !img.naturalWidth || !img.naturalHeight) break;
        const sx=img.naturalWidth/300, sy=img.naturalHeight/200;
        const [cx,cy]=args.slice(4);
        const enter=smooth(t/.6), exit=smooth((1-u)*4/.4);
        const k=enter*(.91+.09*exit), dx=a*k, dy=b*k-6*sin(k*PI);
        const r=6+(h-6)*k, len=Math.hypot(dx,dy);
        if(len>r+8){
          const ux=dx/len, uy=dy/len;
          const cord=[ux*7,uy*7,dx-ux*r,dy-uy*r];
          line(cord,'#271d32b0',1.8);line(cord,'#ffdc89',.8);
          twinkle(ux*7,uy*7,2.4*pulse,gold)
        }
        c.save();c.translate(dx,dy);
        c.shadowColor='#0e162f9c';c.shadowBlur=10;c.shadowOffsetY=5;
        dot(0,0,r+1.3,'#241e2d');
        c.shadowColor='transparent';
        c.save();c.beginPath();c.arc(0,0,r,0,turn);c.clip();
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        if(detail)c.drawImage(img,130,40,280,280,-r,-r,2*r,2*r);
        else c.drawImage(img,(cx-d)*sx,(cy-d)*sy,2*d*sx,2*d*sy,-r,-r,2*r,2*r);
        c.restore();
        oval(0,0,r+.35,r+.35,null,'#ffdf95',1.05);
        oval(0,0,r-.55,r-.55,null,'#542c1c',.68);
        const theta=3.8+smooth(t/1.45)*.7;
        twinkle(r*cos(theta),r*sin(theta),3.5*pulse,gold);
        c.restore();break
      }
      // These details are registered to the revised plates in the same 300 × 200 space.
      case 'outline': {
        const color=tint[h]||gold;
        oval(0,0,a+1.1*pulse,b+1.1*pulse,null,'#42253677',2.5);
        oval(0,0,a+pulse,b+pulse,null,color,1.18);
        twinkle(a*cos(turn*v),b*sin(turn*v),3.6,color);break
      }
      case 'singleLoop': {
        // A single order goes round, reaching the same station on the last beat.
        const offset=(h||0)*PI;
        trail(u,f=>[a*cos(offset+turn*f),b*sin(offset+turn*f)],tint[d]||pink);break
      }
      case 'pendulum': {
        const theta=.24*sin(t*4.1+b);
        const x=sin(theta)*a,y=cos(theta)*a;
        line([0,0,x,y],ink,1.9);line([0,0,x,y],gold,1);
        dot(x,y,6.1,ink);dot(x,y,5.3,gold);dot(x+1.5,y+1.3,3.5,'#cf7512');
        twinkle(x-1.8,y-1.8,3.2);break
      }
      case 'power': {
        c.fillStyle='#132340ee';c.strokeStyle=blue;c.lineWidth=.75;
        c.fillRect(-6,-8,73,16);c.strokeRect(-6,-8,73,16);
        line([4,-5,0,1,5,0,2,5],gold,1.9);
        for(let i=0;i<5;i++){
          const z=smooth(8*u-i);c.fillStyle='#587082';c.fillRect(11+i*11,-4,8,8);
          c.fillStyle=blue;c.fillRect(11+i*11,4-8*z,8,8*z)
        }break
      }
      case 'slip': {
        // Keep the notch on the right even on moving prints.
        const q=smooth(u*1.18),dx=q*a,dy=q*b-h*sin(q*PI);
        c.translate(dx,dy);c.rotate(-.09+.09*q);c.scale(d||1,d||1);
        c.fillStyle='#fff2c7';c.strokeStyle='#874c2d';c.lineWidth=.7;
        c.fillRect(-14,-19,28,38);c.strokeRect(-14,-19,28,38);
        c.beginPath();c.moveTo(-8,10);c.quadraticCurveTo(-15,-8,10,-14);
        c.lineTo(10,-7);c.bezierCurveTo(4,-7,4,-1,9,0);
        c.quadraticCurveTo(6,11,-8,10);shape('#50772b','#314920',.7);
        line([-11,14,7,-10],pale,.76);
        for(let j=-4;j<5;j+=4)line([j-1,-j-6,j,-j,j+5,-j-1],green,.6);
        twinkle(7,-4,2.4,green);break
      }
      case 'overlay': {
        const off=1-smooth(u*1.35);
        c.translate(a*off,b*off);c.rotate(-.098);
        c.fillStyle='#fff7cc29';c.strokeStyle=pale;c.lineWidth=1;
        c.fillRect(-34,-33,68,66);c.strokeRect(-34,-33,68,66);
        for(let j=0;j<8;j++)for(const x of [-30,30])c.strokeRect(x-1.5,j*7-27,3,4);
        line([-16,21,11,-15],green,.9);dot(19,5,1.6,ink);break
      }
      case 'leaflet': {
        const size=a*smooth(u*1.6);
        if(size>.1)leaf(0,0,size,.12*sin(t*3));
        twinkle(0,-size,3.6,green);break
      }
      case 'noseLight':{
        const X=a*v,Y=b*v;beam(h,d,X,Y,5,gold,.65);
        halo(X,Y,11,gold);twinkle(X,Y,4.6);break
      }
      case 'delivery':{
        const [x,y]=fly(v,0,0,a,b,h);c.translate(x,y);c.rotate(.12*sin(PI*v*2));
        oval(0,0,12,10,'#dd6886',ink,1);
        line([-8,-7,-6,-14,0,-11,7,-14,8,-7,-8,-7],ink,.75,'#ffafbe');
        line([-8,-7,8,-7],gold,1.6);letter(0,1,6,-.09);
        break
      }
      case 'rattle':{
        const shift=sin(u*34)*3*(1-u);
        for(const j of [-1,1]){
          c.save();c.translate(j*(a+shift),0);c.scale(j,1);
          line([0,-7,4,-2,1,2,6,7],ink,2.9);
          line([0,-7,4,-2,1,2,6,7],gold,1.55);c.restore()
        }break
      }
      case 'cookie': {
        c.translate(v*(a||0),v*b-sin(v*PI)*h);c.rotate(-.2+.35*v);
        c.scale(1,.68);c.beginPath();
        if(d===1){c.arc(0,0,12,-.25,turn-1.53);c.quadraticCurveTo(-1,-5,5,-6);c.quadraticCurveTo(4,-1,11.6,-3)}
        else {c.arc(0,0,10,PI,turn);c.lineTo(4,1);c.lineTo(0,-.5);c.lineTo(-4,1)}
        c.closePath();shape('#ffbe62','#6e331c',1.3);
        for(const [x,y] of [[-6,-2],[-1,-6],[3,-2],...(d===1?[[4,6],[-4,6]]:[])])dot(x,y,1.35,'#833b23');
        break
      }
      case 'lock': {
        const angle=(1-smooth(u*3))*.66;c.rotate(-angle);
        line([2,-3,-10,-3,-10,3,2,3,2,-3],ink,1,'#d98628');
        line([-9,-2,1,-2],pale,.7);dot(0,0,1.4,pale);twinkle(-9,0,5*pulse);break
      }
      case 'gift': {
        const [x,y]=fly(smooth(u*1.2),0,0,a,b,h);
        c.translate(x,y);c.rotate(.10*sin(u*PI*2));
        line([0,0,1,-13,-1,-25],'#274620',3.2);line([0,0,1,-13,-1,-25],green,1.6);
        leaf(0,-5,12,-1);leaf(0,-10,12,1.15);
        for(let i=0;i<14;i++)petal(-1,-26,13,turn*i/14+.08*sin(t*3));
        dot(-1,-26,5,'#713f28');
        for(let j=0;j<9;j++)dot(-1+1.32*sqrt(j)*cos(j*2.4),-26+1.32*sqrt(j)*sin(j*2.4),.65,gold);
        line([-10,0,-7,13,7,13,10,0,-10,0],ink,.85,'#cd6437');
        line([-10,1,10,1],ink,5);line([-10,1,10,1],'#ffb76b',3.4);
        star(0,8,3.6,pale);twinkle(7,-34,3*pulse);break
      }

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
      case 'gear':
        c.rotate(t*(b||1));
        for(let i=0;i<12;i++){
          c.rotate(PI/6);line([-1.7,-a,0,-a-3,1.7,-a],pale,1.1);
          if(i%3===0)line([0,-a,0,-a*.5],gold,1.7)
        }
        oval(0,0,a,a,null,gold,1.2);twinkle(0,-a,4.2);break;
      case 'signal': {
        const count=+a||1, f=(u*count)%1;
        const amp=fade(f,.17);halo(0,0,26,tint[b]||gold,.82*amp);
        twinkle(0,0,1+10*amp,tint[b]||gold);break
      }
      case 'lamp':
        beam(0,0,a,b,h||12,tint[d]||gold,pulse*.78);twinkle(0,0,6);halo(a,b,9,tint[d]||gold,.68);break;
      case 'scan':
        beam(0,0,a,b-24+48*v,h||12,gold,.78);
        twinkle(a,b-24+48*v,6);break;
      case 'travel':
        trail(u,f=>fly(f,0,0,a,b,h),tint[d]||gold);break;
      case 'line':
        line([0,0,a*v,b*v],tint[h]||gold,1.4);twinkle(a*v,b*v,5,tint[h]||gold);break;
      case 'orbit':
        for(let j=0;j<3;j++){
          const theta=(t*.23+j/3)*turn;
          trail(1,f=>[a*cos(theta+(f-1)*2),b*sin(theta+(f-1)*2)],tint[h]||pink)
        }
        break;
      case 'hush':
        for(let i=0;i<3;i++){
          const f=(i*.33+t*.34)%1,x=12*sin(i+f*3)+f*8,y=-f*34,s=3+f*3;
          line([x-s,y-s,x+s,y-s,x-s,y+s,x+s,y+s],pale,1.6)
        }
        break;
      case 'notes':
        for(let j=0;j<3;j++){
          let f=(t*.37+j/3)%1;
          c.save();c.globalAlpha*=fade(f);c.translate(f*a+sin(f*7)*5,-f*(b||44));c.rotate(sin(f*7)*.32);
          const color=[gold,blue,pink][j];
          oval(0,0,3.8,2.7,color,ink,.6,-.38);
          line([3,-.3,3,-12,8,-9],ink,2.7);line([3,-.3,3,-12,8,-9],color,1.7);
          c.restore()
        }
        break;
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
      case 'stars':
        for(let j=0;j<5;j++){
          const f=clamp(u*1.7-j*.2);
          const x=j*a,y=j*b;
          if(h<0){dot(x,y,(3+f*6), '#1422478a');halo(x,y,12,gold,1-f)}
          else twinkle(x,y,8*f)
        }
        break;
      case 'dial':
        c.rotate(-2.3+v*3.6);line([0,4,0,-a],ink,2.8);line([0,4,0,-a],gold,1.4);dot(0,0,2.5,pale);break;
      case 'clock':
        oval(0,0,a,a,null,pale,1);
        c.rotate((b||1)*u*turn-.6);line([0,1,0,-a*.84],gold,1.3);dot(0,0,1.45,pale);break;
      case 'dots':
        for(let j=0;j<a;j++){
          const f=smooth(u*1.7*a-j);
          if(f>0){dot(j*(h||10),0,3.6*f,ink);dot(j*(h||10),0,2.9*f,col);dot(j*(h||10)-.6,-.65,f,white)}
        }
        break;
      case 'count':
        c.textAlign='center';c.textBaseline='middle';c.font='bold 16px sans-serif';
        c.lineWidth=3.6;c.strokeStyle='#132940';c.strokeText(a,0,-v*6);c.fillStyle=pale;c.fillText(a,0,-v*6);break;

      case 'mail': {
        // A volley launched from the mouth of the mail ship. Each envelope
        // follows its own ballistic arc with independent roll and pitch.
        for(let j=0;j<a;j++){
          const f=(u-.33*rand(41+j))/.67;
          if(f<0||f>1)continue;
          const x=f*(48+rand(7+j)*228),y=(rand(j+14)*212-268)*f+f*f*315;
          c.save();c.globalAlpha*=fade(f,.12);letter(x,y,(5+f*18)*(.7+.6*rand(j+35)),
            (j%2?1:-1)*(f*(1+j%4)+j),b==='p'?'#ffb5c1':'#ffeecc',.21+.79*abs(cos(j+f*7)));
          c.restore()
        }
        break
      }
      case 'send': {
        const [x,y]=fly(smooth(clamp(u*1.45)),0,0,a,b,h);
        letter(x,y,9+8*sin(u*2.1),sin(u*7)*.28,d==='p'?'#ffb9d1':d==='a'?'#ffe36d':'#ffedbd');break
      }
      case 'post':
        for(let i=0;i<(d||4);i++){
          const f=(i/(d||4)+u*1.25)%1;
          const [x,y]=fly(f,0,0,a,b,h);
          c.save();c.globalAlpha*=fade(f,.13);letter(x,y,15-9*f,-.18+.28*sin(f*5),pink);c.restore()
        }
        break;
      case 'seal':
        c.translate(0,-20*(1-smooth(u*3)));c.rotate(-.22+.15*sin(u*PI));
        halo(0,0,a*2.2,gold,.62);star(0,0,a*(1+.18*sin(clamp(u*3)*PI)),b==='r'?red:gold);
        twinkle(a*.32,-a*.5,3);break;
      case 'tape': {
        const length=a*v;
        for(let k=0;k<2;k++){
          const pts=[0,0];
          for(let i=0;i<=30;i++){
            const p=length*i/30;pts.push(p*b+sin(p*.09+t*3)*6,p)
          }
          line(pts,k?'#ffeab0':'#855833',k?9:10)
        }
        for(let p=7;p<length;p+=8)dot(p*b+sin(p*.09+t*3)*6,p,1.4,ink);break
      }
      case 'paper':
        for(let i=0;i<14;i++){
          const f=(i*.31+t*.26)%1;
          c.save();c.globalAlpha*=fade(f,.1);c.translate(rand(i+71)*a+9*sin(f*8+i),f*b);
          c.rotate(sin(f*6+i)*.67);c.fillStyle=i%3?'#ffe2df':'#f8b2cb';
          c.fillRect(-6,-3,12,6);star(0,0,2.3);c.restore()
        }
        break;
      case 'print':
        for(let j=0;j<a;j++){
          const f=clamp(1.5*u-j/a*.6);if(!f)continue;
          const x=j*b,y=j*h;
          c.save();c.globalAlpha*=f;oval(x-2,y,1.8,3.2,'#573922da',null,0,-.3);
          oval(x+3,y-4,1.8,3.2,'#573922da',null,0,.35);c.restore()
        }
        break;
      case 'bud':
        for(let j=-1;j<=1;j+=2)leaf(0,0,a*(.02+smooth(u*1.5)),j*(.3+.63*v)+.05*sin(t*4));
        twinkle(0,-a*.7,3.5);break;
      case 'leaf':leaf(0,0,a*(.7+.3*v),.55+.1*sin(t*3));twinkle(0,-a*.38,4,green);break;
      case 'seed':
        c.rotate(.4+sin(t*3)*.15);
        oval(0,0,a*.53,a,'#61381c','#ffdb8e',.85);
        for(let j=-1;j<=1;j++)oval(j*a*.24,0,a*.055,a*.77,pale);
        twinkle(0,-a,3);break;
      case 'sprout':
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(9,9,2,a*v);shape(null,pale,2.2);
        halo(0,0,10,green,.8);break;
      case 'vine':
        for(let j=0;j<2;j++){
          let pts=[0,0];
          for(let i=0;i<=60;i++){let f=i/60*v;pts.push(a*sin(14*f),b*f)}
          line(pts,j?'#cced65':'#32672e',j?1.6:3.4)
        }
        break;
      case 'petals':
        for(let j=0;j<a;j++){
          const f=(j*.127+u*.8)%1;
          c.save();c.globalAlpha*=fade(f,.14);
          petal(rand(j+68)*b+18*sin(f*4+j),f*h,11+rand(j)*6,j+f*8,.33+abs(sin(f*5+j)));
          c.restore()
        }
        break;
      case 'open':
        petal(0,0,a*(.2+.8*v),b*PI/180+.22*(1-v),.25+.75*v);break;
      case 'flower':
        for(let j=0;j<16;j++){
          petal(0,0,a*(.38+.64*smooth(u*2-j/16)),turn*j/16+.08*sin(t*2))
        }
        dot(0,0,a*.37,'#774424');
        for(let j=0;j<18;j++)dot(a*.075*sqrt(j)*cos(j*2.4),a*.075*sqrt(j)*sin(j*2.4),.9,gold);
        break;
      case 'water':
        for(let j=0;j<a;j++){
          const f=(t*(.48+rand(j)*.44)+j*.092)%1;
          const [x,y]=fly(f,0,0,b*rand(j+1),h,30+rand(j)*31);
          droplet(x,y,.65+rand(j+7)*1.6)
        }
        break;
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
      case 'frost':
        for(let i=0;i<6;i++){
          c.rotate(PI/3);
          const l=(.2+.8*v)*a;
          line([0,0,0,-l],white,1.05);
          for(let j=1;j<4;j++){
            const y=-l*j/4;
            line([-l*.17,y-l*.17,0,y,l*.17,y-l*.17],blue,.9)
          }
        }
        break;
      case 'shade':{
        const g=c.createRadialGradient(0,0,2,0,0,a);
        g.addColorStop(0,'#0b194bd4');g.addColorStop(1,'#18244900');dot(0,0,a,g);break
      }
      case 'flame':
        for(let j=0;j<a;j++){
          const x=j*b,y=sin(j*3)*1.6;
          halo(x,y,10,gold,.8);oval(x,y,1.45,3+sin(t*8+j),pale,red,.45,.17*cos(6*t+j))
        }
        break;
      case 'heart':
        c.translate(0,-u*10);c.scale(a*pulse,a*pulse);
        c.beginPath();c.moveTo(0,.86);c.bezierCurveTo(-2,-.57,-.43,-1.44,0,-.58);
        c.bezierCurveTo(.43,-1.44,2,-.57,0,.86);shape('#fd6955',pale,.09);break;
      case 'scarf':
        for(let j=0;j<2;j++){
          let pts=[0,0];
          for(let i=0;i<=28;i++)pts.push(a*i/28,(3+j*2)*sin(i*.24-t*6)*i/28+j*3);
          line(pts,j?'#ff754d':'#bd2837',j?2:6)
        }
        break;
      case 'rock':
        for(let j=0;j<a;j++){
          const x=rand(j+7)*135-38*v,y=rand(j)*34+j*3;
          c.save();c.translate(x,y);c.rotate(j+u*1.6);
          line([-7,-2,-3,-6,5,-4,7,2,2,6,-5,5,-7,-2],'#ddd4d4',.75,'#716481');
          dot(2,-1,2.1,'#433e60');dot(-3,2,1.1,'#a799a8');c.restore()
        }
        break;
      default:throw Error('Unknown Starcrew illustration effect '+name)
    }
  }
  return {cue,ambient}
}
// In each scene, the first field is the ambient light. Actions are
// <phrase index[.fraction]> <motif> <origin x y> <seconds> [parameters].
// A fractional index places an action within the spoken part, excluding pauses.
const scenes={

// 打嗝的鯨魚號
1:'sun;0 glow 58 32 3 19;1 spark 39 128 2 21;2.7 glow 81 140 2 14 g;4 bud 82 148 2.8 13;7 travel 278 149 2 -119 8 18;9 flower 159 153 2.5 21;10 travel 212 66 2.4 69 -46 16 b;12 ping 256 69 1.4 13;13 wave 259 66 2.1 21 -42;15 seal 160 159 2 8 r;16 spark 162 157 2 31',
2:'sky;0 glow 263 32 2 19 p;1 stars 37 56 2.6 21 -5;2 send 25 181 2.9 49 -112 12;3 glow 66 63 1.9 28;4 travel 170 60 1.4 -89 5 5 b;5 burst 98 60 1 31;5 mail 71 62 4.85 24;7 send 77 54 2.35 145 46 54;8 send 71 58 2.7 202 89 66;9 ping 278 107 1.9 13;10 count 263 73 1.95 23;12 orbit 254 23 2.6 28 10 p;14 scan 276 111 2.7 -195 -45 23;15 clock 54 32 2.5 15',
3:'bay;0 arc 62 69 2.9 30 2;1 hush 248 39 2.4;2 lamp 213 100 3 -53 51 22;4 arc 62 69 3.8 29 4;5 glow 265 54 1.75 21;6 travel 105 50 3.4 123 -10 -43;7 hush 265 43 2.9;8 notes 226 83 2.5 -25;10 arc 62 69 4 30 3;11 arc 266 53 2 27 2;12 travel 102 46 2 116 -13 -46 r;13 ping 82 159 2 20 r;15 signal 224 63 3 1 g',
4:'bay;0 glow 233 127 2.8 22 b;1 glow 66 133 1.7 21;1.43 glow 129 134 1.8 18;1.72 glow 221 118 2.3 30;3 orbit 227 137 2.1 41 11;5 orbit 230 137 2.85 50 17 b;6 burst 230 96 1.6 16;7 travel 198 69 1.8 47 -4 29;8 ping 64 128 2 22;9 travel 17 180 2 129 -1 8;11 line 52 183 3.9 148 0;13 spark 130 146 2.8 27;14 glow 267 38 2.1 23',
5:'bay;0 glow 142 149 2.45 25;1.22 travel 41 131 2.5 180 -23 0;2 lock 85 143 1.2;3 burst 103 98 1.8 12;4 arc 36 165 2.8 13 3;5 arc 69 155 1.85 12 3;6 spark 152 56 1.44 25;7 post 30 185 3 238 -98 0 4;10 send 268 82 3.4 -117 3 29;11 burst 153 85 1 21;12 wave 166 90 2.25 24 -20;13 glow 247 49 2.4 29;15 post 252 83 2.6 -254 107 6 5;16 ping 83 143 2.7 23 b',
6:'bay;0 glow 148 78 2.95 22;1 gear 148 78 3.65 20 .6;3 ping 170 75 1.5 21;5 wave 267 64 2.8 24 -63;6 glow 215 109 2.1 29 b;7 gear 216 119 3.5 17 1;8 gear 220 61 3.05 25 -1;9 burst 215 92 1.6 15 b;10 gear 147 78 2.4 21 -1.15;11 send 47 160 2.5 201 2 26;12 arc 245 182 2.6 20 2;14 arc 149 78 3.1 23 1;16 travel 26 172 3 235 -3 21',
7:'bay;0 glow 179 165 2 18;1 gear 44 151 2.1 17;3 post 91 198 3.7 122 -78 0 5;4 send 172 167 3.2 38 -40 6;5 count 156 59 1 21;6 count 156 59 1 22;7 count 156 59 1.45 23;8 burst 155 84 1.1 11;9 signal 280 121 4.7 3 r;11 clock 49 39 2.6 15;13 ping 153 86 2.25 18;15 heart 168 155 3 8',
8:'bay;0 glow 229 111 2.8 19;1 glow 53 145 2.6 18;1 glow 278 147 2.6 18;2 line 53 145 2.6 225 2 b;3 glow 278 147 1.9 19 b;4 send 84 188 2.4 70 -62 3;6 line 53 145 2.45 225 2 b;7 ping 278 147 2 13;9 line 53 145 2 147 1 r;10 travel 197 143 2 -62 2 6 b;11 shade 181 173 2.6 40;14 spark 229 110 2.6 27;16 arc 202 115 3 54 6;18 glow 232 109 2.95 18;19 signal 53 144 3 2',
9:'sky;0 count 73 33 .83 3;1 count 73 33 .84 2;2 count 73 33 .85 1;3 burst 138 102 1.6 15;4 count 148 61 1.4 24;5 signal 141 105 1.9 1 g;6 spark 142 51 2.6 21;7 post 55 82 3.8 131 -28 11 3;10 ping 141 104 2 13;11 burst 139 105 1.1 28;12 send 140 101 3.3 -47 77 37;14 wave 161 115 2.65 21 -31;16 travel 66 81 3.45 116 -41 9',
10:'sun;0 glow 204 99 2.5 16;2 glow 245 33 2.3 22 p;3 spark 116 73 2.8 26;4 glow 202 122 2.1 19;5 outline 115 184 3 30 8;6 seed 140 186 3.4 6;8 travel 275 183 3 -135 4 21;10 heart 164 87 2.6 6;11 flower 203 99 3.4 16;12 petals 177 78 3.5 6 45 58;14 glow 55 166 2 16 g;15 ping 44 150 1.5 7 g;15.4 ping 67 150 1.5 7 g;16 leaflet 56 153 3 15;17 flame 238 96 2.2 1 0;18 seal 187 163 2 7 r',
// 失去光的燈塔
11:'sky;0 stars 97 180 3 37 -13 1;2 drip 35 90 2.5 74 21;4 hush 226 76 3;5 ping 193 57 2 16;6 shade 253 127 2.3 31;7 shade 192 136 2.7 33;9 burst 196 64 1.6 22;11 travel 66 194 2.6 183 -66 15;12 stars 252 125 3 -36 12 -1',
12:'sky;0 glow 250 151 2.5 31;1 spark 111 71 2.3 35 b;2 travel 147 38 2.9 133 -19 17;3 burst 162 123 1.8 18;5 seal 252 150 2.65 20;6 wave 86 47 2.5 26 6;7 signal 252 148 3.65 3;8 travel 227 141 2.5 -101 -34 -4;9 travel 249 145 2.5 -140 -46 25',
13:'bay;0 glow 178 161 2.9 24;1 shade 179 164 2.4 28;2 wave 193 151 2.4 32 -32;3 travel 94 154 2.7 131 -18 6;4 glow 157 122 1.85 13;5 burst 149 124 1.3 15;6 tape 146 117 2.8 70 -.65;7 travel 135 112 1.6 108 -32 49;8 tape 218 31 2.65 89 .5;10 lamp 230 79 3 -57 54 15;11 tape 177 100 2.64 94 -.26',
14:'bay;0 spark 203 107 2 27;1 glow 191 103 2.65 24;2 lamp 179 101 2.6 -86 87 13;3 glow 93 187 1.6 12;4 burst 212 106 2.2 22;5 travel 161 98 1 79 15 0;6 signal 179 101 .5 1;6.54 signal 193 103 .5 1;7 signal 226 109 1.65 1;8 signal 179 101 .55 1;8.43 signal 193 103 .55 1;9 signal 226 109 1.9 1;10 travel 106 125 4 151 -75 13;11 wave 257 50 2.6 17 170;13 outline 205 105 1.9 42 14;14 signal 179 101 .39 1;14.25 signal 193 103 .39 1;14.5 signal 226 109 1.1 1',
15:'sky;0 glow 220 156 2.3 23;1 signal 216 155 .52 1;2 signal 216 155 .5 1;3 signal 216 155 1.68 1;5 glow 123 61 2.3 9;6 clock 246 50 2 11;7 travel 207 160 2 60 -133 3;8 signal 267 27 2.9 2;9 orbit 266 36 3.2 17 6;10 lamp 266 27 2.8 -95 104 20;12 signal 267 27 3.35 2',
16:'bay;0 glow 146 90 2.65 11;1 lamp 206 1 4 -60 86 14;2 fog 132 127 2.8 147 93;3 burst 147 92 1.7 11;5 dots 198 93 1.88 3;6 wave 217 138 1.89 16 13;8 shade 189 22 2 48;9 glow 147 92 2.7 17;11 scan 206 0 3 36 117 5;12 travel 239 111 2.5 21 -52 6',
17:'bay;0 travel 226 84 1.9 5 -28 0;1 ping 230 68 2.6 14;2 glow 39 43 2 18;3 lamp 39 43 2 177 70 5;4 outline 215 112 3.7 14 23;5 arc 215 112 1.95 23 -.7;6 lamp 215 112 2.8 -113 -20 7;7 arc 215 112 1.67 23 1.9;8 noseLight 102 92 3 -12 93 113 20;9 burst 90 185 1 12;10 wave 128 127 1.9 21 -40',
18:'sun;0 glow 196 119 2.55 23;1 ping 180 151 2.6 26;2 wave 191 132 2 21 -43;3 arc 131 105 2.6 59 .7;5 spark 160 121 1.98 20;6 glow 225 101 2 14;7 arc 128 106 3.5 61 -.33;8 scan 114 83 2.5 88 -33 12;10 travel 75 140 2 58 -41 20;11 lamp 131 92 3.95 71 -92 10',
19:'sky;0 glow 266 25 3 18 p;1 glow 55 47 2 23;2 lamp 53 48 4.1 201 -23 10;3 glow 266 25 3 23 p;4 spark 261 54 2 31 p;5 wave 173 98 2.2 19 -39;6 ping 266 27 2.4 24 p;7 post 170 73 2.6 94 -44 4 2;9 burst 176 104 1.88 12;11 seal 236 149 3.6 7',
20:'bay;0 spark 226 143 2.7 34;1 ping 16 101 2.5 13;2 slip 11 104 2.7 30 63 9 .62;3 singleLoop 226 143 2.8 50 19 0 a;4 wave 231 99 1.8 20 -38;6 wave 249 105 2.4 24 -15;7 travel 181 71 1.8 -10 23 0;8 slip 160 112 3.9 -22 60 2 .61;8.36 slip 209 138 3 44 -8 0 .55;8.62 slip 241 176 2.5 -63 4 0 .56;9 outline 165 113 1.54 11 11 g;10 ping 169 111 2 6 g',

// 水母站的最後一格電
21:'sky;0 glow 230 48 2.8 41 p;2 travel 192 64 2.65 -39 124 -14 p;3 glow 238 61 1.65 24;4 travel 265 68 3 12 84 9 p;5 send 177 81 3 -19 78 13 p;7 orbit 173 125 2.5 18 36;8 post 239 86 3 4 85 6 4;9 glow 258 147 1.8 19 p;10 ping 254 148 2.5 22 p',
22:'sun;0 spark 218 77 2.6 42;2 wave 145 119 2.6 19 150;3 stars 181 83 2.6 24 -3 1;4 sprout 211 76 2.9 16;5 glow 268 59 2 22 g;6 frost 258 75 2.45 14;7 shade 216 64 4 85;7.35 shade 268 114 3.5 60;9 frost 177 120 2.5 11;10 frost 190 90 2.65 15',
23:'bay;0 arc 204 17 2.5 33 1;1 signal 195 98 2.3 1 a;2 ping 195 98 1.95 10 r;3 travel 154 56 1.8 59 5 12 b;4.31 power 209 61 2.35;5 tape 246 140 2.1 49 -.15;6 orbit 205 23 4 41 12 b;7 lamp 205 26 3 -70 163 34 p;8 ping 123 109 2.6 14 r;10 notes 158 134 3.3 24;11 arc 204 17 3.2 33 .8;12 notes 175 61 3.1 -58',
24:'bay;0 stars 73 137 2 51 -1 1;1 ping 78 164 2 15;2 glow 166 136 2.1 16;3 glow 81 135 2.6 28 g;3 dots 70 95 2.6 3 g;4 glow 166 135 2.75 27;4 dots 161 95 2.6 2;5 glow 246 135 2.5 30 p;5 dots 231 95 2.5 4 p;6 bud 81 144 2.55 17;7 wave 169 132 2.75 34 -61;8 notes 246 136 2 -27;10 ping 260 77 2.9 18;12 dots 126 179 2.7 5;13 travel 78 156 2.95 88 1 18',
25:'sun;0 arc 60 33 2 24 .9;1 notes 160 110 1.1 -29;3 burst 92 138 1.4 13;4 spark 164 120 2.6 43;5 wave 66 109 1.3 15 -41;7 ping 232 88 2.8 22;8 burst 227 90 1.9 16 g;9 sprout 224 96 3.2 19;10 glow 172 80 1.85 11;11 notes 187 126 3.1 35',
26:'sky;0 glow 209 78 2.9 28 b;1 ping 232 45 2.6 33 p;3 signal 166 143 2.35 2 r;5 travel 162 95 2.5 84 -29 10 b;6 shade 202 84 3.1 56;7 glow 234 127 2.45 16 p;8 line 232 70 2 -75 35 b;10 scan 167 143 2.9 58 -62 15',
27:'sun;0 glow 161 130 2.72 23 b;1 travel 136 119 2.4 48 9 4 b;2 bolt 145 149 2 35 5;3 glow 85 46 2.15 25;4 lamp 80 46 3.1 71 91 31;5 wave 183 129 1.6 36 -27;6 ping 264 56 2 13;7 lamp 80 46 3 80 91 18;8 arc 185 185 2.4 15 5;9 travel 138 127 2.35 45 8 0;10 arc 185 185 2.5 15 1;12 spark 160 130 2.6 32 b',
28:'sky;0 glow 165 86 2.6 23 b;2 arc 115 116 1.85 18 .7;3 travel 167 85 2 116 -12 4 b;4 travel 168 85 2.4 67 24 -8 b;5 glow 280 14 2.8 42;6 arc 171 86 2.6 15 -.6;7 lamp 281 13 2.76 -73 82 41;8 glow 260 179 2.2 17 b;9 dial 261 179 2.35 13;10 notes 109 99 1.9 43;12 dots 99 170 3.1 3;14 travel 186 94 2.7 63 -17 9;15 ping 262 181 2.6 19',
29:'rose;0 paper 21 -10 3 233 209;1 travel 156 4 3 -123 102 -4;1.3 travel 159 4 3 93 93 10;3 ping 62 126 2.3 18;4 mail 57 128 4 18 p;5 send 55 135 1.6 123 -44 48 p;6 send 51 130 1.6 125 -26 56 p;7 send 56 132 1.7 138 -27 58 p;8 burst 178 102 1.45 23;10 count 91 75 1.85 100;12 paper 35 2 3 230 192;12.48 count 95 57 1.85 101',
30:'sun;0 glow 197 124 2.5 19 g;1 travel 73 176 2.6 171 -3 0 g;2 ping 209 119 2 9 g;3 slip 85 154 2.35 48 -30 18 1;4 slip 133 124 2.38 67 0 0 1;4.62 ping 209 119 1.9 8 g;5 spark 196 121 2.5 24 g;6 glow 238 166 3 24 g;7 signal 84 174 1.8 2 r;8 outline 198 122 2.75 29 28 g;9 wave 248 85 2.5 22 -51;10 count 198 123 2 1',
// 一口田裡的小腳印
31:'sky;0 spark 186 161 2.3 21;1 outline 185 157 2.45 55 23 g;2 travel 46 97 2 223 -23 -11 b;3 glow 274 69 2.45 23;4 wave 29 52 2.3 32 168;4.48 ping 178 173 1.84 12;5 wave 182 44 2.6 14 30;6 glow 185 157 1 14 g;7 travel 180 179 1 1 -27 0;8 count 181 159 1.5 1;10 spark 185 146 1.7 16;11 ping 178 173 1.9 10;12 outline 85 185 1.4 24 11;13.47 glow 81 187 1.1 7;13.7 glow 88 184 1.2 7',
32:'sun;0 glow 235 111 2.6 26;1 glow 96 30 2.7 34 g;2 drip 110 51 1.85 29 -8;3 dots 32 27 3.15 7 g 21;4 ping 224 118 2.55 31;6 wave 207 125 2.45 24 182;7 vine 225 81 3.1 16 87;8 leaf 235 149 2.35 17;9 wave 108 199 2.6 29 -86',
33:'sun;0 glow 162 107 2.8 20 b;1 wave 213 109 3 23 177;3 travel 93 170 3 105 15 9;4 glow 192 135 3 23;5 ripples 260 74 2.85 35;6 travel 269 112 2.96 -74 -7 12 b;7 glow 220 92 1.5 15 b;8 glow 192 107 1.5 15 b;10 glow 191 111 2.4 19 r;11 ping 189 108 2.45 20 b',
34:'sun;0 travel 16 138 2.4 137 -29 9 b;1 glow 175 83 2.45 17;2 arc 174 80 2.4 15 .92;3 arc 165 121 2.3 13 .95;4 arc 285 116 2.56 12 -.78;5 ripples 234 151 2.3 28;6 travel 58 101 2.6 221 44 -9 b;8 drip 146 110 2.75 51 2;9 print 264 183 2.8 4 -14 -1;11 travel 18 120 2.4 133 19 16 b;12 ping 282 111 2.6 12',
35:'wet;0 glow 78 151 2.6 24 b;1 burst 79 144 1.3 32 b;1 water 72 149 4 26 80 -49;2 water 72 148 4 30 49 -74;4 drip 100 81 2.5 66 -17;5 wave 131 60 1.65 19 0;7 water 85 94 2.85 17 61 48;8 ping 75 139 2 13;9 glow 86 148 2.15 17;10 arc 123 170 2.5 11 -.8;12 ripples 75 189 2.75 32',
36:'sun;0 ripples 149 140 2.7 22;2 glow 131 170 2.5 24;4 drip 114 64 1.7 60 9;4.38 ripples 123 126 2.65 19;6 print 178 183 2.3 4 12 -14;7 print 221 132 2.8 6 10 -12;8 ping 192 160 2.67 16;9 travel 175 185 3 94 -123 0;11 print 185 173 2.6 4 13 -13;12 ripples 245 107 2.8 12',
37:'sun;0 spark 163 119 2.4 24;1 wave 202 141 2.8 22 -19;2 ripples 85 71 3.45 31;3 glow 158 139 2.5 15;5 arc 71 150 2.5 14 -1;7 drip 67 88 2 73 -8;8 ripples 65 165 2.8 20;10 arc 126 140 2.1 12 .85;11 burst 187 148 2.6 16',
38:'sun;0 ripples 247 146 2 18;1 drip 127 129 1.65 17 3;3 travel 178 152 2.83 -77 -2 -5 b;4 glow 262 171 3 23 b;6 wave 55 170 2 20 -8;8 burst 42 174 2 19 r;9 dots 96 164 2.15 2 b;10 dots 156 163 2 1 b;11 ping 202 163 2 16 b;12 spark 199 123 2.9 22 g;14 drip 126 129 2.8 19 6;15 glow 157 144 2.5 18',
39:'sun;0 spark 67 84 2.7 32;1 travel 92 68 1.7 -47 19 5 b;1.43 drip 45 82 1.9 60 -8;2 burst 34 140 1.8 13 b;4 ping 27 147 2.2 19;5 count 99 45 2.7 100;6 burst 29 124 1.6 11;8 post 35 144 3.6 140 -11 21 3;9 dots 86 165 1.6 1;10 dots 108 165 1.65 1;11 dots 130 165 1.74 1;12 glow 109 113 2.43 18 g',
40:'sun;0 glow 144 155 2.65 24 g;1 arc 121 131 1.96 14 -.84;2 ping 163 154 2.4 11 g;4 leaf 130 172 2.57 30;5 travel 96 143 2.3 155 2 32;6 send 223 166 3 -105 4 52;7 shade 246 136 2.8 47;8 glow 143 155 2.4 24;10 heart 261 141 2.97 9',

// 雪地裡的三座鐘
41:'sun;0 glow 140 96 3 14;2 seed 141 94 3.25 9;3 frost 141 91 2.45 9;4 spark 140 88 1.8 22;6.5 glow 219 107 2.2 27 b;7 travel 176 92 2.55 76 -1 31 b;8 glow 98 164 1.85 20;10.35 ping 221 107 1.8 22;11 post 150 145 3.2 72 -35 31 3',
42:'snow;0 frost 216 109 2.6 17;1 glow 245 45 2.4 22 b;1.52 fog 217 124 2.8 120 72;2 travel 24 169 3.48 139 -42 -26 b;3 ripples 97 175 2 47;4 wave 117 98 1.6 18 21;6 print 185 152 2.5 6 13 -10;8 ping 244 48 2.75 20 b;9 glow 241 86 1.3 17;10 fog 207 172 3.5 195 126',
43:'snow;0 frost 245 133 2.8 18;2 frost 240 149 1.7 13;3 frost 193 90 2 12;4 frost 188 20 2.72 19;5 scarf 167 139 3.55 -43;6 spark 164 140 2.52 26;8 wave 97 104 2.54 18 2;10 print 91 197 2.4 5 19 -3;11 fog 253 155 3.5 79 53;12 frost 282 128 2.4 15',
44:'snow;0 frost 175 40 2.5 22;1 travel 133 114 2.9 73 -84 0 b;3 frost 237 146 4.4 24;3.4 frost 270 133 3.5 15;4 wave 108 103 2.23 21 19;6 line 158 194 2.93 98 -28 a;7 bolt 130 186 2.7 75 1;8 post 262 82 2.65 -79 100 0 4;9 shade 202 176 2.66 42;10 bolt 174 186 3.1 63 -13',
45:'snow;0 glow 205 89 2.4 21 b;1 count 240 63 2.7 -4;2 ping 171 100 1.76 12 r;3 travel 277 107 2.22 0 -17 0 r;4 glow 278 56 2.4 15 g;5 signal 279 40 1.5 2 r;6 frost 202 91 2 13;7.45 travel 277 107 1.4 0 -17 0 r;8 wave 104 128 1.8 16 -25;9 count 238 55 2.5 -2;11 count 237 48 2 0;13 glow 277 105 2 9 b;14 arc 176 100 1.6 12 .97;15 glow 276 56 2.41 13 g',
46:'snow;0 glow 124 64 2.5 18 b;1 drip 117 37 2.36 105 5;1.47 drip 247 43 2.6 73 -17;2 drip 100 42 2.6 91 15;3 water 208 139 2.8 7 26 43;4 burst 236 78 1.6 15;5 outline 48 36 1.89 14 14 g;6 travel 44 36 3 177 1 0 g;7 outline 79 36 3.4 14 12 g;8 outline 166 37 3.2 12 12;9 travel 178 38 1 58 0 0;10 outline 254 37 2.8 12 12;10.33 outline 166 37 1.9 12 12',
47:'snow;0 glow 213 88 2.4 20 g;1 overlay 218 91 3 -36 13;2 lamp 242 17 2 -28 70 16;3 line 201 114 .83 29 -43 g;4 ping 234 75 .92 7 g;5 outline 238 96 2.4 5 5 b;6 burst 215 90 2.45 24;7 ping 238 96 2.6 7 b;8 outline 216 90 3 33 35 g;10 wave 86 93 2.6 18 -13;11 signal 269 41 2.9 3',
48:'snow;0 spark 192 18 2.4 20;1 travel 124 21 4 135 -14 1;2 outline 133 55 2.36 18 18;2 pendulum 133 88 2.4 19 -.2;3 outline 192 49 2.12 19 19;3 pendulum 192 83 2.18 24 .5;4 outline 262 41 3.3 21 21;4 pendulum 262 78 3.35 27 .85;5 travel 133 95 2.4 129 -8 1 b;6 wave 87 88 2.3 18 -60;7 travel 106 109 2.15 16 28 2;7.78 watchFocus 123.2 143.3 4.05 91 11 36 7.6 123.2 143.3;9 travel 128 140 2.7 160 -98 18 b',
49:'snow;0 spark 155 126 2.52 24;1 ping 255 36 1.6 13;2 clock 266 63 3.1 13 .5;4 shade 149 157 2.7 65;5 wave 151 88 3 24;6 travel 218 131 3.6 -143 0 5;7 outline 76 156 1.09 30 17;8 outline 147 156 .93 30 17;9 outline 219 156 1.36 30 17;11 wave 223 92 2.8 25 -23;13 travel 81 182 1.93 132 0 1 b;14 spark 269 48 2.4 23',
50:'sky;0 spark 232 57 2.2 21 p;1 glow 86 56 1.9 16;2 burst 146 63 1.12 45;3 singleLoop 160 64 3.74 108 19 1 p;4 travel 104 139 2.97 -21 -79 10;5 singleLoop 160 64 4.38 108 19 1 p;6.66 ping 86 63 1.2 13 p;7 singleLoop 160 64 4.11 108 19 1 p;8 shade 202 109 3.1 21;9 shade 202 109 1.35 14;10 travel 254 136 2.22 -40 -9 0;11 outline 228 131 2.1 29 10 b',
// 信袋山下的黃信封
51:'snow;0 glow 63 124 2.75 16;1 bolt 56 21 3.16 43 3;2 drip 24 33 2.5 60 1;3 scarf 98 129 4 69;4 wave 66 100 2.5 24 -5;5 scarf 104 129 2.21 61;7 burst 70 98 2.56 16 b;8 travel 71 122 2.57 103 -54 3;9 spark 76 148 2.45 32;10 hush 92 118 2.56',
52:'rose;0 glow 52 117 2.6 17;1 spark 42 62 2.5 17;3 line 58 36 2.52 0 127 a;4 send 109 71 3.84 -53 63 29 p;6 burst 56 141 1.7 15;8 arc 206 149 2.3 23 .94;9 glow 143 80 2.8 44;10 dots 148 44 2.22 3;11 paper 41 -14 3.5 201 221',
53:'rose;0 glow 167 80 2.65 29 p;1 send 85 25 2.2 93 68 11 p;2 glow 167 82 2 29 p;4 paper 0 -13 3.5 298 213;5 shade 46 147 3 43;6 wave 187 154 2.5 22 -34;7 travel 164 105 2.6 79 -77 9 p;8 ping 180 29 2.2 21;9 line 182 42 1.8 0 -31;10 burst 171 118 2.84 22 p',
54:'bay;0 glow 156 86 2.64 22;1 line 72 158 2.4 83 -72;1.53 line 155 86 1.4 109 -40;2 ping 152 49 2.27 14;3 outline 45 144 2 42 28 b;3 travel 58 120 2 -5 40 0 b;4 outline 237 35 3.2 30 18;4 travel 229 60 2.5 5 -43 0;5 travel 159 105 1.5 76 -71 24;6 burst 235 34 1.8 17;8 hush 229 60 2.86;9 arc 156 86 2.1 21 .65;11 outline 156 86 2.4 16 16 g',
55:'bay;0 ping 135 127 2.36 21;2 glow 99 160 2.74 19;3 dots 61 121 2.45 4;4 line 50 130 2 59 -3;5 dots 224 134 2.27 2;6 travel 158 132 2.6 89 -5 5;7 spark 148 125 2.69 22;8 line 21 134 2.54 249 -15 g;10 wave 179 95 2.1 27 6;11 burst 243 60 2.5 13;13 travel 156 125 2.55 80 -5 4;14 glow 136 124 2.26 18',
56:'rose;0 glow 169 175 2.62 17 p;1 glow 18 122 2 14;1 glow 283 122 2 14;2 line 18 122 2.35 265 0 g;3 delivery 50 172 2.76 223 -109 26;4 delivery 134 170 2.48 -100 -115 23;5 ping 155 121 1.55 11;6 arc 206 68 2.8 34 1.5;7 wave 235 74 1.8 22 -49;8 spark 205 91 2.22 32;9 burst 120 66 1.8 18;10.4 outline 201 163 2.4 13 12;11 wave 239 68 1.97 22 -30;12 spark 201 94 1.82 18 b',
57:'rose;0 spark 82 124 1.9 16;1 outline 143 166 2.96 49 21;2 glow 108 167 1.82 11 r;3 travel 131 175 2.64 38 -8 0;4 outline 156 169 2.54 11 12;5 line 162 168 2.91 -17 14 a;6 spark 145 182 2.34 13;7 wave 115 74 1.5 16 36;8 heart 137 114 2.4 8;9 glow 86 156 2.16 15;10 rattle 143 169 1.53 51;11 send 143 169 3.4 177 -40 24 a',
58:'sun;0 spark 185 123 2.45 21;2 open 49 144 2.94 31 115;3 travel 30 144 2.52 66 28 7;4 petals 70 -8 3 9 191 162;5 glow 58 158 2.56 18;7 flower 168 100 3.14 23;8 heart 216 108 2.9 7;9 travel 74 176 2.43 214 -27 18;10 arc 242 175 2.5 15 2',
59:'rose;0 glow 83 91 2.57 12;1 ping 74 54 2.2 13 b;2 outline 83 91 2.78 16 11;2.6 ping 112 95 1.45 9;3 travel 112 95 2 72 -33 0 p;4 travel 112 95 2.22 72 50 0 p;5 ping 184 62 1.4 12 b;6 outline 184 62 2.45 13 13 b;7 travel 184 62 1.5 69 -28 0 p;8 travel 184 62 2.35 69 32 0 p;9 wave 47 83 1.8 14 -22;10 drip 41 115 2 18 -3;11 spark 78 171 2.75 14;13 ping 112 95 1.8 10 b;13.48 ping 184 62 1.85 10 b;14 outline 83 91 2.5 15 11',
60:'sun;0 glow 147 98 2.5 14;1 ping 173 150 2.36 17;2 line 106 113 1.52 -1 16 a;2.46 line 118 106 1.39 -1 16 a;3 spark 149 98 2 19;4 travel 108 149 2.5 124 -4 -22 b;5 outline 173 128 3.2 19 18;6 wave 176 125 1.8 17 -46;7 heart 161 122 2.6 6;8 wave 202 136 2.5 19 -38;9 open 130 108 1.8 35 63;10 travel 235 148 2.3 -98 10 -18 b;11 glow 88 76 1.95 10 b;12 outline 171 145 1.9 57 37;13 heart 103 94 2.1 8',

// 寄給自己的回信
61:'sky;0 spark 208 144 2.8 23;1 outline 213 149 3.4 57 10;2 travel 132 110 2.6 20 -17 10 p;3 singleLoop 213 93 5.42 60 25 1 p;4.7 ping 153 93 1.2 10 p;5 wave 109 113 1.2 22 -35;6 send 154 93 3.21 -51 -47 12;7 singleLoop 213 93 3.5 60 25 1 p;8 wave 95 98 1.45 14 0;9 wave 140 110 1.6 15 180;10 send 140 110 2.3 -54 -26 11 p;11 singleLoop 213 93 3.4 60 25 1 p',
62:'sky;0 spark 53 26 2.63 24 p;1 arc 153 81 3.21 116 .52;2 travel 273 144 3.13 -208 -84 -15 b;3 glow 157 107 2.6 33;5 spark 36 59 2.83 26 p;7 travel 43 14 2.64 34 172 -17 p;8 stars 48 21 3.81 -2 33 1;9 hush 250 96 2.32;10 heart 106 47 3.21 9',
63:'rose;0 glow 158 68 2.74 22 p;1 singleLoop 150 76 3.82 146 76 .30 p;2 outline 256 144 1.48 23 37;3 glow 233 139 1.24 11 b;4 cookie 246 149 2.88 0 0 0 1;4 outline 246 149 2.7 14 10;5 singleLoop 150 76 1.36 146 76 .30 p;6 outline 256 144 1.51 23 37;7 glow 233 139 1.17 11 b;8 outline 246 149 2.2 10 6;9 singleLoop 150 76 3.2 146 76 .30 p;10 ping 246 149 2.6 12;11 cookie 142 121 4.34 22 -13 9 0;11.64 spark 164 108 1.7 12;12 wave 130 104 2.2 14 -46',
64:'bay;0 wave 123 79 .65 21 -42;1 wave 212 79 .74 21 -47;2 wave 124 79 1.5 21 -42;3 travel 124 78 2.5 78 4 -56;4 wave 119 77 2.7 25 -37;5 burst 221 68 1.9 11;6 wave 208 78 2.43 24 -126;7 travel 124 78 1.3 78 4 -56;7.5 travel 202 82 1 -78 -4 -56;8 burst 158 109 1 24;9 ping 157 126 2.65 20;10 wave 115 74 2.68 32 -52;11 wave 201 81 2.7 19 -135;13 orbit 159 96 2.64 47 32;14 spark 90 67 2.4 18',
65:'rose;0 glow 146 119 2.82 28 p;1 glow 97 128 2.36 17;1.36 glow 200 87 2 17;1.63 glow 180 147 2 17;2 send 27 124 1.88 73 2 7;3 orbit 174 126 3.4 76 32 p;4 send 179 145 2.75 84 41 7;5 shade 99 129 2.38 20;6 hush 53 134 2.25;7 orbit 175 126 2.9 77 31 p;8 glow 222 141 2.86 15;9 heart 122 95 2.32 6;11 ping 101 128 2 14;12 ping 180 144 2 14;13 glow 162 111 3.35 12 p',
66:'bay;0 spark 103 75 2.53 13;1 clock 178 69 2.4 14;2 count 170 100 1.35 10;3 outline 104 111 2.78 37 9 b;4 count 170 100 .64 9;5 count 170 100 .51 8;6 count 170 100 .36 7;7 ping 105 75 1.75 11;8 shade 103 111 2.65 23;10 hush 127 149 2.3;11 wave 245 99 1.7 15 -169;12 signal 156 99 2 2 b;13 wave 156 99 1.15 13 160;14 outline 104 111 2.63 36 9;15.68 signal 96 178 1.04 1 a',
67:'bay;0 glow 178 72 2.53 14;1 lamp 178 79 2.1 -17 75 11;2 spark 161 156 2.21 15;3 lamp 178 79 2.08 61 19 13;3 outline 239 98 2 21 24;4 ping 268 113 2.64 11;5 travel 20 163 1.8 72 2 3;6 outline 74 168 2.6 21 15 b;7 glow 35 173 1.32 12;8 seal 35 172 2.78 10;9 ping 161 156 1.6 14;10 post 268 39 3.4 -68 143 2 3;11 wave 187 42 1.7 16 -163;12 shade 236 100 2.8 22',
68:'bay;0 spark 157 150 2.65 42;2 glow 124 140 2.25 27;3 leaf 116 153 2.36 24;4 ping 122 142 1.97 20 g;5 seal 196 141 2.66 15;6 ping 196 142 2.09 22;7 travel 126 135 3 71 0 14;8 send 49 153 3 70 -9 23;9 glow 199 138 1.78 25;10 arc 195 143 2.11 22 .75;12 travel 126 141 2.55 75 0 16;14 ping 46 143 1.9 17;15 spark 168 154 3 47',
69:'bay;0 spark 178 55 2.14 12;1 outline 190 114 2.18 33 33;2 travel 203 143 1.89 15 -29 0;3 lock 232 113 1.4;3 burst 221 113 1.1 17;4 rattle 190 114 2.66 34;5 outline 190 113 2.6 33 33 g;6 gear 100 39 2.3 18 1;7 count 100 39 1.9 1;8 lamp 183 37 2.49 36 78 14;9 travel 159 108 1.78 70 0 5;10 travel 229 108 1.45 -70 0 5;11 travel 159 108 3.22 140 -50 46 b;12 wave 287 56 2.2 17 145;13 spark 230 113 2.4 21 g',
70:'sky;0 glow 278 55 1.38 27;1 spark 89 52 2.74 26;2 travel 0 169 2.54 80 3 -8 p;3 travel 21 174 3.73 241 -64 -27;4 clock 272 57 1.48 15;5 clock 272 57 1.5 15;6 outline 267 104 1.92 13 11 b;7 travel 118 81 2.16 54 -53 4 b;8.4 stars 159 44 3.6 24 -7 1;9 wave 83 56 1.9 14 9;10 ping 218 29 1.5 12;11 spark 231 25 3.65 23;12 burst 273 55 1.94 19;13 post 19 175 3.67 258 -70 -16 4;14 ping 268 104 2.35 14;15 outline 120 128 2.7 51 34;16 seal 138 107 2.45 10;17 bud 76 172 2.5 19;17.23 bud 103 165 2.3 19;17.54 bud 130 159 2.3 19;18 spark 115 88 3 29',
// 向日葵的生日
71:'sun;0 glow 90 87 2.56 19;2 line 61 146 3.02 0 -73;3 dots 45 143 1.86 1;4 travel 60 149 2 0 -35 0 g;5 dots 30 115 2 3;6 travel 59 143 2.21 0 -61 0 g;8 bud 90 99 3 17;9 send 233 190 2.41 -112 -62 32;10 glow 91 84 1.85 21;12 spark 176 51 1.65 19;13 seal 243 177 3 7 r',
72:'sun;0 glow 165 28 2.75 16;1 outline 166 28 1.75 24 15;2 glow 167 29 1.25 10;3 spark 157 18 2.5 17 p;4 outline 148 150 2.7 28 20 g;5 glow 68 169 .75 9;5.22 glow 89 169 .75 9;5.45 glow 108 169 .75 9;5.71 glow 91 81 .86 11;6 line 26 181 2.63 225 0;7 ping 68 169 1.12 9;8 ping 89 169 1 9;9 ping 108 169 1 9;10 scarf 78 88 2.48 26;11 outline 271 143 2.68 15 38;12 send 165 28 2.55 -126 12 16;13 wave 220 74 1.5 13 150;14 travel 220 68 2.5 -113 -25 21 b',
73:'sky;0 glow 231 99 2.32 15;1 travel 34 126 2.64 223 -16 21;2 travel 232 97 3.31 -178 13 12 b;3 flower 65 116 3.05 12;4 lamp 233 95 2.32 -82 14 9;5 notes 150 117 2.7 -19 29;7 ping 146 114 1.9 14 p;8 travel 32 164 2.53 153 -40 16;10 rock 72 83 3.38 6;11 shade 169 111 2.29 34',
74:'sky;0 spark 189 43 2.44 17;1 line 50 103 1.33 199 0 b;2 outline 64 179 2 25 13;3 glow 235 118 2.89 15;4 ping 64 149 1.62 14 r;4.31 ping 121 149 1.43 14 r;4.62 ping 178 149 1.2 14 r;5 outline 235 149 2.7 19 11 g;6 wave 116 60 2 14 -8;7 outline 121 119 2.64 26 13 b;8 wave 216 52 2.56 17 -61;10 ping 211 48 1.65 11;11 travel 106 51 1.58 4 32 2;12 burst 193 52 2.36 13 b;14 ping 235 118 3.2 17;15 outline 121 149 2 22 12 r',
75:'sky;0 stars 126 161 2.45 32 0 1;1 travel 47 133 2.53 172 -107 4 b;2 glow 134 160 1.62 19 g;2.29 glow 191 160 1.71 19 g;2.63 glow 244 160 1.71 19 g;3 ping 135 160 2.36 16 g;4 notes 135 152 2.3 17 34;5 ping 190 160 2.2 16 g;6 leaf 187 165 2.12 16;7 ping 246 158 3 16 g;8 frost 245 152 2.6 13;11 burst 247 154 1.92 18 b;12 scarf 237 165 3.6 25',
76:'sun;0 glow 235 83 2.63 32;1 send 20 164 3 94 -35 29;3 spark 167 103 2.68 16;4 orbit 199 83 3 78 33;6 shade 232 83 4.75 118;8 shade 239 84 3.5 123;8 line 290 54 2.6 -110 47 p;9 glow 271 53 1.8 21;11 wave 143 119 2.81 19 2;13 heart 118 128 2.7 7',
77:'sun;0 glow 148 95 2.6 18 g;2 arc 170 43 2.95 24 .86;4 travel 76 130 3 66 -30 18 g;5 spark 119 96 2.61 20;7 wave 200 106 1.86 18 -157;8 wave 91 119 2 17 8;10 glow 148 94 3.21 19;11 travel 108 135 2.7 -30 52 0;12 seed 107 161 2.6 9',
78:'sun;0 glow 160 132 2.61 19;1 outline 113 69 2.22 18 19 p;2 outline 152 69 1.69 18 19 g;3 scarf 181 72 2.1 21;3.32 outline 191 69 1.8 18 19 b;4 notes 161 126 3.8 24 45;5 ping 160 132 2.54 16;6 signal 160 132 .45 1;7 signal 160 132 .43 1;8 signal 160 132 1.3 1;9 arc 161 132 2.05 24 -2;10 flame 161 129 2.88 1 0;11 travel 118 169 2.96 84 -10 5;12 ping 196 163 1.18 10;13 glow 198 163 1.75 9;15 signal 160 132 .47 1;16 signal 160 132 .43 1;17 signal 160 132 1.17 1;18 flame 160 132 1.4 1 0;19 spark 105 108 2.91 16 g',
79:'sun;0 glow 175 93 2.5 30;1 signal 113 40 2.03 1;2 lamp 212 0 3.87 -41 102 43;3 spark 176 83 2 31;4 open 163 67 6.15 40 -28;5 open 174 67 5.11 37 23;6 open 185 73 3.98 35 57;7 orbit 175 86 3.1 53 40;8 glow 170 87 2.12 20;10 spark 177 89 2.7 44;12 petals 8 -9 3.44 12 294 167',
80:'sun;0 glow 124 132 2.23 23;2 flame 141 122 4.62 6 9;3 seed 115 151 2.67 8;4 petals 2 -10 3.32 15 294 197;5 gift 139 116 6.47 -67 11 17;5.46 petals 38 32 3.72 7 64 107;6 heart 92 69 2.6 6;7 heart 100 103 2.22 7;8 spark 259 82 2.44 22;9 seed 168 108 2.43 8;10 travel 157 103 2.24 97 12 15;11 bud 253 123 2.54 16;12 flower 194 39 2.3 18;13 send 171 100 2.76 80 18 27;14 wave 240 104 2.1 16 183;15 heart 226 81 2.72 8;16 travel 195 91 2.54 74 22 21 r;17 seal 269 114 3.06 8 r;17 petals 6 -12 3.1 17 288 196',

};
let watchImage;
window.crewScore=function(canvas,n,cues,texts){
  if(n===48 && !watchImage && typeof Image!=='undefined'){
    watchImage=new Image();
    watchImage.src=window.crewScore.watchDetail
  }
  const c=canvas.getContext('2d'),{cue,ambient}=paint(c);
  const [light,...entries]=scenes[n].split(';');
  const actions=entries.map(row=>{
    const [k,name,x,y,seconds,...args]=row.split(' ');
    const i=Math.floor(+k), [,from,to]=cues[i];
    const start=(from+(to-from)*(+k-i))/100;
    return {name,start,x:+x,y:+y,duration:+seconds,args:args.map(v=>v in tint?v:Number(v))}
  });
  const draw=t=>{
    c.setTransform(canvas.width/300,0,0,canvas.height/200,0,0);
    c.clearRect(0,0,300,200);c.lineCap='round';c.lineJoin='round';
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
window.crewScore.watchDetail="data:image/webp;base64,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";
})();
