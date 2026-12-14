// Island • the transparent stage is 200 × 200 in illustration coordinates.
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
  // The tide, flight and weather are all tied to audio time, even after a seek.
  function ambient(light,t,n){
    const [air,k]=light.split(':'), level=+k||0;
    const rain=air==='rain',sea=air==='sea',night=air==='night';
    for(let i=0;i<(rain?48:21);i++){
      const r=rand(n*109+i),z=rand(i*4+10),phase=i*6.73+t*(1+r);
      const x=rand(22*i+3*n)*200,y=level+(200-level)*z;
      c.save();c.globalAlpha=(.17+.65*sin(phase)**2)*(.3+.7*r);
      if(rain){
        const yy=(y+t*(86+73*r))%220-10,xx=(x-yy*.22+220)%220-10;
        line([xx,yy,xx-1.3,yy+6],white,.32+.5*r)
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
  }
  function tern(x,y,t,size,dir){
    c.save();c.translate(x,y);c.scale(size*dir,size);
    const beat=sin(t*9),plume='#354762';
    function wing(p,colour){
      c.beginPath();c.moveTo(-1,0);
      c.quadraticCurveTo(-3,-6*p,-11,-8*p);
      c.quadraticCurveTo(-5,-9.5*p,2,-1);shape(colour,plume,.42)
    }
    c.save();c.scale(-1,1);wing(beat*.74,'#c4def1');c.restore();
    line([-3,-.5,-9,-2,-5,1,-8,2,-2,1],plume,.46,white);
    oval(0,0,5,2.4,white,plume,.48,-.15);wing(beat,white);
    line([5,-2.5,10,-1,5,-.1],ink,.32,gold);
    dot(4,-1.8,2.6,white);dot(4.9,-2.3,.55,ink);
    line([3,-4,.7,-6,3.4,-5.3,2.8,-7,4.4,-4],plume,.45,plume);c.restore()
  }
  function paperShip(t,q){
    c.save();c.rotate(.095*sin(t*4));const f=1-smooth(q*3);
    const edge='#225785';
    line([-17,-4,0,-11+6*f,17,-4,9,6,-11,6,-17,-4],edge,.65,'#7ed6ff');
    line([-10,0,1,-15+13*f,11,1],edge,.5,'#e3fbff');
    line([1,-15+13*f,11,1,0,2],edge,.4,'#4495c3');
    line([-17,-4,9,6,-11,6,-17,-4],edge,.55,'#96e6ff');
    line([-11,6,17,-4,9,6,-11,6],edge,.55,'#367fb8');
    line([-10,5,13,-3],white,.7);c.restore()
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
      case 'seed':
        c.rotate(.4+sin(t*3)*.15);
        oval(0,0,a*.53,a,'#61381c','#ffdb8e',.85);
        for(let j=-1;j<=1;j++)oval(j*a*.24,0,a*.055,a*.77,pale);
        twinkle(0,-a,3);break;
      case 'petals':
        for(let j=0;j<a;j++){
          const f=(j*.127+u*.8)%1;
          c.save();c.globalAlpha*=fade(f,.14);
          petal(rand(j+68)*b+18*sin(f*4+j),f*h,11+rand(j)*6,j+f*8,.33+abs(sin(f*5+j)));
          c.restore()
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
      case 'heart':
        c.translate(0,-u*10);c.scale(a*pulse,a*pulse);
        c.beginPath();c.moveTo(0,.86);c.bezierCurveTo(-2,-.57,-.43,-1.44,0,-.58);
        c.bezierCurveTo(.43,-1.44,2,-.57,0,.86);shape('#fd6955',pale,.09);break;
      case 'gull':{
        const [x,y]=fly(u,0,0,a,b,h);
        tern(x,y,t,d||.95,a<0?-1:1);break
      }
      case 'boat':{
        const [x,y]=fly(v,0,0,a,b,h);
        c.translate(x,y+1.8*sin(4*t));c.scale(d||1,d||1);
        oval(0,7,14+sin(5*t)*3,1.5,'#aceeff99',white,.62);
        paperShip(t,u);break
      }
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
      case 'flock':
        for(let i=0;i<17;i++){
          const [x,y]=fly(u,0,0,a,b,8);
          tern(x+rand(i)*46-14,y+rand(i+19)*39-18,t+i*.17,.31+.17*rand(i+2),-1)
        }
        break;
      default:throw Error('Unknown Island illustration effect '+name)
    }
  }
  return {cue,ambient}
}
// Scene = ambience (optional sea level), then phrase[.fraction], motif, x, y,
// duration in seconds and motif parameters. The last 3 scores share one image.
const scenes={
// 博物館與螺旋島
1:'sun;0 shell 114 145 3 32;1 travel 21 22 2 68 11 12;2 glow 114 144 2 26;3 wave 102 139 2 24 -140;4 signal 116 147 .8 1;5 signal 116 147 1.1 2;6 shell 115 146 4 39;7 spark 113 138 3 41;9 wave 90 113 2 21 -5;11 ping 62 166 2 15;12 wave 117 145 3 39 -85',
2:'sea:146;0 gust 20 30 3 158 -5;1 travel 24 115 2 118 11 16 b;2 line 85 119 2 22 40 b;3 boat 48 168 3 95 3 4 .89;4 spark 119 117 2 18 b;5 tide 96 155 3 189 -10 32;5.3 foam 41 143 2.7 42 37;6 wave 81 75 2 27 -64;7 feather 132 49 2.6 -25 46;8 tide 99 163 4 194 -8 41;8 foam 157 137 3 38 29',
3:'sea:56;0 foam 86 144 2 20 16;1 burst 77 144 1.2 18;2 ping 77 144 2 25;3 glow 122 144 2 15;4 clock 99 76 2 9 .25;5 scan 160 6 3 -91 26 16;6 wave 159 9 2 29 149;7 shell 169 42 2 12;8 clock 45 35 2.5 12;10 boat 99 61 3 61 0 3 .44',
4:'sun;0 glow 120 132 2 14;1 burst 100 48 1.7 25;2 fog 100 130 2.1 86 55;3 travel 37 12 2 115 21 2;4 spark 113 28 2 21;5 glow 63 88 2 21 b;5.63 glow 101 97 2 23 b;6 ping 143 91 2 17;7 arc 121 132 2 17 1;8 wave 78 31 2 28 -60;9 dots 82 151 2.5 3 a 17;11 spark 133 125 2 28',
5:'sea:12;0 flag 93 94 3 53 19 r;2 line 141 133 1.8 12 -21 r;4 flag 91 93 3 56 19 r;5 steps 4 165 2.5 4 18 -1;6 wave 94 93 .9 16 -37;7 wave 94 93 .9 18 -37;8 wave 94 93 .9 22 -37;9 glow 61 68 2 13;10 heart 81 75 2 7;11 flag 94 94 2 -45 27 r;12 feather 34 92 2.6 -6 53',
6:'wood;0 glow 126 108 2 21;1 travel 71 157 3 54 -80 35;2 spark 106 117 2 30;3 ping 101 108 .94 17;4 signal 126 108 1.36 2;5 shell 126 108 2 13;6 signal 103 106 .75 1;8 signal 103 106 1.23 2;10 burst 126 108 1.5 21;11 arc 126 108 2 15;13 signal 99 108 .8 1;15 signal 99 108 1.2 2',
7:'wood;0 travel 95 161 2 51 -103 -14;1 dots 79 121 2.7 3;2 glow 87 64 3 28;3 path 82 150 3 41 -74 -14;5 spark 80 65 2 27;6 drip 55 122 1.8 21 1;7 scan 97 120 3 17 -50 14;8 wave 54 116 2 23 10;9 glow 128 77 2 18;11 gull 74 40 3 111 -13 14 .55',
8:'night;0 glow 75 178 3 19;1 gust 17 14 2 145 8;2 fog 80 108 4 32 24;3 spark 77 110 2 15;4 heart 131 86 2 7;5 wave 82 93 2 23 -12;6 wave 142 121 2 19 -140;7 glow 76 177 4 26;8 feather 170 127 3 -25 40',
9:'night;0 glow 171 17 2 18 b;1 travel 170 16 3 -31 98 19 b;1.5 ripples 138 117 2 23;2 line 112 125 2 47 -12 w;3 glow 139 115 3 21 b;4 dots 120 123 3 3 b 16;5 drip 136 80 2 39 2;6 steps 103 133 2 3 12 -6;7 feather 153 60 2.7 -20 49;8 shell 138 114 2 26 b;9 ping 170 151 1 13',
10:'night;0 glow 86 151 2 25 b;1 fog 118 75 3 81 43;2 steps 84 155 3 4 13 -22;3 feather 69 105 2 13 40;4 ping 127 119 2 16 b;5 path 85 152 3 29 -104 12;6 glow 122 53 2 13 b;7 steps 139 47 2 1 0 0;8 glow 113 39 3 16',
11:'rain;0 glow 101 124 2.6 23 b;1 lamp 121 20 2 -52 70 17;2 steps 23 167 2.6 5 11 -9;3 gust 9 33 3 145 11;4 line 73 68 2 39 3 b;5 scan 100 105 3 28 8 6;6 signal 101 105 2 3;7 drip 104 147 1.7 40 4;8 foam 101 161 1.5 48 43',
12:'wood;0 glow 106 79 2 24 b;1 glow 50 63 1.7 19 b;1.35 glow 109 70 1.7 19 b;1.7 glow 158 79 1.7 19 b;2 spark 57 66 2 21;3 travel 49 17 3 101 26 14;4 drip 155 114 2 31 1;5 ripples 160 144 2 23;6 gust 12 30 2 120 -9;7 bud 185 39 2 16;8 leaf 175 56 2 21',
13:'wood;0 arc 118 153 2 28 1;1 spin 118 153 2 36 .35;2 burst 56 92 1 13 r;3 dots 85 150 2 3 b 25;4 drip 115 118 2 32 2;5 shower 115 120 1.65 1 29;6 shower 115 120 2 3 29;7 shower 115 120 2 2 29;8 ripples 119 152 3 45;9 ping 87 136 2 17;10 spin 119 152 2.8 35 1;12 spark 116 153 2 32 b',
14:'sea:66;0 ripples 67 101 2 29;1 path 67 104 2 64 -40 -9;3 glow 70 105 2 21;3.4 glow 130 122 2 20;4 drip 93 45 2 49 0;5 dots 77 134 2 3 b 19;6 tide 95 114 3 140 -17 15;7 wave 132 119 2 15 -73;8 foam 130 119 2 24;9 ripples 77 104 2 21;10 tide 99 139 3 132 -22 25',
15:'sea:146;0 ripples 111 162 2 31;1 glow 125 175 2 20 b;2 arc 122 113 1.7 16 .6;3 arc 122 171 1.7 16 -.6;4 wave 131 120 1.5 23 0;5 wave 130 169 1.6 21 0;6 ripples 102 148 2 40;7 foam 97 143 2 41 33;8 signal 125 144 .7 1;9 signal 125 144 1 2;10 ping 102 140 2 19',
16:'sun;0 glow 151 134 2 16 b;1 spark 155 105 2.6 34;2 travel 171 105 2 -20 29 4 b;3 notes 151 132 2 -10 46;4 glow 151 134 2 23 b;5 shower 155 95 2 3 40;6 wave 141 133 2 22 -150;7 ripples 150 134 2 29;8 feather 109 91 2 18 43;9 foam 151 136 2.7 27 24',
// 樹屋、紅線和暴雨
17:'sun;0 shell 115 124 2 12 b;1 glow 115 124 3 14 b;2 notes 115 124 2 -7 26;3 wave 115 124 3 17 2;5 gull 23 30 3 99 -11 8 .63;6 glow 148 24 2 19;8 feather 69 57 3 13 38;10 ping 115 124 2 14 b',
18:'rain;0 foam 99 120 2 31 19;1 drip 18 12 2 77 0;2 ripples 106 119 3 62;3 shower 105 67 3 3 48;4 drip 115 41 2 74 -18;5 ping 94 119 2 15 b;6 glow 96 119 3 22;7 wave 106 118 2 22 3;9 shell 98 150 3 14',
19:'wood;0 spark 107 54 2 28;2 dots 60 168 3 4 a 24;3 arc 115 152 2 19 1;4 travel 85 146 2 22 -129 15 b;5 line 95 130 2 42 2;6 glow 112 128 2 20;8 feather 128 85 3 -23 41;9 drip 76 133 2 33 -6;10 ripples 68 168 2.4 25;11 spark 113 130 2 24',
20:'wood;0 glow 139 71 2 22;1 fog 101 151 4 166 90;2 path 98 160 2 34 -79 6;3 gust 38 30 3 125 -10;4 line 121 79 2 40 -6;5 signal 139 71 2 1;6 wave 146 70 2 22 23;7 glow 139 71 2 17;9 flag 139 75 3 -12 51 r',
21:'wood;0 glow 87 137 2 13;1 path 29 149 2 76 -125 34;2 travel 111 23 3 -22 111 -5;3 shell 96 101 3 33 r;4 wave 68 100 1.5 20 180;5 line 109 24 2 -30 151 r;6 flag 91 92 3 32 6 r;7 spark 98 103 3 41',
22:'sun;0 glow 129 109 2 14 g;1 spark 111 138 2 22 g;2 travel 158 148 2 -43 -11 5;3 ping 112 136 2 19 g;4 signal 129 113 2 2;5 glow 108 139 2 28;6 line 168 113 2 5 -16;7 spark 167 106 2 15;8 wave 43 108 2 16 100;10 dots 36 120 2 2',
23:'wood;0 arc 131 69 2 18 .6;1 travel 93 133 2 20 -58 -4;2 notes 135 83 3 -23 40;2.54 notes 155 85 2 20 33;3 feather 146 87 2 6 62;4 glow 156 113 2 13;5 wave 120 61 2 15 206;6 wave 131 84 2 14 71;8 steps 118 176 3 5 13 -6;9 spark 118 80 2 21',
24:'wood;0 gust 8 40 2 150 -18;1 line 12 63 3 109 -56 b;2 lamp 87 8 2 -59 46 21;3 path 33 62 2 95 -52 2;4 bud 155 177 2 16;5 flag 22 39 3 111 -14 b;6 line 36 40 3 85 -29;8 feather 71 19 2 -13 26;9 steps 30 51 3 8 12 -5;10 gust 24 22 2 107 -13;11 spark 126 13 2 21 b',
25:'sea:124;0 flag 72 15 2 61 29 a;1 burst 38 126 1.1 13;2 travel 24 173 2 20 -147 0;3 feather 94 42 2 -8 38;4 glow 109 43 2 17;5 dots 53 158 3 5 g 15;6 dots 67 161 2 3 a 19;8 wave 61 108 2 18 161;9 wave 124 104 2 23 -23;10 spark 91 146 2 24;11 dots 53 157 3 5 g 15;14 ping 113 151 2 16',
26:'wood;0 glow 136 32 2 24;1 scan 111 96 3 37 -60 11;2 spark 137 34 3 20;3 line 126 24 1 28 18;4 flag 144 49 3 48 40 a;5 gust 53 13 2 141 10;6 ping 136 30 1.6 15;7 path 106 94 2 31 -64 -13;8 glow 139 31 2 12;10 feather 142 112 2 -20 44',
27:'wood;0 bud 102 125 2 24;1 travel 21 159 3 157 -5 11;2 bud 72 123 2 14;2.43 bud 125 124 2 17;3 line 50 150 3 105 -2 g;4 burst 119 164 2 12;4.45 burst 36 169 2 11;5 dots 27 149 2 3 a 64;6 wave 70 61 2 19 31;7 ping 99 144 2 21 g',
28:'sea:95;0 spark 128 81 2 25;1 tide 91 151 3 183 -7 42;2 glow 143 53 2 23;3 ping 46 62 1 13;3.34 ping 31 115 1 13;3.68 ping 164 121 1 13;4 burst 182 110 2 17;5 signal 78 86 2 2;7 wave 37 111 2 22 28;8 path 131 82 2 -44 20 -5;9 spark 124 82 3 19',
29:'sun;0 tide 114 162 2 120 -6;1 path 55 166 3 119 -27 14;2 dots 74 145 2 3;3 glow 128 171 2 19 g;4 tide 109 180 3 144 -4 15;6 ping 94 178 2 15;7 bud 70 175 2 11;8 travel 114 163 2 -2 -132 14 b;9 fog 122 67 3 72 45;10 gust 176 16 2 -132 41',
30:'night;0 gust 175 32 2 -139 18;1 fog 125 100 3 127 50;2 feather 136 40 2 -24 62;3 signal 23 45 3 3 r;4 tide 149 144 3 103 -7 19;5 glow 20 45 3 24;6 ping 23 50 1.2 13;8 scan 184 94 3 -87 25 7;9 gust 188 69 3 -159 28;11 glow 23 48 2 23',
31:'night;0 glow 85 150 2 25;1 shower 134 5 2 4 31;2 heart 95 95 3 8;3 bolt 151 0 .85 -22 40;4 wave 126 168 1.7 24 -42;5 gust 153 138 2 49 -6;6 glow 85 149 2 20;7 heart 96 97 2 6;8 wave 120 170 2 19 -130;9 feather 155 91 3 7 50',
32:'sun;0 glow 133 112 2 20 g;1 signal 144 90 2 2 g;2 lamp 188 19 2 -53 70 18;3 line 33 62 2 48 46 r;4 bud 134 110 3.4 24;5 spark 134 99 3 24;6 glow 134 110 2 18 g;7 boat 52 179 3 96 -4 5 .72;8 path 111 176 2 22 -64 13',
// 黃銅鯨魚、回聲灣
33:'rain;0 bud 107 172 2 20;1 ripples 104 184 3 56;2 gust 22 21 2 124 9;3 travel 71 135 1.6 -7 44 3;4 drip 106 113 2 42 -2;5 wave 93 91 2 21 29;7 spark 77 171 2 16;8 leaf 104 168 3 19;9 glow 106 155 2 19 g;10 bud 107 168 2.6 25',
34:'sea:138;0 flag 88 82 3 81 -13 r;1 glow 76 107 2 19 g;2 flag 88 82 3 89 21 r;3 gust 16 26 2 170 31;4 wave 78 146 2 23 10;5 ripples 103 169 2 44;7 steps 25 181 3 8 19 -2;8 travel 99 144 2 51 36 14 g;8.82 glow 150 180 3 15 g;9 notes 150 180 2 -16 35;10 steps 148 177 3 4 -23 -6',
35:'sea:23;0 glow 86 127 2 19;1 tide 96 43 2 173 4 -28;2 foam 33 149 2 27 14;3 spark 86 123 2 27;4 line 27 99 2 36 43;5 spin 87 127 2 12 1.7;6 clock 83 65 2 12 1;7 feather 136 34 2 21 47;8 glow 164 87 3 20 g',
36:'sun;0 notes 164 121 2 -36 35;1 glow 98 106 2 17;2 burst 100 106 1.2 12;3 travel 101 133 2 66 -12 18;4 dots 157 119 2 3 a 9;5 line 33 185 2 48 -8;6 spark 169 118 2 20;7 spin 135 174 2 16 2;9 notes 97 116 3 14 49;10 wave 98 131 2 21 -26;11 signal 147 123 1 1;12 signal 166 121 .8 1;13 signal 181 118 .8 1;15 spin 135 174 3 14 1;17 notes 106 115 2 12 32',
37:'sun;0 notes 132 81 2 30 42;1 glow 112 135 2 24;2 shell 111 58 2 31;3 line 42 118 2 40 11;4 notes 114 80 3 37 46;5 wave 120 63 2 35 10;6 arc 111 134 2 23 2;7 spark 125 58 2 41;8 lamp 116 65 3 88 -34 86 g;8 glow 112 134 3 67 g',
38:'sea:167;0 glow 130 23 2 25 g;1 lamp 99 181 2 -1 -161 81 b;2 arc 106 38 3 37 .46;3 spark 100 63 2 30;4 shell 100 180 2 24 b;5 lamp 99 181 3 1 -158 78 g;6 ripples 95 178 3 52;7 feather 143 91 3 0 55;8 wave 109 69 3 26 51;9 wave 169 155 1.8 16 -128',
39:'sun;0 path 50 177 2 83 -7 10;1 travel 39 162 2 103 17 15 b;2 path 58 177 2 67 4 -9;3 glow 129 170 2 20;4 gust 176 128 2 -119 7;5 tide 84 184 2 94 3;6 arc 186 131 3 15 2;7 path 50 148 3 82 30 23;8 notes 176 128 2 -14 37;9 glow 133 172 2 13;10 spark 132 175 2 17;11 travel 57 146 2 80 24 3',
40:'wood;0 clock 113 146 2 63;1 glow 97 103 2 15;2 wave 118 54 2 19 -16;3 travel 52 57 3 113 -5 38;4 lamp 86 39 3 -31 117 15;5 path 112 141 3 -74 19 8;6 wave 118 52 1.4 25 -23;7 wave 65 147 2 30 -68;9 spark 113 145 3 35',
41:'sea:85;0 scan 141 9 2 -44 103 15;1 glow 154 26 2 18;2 path 71 111 3 61 -43 37;3 path 133 157 3 -20 -69 -18;4 wave 95 108 1.4 29 0;5 gust 156 50 2 -132 56;6 ripples 102 104 3 51;7 wave 111 117 2 28 193;8 wave 80 97 3 36 35',
42:'sea:41;0 notes 107 132 2 -16 48;1 path 70 96 3 82 -3 -10;2 signal 72 143 1.1 1;2.33 signal 106 145 1.1 1;2.66 signal 136 137 1.1 1;3 wave 105 139 2 27 -80;4 glow 72 143 .7 18;5 glow 106 145 .7 18;6 glow 136 137 .7 18;7 glow 72 143 .8 17;8 glow 106 145 .8 17;9 glow 136 137 .8 17;10 gust 59 87 2 77 2;11 notes 105 140 3 0 31;14 spark 106 137 2 21;15 dots 72 166 2 3 a 32;17 wave 107 138 2 21 -74',
43:'sea:95;0 glow 87 152 2 21 b;1 notes 127 120 2 22 35;2 travel 44 84 2 43 69 -5 b;2.43 travel 165 90 2 -41 29 6;3 arc 101 134 2 29 1;4 glow 124 119 2 21;5 tide 113 170 3 120 4 14;6 wave 72 64 2 22 43;7 ripples 104 144 3 42;8 spark 91 153 2 18 b;10 tide 97 158 2 114 2',
44:'sun;0 arc 76 88 2 44 .7;1 glow 67 80 3 27 b;2 burst 155 129 1 15;3 path 115 142 2 49 -4 11;5 shell 71 86 3 26 b;6 ping 74 93 2 17 b;7 wave 129 114 2 23 2;8 steps 122 161 3 4 13 0;9 spark 68 82 2 30 b',
45:'sea:47;0 tide 92 137 2 160 -5;1 shell 153 154 3 24;2 tide 147 161 2 94 -13;3 shell 152 154 2 24;4 shell 70 164 2 35;5 wave 109 48 3 33 75;6 glow 109 33 2 19;7 feather 131 63 2 -12 47;8 signal 74 166 .9 1;9 signal 156 154 .9 1;10 tide 92 61 3 92 2 11;11 glow 109 41 2 13',
46:'sea:12;0 tide 160 76 2 152 64 -18;1 path 55 168 3 33 -146 4;2 ping 50 168 2 14;3 steps 123 170 2 5 -3 -26;4 travel 116 167 3 -7 -148 2;5 path 51 168 3 35 -151 7;6 boat 112 15 3 83 20 9 .62;7 feather 112 112 2 4 45;8 glow 54 164 2 16;10 clock 145 127 2 13 .5',
47:'sun;0 glow 103 131 2 16;1 flag 79 84 3 29 63 r;2 shell 101 133 3 18;3 signal 103 149 2 1;4 heart 104 144 2 6;5 spark 107 135 3 28;6 flag 86 91 2 43 36 r;7 lamp 158 5 3 -66 136 23',
48:'night;0 glow 105 146 2 22;1 signal 117 96 2 1;2 flag 61 111 3 88 5 r;3 wave 68 88 2 24 -2;4 gull 36 38 3 117 -9 17 .72;6 feather 113 66 2 -26 39;7 heart 103 142 3 9;8 glow 120 91 2 19;9 dots 95 144 2 2;10 shell 105 146 2 18;11 spark 104 143 3 26',
// 沒有催促的第三拍
49:'sun;0 gust 55 175 2 97 1;1 gust 83 177 2 75 -1;2 line 106 181 2 65 -20;3 path 159 176 2 -47 -4 14;4 wave 165 62 2 19 139;5 lamp 25 42 2 83 124 15;7 glow 29 38 2 14;9 drip 140 128 2 41 2',
50:'wood;0 glow 61 141 2 17 b;2 path 50 135 3 39 19 7;3 drip 95 90 2 14 0;4 signal 40 110 3 3;6 wave 105 95 2 13 35;7 gust 33 22 2 113 1;8 feather 130 102 3 15 43;9 path 155 185 3 6 -63 11;10 lamp 192 39 3 -95 120 24',
51:'sea:97;0 spark 113 119 2 19 b;1 travel 85 105 2 46 23 2 b;2 path 87 107 3 24 15 7;3 glow 130 111 2 13 b;4 wave 66 110 2 17 5;5 glow 120 46 3 21;6 heart 144 132 2 6;8 arc 115 121 3 21 1.4',
52:'sun;0 wave 94 136 2 18 -113;1 glow 108 140 2 13;2 feather 138 77 2 -23 51;3 bubble 95 139 3 6;4 travel 87 177 2 61 4 4;5 wave 83 76 2 14 23;7 bubble 95 139 3 5;8 line 70 183 3 92 0;9 spark 109 173 2 16;10 bubble 95 139 3 6;12 glow 112 165 2 16',
53:'night;0 spark 97 92 3 48;1 path 16 146 3 170 -9 120;2 tuft 59 111 3 52 -39;2.38 tuft 146 135 3 -21 -71;3 wave 54 111 2 16 23;4 glow 76 73 1.2 15;5 glow 102 91 2 12;6 glow 41 106 1 14;6.31 glow 140 128 1 12;6.62 glow 158 83 1 16;7 line 71 138 2 54 0',
54:'night;0 ripples 102 172 2 47;1 glow 66 71 1.3 14;1.34 glow 110 29 1.3 14;1.66 glow 129 95 1.3 14;3 ping 66 68 2 16;4 notes 123 99 2 -4 44;5 dots 75 172 3 4 a 17;6 glow 110 31 1 16;7 signal 129 95 1.7 2;8 travel 129 95 2 -19 -63 2;10 ripples 105 170 3 41;11 notes 65 72 2 15 48;13 signal 110 31 .85 1;14 signal 129 95 .85 1;15 signal 129 95 .85 1;16 signal 110 31 .85 1;17 ripples 102 173 2 39',
55:'night;0 glow 112 145 2 13;1 notes 109 140 2 -32 37;2 signal 112 145 .54 1;3 signal 112 145 .54 1;4 burst 112 145 .68 15;5 signal 112 145 .54 1;6 signal 112 145 .54 1;7 burst 112 145 .68 15;8 feather 147 78 2 7 49;9 notes 75 125 3 -27 51;10 wave 132 54 2 18 -30;12 dots 75 161 2 3;13 travel 178 125 2 -53 16 6;14 ping 118 144 2 22',
56:'night;0 spark 114 156 2 36 b;1 glow 102 165 2 26 b;2 path 102 172 3 12 -95 17;3 travel 111 141 2 12 -38 6 b;4 dots 97 99 2 3 b 16;6 line 82 166 3 56 -9;7 steps 98 163 2 5 4 -12;8 glow 123 111 3 16 b;10 steps 88 172 3 4 9 -17;11 spark 112 129 2 37 b;12 travel 89 178 3 24 -111 -3 b',
57:'sky;0 glow 125 14 2 19;1 gust 16 37 2 151 6;2 fog 122 134 3 169 52;3 signal 125 13 3 2;4 shell 135 90 2 15;5 heart 94 128 2 8;6 clock 163 57 3 14 .88;8 notes 67 132 3 26 53;9 notes 94 134 3 35 61',
58:'sun;0 glow 104 124 2 14;1 travel 46 161 2 91 -134 19;2 shell 105 95 3 45;3 ping 104 124 2 13;4 path 104 121 3 -67 -3 40;5 glow 43 115 2 20;6 burst 105 123 1 14;7 signal 104 125 1 1;8 signal 104 125 1.2 2;9 spark 105 108 2 23',
59:'sun;0 glow 48 88 2 14;1 travel 44 183 3 30 -74 -26 r;2 flag 48 90 2 25 15 r;3 shell 47 89 2 19 r;4 ping 43 87 2 13;5 path 42 86 2 28 23 3;6 line 73 111 3 -30 -21 r;7 arc 47 91 2 12 -2;8 shell 36 88 2 12 r;8 shell 57 88 2 12 r',
60:'sun;0 glow 129 21 2 20;1 path 121 181 3 61 -96 50;2 travel 177 104 2 -77 -40 2;3 signal 116 174 1 1;4 flag 135 156 1.4 22 -8 r;5 ping 161 142 1.4 10 b;6 bubble 183 125 2 5;7 wave 70 128 2 18 -42;8 travel 175 120 3 -78 -60 13;9 line 101 59 2 40 22 w;10 lamp 128 19 3 38 106 35',
61:'sun;0 glow 117 108 2 15;1 path 23 111 2 89 -55 21;2 line 113 58 2 31 -12;3 lamp 185 34 3 -112 79 27;4 feather 146 81 3 14 79;6 path 66 115 2 122 -72 16;7 gull 71 103 2 111 -49 16 .8;8 feather 172 61 2 -30 87;9 gull 182 53 2 -118 55 23 .8;10 feather 74 104 2 17 68;11 spark 112 149 2 49 b;12 path 165 72 3 -96 49 19;13 glow 121 85 2 23;14 feather 136 65 3 18 101',
62:'sky;0 glow 132 64 2 21;1 spark 105 90 3 66 b;2 line 37 64 2 128 -21;3 travel 112 84 2 -67 -36 15 b;3 travel 112 84 2 64 -35 14 b;4 gust 44 51 3 130 -6;5 feather 82 79 2 -29 55;6 ping 77 139 2 13;7 wave 47 154 2 19 -48;9 gull 45 123 3 132 -83 16 1.1;10 glow 91 181 3 19',
63:'sun;0 feather 159 82 2 -16 38;1 spark 130 143 2 16;2 drip 85 53 3 21 2;3 glow 86 74 2 9 b;4 heart 121 119 3 6;5 feather 184 63 4 -10 63;6 glow 115 107 3 12;8 lamp 187 7 4 -40 89 18',
64:'sea:83;0 glow 139 69 2 17 g;1 gust 37 42 3 146 -21;2 glow 135 70 3 21 g;3 gull 89 59 3 89 0 15 .52;3.27 gull 80 62 3 105 3 9 .4;4 feather 61 34 2 11 52;5 wave 137 67 2 24 153;6 path 99 94 2 24 -15 4;7 ripples 132 78 3 24;8 travel 112 112 2 -92 -30 15;9 glow 9 77 3 27',
// 透鏡前的光與小逗的選擇
65:'sun;0 glow 174 79 2 24;1 arc 175 79 3 33 .42;2 dots 160 80 2 3;3 ping 164 68 2 9 b;3.5 ping 180 65 2 10 g;4 ping 169 96 2 11;5 travel 82 160 2 67 -44 16;6 drip 161 40 2 34 3;7 steps 149 109 2 3 10 -7;8 shell 175 80 2 21;9 wave 174 84 2 30 170',
66:'sun;0 arc 135 111 2 31 .68;1 travel 103 96 2 32 17 9 b;1.66 glow 135 112 2 20 b;2 travel 117 139 3 20 -28 7 g;2.61 leaf 136 117 2 14;3 spin 135 113 2 30 1.3;4 gust 132 110 2 -76 26;5 wave 135 112 3 32 22;6 ping 137 109 2 17;7 lamp 132 111 3 74 -43 24 b',
67:'sky;0 spark 104 77 3 83;1 lamp 104 14 3 1 108 51;2 spark 61 62 3 41 b;2.42 spark 166 69 2 33;3 dots 81 152 2 3 b 21;4 steps 77 175 2 3 17 -9;5 travel 43 79 3 113 -6 36;6 line 56 80 2 92 0;7 glow 152 80 2 13;8 arc 105 11 2 38 .9;9 spin 105 11 3 30 .8;10 lamp 100 60 2 91 0 14;11 glow 189 60 2 14',
68:'sky;0 boat 9 119 3 91 -34 4 .66;1 boat 15 61 5 158 -45 11 .53;1.2 boat -6 79 4 142 -52 -1 .42;2 glow 137 76 2 16;3 spark 118 112 3 29;4 travel 49 85 2 103 -47 8;5 glow 151 37 2 16;6 wave 152 38 2 23 144;7 wave 151 38 1 29 144;8 heart 138 63 2 8;9 gust 11 50 2 136 -36;10 travel 29 116 3 147 -84 24',
69:'wood;0 flag 64 8 2 32 1 r;1 gust 6 28 2 135 -6;2 boat 15 30 3 89 -26 4 .56;3 travel 138 14 3 -60 9 4;4 spark 80 18 2 17;5 signal 80 17 1 1;6 feather 120 82 3 -8 43;7 glow 151 69 2 18;8 lamp 189 58 3 -52 66 18;9 signal 77 21 3 3;10 steps 84 184 3 4 9 -13;11 heart 111 139 3 6;12 flag 64 24 3 30 4 r;13 spark 77 18 2 16',
70:'wood;0 heart 145 90 2 8;1 wave 127 70 2 17 181;2 signal 129 71 .82 1 g;3 signal 129 71 1.2 2 g;4 gust 14 17 3 153 2;5 leaf 31 60 2 20;6 path 126 175 2 45 -5 5;7 bud 155 76 3 27;9 glow 120 89 3 18;10 wave 118 76 2 17 18;11 wave 46 122 2 17 -30;12 notes 112 135 2 25 39',
71:'sun;0 glow 75 133 2 27;1 line 27 170 2 70 7;2 path 74 99 3 15 45 2;3 shell 163 34 2 17;4 wave 78 63 1 14 -8;5 ping 62 138 2 16;6 arc 171 114 2 13 1;7 glow 145 175 2 20;8 spark 154 162 2 32;9 glow 70 127 2 20;10 feather 146 83 3 -21 62',
72:'sun;0 spark 105 133 2 29;1 travel 44 81 3 133 44 3;2 heart 112 104 2 7;3 path 55 189 2 97 -11 2;4 dots 48 179 2 2 a 19;5 feather 118 58 2 -8 45;6 glow 113 150 2 17;7 wave 128 128 2 19 8;8 foam 62 81 2 14 17',
73:'night;0 travel 133 1 2 -60 33 0;1 glow 117 156 2 17;2 travel 184 8 1.6 -63 41 1;2.47 travel 176 16 1.5 -41 28 0;3 wave 114 143 2 17 -20;4 gull 37 24 3 130 -3 9 .57;5 spark 146 30 2 24;6 flag 12 145 2 47 20 r;7 signal 178 115 2 2;8 feather 109 76 2 -6 45;9 wave 112 143 2 26 -21',
74:'sea:72;0 glow 137 9 2 17 b;1 boat 8 78 3 96 2 5 .54;2 ping 94 147 2 31 b;3 path 29 132 3 67 25 3;4 path 101 155 2 62 -43 6;5 spark 96 137 3 39 b;6 glow 107 151 2 19;7 ripples 87 168 3 57;8 line 70 149 2 47 -3;9 heart 99 138 3 8',
75:'sky;0 gull 181 23 3 -113 1 6 .58;1 gull 175 41 3 -93 1 6 .52;1.2 gull 176 37 3 -106 -17 0 .5;1.4 gull 186 36 3 -100 23 6 .46;2 flock 185 49 4 -111 -13;3 glow 42 47 2 19;4 feather 108 28 3 31 54;5 wave 52 120 3 17 -36;6 dots 98 93 2 2;7 signal 50 119 1.45 1;8 signal 91 134 1.8 2;9 gull 53 57 3 116 -38 12 .62',
76:'sea:151;0 glow 137 94 2 16;1 spark 134 93 2 16;2 ping 144 92 1.5 10;3 line 107 107 2 46 -9;4 gust 86 25 3 111 -10;5 signal 91 93 1 1;6 signal 124 100 1 1;7 feather 175 56 2 -8 42;8 feather 105 37 2 9 39;9 wave 125 66 2 21 166;10 heart 114 80 3 7;11 glow 157 135 2 21;12 feather 173 73 3 -11 42;13 dots 114 98 2 2;15 glow 136 95 3 16',
77:'night;0 glow 143 27 2 15;2 gust 186 50 3 -147 -19;3 burst 53 53 1.6 17;4 wave 145 29 1.5 16 142;5 burst 145 31 1.45 32;6 spark 134 35 2 28;7 heart 141 48 2 8;8 gull 28 110 3.5 130 -90 33 1.14;9 travel 63 98 2 67 -59 20;10 wave 144 30 3 25 166;11 travel 149 30 3 -125 37 33;12 travel 16 66 3 161 -34 -31',
78:'sea:67;0 glow 30 26 2 22;1 signal 30 26 2 1;2 lamp 31 28 3 153 -10 28;3 glow 162 62 2 16;4 lamp 162 62 3 -125 -34 12;5 flag 75 142 3 68 -5 r;6 path 91 152 3 46 -17 18;7 shell 102 140 3 15 r;7 shell 124 140 3 15 r',
79:'sea:117;0 glow 152 92 3 22;1 shell 151 93 3 37;2 foam 129 173 3 50 33;3 travel 41 161 2 57 -11 14;4 glow 122 148 2 19;5 path 64 152 3 86 -60 9;6 spark 128 132 2 27;7 lamp 152 92 3 -56 78 57;7.22 boat 86 159 3 64 -64 1 .72;8 wave 150 91 2 39 158;9 clock 147 93 3 17',
// 同一扇窗，三份不同的紀念品
80:'sun;0 glow 91 177 2 17;1 shell 186 136 2 19;2 key 84 148 3 1.2;3 line 63 66 3 57 -2;4 boat 39 159 3 79 -2 5 .72;5 wave 176 137 2 23 195;6 lamp 181 124 3 -69 35 10;7 heart 87 123 3 7;8 glow 135 48 2 15;9 flag 123 43 3 -31 16 r;9.4 spark 134 53 2 16',
81:'sun;0 glow 97 61 2 16 g;1 shell 186 136 2 19;2 seed 98 60 1.8 6;2.5 bud 98 61 3 17;3 glow 92 165 2 17;4 drip 94 28 2 32 4;5 heart 149 83 3 7;6 bubble 128 49 2 5;7 gust 177 21 3 -109 20;8 feather 132 48 3 -39 84;9 bud 96 63 3 23;10 lamp 77 1 3 20 62 28 g;10 bud 97 63 3 24',
82:'sun;0 path 37 48 2 104 -7 21;1 shell 186 136 2 19;2 path 69 180 3 44 -6 9;3 wave 119 125 2 17 -34;4 glow 90 170 2 17;5 signal 137 54 1 1;6 ping 134 48 2 14;7 feather 124 43 2 -9 32;8 spark 126 47 2 19;9 gull 134 46 3 81 -31 11 .8;10 line 65 179 2 30 -13 b;11 glow 96 166 2 13 b;12 path 95 165 3 69 -127 28;12.45 boat 94 63 2.5 80 -37 15 .55'
};
window.islandScore=function(canvas,n,cues){
  const c=canvas.getContext('2d'),{cue,ambient}=paint(c);
  const [light,...entries]=scenes[n].split(';');
  const actions=entries.map(row=>{
    const [k,name,x,y,seconds,...args]=row.split(' ');
    const i=Math.floor(+k), [,from,to]=cues[i];
    const start=(from+(to-from)*(+k-i))/100;
    return {name,start,x:+x,y:+y,duration:+seconds,args:args.map(v=>v in tint?tint[v]:Number(v))}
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
