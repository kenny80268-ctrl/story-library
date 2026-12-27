// Dinosaur Island • the transparent stage is 200 × 200 in illustration coordinates.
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
  // The tide, flight and weather are all tied to audio time, even after a seek.
  function ambient(light,t,n){
    const [air,k]=light.split(':'), level=+k||0;
    const rain=air==='rain',sea=air==='sea',night=air==='night';
    if(rain){
      c.save();c.beginPath();
      // Keep the rain behind the glass, away from the characters in the room.
      if(n===1)c.rect(127,0,72,72);
      else if(n===9)c.rect(41,0,159,175);
      else c.rect(0,0,200,200);
      c.clip()
    }
    for(let i=0;i<(rain?(n===1?28:56):18);i++){
      const r=rand(n*109+i),z=rand(i*4+10),phase=i*6.73+t*(1+r);
      const x=rand(22*i+3*n)*200,y=level+(200-level)*z;
      c.save();c.globalAlpha=(.17+.65*sin(phase)**2)*(.3+.7*r);
      if(rain){
        const yy=(y+t*(86+73*r))%(n===1?88:220)-10;
        const xx=n===1?130+(x+80-yy*.05)%75:(x-yy*.22+220)%220-10;
        line([xx,yy,xx-1.3,yy+6],white,.32+.5*r)
      }else if(air==='ember'||air==='deep'){
        const yy=200-(y+t*(8+13*r))%210,xx=x+3*sin(phase);
        if(air==='ember')halo(xx,yy,1.7+r*2,'#ff8838',.78);
        else {oval(xx,yy,r*1.8+.5,r*1.8+.5,'#7fe8ff30','#a4eaff',.43);dot(xx-.32,yy-.32,.37,white)}
      }else if(sea){
        const len=(.25+.75*sin(phase)**2)*(1+4*r);
        oval(x+2*sin(phase),y+1.6*cos(phase),len,.44,white,null,0,.06);
        if(i%5===0)twinkle(x,y,3*abs(sin(phase)),pale)
      }else{
        const xx=x+5*sin(.73*phase),yy=y+6*cos(.38*phase);
        if(night||air==='sky'){
          if(i%4===0)twinkle(xx,yy,1+2.3*r,night?blue:gold);
          else dot(xx,yy,.43+.69*r,white)
        }else if(air==='wood'&&i%4===0){
          leaf(xx,(y+6*t)%218-7,4+4*r,phase*.6)
        }else dot(xx,yy,.32+r,pale)
      }
      c.restore()
    }
    if(rain)c.restore()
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
      case 'scan':
        beam(0,0,a,b-24+48*v,h||12,gold,.78);
        twinkle(a,b-24+48*v,6);break;
      case 'travel':
        trail(u,f=>fly(f,0,0,a,b,h),d||gold);break;
      case 'line':
        line([0,0,a*v,b*v],h||gold,1.4);twinkle(a*v,b*v,5,h||gold);break;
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
      case 'flag':{
        const path=[];
        for(let i=0;i<=20;i++){
          const f=i/20;
          path.push(a*f,b*f+f*4*sin(8*f-t*6)+sin(f*PI)*2)
        }
        line(path,ink,3.8);line(path,h||red,2.8);
        c.translate(0,-.75);line(path,'#ffffe57a',.75);break
      }
      case 'shell':{
        const path=[];let x,y;
        for(let j=0;j<=72;j++){
          const f=.04+v*j/72,theta=turn*2.48*f+t*.42;
          x=f*a*cos(theta);y=f*a*sin(theta);path.push(x,y)
        }
        line(path,col+'66',3.5);line(path,white,.82);
        halo(0,0,a,col,.55);twinkle(x,y,5,col);break
      }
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
      case 'gust':
        for(let i=0;i<3;i++){
          const pts=[],f=(u+.24*i)%1;
          c.save();c.globalAlpha*=fade(f);
          for(let j=0;j<=12;j++){
            const z=f*.69+j*.024;
            pts.push(a*z,b*z+6*sin(z*7+i*.5)+6*i)
          }
          line(pts,pale,1.15-.21*i);c.restore()
        }
        break;
      case 'steps':
        for(let i=0;i<a;i++){
          const f=clamp(1.42*u*a-i);if(!f)continue;
          c.save();c.globalAlpha*=f;c.translate(b*i+3*(i%2),h*i);c.rotate(.23*sin(i));
          halo(0,0,8,blue,.78);
          for(let k=-1;k<=1;k++)line([0,0,k*3,-6+abs(k)*2],blue,1.5);
          c.restore()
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
      case 'feather':
        c.translate(a*u+9*sin(6*u),b*u);c.rotate(.8*sin(u*9)+.5);
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-7,-7,-1,-16,4,-18);
        c.bezierCurveTo(5,-12,5,-4,0,0);shape(white,'#7694ae',.55);
        line([-.9,3,1,-8,3,-15],'#79a2c2',.44);
        for(let i=1;i<4;i++)line([1,-i*2,4,-3-i*2],'#adc8e2',.36);
        break;
      case 'key':
        c.rotate(-.68+.23*sin(t*3));c.scale(a,a);
        oval(0,0,5,5,null,ink,4);oval(0,0,5,5,null,'#e79f49',2.5);
        for(const [color,w] of [[ink,4],['#edb96f',2.45]]){
          line([0,5,0,21,5,21],color,w);line([0,16,3,16],color,w)
        }
        twinkle(3,-4,4);break;
      case 'spin':
        c.rotate(t*b);oval(0,0,a,a,null,pale,1);
        for(let i=0;i<6;i++){
          c.rotate(PI/3);line([0,0,0,a],pale,.65);dot(0,a,1.55,gold)
        }
        dot(0,0,2.4,white);break;
      case 'bubble':{
        const r=a*(.27+.73*sin(PI*u)**2);
        oval(0,-r,r,r,'#8edbff70',white,.55);
        dot(-.33*r,-r*1.4,.18*r,white);break
      }
      case 'tuft':{
        const [x,y]=fly(u,0,0,a,b,11);
        c.translate(x+6*sin(7*u),y);c.rotate(.52*sin(t*3));
        line([0,0,0,12],pale,.64);
        oval(0,12,1,2,gold,ink,.3);
        for(let j=-5;j<=5;j++)line([0,0,j*1.5,-8+j*j*.24],white,.48);
        halo(0,0,9,gold,.42);break
      }
      // A knitted cuff, a gold stripe and a darker heel. Pairs travel on
      // slightly different parabolas so the heavy sock lands a beat late.
      case 'sock':{
        const [x,y]=fly(v,0,0,a,b,h||17);
        c.translate(x,y);c.rotate(-.36+.48*sin(u*8));c.scale(d||1,d||1);
        line([-6,-13,6,-13,6,5,13,7,13,13,10,15,-3,12,-6,9,-6,-13],ink,.85,'#f9edcf');
        for(let j=0;j<2;j++)line([-5.5,-9+j*3,5.5,-9+j*3],'#2a5371',1.9);
        line([8,6,12,7,12,13,10,14,6,13],null,0,'#4588a5');
        oval(-2.1,8.1,3.3,3.4,'#4588a5');twinkle(5,-13,3);break
      }
      case 'suds':
        for(let i=0;i<a;i++){
          const f=(rand(i)+u*.88)%1,x=(rand(i+20)-.5)*(b||35)+5*sin(t+5*i),y=-f*(h||34),r=1.6+rand(i+32)*4;
          c.save();c.globalAlpha*=fade(f);
          oval(x,y,r,r,'#a4f8ff4a','#c0f3ff',.65);dot(x-r*.3,y-r*.4,r*.21,white);c.restore()
        }break;
      case 'mail':case 'ticket':{
        const [x,y]=fly(v,0,0,a,b,h);
        c.translate(x,y);c.rotate(-.24+.35*sin(7*u));c.scale(d||1,d||1);
        oval(0,8,12,1.7,'#39150f55');
        c.fillStyle=name==='ticket'?'#ffcd78':'#fff8d6';c.strokeStyle='#833a16';c.lineWidth=.76;
        c.fillRect(-12,-7,24,14);c.strokeRect(-12,-7,24,14);
        if(name==='mail'){
          line([-12,7,0,-2,12,7],'#d89862',.65);
          line([-12,-7,0,2,12,-7],'#a36239',.92,'#ffeeaf');
          dot(0,2,2.85,'#bf3124');star(0,2,2,gold,null)
        }else{
          for(let i=0;i<4;i++)line([5,-5+i*3,5,-4+i*3],ink,.7);
          for(let i=-1;i<=1;i++)line([-3+i*5-2,2,-3+i*5,-2,-3+i*5+2,2],ink,.45,ink);
          line([8,-3,8,3],'#bc4031',1.9)
        }
        twinkle(-10,-6,3.6);break
      }
      case 'egg':{
        c.translate(a*v,-Math.abs(sin(PI*2*u))*(h||6));c.rotate(v*turn*(a<0?-1:1));c.scale(d||1,d||1);
        c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(8,-14,16,11,0,12);
        c.bezierCurveTo(-16,11,-8,-14,0,-14);shape('#fff3cf',ink,.78);
        for(const [x,y] of [[-4,-4],[4,4],[2,-9],[-4,6]])star(x,y,2.7,b||green,'#7e6b35');
        twinkle(7,-4,3.6);break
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
      case 'shells':
        for(let i=0;i<11;i++){
          const x=(rand(20+i)-.5)*a*2*u,y=-4*u*(1-u)*(8+rand(i)*(b||24))+u*u*21;
          c.save();c.translate(x,y);c.rotate(i+u*(i+3));line([-3,0,-2,3,2,2,2,-2,-1,-.5,-3,0],ink,.32,i%2?pale:(h||gold));c.restore()
        }break;
      case 'top':{
        // Faster in the middle, with a little wobble as the spindle settles.
        c.translate(3*sin(u*turn*2),-2*sin(PI*u));c.scale(a,a);
        c.rotate(.22*cos(t*6));oval(0,11,9,1.8,'#3b170e5c');
        line([0,-12,0,10],ink,3.5);line([0,-12,0,10],'#fac378',2);
        line([-12,-3,0,9,12,-3],ink,.7,'#e84331');
        for(let j=0;j<4;j++){
          const z=(u*7+j*.25)%1;
          line([22*z-11,-3,0,8],pale,1.25)
        }
        oval(0,-3,12,5.2,'#ffeed2',ink,.65);oval(0,-3,8.2,3.4,null,red,1.8);
        dot(0,-3,2.1,ink);line([0,-4,0,-11],'#fab557',2.4);
        twinkle(10*cos(t*10),-3+4*sin(t*10),3);break
      }
      case 'flower':
        c.rotate(t*1.7);
        for(let i=0;i<7;i++){
          c.rotate(turn/7);const r=a*smooth(u*2.1-i*.095);
          if(r>0)oval(0,-r*.53,r*.23,r*.55,i%2?'#ed4147':'#ff7965',pale,.68)
        }
        dot(0,0,a*.25,gold);twinkle(0,0,4);break;
      case 'tracks':{
        const rot=Math.atan2(h,b)+PI/2;
        for(let i=0;i<a;i++){
          const z=smooth(u*(a+1)-i);
          if(!z)continue;
          c.save();c.translate(i*b,i*h);c.rotate(rot);c.translate(i%2?3:-3,0);
          c.scale((d||1)*z,(d||1)*z);c.globalAlpha*=.85;
          oval(0,1,3.2,3.35,'#91532f',pale,.76);
          for(let j=-1;j<=1;j++)oval(j*3.1,-4.5+abs(j)*1.3,1.4,2.45,'#a35122',pale,.67,j*.41);
          c.restore()
        }break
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
      case 'sweep':{
        const X=a*cos(b*PI/180),Y=a*sin(b*PI/180);
        const angle=(u-.5)*(h||.75);
        c.rotate(angle);beam(0,0,X,Y,d||16,gold,.86);twinkle(0,0,7);break
      }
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
      default:throw Error('Unknown dinosaur scene action '+name)
    }
  }
  return {cue,ambient}
}
// Each row begins with the weather, then actions tied to phrases.
// phrase[.fraction] motif x y duration [parameters]. A duration of 0
// follows the original phrase through its pause, up to the next voice.
const scenes={
// 雨夜的包裹
1:'rain;0 spark 61 165 2.9 22;1 glow 28 35 3 22;2 shower 166 5 2.25 5 57;3 travel 170 143 2.6 -63 25 16;4 ping 108 171 2.35 11;5 wave 80 80 1.48 16 25;6 sock 47 161 2.9 5 -42 9 .82;6.18 sock 69 161 2.83 4 -33 6 .85;7 signal 70 151 1.3 1 r;8 sock 76 124 2.6 5 49 1 1;8.74 burst 81 174 1.1 16;9 suds 111 169 2.45 11 41 49',
2:'sun;0 glow 113 92 2.6 20;1 clock 53 42 1.66 14 1;2 wave 136 80 2.27 25 -28;2.5 bubble 141 66 1.36 9;3 travel 119 50 2.97 -28 63 -8;4 crack 90 124 2.62 48 -52;4.37 gateway 108 93 2.55 43 38 a;5 signal 120 87 2.5 2;6 ping 98 99 1.15 14;7 top 60 134 3.61 1.1;8 wave 59 107 1 12 0;9 mist 72 130 2.2 18 49',
3:'night;0 mail 171 33 2.8 -23 105 4 1;1 glow 139 137 2.5 25 b;2 ink 142 44 3 3000 14;3 lamp 142 136 2.9 0 -62 42 b;3.28 gateway 142 91 2.3 48 17 b;4 scan 138 135 3.15 -72 -84 12;5 ink 143 62 3.3 007 16;6 path 134 142 3 17 -54 13;6.3 clock 81 150 3.2 16 2;7 mail 172 128 0 -23 -56 12 .81;8 signal 156 70 1 2 r;9 sweep 157 67 3.35 77 179 .96 18;10 wave 34 136 1.85 23 -32',
4:'sun;0 glow 97 161 2.45 26;1 crack 89 183 2.14 42 -39;1.52 shells 110 149 1.5 38 37 a;2 spark 98 86 2.55 41;3 wave 58 104 1.06 17 -125;3.31 wave 107 65 1.09 17 -85;3.65 wave 149 107 1.35 17 -34;4 flag 44 146 3.2 72 8 r;5 heart 99 137 1.98 8;6 lamp 97 172 3.74 15 -82 54;7 travel 16 182 2.73 57 -45 20;8 dots 86 28 3 3 a 13;9 signal 100 165 1.8 2;10 arc 105 104 1.58 57 .75;11 spark 104 111 1.78 26',
5:'sun;0 tracks 51 161 2.65 4 10 -6 .84;1 egg 43 169 2.64 63 g 11 .91;2 glow 84 131 2.22 17 g;3 wave 94 146 1.34 16 98;4 steps 106 147 2.4 3 -5 -7;5 spark 95 151 2.12 16 b;6 travel 127 138 1 -34 1 9;7 tracks 121 174 2.2 3 10 -9 .89;8 shells 72 125 2.62 38 22 g;9 heart 158 63 2.45 9;10 path 157 86 3.53 22 88 -17',
6:'sky;0 notes 137 76 2.95 27 40;1 wave 145 72 3.3 32 -22;2 notes 186 61 1.69 -42 25;3 gust 171 81 1.57 -52 3;4 shells 80 114 2.62 44 31 b;5 travel 19 55 2.23 90 -25 18 b;6 notes 143 77 2.32 28 38;7 signal 150 76 1.03 1;8 heart 165 46 2.49 9;9 wave 148 78 3.15 57 110;10 notes 79 171 3.52 -37 66;10.26 notes 135 176 2.66 29 49',
7:'ember;0 glow 74 62 2.9 27 r;1 mist 61 141 3.32 26 50;2 shells 108 131 2.9 53 45 r;3 glow 29 107 1.63 16 r;3.22 glow 46 77 1.67 16 r;3.48 glow 76 54 1.7 21 r;3.73 glow 107 36 1.6 17 r;4 dots 53 156 2 5 r 14;5 heart 165 42 2.79 10;6 wave 144 134 2.72 25 85;7 gateway 104 163 3.37 38 18 a',
8:'sun;0 arc 105 96 2.65 50 .67;1 gust 22 137 1.93 143 -38;2 travel 57 151 2.55 47 -116 13;3 ping 85 83 1.14 11;3.32 ping 122 79 1.15 11;3.66 ping 102 116 1.25 12;4 line 59 154 3.1 87 -1;5 ink 99 161 3.5 等 19;6 wave 42 110 1.2 12 -42;7 path 56 147 3.6 74 12 19;8 burst 132 49 1.34 9;9 spark 104 97 2.79 52',
9:'rain;0 tide 118 127 2.5 113 0 11;1 drip 103 138 2.55 -116 5;1.34 drip 75 128 2.22 -90 6;2 ink 60 54 2 8 16;3 glow 145 49 3.23 17;4 sweep 145 49 3 119 178 .59 15;5 tide 112 153 2.83 142 3 18;6 signal 67 126 2.5 2;7 wave 43 148 2.13 16 -41;8 tracks 59 179 2.22 6 14 -2 .86',
10:'sea:85;0 glow 129 51 2.45 16;1 line 49 16 2.22 1 145 b;2 travel 143 164 3.14 -19 -107 13;2.22 ripples 122 159 2.86 32;3.2 spark 106 101 1.38 27;4 signal 97 69 1.22 1;5 wave 100 71 1 12 -90;6 mail 91 85 2.64 -60 85 21 .88;7 wave 31 157 1 14 -44;8 tracks 133 157 3.65 6 -6 -11 .95;9 ink 98 88 1.45 ? 17;10 sock 73 134 2.88 -47 33 29 .92',
11:'sea:124;0 tracks 117 178 2.46 4 4 -11 1;1 signal 122 21 1.8 1;1.45 signal 135 16 1.3 1;2 path 114 65 3.1 52 -13 12;3 ripples 126 138 1.5 20;4 foam 172 176 2.22 28 18;5 steps 118 181 2.23 4 4 -12;6 signal 112 165 1.36 1;7 dots 79 13 1.32 2 b 18;8 tracks 100 173 1.41 2 -6 -9 .9;9 path 163 148 1.84 -47 28 5;10 glow 91 143 2.69 12;11 heart 110 132 1.5 8;11.35 ripples 68 192 1 24;11.13 wave 89 163 1.25 13 84',
12:'sea:101;0 sweep 34 42 2.68 89 18 .8 14;1 travel 133 158 3 -99 -22 6;1.45 glow 36 112 0 14;2 line 19 147 0 88 -14;3 path 143 56 2.85 30 -37 6;3.61 bud 151 52 2.3 12;4 clock 90 64 3.06 15 2;5 steps 161 164 2.55 5 -6 -11;6 wave 176 27 1.22 19 -101;7 arc 98 68 2.62 24 -1',
13:'sun;0 tracks 95 103 2.8 4 5 -17 1.19;1 ping 105 148 2.48 29;2 glow 104 171 2.97 12;3 spark 94 181 2.64 8;4 travel 155 63 2.56 -22 41 13;5 wave 147 35 1.42 15 119;6 tracks 95 111 2.33 3 6 -12 .78;7 path 132 104 3.1 -38 77 -13;8 wave 22 181 2.73 21 12;8.5 mist 25 182 1.8 11 20',
14:'wood;0 signal 80 74 2.6 2 b;1 path 125 138 3.4 11 -111 1;1.49 glow 126 151 2.34 18 r;2 arc 115 90 2.27 23 -1;3 travel 137 32 3.9 -21 56 12;3.64 ping 114 89 2 12;4 wave 111 70 2.07 19 -14;5 mail 121 157 2.73 -19 -42 5 .76;6 spark 114 89 2.6 12;6.32 feather 45 110 2.28 -31 71',
15:'sea:129;0 gust 28 104 2.58 143 -43;1 feather 65 61 3 -39 62;2 wave 150 32 1.75 18 -18;3 mail 81 85 2.01 -54 14 36 .88;4 clock 83 85 3.66 19 2;4.35 ink 133 123 2.56 27 16;5 ink 43 106 2.74 9 16;6 arc 82 84 2.83 22 -2;7 wave 43 137 1.4 15 -54;8 glow 81 88 2.78 15 r;9 ticket 82 85 2.45 23 39 25 1.06',
16:'night;0 clock 100 48 2.45 25 .6;1 gateway 45 113 2.48 21 29 g;1.2 gateway 97 111 2.36 23 30 a;1.4 gateway 152 110 2.25 21 30 b;2 path 72 52 3.1 55 -7 17;3 ping 80 39 2.66 10;4 leaf 43 112 1.91 21;5 sun 97 109 1.95 12;6 moon 152 110 2 14;7 arc 101 48 3.35 33 1;8 travel 158 111 2.24 -60 -60 -9 b;9 glow 99 51 1.62 19;10 path 96 138 2.51 3 -74 14;11 heart 134 149 2.34 8;12 spark 98 66 1.96 16;13 scan 102 92 2.48 2 -43 17;14 dots 54 95 1.87 3 a 47',
// 蕨葉森林。吊橋與溪谷分別通往 21、23 幕。
17:'wood;0 leaf 99 18 0 22;1 gust 14 152 0 119 -81;2 bud 68 22 0 28;3 burst 53 42 .92 11 b;3.12 shower 52 13 2.42 7 50;4.34 foam 49 64 1.87 23 13;5 drip 45 71 1.41 22 -3;6 suds 50 62 0 8 32 40;7 ping 153 110 0 11;8 path 153 114 0 17 -49 -7;9 wave 178 65 3.3 23 146',
18:'wood;0 dots 89 40 0 2 g 41;1 feather 56 72 3.2 40 27;1.5 wave 94 58 1.94 15 -61;2 path 97 55 0 45 -42 12;3 path 137 105 0 56 -25 -14;4 ticket 143 143 0 -42 24 10 .74;5 tracks 73 175 0 5 12 -2 .8;6 gust 97 141 0 -70 -32;7 travel 103 183 0 78 -26 13 g',
19:'wood;0 lamp 150 15 0 -56 130 29;1 gust 173 41 0 -139 31;2 gust 48 40 0 126 -28;3 path 36 172 0 77 -125 9;4 tuft 39 117 0 -22 -28;5 travel 93 119 0 53 -100 36 g;6 leaf 160 28 0 16;6.44 burst 160 23 1.48 9 g;7 feather 165 27 0 14 133;8 notes 122 158 0 28 64;9 glow 143 18 0 17 g;10 sweep 48 166 0 161 -58 .57 18',
20:'wood;0 wave 112 94 0 22 -40;1 line 4 41 0 72 11;2 tide 166 134 0 73 64 28;3 tracks 113 158 0 5 -4 -13 .95;4 dots 97 101 0 2 a 29;5 path 69 108 0 -37 -68 17;6 ripples 166 145 0 26;7 wave 116 134 2.1 16 -76;7.42 wave 125 124 1.96 21 -30;8 signal 179 56 1.22 1 g;9 wave 180 55 0 32 140;10 spark 117 101 0 17;11 glow 42 43 0 20;12 glow 164 135 0 23 b',
21:'sky;0 gust 153 76 0 -102 -35;1 path 116 176 0 58 -87 4;2 ping 148 127 0 11;2.24 ping 160 110 2.1 10;3 glow 67 123 0 14;4 tracks 89 126 0 4 -14 10 .78;5 wave 86 75 0 14 -28;6 tuft 169 15 0 -29 6;7 path 167 25 0 -30 -3 17;7.17 feather 167 25 2.35 -29 -3;8 signal 138 21 0 1',
22:'wood;0 mail 33 190 2.7 37 -37 18 .67;1 glow 71 23 0 16 g;2 feather 62 36 0 41 58;3 travel 22 43 0 118 11 21;3.35 gust 9 27 0 156 42;4 tracks 38 148 0 5 11 -5 .79;4.22 tracks 81 153 2.7 5 7 -6 .59;5 wave 137 112 0 21 138;6 heart 138 126 2.6 10;6.35 spark 117 130 2.3 14;7 mail 37 189 0 39 -34 16 .92;8 gust 177 83 0 -119 19;9 wave 60 145 0 28 -112',
23:'sea:125;0 bubble 125 151 0 13;1 tide 143 135 0 127 -19 28;2 suds 120 148 0 11 28 17;2.21 arc 118 142 2.3 20 2;3 glow 31 115 0 13;4 leaf 93 162 0 20;4.42 line 69 167 2.31 43 -9 b;5 bubble 114 149 0 10;6 shell 123 145 0 21 b;7 signal 89 91 .89 1 b;8 wave 120 137 0 32 -117',
24:'sea:119;0 tracks 33 146 0 5 11 -4 .7;1 foam 70 145 0 37 19;1.15 tuft 51 124 2.16 86 16;2 path 49 123 0 51 -6 9;3 feather 134 77 0 -35 44;3.24 heart 129 104 2.2 8;4 wave 177 82 0 23 163;5 shell 40 51 0 14 a;6 line 45 63 0 -9 47 g;7 path 40 69 0 14 39 -7;7.45 bud 39 86 2 14',
25:'wood;0 notes 102 58 0 47 34;1 travel 30 115 0 73 -101 1;2 wave 106 16 2.5 48 45;2.3 wave 143 67 2.37 34 48;3 feather 181 28 0 -8 37;4 signal 166 55 0 1;4.25 notes 165 69 1.7 19 30;5 wave 176 92 0 27 168;6 heart 136 105 0 8;7 dots 76 157 0 3 g 18;8 path 95 119 0 -34 58 15',
26:'wood;0 wave 161 94 0 28 -161;1 glow 89 76 0 14 g;2 path 170 37 0 -70 43 -24;3 signal 170 69 .47 1 g;4 signal 170 86 .47 1 g;5 line 171 100 1.19 -10 32 g;6 signal 170 69 .47 1 g;7 signal 170 86 .47 1 g;8 line 171 100 1.22 -10 32 g;9 glow 161 46 0 13;10 signal 166 88 1.34 2 g;11 tuft 31 62 0 -4 63;12 ink 170 93 0 ? 17;13 ping 148 113 0 13;14 wave 175 90 0 24 -169;15 dots 128 53 0 3 g 14',
27:'wood;0 spark 98 98 0 38 g;1 signal 146 55 0 1 g;2 gateway 100 101 0 61 57 g;3 travel 137 53 0 -79 85 8 g;3.45 lamp 170 12 3 -78 99 28;4 ink 95 100 0 等 21;5 feather 134 70 0 11 77;5.45 glow 156 165 2.45 11;6 mail 158 166 0 -49 3 19 .83;7 line 81 172 0 40 1;7.28 heart 119 172 2.1 7',
28:'wood;0 sweep 162 35 0 113 145 .54 25;1 path 27 26 0 134 -1 20;2 dots 73 36 0 2 a 31;3 glow 151 132 0 21;4 glow 76 131 0 19;5 wave 143 88 0 13 183;6 path 142 89 0 -65 -21 23;7 wave 77 77 0 18 17;8 signal 37 134 1.1 1;9 arc 69 154 0 24 1.1;10 burst 58 179 .85 15;10.1 wave 66 173 .97 14 -67;11 travel 72 145 0 -23 31 -6',
// 琥珀火山。轉盤與暖燈對準三處實際的燈座。
29:'ember;0 mist 155 40 0 20 36;1 path 186 45 0 -64 13 7;2 bubble 115 130 0 6;3 fog 145 117 0 85 56;4 travel 108 93 0 23 6 12;5 signal 169 112 1.1 1;6 travel 164 109 0 17 -9 10;7 ping 130 100 0 15 b;7.16 ping 171 109 2.25 15 b;7.52 line 128 111 1.7 41 9',
30:'ember;0 spark 110 90 0 34;1 mist 73 29 0 27 31;2 tracks 155 150 0 6 -20 2 .98;3 line 59 145 0 90 -2;4 arc 75 137 0 16 -1.5;5 dots 45 69 0 4 a 25;6 wave 78 119 0 21 184;7 path 116 170 0 -54 -3 11;8 ink 120 56 0 ? 19;9 ping 83 127 0 16;10 scan 53 42 0 72 75 22',
31:'ember;0 mist 92 80 0 22 53;1 mist 48 110 2.59 21 68;1.29 mist 94 82 2.54 20 72;1.6 mist 154 55 2.47 20 50;2 wave 155 50 0 32 -30;3 notes 170 104 0 12 51;4 wave 49 154 0 32 -27;4.3 bubble 49 141 2.15 8;5 path 11 183 0 164 -11 16;6 heart 104 138 0 9',
32:'ember;0 ticket 40 63 0 45 31 17 .94;1 ticket 56 64 3.28 14 46 12 .8;1.47 ticket 57 64 2.96 43 47 12 1.08;2 wave 32 44 0 22 46;3 feather 122 64 0 -22 57;4 burst 54 76 0 20;5 path 93 145 0 -55 -105 6;6 gateway 171 109 0 20 27 a;7 dots 90 143 0 2 a 23;8 spark 107 143 0 19;9 glow 50 70 0 15;10 lamp 175 112 0 -38 34 17',
33:'ember;0 spin 94 174 0 17 -1.7;1 signal 141 94 1.76 2;2 path 151 131 0 7 -76 -11;3 arc 40 83 0 16 -1;4 heart 119 67 0 7;5 travel 146 143 0 27 -64 2;6 gust 167 87 0 -113 -59;7 glow 64 178 0 17;8 ticket 69 171 0 70 -15 12 .96',
34:'ember;0 tracks 32 172 0 5 24 -11 .93;1 path 22 165 0 121 -115 10;2 ticket 137 174 0 -55 -42 21 1.2;3 spark 118 103 0 23 r;4 arc 69 126 0 19 1.67;5 dots 65 115 0 3 a 13;6 signal 69 122 0 3;7 ink 88 105 0 3 18;8 egg 56 142 0 16 g 7 .7;8.23 egg 82 144 2.33 12 b 6 .7;8.43 egg 106 145 2.14 10 r 7 .7',
35:'night;0 gateway 167 106 0 25 57 b;1 travel 9 54 2 44 -28 6 b;1.33 travel 53 26 2 45 28 6 b;1.65 travel 98 54 2 37 -7 6 b;2 wave 87 94 1.46 15 -80;3 signal 30 49 1.38 1;3.23 signal 51 56 1.34 1;3.49 signal 70 61 1.38 1;3.67 signal 134 44 1.38 1;4 glow 171 80 0 19;5 spark 169 76 0 11 b;5.31 line 162 77 1.4 13 -1;6 glow 165 152 0 23;7 wave 57 103 0 12 -19;8 ping 168 76 0 9;9 signal 166 99 0 2',
36:'ember;0 glow 88 151 0 30;1 lamp 182 15 0 -93 134 36;2 path 77 39 0 2 66 -11;3 travel 63 103 0 26 47 -9;4 ping 64 155 1.66 12;4.28 ping 89 146 1.66 12;4.58 ping 113 155 1.76 12;5 wave 137 73 0 12 162;6 spark 74 161 0 13;7 line 69 120 0 19 -18;8 signal 149 68 0 1 b;9 feather 177 96 0 -38 -24',
37:'ember;0 mist 111 47 0 28 48;1 lamp 175 83 0 -64 24 38;2 mist 105 36 0 23 54;2.14 ping 66 36 1.6 14 g;2.43 ping 116 24 1.68 15 b;2.72 ping 153 43 1.9 14 r;3 glow 109 144 0 20;4 signal 78 167 1.65 1;4.36 signal 101 164 1.8 1;5 bubble 99 66 0 15;6 heart 120 47 3 8;6.36 heart 149 36 2.79 8',
38:'sun;0 lamp 49 25 0 -18 136 14;1 spin 100 92 0 46 -.48;2 glow 49 25 0 20;3 dial 100 92 0 42 1;4 travel 100 92 0 -66 74 3;4.38 lamp 49 25 2.96 -15 140 16;5 dots 35 152 0 3 a 65;6 signal 35 166 1.8 2;7 mist 161 159 0 12 26;8 arc 100 92 0 48 .69;9 signal 34 167 2.3 2;9.21 signal 99 167 2.26 2;9.45 signal 165 167 2.19 2;10 arc 100 92 2.16 39 1;10.18 glow 49 25 1.95 14;10.34 glow 100 92 1.88 18',
39:'ember;0 sun 103 91 0 21;1 signal 104 89 0 3;2 travel 100 143 0 3 -54 8;2.58 burst 105 90 1.66 31;3 gateway 104 91 0 51 47 a;4 ink 104 121 0 我 19;5 glow 95 114 0 11;6 line 90 109 0 20 15;7 path 114 106 0 -27 20 -3;8 ink 106 90 0 我 21',
40:'night;0 glow 96 19 0 14;1 fog 100 44 0 145 41;2 path 39 40 0 106 11 -18;3 heart 99 33 0 10;4 signal 67 54 1.72 1 g;4.23 signal 109 53 1.65 1 b;4.5 signal 147 54 1.84 1 r;5 bubble 145 99 0 9;6 feather 120 112 0 30 15;6.25 line 117 125 1.9 20 -10 b;7 glow 112 124 0 12;7.23 heart 89 140 0 8',
// 失落實驗室。每條支線的放映、足跡與水流。
41:'sea:134;0 arc 143 57 0 33 .45;1 tide 152 139 0 89 -7 14;2 travel 167 78 0 -23 -65 17 g;2.44 bud 142 33 2.61 14;3 fish 129 147 3.2 47 -15 1;3.23 fish 124 154 3.17 39 -14 3;3.52 fish 119 159 2.9 31 -11 3;4 bubble 162 131 0 9;5 signal 176 114 1.41 2 b;6 wave 175 114 0 26 168',
42:'sea:147;0 gateway 43 75 0 16 28 a;1 lamp 148 34 0 -4 79 21;2 glow 102 110 1.38 12;2.23 glow 140 93 1.52 14;2.49 glow 178 78 1.62 14;3 dial 42 74 0 19;4 travel 44 74 0 137 4 42;5 spark 60 126 0 24;6 tracks 181 143 0 7 -20 -1 .85;6.53 clock 102 80 2.49 18 -1;7 ripples 91 167 0 28;8 ping 176 79 0 20;9 scan 92 156 0 77 -71 17',
43:'sun;0 spin 24 95 0 22 1.72;1 lamp 67 130 0 100 -83 43;2 feather 125 72 0 -55 20;3 sweep 67 130 0 132 -39 .86 46;4 spark 155 55 0 14;5 wave 121 61 0 16 20;6 lamp 90 91 0 16 72 14;6.28 glow 91 87 2.57 17;7 wave 121 61 0 17 8;8 signal 92 84 1 1;9 key 155 55 0 .81',
44:'deep;0 arc 102 115 0 21 .81;1 key 100 94 0 1.25;2 arc 98 86 0 15 -2;3 path 44 170 0 16 -147 3;3.46 glow 66 31 2.63 16;4 arc 104 127 0 16 2;5 travel 113 160 0 55 -13 20 b;5.41 gateway 150 136 2.5 20 27 b;6 mail 71 55 0 -44 64 4 .86;7 tracks 165 184 0 4 -3 -10 .77;8 signal 101 144 0 2;9 glow 36 42 0 18;10 glow 151 150 0 18 b',
45:'sun;0 lamp 102 8 0 11 140 28;1 travel 29 35 0 149 90 -57;2 line 149 62 0 37 -6;3 ink 160 92 0 30 15;4 glow 174 140 0 16;5 wave 100 77 0 16 26;6 feather 160 51 0 21 69;6.5 ping 172 142 2.24 14;7 ink 152 112 0 ? 17',
46:'sun;0 spin 13 81 0 23 1.16;1 signal 12 81 .75 1;2 signal 13 78 .75 1;3 spin 14 79 0 23 1.85;3.36 lamp 10 96 2.48 154 -38 48;4 scan 9 85 0 171 -5 43;5 tide 60 70 0 54 2 13;6 dots 141 119 0 3 a 14;7 shell 158 119 0 18 a;8 wave 66 69 2.83 31 -26;8.27 travel 48 75 2.39 74 -39 13 b;9 wave 135 67 0 18 123;10 glow 145 96 0 16;11 heart 154 118 0 9;12 line 47 153 0 30 18;12.35 heart 62 157 1.85 8',
47:'deep;0 tide 108 44 0 142 11 8;1 fog 95 108 0 148 55;2 path 66 146 0 36 -84 12;3 travel 194 30 0 -122 -5 19 b;4 suds 143 83 0 9 43 39;5 line 105 34 0 -59 -12 b;6 burst 56 26 0 19 b;7 fish 145 80 0 -101 -21 12;8 signal 101 117 0 1 b;9 clock 121 145 0 15 -1',
48:'deep;0 glow 81 89 0 24 b;1 lamp 145 4 3.78 -63 85 26;1.47 tracks 145 119 2.4 3 -7 11 .89;2 gateway 84 90 0 26 38 b;3 travel 97 105 0 -36 -27 19;3.6 ping 64 82 1.87 11;4 flash 62 83 0 9;4.4 spark 61 82 2 14;5 path 60 85 0 89 21 -26;5.56 heart 100 134 1.98 9',
49:'night;0 glow 95 159 0 18;1 travel 180 135 0 -85 24 42;1.51 gear 95 159 2.87 13;2 clock 139 15 0 13 1;3 burst 95 159 0 12;4 mail 177 136 0 -45 -30 24 .76;4.43 mail 123 99 2.24 49 41 10 .68;5 path 95 163 0 44 -146 32;6 moon 139 15 0 13;6.46 feather 132 75 2.91 -47 62',
50:'sun;0 arc 50 108 0 34 2.2;1 gateway 52 94 0 47 67 a;2 tide 50 111 0 59 15 8;2.21 travel 20 101 2 57 15 7 r;3 travel 107 35 0 -5 43 0;4 mist 111 90 0 12 26;5 spin 115 147 0 10 1.55;6 arc 51 104 1.32 32 4;7 flower 49 104 0 27;8 path 144 156 0 -51 -7 8;9 dots 75 153 0 3 a 15;10 spark 87 147 0 19;11 signal 75 153 .95 1 r;12 signal 90 153 .54 1 w;13 signal 105 153 1.57 1 r',
51:'sea:25;0 moon 104 91 0 34;1 key 50 82 0 .98;2 arc 104 96 0 47 .48;3 lamp 100 137 0 -15 -68 25 b;4 ripples 91 140 0 42;5 drip 120 123 0 38 3;5.31 drip 78 122 1.62 28 -6;6 ink 97 120 0 喔 18;7 wave 135 103 0 26 35;7.48 heart 151 83 2.19 9',
52:'night;0 spark 70 26 0 27;1 line 35 26 0 58 3;2 glow 42 31 0 18;3 path 42 32 0 102 101 16;4 travel 99 64 0 81 -46 24;4.45 travel 99 64 0 63 25 13;5 ink 120 77 0 3000 15;6 tide 143 156 0 72 5 13;6.55 mail 144 155 2.85 -37 -50 21 .94;7 gear 120 117 1.77 11;8 wave 103 136 0 16 135;9 mail 151 133 0 -117 -94 31 .82',
// 白燈塔。三件信物依序回到同一只錶裡。
53:'rain;0 clock 119 89 0 23 1;1 signal 124 130 0 1;2 glow 115 72 0 12;2.45 signal 119 67 1.34 1;3 sweep 117 26 3.27 117 174 1.03 21;3.39 bolt 186 7 1.09 -38 49;3.6 gust 192 75 1.74 -155 34;4 mail 61 129 0 37 -46 39 1.06;5 line 72 86 0 47 -3;6 ink 93 72 0 9 18;7 burst 118 89 .93 19;8 ink 119 90 0 36 17',
54:'sun;0 arc 145 102 0 37 .71;1 leaf 38 81 0 17;2 sun 72 83 1.29 12;2.4 moon 54 119 1.74 14;3 ink 38 81 .72 等 15;4 ink 72 83 .74 我 15;5 ink 54 119 1.16 喔 15;6 path 38 81 0 34 2 13;7 ink 101 156 1.91 等我喔 16;8 gust 27 126 0 137 -66;9 glow 132 94 1.8 15 g;9.3 glow 156 91 1.8 15;9.62 glow 142 116 1.85 15 b;10 spark 144 101 0 37;11 arc 144 101 0 37 1.17',
55:'night;0 travel 93 158 0 12 -95 3;1 gateway 84 66 3.72 30 29 g;1.18 gateway 105 38 3.5 30 29 a;1.33 gateway 126 66 3.41 30 29 b;2 ping 105 63 0 8;3 feather 153 59 0 -16 50;4 scan 107 128 0 -2 -65 10;5 arc 105 63 0 17 2.9;6 flower 105 63 0 12;7 signal 68 124 0 2;8 spark 105 63 0 17;9 gateway 105 63 0 15 15 a',
56:'sun;0 glow 24 166 0 18;1 arc 24 166 0 19 3;2 travel 24 166 0 75 -117 24;3 ping 87 136 2.38 12 g;3.18 ping 109 130 2.38 12 b;3.36 ping 128 135 2.42 12 r;4 wave 180 47 0 18 178;5 wave 109 61 0 26 24;6 flag 84 65 0 -53 17 r;7 path 109 61 0 68 -16 15;8 feather 43 41 0 81 80;9 ink 138 64 0 等我喔 13;10 clock 24 165 0 22 -2;10.32 ink 59 175 2.12 27 15',
57:'sea:132;0 ink 130 150 0 007 17;1 ripples 126 177 0 34;1.33 mail 127 173 2.78 14 -41 8 1;2 ink 130 150 0 7 15;3 burst 125 171 0 24;4 crack 46 145 0 20 16;5 signal 62 151 0 2;6 sock 59 146 0 68 9 33 .9;7 wave 125 81 0 16 44;8 glow 45 145 0 16;9 tracks 130 173 0 5 -12 2 .84',
58:'sun;0 heart 80 61 0 9;1 signal 178 89 0 1;2 travel 132 78 0 49 14 19;2.57 glow 178 95 0 18;3 burst 178 91 1.2 16;4 ping 178 92 0 13;5 lamp 187 12 0 -90 29 15;6 glow 185 11 0 17;7.73 shells 148 162 1.78 15 21 r;7.79 shells 94 161 1.92 16 22 b;8 dots 44 117 0 3 g 54;9 line 14 109 0 30 4;10 heart 53 103 0 8;11 sun 32 35 0 14;12 glow 34 68 0 18;12.37 travel 35 88 2.76 63 -53 13;13 heart 80 55 0 9',
59:'sun;0 feather 72 50 0 -32 65;1 gear 100 76 0 11;2 gust 6 120 0 163 -56;3 glow 81 101 0 16 r;4 mail 140 162 0 -59 -61 26 1;5 line 107 143 0 34 -1;6 heart 111 139 0 8;7 mail 81 101 0 82 -68 5 .95;8 wave 142 44 0 21 -15;9 feather 167 51 0 -100 100',
60:'sun;0 clock 101 54 0 18 .76;1 leaf 43 64 0 21;1.23 gust 19 73 2.16 58 32;2 sun 100 49 1.83 13;2.49 tide 157 74 1.92 51 1 12;3 glow 100 69 0 14;4 tracks 117 180 0 5 -2 -12 .89;5 heart 104 122 0 10;6 mail 180 66 0 -38 57 11 .77;7 clock 107 159 0 12 1;8 signal 107 159 0 2;9 spark 100 63 0 16;10 path 106 131 0 -6 -76 7;11 burst 100 59 0 19',
// 結局手札。四個結局各自使用獨立的插圖和錄音。
61:'wood;0 gust 16 31 0 138 38;1 dots 34 101 0 2 g 47;2 tracks 92 159 0 3 -6 7 .73;3 heart 121 118 0 8;3.2 heart 95 131 0 7;4 ink 82 99 0 7 14;5 path 105 100 0 34 -67 13;6 glow 128 43 0 20;7 mail 56 92 0 30 31 24 .81;8 glow 81 113 0 18;9 leaf 177 124 0 17;10 gust 187 42 0 -154 41;11 wave 82 112 0 21 -71;12 leaf 33 46 0 15;13 wave 91 86 0 18 31;14 heart 107 126 0 9',
62:'sun;0 lamp 54 46 0 72 119 31;1 tracks 51 181 0 5 14 -9 .78;2 line 146 98 0 44 74;3 ping 120 129 0 11;4 wave 81 108 0 13 -28;5 wave 49 90 0 11 46;6 wave 74 106 0 11 -131;7 heart 62 122 0 7;8 path 61 166 0 109 -70 16;9 glow 162 36 0 15;10 mail 163 67 0 -48 25 15 .86;11 steps 132 154 0 4 11 1;12 sun 53 50 0 15;13 clock 139 72 0 15 .164;13.49 heart 59 120 1.83 9',
63:'night;0 glow 166 16 0 14;1 path 105 120 0 16 26 5;1.33 ping 121 151 2.34 12;2 ink 126 33 0 3 15;3 mail 161 56 0 -62 69 8 .9;4 tracks 138 172 0 3 -13 1 .98;5 mail 53 160 0 39 -46 15 .8;6 wave 58 87 0 14 19;7 leaf 106 158 0 20;8 signal 166 19 0 3 b;9 sock 167 122 0 -47 14 31 .92;9.3 suds 131 122 2.75 8 29 37;10 wave 53 79 0 14 28;11 ink 127 103 0 ? 18',
64:'sun;0 mail 43 36 0 38 24 16 .83;1 tracks 43 147 0 3 11 6 .75;2 spark 103 160 0 68;2.22 signal 38 170 1.38 2 g;2.3 signal 85 166 1.38 2 r;2.47 signal 151 171 1.38 2 b;3 gateway 143 64 0 24 37 a;4 line 100 28 0 75 -4;5 sun 100 47 0 10;6 travel 128 82 0 32 -31 13;7 path 59 89 0 82 -42 16;8 tracks 144 64 0 6 -10 8 .82;9 heart 98 107 0 9;10 dots 61 146 0 3 a 39;11 ink 32 53 0 ? 17;12 wave 49 53 0 14 28;13 sock 178 55 3 -33 125 15 .97;13.27 sock 21 8 2.89 11 119 21 .82;13.44 suds 104 144 2.87 18 135 50;13.51 sock 123 33 2.33 49 115 12 .82;13.140 sock 15 184 .95 7 -3 17 .39;13.162 sock 36 188 .95 -7 -3 30 .39;13.184 sock 57 192 .95 7 -3 43 .39;13.206 sock 78 184 .95 -7 -3 27 .39;13.228 sock 99 188 .95 7 -3 40 .39;13.250 sock 120 192 .95 -7 -3 24 .39;13.272 sock 141 184 .95 7 -3 37 .39;13.294 sock 162 188 .95 -7 -3 21 .39;13.316 sock 183 192 .95 7 -3 34 .39;13.338 sock 15 184 .95 -7 -3 18 .39;13.360 sock 36 188 .95 7 -3 31 .39;13.382 sock 57 192 .95 -7 -3 44 .39;13.404 sock 78 184 .95 7 -3 28 .39;13.426 sock 99 188 .95 -7 -3 41 .39;13.448 sock 120 192 .95 7 -3 25 .39;13.470 sock 141 184 .95 -7 -3 38 .39;13.492 sock 162 188 .95 7 -3 22 .39;13.514 sock 183 192 .95 -7 -3 35 .39;13.536 sock 15 184 .95 7 -3 19 .39;13.558 sock 36 188 .95 -7 -3 32 .39;13.580 sock 57 192 .95 7 -3 45 .39;13.602 sock 78 184 .95 -7 -3 29 .39;13.624 sock 99 188 .95 7 -3 42 .39;13.646 sock 120 192 .95 -7 -3 26 .39;13.668 sock 141 184 .95 7 -3 39 .39;13.690 sock 162 188 .95 -7 -3 23 .39;13.712 sock 183 192 .95 7 -3 36 .39'
};
window.dinoScore=function(canvas,n,cues){
  const c=canvas.getContext('2d'),{cue,ambient}=paint(c);
  const [light,...entries]=scenes[n].split(';');
  const actions=entries.map(row=>{
    const [k,name,x,y,seconds,...args]=row.split(' ');
    const i=Math.floor(+k),[,from,to]=cues[i];
    const start=(from+(to-from)*(+k-i))/100;
    const next=(cues[i+1]?.[1]??to+24)/100;
    const duration=+seconds||Math.min(4.65,next-start+.24);
    return {start,duration,name,x:+x,y:+y,args:args.map(v=>Object.hasOwn(tint,v)?tint[v]:
      /^-?(?:\d+\.?\d*|\.\d+)$/.test(v)&&!/^00/.test(v)?Number(v):v)}
  });
  if(n===58){
    const pet=Number(canvas.parentElement?.dataset.pet||0);
    const eggs=[0,1,2].filter(i=>i!==pet);
    actions.filter(a=>a.name==='shells').forEach((a,i)=>{
      a.x=[40,96,154][eggs[i]];a.y=153;
      a.args[2]=[tint.g,tint.b,tint.r][eggs[i]];
    })
  }
  const extras=window.dinoPictures.stage(canvas,n,cues);
  const draw=t=>{
    c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
    c.clearRect(0,0,200,200);c.lineCap='round';c.lineJoin='round';
    ambient(light,t,n);
    extras(c,t);
    for(const {start,duration,name,x,y,args} of actions){
      const elapsed=t-start;
      if(elapsed<0||elapsed>=duration)continue;
      const u=elapsed/duration;
      c.save();c.translate(x,y);c.globalAlpha=fade(u,Math.min(.18,.31/duration));
      cue(name,elapsed,u,args);c.restore()
    }
  };
  draw.actions=actions;
  return draw
};
})();
