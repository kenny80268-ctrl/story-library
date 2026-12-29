// 霧鎮怪奇事件簿 · original audio is the sole clock, including after seeks.
(()=>{
'use strict';
const {sin,cos,PI,abs}=Math, turn=2*PI, gold='#ffcc54', pale='#fff6cc', blue='#80eaff',
      pink='#ff92cd', green='#b3fc94', ink='#60382e', red='#e65033', white='#ffffff';
const tint={a:gold,b:blue,p:pink,g:green,r:'#ff704f',w:white,s:'#b6bfcd'};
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
  // Keep diagrams uncluttered so the viewer can compare the original clues.
  function ambient(light,t,n,H){
    const cool=light==='night'||light==='chart';
    for(let i=0;i<(light==='chart'?7:16);i++){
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
      case 'flower':
        c.rotate(t*1.7);
        for(let i=0;i<7;i++){
          c.rotate(turn/7);const r=a*smooth(u*2.1-i*.095);
          if(r>0)oval(0,-r*.53,r*.23,r*.55,i%2?'#168bcc':'#83eaff',pale,.68)
        }
        dot(0,0,a*.25,gold);twinkle(0,0,4);break;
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
      // The old badge has six spokes. On the copy only the upper right is missing.
      case 'erase':case 'trace':{
        const erasing=name==='erase', R=erasing?a:b;
        oval(0,0,R*1.28,R*1.28,'#15396244',blue,.64);
        for(let i=0;i<6;i++){
          const f=erasing?(i===5?1-v:1):i<a?smooth(1.32*a*u-i):0;
          const z=PI*i/3,X=R*f*sin(z),Y=-R*f*cos(z);
          if(f){line([0,0,X,Y],'#3687ffb3',2.9);line([0,0,X,Y],blue,1.22)}
          if(f>0&&f<1)twinkle(X,Y,3.3)
        }
        halo(0,0,R*.62,blue,.75);break
      }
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
      case 'tail':
        c.scale(a,1);c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(16,0,14+10*sin(t*4),-25,21+10*sin(t*4),-22);
        shape(null,pale,4.7);shape(null,'#162036',3.6);break;
      case 'hat':{
        const k=args[0]||1;c.scale(k,k);c.rotate(-.22+.18*v);
        c.translate(0,4-6*v);
        oval(0,5,14,3,'#3b4355',pale,.66);
        line([-9,4,-7,-7,-2,-9,3,-8,7,-9,10,4,-9,4],pale,.65,'#626b7c');
        line([-8,1,9,1],'#293342',2.9);twinkle(7,1,3.4);break
      }
      case 'shade':{
        const dx=h===2?a*(v-.5)*1.8:a*.34;
        c.globalAlpha*=h===1?1-v:.86;
        c.rotate(-Math.atan2(dx,abs(a)));c.scale(1,Math.sign(a));
        const L=abs(a)*(h===2?.56+.43*abs(v-.5):.87);
        line([-3,0,0,L*.37,4,0],'#151a38',2.45);
        line([-5,L*.5,0,L*.64,6,L*.44],'#1a1d36',2.4);
        oval(0,L*.51,3.9,L*.28,'#151a38');oval(0,L*.87,3.6,4.3,'#141b33',blue,.44);break
      }
      case 'rim':
        for(let j=0;j<3;j++){
          const f=(j/3+u*1.2)%1;
          c.save();c.globalAlpha*=1-f;oval(0,0,a*f,a*f*.29,null,blue,1.26);
          twinkle(a*f*cos(f*turn),a*f*.29*sin(f*turn),3);c.restore()
        }break;
      case 'rain':
        for(let j=0;j<19;j++){
          const f=(u+rand(j))%1;c.save();c.globalAlpha*=fade(f);
          droplet(a*(rand(26+j)-.5),-b*f,1.62);c.restore()
        }break;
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
      case 'train':
        c.translate(v*a,0);
        for(let i=1;i<4;i++)oval(8-i*5,6,2.75,2.75,'#193047',pale,.7,0);
        line([-13,4,-13,-9,-3,-9,-3,-4,5,-4,5,-10,9,-10,8,-4,11,-3,12,4,-13,4],pale,.72,'#16324d');
        c.fillStyle=gold;c.fillRect(-11,-7,5,4);line([-8,6+1.2*sin(t*10),3,6+1.2*sin(t*10)],gold,.92);
        beam(12,0,27,0,5,gold,.68);
        for(let j=0;j<7;j++){
          const z=(j/7+t*.84)%1;halo(7-z*20,-11-z*8,3+z*7,white,.69*(1-z))
        }break;
      case 'circle':{
        let X,Y;const p=[];
        for(let j=0;j<=50;j++){
          const z=turn*v*j/50;X=a*cos(z)*(1+.08*sin(5*z));Y=a*sin(z)*.82;p.push(X,Y)
        }
        line(p,blue,1.52);twinkle(X,Y,3);break
      }
      case 'apple':
        c.rotate(.2*sin(t*3));
        for(let j of [-1,1])oval(j*3,0,6,8,'#e44934',pale,.46,-.23*j);
        line([0,-6,2,-12],ink,1.36);leaf(1,-9,7,1.36);twinkle(-5,-3,3.3);break;
      case 'cake':
        c.translate(0,-3*sin(PI*u));
        oval(0,2,11,6,'#9b4427',pale,.76);oval(0,-1,11,5.2,'#ffc366',ink,.75);
        oval(0,-1,8,3.7,'#c87b34');twinkle(-6,-3,3);break;
      case 'face':case 'freeze':
        oval(0,0,a,a,'#13283fbb',pale,.9);
        for(let j=0;j<12;j++){
          c.rotate(turn/12);line([0,a*.82,0,a*.95],gold,.75)
        }
        if(name==='freeze'){
          line([0,0,0,args[1]===0?-a*.6:a*.57],gold,1.22);
          c.rotate(-1.07*(1-smooth(u*2.2)));line([0,0,0,-a*.83],white,1.12);dot(0,0,1.24,gold)
        }else twinkle(0,0,a*v*.7);
        break;

      // Keep the unsolved upper-right spoke dark. The final page lights
      // only that segment, following the printed line in the illustration.
      case 'spokes': {
        const radius=a,mode=b,angles=[0,2,3,4,5,1];
        if(mode!==4)oval(0,0,radius,radius,mode===0||mode===1?'#0b294fea':null,blue,.75);
        for(let k=0;k<6;k++){
          if(mode===4&&k!==5)continue;
          if(k===5&&mode!==1&&mode!==4&&mode!==6)continue;
          const angle=angles[k]*PI/3;
          const f=(mode===4?smooth(2*u):(mode===1||mode===2)&&k<5?1:mode===1?smooth(1.55*u):smooth(10*u-k))*(mode===1&&k===5?.62:1);
          if(!f)continue;
          const X=.832*radius*f*sin(angle),Y=-.832*radius*f*cos(angle);
          line([0,0,X,Y],'#2d96fcac',2.35);line([0,0,X,Y],mode===4?white:blue,.9);
          if(f<1&&mode!==1)halo(X,Y,2.6,blue,.84);
          if(mode===4){halo(X,Y,6,blue,.86);twinkle(X,Y,3*pulse,white)}
        }
        break
      }
      case 'locus': {
        // Soft edge light for objects carrying information, leaving the face clear.
        const ry=b||a;
        c.beginPath();c.ellipse(0,0,a,ry,h||0,0,turn);shape(null,'#76532a99',1.75);
        c.beginPath();c.ellipse(0,0,a,ry,h||0,0,turn);shape(null,pale,.66);
        const z=turn*u;halo(cos(z)*a,sin(z)*ry,4,gold,.89);break
      }
      case 'badge':{
        c.translate(0,2*sin(turn*u));c.rotate(-.08);
        c.fillStyle='#a82829';c.fillRect(-13,-10,26,20);
        line([-10,-5,10,-5,9,4,0,8,-9,4,-10,-5],gold,.6,'#c3452e');
        line([-11,-5,0,0,11,-5],pale,.83);dot(0,-2,1.6,gold);
        halo(0,-2,8,gold,.75*pulse);break
      }
      case 'fish':{
        c.rotate(-.25+.18*sin(t*4));c.scale(.6+.4*v,.6+.4*v);
        line([-5,0,-15,-6,-13,0,-15,6,-5,0],ink,.8,'#db853c');
        oval(2,0,10,5,'#e9ad55',ink,.83);
        for(let j=0;j<3;j++)line([j*3-5,-2,j*3-3,2],'#934a23',.75);
        dot(8,-1,1.1,ink);twinkle(1,-6,3,pale);break
      }
      case 'kitten':{
        c.scale(a,a);c.rotate(.09*sin(6*u));
        line([-8,-2,-10,-12,-3,-8,3,-8,10,-12,8,-2],pale,.9,'#0f1628');
        oval(0,0,10,8,'#101629');line([-6,7,0,8,6,7],red,1.8);dot(0,9,1.8,gold);
        for(let dir of [-1,1]){
          oval(dir*4,-1,1.4,2.1,gold);
          for(let h of [0,2])line([dir*6,h,dir*13,h*1.8-1],pale,.47)
        }
        dot(0,2,.83,pink);break
      }
      case 'point':{
        const x=a*smooth(u*2),y=b*smooth(u*2);c.translate(x,y);
        line([-18,-3,-13,-3,-8,-7,-6,-6,-8,-3,1,-3,2,-1,1,0,-5,0,-5,4,-8,6,-14,5,-18,5,-18,-3],ink,.55,'#ffd7a2');
        c.fillStyle='#525970';c.fillRect(-20,-4,6,10);twinkle(4,-1,3*pulse,gold);break
      }
      case 'talkie':
        line([-5,0,-5,-18],ink,2.4);line([-5,0,-5,-18],pale,1.15);
        c.fillStyle='#172e42';c.fillRect(-8,-10,16,21);
        c.strokeStyle=gold;c.lineWidth=.86;c.strokeRect(-8,-10,16,21);
        c.fillStyle=blue;c.fillRect(-5,-7,10,5);
        for(let j=0;j<3;j++)line([-4,1+j*2.4,4,1+j*2.4],'#bddae5',.74);
        halo(4,-5,6,blue,pulse);break;
      case 'slips':
        for(const dir of [-1,1]){
          c.save();c.translate(dir*(5+v*9),0);c.rotate(dir*.12);
          c.fillStyle='#ffecbb';c.strokeStyle=ink;c.lineWidth=.75;
          c.fillRect(-10,-12,20,24);c.strokeRect(-10,-12,20,24);
          for(let j=0;j<4;j++)line([-7,-7+j*4,5+j%3,-7+j*4],'#814421',.67);
          twinkle(5,8,3,blue);c.restore()
        }
        break;
      case 'station':
        c.rotate(-.07);c.textAlign='center';c.textBaseline='middle';c.font='900 6.1px "PingFang TC","Microsoft JhengHei",sans-serif';
        c.fillStyle='#66321a';c.fillText('回憶站',0,0);twinkle(-9+v*18,3,2);break;
      case 'shards':
        for(let j=0;j<5;j++){
          const x=(j-2)*10,f=b===1?1:smooth(u*7-j);
          halo(x,0,8,blue,.9*pulse*f);
          line([x,-4,x+3,0,x,4,x-3,0,x,-4],pale,.5,f>.55?'#77eeff':'#173352');
        }break;
      case 'mistwall':
        for(let j=-2;j<=2;j++){
          const X=j*1.24,offset=4*sin(t*4+j);
          line([X,-42,X,42],'#63c5ff55',1.25);halo(X,offset+34-69*((u+rand(31+j))%1),4,blue,.75)
        }break;
      case 'bake':
        c.save();c.translate(v*a,v*b);c.rotate(-.13);
        line([-11,-6,11,-6,11,6,-11,6,-11,-6],ink,.54,'#488bd0');
        line([-11,-6,0,1,11,-6],'#162952',.64);c.restore();break;
      default:throw Error('Unknown Mist action '+name)
    }
  }
  return {cue,ambient}
}
// Each row starts with the light setting. Then one field per spoken phrase,
// in audio order. Use | for simultaneous gestures and .fraction for delayed
// entrances within the same phrase. Positions use a 200 x 100 stage (200 x
// 200 on a chapter opener), relative to the reader's original crop.
const scenes={
// 第一部　霧鎮的祕密時鐘
4:'amber;fog 135 138 96 90;lamp 86 144 92 -86 28|glow 110 71 14;bell 94 34 5;trace 109 70 6 9|trace 143 65 6 10|trace 180 58 6 11',
5:'amber;mist 84 80 38 64;steps 10 82 4 10 -4;locus 111 27 18;bell 32 21 6;lamp 162 18 12 53 25;wave 103 26 12 150;bell 38 16 5;locus 71 63 7.7;locus 71 63 7.7|spark 71 63 10;locus 111 27 19;locus 179 54 12 6;locus 71 63 7.7|locus 111 27 19|locus 179 54 12 6;mist 175 86 21 15;arc 160 77 10 2;wave 42 82 12 -23;wave 33 79 16 155;paw 108 95 4 9 -8|glow 135 67 5;mail 138 81 -39 2 10 .8;book 168 74;signal 139 69 3;wave 144 42 14 140;hat 30 41|gear 34 66 9;write 158 72 25;lens 33 44 10',
6:'chart;book 32 24;heart 76 39 5;paw 32 89 5 12 -2;wave 39 66 12 -70;steps 19 72 3 6 -6;ink 77 49 !;ink 87 43 ？;sweep 104 83 65 -83 1.3;bell 24 16 1 .8;clock 45 20 10 .6;steps 16 76 4 1 -14;fog 35 73 34 35;lamp 100 16 -44 39 28;moon 79 23 8;flash 100 23 8|sun 121 23 9;write 82 76 36;moon 30 53 8|ripples 30 68 19;travel 52 52 44 -4 15;gateway 114 51 10 17;mail 184 16 -35 35 6 .75;sun 145 51 10;trace 55 51 6 12;trace 145 51 5 12;line 65 43 68 15 r;path 34 19 128 2 7;ping 40 19 7;dots 100 21 2 b 58;paw 23 88 4 13 0;lens 153 44 10',
7:'night;glow 84 87 8 b|glow 94 80 8;rim 84 87 10;ping 94 78 6;line 114 63 -19 14;key 96 76 .85|moon 73 10 8;hat 34 29;paw 71 82 4 -12 -2;steps 157 85 4 9 -10;ticket 183 37 -30 18 9 .8;flash 164 25 8;key 161 38 .8;ink 30 39 12;write 17 54 25;book 37 60;lamp 111 65 -36 -49 11;lamp 75 16 80 23 10 b;sun 155 39 10|key 155 47 .78;tail 58 72 -1;tail 159 80 1;write 152 84 31',
8:'chart;dots 40 51 3 a 60;key 31 38 .74;wave 163 52 20 -151;ink 184 30 !;arc 160 51 14 2;bell 22 18 2 .7;wave 40 53 26 -15;paw 84 88 4 11 -2;ink 130 48 ？;dots 90 31 3 b;key 40 51 .7|key 100 51 .7|key 160 51 .7;glow 39 51 16 b;spark 100 51 16;ping 160 52 13;glow 100 79 12;glow 160 79 12;trace 100 51 6 12;mail 174 20 -19 41 0 .6;wave 94 88 21 -100;clock 121 22 9 .45;lens 100 48 13;wave 58 47 16 -7;trace 100 51 6 12;arc 41 51 16 2;arc 100 51 16 2;arc 160 51 16 2;signal 40 52 1|.28 signal 100 52 1|.58 signal 160 52 1;door 100 52 18;glow 104 48 19;fog 163 68 43 37',
9:'amber;clock 145 11 11 .12;book 37 54;wave 114 28 14 158;bell 165 21 2;bud 166 66 18;travel 125 57 51 -1 23;fog 37 66 46 56;clock 29 38 13 1.3;freeze 29 38 13;wave 121 58 17 55;trace 122 56 5 10;freeze 172 49 13;lens 122 55 12;hat 26 38;wave 96 58 11 -48;wave 77 39 11 12;ink 34 31 ？;travel 122 57 44 18 8 b;trace 166 75 5 8;arc 122 56 12 1;dots 106 77 3 b;ping 122 57 11;gear 122 56 13;bell 160 17 3;clock 47 68 9 1',
10:'chart;fog 104 58 165 31;dots 68 22 6 a 13;ping 40 51 15 b;wave 26 49 9 180;trace 40 51 6 12;trace 100 51 5 12;line 100 51 11 -6 r;glow 159 52 19;gear 76 21 9;book 126 27;bell 132 41 1 .87;paw 123 67 1 0 0;wave 152 57 15 180;lens 131 59 9;paw 177 69 2 -6 -6;signal 40 51 1 b;fog 100 72 24 29;dots 147 74 3 b;trace 40 51 6 12|trace 100 51 5 12;travel 41 49 58 0 15 b;glow 40 51 15 b;lens 102 47 11',
11:'amber;sun 129 17 9;mist 119 75 34 33;wave 74 56 11 36;bake 142 55 -23 17;locus 119 74 25 8;glow 152 63 7;wave 70 82 12 166;wave 145 54 11 163;glow 119 72 12 b;moon 32 23 10;shade 35 73 22 1;trace 119 72 6 7;write 20 54 28;drip 102 41 16;ink 30 37 ？;leaf 28 44 13;wave 165 28 14 150;dots 157 43 3 b;wave 161 35 16 130;apple 164 61;sun 169 27 9;shade 165 76 22 1;paw 133 68 2 -10 1;travel 182 41 5 -27 8',
// 第二部　沒有影子的森林
12:'wood;leaf 47 44 19;lamp 161 22 -42 103 38 b;shade 119 124 -42 1|steps 128 114 4 9 -15;paw 162 144 4 6 -14|glow 155 53 17 b',
13:'amber;steps 53 79 4 13 -7;apple 118 26;shade 91 54 24 0;rim 125 68 18;wave 122 14 11 151;ink 158 31 ？;mail 24 63 22 -22 6 .8;heart 85 39 5;photo 31 48;photo 31 48|shade 31 48 8 0;wave 97 29 10 120;shade 84 54 22 1;fog 103 41 34 21;glow 99 72 10 b;shade 171 42 25 0|shade 180 38 25 0;steps 174 54 4 -8 9;mist 172 61 28 45;ink 110 77 ？;lamp 64 74 69 -6 10;lens 125 68 10;fog 147 86 68 32',
14:'chart;ping 41 51 16|ping 99 51 16;path 41 57 23 -30 6;path 103 55 33 15 8;paw 19 67 4 11 -10;lens 102 49 11;line 40 46 62 9 b;ink 97 71 ！;travel 39 64 121 -11 23;rim 152 59 8;leaf 155 50 9;locus 168 53 5 7;write 141 69 30;gateway 158 51 18 14;glow 163 51 12;mail 190 15 -23 27 6 .7;shade 158 55 20 1;path 168 55 -66 -4 21;ink 80 20 ？;trace 41 51 6 15;spokes 100 51 15 0;book 127 65;ping 40 51 16 b|ping 100 51 16 b;wave 122 47 12 -45;moon 155 25 8;ripples 157 59 19;steps 116 71 4 12 -6',
15:'night;rim 100 56 32;glow 82 42 9;rim 89 81 26|rim 120 68 12;shade 100 60 32 0;wave 73 21 11 177;fog 41 57 30 43;line 86 83 15 -19 b;gem 101 63 8;lamp 101 63 45 -26 10|lamp 101 63 -50 -17 7 b;signal 104 63 2 b;wave 117 38 10 162;bell 167 24 3;shade 120 49 -35 2;shade 120 49 22 1;lamp 76 42 43 -6 12;rim 120 62 14;shade 93 58 28 0;travel 95 79 66 -61 5 b;ink 42 24 ？;fog 92 94 67 30;heart 100 81 6',
16:'chart;gateway 95 53 21 17;shade 95 60 10 0;trace 40 51 5 9;bell 40 35 2 .68;travel 95 57 -54 -5 7 b;wave 127 68 19 -150;arc 95 53 12 1;gateway 98 54 15 16;dots 123 71 3 a 20;line 143 71 23 0;line 143 71 -23 0;line 143 71 0 -23;lamp 40 51 101 19 15;shade 94 60 17 0|shade 98 60 13 0;fog 98 69 40 30;glow 40 51 22;ink 160 51 ？;lamp 40 51 56 3 11;sweep 40 51 57 0 .6 12;shade 96 60 25 2;path 40 51 53 4 13;signal 40 51 1;dial 95 53 17;wave 159 50 16 165;ink 126 43 ！;crack 38 45 5 14',
17:'wood;steps 165 31 3 -10 14;crack 96 49 7 14;shade 134 77 20 1;paw 103 85 3 -10 2;wave 94 85 10 -145;wave 120 26 13 149;leaf 151 39 14;hat 31 34|travel 29 45 73 10 13;glow 101 56 23;gateway 101 56 10 15;shade 152 73 19 0;line 41 56 61 0;trace 101 56 6 10;trace 41 56 5 10;line 123 61 -17 -4;moon 33 18 9|lamp 36 19 64 37 7 b;lamp 101 56 67 20 9 b|bell 168 66 1 .76;ping 102 56 23 b;fog 101 24 127 30;ink 80 23 ！',
18:'chart;lamp 40 51 60 0 10 b;glow 41 51 16;trace 100 51 6 11;travel 36 50 64 1 1 b;lamp 100 51 -60 1 8 b;lamp 100 51 63 -25 6;shade 107 62 25 0;line 101 61 -23 -1;shade 107 62 25 2;dial 100 51 13;lamp 41 51 59 0 8 b|lamp 100 51 60 0 8;bell 160 40 1 1.18;shade 45 51 14 1;burst 100 51 30 b;travel 102 50 67 23 15 b;paw 122 73 2 14 -6;shade 135 64 14 2;heart 158 49 7;tail 175 74 -1;smile 68 53 .79;signal 100 51 3 b',
19:'amber;glow 86 15 19;apple 24 56;slips 32 51;mail 26 48 10 1 7 .79|shade 157 31 29 1;heart 108 41 5;slips 163 35|.38 ink 164 35 ！ 9;shade 109 64 29 0;gem 79 60 7;locus 130 80 18 16 -.12;ping 121 82 5;locus 129 76 4.6;wave 121 77 10 146;write 149 52 28;gem 144 67 5|lamp 144 67 -15 12 6 b;write 148 58 35;ink 166 55 12:03 11;paw 94 87 4 12 -3;dots 79 64 3 b 5;write 147 69 35;line 147 57 33 0 r;spokes 165 40 12 0;ink 29 27 ！;ink 35 33 ？;lamp 79 60 51 20 13 b;write 149 57 28;wave 60 47 13 -148;bell 95 88 1 .55;heart 86 77 5',
// 第三部　午夜十二點的教室
20:'night;moon 77 39 12;clock 134 35 7 .99|glow 154 69 20;write 121 95 44;lamp 152 145 -61 38 22|paw 88 176 4 17 -4',
21:'amber;fog 154 82 71 49;lamp 141 10 -26 34 24;wave 45 39 14 0;paw 146 77 3 -10 1;hat 163 42 .7;gear 167 41 12;book 97 84;ink 98 83 13;locus 111 52 24 15 .13;glow 100 78 10 b;heart 99 80 5;clock 173 27 10 -2;ink 167 34 九歲 9;ink 167 46 三年級 9;train 162 59 23|fog 175 69 28 20;steps 164 85 4 9 -9;line 110 70 -8 22;write 114 79 19;ink 118 83 13 12;ping 119 82 7;lamp 130 69 -21 12 7 b;signal 132 88 1 b;wave 127 68 13 -150;dots 154 58 3;mist 162 65 24 22;travel 111 50 -53 30 7;moon 27 19 9',
22:'chart;freeze 40 51 15 0;lamp 95 13 7 42 22;fog 90 71 109 26;glow 100 51 18 w;write 82 57 31;write 83 70 36;ping 160 51 15;shade 150 63 24 1;dial 40 51 11;glow 43 41 9 b;wave 41 52 19 -24;paw 55 72 3 14 -2;write 75 49 45 s;line 77 55 44 1 r;write 75 65 45 b;line 77 71 44 -1 b;ink 100 37 ≠;spokes 76 52 13 0;spokes 76 52 13 0|ping 124 52 13 b;spokes 76 52 13 2|spokes 124 52 13 1;dots 85 22 3;book 101 52;travel 41 40 120 0 16;shade 88 29 42 2;sweep 100 88 59 -89 1.6 18;fog 99 73 55 46',
23:'night;glow 135 27 17 b;paw 104 60 4 9 -9;steps 59 88 4 12 -9;wave 136 30 19 152;wave 135 29 14 198;ping 135 30 15 b;sun 171 25 9;shade 141 65 -24 0;wave 134 30 21 124;gem 107 61 7;lamp 107 61 27 -33 17 b;spark 111 56 15 b;wave 134 30 17 -169;ink 153 17 ！;gateway 127 40 23 34;wave 79 46 14 -16;ink 96 31 ？;arc 163 56 12 2;wave 136 30 16 146;circle 162 53 14;line 129 52 28 -4 b;burst 129 33 20 b|heart 110 53 6',
24:'chart;book 69 46;write 27 54 28 w;write 87 54 28 b;write 147 54 28 s;door 100 50 18;glow 100 51 17;line 29 55 24 0;clock 40 51 12 .57;wave 40 51 18 -12;sweep 157 51 53 174 .34 11;line 145 57 29 -12 r;trace 99 51 5 15;bell 129 31 1 .8;paw 71 66 3 13 -7;gem 73 47 8;ink 126 39 ！;arc 159 51 15 3;travel 160 51 -61 0 14;wave 35 69 17 -35;wave 64 48 12 -29;bell 128 22 2',
25:'amber;bell 30 27 1;gateway 163 53 13 18;trace 78 16 6 11;bell 98 51 1 .68;rim 82 64 30;wave 98 54 20 -40;lamp 67 63 11 -47 11 b;glow 114 55 12;heart 74 74 7;travel 15 32 63 16 13;trace 166 42 5 10|travel 139 31 28 12 5 b;arc 165 42 12 1;dial 165 42 10;glow 165 42 12;heart 99 58 5;wave 97 43 12 9;fish 24 50 19 -7 6|.2 fish 20 69 23 -5 9|.4 fish 22 87 24 -6 8;wave 122 46 10 168;write 145 60 36;ink 164 50 未來不是命令 9;door 169 66 11;gem 168 61 9',
26:'chart;glow 100 51 16 b;travel 100 51 -59 0 13 b;lamp 40 51 120 0 9 b|lamp 100 51 60 0 10 b;ticket 112 18 49 34 6 .92;ping 156 51 10;write 164 57 10;arc 41 51 15 2;write 147 55 27;glow 160 50 15;paw 126 71 3 13 -9;wave 151 55 13 151;train 92 35 71;wave 160 51 22 175;book 79 40;photo 121 45;ticket 161 51 -54 -8 16;wave 46 42 16 -31;signal 160 51 1;train 25 70 146;fog 156 75 77 49',
27:'amber;wave 42 71 13 -32;gateway 31 42 17 22;hat 31 25;gem 39 36 7;heart 37 51 6;ink 95 25 ？;clock 31 48 12 -.65;photo 33 51;mist 149 53 29 24;rim 141 56 9;spark 41 66 10;write 63 95 32;leaf 75 95 10;spokes 38 36 10 0|line 41 42 35 50 b;hat 34 33;wave 123 25 12 133;ink 165 48 12;train 30 22 22;locus 96 68 25 10 -.075;glow 106 68 15;spark 108 67 10;station 107 68;mist 121 45 29 38|wave 122 23 20 128;signal 138 66 1;wave 160 32 14 140',
// 第四部　不存在的第十三號月台
28:'night;glow 89 15 26;ink 110 82 13 16|mist 149 134 44 52;lamp 166 87 -83 40 23|mist 160 60 36 56;ticket 154 110 -76 51 20 1.1',
29:'amber;steps 25 79 4 10 -5;book 93 57;ink 86 78 12 10;trace 92 60 6 8;wave 80 47 13 160;mist 184 47 25 24;ink 100 86 12:13 10;bell 73 14 1 .74;locus 115 8 22 6|travel 97 9 36 0 5;door 166 42 17|fog 173 70 52 42;mist 181 33 19 27|signal 186 41 1;locus 18 43 13 16;paw 74 91 3 12 -4;locus 95 59 10 5 -.13;arc 101 87 10 -1;wave 117 43 15 156;ticket 98 57 -44 6 17 .76;write 151 54 29;fog 164 68 36 38;book 40 68|write 31 69 19;lens 95 59 8;steps 117 90 5 15 -10',
30:'chart;dots 23 25 12 a 5;lamp 45 26 80 0 12;ping 40 52 13;glow 100 49 20 r;wave 68 56 14 -168;smile 39 50 .71;heart 39 53 6;wave 68 56 14 -168;signal 39 48 2;fog 48 68 55 38;paw 75 58 4 -11 -1;mail 45 45 114 5 11 .7;write 149 46 20;glow 156 51 11;heart 165 55 5;wave 39 48 12 15;mist 100 56 19 29;ink 102 49 ？;ticket 161 50 -108 1 18 .8;heart 46 52 6;path 42 51 57 0 15;signal 99 51 1 r;door 100 49 20 -1;glow 100 50 19 r|rim 101 56 18;wave 94 34 16 -151',
31:'amber;train 25 78 42;rain 124 67 45 60;leaf 127 38 13;fog 117 53 52 32;clock 32 38 12 -1;line 67 44 48 -26;clock 115 21 7 1;lamp 85 64 49 -29 18 b;freeze 171 44 12 0;fog 119 53 49 39;photo 165 47;clock 165 47 12 1;wave 139 14 16 146;ticket 156 38 16 14 7 .68;heart 118 54 6;wave 152 30 16 166;glow 123 45 12 r|paw 122 52 1 0 0;paw 100 78 3 8 -10;ping 99 88 7;rim 123 58 21;lamp 101 71 21 -26 6 b;wave 102 74 9 -36;dots 153 52 3;ink 128 28 ？',
32:'chart;train 28 30 32;glow 40 50 21;write 31 46 18;wave 100 18 18 90;key 37 45 .75;paw 71 64 3 -12 -5;trace 100 51 5 12;crack 161 40 3 22;book 159 51;travel 160 52 -60 0 13 b;ping 40 53 6;lamp 99 51 -59 0 10 b;lamp 40 51 111 -2 24;hat 158 41;wave 155 47 15 160;heart 157 58 7;wave 41 50 18 8;paw 76 39 4 10 5;gateway 99 51 16 21;door 99 51 19;gear 97 52 13|crack 93 42 12 22;train 41 54 113;bell 129 36 1 .71;heart 133 53 6;tide 130 64 69 0 12',
33:'amber;wave 61 47 16 -8;door 37 56 16;lens 100 86 8;ink 36 41 13|locus 100 77 54 20 -.02;locus 69 90 13 7|locus 100 89 13 7;ping 69 90 9;travel 70 90 30 -1 5;book 36 54;fog 69 90 26 18;spokes 100 86 9 0;mist 100 90 18 18;locus 131 89 13 7;write 120 89 19;dots 126 89 3 b 5;trace 131 88 6 7;clock 167 29 11 .71;ticket 100 88 -66 -41 15 .86;shade 28 43 17 1;wave 105 69 30 -61;gateway 171 50 16 27;bolt 151 17 29 20;write 150 60 32',
34:'chart;dots 24 24 12 a 5;ticket 113 28 46 23 10;fog 160 64 26 27;bell 31 41 1 .86|.49 bell 49 41 1 .86;bell 100 39 1;wave 99 51 15 -25;book 131 54;glow 156 51 14;mail 86 14 13 42 1 .72;trace 100 51 5 14;signal 41 51 2;bolt 113 24 -13 27;gateway 159 51 18 22;wave 171 45 15 -175;wave 120 60 16 -33;ink 130 43 ？;wave 171 45 15 -175;ink 158 51 回家 11;tide 158 69 47 0 9;lamp 99 51 60 0 13 b;trace 159 51 5 11;paw 124 63 2 -10 3;heart 128 55 6;photo 162 50',
35:'night;gem 88 72 8;trace 102 43 5 11;gateway 102 42 13 21;lamp 77 43 9 43 9;glow 76 42 18;photo 34 51;bell 109 81 1 .54;wave 108 78 11 -90;paw 105 73 2 1 -10;fish 42 55 15 -7 9;heart 110 80 6;steps 93 92 4 -6 -10;mail 105 42 -7 17 5;travel 102 43 -14 22 7 b;trace 102 43 6 11;erase 102 43 11;smile 103 44 .78;wave 103 44 18 116;door 103 42 21 -1;ink 103 42 ？ 16',
// 第五部　鏡子另一端的世界
36:'night;lamp 172 21 -60 84 19;gateway 145 95 45 76;glow 113 94 17 b|travel 78 87 39 8 13 b;key 161 89 1.3|signal 161 88 2',
37:'amber;sun 30 16 9;glow 46 73 14;locus 162 37 22 31|spark 175 47 7;locus 138 45 17 12 .05;locus 146 46 8 11 .06;wave 102 64 11 188;cake 88 52;clock 37 37 11 .65;leaf 44 72 12;book 40 55;gem 115 64 6|gateway 153 41 34 34;write 71 81 28;cake 86 75;travel 86 75 25 2 7;mist 112 77 16 18;gateway 153 41 35 35 b;steps 80 88 4 15 -6;fog 159 67 32 43;line 181 25 -28 0 b;arc 168 45 11 -1;bell 180 51 2 .56;glow 165 43 16;wave 155 32 14 162',
38:'chart;gateway 100 51 10 15;travel 42 52 57 0 13 b;cake 160 50;leaf 42 55 14;wave 57 46 17 12;ink 100 51 ？;wave 102 53 13 12;dots 92 53 3 b;write 30 51 21;fog 99 64 19 23;steps 66 72 4 12 -5;heart 102 52 5;door 100 53 16;mist 160 50 17 23;rim 160 51 15;arc 157 51 17 -2;glow 40 50 14;gateway 100 51 13 17 b;wave 108 51 17 9;book 43 52;flower 157 50 8;heart 100 54 6',
39:'amber;steps 29 86 4 10 -3;shower 168 13 3 33|.4 flower 166 47 7;paw 40 48 3 9 10|travel 40 48 27 23 4;ping 68 72 6;wave 58 42 12 22;glow 68 72 9;ink 74 37 ？;wave 114 31 10 157;tide 89 84 67 0 13;drip 74 46 19;wave 71 74 13 -46;paw 70 69 4 16 -10|travel 70 69 50 -30 14|.67 heart 117 43 5;glow 111 55 12 r;flower 167 47 8;signal 112 56 1;heart 113 46 6;clock 23 20 10 .4;clock 23 20 10 .23;clock 23 20 10 1.2;hat 168 33;door 165 51 17;wave 167 40 17 142;glow 120 39 7;heart 116 43 6;travel 120 39 -54 -20 12 b',
40:'chart;clock 67 25 10 -1;paw 59 69 4 11 -5;door 100 51 17;travel 97 51 -56 0 9;gateway 100 51 12 17;fog 100 64 32 30;bell 40 39 1;ping 40 51 17;wave 45 51 14 5;travel 100 51 -61 0 15 b;heart 69 54 5;wave 71 49 14 15;hat 73 39 .73|hat 130 39 .73;wave 73 53 13 0|wave 130 53 13 180;ink 100 36 ？;badge 102 51;wave 109 47 12 -40;badge 100 51|.6 ink 126 48 ？ 11;wave 100 47 11 164;point 87 58 15 -8;wave 73 50 14 0|wave 75 55 14 0;point 119 51 26 1|.46 kitten 159 53 .84;fish 103 53;fish 128 49|kitten 159 53 .84;smile 99 50 .89;hat 127 39 .81|heart 102 49 6;gateway 104 47 17 21;steps 69 73 5 10 -7;gem 100 51 9;clock 100 51 14 -2',
41:'night;steps 58 85 4 11 -3;spokes 106.5 23 13 3|mistwall 106.5 51;wave 135 32 14 157;gear 72 12 8;lamp 36 20 0 41 12|write 18 71 26 s;clock 78 12 9 -1.5;spark 151 21 8;glow 58 57 10;door 180 36 14;fog 176 73 45 56;gem 124 60 6|clock 178 54 9 -1;wave 81 43 14 8;heart 121 44 5;door 181 45 15;clock 182 49 10 -1;lamp 75 12 -46 48 15;heart 134 41 5;steps 27 85 3 -7 -1;gem 30 65 6;wave 30 52 11 5;cake 21 68;ink 123 40 ！;spokes 106.5 23 13 3|mistwall 106.5 51;crack 110 79 62 14;wave 135 32 11 155;ink 122 31 ！;gear 175 46 14',
42:'chart;path 167 56 -124 -5 23;fog 97 61 111 35;bell 71 37 3;gateway 40 51 11 16;gateway 66 52 8 13|gateway 40 52 8 13;gem 67 51 8;wave 75 48 16 -12;cake 100 51;wave 40 51 16 10;mist 100 52 16 28;trace 160 51 6 12|.48 glow 40 51 16 b;steps 71 69 4 -10 -6;paw 100 62 4 -14 -5;travel 41 51 57 0 13 b;lamp 39 51 38 -4 10 b;heart 66 52 6;gem 100 49 8|travel 42 51 58 0 9;gear 130 50 10;door 40 51 16 -1',
43:'night;mist 41 74 20 27;heart 40 60 6;glow 115 54 12 b;gem 161 53 7;dots 151 60 4 b;bell 173 27 1 .82;shards 169 55 5 1;book 34 51;ink 37 52 6;gear 162 30 11;ink 171 45 13;fog 121 51 68 45;dial 169 43 10;clock 164 53 10 -.76;bell 38 30 1;bell 38 30 2;bell 38 30 10|ink 38 62 13;lamp 111 54 21 -31 5 b;glow 163 24 18 p;book 35 56;lens 114 52 9;spokes 129 22 14 3|locus 138 17 3 2 -.5;paw 85 87 3 -11 -2;wave 94 83 11 -42;tide 136 79 75 -10 14',
// 第六部　消失的第十三個小時
44:'amber;gear 138 117 44;ink 156 36 13 19|arc 139 121 31 -1;erase 140 119 27;trace 140 119 6 30|.36 burst 140 119 51',
45:'night;fog 104 36 125 43|glow 103 18 41 p;ink 33 29 ？;arc 163 61 12 -1;shards 163 50 5 0;spokes 105 59 11.6 3;door 104 56 23;glow 86 57 9;spark 105 59 10;sun 165 56 8;leaf 137 65 11;write 150 72 22;gear 125 58 8|gateway 150 57 6 11;signal 131 81 1 r;write 150 66 36;clock 104 20 16 -1;spokes 105 59 11.6 3;book 169 54;ink 167 49 13;clock 104 20 16 .49;shade 169 56 18 1;fog 106 72 48 36;glow 105 59 10 b;dots 146 63 6 b 8;freeze 104 20 15 0',
46:'chart;key 40 51 .7|key 100 51 .7|key 160 51 .7;write 71 29 57;glow 160 51 20;travel 160 51 -119 0 17;glow 40 51 15;glow 100 51 16 b;glow 160 51 15;hat 72 35;line 146 57 28 -13 r;book 68 44;ping 41 79 6;ping 100 79 6;ping 160 79 6;arc 41 51 14 2;arc 100 51 15 2;arc 160 51 14 2;line 100 51 0 -12 b;clock 100 51 13 .42;wave 67 64 13 -68;cake 95 50;fish 114 52 22 -9 4;smile 72 52 .66;leaf 97 61 15;shade 68 41 18 2|shade 124 41 -21 2|shade 101 42 13 2|shade 88 45 26 0;shade 88 45 26 0;sweep 59 44 53 14 .67 9;wave 44 44 18 19;ink 74 48 ！;heart 89 57 7',
47:'night;lamp 91 64 65 -6 10;lamp 91 64 -44 0 7;lamp 91 64 0 -44 8;shade 109 61 24 2|shade 121 62 17 2|shade 97 65 23 2;shade 134 62 22 0;lens 132 72 9;line 110 55 11 -6 b;signal 111 55 1;write 149 42 28 w;write 149 51 28 b|write 149 60 28 s;write 149 42 28 w;clock 165 39 10 .5;fog 160 58 38 27;line 149 59 30 -2 r;paw 98 93 3 6 -8;ink 158 39 ？;lamp 92 63 19 -8 10 b;trace 111 55 6 12;write 147 43 33;clock 164 39 10 .5;glow 163 43 19;line 111 55 12 7 b;lens 162 45 10;hat 33 39;trace 30 61 5 10',
48:'chart;ticket 41 27 0 24 0|ticket 100 27 0 24 0|ticket 160 27 0 24 0;glow 39 51 15;heart 100 54 6;tide 160 51 36 0 10;ink 68 35 ？;gem 68 51 8;ping 40 51 14 b;ticket 100 51 0 -27 4;wave 158 48 17 -162;tide 160 51 33 0 9;sun 160 42 9;line 159 52 0 12 b;gateway 160 51 11 16;door 40 51 15|door 101 51 15;write 29 52 23;glow 39 51 13;write 89 52 23;glow 100 51 14;wave 65 58 14 -18;gem 157 51 9;steps 149 57 5 -11 1;line 101 51 -12 7 b;trace 100 51 5 13;ink 156 51 13;ink 101 50 ？',
49:'amber;book 27 55;write 17 72 25;clock 30 51 12 -1;line 71 88 85 0 b;gear 33 43 9;dots 70 37 6 b 9;spokes 92.1 61.3 14.2 3|ink 169 59 同意 8;wave 45 47 23 8;hat 30 28;wave 165 53 18 168;mist 169 70 16 26;apple 166 47;heart 169 55 6;signal 27 51 2 b|signal 170 42 2 b;wave 50 47 16 -24;clock 169 39 11 .45;talkie 32 50;wave 37 46 13 -30;talkie 32 50|wave 39 42 17 0;bud 166 53 14;tide 118 88 84 0 8|glow 123 33 6;spokes 139.1 67.9 14.2 4|.58 spark 149.4 62 7 b',
50:'chart;arc 40 51 15 -1;gear 100 51 16;dots 76 73 5 b 12;moon 70 26 7;flash 100 24 7;sun 128 26 7;ping 40 51 14;bell 69 38 3;signal 130 32 2 r;wave 77 57 14 -22;travel 156 52 -56 0 14 r;line 123 43 1 15 b;signal 40 51 2 b|signal 100 51 2 b|signal 160 51 2 b;ink 68 51 1;trace 160 51 6 12|.45 burst 160 51 24;glow 100 51 13;face 100 51 14;clock 100 51 14 1;wave 100 51 18 -37;mist 64 65 21 21;smile 68 52 .69;fish 74 53 48 -4 11;heart 130 47 6;drip 132 39 24',
51:'sky;sun 79 17 9;glow 108 27 19;gear 63 18 8;wave 169 35 12 146;gateway 77 27 8 13;book 79 34;write 64 34 23;clock 79 20 9 .28;train 12 67 60;tide 134 22 46 0 10;steps 143 91 4 9 -5;glow 107 52 8;spark 145 36 10|locus 145 36 5 5;spark 100 47 16;wave 95 30 10 -20;heart 99 42 5;burst 106 45 24;book 41 71|write 30 73 21;ink 101 18 霧鎮怪奇事件簿 9;spokes 40 67 8 6|.37 kitten 56 66 .53;wave 108 42 11 175;circle 108 48 13;foam 125 14 37 9|tide 124 19 55 0 11;burst 104 53 38;key 168 55 .91;clock 80 24 10 .46|.3 spark 80 24 24|.43 burst 109 52 43'

};
window.mistScore=function(canvas,n,cues){
  const c=canvas.getContext('2d'),{cue,ambient}=paint(c),H=n%8===4?200:100;
  const [light,...fields]=scenes[n].split(';');
  if(fields.length!==cues.length)throw Error('Mist cue mismatch on page '+n);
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
