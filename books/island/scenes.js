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
    // An empty sunset background prevents stray white points among the seventeen birds.
    if(n===75)return;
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
  // All modes use the same three groups of five, five and seven birds.
  // Positions form non-overlapping arcs, clear of the painted lighthouse.
  function visitors(t,first,all){
    const places=[
      [24,18],[44,12],[66,18],[85,13],[104,22],
      [77,44],[96,38],[116,46],[136,35],[159,28],
      [87,69],[103,63],[120,71],[138,59],[154,67],[170,52],[187,43]
    ];
    for(let i=0;i<places.length;i++){
      const [x,y]=places[i], began=i<3?first:all, dt=Math.max(0,t-began);
      const strength=smooth(dt/1.1), u=1.26*i+dt*3.9;
      const s=(.76-.012*i)*(.94+.12*rand(i+1));
      c.save();
      c.translate(x+3.2*strength*(cos(dt*.93+i)-cos(i)),y+2.3*strength*sin(dt*1.8+.45*i));
      c.rotate(.09*sin(u*.3)+.16*strength*sin(dt+2*i));
      c.scale(s,s);
      const lift=.64+.18*cos(1.4*i)+strength*.56*sin(u);
      c.beginPath();
      c.moveTo(-.6,1.3);c.bezierCurveTo(-2,-1-5*lift,-6,-6*lift,-10,-5*lift);
      c.quadraticCurveTo(-3,-8*lift,0,-1.6);
      c.quadraticCurveTo(3,-9*lift,10,-7*lift);
      c.bezierCurveTo(6,-5*lift,4,-6*lift,.6,1.3);
      shape('#fffdf5','#643148',.52);
      oval(.1,.2,2.7,1.27,'#fff6dc','#8d4951',.34,-.18);
      dot(-2,.1,1.1,white);
      line([-2.6,0,-4,.45,-2.7,.6],'#964c32',.38,gold);
      line([1,.7,4,1.5,2.3,.2],pale,.55,white);
      c.restore()
    }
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
      case 'crew':{
        // A folded paper hull with one waving passenger, never an empty boat.
        // The distant boats cross the two clear bands of sky above and below the fixed fleet.
        const f=u*u*(3-2*u)*.19+u*.81,roll=sin(t*2.2+a*.17);
        c.translate(a*f,b*f+roll*1.6);
        c.scale(h,h);c.rotate(-.1+.042*roll);c.globalAlpha*=.91;
        const edge='#514069',skin=['#ffc692','#e7a16f','#f1b988'][d],hair=['#4c3241','#352738','#713f33'][d],coat=['#d5842c','#4687a2','#cb4854'][d];
        line([-18,-3,2,-10,18,-4,10,6,-10,6,-18,-3],pale,.77,'#a4c6f2');
        if(d===1)oval(-6,-12,3.1,2.9,hair,edge,.6);
        c.save();c.translate(1,-6);c.rotate(roll*.08);
        line([-6,5,-4,-3,2,-4,5,4],edge,.55,coat);
        oval(-.8,-9,6,6.1,hair,edge,.7);
        oval(.8,-8,4.8,5,skin,edge,.55);
        c.beginPath();c.moveTo(-5,-7);
        c.quadraticCurveTo(-4,-17,4,-12);c.lineTo(6,-10);c.lineTo(2,-11);
        c.lineTo(2,-10);c.lineTo(.7,-11);c.quadraticCurveTo(-1,-9,-5,-7);shape(hair);
        for(const k of [0,4])dot(k,-7.8,.57,edge);
        oval(2,-5.9,1,1.04,'#a73949');dot(-2.4,-6.5,.78,'#ec855f');
        c.translate(3.6,-1);c.rotate(.53+sin(t*5+d)*.34);
        line([0,1,0,-3],edge,3.7);line([0,1,0,-3],coat,2.85);
        line([0,-3,0,-6],skin,2.12);dot(0,-6,1.61,skin);c.restore();
        line([-18,-3,8,6,-10,6,-18,-3],pale,.94,'#cbecff');
        line([-11,6,18,-4,10,6,-11,6],pale,.99,'#729dd9');
        line([-6,5,9,1,4,5],white,.68);
        c.beginPath();c.arc(-6,1.85,1.58,.2,5.8);shape(null,'#65a4d3',.7);
        twinkle(18,-4,1.1+.8*roll);break
      }
      case 'penmarks':{
        for(let j=0;j<7;j++){
          const f=smooth(u*8-j);if(!f)break;
          const x=6.2*sin(1.9*j),y=j*3.75;
          c.save();c.translate(x*.2,-y);
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(2*f,-5*f,9*f,-8.1*f);
          shape(null,'#26457a',1.9);shape(null,'#fff2bb',.79);
          twinkle(f*9,-f*8,2.6*sin(f*PI)+.3);c.restore()
        }break
      }

      case 'mound':{
        for(let i=0;i<41;i++){
          const z=rand(i+12),q=clamp(u*1.35-.3*z);
          const x=(i%2?1:-1)*(2+20*z)*q,y=2-(28+rand(i)*54)*q*(1-q)+z*6*q;
          dot(x,y,.45+rand(i*4)*.87,i%3?'#edbd70':'#995830')
        }break
      }
      case 'watch':{
        c.rotate(-.75);oval(0,0,4.2,4.1,null,'#ffde75',.72);
        c.rotate(-1.15+1.8*smooth(u*2.7));line([0,.9,0,-3.6],'#603721',.6);
        dot(0,0,.62,ink);if(u>.4)twinkle(2.9,-2.5,3*sin(PI*(u-.4)/.6));break
      }
      case 'lift':{
        const z=1-Math.cos(u*turn);c.rotate(.082);
        c.translate(0,-1.78*z);
        line([-56,0,56,0],'#732e13',2.3);line([-56,-.45,56,-.45],'#ffc065',1.05);
        for(const i of [-1,1]){
          const x=i*32;
          line([x-5,1,x+5,1],'#c16925',3.3);
          line([x-5,.6,x+5,.6],pale,.49);
          line([i*54,-3,i*54,-5-3*z],gold,.83)
        }break
      }
      case 'paperedge':{
        const points=[[[17,180],[38,149],[72,152],[60,189]],[[67,191],[76,145],[111,144],[125,186]],[[128,187],[117,151],[147,148],[174,180]]][a];
        const [A,B,C,D]=points;
        const get=(x,y)=>[x[0]+(y[0]-x[0])*v,x[1]+(y[1]-x[1])*v];
        const l=get(B,A),r=get(C,D);
        line([...B,...l,...r,...C],pale,.9);
        const q=sin(PI*v)*3;
        line([...l,l[0]+q,l[1]-q,r[0]-q,r[1]-q,...r],'#feefbe',.7,'#e5cc91ad');
        twinkle(...r,3);break
      }
      case 'dish':{
        const q=smooth(Math.min(1,4*u))*smooth(Math.min(1,4*(1-u)));
        c.rotate(-.06);
        oval(0,2.6,21.9,6.4,'#bfb2a4','#795335',.55);
        for(const sign of [-1,1]){
          c.save();c.scale(sign,1);
          for(let i=0;i<4;i++)oval(10+i*3,7-i*1.3,4,2,'#f7efe0','#9e8979',.3,-.4);
          c.restore()
        }
        c.translate(0,-3.4*q);oval(0,1.5,22,7.8,'#d4bc90','#725438',.66);
        oval(0,0,22,7.5,'#fffaf0','#f2e2cb',.6);oval(0,0,17,5.4,'#eeebed','#dbc490',.46);
        oval(0,1.35,15,3.9,'#faf6f1');twinkle(15,-4,3.6);break
      }
      case 'straw':{
        const z=smooth(u*.96);
        c.rotate(-.13);c.beginPath();c.moveTo(-40,8);c.quadraticCurveTo(-3,11,32,-14*z);
        c.lineTo(31,-3*z+2);c.quadraticCurveTo(11,14,-40,9);shape('#bc8540','#59311d',.8);
        for(let i=1;i<=3;i++){
          c.beginPath();c.moveTo(-39,8);c.quadraticCurveTo(-3,12+i,31,-14*z+i*3);shape(null,'#f4cc7e',.81)
        }twinkle(32,-14*z,3);break
      }
      case 'chartedge':{
        const m=sin(v*PI/2);
        c.translate(0,-10*(1-m));c.rotate(a);
        line([-21,-4,-21,2,22,2,22,-6],'#8d512e',1.8);
        line([-21,-3,-21,1.5,22,1.5,22,-5],pale,.92);
        twinkle(21,2,3);break
      }
      case 'shade':{
        const sunx=-80+155*v;
        c.save();c.rotate(.41);
        const g=c.createLinearGradient(sunx-18,0,sunx+18,0);
        g.addColorStop(0,'#ffec8100');g.addColorStop(.5,'#fff2a34d');g.addColorStop(1,'#ffec8100');
        c.fillStyle=g;c.fillRect(sunx-18,-150,36,300);c.restore();break
      }
      case 'floattrail':{
        for(let j=0;j<3;j++){
          const q=(u+.19*j)%1;c.save();c.globalAlpha*=fade(q,.22);
          c.translate(-18*q,6*q+j*2);
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-7,2,-17,2.5);shape(null,j?pale:white,.68);
          c.restore()
        }break
      }

      case 'tread':{
        // Follow the actual depressions: the bird stops next to the third barefoot print.
        const foot=[[39,162],[42,114],[47,71],[68,38],[76,10]],claw=[[110,194],[101,178],[108,160],[101,144],[108,131],[101,116]];
        const shine=(pts,r,color)=>{
          pts.forEach(([x,y],j)=>{
            const z=clamp(u*(pts.length+.7)-j);if(!z)return;
            c.save();c.globalAlpha*=z;
            halo(x,y,r,color,.74);
            if(color===blue){c.globalAlpha*=.65;
              if(r<12)for(let f=-1;f<=1;f++)line([x,y+4,x,y,x+f*4,y-4+abs(f)*1.5],blue,.93);
              else{oval(x,y+2,4.5,9,'#62ddffe0',null,0,.35);
                for(let f=0;f<5;f++)dot(x-2+f*2.1,y-6-f*.8,1+.12*f,blue)}
            }
            twinkle(x,y-2,3.8*sin(z*PI),color);c.restore()
          })
        };
        if(a===1||a===3||a===5)shine(foot.slice(0,2),17,a===5?blue:gold);
        if(a===2||a===3||a===5)shine(claw,8,a===5?blue:gold);
        if(a===4)shine(foot.slice(2),13,gold);
        break
      }
      case 'heat':{
        for(let i=-1;i<=1;i++){
          const f=(t*.54+i*.35+1)%1;
          c.save();c.globalAlpha*=.7*sin(f*PI);
          c.translate(i*8,-f*29);c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(9,-9,-10,-13,1,-22);shape(null,'#fff9de',1.4);c.restore()
        }
        break
      }
      case 'coast':{
        const points=[[16,176],[28,167],[43,165],[32,161],[26,165],[20,159],[28,152],[51,149],[65,153],[72,151],[81,144]];
        const f=v*(points.length-1),n=Math.min(Math.floor(f),points.length-2),rem=f-n;
        const x=points[n][0]*(1-rem)+points[n+1][0]*rem, y=points[n][1]*(1-rem)+points[n+1][1]*rem;
        line([...points.slice(0,n+1).flat(),x,y],blue,1.06);twinkle(x,y,4.8);break
      }
      case 'loops':{
        for(let i=0;i<7;i++){
          const f=clamp(u*8.2-i);if(!f)continue;
          let y=b+[0,7,14,28,36,44,52][i];
          c.save();c.globalAlpha*=.86;
          c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(f*a*.48,y-f*5,f*a,y-f*4);
          shape(null,pale,1.06);twinkle(f*a,y-f*4,3.5*sin(f*PI));c.restore()
        }break
      }
      case 'mapline':{
        const p=[],point=v=>[130+53*v+2*sin(v*14),162-42*v+6*sin(v*5.7)];
        for(let i=0;i<=48;i++)p.push(...point(v*i/48));
        line(p,'#e8f2f4',2.15);line(p,'#31579a',1.15);
        const [x,y]=point(v);c.translate(x,y);c.rotate(.69);
        line([-1,-5,0,0,1,-5],'#784727',.46,'#e8c895');
        line([0,0,0,-1.6],'#253d69',1);
        line([0,-5,0,-23],ink,3.6);line([0,-5,0,-23],'#2782e3',2.65);twinkle(0,0,3.1);break
      }
      case 'drawcircle':
        c.beginPath();c.arc(0,0,a,-PI/2,turn*v-PI/2);shape(null,'#fff4d0',1.05);
        twinkle(a*sin(turn*v),-a*cos(turn*v),3.4);break;
      case 'open':{
        const q=sin(PI*smooth(u));
        c.save();c.scale(1,q);
        line([-16,0,-14,11,16,11,16,0,-16,0],ink,.7,'#51301c');
        line([-14,10,15,10,15,22,-14,22,-14,10],ink,.8,'#b67334');
        line([-13,12,14,12],pale,.7);dot(.5,16,2.4,ink);dot(0,15,1.85,gold);c.restore();
        halo(0,5,16,gold,q*.71);break
      }
      case 'bow':{
        // Draw both loops outward from the knot following the folded lace.
        for(let j=-1;j<=1;j+=2){
          const pts=[];
          for(let k=0;k<=40;k++){
            let z=v*PI*k/40;
            pts.push(j*a*sin(z),-4*sin(z*2)-2.1*sin(z))
          }
          line(pts,'#992622',2.3);line(pts,'#f66c4d',1.52);line(pts,'#ffd89f',.47);
        }
        twinkle(0,0,4.1);break
      }
      case 'glass':{
        c.scale(1,.49);c.rotate(t*.95*b);
        oval(0,0,a,a,null,pale,1.45);
        for(let k=0;k<12;k++){
          c.rotate(PI/6);petal(0,-3,a*.79,0,.72)
        }twinkle(0,0,a*.36);break
      }
      case 'dew':{
        for(let j=0;j<7;j++){
          const q=clamp(u*1.65-.09*j),x=-11*j+2*sin(j*3),y=41+2*sin(j)-7*sin(j*.97);
          c.save();c.translate(x*q,q*y);if(q<1)droplet(0,0,2);
          else twinkle(0,0,2.3+sin(t*4+j));c.restore()
        }break
      }
      case 'flame':{
        c.rotate(.08*sin(t*8));halo(0,0,12,gold);
        oval(0,0,1.4,3+.8*sin(t*7),white);break
      }
      case 'palm':{
        c.rotate(.55*sin(t*8));line([0,0,0,-4],'#241c29',.75);
        dot(0,-4,.95,'#241c29');break
      }
      default:throw Error('Unknown Island illustration effect '+name)
    }
  }
  return {cue,ambient,visitors}
}
// Scene = ambience (optional sea level), then phrase[.fraction], motif, x, y,
// duration in seconds and motif parameters. The final three scores share the shell and cake shots until the drawer opens.
const scenes={
// 博物館與螺旋島
1:'sun;0 shell 114 145 3 32;1 travel 21 22 2 68 11 12;2 glow 114 144 2 26;3 wave 102 139 2 24 -140;4 signal 116 147 .8 1;5 signal 116 147 1.1 2;6 shell 115 146 4 39;7 spark 113 138 3 41;9 wave 90 113 2 21 -5;11 ping 62 166 2 15;12 wave 117 145 3 39 -85',
2:'sea:146;0 gust 20 30 3 158 -5;1 travel 24 115 2 118 11 16 b;2 line 85 119 2 22 40 b;3 boat 48 168 3 95 3 4 .89;4 spark 119 117 2 18 b;5 tide 96 155 3 189 -10 32;5.3 foam 41 143 2.7 42 37;6 wave 81 75 2 27 -64;7 feather 132 49 2.6 -25 46;8 tide 99 163 4 194 -8 41;8 foam 157 137 3 38 29',
3:'sea:50;0 spark 53 174 2 16;1 mound 52 170 1.4;2 drawcircle 41 174 1 8;2.41 drawcircle 61 174 1 8;3 glow 139 139 1.8 9;4 watch 139 139 1.95;5 scan 159 9 3 -70 44 11;6 wave 159 11 2 29 149;7 shell 168 42 2 12;8 clock 44 33 2.5 12;10 boat 85 52 3 61 0 3 .44',
4:'sun;0 glow 85 115 2 18;1.5 burst 95 65 1.1 21;1.64 wave 89 67 .85 20 -85;1.6 lift 113 65 1.05;2 heat 79 105 2.6;2.1 heat 146 108 2.5;3 travel 94 61 2 24 -31 5;4 glow 116 28 2 25;5 ripples 45 93 2.4 17;6 ping 144 153 2 17;7 travel 122 164 2 47 1 12;8 glow 87 125 2 19;9 dots 81 150 2.5 3 a 17;11 spark 134 123 2 18',
5:'sea:12;0 flag 93 94 3 53 19 r;2 line 141 133 1.8 12 -21 r;4 flag 91 93 3 56 19 r;5 steps 4 165 2.5 4 18 -1;6 wave 94 93 .9 16 -37;7 wave 94 93 .9 18 -37;8 wave 94 93 .9 22 -37;9 glow 61 68 2 13;10 heart 81 75 2 7;11 flag 94 94 2 -45 27 r;12 feather 34 92 2.6 -6 53',
6:'wood;0 glow 126 108 2 21;1 travel 71 157 3 54 -80 35;2 spark 106 117 2 30;3 ping 101 108 .94 17;4 signal 126 108 1.36 2;5 shell 126 108 2 13;6 signal 103 106 .75 1;8 signal 103 106 1.23 2;10 burst 126 108 1.5 21;11 arc 126 108 2 15;13 signal 99 108 .8 1;15 signal 99 108 1.2 2',
7:'wood;0 glow 166 46 2 19;1 travel 180 48 2 3 -11 0;1.35 paperedge 0 0 1.3 0;1.58 paperedge 0 0 1.3 1;1.78 paperedge 0 0 1.3 2;2 path 7 48 3 123 12 12;3 travel 39 176 2 114 -5 -3;4 ping 96 166 2 14;5 spark 95 167 1.75 19;6 drip 98 152 1.7 13 0;6.45 ripples 98 165 1.75 13;7 scan 170 36 2 7 38 10;8 wave 133 90 2 17 130;9 glow 163 51 2 18;11 travel 44 162 2 107 -5 9',
8:'night;0 glow 75 178 3 19;1 gust 17 14 2 145 8;2 fog 80 108 4 32 24;3 spark 77 110 2 15;4 heart 131 86 2 7;5 wave 82 93 2 23 -12;6 wave 142 121 2 19 -140;7 glow 76 177 4 26;8 feather 170 127 3 -25 40',
9:'night;0 glow 171 17 2 18 b;1 travel 170 16 3 -31 98 19 b;1.5 ripples 138 117 2 23;2 line 112 125 2 47 -12 w;3 glow 139 115 3 21 b;4 dots 120 123 3 3 b 16;5 drip 136 80 2 39 2;6 steps 103 133 2 3 12 -6;7 feather 153 60 2.7 -20 49;8 shell 138 114 2 26 b;9 ping 170 151 1 13',
10:'night;0 glow 86 151 2 25 b;1 fog 118 75 3 81 43;2 steps 84 155 3 4 13 -22;3 feather 69 105 2 13 40;4 ping 127 119 2 16 b;5 path 85 152 3 29 -104 12;6 glow 122 53 2 13 b;7 steps 139 47 2 1 0 0;8 glow 113 39 3 16',
11:'rain;0 glow 105 120 2.6 22 b;1 lamp 126 18 2 -24 78 14;2 steps 18 168 2.6 5 11 -8;3 gust 9 33 3 143 9;4 travel 98 64 2 9 56 2 b;5 line 99 117 2 6 27 b;5.45 ping 105 142 1.7 9;6 palm 106 132 2.4;6 wave 106 131 2 14 -20;7 drip 105 150 1.65 44 1;8 foam 102 188 1.5 52 32',
12:'wood;0 glow 106 79 2 24 b;1 glow 50 63 1.7 19 b;1.35 glow 109 70 1.7 19 b;1.7 glow 158 79 1.7 19 b;2 spark 57 66 2 21;3 travel 49 17 3 101 26 14;4 drip 155 114 2 31 1;5 ripples 160 144 2 23;6 gust 12 30 2 120 -9;7 bud 185 39 2 16;8 leaf 175 56 2 21',
13:'wood;0 arc 118 153 2 28 1;1 spin 118 153 2 36 .35;2 burst 56 92 1 13 r;3 dots 85 150 2 3 b 25;4 drip 115 118 2 32 2;5 shower 115 120 1.65 1 29;6 shower 115 120 2 3 29;7 shower 115 120 2 2 29;8 ripples 119 152 3 45;9 ping 87 136 2 17;10 spin 119 152 2.8 35 1;12 spark 116 153 2 32 b',
14:'sea:66;0 ripples 67 101 2 29;1 path 67 104 2 64 -40 -9;3 glow 70 105 2 21;3.4 glow 130 122 2 20;4 drip 93 45 2 49 0;5 dots 77 134 2 3 b 19;6 tide 95 114 3 140 -17 15;7 wave 132 119 2 15 -73;8 foam 130 119 2 24;9 ripples 77 104 2 21;10 tide 99 139 3 132 -22 25',
15:'sea:146;0 ripples 111 162 2 31;1 glow 125 175 2 20 b;2 arc 122 113 1.7 16 .6;3 arc 122 171 1.7 16 -.6;4 wave 131 120 1.5 23 0;5 wave 130 169 1.6 21 0;6 ripples 102 148 2 40;7 foam 97 143 2 41 33;8 signal 125 144 .7 1;9 signal 125 144 1 2;10 ping 102 140 2 19',
16:'sun;0 glow 151 134 2 16 b;1 spark 155 105 2.6 34;2 travel 171 105 2 -20 29 4 b;3 notes 151 132 2 -10 46;4 glow 151 134 2 23 b;5 shower 155 95 2 3 40;6 wave 141 133 2 22 -150;7 ripples 150 134 2 29;8 feather 109 91 2 18 43;9 foam 151 136 2.7 27 24',
// 樹屋、紅線和暴雨
17:'sun;0 shell 115 124 2 12 b;1 glow 115 124 3 14 b;2 notes 115 124 2 -7 26;3 wave 115 124 3 17 2;5 gull 23 30 3 99 -11 8 .63;6 glow 148 24 2 19;8 feather 69 57 3 13 38;10 ping 115 124 2 14 b',
18:'rain;0 foam 99 120 2 31 19;1 drip 18 12 2 77 0;2 ripples 106 119 3 62;3 shower 105 67 3 3 48;4 drip 115 41 2 74 -18;5 ping 94 119 2 15 b;6 glow 96 119 3 22;7 wave 106 118 2 22 3;9 shell 98 150 3 14',
19:'wood;0 spark 112 46 2 25;1 glow 90 165 2 18;2 dots 60 175 2 4 a 24;3 arc 106 147 2 19 1;4 travel 94 144 2 17 -107 15 b;4.66 glow 111 41 1.4 22;5 line 102 119 2 37 0;6 glow 119 127 2 19;8 feather 144 80 3 -25 45;9 drip 76 131 2 33 -6;10 ripples 68 168 2.4 24;11 spark 111 128 2 21',
20:'wood;0 glow 139 71 2 22;1 fog 101 151 4 166 90;2 path 98 160 2 34 -79 6;3 gust 38 30 3 125 -10;4 line 121 79 2 40 -6;5 signal 139 71 2 1;6 wave 146 70 2 22 23;7 glow 139 71 2 17;9 flag 139 75 3 -12 51 r',
21:'wood;0 glow 88 124 2 13;1 path 17 61 2 76 -41 10;2 travel 93 22 2.4 -6 95 -4;3 loops 54 0 3.7 66 77;4 wave 87 85 1.3 17 30;5 ping 137 138 2 10 r;6 travel 174 166 2 -36 -26 5 r;6.4 signal 174 157 1.7 2 r;7 spark 93 94 2.8 35',
22:'sun;0 glow 94 129 2 13 g;1 spark 109 141 2 20 g;2 travel 154 149 2 -30 -14 5;3 ping 109 141 2 18 g;4 signal 94 128 1.5 2;4.38 drawcircle 94 129 1.5 7;5 glow 116 135 2 22;6 line 174 136 2 0 -17;7 spark 174 118 2 11;8 wave 43 99 2 16 95;10 dots 36 97 2 2',
23:'wood;0 arc 131 69 2 18 .6;1 travel 93 133 2 20 -58 -4;2 notes 135 83 3 -23 40;2.54 notes 155 85 2 20 33;3 feather 146 87 2 6 62;4 glow 156 113 2 13;5 wave 120 61 2 15 206;6 wave 131 84 2 14 71;8 steps 118 176 3 5 13 -6;9 spark 118 80 2 21',
24:'wood;0 gust 8 40 2 150 -18;1 line 12 63 3 109 -56 b;2 lamp 87 8 2 -59 46 21;3 path 33 62 2 95 -52 2;4 bud 155 177 2 16;5 flag 22 39 3 111 -14 b;6 line 36 40 3 85 -29;8 feather 71 19 2 -13 26;9 steps 30 51 3 8 12 -5;10 gust 24 22 2 107 -13;11 spark 126 13 2 21 b',
25:'sun;0 flag 98 28 2 15 -4 a;1 burst 73 28 1.1 12;2 travel 35 138 2.5 5 -124 -5;3 feather 134 29 2 -6 32;4 glow 143 39 2 17;5 signal 80 74 1 1;5.2 signal 56 90 1 1;5.4 signal 81 102 1 1;5.6 signal 46 116 1 1;5.8 signal 60 138 1 1;6 signal 126 93 1 1;6.3 signal 101 138 1 1;6.6 signal 145 127 1 1;7 wave 66 110 2 16 -39;8 travel 62 122 2 57 -31 8;9 wave 154 38 1.4 18 167;10 spark 128 107 2 24;11 path 50 112 2 78 -12 16;14 glow 140 129 1.8 16',
26:'wood;0 glow 136 32 2 24;1 scan 111 96 3 37 -60 11;2 spark 137 34 3 20;3 line 126 24 1 28 18;4 flag 144 49 3 48 40 a;5 gust 53 13 2 141 10;6 ping 136 30 1.6 15;7 path 106 94 2 31 -64 -13;8 glow 139 31 2 12;10 feather 142 112 2 -20 44',
27:'wood;0 bud 102 125 2 24;1 travel 21 159 3 157 -5 11;2 bud 72 123 2 14;2.43 bud 125 124 2 17;3 line 50 150 3 105 -2 g;4 burst 119 164 2 12;4.45 burst 36 169 2 11;5 dots 27 149 2 3 a 64;6 wave 70 61 2 19 31;7 ping 99 144 2 21 g',
28:'sea:95;0 spark 128 81 2 25;1 tide 91 151 3 183 -7 42;2 glow 143 53 2 23;3 ping 46 62 1 13;3.34 ping 31 115 1 13;3.68 ping 164 121 1 13;4 burst 182 110 2 17;5 signal 78 86 2 2;7 wave 37 111 2 22 28;8 path 131 82 2 -44 20 -5;9 spark 124 82 3 19',
29:'sun;0 ripples 101 168 2 20;1 path 38 165 2.7 122 1 12;2 signal 47 164 1.5 1;2.26 signal 104 159 1.5 1;2.6 signal 161 158 1.5 1;3 glow 108 151 2 17 g;4 line 24 171 1.7 48 0 b;4.25 line 80 167 1.7 51 0 b;4.55 line 139 161 1.7 48 0 b;6 ping 157 150 2 13;7 bud 38 159 2 11;8 travel 110 156 2 -7 -125 11 b;9 fog 110 43 3 81 35;10 gust 162 30 2 -115 17',
30:'night;0 gust 175 32 2 -139 18;1 fog 125 100 3 127 50;2 feather 136 40 2 -24 62;3 signal 23 45 3 3 r;4 tide 149 144 3 103 -7 19;5 glow 20 45 3 24;6 ping 23 50 1.2 13;8 scan 184 94 3 -87 25 7;9 gust 188 69 3 -159 28;11 glow 23 48 2 23',
31:'night;0 glow 84 150 2 25;1 shower 134 5 2 4 31;2 heart 95 95 2.5 8;3 bolt 151 0 .85 -22 40;4 wave 126 168 1.7 24 -42;5 gust 153 138 2 49 -6;6 glow 85 149 2 20;7 heart 96 97 2 6;8 wave 120 170 2 19 -130;9 feather 155 91 3 7 50;10 wave 124 169 1.6 17 -38;11 heart 126 144 1.6 6',
32:'sun;0 glow 133 112 2 20 g;1 signal 144 90 2 2 g;2 lamp 188 19 2 -53 70 18;3 line 33 62 2 48 46 r;4 bud 134 110 3.4 24;5 spark 134 99 3 24;6 glow 134 110 2 18 g;7 boat 52 179 3 96 -4 5 .72;8 path 111 176 2 22 -64 13',
// 黃銅鯨魚、回聲灣
33:'rain;0 bud 107 172 2 20;1 ripples 104 184 3 56;2 gust 22 21 2 124 9;3 travel 71 135 1.6 -7 44 3;4 drip 106 113 2 42 -2;5 wave 93 91 2 21 29;7 spark 77 171 2 16;8 leaf 104 168 3 19;9 glow 106 155 2 19 g;10 bud 107 168 2.6 25',
34:'sea:138;0 flag 88 82 3 81 -13 r;1 glow 76 107 2 19 g;2 flag 88 82 3 89 21 r;3 gust 16 26 2 170 31;4 wave 78 146 2 23 10;5 ripples 103 169 2 44;7 steps 25 181 3 8 19 -2;8 travel 99 144 2 51 36 14 g;8.82 glow 150 180 3 15 g;9 notes 150 180 2 -16 35;10 steps 148 177 3 4 -23 -6',
35:'sea:23;0 glow 86 127 2 19;1 tide 96 43 2 173 4 -28;2 foam 33 149 2 27 14;3 spark 86 123 2 27;4 line 27 99 2 36 43;5 spin 87 127 2 12 1.7;6 clock 83 65 2 12 1;7 feather 136 34 2 21 47;8 glow 164 87 3 20 g',
36:'sun;0 notes 164 121 2 -36 35;1 glow 98 106 2 17;2 burst 100 106 1.2 12;3 travel 101 133 2 66 -12 18;4 dots 157 119 2 3 a 9;5 line 33 185 2 48 -8;6 spark 169 118 2 20;7 spin 135 174 2 16 2;9 notes 97 116 3 14 49;10 wave 98 131 2 21 -26;11 signal 147 123 1 1;12 signal 166 121 .8 1;13 signal 181 118 .8 1;15 spin 135 174 3 14 1;17 notes 106 115 2 12 32',
37:'sun;0 notes 132 81 2 30 42;1 glow 112 135 2 24;2 shell 111 58 2 31;3 line 42 118 2 40 11;4 notes 114 80 3 37 46;5 wave 120 63 2 35 10;6 arc 111 134 2 23 2;7 spark 125 58 2 41;8 lamp 116 65 3 88 -34 86 g;8 glow 112 134 3 67 g',
38:'sea:167;0 glow 130 23 2 25 g;1 lamp 99 181 2 -1 -161 81 b;2 arc 106 38 3 37 .46;3 spark 100 63 2 30;4 shell 100 180 2 24 b;5 lamp 99 181 3 1 -158 78 g;6 ripples 95 178 3 52;7 feather 143 91 3 0 55;8 wave 109 69 3 26 51;9 wave 169 155 1.8 16 -128',
39:'sun;0 glow 69 142 2 17;1 travel 28 180 2 117 -26 12;2 coast 0 0 2.5;3 ping 107 158 1.7 13;4 gust 175 130 2 -119 7;5 tide 42 178 2 66 2;6 arc 177 134 2.5 14 2;7 coast 0 0 2.8;8 notes 177 128 2 -14 35;9 glow 107 162 2 14;10 spark 91 148 2 14;11 travel 46 151 2 37 -7 3',
40:'wood;0 clock 113 146 2 63;1 glow 97 103 2 15;2 wave 118 54 2 19 -16;3 travel 52 57 3 113 -5 38;4 lamp 86 39 3 -31 117 15;5 path 112 141 3 -74 19 8;6 wave 118 52 1.4 25 -23;7 wave 65 147 2 30 -68;9 spark 113 145 3 35',
41:'sea:85;0 scan 141 9 2 -44 103 15;1 glow 154 26 2 18;2 path 71 111 3 61 -43 37;3 path 133 157 3 -20 -69 -18;4 wave 95 108 1.4 29 0;5 gust 156 50 2 -132 56;6 ripples 102 104 3 51;7 wave 111 117 2 28 193;8 wave 80 97 3 36 35',
42:'sea:41;0 notes 107 132 2 -16 48;1 path 70 96 3 82 -3 -10;2 signal 72 143 1.1 1;2.33 signal 106 145 1.1 1;2.66 signal 136 137 1.1 1;3 wave 105 139 2 27 -80;4 glow 72 143 .62 18;5 glow 106 145 .61 18;6 glow 136 137 .6 18;7 glow 72 143 .62 17;8 glow 106 145 .62 17;9 glow 136 137 .58 17;10 glow 72 143 .6 17;11 glow 106 145 .75 17;12 gust 59 87 2 77 2;13 notes 105 140 2 0 31;16 spark 106 137 2 21;17 dots 72 166 2 3 a 32;19 wave 107 138 2 21 -74',
43:'sea:95;0 glow 87 152 2 21 b;1 notes 127 120 2 22 35;2 travel 44 84 2 43 69 -5 b;2.43 travel 165 90 2 -41 29 6;3 arc 101 134 2 29 1;4 glow 124 119 2 21;5 tide 113 170 3 120 4 14;6 wave 72 64 2 22 43;7 ripples 104 144 3 42;8 spark 91 153 2 18 b;10 tide 97 158 2 114 2',
44:'sun;0 arc 76 88 2 44 .7;1 glow 67 80 3 27 b;2 burst 155 129 1 15;3 path 115 142 2 49 -4 11;5 shell 71 86 3 26 b;6 ping 74 93 2 17 b;7 wave 129 114 2 23 2;8 steps 122 161 3 4 13 0;9 spark 68 82 2 30 b',
45:'sea:47;0 tide 92 137 2 160 -5;1 shell 153 154 3 24;2 tide 147 161 2 94 -13;3 shell 152 154 2 24;4 shell 70 164 2 35;5 wave 109 48 3 33 75;6 glow 109 33 2 19;7 feather 131 63 2 -12 47;8 signal 74 166 .9 1;9 signal 156 154 .9 1;10 tide 92 61 3 92 2 11;11 glow 109 41 2 13',
46:'sea:0;0 ripples 174 41 2 23;1 tide 160 72 2.6 149 65 -18;2 tread 0 0 1.6 1;3 tread 0 0 1.75 2;4 tread 0 0 2.2 3;5 tread 0 0 2.6 4;6 fog 72 135 2.8 87 31;7 tread 0 0 3.1 5;8 signal 43 109 1.4 1 b;9 heart 82 119 2 6;10 boat 112 16 2 81 28 6 .6;11 feather 99 92 2 2 26;12 ping 36 158 2 13;13 clock 158 120 2.2 13 .5;14 tide 160 58 2 112 46 -12',
47:'sun;0 glow 103 131 2 16;1 flag 79 84 3 29 63 r;2 shell 101 133 3 18;3 signal 103 149 2 1;4 heart 104 144 2 6;5 spark 107 135 3 28;6 flag 86 91 2 43 36 r;7 lamp 158 5 3 -66 136 23',
48:'night;0 glow 105 146 2 22;1 signal 117 96 2 1;2 flag 61 111 3 88 5 r;3 wave 68 88 2 24 -2;4 gull 36 38 3 117 -9 17 .72;6 feather 113 66 2 -26 39;7 heart 103 142 3 9;8 glow 120 91 2 19;9 dots 95 144 2 2;10 shell 105 146 2 18;11 spark 104 143 3 26',
// 沒有催促的第三拍
49:'sun;0 gust 47 160 2 95 -4;1 gust 54 161 2.8 67 18;1.38 mound 131 185 1.8;2 straw 125 150 1.85;3 chartedge 78 190 1.7 .18;3.11 chartedge 148 177 1.7 .06;3.29 glow 95 182 2 17;3.45 glow 158 169 2 16;4 wave 151 89 2 19 139;5 lamp 23 38 2 83 125 16;6 glow 31 34 2 13;8 ping 102 91 2 14;9 drip 135 132 2 36 3',
50:'sun;0 glow 81 141 2 17 b;2 path 66 119 2 33 29 6;3 drip 79 83 2 12 0;4 signal 148 78 2.2 3;5 glow 85 89 1.5 12;6 wave 82 76 1.8 15 14;7 gust 33 22 2 113 1;8 feather 175 116 3 -21 33;9 path 35 184 2 4 -60 9;9 shade 100 100 5.9;10 lamp 191 20 3 -76 139 25',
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
67:'sky;0 spark 102 57 3 70;1 lamp 102 12 3 2 110 51;2 spark 46 58 3 37 b;2.42 spark 168 55 3 33;3 glow 34 164 1.9 20 r;3.33 glow 101 173 1.9 20 b;3.66 glow 166 165 1.9 20;4 signal 100 174 2 2 b;5 travel 105 168 3 46 -120 34;6 dots 56 44 2 3 a 45;6.3 line 56 44 2 90 0;7 glow 145 45 2 17;8 arc 105 12 2 18 .6;9 glass 34 164 2.2 23 1;9.2 glass 100 175 2.2 24 -1;9.4 glass 167 165 2.2 22 1;10 lamp 101 59 2 90 0 14;11 glow 189 60 2 11',
68:'sky;0 gust 22 47 2 123 -13;1 crew -13 188 7.8 230 -33 .7 0;1.22 crew -12 27 8.8 226 -27 .35 1;1.47 crew -16 203 7.9 230 -21 .87 2;1 floattrail 35 71 3.4;1.1 floattrail 105 60 3.3;1.2 floattrail 151 85 3.3;1.35 floattrail 86 104 3.3;1.5 floattrail 28 127 3;1.6 floattrail 133 134 2.7;2 glow 42 61 1.7 13;3 spark 117 43 2 13;3.32 glow 164 65 1.5 14;3.65 crew -19 165 6.8 240 -30 .49 1;4 glow 95 92 1.7 18;5 signal 114 68 1.64 2;6 wave 101 74 2 21 -19;7 wave 101 74 1.32 22 -26;8 wave 101 74 1.4 26 -31;9 wave 101 74 2.3 33 -24;9.32 heart 93 69 1.8 6;10 travel 105 74 2 75 -49 12',
69:'wood;0 spark 81 23 2 21;1 gust 10 27 2 137 -4;2 glow 158 12 2.1 18 b;3 dew 152 -14 2.6;4 spark 80 24 2.4 18;5 signal 77 24 1 1;6 feather 109 22 3 -24 47;7 glow 142 85 2 17;8 lamp 179 79 2 -32 28 14;9 signal 81 24 2.2 3;10 steps 102 184 3 4 6 -13;11 heart 114 148 2 6;12 wave 90 21 2 22 22;13 spark 80 23 2 16',
70:'wood;0 heart 145 90 2 8;1 wave 127 70 2 17 181;2 signal 129 71 .82 1 g;3 signal 129 71 1.2 2 g;4 gust 14 17 3 153 2;5 leaf 31 60 2 20;6 path 126 175 2 45 -5 5;7 bud 155 76 3 27;9 glow 120 89 3 18;10 wave 118 76 2 17 18;11 wave 46 122 2 17 -30;12 notes 112 135 2 25 39',
71:'sun;0 glow 40 119 2 19;1 travel 33 134 3 126 1 4;2 path 17 114 2.6 48 2 15;3 drawcircle 89 123 1.5 12;3.38 drawcircle 115 123 1.5 12;4 wave 111 114 2 15 -92;5 ping 101 122 2 19;6 signal 100 119 1.5 2;7 glow 164 123 2 21;8 spark 164 123 2 27;9 line 140 153 2 54 0;10 feather 176 96 2 -21 37',
72:'sun;0 spark 82 105 2 25;1 travel 46 92 3 129 -7 3;2 heart 141 62 2 6;3 path 80 168 1.4 48 -6 7;4 dots 92 179 1.8 2 a 37;5 feather 84 80 2 -24 30;5.4 glow 114 117 2.7 18;6 dish 115 116 3.17;7 wave 107 96 1.9 19 15;8 foam 76 62 2 24 13',
73:'night;0 travel 133 1 2 -60 33 0;1 glow 117 156 2 17;2 travel 184 8 1.6 -63 41 1;2.47 travel 176 16 1.5 -41 28 0;3 wave 114 143 2 17 -20;4 gull 37 24 3 130 -3 9 .57;5 spark 146 30 2 24;6 flag 12 145 2 47 20 r;7 signal 178 115 2 2;8 feather 109 76 2 -6 45;9 wave 112 143 2 26 -21',
74:'night;0 glow 146 12 2 18 b;1 gust 18 90 3 141 -23;2 ping 95 125 2 19;3 path 20 117 2.6 59 19 7;4 penmarks 127 138 2.25;5 feather 152 65 3 -28 41;6 open 99 151 2.9;7 glow 102 154 2 15;8 line 84 147 2 29 -2;9 heart 99 143 2 8',
75:'dusk;0 glow 43 48 2 14;1 ping 24 18 1.45 8;1.18 ping 44 12 1.4 8;1.36 ping 66 18 1.4 8;2 gust 111 88 2.3 89 -13;3 glow 43 48 2.2 19;4 feather 103 41 2.2 23 49;5 wave 39 126 1.5 19 -27;6 dots 71 101 2 2;7 signal 46 127 1 1;8 signal 89 143 1 1;9 wave 100 72 2 15 -45',
76:'sea:151;0 glow 137 94 2 16;1 spark 134 93 2 16;2 ping 144 92 1.5 10;3 line 107 107 2 46 -9;4 gust 86 25 3 111 -10;5 signal 91 93 1 1;6 signal 124 100 1 1;7 feather 175 56 2 -8 42;8 feather 105 37 2 9 39;9 wave 125 66 2 21 166;10 heart 114 80 3 7;11 glow 157 135 2 21;12 feather 173 73 3 -11 42;13 dots 114 98 2 2;15 glow 136 95 3 16',
77:'night;0 glow 143 27 2 15;2 gust 186 50 3 -147 -19;3 burst 53 53 1.6 17;4 wave 145 29 1.5 16 142;5 burst 145 31 1.45 32;6 spark 134 35 2 28;7 heart 141 48 2 8;8 gull 28 110 3.5 130 -90 33 1.14;9 travel 63 98 2 67 -59 20;10 wave 144 30 3 25 166;11 travel 149 30 3 -125 37 33;12 travel 16 66 3 161 -34 -31',
78:'sea:52;0 glow 31 22 2 22;1 signal 31 22 1.3 1;2 lamp 31 22 3 153 -5 31;3 signal 185 49 2 2;4 lamp 185 49 3 -149 -26 11;5 flag 112 158 2.85 37 -15 r;5.5 travel 149 144 1.6 28 -32 -6;6 path 99 175 2 33 -11 -5;7 bow 132 164 3 17;7.6 spark 132 164 1.25 12',
79:'sea:117;0 glow 152 92 3 22;1 shell 151 93 3 37;2 foam 129 173 3 50 33;3 travel 41 161 2 57 -11 14;4 glow 122 148 2 19;5 path 64 152 3 86 -60 9;6 spark 128 132 2 27;7 lamp 152 92 3 -56 78 57;7.22 boat 86 159 3 64 -64 1 .72;8 wave 150 91 2 39 158;9 clock 147 93 3 17;10.73 signal 151 96 .71 1;11 signal 151 96 .86 2;12 glow 45 120 1.6 14;13 wave 45 115 1.5 18 -34;14 ping 151 96 1 15;15 lamp 151 94 2 -81 27 23;16 clock 147 91 2.6 13 1;17 spark 154 87 2 38',
// 三個結局從同一段生日回憶開始
80:'sun;0 glow 123 66 2 18;1 shower 49 13 2 4 27;2 shell 122 66 2 17;2.48 wave 124 65 1.7 12 165;3 signal 122 66 .56 1 b;4 signal 122 66 .77 2 b;5 shower 59 10 1.65 4 25;6 leaf 127 68 1.3 8;7 steps 124 70 1.1 2 11 -4;8 leaf 146 54 1.7 10;9 glow 122 67 1.7 15;10 feather 129 67 2.2 -17 29;11 wave 121 66 1.3 16 165;12 wave 100 71 1.4 17 -10;13 heart 111 55 1.4 5;14 flame 100 120 3;14.55 spark 106 157 2.4 22;15 glow 142 82 1.5 13;16 signal 79 76 1.4 1;16.32 signal 129 76 1.36 1;17 travel 170 136 2 0 13 4;18 glow 148 184 2.5 15;18.45 line 134 184 1.5 -34 1;19 line 33 144 2 77 -2;19.38 lamp 85 117 2.5 4 37 20;20 boat 43 183 2 44 -11 3 .62;21 wave 98 71 1.6 14 40;22 glow 86 161 2.6 18;23 heart 119 108 1.9 7;24 glow 157 21 1.5 13;25 flag 144 24 2.5 -8 7 r;25.42 spark 136 32 1.8 12',
81:'sun;0 glow 123 66 2 18;1 shower 49 13 2 4 27;2 shell 122 66 2 17;2.48 wave 124 65 1.7 12 165;3 signal 122 66 .56 1 b;4 signal 122 66 .77 2 b;5 shower 59 10 1.65 4 25;6 leaf 127 68 1.3 8;7 steps 124 70 1.1 2 11 -4;8 leaf 146 54 1.7 10;9 glow 122 67 1.7 15;10 feather 129 67 2.2 -17 29;11 wave 121 66 1.3 16 165;12 wave 100 71 1.4 17 -10;13 heart 111 55 1.4 5;14 flame 100 120 3;14.55 spark 106 157 2.4 22;15 glow 142 82 1.5 13;16 signal 79 76 1.4 1;16.32 signal 129 76 1.36 1;17 glow 101 137 2 18 g;18 seed 105 122 1.55 4;18.39 bud 105 115 2 15;19 glow 107 161 2 17;20 drip 99 92 2 36 1;21 heart 110 77 2 6;22 bubble 103 130 2 5;23 gust 178 23 2 -109 20;24 feather 177 23 2.8 -45 78;25 leaf 108 108 1.6 10;26 lamp 106 29 2.1 1 88 30 g;26 spark 105 122 2.2 23 g',
82:'sun;0 glow 123 66 2 18;1 shower 49 13 2 4 27;2 shell 122 66 2 17;2.48 wave 124 65 1.7 12 165;3 signal 122 66 .56 1 b;4 signal 122 66 .77 2 b;5 shower 59 10 1.65 4 25;6 leaf 127 68 1.3 8;7 steps 124 70 1.1 2 11 -4;8 leaf 146 54 1.7 10;9 glow 122 67 1.7 15;10 feather 129 67 2.2 -17 29;11 wave 121 66 1.3 16 165;12 wave 100 71 1.4 17 -10;13 heart 111 55 1.4 5;14 flame 100 120 3;14.55 spark 106 157 2.4 22;15 glow 142 82 1.5 13;16 signal 79 76 1.4 1;16.32 signal 129 76 1.36 1;17 glow 181 164 2 14;18 path 13 176 2 76 -6 9;19 wave 111 90 1.5 17 -23;20 glow 127 159 2 15;21 signal 138 145 1 1;22 ping 130 159 1.8 10;23 glow 130 159 1.3 14 b;24 spark 142 156 2 14;25 travel 141 22 2.2 54 -9 7;26 line 22 105 1.85 23 37 b;27 glow 130 159 1.8 14 b;28 mapline 0 0 2.8'
};
window.islandStill=function(canvas,n){
  canvas.hidden=n!==75;
  if(canvas.hidden)return;
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
  c.clearRect(0,0,200,200);c.lineCap='round';c.lineJoin='round';
  paint(c).visitors(0,Infinity,Infinity)
};
window.islandScore=function(canvas,n,cues){
  const c=canvas.getContext('2d'),{cue,ambient,visitors}=paint(c);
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
    if(n===75)visitors(t,cues[1][1]/100,cues[2][1]/100);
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
