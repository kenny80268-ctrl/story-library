// Animation tracks use the recorded sentence boundaries and the illustrated page coordinates.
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
  // Coordinates are relative to the painted objects on the square illustration.
  const cyan='#45cfff', sky='#91e9ff', amber='#ffae39';
  function light(x,y,r,col,v=1){
    halo(x,y,r*2.6,col,.5*v);halo(x,y,r,col,.85*v);
    if(v>.2)twinkle(x,y,v*r*.4,col)
  }
  function stroke(x,y,endX,endY,amp,wave,col,width,phase,limit=1){
    c.beginPath();
    for(let j=0;j<=40;j++){
      const f=j/40*limit;
      c.lineTo(x+(endX-x)*f,y+(endY-y)*f+amp*sin(f*PI)*sin(f*wave*turn-phase))
    }
    shape(null,col,width)
  }
  function mist(u,w,h,drift,col,bend){
    for(let j=0;j<30;j++){
      const d=w*(rand(j)-.5),x=d+drift*(u-.5),y=h*(rand(j+46)-.5)+bend*sin(5*u+j);
      c.save();c.translate(x,y);c.scale(1.9,.64);
      const r=16+rand(j+35)*18,grad=c.createRadialGradient(0,0,0,0,0,r);
      grad.addColorStop(0,col+'50');grad.addColorStop(1,col+'00');dot(0,0,r,grad);
      c.restore()
    }
  }
  function ripple(u,r,col,squash=1){
    for(let j=0;j<3;j++){
      const f=(u-j*.12)/.76;if(f<=0||f>=1)continue;
      c.save();c.globalAlpha*=(1-f)*.92;oval(0,0,1+r*f,(1+r*f)*squash,null,col,1.3-f);
      c.restore()
    }
  }
  function notes(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);c.rotate(-.19);
    oval(-2,1,2.4,1.6,pale,null,0,-.3);line([0,1,0,-7,4,-6,4,-4,0,-5],pale,.85,gold);c.restore()
  }
  function fish(u,dx,dy,size,tilt,col){
    // Small luminous silhouette seen from afar. Tail and flipper beat independently.
    c.save();c.translate(u*dx,u*dy-7*sin(PI*u));c.rotate(tilt+.1*sin(2*PI*u));c.scale(size*(dx<0?-1:1),size);
    const beat=2.8*sin(4*PI*u);
    c.beginPath();c.moveTo(-10,beat);c.bezierCurveTo(-4,-2,1,-6,8,-3);
    c.bezierCurveTo(16,1,6,5,0,3);c.quadraticCurveTo(-5,2,-10,beat+1);
    shape(col+'a8',white,.48);
    c.beginPath();c.moveTo(-9,beat);c.quadraticCurveTo(-11,beat-3,-15,beat-3);c.lineTo(-12,beat);
    c.lineTo(-15,beat+4);c.quadraticCurveTo(-11,beat+3,-9,beat);shape(col,white,.45);
    c.beginPath();c.moveTo(1,1);c.quadraticCurveTo(0,3,-4,7+beat*.7);c.quadraticCurveTo(2,6,3,2);shape(col,white,.45);
    dot(7,-1,.72,white);c.restore()
  }
  // The resting lantern belongs to the picture. Reuse the identical drawing
  // for the single gesture timed to the last line on page four.
  function lantern(u=0){
    const reach=smooth((u-.24)/.48),recoil=smooth((u-.744)/.225);
    const lift=smooth((u-.085)/.18)*(1-smooth((u-.41)/.30));
    const hold=reach-recoil;
    const x=94-14*lift+48*hold, y=172-31*lift-19*hold-19*sin(recoil*PI);
    const theta=.16*sin(reach*turn)-.24*sin(recoil*turn)+.055*sin(lift*PI);
    c.save();c.translate(x,y);
    const shadow=c.createRadialGradient(0,0,0,0,0,20);
    shadow.addColorStop(0,'#331306a0');shadow.addColorStop(1,'#38150300');
    c.save();c.translate(0,15+8*lift);c.scale(1,.27);dot(0,0,20,shadow);c.restore();
    c.translate(0,-24);c.rotate(theta);c.translate(0,24);
    const brass=c.createLinearGradient(-12,0,12,0);
    for(const [j,k] of [[0,'#3a1b11'],[.12,'#cf7424'],[.25,'#ffdd86'],[.34,'#854212'],[.47,'#4d260e'],[.72,'#a4571c'],[.91,'#f3b947'],[1,'#46210b']])brass.addColorStop(j,k);
    const edge='#341a12',g=c.createRadialGradient(0,3,0,0,2,12);
    g.addColorStop(0,'#fffee3');g.addColorStop(.4,'#fff293');g.addColorStop(.74,'#ffa320');g.addColorStop(1,'#cf5310');
    function wire(points,w=1){line(points,edge,w+1.2);line(points,brass,w);line(points,'#ffd883',.32)}
    halo(0,1,30,'#ff9b18',.48);
    c.beginPath();c.moveTo(-7,-10);c.bezierCurveTo(-18,-28,18,-28,7,-10);
    shape(null,edge,2);shape(null,'#dc972f',1.14);shape(null,'#ffe495',.34);
    oval(0,13.95,12.5,2.6,brass,edge,.85);
    line([-12,14,-9.5,10,-8.1,8,8.1,8,9.5,10,12,14,-12,14],edge,.71,brass);
    oval(0,10,10,1.8,brass,edge,.8);
    c.beginPath();c.moveTo(-7,-8);c.bezierCurveTo(-10,1,-13,9,-4,10);c.lineTo(4,10);c.bezierCurveTo(13,9,10,1,7,-8);c.closePath();shape(g,'#ffdf7e',.69);
    for(const dir of [-1,1])wire([dir*7,-12,dir*10,-10,dir*12,6,dir*10,10,dir*8,11],1.15);
    line([-8,-8,-6,-14,-4,-15,-4,-17,4,-17,4,-15,6,-14,8,-8,-8,-8],edge,.75,brass);
    oval(0,-17,4.7,1.28,brass,edge,.61);oval(0,-13.2,7.4,1.15,brass,edge,.6);
    oval(0,-8.5,9.6,1.68,brass,edge,.69);
    line([-7,-8,0,-7.65,7,-8],'#ffdf88',.52);
    halo(0,1,17,'#ffbb38',.67);
    c.beginPath();c.moveTo(0,9);c.quadraticCurveTo(-6,6,.2+1.9*sin(u*23),-4);c.quadraticCurveTo(6,6,0,9);shape('#ffffdd');
    for(const r of [1,-1]){
      c.beginPath();c.moveTo(-r*7,-7);c.bezierCurveTo(-r*6,-1,r*7,4,r*7,10);
      shape(null,'#7d3412',.8);shape(null,'#ffc45a',.3)
    }
    line([-7,12,1,12.6,8,12],'#ffd268',.53);
    line([-6,-5,-7,0,-7,4],'#ffffd7',.8);
    c.restore();
  }
  function labels(){
    for(const [x,y,angle,time] of [[110,81,-.107,'19:10'],[144,139,-.157,'19:50']]){
      c.save();c.translate(x,y);c.rotate(angle);
      c.shadowColor='#251610a0';c.shadowBlur=3;c.shadowOffsetY=1;
      c.fillStyle='#fff0c9';c.fillRect(-15.4,-5.4,30.8,10.8);
      c.shadowColor='transparent';c.lineWidth=.4;c.strokeStyle='#995c2b';c.strokeRect(-14.65,-4.72,29.3,9.44);
      c.font='bold 8px monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#4c220f';c.fillText(time,0,.53,26);
      c.restore()
    }
  }
  function cue(name,t,u,args){
    const [a,b,d,e,f]=args, v=smooth(u), pulse=.5-.5*cos(turn*u), shimmer=.5+.5*sin(t*3.1);
    const col=typeof a==='string'?a:gold;
    switch(name){
      case 'almost':{
        // Hold just over the plate, then lift back to the clear side of the table.
        c.globalAlpha=1;lantern(u);
        const shock=sin(PI*clamp((u-.65)/.20));
        if(shock>0){
          c.save();c.globalAlpha*=shock;
          for(let j=-1;j<=1;j++){
            const r=.52*j-.53;
            line([143+16*cos(r),142+16*sin(r),143+(16+shock*7)*cos(r),142+(16+shock*7)*sin(r)],pale,1.35)
          }
          c.restore()
        }
        break
      }
      case 'beacon':{
        // Only the lighthouse lens behind the speakers. Hand lamp remains still.
        for(const [start,end] of [[.255,.39],[.425,.56]]){
          const q=(u-start)/(end-start);
          if(q<=0||q>=1)continue;
          const k=sin(PI*q);c.save();c.globalAlpha*=k;
          c.beginPath();c.rect(-39,-31,147,59);c.clip();
          halo(0,0,43,amber,.94);halo(0,0,27,pale,.92);
          beam(0,0,91,-9,18,pale,.8);
          for(let i=-2;i<=2;i++){
            const a=i*.37-.08;
            line([cos(a)*14,sin(a)*14,cos(a)*(20+k*30),sin(a)*(20+k*30)],pale,1.1)
          }
          for(let j=0;j<3;j++){
            c.beginPath();c.ellipse(0,0,15+q*12+j*4,12+q*8+j*3,0,-1.9,1.82);shape(null,gold,1.2-.25*j)
          }
          c.restore()
        }break
      }
      case 'pencil':{
        // Complete a hand-drawn loop starting at the painted pencil point.
        const q=smooth(u/.86),angle=2.06+turn*q;
        c.beginPath();c.ellipse(0,0,12.5,9.15,-.10,2.06,angle);shape(null,'#ae2018',1.35);
        c.beginPath();c.ellipse(-.24,.22,12.35,9.21,-.10,2.06,angle);shape(null,'#ff7950',.56);
        dot(12.46*cos(angle)+.91*sin(angle),-1.25*cos(angle)+9.13*sin(angle),1.37,pale);
        break
      }
      case 'tuft':{
        const q=smooth(u),a=sin(q*PI);
        for(let j=0;j<3;j++){
          c.beginPath();c.moveTo(-2-j*3,-.3-j);
          c.quadraticCurveTo(-6-j*3-5*q,-3-6*a,-12-j*3-3*q,-1.4+2*j-3*a);
          shape(null,j===1?'#ffce83':'#fce4b8',.43+a*.5)
        }
        break
      }
      case 'pennote':{
        // A short ink mark follows the pencil, holding on the last character.
        const q=smooth(u/.84);
        for(let j=0;j<3;j++){
          const f=clamp(q*3-j),dx=j*6,dy=-j*1.6;
          if(f===0)continue;
          line([dx,dy,dx+1.3*f,dy-1.1*f,dx+2.6*f,dy+.6*f,dx+4.3*f,dy-1.8*f],'#24446a',.79)
        }
        dot(17*q,-4.7*q,1.04,amber);
        break
      }

      // Hand-keyed spoken beats, relative to this particular recorded sentence.
      // A pause in the pattern has no visible pulse, even after speed changes.
      case 'taps':case 'flashes':{
        const [color,radius,...beats]=args;
        for(let j=0;j<beats.length;j+=2){
          const q=(u-beats[j])/(beats[j+1]-beats[j]);
          if(q<=0||q>=1)continue;
          const k=sin(PI*q);
          light(0,0,radius*k,color,k);
          c.save();c.globalAlpha*=k;
          if(name==='taps'){
            for(let m=-2;m<=2;m++){
              const an=-PI/2+m*.52;
              line([cos(an)*(4+q*6),sin(an)*(4+q*6),cos(an)*(8+q*10),sin(an)*(8+q*10)],color,1.42)
            }
            oval(0,0,4+q*radius,3+q*radius*.85,null,color,1.2-q*.65)
          }else{
            halo(0,0,radius*1.4,color,.8);
            for(let m=0;m<4;m++){
              const an=m*PI/2;
              line([0,0,cos(an)*radius*k,sin(an)*radius*k],pale,.94)
            }
          }
          c.restore()
        }break
      }
      // Short spoken responses get tiny directional echoes beside the speaker.
      case 'aside':{
        c.save();c.rotate(a);
        const size=b||1;
        for(let j=0;j<3;j++){
          const q=(1.52*u-j*.26);if(q<=0||q>=1)continue;
          c.globalAlpha=sin(q*PI)*.95;
          const r=size*(5+14*q);
          c.beginPath();c.arc(0,0,r,-.51,.51);shape(null,d||pale,1.18*size)
        }
        c.restore();break
      }
      case 'grin':{
        c.save();c.rotate(a);
        for(let j=-1;j<=1;j++){
          const q=sin(PI*clamp(1.6*u-(j+1)*.25)),ang=j*.5;
          const r=3+7*v;
          line([r*cos(ang),r*sin(ang),(r+q*6)*cos(ang),(r+q*6)*sin(ang)],b||pale,.97*q+.05)
        }
        c.restore();break
      }
      // These moving accents follow the painted fin, waving hand or tail.
      case 'wave':{
        c.save();c.rotate(a);
        for(let j=0;j<3;j++){
          const k=sin(turn*(u*1.65-j*.07)),r=b+j*3.7;
          c.beginPath();c.arc(0,0,r,-.53+.51*k,.5+.51*k);
          shape(null,j===0?white:d||sky,1.5-j*.36);
          if(!j)twinkle(r*cos(.5+.51*k),r*sin(.5+.51*k),2.7,d||sky)
        }
        c.restore();break
      }
      case 'hang':{
        const q=smooth(u/.64);
        c.save();c.translate(-11*(1-q),15*(1-q));c.rotate(-.4*(1-q)+.12*sin(5*PI*u));
        halo(0,0,13,gold,.7);star(0,0,7.9,amber,pale);star(0,0,5.2,pale,white);
        c.restore();if(q===1)light(0,0,13,gold,pulse);break
      }
      case 'shutter':{
        const slide=smooth((u-.19)/.24)*(1-smooth((u-.60)/.20));
        c.save();c.globalAlpha*=.93*slide;c.translate(-19*(1-slide),0);
        c.beginPath();c.roundRect(-14,-18,29,36,2.4);shape('#302124','#9b7445',.82);
        for(const y of [-15,15]) for(const x of [-11,12])dot(x,y,.81,'#ceac6e');
        c.restore();
        if(u<.39||u>.68)light(0,0,21,amber,(1-slide)*.9);
        break
      }
      case 'boat':{
        const q=smooth(u);
        c.save();c.translate(a*q,b*q+.66*sin(PI*6*q));c.scale(d,d);c.rotate(.055*sin(6*PI*q));
        line([-13,0,13,-2,8,3,-9,4,-13,0],'#efc183',.69,'#132e47');
        line([-7,0,-7,-4,3,-5,7,-1],'#ffe2a0',.66,'#21455a');
        line([1,-5,1,-13,-6,-9,1,-10],pale,.55,red);
        for(let x=-5;x<4;x+=3)dot(x,-2.4,.82,gold);
        light(1,-13,3,amber);c.restore();break
      }
      case 'stone':{
        const [x,y]=fly(v,0,0,a,b,d||0);
        c.save();c.translate(x,y);c.rotate(v*turn);
        halo(0,0,14,sky,.8);star(0,0,6.7,'#4787df',pale);
        for(let j=0;j<5;j++)line([0,0,6*cos(turn*j/5-PI/2),6*sin(turn*j/5-PI/2)],sky,.75);
        twinkle(0,0,3.2,white);c.restore();break
      }
      case 'twig':{
        c.save();c.rotate(-.44+.09*sin(4*PI*u));c.translate(0,1.6*sin(6*PI*u));
        const stem=[0,0,-24,0,-35,5,-49,4,-64,8];
        line(stem,'#523825',2.05);line(stem.map((n,j)=>j%2?n-.74:n),pale,.64);
        line([-28,2,-43,-7,-53,-6],'#986249',1.26);
        line([-49,4,-56,-1,-60,-5],'#986249',1.1);
        for(const [x,y] of [[-43,-7],[-55,6],[-58,-3]])dot(x,y,1.42,'#dc7552');
        c.restore();break
      }
      case 'lamp':light(0,0,(b||15)*(.71+.3*shimmer),col,.68+.28*pulse);break;
      case 'eye':twinkle(-2.5+5*v,-1.8*sin(u*PI),2.4+3.6*pulse,col);break;
      case 'spark':
        for(let j=0;j<(b||12);j++){
          const x=(rand(j+92)-.5)*(d||64),y=(rand(j+3)-.5)*(e||28);
          const k=sin(PI*clamp(u*1.6-rand(j+46)*.6))**2;
          twinkle(x,y-4*v,.12+k*(2+rand(j)*3),col)
        }break;
      case 'signal':case 'knock':case 'clap':{
        const beats={three:[.08,.39,.7],home:[.07,.29,.79],two:[.13,.58],one:[.29],fast:[.14,.37,.6],pair:[.08,.32]}[a||'one'];
        const color=b||gold;
        for(const at of beats){
          const z=(u-at)/(.22*(a==='one'?2.7:a==='two'?1.75:1));
          if(z<=0||z>=1)continue;
          const k=sin(PI*z);light(0,0,(d||16)*k,color,k);
          if(name==='signal')continue;
          c.save();c.globalAlpha*=k;
          for(let j=-2;j<=2;j++){
            let ang=-1.57+j*.52;line([cos(ang)*(5+6*z),sin(ang)*(5+6*z),cos(ang)*(11+10*z),sin(ang)*(11+10*z)],color,1.35)
          }
          c.restore();ripple(z,17,color,.86)
        }break
      }
      case 'trace':case 'ink':case 'course':{
        const x=a,y=b,col=d||gold,curve=e||0;
        c.save();if(name==='course')c.setLineDash([2.1,3.1]);
        c.beginPath();c.moveTo(0,0);for(let i=1;i<=48;i++)c.lineTo(...fly(i*v/48,0,0,x,y,curve));shape(null,col,1);
        c.restore();const [X,Y]=fly(v,0,0,x,y,curve);
        if(name==='ink'){dot(X,Y,1.1,col);line([X,Y,X+6,Y-8],pale,.86)}
        else twinkle(X,Y,4,col);break
      }
      case 'arc':case 'orbit':{
        const at=q=>[(a||14)*cos(q*turn-PI*.5),(b||a||14)*sin(q*turn-PI*.5)];
        if(name==='arc'){c.beginPath();c.ellipse(0,0,a||14,b||a||14,0,-PI/2,turn*v-PI/2);shape(null,d||gold,1)}
        trail(v,at,d||gold);break
      }
      case 'water':{
        const w=b||38;
        for(let j=0;j<12;j++){
          const x=(rand(j)-.5)*w+2*sin(t*2+j),y=(rand(j+31)-.5)*(d||24);
          c.save();c.globalAlpha*=.5+.45*sin(t*3+j);line([x-1,y,x+4+3*sin(t+j),y],col,.35+rand(j+24));c.restore()
        }break
      }
      case 'rings':ripple(u,a||25,b||blue,.29);break;
      case 'echo':ripple(u,a||26,b||pale);break;
      case 'fog':case 'clear':{
        c.save();c.globalAlpha*=name==='clear'?1-u:.87;
        mist(u,a||105,b||30,d||53,'#94c1e6',3);c.restore();break
      }
      case 'breeze':case 'steam':{
        c.save();if(name==='steam')c.rotate(-PI/2);
        for(let j=-1;j<=1;j++){
          const x=(u-.5)*(a||49),k=(a||49)*.28;
          stroke(x-k,j*5,x+k,j*5,2.3,1.2,'#e3faff9f',.65,t*3+j*.7)
        }c.restore();break
      }
      case 'fall':case 'drops':{
        for(let j=0;j<12;j++){
          const q=clamp(u*1.66-rand(j+12)*.66),x=(rand(j)-.5)*(a||44),y=q*q*(b||35);
          if(q===0||q===1)continue;
          c.save();c.globalAlpha*=sin(PI*q);
          if(name==='fall')twinkle(x-12*q,y,1+rand(j+6)*3,d||gold);
          else droplet(x,y,.6+rand(j+17)*1.25);
          c.restore()
        }break
      }
      case 'sweep':case 'shaft':{
        const x=a,y=b+(name==='sweep'?(v-.5)*(f||72):0);
        beam(0,0,x,y,e||14,d||gold,.6+.25*pulse);light(0,0,8,d||gold);break
      }
      case 'rainbow':{
        const colors=['#ff5337','#ff9827','#ffea51','#66eb84','#64eaff','#688aff','#c685ff'];
        colors.forEach((color,j)=>{
          const q=clamp(v*2.2-j*.17);
          if(q>0)beam(0,0,q*a,q*(b+(j-3)*(d||4)),3,color,.95)
        });twinkle(0,0,4+shimmer*3,pale);break
      }
      case 'wake':{
        const at=q=>fly(q,0,0,a,b,e||0);trail(v,at,d||blue);
        for(let j=0;j<15;j++){const s=v-j/24;if(s<0)break;
          const [x,y]=at(s);twinkle(x+5*sin(j*4),y+5*cos(3*j),2.6-.145*j,d||blue)
        }break
      }
      case 'swim':fish(v,a,b,d||1,e||0,f||cyan);break;
      case 'reply':case 'call':case 'chord':case 'tune':{
        const w=a||70,h=b||8,color=d||blue;
        const bands=name==='reply'?[[0,.13],[.22,.35],[.48,1]]:name==='call'?[[0,.48],[.59,.72],[.82,.95]]:[[0,1]];
        for(const [start,end] of bands){
          if(u<start)continue;
          const q=clamp((u-start)/(end-start)),x=w*start,y=w*end;
          c.save();c.globalAlpha*=.9-.6*smooth((u-end)*4);
          for(let j=0;j<3;j++)stroke(x,0,y,0,h*(1-j*.33),Math.max(1,(end-start)*5),j===0?color:color+'8c',1.2-j*.27,6*t+j,q);
          c.restore();if(q<1)twinkle(x+(y-x)*q,0,3,color)
        }
        if(name==='tune')for(let i=0;i<3;i++){let q=1.5*u-i*.23;if(q>0&&q<1)notes(w*q,-h-6*sin(q*PI),.65)}
        break
      }
      case 'lens':{
        for(let j=0;j<5;j++) {
          const r=(a||20)*(.28+j*.18),theta=turn*v-.3*j;
          c.beginPath();c.ellipse(0,0,r,r*(b||1),0,theta,theta+1.52);shape(null,j%2?gold:pale,.87)
        }break
      }
      case 'shade':{
        const q=sin(PI*u);c.save();c.globalAlpha*=q*.72;
        oval(0,0,a||11,b||16,'#142b49');c.restore();break
      }
      case 'chain':{
        for(let j=0;j<a;j++){
          const q=clamp(u*1.55-j*.61/a),x=b*j/(a-1);
          if(q>0)light(x,d*j/(a-1)-(e||0)*sin(PI*j/(a-1)),4.2+2*sin(PI*q),f||gold,smooth(q*5))
        }break
      }
      case 'threeLamps':{
        [red,amber,white].forEach((color,j)=>{const q=clamp(2.3*u-.61*j);if(q>0)light(j*a,b*j,11,color,smooth(q*4))});break
      }
      case 'stars':{
        for(let j=0;j<(a||3);j++){
          const q=smooth(2.8*u-j*.57);if(q)star((b||10)*j,2*sin(4*j),q*3.9,d||gold,white)
        }break
      }
      case 'panes':{
        const m=v*PI*2;
        for(let j=0;j<3;j++) {
          const ang=m+j*2*PI/3;
          c.beginPath();c.arc(0,0,a,ang,ang+.69);shape(null,pale,.94)
        }break
      }
      default:throw Error('Unknown whale cue: '+name)
    }
  }
  return {cue,lantern,labels}
}
window.whaleStill=function(canvas,n){
 const c=canvas.getContext('2d');if(!c)return;
 c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
 c.clearRect(0,0,200,200);c.save();c.lineCap='round';c.lineJoin='round';
 const graphic=paint(c);
 if(n===4)graphic.lantern();
 if(n===29)graphic.labels();
 c.restore()
};
const focus=[null,[99,91],[100,108],[132,88],[121,91],[115,70],[103,92],[140,91],[108,111],[116,96],[100,95],[119,84],[115,105],[123,112],[108,84],[110,96],[141,107],[118,113],[127,122],[125,105],[107,109],[96,126],[81,108],[120,119],[114,105],[107,103],[114,101],[124,101],[121,86],[107,94],[136,103],[128,123],[117,155],[126,89],[96,113],[107,87],[105,136],[107,103],[114,102],[117,89],[142,89],[88,96],[109,86],[104,145],[99,109],[114,95],[138,82],[152,91],[107,143],[118,91],[124,116],[113,102],[108,105],[111,97],[101,124],[94,104],[119,69],[101,71],[131,73],[101,92],[123,68],[102,97],[114,79],[117,84],[119,126],[110,103],[104,101],[109,137],[126,100],[112,124],[121,88],[132,81],[102,101],[97,138],[102,139],[102,157],[125,123],[100,126],[98,127],[106,82],[116,71]];
// One ordered timeline per illustration. Each cue starts with an optional
// interval as a fraction of the sentence, a gesture and its (x, y) anchor.
// Other fields are gesture-specific. Multiple marks can share a sentence.
const storyCues=[
  /* 00 */ [],
  /* 01 */ ["breeze 142 41 74",".3-.79 hang 99 63|.58 spark 97 97 a 10 42 62","lamp 146 161 a 19|.45 steam 54 158 25","lamp 22 38 a 18|spark 158 29 b 6 31 22",".41 sweep 15 13 178 26 a 11 37|.55 boat 184 52 -48 0 .54"],
  /* 02 */ ["lamp 100 112 a 19|.39 wave 99 115 -1.65 19 a","trace 89 115 24 -5 a 5|.5 lamp 100 115 o 16","lamp 22 35 a 16","chain 97 48 5 63 1 6 a","ink 98 177 45 -9 a 2|.47 stars 119 164 3 9 a"],
  /* 03 */ ["taps 107 97 a 20 .03 .25 .37 .59 .70 .93","echo 106 98 39 a","0-.4 breeze 151 23 44|.71 taps 106 105 a 19 .06 .91","taps 108 94 b 17 .13 .35 .39 .60 .65 .91","spark 123 32 b 10 72 36|.48 fog 133 69 62 20 34","clear 146 68 64 41 69|.46 eye 149 67 w"],
  /* 04 */ ["breeze 81 74 45","spark 148 46 b 19 79 37|.64 trace 113 75 51 15 w -5","wave 103 92 -2.26 17 b|.32 wave 104 93 -2.11 12 b","aside 87 68 2.6 .85 b|.44 lamp 94 173 a 15","aside 88 69 2.75 .95 b|.4 water 132 143 b 66 13","almost 0 0"],
  /* 05 */ ["aside 2 103 -.42 1.28 a|.25 water 119 160 a 79 30","aside 3 102 -.42 1.44 a","eye 169 23 b","wave 86 67 -2.83 26 b|.21 fall 54 89 49 55 a","spark 123 63 b 14 83 29","swim 16 36 115 -8 0.8 0 b|.37 fog 111 57 154 46 64","clear 148 61 106 41 73"],
  /* 06 */ ["lamp 97 145 a 20","shaft 97 145 48 -84 a 26|.27 spark 148 62 a 11 52 20","lamp 97 145 a 17","wave 165 46 3.12 18 b|eye 172 43 b","wake 111 52 -96 -31 b 10","water 162 126 a 49 21"],
  /* 07 */ ["0-.67 water 171 118 a 26 44|flashes 171 77 a 21 .66 .746 .775 .863 .895 .992","wave 105 78 -.33 19 b|wake 86 79 34 -11 b 5","aside 69 105 -.24 1.1 a","aside 69 105 -.6 .88 a","water 169 121 o 40 49|.61 wave 97 46 0 13 b","flashes 171 77 b 22 .12 .24 .275 .4 .756 .947","flashes 171 77 a 19 .16 .32 .34 .5 .52 .68","ink 57 173 20 -2 a 3"],
  /* 08 */ ["course 53 139 80 -21 a 13","lamp 16 118 a 15|.4 water 127 145 b 81 22","arc 126 116 15 8 a","aside 123 70 2.31 .93 a","ink 45 145 57 -10 b 3"],
  /* 09 */ ["fog 131 100 120 65 70|.33 wake 90 109 87 -40 b 14","lamp 113 42 b 16|.25 fog 111 51 74 24 31","breeze 118 87 64","fog 121 82 104 27 31","breeze 133 104 64|.36 water 131 137 b 57 15","lamp 56 169 o 17"],
  /* 10 */ [".34 taps 111 90 a 25 .08 .76|.53 echo 111 90 25 b","eye 176 51 b","lamp 105 105 a 10","wake 104 109 38 -27 a 10","aside 85 108 -.3 .75 a","wave 64 61 -1.89 13 a","arc 150 91 74 93 a|spark 131 67 b 17 75 58"],
  /* 11 */ ["fog 117 102 93 30 32|.49 lamp 108 70 b 12",".17-.61 pencil 137 94|.58 signal 139 83 three o 8",".22-.68 lamp 108 70 b 12|.54 rings 108 70 21 b"],
  /* 12 */ ["fog 144 86 62 24 16","aside 64 115 -.38 1 a","grin 102 94 -.1 a","0-.51 steam 135 86 23|.32-.75 drops 118 60 53 36|.59 fog 132 89 57 14 23","fog 113 96 68 12 -25","fog 140 70 55 19 23|signal 134 84 home b 11","eye 53 89 a"],
  /* 13 */ [".38 wave 117 79 -1.61 11 a","trace 124 110 14 10 a 5","lamp 134 121 a 8","swim 69 35 100 7 1.25 -.08 b","spark 156 41 b 8 30 19",".48 aside 135 86 3.09 .7 a|.53 spark 160 27 b 6 48 17"],
  /* 14 */ [".04-.5 tuft 90 68|.45 aside 99 87 -.42 .8 a","tune 65 44 51 6 a|.4 spark 152 30 b 12 76 29","chord 133 68 -49 3 b","clap 100 143 one a","eye 98 96 a","aside 103 109 -.27 1 a|.37 trace 84 143 25 -7 a 2","spark 119 55 a 8 41 25"],
  /* 15 */ ["trace 55 101 116 20 a 6","water 149 88 b 55 16",".26 threeLamps 109 78 35 2|.5 ink 67 153 73 8 a 2","wake 122 42 39 -16 b 6|.35 shade 139 37 32 12"],
  /* 16 */ ["water 139 135 a 68 34","lamp 118 120 o 14|lamp 152 120 o 14|.3 rings 137 139 27 a","rings 125 140 20 b","eye 180 88 b","grin 67 101 -.37 a|.43 rings 121 144 19 a",".21 lamp 78 157 a 14|.48 trace 87 126 22 -16 w 3"],
  /* 17 */ ["lamp 185 94 a 19|.32 lamp 114 103 a 12","sweep 114 103 -60 22 a 11 43|.38 shade 114 103 13 23","shaft 185 94 -71 9 o 7|.4 shaft 114 103 -49 12 b 9","water 109 109 o 28 42","ink 111 159 27 2 a 1"],
  /* 18 */ ["signal 146 76 three o 15","0-.53 arc 141 72 12 10 a|.32 trace 142 76 0 62 a 0|.69 rings 145 135 23 a","lamp 146 75 o 18|.33 water 145 127 a 28 42","wave 42 45 1.74 18 b|wake 42 44 -4 23 b 1","eye 71 30 b","clear 135 113 61 23 18","water 114 152 b 61 31"],
  /* 19 */ ["trace 115 87 37 -14 a 5","lamp 155 78 b 18|.41 water 110 134 o 33 16","0-.64 shaft 176 70 -21 6 w 3|.5 rainbow 160 73 -46 24 3.5","eye 155 76 b"],
  /* 20 */ ["0-.55 lamp 173 111 a 12|.59 taps 18 29 a 15 .10 .34 .39 .62 .68 .92","echo 26 31 22 a","trace 74 114 20 -12 w 1|.44 lamp 173 111 a 22","course 107 157 60 -6 a 6"],
  /* 21 */ ["trace 78 138 16 -27 w 2","eye 117 88 a","shaft 7 117 87 16 w 8","eye 174 43 b",".19 rainbow 91 141 96 24 6"],
  /* 22 */ ["shaft 110 12 -42 92 w 4","0-.56 trace 137 12 -69 99 w 0|.23-.89 shaft 138 11 -71 101 w 3|.5 rainbow 66 112 99 46 6.8","echo 66 113 12 b","rainbow 68 109 89 46 7","ink 150 139 -57 11 a 5|.37 spark 123 145 b 8 41 12"],
  /* 23 */ ["wake 178 50 -59 74 b 9","shaft 125 100 -7 39 b 12|water 120 142 b 65 15","lamp 119 135 b 14|.46 lamp 15 124 a 17","0-.55 eye 86 88 a|.33 wave 128 118 -.66 13 b","spark 160 55 b 7 41 22"],
  /* 24 */ ["trace 82 168 54 -55 a 17|.4 spark 141 110 a 10 79 45","fog 134 135 67 34 38|.45 lamp 136 92 a 8","eye 158 17 w","fog 142 28 96 24 -52"],
  /* 25 */ ["wake 117 85 -8 33 a 4","arc 106 109 22 12 a","eye 104 104 a|.4 spark 108 100 b 7 33 10","aside 96 69 1.26 .85 a|.32 trace 91 119 39 -8 a 21|.6 lamp 110 109 a 8","lamp 17 170 a 15"],
  /* 26 */ ["0-.54 course 117 156 44 -63 a 4|.47 course 161 93 -8 -38 a 7|.75 lamp 163 38 a 11",".21-.54 lamp 177 134 r 7|.3-.6 lamp 192 128 r 6|.63 lamp 108 147 o 13","eye 69 30 b","chain 119 136 5 32 -66 5 a","spark 109 24 w 16 115 31","aside 91 89 -.69 .85 a"],
  /* 27 */ ["arc 37 31 23 20 a|.54 lamp 140 109 a 13",".05-.43 aside 86 88 -.06 .78 a|.32-.64 trace 110 114 21 13 a 2|.55 aside 160 88 2.48 .71 a",".1 sweep 97 103 -63 -24 a 10 27|.61 trace 112 77 56 -34 a 3"],
  /* 28 */ [".2 panes 155 69 16|.38 trace 131 76 60 -43 a 0","lens 122 74 14 1|.34 lamp 122 74 a 12","shaft 183 27 -61 47 a 9|.38 eye 102 85 a","aside 98 95 -.51 .94 a","wake 51 39 12 -15 b 3|.25 fog 87 34 98 26 26"],
  /* 29 */ ["trace 77 52 52 0 w 4","spark 92 47 b 12 66 28|.43 fog 116 119 47 18 12",".24-.61 trace 96 88 29 -3 a 0|.59-.96 trace 130 147 29 -4 a 0","fog 120 111 55 25 32|.28 spark 90 54 b 6 51 25","eye 57 92 a","eye 187 27 b","lamp 168 155 o 14"],
  /* 30 */ [".4 lamp 149 113 o 17",".22 call 135 102 -79 7 a","shade 153 113 9 5","wave 102 45 -1.94 9 b","tune 132 84 -57 5 b","0-.55 pennote 83 158|.53-.84 arc 84 159 5 3 a"],
  /* 31 */ ["chord 162 124 -54 4 a|.4 eye 177 43 b","echo 160 125 31 b|.39 chord 158 126 -98 7 a","chord 162 124 -64 4 w"],
  /* 32 */ [".45 trace 151 151 -78 2 b 2",".19-.46 lamp 21 135 a 12|.4 chord 53 155 120 9 b","taps 92 149 a 16 .092 .168 .19 .262 .278 .36|taps 92 149 b 16 .42 .5 .51 .592 .824 .96|.08-.38 chord 59 155 44 5 a|.44-.61 chord 111 153 32 6 b|.83 chord 148 156 18 5 b","lamp 21 135 a 16|.44 chord 35 108 92 9 b","wave 128 47 2.96 11 b|eye 173 46 b"],
  /* 33 */ ["chord 129 75 -88 11 b",".39-.69 chord 129 76 -39 8 b|.7-.98 chord 129 76 -39 8 b","water 101 139 b 76 19|chord 55 131 73 4 b","tune 120 74 -86 12 b","aside 124 76 3.1 1.12 b","ink 44 149 43 -1 b 1|.46 trace 48 164 8 0 b|.67 trace 71 164 8 0 b"],
  /* 34 */ ["clap 78 119 one a|.37 echo 80 106 88 b","trace 83 112 82 -36 b 9|.4 trace 166 74 -81 22 a 7","echo 154 89 48 b|.34 echo 107 88 49 b","lamp 55 34 o 12"],
  /* 35 */ ["shade 158 96 43 17","fog 144 68 102 34 -54","trace 164 139 8 -55 w 9",".04-.41 lamp 81 163 a 13|.45-.97 arc 44 128 14 8 a","breeze 118 98 40|.47 clear 146 72 62 18 25"],
  /* 36 */ ["0-.36 course 172 124 -55 16 a 8|.32-.59 lamp 135 150 a 9|.41-.72 lamp 121 163 a 9|.45-.77 lamp 147 165 a 9|.56-.84 lamp 72 134 a 10|.74 course 118 139 -54 8 b 7","arc 118 139 14 8 a","aside 105 65 1.95 .86 a","chord 152 154 -55 5 b|.46 course 119 142 -63 12 b 5"],
  /* 37 */ ["water 159 108 a 66 15","0-.42 breeze 75 28 43|.55 water 137 112 a 59 18","0-.54 breeze 81 21 62|.49 echo 182 91 16 a",".03-.54 chord 122 75 55 3 b|.38 chord 183 124 -75 5 b|.39 water 151 122 b 75 12"],
  /* 38 */ ["echo 142 107 44 b|.38 chord 85 118 99 6 b|.56 water 125 135 b 92 26","wave 145 83 2.71 15 b|spark 153 75 b 9 55 32","0-.31 pennote 69 126|.28-.79 call 137 82 -50 5 b|.69 pennote 70 130"],
  /* 39 */ ["call 85 54 -66 8 b",".37 reply 182 109 -84 5 a","ink 93 167 39 2 a 3","chord 99 65 48 5 b",".45 eye 144 41 b|.56 spark 134 34 b 10 62 14"],
  /* 40 */ ["wake 75 83 102 -43 a 8","sweep 179 43 -132 7 a 11 56|.27 signal 179 43 three o 11",".36 signal 179 43 home a 17","trace 60 86 107 -40 a 1","lamp 180 43 a 19|.22 water 163 114 a 45 31"],
  /* 41 */ ["breeze 142 99 88|lamp 95 103 o 13","wake 103 40 62 -25 b 9|spark 143 26 b 9 73 31","chain 15 188 5 74 -52 7 a","course 39 159 51 -68 a 5"],
  /* 42 */ ["lamp 104 97 a 38|.33 lens 102 87 59 1","panes 105 101 52","lamp 102 94 a 38|.3 sweep 102 95 118 -40 a 30 101"],
  /* 43 */ ["lens 96 159 47 .54|.36 arc 97 158 33 16 a","lens 95 159 38 .51","aside 3 78 -.5 1.25 a|.12 lens 98 158 23 .52","lamp 53 61 a 20|.37 lens 95 155 42 .5"],
  /* 44 */ ["beacon 118 29","aside 145 114 -2.59 .93 a",".39-.91 sweep 118 28 80 -5 a 10 28",".19-.65 lamp 100 131 o 17|.63 arc 100 130 16 13 a"],
  /* 45 */ ["lamp 117 117 a 18","shutter 110 109","flashes 111 109 a 23 .012 .16 .185 .32 .695 .92","orbit 111 40 42 23 b|spark 121 29 b 11 62 35","signal 115 112 home o 19","aside 67 26 2.38 .98 b"],
  /* 46 */ ["signal 143 89 home o 22|.37 fog 145 88 56 28 24","lamp 140 87 a 12","drops 119 59 41 25|.25 shaft 142 87 -32 -65 a 17|.25 shaft 142 87 49 -52 o 15|.3 shaft 142 87 44 34 a 11","signal 144 89 home o 11"],
  /* 47 */ ["signal 171 94 one a 8","wake 67 68 51 18 b 6","eye 83 62 b","flashes 174 92 a 10 .51 .74","fog 140 105 73 26 37"],
  /* 48 */ ["0-.38 ink 98 100 24 11 a 6|.38-.57 chain 100 118 3 26 0 0 a|.59-.834 chain 94 139 2 13 0 0 a|.846 lamp 139 140 a 9","trace 94 133 35 0 a|.47 trace 94 161 50 0 b","stars 97 161 3 22 a","signal 43 112 home a 19"],
  /* 49 */ ["lamp 81 73 a 17","flashes 81 73 a 19 .02 .217 .265 .46 .756 .958","0-.57 fog 142 77 90 28 29|flashes 184 82 b 15 .585 .67 .697 .782 .897 .981","eye 104 122 b","rings 146 121 31 b","aside 118 112 -.24 .88 b"],
  /* 50 */ ["fog 112 63 152 51 42","ink 66 179 49 -5 a 3","course 109 127 47 -66 b 2","call 133 97 -65 5 b|.5 tune 141 83 -58 7 b"],
  /* 51 */ ["chain 8 38 7 64 -16 6 a|.5 steam 53 60 19","0-.57 aside 159 99 2.59 .87 a|.48 trace 138 148 -42 7 a 5","aside 51 92 -.53 .9 a|.46 arc 94 158 9 7 a","chain 97 26 9 96 11 -9 a|.41 course 81 159 68 19 a 6"],
  /* 52 */ ["chain 29 72 11 94 -18 9 a|.4 water 142 76 a 67 23","trace 49 137 53 -40 a 5|.54 chain 104 100 8 -72 -27 11 a","chain 38 71 10 82 -17 9 a|.36 chain 34 84 8 63 17 -5 a|.55 chain 103 104 7 -56 39 8 a"],
  /* 53 */ ["fog 133 60 155 53 -75","wave 118 103 2.96 15 b|.25 chord 105 103 54 2.8 b","lamp 85 92 a 10","clear 119 63 65 39 52","water 128 122 b 37 17",".35 eye 163 77 a|.62 spark 141 46 b 8 83 25"],
  /* 54 */ ["0-.44 chain 41 122 3 29 0 0 a|.44 chain 100 120 2 14 0 0 a|.75 lamp 137 122 a 6","arc 56 121 25 11 a|.48 arc 113 121 30 13 b","signal 95 171 home a 21"],
  /* 55 */ [".12-.64 lamp 84 128 o 22|.49 chain 140 66 8 51 -32 8 a","aside 108 77 2.89 .76 a|.44 water 166 136 a 51 12","chain 140 68 7 54 -36 10 a|.34 trace 140 68 54 -36 a 11"],
  /* 56 */ ["clear 136 56 109 45 40","fog 126 77 82 30 -47|.51 wave 125 72 -.65 30 b|.55 wake 125 67 40 -31 b 7","eye 100 97 b",".28 call 96 111 76 8 b","signal 75 145 home a 20"],
  /* 57 */ [".15 call 187 70 -106 8 b","spark 117 40 w 23 112 41|.24 wake 44 60 131 -43 b 8","lamp 133 39 b 14","echo 122 55 29 b","aside 172 26 -.31 1.1 b|echo 167 27 19 b","0-.22 grin 60 128 .1 a|.31-.59 pennote 71 176|.59 stars 96 182 3 12 a"],
  /* 58 */ ["wake 70 105 111 -52 b 8|.41 fog 115 76 77 15 21","water 149 132 a 58 18","swim 68 38 69 -8 .94 -.1 b","course 75 91 92 -58 b 14|.4 spark 151 37 b 9 43 20"],
  /* 59 */ [".29 lamp 99 140 a 16","flashes 99 140 a 20 .02 .217 .265 .46 .756 .958",".05-.31 wave 96 150 2.8 9 a|.37 call 129 91 54 4 b","0-.53 signal 108 46 home b 16|.37 clear 141 55 111 38 56","spark 143 37 b 18 105 32|.22 wake 91 46 100 -24 w 6"],
  /* 60 */ ["0-.44 orbit 125 41 25 15 b|.38 wake 108 66 51 -13 b 11","chord 92 75 -46 5 b","aside 102 85 2.85 1 b","wave 65 128 -1.18 15 a","eye 53 106 a","lamp 16 103 a 18","swim 52 132 129 -98 1.1 -.5 b|.18 wake 48 140 134 -92 b 34"],
  /* 61 */ ["wake 158 54 -61 41 b 4|wake 49 133 49 -39 a 7","0-.42 lamp 102 90 a 20|.08-.49 echo 102 90 26 b|.32 orbit 97 99 40 26 b","eye 63 111 a","spark 125 71 a 16 100 63"],
  /* 62 */ ["call 150 59 -83 9 b|.29 call 109 92 -64 6 a","chord 155 49 -123 11 b|chord 152 56 -114 8 a","wake 51 118 69 -47 a 3","eye 49 117 a"],
  /* 63 */ ["clear 123 94 100 56 54|.29 spark 114 57 w 21 122 76","shaft 141 31 -43 92 b 16|.19 spark 107 53 b 13 64 38","fog 120 97 91 28 31","ink 87 118 12 -2 a 4"],
  /* 64 */ [".38 eye 175 46 b","stone 155 48 -26 113 12|.72 rings 129 161 19 b","lamp 129 161 b 15|.38 stars 129 161 1 1 b","trace 118 163 20 -3 a 6|.4 eye 129 161 b"],
  /* 65 */ ["spark 159 45 b 11 66 52",".15-.58 steam 102 93 27|.53 rainbow 150 160 43 14 3","steam 102 99 31","eye 142 74 b",".43 signal 135 82 home b 14"],
  /* 66 */ ["fall 146 35 69 54 a|.18 spark 138 43 b 14 66 42","lamp 103 108 b 17","wake 103 106 46 -36 a 8","aside 71 106 -.18 1 a|.42 eye 143 81 b","spark 141 49 b 9 72 27"],
  /* 67 */ ["0-.36 water 73 113 a 26 12|.22-.55 rainbow 146 62 38 7 2|.48-.75 fog 123 102 42 10 12|.67 signal 148 159 home b 10","ink 88 161 47 -3 a|.32 wake 52 107 63 -5 b 10","fog 85 109 37 15 13","eye 157 155 w"],
  /* 68 */ ["eye 182 40 b","aside 69 65 .3 .92 b","lamp 43 89 a 9","trace 114 137 37 -3 a 3|.4 arc 141 161 13 21 b","stars 154 168 1 1 a|.51 lamp 154 168 a 10"],
  /* 69 */ ["echo 27 45 33 a","shaft 83 125 16 22 a 9|.28 lamp 99 149 b 14","steam 114 100 28|.37 steam 159 101 25","spark 118 58 b 12 85 34"],
  /* 70 */ ["wake 108 24 60 23 b 6","call 146 68 -108 10 b",".23 taps 91 118 a 16 .03 .44 .57 .75 .79 .96","0-.55 taps 122 115 a 14 .06 .445 .54 .715 .78 .961|.42 taps 55 124 a 14 .05 .436 .52 .69 .76 .95","tune 56 92 95 6 a|.35 spark 153 56 b 13 76 53"],
  /* 71 */ ["shaft 147 142 -151 0 p 20|water 134 163 o 51 28","wake 67 83 101 -58 a 10|.18 trace 29 75 132 -49 a 7","wake 87 97 12 -17 a 7","spark 131 41 a 16 96 36|.45 lamp 146 139 o 18"],
  /* 72 */ ["clear 91 38 72 23 33","0-.62 steam 27 143 26|.14-.66 steam 171 148 23|.52-.85 trace 54 156 36 -4 a 4|.74 stars 107 157 3 9 b",".32 lamp 134 80 b 12","eye 49 77 a","aside 56 87 -.51 .65 a"],
  /* 73 */ ["ink 57 132 56 -19 a 4","0-.45 chain 70 140 4 39 -6 5 o|.3-.7 lamp 132 112 b 12|.56 course 55 164 86 -22 b 8","course 68 142 82 -15 a 13|.49 ink 115 161 45 1 a"],
  /* 74 */ ["arc 73 130 18 13 a|.37 rainbow 141 147 47 10 2","ink 34 169 53 3 b|.47 ink 118 173 59 -1 b","sweep 64 131 68 -52 a 8 50|.3 lens 64 127 18 .7"],
  /* 75 */ ["0-.48 wave 105 170 -1.79 12 a|taps 105 170 a 17 .504 .577 .595 .67 .864 .984","echo 111 171 32 a","chord 55 159 97 7 a","wake 57 136 86 -8 b 15"],
  /* 76 */ ["lamp 111 158 b 15|.22 lamp 174 117 a 23","spark 82 58 a 7 44 25","aside 197 67 -3.14 1.16 a|.19 lamp 104 161 b 11","signal 172 116 home a 15","eye 111 158 b"],
  /* 77 */ ["flashes 103 162 b 22 .545 .698 .741 .941","echo 103 162 23 b","flashes 103 162 b 23 .64 .901","shaft 104 12 0 147 a 14|.43 spark 105 157 b 10 38 23","eye 102 160 b"],
  /* 78 */ ["trace 45 147 112 -16 b 2","wake 80 172 61 -23 w 7","arc 122 99 20 13 a|.53 spark 154 162 b 10 42 16"],
  /* 79 */ [".47 lamp 34 33 a 12","taps 145 42 a 16 .679 .766 .791 .875 .896 .99",".06 breeze 168 41 51|.41 twig 204 15","grin 129 75 -.19 a"],
  /* 80 */ ["0-.38 pennote 138 167|.38 spark 145 31 b 9 83 33|.66 lamp 168 72 a 12|.78 water 135 110 a 57 17","flashes 148 14 b 14 .608 .739 .77 .938","flashes 148 14 b 16 .586 .911","grin 86 80 -.12 a|.5 spark 148 14 b 6 32 17"]
];
// The drawing and the page share square coordinates (0..200). Group related
// gestures by the recorded sentence. Quizzes and titles have no props.
const decode=code=>code.split('|').map(str=>{
 const parts=str.trim().split(/\s+/);
 const [wait,end=1]=/^[.0-9]/.test(parts[0])?parts.shift().split('-').map(Number):[0];
 const [name,x,y,...p]=parts;
 return {wait,end,name,x:+x,y:+y,args:p.map(v=>Object.hasOwn(tint,v)?tint[v]:isNaN(+v)?v:+v)}
});
// Cover and chapter clips have independent timelines. Leave title and page numbers clear.
const openingCues=[
  /* 00 */ ["taps 84 91 a 16 .035 .25 .37 .59 .70 .92","spark 139 69 b 13 66 20|.66 lamp 104 159 a 17","water 149 155 a 47 23|.35 course 112 153 48 -19 a 4"],
  /* 01 */ ["0-.47 lamp 35 7 a 13|.45 taps 74 98 a 17 .02 .28 .33 .59 .64 .92","eye 134 67 b|.32 spark 143 45 b 11 74 38"],
  /* 02 */ ["0-.46 chain 111 99 3 56 0 1 a|.25 water 139 128 a 80 21|.5 wake 149 47 33 -21 b 9"],
  /* 03 */ ["0-.6 shaft 0 99 67 15 w 4|.1-.78 rainbow 67 114 138 8 6.2|.57 clear 145 46 78 33 49|.7 spark 141 28 w 8 52 20"],
  /* 04 */ ["0-.42 lamp 151 112 o 13|.35 chord 142 155 -75 8 b|.54 echo 152 110 36 a"],
  /* 05 */ ["0-.54 lens 135 53 51 1|.12-.53 sweep 135 53 -128 -26 a 14 33|.44 eye 164 104 b|.57 signal 135 53 home a 21"],
  /* 06 */ ["0-.61 fog 98 62 151 34 52|.3 lamp 177 153 a 13|.57 signal 142 35 home b 15"],
  /* 07 */ ["0-.56 call 164 64 -111 7 b|.4 wake 86 128 75 -43 b 17|.5 spark 95 44 b 28 148 62"],
  /* 08 */ ["0-.56 steam 184 64 28|.25 ink 93 146 40 -12 a 5|.64 lamp 153 180 b 14"]
];
window.cloudScore=function(canvas,n,word,lines,opening=-1){
 const c=canvas.getContext('2d');if(!c)return null;
 const {cue}=paint(c),book=window.CLOUD_BOOK;
 if(!n && opening<0){
   const idx=book.chapters.indexOf(lines[0]?.text);
   opening=idx>=0?idx+1:0;
 }
 const anchors=n?storyCues[n]:openingCues[opening];
 const paragraphs=n?book.pages[n-1].p:[book.openings[opening]];
 const spoken=paragraphs.flatMap(s=>s.match(/[^。！？]+(?:[。！？]+[」』]*)?|[。！？]+[」』]*/gu)||[]);
 // Only attach an action to the sentence for which it was created. A title,
 // answer or inserted text never inherits the next line's movement.
 const timeline=lines.map(({text,choice,question},i)=>{
   if(!i||choice||question)return [];
   if(!anchors||anchors.length!==spoken.length||text!==spoken[i-1])return [];
   return decode(anchors[i-1])
 });
 let dirty=false;
 function draw(t,i,elapsed,seconds){
   const actions=timeline[i]||[];
   draw.lifted=n===4&&actions.some(a=>a.name==='almost')&&elapsed>=0&&elapsed<seconds;
   if(dirty){c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.restore();dirty=false}
   if(!actions.length||!Number.isFinite(seconds)||seconds<=0)return false;
   const u=clamp(elapsed/seconds);
   if(n){
     const actor=actions.find(k=>k.name==='aside'||k.name==='grin');
     const w=actor ? .5*sin(PI*u)**2 : 0;
     draw.focus=w ? focus[n].map((p,k)=>p*(1-w)+(k?actor.y:actor.x)*w) : focus[n]
   }
   c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
   c.lineCap='round';c.lineJoin='round';
   for(const a of actions){
     if(u<a.wait||u>=a.end)continue;
     const pos=(u-a.wait)/(a.end-a.wait),span=seconds*(a.end-a.wait);
     c.save();c.translate(a.x,a.y);
     c.globalAlpha=fade(pos,Math.min(.18,.2/span));
     cue(a.name,span*pos,pos,a.args);c.restore();dirty=true
   }
   return dirty
 }
 // The focal point comes from the illustration, not from a decorative cycle.
 draw.focus=focus[n];

 return draw
};
// The same reader is used on phones and tablets. Keep portrait lines below
// the sticky artwork when replaying a sentence late in the page.
const prose=document.getElementById('paragraphs');
if(prose)new MutationObserver(()=>{
  if(!matchMedia('(orientation:portrait),(max-width:720px)').matches)return;
  const art=document.querySelector('#reader .r-scene'),line=prose.querySelector('.z-current');
  if(!line||!art||!art.offsetHeight||getComputedStyle(art).position!=='sticky')return;
  const top=line.getBoundingClientRect().top,edge=art.getBoundingClientRect().bottom;
  if(top<edge+10)window.scrollBy(0,top-edge-16);
}).observe(prose,{attributes:true,attributeFilter:['class'],subtree:true});
})();
