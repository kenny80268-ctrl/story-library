// 國字咒術師 · 第二季沿用第一季的繪圖與動作，用每句朗讀事件對時。
(()=>{
'use strict';
const {sin,cos,PI,abs}=Math, turn=2*PI, gold='#ffcc54', pale='#fff6cc', blue='#80eaff',
      pink='#ff92cd', green='#b3fc94', ink='#60382e', red='#e65033', white='#ffffff';
const tint={v:'#cf8bff',a:gold,b:blue,p:pink,g:green,r:'#ff704f',w:white,s:'#b6bfcd'};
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
          const x=rand(4+i)*185,y=-(100*u+rand(i)*100)%100;
          const h=5+4*rand(i);line([x,y+h,x,y],blue,.72);dot(x,y,1.3,white)
        }break
      }
      default:throw Error('Unknown Guozi action '+name)
    }
  }
  return {cue,ambient}
}
// Cues are grouped by page below. Each word names one gesture, + layers
// gestures, @ shows a spell, ~ fades ink. Stage coordinates are 200 x 134.
const poses={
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
// Poses belong to the illustrations, not a generic decorative cycle.
// The first pose previews silently, the rest are selected by the spoken line.
Object.assign(poses,{
 letter:'mail 26 111 143 -9 19 1.45',hiccup:'moko 116 113 54 1 1|.24 wave 161 104 18 176',
 wings:'pegasus 33 105', flock:'chick 16 115 105|.18 chick 32 114 118|.33 pup 62 113 114',
 thread:'sew 17 111', river:'sail 23 114 1',uphill:'sail 23 114 -1',
 storm:'storm 99 32',bloom:'bloom 168 104',rainup:'upRain 8 123',
 answer:'mail 171 106 -139 -6 28 1.35',sixth:'bell 167 21 2|dots 58 104 6 a 16',
 nib:'write 35 106 71 a|.35 spark 100 109 18 a',paperhorse:'pegasus 32 111|spark 163 98 18 a',
 golden:'fish 25 110 145 -3 17|spark 166 109 18 a',collapse:'blank 99 22 成語 a',
 whistle:'moko 30 110 40 1|.24 wave 69 99 18 0',stormglass:'storm 95 96|flash 167 16 8 a'
});
const plan=[
 'wings letter towers',
 // 1
 'letter hiccup bell seven', 'hiccup fish four note', 'team book mark moko', 'open doorStep go start', 'nib map east tool',
 'wings four @天馬行空 yes', 'wings roll arc beam','flock jump paw four','flock @雞飛狗跳 moko pen','copy find four speech',
 // 2
 'whistle team sad heart','network voice call towers','towers gear paper book','four fork cut note','gear bloom four alarm',
 'flock note voice free','paw four yes happy','sixth clockwork down run','time find note surprise','snake wave question splash',
 // 3
 'snake spin west spot','snake @杯弓蛇影 fade yes','photo find jump fish','echo find water question','water @井底之蛙 towers mist',
 'map find boat towers','map jump line down','card key speech jump','river gear four towers','letter find pen note',
 // 4
 'gear team spin burst','uphill @逆水行舟 water towers','tool gear @畫蛇添足 fix','river voice bloom tideway','bloom river memory love',
 'letter call sad copy','card boat moko ticketing','card two spot gate','river mist wings beam','moon boat flood voice',
 // 5
 'river water three moko','uphill letter voice splash','thread gear star echo','rainup bridge star water','spark @海底撈針 four moko',
 'flash memory wait star','jump link soft mist','roll thread photo heart','photo wings memory spot','thread gear sad call',
 // 6
 'spin voice memory heart','call @一事無成 love happy','bloom river answer heart','fork four bloom question','find spot thread question',
 'thread note @斷章取義 cut','time boat wings go','storm network spin alarm','key card map team','wings fork love happy',
 // 7
 'wings storm west voice','stormglass voice wait wings','storm towers wow question','bloom sound soft love','thread heart towers link',
 'wings fade tear love','time wings wait heart','wings @逗號 heart fade','gear four bloom thread','voice soft wait love',
 // 8
 'bloom wave wait happy','sixth snake stormglass light','bloom love network link','thread @齊心協力 fish towers','mail star soft wait',
 'answer bell time love','paperhorse nib star happy','letter jump gate open','photo moko wings team','golden nib @如願以償 finish'
];
Object.assign(poses,{wave:poses.say,doorStep:poses.down,clockwork:poses.time,tideway:poses.water,ticketing:poses.note,flood:poses.water,burst:poses.yes});
const special=[
 [/雞飛狗跳|母雞|隻雞/,'flock'],[/金色信封|寄信|信封|回信/,'letter'],[/扯掉|一根針|金針|聽針|縫合/,'thread'],
 [/紙馬/,'paperhorse'],[/白馬|飛馬|翅膀|鬃毛|匹馬/,'wings'],[/開花|橘花|花苞|花朵/,'bloom'],
 [/風暴|漩渦|吹走|龍捲/,'storm'],[/紙船|艘船|船頭/,'river'],[/魚乾/,'golden'],[/四點|四顆|亮了四下/,'four'],
 [/第七聲/,'seven'],[/噹|鐘聲/,'bell'],[/雨珠|雨滴|下雨/,'rainup'],[/拍照|合照|照片/,'photo'],[/紙票|船票/,'card'],
 [/知道|找到|發現|放大鏡/,'find'],[/開門|大門|金色門扇/,'open'],[/阿嬤|溫暖/,'love'],[/唱歌|聲音/,'voice'],
 [/紙帶/,'note'],[/怎麼|嗎？|呢？/,'question'],[/墨球/,'moko'],[/藍蛇|黑蛇|蛇影/,'snake']
];
const decode=code=>code.split('|').map(str=>{
  const parts=str.split(' '),wait=parts[0].startsWith('.')?+parts.shift():0;
  const [name,x,y,...p]=parts;
  return {wait,name,x:+x,y:+y,args:p.map(v=>Object.hasOwn(tint,v)?tint[v]:isNaN(+v)?v:+v)}
});
window.cloudScore=function(canvas,n,word,lines){
 const c=canvas.getContext('2d');if(!c)return null;
 const {cue,ambient}=paint(c), W=200,H=W*canvas.height/canvas.width;
 const theme=n>=39&&n<=75?'night':'gold',beats=plan[n].split(' ');
 const timeline=lines.map(({text,choice,question},i)=>{
   if(choice)return decode('tiles 171 22 '+choice+' b|wave 154 23 12 180');
   if(question)return decode(poses.question);
   const match=special.find(([pattern])=>pattern.test(text));
   const name=i===0?beats[0]:word&&text.includes(word)?'@'+word:match?match[1]:beats[i%beats.length];
   return decode(name[0]==='@'?'tiles 100 22 '+name.slice(1)+' a':poses[name])
 });
 const idle=beats.map(b=>decode(b[0]==='@'?'tiles 100 22 '+b.slice(1)+' a':poses[b]));
 function draw(t,i,elapsed,seconds){
   const isIdle=i<0;
   const s=isIdle?t/3.45:elapsed/seconds;
   const actions=isIdle?idle[Math.floor(s)%idle.length]:timeline[i];
   const t0=isIdle?t%3.45:elapsed,span=isIdle?3.45:seconds;
   const u=s%1,scale=canvas.width/W,sz=Math.min(1,H/130);
   c.setTransform(scale,0,0,scale,0,0);
   c.clearRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';ambient(theme,t,n,H);
   for(const a of actions){
     if(u<a.wait)continue;
     const pos=(u-a.wait)/(1-a.wait);
     const dist=a.y>67?H-(134-a.y)*sz:a.y*sz;
     const y=a.name==='upRain'?H-5:dist;
     const wide=/^(mail|pegasus|sew|sail|chick|pup|fish|upRain)$/.test(a.name);
     const left=wide&&sz<1?100+(a.x-100)*sz:a.x;
     c.save();c.translate(left,y);c.scale(sz,sz);
     c.globalAlpha=fade(pos,Math.min(.16,.24/span));
     cue(a.name,t0-a.wait*span,pos,a.args);c.restore()
   }
 }
 return draw
};
})();
