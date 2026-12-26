// 國字咒術師 · original audio is the sole clock, including after seeks.
(()=>{
'use strict';
const {sin,cos,PI,abs}=Math, turn=2*PI, gold='#ffcc54', pale='#fff6cc', blue='#80eaff',
      pink='#ff92cd', green='#b3fc94', ink='#60382e', red='#e65033', white='#ffffff';
const tint={v:'#cf8bff',a:gold,b:blue,p:pink,g:green,r:'#ff704f',w:white,s:'#b6bfcd'};
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const rand=i=>{const r=sin(107.39*i+17.53)*13758.545;return r-Math.floor(r)};
const fade=(u,w=.18)=>smooth(u/w)*smooth((1-u)/w);
const sharedLight=[[263,174,420,309,678,214,"#ffbb55"],[495,144,579,144,678,214,"#ffcd55"],[945,95,791,100,678,214,"#ffb835"],[774,337,777,256,678,214,"#ffd65c"]];
const idiomLight=[[622,145,502,254,566,486,"#ffb02d"],[626,149,564,260,604,496,"#40ddff"],[632,151,639,337,639,516,"#ed83ff"],[638,149,711,255,692,486,"#68ef98"],[642,146,798,244,752,487,"#ff8b62"]];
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
  // Dust in lamplight, drifting leaves, or a cool shimmer in the glass.
  function ambient(light,t,n,H){
    const cool=light==='night';
    for(let i=0;i<13;i++){
      const z=rand(n*11+i),x=rand(i+n*19)*200+3*cos(t+i);
      const y=(z*H+3*sin(i+t*.45)),k=.5+.5*cos(t*1.7+6*i);
      c.save();c.globalAlpha=.2+.55*k;
      if(light==='wood'&&i%3===0)leaf(x,(y+t*6)%(H+14)-4,4+4*k,i+t*.7);
      else if(i%4===0)twinkle(x,y,1+2.1*k,cool?blue:gold);
      else dot(x,y,.29+.58*z,cool?blue:pale);
      c.restore()
    }
  }
  function cue(name,t,u,args){
    let [a=15,b=0,h=0,d=0]=args;
    const col=typeof b==="string"?b:gold, pulse=.8+.2*sin(t*5),v=smooth(u);
    switch(name){
      case 'cardFocus':{
        // Travel around the edge so a reader can see each radical throughout the cue.
        c.transform(1,0,-.067,1,0,0);
        c.beginPath();c.roundRect(-9.7,-22.3,19.4,44.6,1.3);
        shape(null,a,1.35);shape(null,white,.5);
        for (let side of [-1,1])twinkle(side*9.6,side*(43*v-21.5),3.5,a);
        break
      }
      // Follow the rays in the paintings. Four teammates on p56, five idioms on p59.
      case 'joinLights':case 'storeLights':{
        const routes=name==='joinLights'?sharedLight:idiomLight;
        for(const [j,[x0,y0,cx,cy,x1,y1,color]] of routes.entries()){
          const z=clamp((u-j*.035)*1.23);
          if(z<=0)continue;
          const point=k=>[(k*k*x1+2*(1-k)*k*cx+(1-k)**2*x0)*200/1221,
                           (k*k*y1+2*(1-k)*k*cy+(1-k)**2*y0)*134/644];
          const [x,y]=point(z);
          halo(x,y,6,color,.76);twinkle(x,y,3.15+.75*cos(t*13+j),white);
          for(let k=1;k<10;k++){
            const [px,py]=point(Math.max(0,z-k*.012));
            dot(px,py,1.17-k*.1,k<4?white:color)
          }
        }
        break
      }
      case 'strokeLoss':{
        // The final falling stroke of 勇 is the one at lower left, in 力.
        const loss=a===1?smooth((u-.22)*2.8):0;
        c.scale(1.12,1.12);
        c.beginPath();c.roundRect(-19,-19,38,38,4);
        shape('#131932ed',gold,1);
        c.strokeStyle=pale;c.lineWidth=2.1;
        line([-9,-14,8,-14,0,-9],pale,2);
        line([-5,-11,2,-8],pale,2);
        line([-10,3,-10,-7,10,-7,10,3],pale,2);
        line([-10,-2,10,-2],pale,1.8);
        line([0,-7,0,2],pale,1.8);
        line([-10,2,10,2],pale,2);
        c.beginPath();c.moveTo(-12,6);c.lineTo(11,6);
        c.quadraticCurveTo(10.4,17,7.4,15.6);c.lineTo(4,14.6);shape(null,pale,2);
        const s=1-loss;
        if(s>.01){
          c.beginPath();c.moveTo(-1,3);
          c.quadraticCurveTo(-1,3+9*s,-1-11*s*s,3+18*s-5*s*s);shape(null,pale,2.2)
        }
        if(loss>0&&loss<1){
          twinkle(-1-11*s*s,3+18*s-5*s*s,4,gold);
          for(let j=0;j<9;j++)dot(-12+rand(j)*12,11+9*loss*rand(j+2),.75*(1-loss),pale)
        }
        break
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
        const f=b===-1?1-v:v,w=a*.6;
        halo(0,0,a,blue,f*.88);
        for(let i of [-1,1]){
          c.save();c.scale(i,1);const X=w*f,Y=a*(1+.13*f);
          line([w,-a,X,-Y,X,Y,w,a,w,-a],pale,.86,'#12355299');
          dot(X+1,0,1.25,gold);line([X,-Y,X,Y],white,1);c.restore()
        }
        beam(0,0,0,a,1+f*a,blue,.77*f);break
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
      default:throw Error('Unknown Guozi action '+name)
    }
  }
  return {cue,ambient}
}
// Cues are grouped by page below. Each word names one gesture, + layers
// gestures, @ shows a spell, ~ fades ink. Stage coordinates are 200 x 134.
const poses={
  reviewMask:'gateway 147 37 13 18 w|.19 glow 155 23 5 w',
  showBrave:'strokeLoss 99 87 0',
  loseStroke:'strokeLoss 99 87 1',
  at01_04:'bolt 184 16 -51 20|burst 143 24 17 v',
  at01_06:'mist 160 129 58 14|.35 spark 156 116 22 w',
  at03_04:'travel 142 19 -20 36 12 a|.42 spark 127 48 27 a',
  at03_05:'gateway 149 84 12 11 a|.27 spark 149 84 11 a',
  at05_00:'gateway 109 22 18 18 a|.2 gateway 138 44 15 15 a|.4 gateway 171 23 19 19 a',
  at05_12:'gateway 109 22 18 18 a|.2 gateway 138 44 15 15 a|.4 gateway 171 23 19 19 a',
  at05_03:'gateway 109 22 18 18 a|glow 122 10 5 a',
  at05_04:'gateway 138 44 15 15 a|glow 149 55 5 a',
  at05_05:'gateway 171 23 19 19 a|glow 185 11 5 a',
  at05_07:'write 47 116 25 a',
  at05_09:'gateway 109 22 18 18 a|glow 122 10 5 a',
  at05_10:'gateway 138 44 15 15 a|glow 149 55 5 a',
  at05_11:'gateway 171 23 19 19 a|glow 185 11 5 a',
  at07_07:'spark 123 93 22 v|wave 149 93 10 5',
  at17_09:'wave 171 101 10 5|spark 144 91 9 v',
  at18_05:'gateway 98 30 40 24 a|.3 spark 110 26 16 a',
  at20_03:'mist 100 58 46 33|.4 gateway 99 40 24 18 w',
  at21_00:'dots 39 108 5 a 34|spark 108 95 15 a',
  at21_01:'travel 40 108 136 0 10 a|.36 glow 108 101 10 a',
  at21_02:'tiles 40 24 火 r|gateway 40 95 16 21 r',
  at21_03:'tiles 75 24 水 b|gateway 75 95 15 22 b',
  at21_04:'tiles 108 24 木 g|gateway 108 95 15 21 g',
  at21_05:'tiles 143 24 金 a|gateway 143 95 16 21 w',
  at21_06:'tiles 177 24 心 p|gateway 177 95 15 20 p',
  at21_13:'bud 108 106 18|.3 spark 108 92 17 g',
  at21_18:'ripples 76 106 13|.2 spark 75 88 17 b',
  at21_23:'flame 40 107',
  at23_02:'cardFocus 81 57 b|glow 75 35 4 b',
  at23_03:'cardFocus 104 57 b|glow 98 35 4 b',
  at23_04:'cardFocus 128 57 r|glow 122 35 4 r',
  at23_16:'gateway 101 115 28 38 b|.2 spark 96 116 17 v',
  at25_03:'ping 77 98 11 a',
  at25_18:'gateway 135 118 14 15 b|.2 spark 135 112 11 b',
  at33_04:'gateway 82 42 17 18 a',
  at33_12:'spark 71 18 17 v|.19 gateway 82 42 17 18 a',
  at40_11:'glow 86 46 6 a|glow 100 46 6 a',
  at40_13:'gateway 71 78 14 15 a|.25 gateway 102 78 14 15 a',
  at40_14:'gateway 71 78 14 15 a|glow 81 89 5 a',
  at40_15:'gateway 102 78 14 15 a|glow 113 89 5 a',
  at46_02:'gateway 116 85 10 19 w',
  at47_02:'gateway 111 98 44 17 a|.2 spark 106 99 14 a',
  at53_02:'wave 182 58 22 180|.24 ping 186 55 11 a',
  at53_10:'spark 14 30 12 v|.36 wave 14 36 10 20',
  at55_06:'gateway 174 72 18 29 b|foam 173 116 23 12',
  at55_07:'wave 83 69 13 11|spark 65 54 14 v',
  at56_06:'spark 172 44 20 a',
  at56_07:'spark 21 66 19 a',
  at56_08:'spark 69 37 16 v',
  at56_11:'arc 71 28 14 1|.4 spark 70 38 16 v',
  at56_17:'joinLights 0 0',
  at56_18:'joinLights 0 0|.72 burst 111 45 12 a',
  at59_00:'dots 23 7 5 a 8|.17 storeLights 0 0',
  at59_01:'storeLights 0 0|.55 spark 104 102 24 a',
  at61_04:'ping 92 94 11 v|.18 spark 94 94 14 v',
  at61_08:'spark 147 62 21 v|.22 glow 54 86 12 a',
  at63_10:'spark 176 57 16 v',
  at63_11:'gateway 176 56 17 23 w|.3 spark 177 54 18 w',
  at64_15:'write 50 100 39 a|.42 spark 78 94 11 a',
  at65_11:'travel 73 80 27 3 3 v|.15 spark 92 81 18 v',
  at66_01:'gateway 112 99 26 11 a|.2 gateway 112 64 26 11 a|.4 gateway 112 34 26 11 a',
  at68_07:'lamp 91 51 -2 34 13 a',
  at68_08:'write 7 100 18 a|.4 spark 16 105 12 v',
  at71_10:'wave 156 23 25 13|.1 mist 112 64 85 32',
  at71_11:'gateway 176 103 17 17 v|.2 spark 174 94 14 w',
  at71_13:'spark 176 100 19 v|wave 162 101 12 173',
  at72_09:'dots 84 102 3 a 23',
  at74_09:'gateway 135 53 16 21 v|spark 134 65 16 v',
  at75_09:'spark 156 40 16 v|wave 139 52 13 170',
  at75_10:'drip 155 52 13 1',
  at77_04:'spark 76 62 21 v',
  at77_07:'write 79 111 18 a|.38 spark 80 113 10 a',
  at77_08:'tiles 92 103 球 a|.35 spark 92 108 18 a',
  at79_03:'spark 111 87 21 v|.22 gateway 112 86 19 21 a',
  at79_04:'gateway 112 115 26 15 a',
  at80_04:'gateway 116 98 28 14 a|.3 spark 114 98 19 a',
  at80_05:'wave 98 63 12 5',
  at80_08:'ping 136 87 11 a',
  at80_10:'wave 155 45 12 165|.1 spark 179 25 17 v',

  board:'gateway 127 30 17 19 a',chalk:'write 110 37 35 w',purple:'bolt 178 18 -48 16|burst 129 32 23 v',
  vanish:'blank 127 30 字|.42 mist 127 36 29 16',paper:'mist 160 128 41 15',
  master:'wave 53 36 15 9',alarm:'burst 173 24 16 r',aura:'spark 115 104 26 a',
  pop:'travel 117 98 40 -40 10 v|.42 burst 157 58 25 v',eyes:'glow 145 54 5 a|glow 165 57 5 a',
  speak:'wave 134 61 13 163',point:'travel 164 46 -53 -28 8 a',surprise:'burst 44 32 13 a',
  page:'glow 152 112 23 a',triad:'spark 109 22 14 a|.22 spark 138 44 15 a|.44 spark 171 23 18 a',
  brave:'gateway 109 22 15 15 a|spark 109 22 14 a',trust:'gateway 138 44 17 17 a|spark 138 44 15 a',
  friend:'gateway 171 23 18 18 a|spark 171 23 16 a',quill:'write 65 114 24 a',
  shine:'lamp 152 109 -44 -83 8 a|.24 lamp 152 109 -14 -65 8 a|.42 lamp 152 109 19 -86 9 a',
  seam:'line 70 8 0 112 a',knock:'ping 70 71 14 a',read:'glow 150 98 20 a',
  sun:'sun 23 20 10',moon:'moon 178 18 10',bell:'bell 172 14 2',seven:'bell 25 12 3|dots 68 16 7 a 10',
  six:'bell 175 13 3|dots 72 16 6 a 11',time:'clock 25 21 12 1',tick:'clock 175 109 10 .25',
  foot:'steps 25 118 5 10 -3',run:'steps 118 117 7 10 -2',down:'steps 18 76 5 6 10',
  paw:'paw 156 114 3 12 -3',go:'path 21 115 75 -3 10',west:'path 89 118 -67 -5 12',
  east:'path 112 118 67 -5 12',fork:'path 99 123 -48 -18 9|path 101 123 48 -18 9',
  question:'ink 174 24 ？ 19',wow:'ink 25 23 ！ 20|spark 25 20 15 a',
  hint:'flash 26 22 8 a',mark:'crest 171 23 12',team:'crest 26 110 12|.23 spark 26 110 19 a',
  mob:'dots 78 115 4 a 15',two:'dots 165 22 2 b 14',three:'dots 17 110 3 a 13',
  four:'dots 77 18 4 a 16',one:'dots 24 109 1 a',wait:'dots 148 113 3 s 13',
  light:'glow 172 109 18 a',star:'spark 26 112 22 a',sky:'spark 163 19 30 b',
  yes:'burst 173 23 17 a|.25 flash 173 23 7 a',link:'travel 28 111 140 0 13 a',
  beam:'lamp 30 109 68 -9 10 a',white:'glow 24 111 16 w',dim:'signal 176 20 1 s',
  flash:'bolt 169 9 13 25',red:'signal 23 23 3 r',blue:'ping 25 22 14 b',ring:'gateway 173 22 16 16 a',
  line:'line 134 113 45 0 a',spin:'arc 171 23 13 2',seal:'crest 176 110 13',ward:'shield 26 23 13 b',
  cover:'shield 170 109 13 a',wall:'gateway 41 104 32 20 b',cut:'crack 146 15 33 12',
  open:'door 173 24 15',close:'door 24 24 16 -1',gate:'gateway 175 24 14 20 b',
  book:'book 26 111',old:'book 173 110|.34 spark 172 110 18 a',fly:'travel 42 117 104 -94 17 a|.48 book 147 24',
  note:'ticket 116 113 56 -8 14 1',mail:'mail 18 28 90 -8 9 1.2',card:'ticket 120 24 55 -2 12',
  copy:'write 21 114 36 a',pen:'write 140 119 33 w',spot:'lens 166 104 9',find:'lens 23 21 9',
  key:'key 21 101 1',chain:'chain 160 110 0',free:'chain 47 104 1|.28 burst 47 104 15 a',
  towers:'towers 100 22 0 a',network:'towers 96 117 0 w',map:'path 31 115 60 -8 13|.62 flash 91 107 6 a',
  speech:'wave 26 24 16 5',say:'wave 174 24 15 174',soft:'wave 24 106 11 5',sound:'wave 165 108 22 177',
  ping:'ping 173 24 13 v',echo:'ping 31 110 14 a|.38 ping 167 107 16 b',
  call:'gem 26 110 9|ping 26 107 17 b',core:'gem 170 26 10|arc 170 23 16 -1.2',
  tool:'gear 24 109 13',gear:'gear 170 24 12',fix:'gear 24 107 11|.55 spark 24 108 16 a',
  memory:'photo 167 23',photo:'photo 29 110|.4 burst 29 109 16 w',voice:'wave 28 22 19 0|.29 wave 171 22 19 180',
  moko:'moko 155 114 17 1',sad:'moko 26 114 0 -1',jump:'moko 23 115 43 1 1',roll:'moko 110 112 61 1 2',
  triple:'moko 33 114 122 1 3',happy:'smile 173 108 .9',love:'heart 28 28 7',heart:'heart 167 114 8',
  tear:'drip 25 84 31 4',arc:'arc 28 112 11 .8',fog:'fog 93 133 157 27',mist:'mist 28 123 36 25',
  fade:'mist 176 32 24 21',beast:'beast 167 27 1.2',small:'beast 30 107 .7',
  fire:'flame 168 118',hot:'glow 165 106 20 r',fish:'fish 118 117 57 -5 13',rain:'shower 35 91 4 24',
  water:'tide 92 118 115 -2 13',foam:'foam 160 114 26 19',splash:'ripples 31 114 22',
  plant:'bud 170 120 20',woods:'bud 28 119 18|.24 bud 53 117 25|.51 bud 76 120 16',leaf:'leaf 28 119 20',
  crane:'crane 39 29 111 -3 12',snake:'serpent 150 111',boat:'boat 60 111|tide 98 118 168 0 12',
  bridge:'bridge 103 110',box:'gem 173 110 10',road:'steps 69 112 4 17 -1',
  lock:'chain 99 23 0|.23 crest 99 21 10',ink:'ink 170 22 墨 15',spark:'spark 170 110 21 v',
  start:'travel 26 105 142 -84 32 a|.64 burst 168 21 15 a',final:'door 103 30 18|.3 spark 101 29 35 a',
  finish:'spark 26 25 29 a|.16 spark 171 26 27 b|.3 crest 98 26 16|.6 burst 98 26 27 a'
};
const score=[null,
  // 消失的神祕文字
  /* 01 */ 'board mark chalk alarm at01_04 vanish at01_06 master wow ~字',
  /* 02 */ 'moko aura pop eyes speak ink point surprise speech question',
  /* 03 */ 'find foot book+old wow at03_04 at03_05 @國字 find spot',
  /* 04 */ 'sad foot mist soft question free memory @字 tear love @學 link',
  /* 05 */ 'at05_00 page shine at05_03 at05_04 at05_05 voice at05_07 speech at05_09 at05_10 at05_11 at05_12 shine',
  /* 06 */ '@國字 pen fly spin+link @勇信友 speech yes triple',
  /* 07 */ 'mark foot old+star say @咒術師 wait book at07_07 speech @字+star',
  /* 08 */ 'gate sun foot open pen note key jump find start',
  /* 09 */ 'seam foot knock seam @勇 heart @信 hint @友 two spot question old read+three sad book close',
  /* 10 */ 'note open card light mark note+hint team sound @字 three bell say seven book wait six',
  // 禁忌圖書館
  /* 11 */ 'call+seal sun note pen mark line team say spot two call ward moko sound seal',
  /* 12 */ 'two team spot book tool cut moko happy question wait say ink arc run old copy question @知道',
  /* 13 */ 'down moon foot card spin+book down pen @禁止 six wait bell echo sad memory soft',
  /* 14 */ 'lock chain+book old @解 @結 @潔 three pen note chain rain tool chain+flash speech key copy find hot spark',
  /* 15 */ '~名 free fly towers @形 @音 @義 pen ~名 say gear dim+close sad white tear',
  /* 16 */ 'fog mist ~字 ~出口 ward+wall west copy fade @句子 tick ~字 mist speech ~文字',
  /* 17 */ 'fork fog call+fork go beam hint mist fork wall at17_09 question wait',
  /* 18 */ 'map foot note close find at18_05 @字形 fog ~字 line old ward',
  /* 19 */ 'moon sky sad memory pen ~名 copy mist soft fade echo wow book+white ink arc love pen',
  /* 20 */ 'mist sun ~院 at20_03 note seven ~字 book white find pen ~字 say question bell ward',
  // 部首的力量
  /* 21 */ 'at21_00 at21_01 at21_02 at21_03 at21_04 at21_05 at21_06 mark spot card @林 leaf @森 at21_13 note @河 rain @流 at21_18 find star @字義 spot at21_23',
  /* 22 */ 'fire card @炎 @火火 hot fire+wall moko @火 fish say three spot book hint towers+beam fade',
  /* 23 */ 'splash water at23_02 at23_03 at23_04 three rain find @冫 @氵 foam pen mark spot voice card at23_16 hot',
  /* 24 */ 'woods plant map fork leaf @森 woods wall happy plant question card @枝 leaf+go spot @根 pen bridge hint sky yes',
  /* 25 */ 'gear tool @鎖 at25_03 box card @銳 flash say line cut find @盾 pen @目 @金 mark ward at25_18 moon',
  /* 26 */ 'love dim blue note @勇 @信 @友 three light @勇 light cover dim say @勇 heart ward memory sad cover+star hint ring',
  /* 27 */ 'gate ink wait close note mist fire say find star @炎 @冰 @森 three question sad',
  /* 28 */ 'cut dim card @認 cut ~言 fade box mist cut question towers dim call team',
  /* 29 */ 'team four ward tool find moko one flash sad cover happy two copy link yes pen @星墨 moko question',
  /* 30 */ 'mail note light close ward fix card pen towers two star spot mist jump',
  // 咒術師競技大會
  /* 31 */ 'mark bell three echo+star find say question jump mob happy wait pen question time speech',
  /* 32 */ 'gate three open @晴 @睛 @清 three sun find water card run flash @清 ward spot @日 note gate time tick',
  /* 33 */ 'two bridge bridge wall at33_04 run spin card @穩 seal road bridge at33_12 foot happy',
  /* 34 */ 'three fork two west east mark @印 tool book heart wait team moko foot',
  /* 35 */ 'dim fade ~字 say ward close mark two fork mist wow call find open',
  /* 36 */ 'team wall @盾 map beam free run soft foot love speech happy mob moko',
  /* 37 */ 'find three ward fog call mark seal two hint note question book call moko pen wow wait find',
  /* 38 */ 'mark bell tick team towers spot seal copy wait find @共同守護 four heart',
  /* 39 */ 'towers gear sky find network fog spot ~字 card wow heart white link',
  /* 40 */ '~名 cut white ~錯 soft line mist wait say gear foot at40_11 old at40_13 at40_14 at40_15',
  // 黑暗文字的入侵
  /* 41 */ '~名 sun mist light white ~姓名 memory find book wow echo+star @辰辰 moko ward wall bell',
  /* 42 */ 'speech book spot @辰 ~辰 sound towers voice say three @辰 @晨 @臣 speech echo question copy cover box arc pen @墨球 light',
  /* 43 */ 'call mail echo sound ward voice+three fade spot time say echo moko copy find',
  /* 44 */ 'three key note sun @辰 @晨 @臣 echo card happy @辰 @早晨 @日 find three pen spot',
  /* 45 */ 'fork towers wow note question find @出口 fork go line map @字形 ~字義 copy mist fade',
  /* 46 */ 'memory white reviewMask at46_02 ~名 sad sound question ~錯 heart speech say @無名師 spot soft @沈言 cut mist sad wait',
  /* 47 */ 'pen foot at47_02 tool book ~錯 close fix fade fork mark copy memory @對',
  /* 48 */ 'mail note book+white card pen old four heart say question ~字 fork note copy seal',
  /* 49 */ 'bell box spot fog book four line wall old three @成語 bell sound red tick towers',
  /* 50 */ 'gate seal open mark team four say key paw light gear moko ring find wait',
  // 被封印的成語
  /* 51 */ 'crane fly water crane say @成語 @字 card @畫蛇添足 four snake roll crane speech cut foot',
  /* 52 */ 'gear key box tool chain snake say hint box key crane three tick',
  /* 53 */ 'run ink at53_02 find west east map ward fork tool at53_10 crane east west question',
  /* 54 */ 'close four run west sad voice+three wait find one foot crane @循序漸進 run down star',
  /* 55 */ 'boat boat foam+water gear+mist fix map at55_06 at55_07 splash card @乘風破浪 seal water boat go hint foam link',
  /* 56 */ 'bridge cut four mob foot one at56_06 at56_07 at56_08 sound time at56_11 dim two @一 @二 @三 at56_17 at56_18 bridge crane',
  /* 57 */ 'memory foot open box memory pen copy star happy photo gear love jump pen moko',
  /* 58 */ 'card find memory @字 copy fix moko+star wait pen ~字 sad book heart question soft old team love',
  /* 59 */ 'at59_00 at59_01 say ward team cover call fix core towers+mist ~字 question key dim',
  /* 60 */ 'sad foot book cut pen ward core fog run old open crane+key tool fork key wait',
  // 墨球的真正身分
  /* 61 */ 'book down wall paw at61_04 open gear pen at61_08 seal paw say @字 ~字 speech star',
  /* 62 */ 'memory sound tear pen ward moko+heart wait ~錯 mist echo say cover fork',
  /* 63 */ 'two book one find pen two spot ~字 wait cut at63_10 at63_11 memory question two find tick fork',
  /* 64 */ 'key seal echo open key core west soft team ward wait say @友 foot book at64_15 love',
  /* 65 */ '~名 call towers fade hint fog ~字 pen bridge memory heart at65_11 ward',
  /* 66 */ 'map at66_01 three @字形 @字音 @字義 seal pen call map speech question say ward dim voice heart',
  /* 67 */ 'mist two echo call find ward mark sad spot seal moko @友 yes',
  /* 68 */ 'team four mob tool call star book at68_07 at68_08 cover say @信 cut link card @信 seal',
  /* 69 */ 'memory gate core fade white towers+link ward dim spot find tick tear moko book @勇 old say wow',
  /* 70 */ 'seven tool red core dim seven core showBrave loseStroke towers+wall box ward gear card moko speech link happy start',
  // 最後的文字之戰
  /* 71 */ 'white fog ~字 towers gear wall fix beast ~字 paw at71_10 at71_11 @勇 at71_13',
  /* 72 */ 'one @字形 core find @承認 @言 @認 @忍 @刃 at72_09 cut box spot card paw+star ward call',
  /* 73 */ 'two @字音 three find @早晨 @晨 beast+voice sound call speech book spot moko+say echo yes voice small gate',
  /* 74 */ 'three @字義 bridge question beast fork card find fix at74_09 mob star link',
  /* 75 */ 'core ward fork ~錯 white book pen spot memory at75_09 at75_10 heart card @信 seal find mist',
  /* 76 */ 'seal book team one gear copy wait tick dim key ~錯 question mark link small+card',
  /* 77 */ 'pen white @墨球 cut at77_04 sound spot at77_07 at77_08 four @墨球 say yes dim sky seal foot heart jump',
  /* 78 */ 'towers sun bell fix @字形 @字音 @字義 tool pen key @辰辰 gear copy old spot @不准寫錯 dim pen @勇 @信 @友 star love',
  /* 79 */ 'photo open memory at79_03 at79_04 hint team @畫蛇添足 @齊心協力 @認 @勇 wait @墨球 photo mark team star heart link',
  /* 80 */ 'mail bell gate fade at80_04 at80_05 @雲海城 @成語 at80_08 open+sky at80_10 fish heart book foot sky six mist echo finish final start',
];
function gesture(code,i,n){
  if(!/^[@~]/.test(code)){
    if(!poses[code])throw Error('Unknown gesture '+code);
    return poses[code]
  }
  const word=code.slice(1),x=word.length>2?100:[39,101,161][(n+i)%3];
  const color=/^[火炎勇]$/.test(word)?'r':/^[水流河冰冫氵]$/.test(word)?'b':
    /^[木枝林根森]$/.test(word)?'g':'a';
  return (code.startsWith('@')?'tiles ':'blank ')+x+' 24 '+word+' '+color
}
window.guoziScore=function(canvas,n,cues,count,labels=[]){
  const c=canvas.getContext('2d'),{cue,ambient}=paint(c),H=134;
  const light=n===24?'wood':n>=41&&n<=76||[8,9,13,16,19,35,39,40,80].includes(n)?'night':'gold';
  const fields=score[n].split(' ').map((code,i)=>code.split('+').map(k=>gesture(k,i,n)).join('|'));
  if(fields.length!==count)throw Error('Guozi story cue mismatch on page '+n);
  // Narrated choices share one visual treatment, irrespective of the answer.
  for(let i=count;i<cues.length;i++){
    const id=labels[i];
    if(id)fields.push('tiles 172 24 '+id+' b|wave 154 23 12 180');
    else fields.push(i===count?'crest 26 24 12':'ink 27 23 ？ 17|gateway 27 23 15 15 b')
  }
  const actions=fields.flatMap((field,i)=>field.split('|').map(row=>{
    const parts=row.split(' ');
    const delay=parts[0][0]==='.'?+parts.shift():0;
    const [name,x,y,...params]=parts;
    const [,from,to]=cues[i];
    const start=(from+(to-from)*delay)/100;
    const stop=(cues[i+1]?.[1]??to+10)/100;
    const duration=Math.max(.32,stop-start+.14);
    const args=params.map(v=>Object.hasOwn(tint,v)?tint[v]:isNaN(+v)?v:+v);
    return {i,name,x:+x,y:+y,args,start,duration}
  }));
  const draw=t=>{
    c.setTransform(canvas.width/200,0,0,canvas.height/H,0,0);
    c.clearRect(0,0,200,H);c.lineCap='round';c.lineJoin='round';
    ambient(light,t,n,H);
    for(const {start,duration,name,x,y,args} of actions){
      const elapsed=t-start;
      if(elapsed<0||elapsed>=duration)continue;
      const u=elapsed/duration;
      c.save();c.translate(x,y);c.globalAlpha=fade(u,Math.min(.18,.28/duration));
      cue(name,elapsed,u,args);c.restore()
    }
  };
  draw.actions=actions;
  return draw
};
})();
