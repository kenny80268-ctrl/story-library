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
5:'bay;0 glow 142 149 2.45 25;1 travel 41 131 2.9 180 -23 0;3 burst 103 98 1.8 12;4 arc 36 165 1.85 13 3;5 arc 69 155 1.85 12 3;6 spark 152 56 1.44 25;7 post 30 185 3 238 -98 0 4;10 send 268 82 3.4 -117 3 29;11 burst 153 85 1 21;12 wave 166 90 2.25 24 -20;13 glow 247 49 2.4 29;15 post 252 83 2.6 -254 107 6 5;16 ping 83 143 2.7 23 b',
6:'bay;0 glow 148 78 2.95 22;1 gear 148 78 3.65 20 .6;3 ping 170 75 1.5 21;5 wave 267 64 2.8 24 -63;6 glow 215 109 2.1 29 b;7 gear 216 119 3.5 17 1;8 gear 220 61 3.05 25 -1;9 burst 215 92 1.6 15 b;10 gear 147 78 2.4 21 -1.15;11 send 47 160 2.5 201 2 26;12 arc 245 182 2.6 20 2;14 arc 149 78 3.1 23 1;16 travel 26 172 3 235 -3 21',
7:'bay;0 glow 179 165 2 18;1 gear 44 151 2.1 17;3 post 91 198 3.7 122 -78 0 5;4 send 172 167 3.2 38 -40 6;5 count 156 59 1 21;6 count 156 59 1 22;7 count 156 59 1.45 23;8 burst 155 84 1.1 11;9 signal 280 121 4.7 3 r;11 clock 49 39 2.6 15;13 ping 153 86 2.25 18;15 heart 168 155 3 8',
8:'bay;0 glow 229 111 2.8 19;1 glow 53 145 2.6 18;1 glow 278 147 2.6 18;2 line 53 145 2.6 225 2 b;3 glow 278 147 1.9 19 b;4 send 84 188 2.4 70 -62 3;6 line 53 145 2.45 225 2 b;7 ping 278 147 2 13;9 line 53 145 2 147 1 r;10 travel 197 143 2 -62 2 6 b;11 shade 181 173 2.6 40;14 spark 229 110 2.6 27;16 arc 202 115 3 54 6;18 glow 232 109 2.95 18;19 signal 53 144 3 2',
9:'sky;0 count 73 33 .83 3;1 count 73 33 .84 2;2 count 73 33 .85 1;3 burst 138 102 1.6 15;4 count 148 61 1.4 24;5 signal 141 105 1.9 1 g;6 spark 142 51 2.6 21;7 post 55 82 3.8 131 -28 11 3;10 ping 141 104 2 13;11 burst 139 105 1.1 28;12 send 140 101 3.3 -47 77 37;14 wave 161 115 2.65 21 -31;16 travel 66 81 3.45 116 -41 9',
10:'sun;0 glow 65 143 2.5 25;2 glow 245 33 2.3 22 p;3 spark 209 79 2.8 26;4 glow 201 110 2.1 27;6 seed 121 155 3.4 8;8 travel 275 183 3 -85 -12 21;10 heart 164 87 2.6 6;11 flower 65 143 3.4 21;12 petals 3 2 5 11 280 158;14 glow 48 161 1.7 16 g;16 bud 60 164 2.99 12;17 flame 64 119 2.2 1 0;18 seal 182 174 2 7 r',
// 失去光的燈塔
11:'sky;0 stars 97 180 3 37 -13 1;2 drip 35 90 2.5 74 21;4 hush 226 76 3;5 ping 193 57 2 16;6 shade 253 127 2.3 31;7 shade 192 136 2.7 33;9 burst 196 64 1.6 22;11 travel 66 194 2.6 183 -66 15;12 stars 252 125 3 -36 12 -1',
12:'sky;0 glow 250 151 2.5 31;1 spark 111 71 2.3 35 b;2 travel 147 38 2.9 133 -19 17;3 burst 162 123 1.8 18;5 seal 252 150 2.65 20;6 wave 86 47 2.5 26 6;7 signal 252 148 3.65 3;8 travel 227 141 2.5 -101 -34 -4;9 travel 249 145 2.5 -140 -46 25',
13:'bay;0 glow 178 161 2.9 24;1 shade 179 164 2.4 28;2 wave 193 151 2.4 32 -32;3 travel 94 154 2.7 131 -18 6;4 glow 157 122 1.85 13;5 burst 149 124 1.3 15;6 tape 146 117 2.8 70 -.65;7 travel 135 112 1.6 108 -32 49;8 tape 218 31 2.65 89 .5;10 lamp 230 79 3 -57 54 15;11 tape 177 100 2.64 94 -.26',
14:'bay;0 spark 207 104 2 27;1 glow 187 95 2.65 34;2 lamp 178 98 2.6 -85 85 21;3 glow 98 172 1.6 16;4 burst 215 104 2.2 22;6 signal 179 97 .64 1;6.53 signal 192 99 .64 1;7 signal 218 105 1.5 1;8 signal 193 99 1.7 2;9 glow 218 105 2.45 19;10 travel 104 121 4 161 -77 13;11 glow 264 44 2.6 14;13 spark 218 103 2 21;14 ping 263 44 2.85 18',
15:'sky;0 glow 220 156 2.3 23;1 signal 216 155 .52 1;2 signal 216 155 .5 1;3 signal 216 155 1.68 1;5 glow 123 61 2.3 9;6 clock 246 50 2 11;7 travel 207 160 2 60 -133 3;8 signal 267 27 2.9 2;9 orbit 266 36 3.2 17 6;10 lamp 266 27 2.8 -95 104 20;12 signal 267 27 3.35 2',
16:'bay;0 glow 146 90 2.65 11;1 lamp 206 1 4 -60 86 14;2 fog 132 127 2.8 147 93;3 burst 147 92 1.7 11;5 dots 198 93 1.88 3;6 wave 217 138 1.89 16 13;8 shade 189 22 2 48;9 glow 147 92 2.7 17;11 scan 206 0 3 36 117 5;12 travel 239 111 2.5 21 -52 6',
17:'bay;0 travel 69 103 2 15 -69 18;1 glow 185 17 3.1 27;2 glow 75 25 2 19;3 lamp 75 25 2.75 48 60 4;4 lamp 123 85 3.43 62 -68 7;5 arc 75 25 1.9 18 -.6;6 lamp 75 25 2.6 18 67 7;7 arc 124 86 2.4 13 1.1;8 travel 95 92 2.5 -21 101 0;10 burst 113 170 2 14',
18:'sun;0 glow 196 119 2.55 23;1 ping 180 151 2.6 26;2 wave 191 132 2 21 -43;3 arc 131 105 2.6 59 .7;5 spark 160 121 1.98 20;6 glow 225 101 2 14;7 arc 128 106 3.5 61 -.33;8 scan 114 83 2.5 88 -33 12;10 travel 75 140 2 58 -41 20;11 lamp 131 92 3.95 71 -92 10',
19:'sky;0 glow 266 25 3 18 p;1 glow 55 47 2 23;2 lamp 53 48 4.1 201 -23 10;3 glow 266 25 3 23 p;4 spark 261 54 2 31 p;5 wave 173 98 2.2 19 -39;6 ping 266 27 2.4 24 p;7 post 170 73 2.6 94 -44 4 2;9 burst 176 104 1.88 12;11 seal 236 149 3.6 7',
20:'bay;0 spark 202 143 2.7 35;1 tape 77 63 3 110 -.18;2 tape 182 64 3 90 -.48;3 orbit 222 151 2.8 40 10;6 wave 252 122 2.4 28 -15;7 travel 168 75 2.6 -36 91 0;8 leaf 151 173 3.8 23;8.36 leaf 182 171 3 23;8.62 leaf 213 169 3 23;10 ping 221 151 2.8 14 g',

// 水母站的最後一格電
21:'sky;0 glow 230 48 2.8 41 p;2 travel 192 64 2.65 -39 124 -14 p;3 glow 238 61 1.65 24;4 travel 265 68 3 12 84 9 p;5 send 177 81 3 -19 78 13 p;7 orbit 173 125 2.5 18 36;8 post 239 86 3 4 85 6 4;9 glow 258 147 1.8 19 p;10 ping 254 148 2.5 22 p',
22:'sun;0 spark 218 77 2.6 42;2 wave 145 119 2.6 19 150;3 stars 181 83 2.6 24 -3 1;4 sprout 211 76 2.9 16;5 glow 268 59 2 22 g;6 frost 258 75 2.45 14;7 shade 216 64 4 85;7.35 shade 268 114 3.5 60;9 frost 177 120 2.5 11;10 frost 190 90 2.65 15',
23:'bay;0 arc 204 17 2.5 33 1;1 signal 195 98 3.3 2 a;2 dots 197 99 3.5 5 a 14;3 tape 246 140 2.1 49 -.15;4 orbit 205 23 5 41 12 b;5 lamp 205 26 3 -70 163 34 p;6 ping 123 94 2.6 14 r;8 notes 158 134 3.3 24;9 arc 204 17 3.2 33 .8;10 notes 175 61 3.1 -58',
24:'bay;0 stars 73 137 2 51 -1 1;1 ping 78 164 2 15;2 glow 166 136 2.1 16;3 glow 81 135 2.6 28 g;3 dots 70 95 2.6 3 g;4 glow 166 135 2.75 27;4 dots 161 95 2.6 2;5 glow 246 135 2.5 30 p;5 dots 231 95 2.5 4 p;6 bud 81 144 2.55 17;7 wave 169 132 2.75 34 -61;8 notes 246 136 2 -27;10 ping 260 77 2.9 18;12 dots 126 179 2.7 5;13 travel 78 156 2.95 88 1 18',
25:'sun;0 arc 60 33 2 24 .9;1 notes 160 110 1.1 -29;3 burst 92 138 1.4 13;4 spark 164 120 2.6 43;5 wave 66 109 1.3 15 -41;7 ping 232 88 2.8 22;8 burst 227 90 1.9 16 g;9 sprout 224 96 3.2 19;10 glow 172 80 1.85 11;11 notes 187 126 3.1 35',
26:'sky;0 glow 209 78 2.9 28 b;1 ping 232 45 2.6 33 p;3 signal 166 143 2.35 2 r;5 travel 162 95 2.5 84 -29 10 b;6 shade 202 84 3.1 56;7 glow 234 127 2.45 16 p;8 line 232 70 2 -75 35 b;10 scan 167 143 2.9 58 -62 15',
27:'sun;0 glow 161 130 2.72 23 b;1 travel 136 119 2.4 48 9 4 b;2 bolt 145 149 2 35 5;3 glow 85 46 2.15 25;4 lamp 80 46 3.1 71 91 31;5 wave 183 129 1.6 36 -27;6 ping 264 56 2 13;7 lamp 80 46 3 80 91 18;8 arc 185 185 2.4 15 5;9 travel 138 127 2.35 45 8 0;10 arc 185 185 2.5 15 1;12 spark 160 130 2.6 32 b',
28:'sky;0 glow 165 86 2.6 23 b;2 arc 115 116 1.85 18 .7;3 travel 167 85 2 116 -12 4 b;4 travel 168 85 2.4 67 24 -8 b;5 glow 280 14 2.8 42;6 arc 171 86 2.6 15 -.6;7 lamp 281 13 2.76 -73 82 41;8 glow 260 179 2.2 17 b;9 dial 261 179 2.35 13;10 notes 109 99 1.9 43;12 dots 99 170 3.1 3;14 travel 186 94 2.7 63 -17 9;15 ping 262 181 2.6 19',
29:'rose;0 paper 21 -10 3 233 209;1 travel 156 4 3 -123 102 -4;1.3 travel 159 4 3 93 93 10;3 ping 62 126 2.3 18;4 mail 57 128 4 18 p;5 send 55 135 1.6 123 -44 48 p;6 send 51 130 1.6 125 -26 56 p;7 send 56 132 1.7 138 -27 58 p;8 burst 178 102 1.45 23;10 count 91 75 1.85 100;12 paper 35 2 3 230 192;12.48 count 95 57 1.85 101',
30:'sun;0 glow 191 121 2.5 25 g;1 leaf 185 133 3 20;2 ping 198 114 2 13 g;3 tape 80 111 2.75 53 .56;4 travel 85 165 2.43 103 -46 11 g;5 spark 187 120 2.1 21 g;6 glow 238 166 3 24 g;8 ping 184 119 2.75 23 g;9 wave 253 90 2.5 24 156;10 leaf 153 189 2.35 24',
// 一口田裡的小腳印
31:'sky;0 glow 221 100 2.3 21;1 petals 191 -18 3.2 8 106 130;2 travel 115 116 3 93 -7 7;3 spark 214 114 2.55 24;4 glow 32 56 2.3 21 b;6 glow 161 122 2 16 p;8 count 166 118 1.5 1;9 travel 126 114 2.8 93 -5 3;11 glow 245 58 2.8 22;13 print 144 115 3.15 3 11 -1',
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
41:'sun;0 glow 140 96 3 14;2 seed 141 94 3.25 9;3 frost 141 91 2.45 9;4 spark 140 88 1.8 22;6 glow 219 107 2.68 27 b;7 travel 176 92 2.55 76 -1 31 b;8 glow 98 164 1.85 20;10 ping 221 112 2 27;11 post 150 145 3.2 72 -35 31 3',
42:'snow;0 frost 216 109 2.6 17;1 fog 217 124 3 120 72;2 travel 24 169 3.48 139 -42 -26 b;3 ripples 97 175 2 47;4 wave 117 98 1.6 18 21;6 print 185 152 2.5 6 13 -10;8 ping 244 48 2.75 20 b;9 glow 241 86 1.3 17;10 fog 207 172 3.5 195 126',
43:'snow;0 frost 245 133 2.8 18;2 frost 240 149 1.7 13;3 frost 193 90 2 12;4 frost 188 20 2.72 19;5 scarf 167 139 3.55 -43;6 spark 164 140 2.52 26;8 wave 97 104 2.54 18 2;10 print 91 197 2.4 5 19 -3;11 fog 253 155 3.5 79 53;12 frost 282 128 2.4 15',
44:'snow;0 frost 175 40 2.5 22;1 travel 133 114 2.9 73 -84 0 b;3 frost 237 146 4.4 24;3.4 frost 270 133 3.5 15;4 wave 108 103 2.23 21 19;6 line 158 194 2.93 98 -28 a;7 bolt 130 186 2.7 75 1;8 post 262 82 2.65 -79 100 0 4;9 shade 202 176 2.66 42;10 bolt 174 186 3.1 63 -13',
45:'snow;0 glow 205 89 2.4 21 b;1 count 240 63 2.7 -4;2 ping 171 100 2.26 12 r;3 travel 277 107 2.22 0 -25 0 r;4 glow 278 50 2.7 15 g;5 signal 279 40 2 2 r;7 frost 202 91 2 13;8 dots 161 67 2.1 2;10 count 238 55 2.5 -2;12 count 237 48 2 0;14 glow 277 105 2.2 9 b;15 arc 176 100 2.1 12 .97;16 glow 276 59 2.41 13 g',
46:'snow;0 glow 177 93 2.5 18 g;1 drip 117 38 2.36 120 9;1.47 drip 247 43 2.84 73 -17;2 drip 184 37 2.61 115 20;3 water 218 165 2.25 7 26 39;4 burst 270 101 1.6 15;5 leaf 176 103 1.89 18;6 travel 112 109 2.62 143 -66 5 g;7 glow 121 91 2.65 18 g;8 ping 192 74 2.58 12;10 orbit 229 65 3 24 13 g',
47:'snow;0 glow 196 116 2.4 21 g;1 travel 232 72 2.6 -35 42 0 g;2 lamp 242 17 3 -53 92 22;3 line 186 139 1.7 23 -42 g;4 ping 212 118 1.68 13 g;5 glow 205 132 2.3 12 b;6 burst 195 117 2.45 18;8 shade 228 72 2.5 31;10 travel 194 119 2.67 39 -40 17 g;11 signal 244 16 3.65 3',
48:'snow;0 arc 132 56 2.6 19 1;1 stars 119 94 3.7 39 -8 1;2 glow 132 55 2.75 22;2.52 ping 140 109 1.8 17;3 glow 192 48 2.6 24;3.39 ping 187 106 2 14;4 glow 261 38 2.7 25;4.61 ping 258 106 2 17;5 travel 132 50 2.4 130 -12 4;7 clock 99 147 2.45 11;9 scan 204 107 3.5 81 -86 17',
49:'snow;0 spark 155 168 2.52 36;2 clock 120 72 3.1 13 .5;4 shade 149 172 2.7 65;5 glow 157 163 3 26;6 travel 99 172 2.55 118 -5 12;7 ping 106 168 1.56 17;8 ping 157 165 1.4 17;9 ping 205 163 1.7 18;11 wave 172 125 2.8 25 20;13 glow 155 166 2.5 22;14 glow 254 57 3.1 22',
50:'sky;0 travel 77 72 2.83 161 7 23 p;1 glow 161 58 2.2 17;2 burst 110 90 1.04 26;3 travel 74 74 3.4 171 5 21 p;4 travel 246 79 2.8 -171 -5 21 p;5 orbit 160 78 4.7 83 18 p;7 orbit 163 77 3.31 86 19 p;8 shade 246 74 3.6 31;10 post 204 155 3 16 -65 14 4;11 ping 234 78 2.51 16 b',
// 信袋山下的黃信封
51:'snow;0 glow 63 124 2.75 16;1 bolt 56 21 3.16 43 3;2 drip 24 33 2.5 60 1;3 scarf 98 129 4 69;4 wave 66 100 2.5 24 -5;5 scarf 104 129 2.21 61;7 burst 70 98 2.56 16 b;8 travel 71 122 2.57 103 -54 3;9 spark 76 148 2.45 32;10 hush 92 118 2.56',
52:'rose;0 glow 52 117 2.6 17;1 spark 42 62 2.5 17;3 line 58 36 2.52 0 127 a;4 send 109 71 3.84 -53 63 29 p;6 burst 56 141 1.7 15;8 arc 206 149 2.3 23 .94;9 glow 143 80 2.8 44;10 dots 148 44 2.22 3;11 paper 41 -14 3.5 201 221',
53:'rose;0 glow 167 80 2.65 29 p;1 send 85 25 2.2 93 68 11 p;2 glow 167 82 2 29 p;4 paper 0 -13 3.5 298 213;5 shade 46 147 3 43;6 wave 187 154 2.5 22 -34;7 travel 164 105 2.6 79 -77 9 p;8 ping 180 29 2.2 21;9 line 182 42 1.8 0 -31;10 burst 171 118 2.84 22 p',
54:'bay;0 glow 156 103 2.64 22;1 line 21 77 2.87 253 30;2 ping 156 103 2.27 18;3 glow 72 57 2.66 32 b;4 glow 240 88 2.65 34;5 travel 159 105 2.5 90 -21 35;6 burst 256 61 1.8 17;8 hush 229 69 2.86;9 arc 157 104 2.58 22 -.8;11 line 37 103 2.8 222 0 g',
55:'bay;0 ping 135 127 2.36 21;2 glow 99 160 2.74 19;3 dots 61 121 2.45 4;4 line 50 130 2 59 -3;5 dots 224 134 2.27 2;6 travel 158 132 2.6 89 -5 5;7 spark 148 125 2.69 22;8 line 21 134 2.54 249 -15 g;10 wave 179 95 2.1 27 6;11 burst 243 60 2.5 13;13 travel 156 125 2.55 80 -5 4;14 glow 136 124 2.26 18',
56:'rose;0 glow 193 150 2.62 25 p;1 travel 36 131 2.36 200 -17 1 g;3 post 40 110 3.32 128 -80 16 3;4 post 195 84 2.61 -97 -46 23 2;6 arc 192 85 2.8 28 1.5;7 wave 219 74 1.8 22 -49;8 spark 191 104 2.22 32;9 burst 106 86 1.5 16;10 glow 180 126 2.95 18;12 burst 198 108 2.36 18',
57:'rose;0 spark 104 173 2 20;1 glow 103 177 2.96 27;2 seal 105 175 2.24 8 r;4 travel 137 155 2.54 -36 22 11;5 line 151 164 2.91 -62 26 a;6 spark 99 177 2.34 15;8 heart 139 114 2.4 8;9 glow 90 172 2.45 16;10 burst 99 169 1.54 29;11 send 105 174 3.6 218 -25 12 a',
58:'sun;0 spark 185 123 2.45 21;2 open 49 144 2.94 31 115;3 travel 30 144 2.52 66 28 7;4 petals 70 -8 3 9 191 162;5 glow 58 158 2.56 18;7 flower 168 100 3.14 23;8 heart 216 108 2.9 7;9 travel 74 176 2.43 214 -27 18;10 arc 242 175 2.5 15 2',
59:'rose;0 glow 256 81 2.57 23;1 burst 170 57 2.2 13 b;2 ping 257 82 2.56 17;3 travel 250 82 2.3 -21 -65 2 p;4 travel 253 88 2.2 -3 45 -5 p;5 glow 172 55 2.2 14 b;6 ping 170 57 2.53 16 b;7 glow 230 21 2.3 18 r;8 glow 251 126 2.2 18 g;10 drip 97 103 1.86 19 -6;11 send 212 72 2.75 -70 6 -15;13 spark 160 111 2.29 16;14 glow 250 124 2.78 21 g',
60:'sun;0 glow 160 123 2.8 22;1 ping 152 118 2.36 24;2 line 89 148 2.14 114 -52 a;3 spark 164 125 2 29;4 travel 101 157 2.5 85 13 -6 b;5 glow 161 135 3 15;7 heart 153 114 2.6 8;8 wave 206 106 2.5 22 -38;9 petals 59 -8 4.1 8 217 164;11 spark 117 110 2.47 16;13 glow 147 142 3.45 44',

// 寄給自己的回信
61:'sky;0 orbit 176 67 2.87 91 39 p;1 glow 191 65 2.48 23;2 travel 49 146 2.86 53 -60 21 p;3 orbit 177 68 3.3 91 40 p;4 send 263 66 2.36 -165 -12 43 p;6 send 98 83 2.96 152 4 41;7 orbit 176 68 3.48 91 39 p;8 wave 64 114 1.75 25 -17;9 wave 124 144 2.26 24 196;10 send 114 121 2.28 -58 -17 27;11 orbit 179 66 3.5 92 40 p',
62:'sky;0 spark 53 26 2.63 24 p;1 arc 153 81 3.21 116 .52;2 travel 273 144 3.13 -208 -84 -15 b;3 glow 157 107 2.6 33;5 spark 36 59 2.83 26 p;7 travel 43 14 2.64 34 172 -17 p;8 stars 48 21 3.81 -2 33 1;9 hush 250 96 2.32;10 heart 106 47 3.21 9',
63:'rose;0 orbit 151 82 2.74 138 74 p;1 travel 100 150 2.9 181 -33 -29 p;3 glow 234 108 1.7 13;4 ping 258 86 2.6 15;5 travel 274 95 2.8 -222 -62 49 p;7 glow 233 108 1.7 13;8 ping 258 86 2.3 13;9 orbit 151 82 3 138 74 p;10 wave 141 99 2.6 22 214;11 glow 135 122 3.62 15;12 burst 137 93 2.19 21',
64:'bay;0 wave 123 79 .65 21 -42;1 wave 212 79 .74 21 -47;2 wave 124 79 1.5 21 -42;3 travel 124 78 2.5 78 4 -56;4 wave 119 77 2.7 25 -37;5 burst 221 68 1.9 11;6 wave 208 78 2.43 24 -126;7 travel 124 78 1.3 78 4 -56;7.5 travel 202 82 1 -78 -4 -56;8 burst 158 109 1 24;9 ping 157 126 2.65 20;10 wave 115 74 2.68 32 -52;11 wave 201 81 2.7 19 -135;13 orbit 159 96 2.64 47 32;14 spark 90 67 2.4 18',
65:'rose;0 glow 146 119 2.82 28 p;1 glow 97 128 2.36 17;1.36 glow 200 87 2 17;1.63 glow 180 147 2 17;2 send 27 124 1.88 73 2 7;3 orbit 174 126 3.4 76 32 p;4 send 179 145 2.75 84 41 7;5 shade 99 129 2.38 20;6 hush 53 134 2.25;7 orbit 175 126 2.9 77 31 p;8 glow 222 141 2.86 15;9 heart 122 95 2.32 6;11 ping 101 128 2 14;12 ping 180 144 2 14;13 glow 162 111 3.35 12 p',
66:'bay;0 glow 135 28 2.53 22;1 clock 204 64 2.48 17;2 ping 133 27 2 22;3 glow 130 28 2.24 22 p;4 count 171 53 .64 9;5 count 171 53 .51 8;6 count 171 53 .42 7;7 spark 132 23 1.9 24 p;8 shade 132 40 3.56 34;10 hush 149 40 2.8;11 burst 245 92 1.73 15;14 glow 75 160 2.69 14 p;15 signal 188 179 2.96 2',
67:'bay;0 glow 164 168 2.53 20;1 seal 164 168 2.26 10;2 spark 164 168 2.21 18;3 lamp 180 76 2.36 34 42 15;4 ping 206 122 2.24 13;6 glow 168 167 2.6 17;8 send 73 171 2.83 63 -25 16;9 travel 215 120 2.25 -51 48 13;10 post 261 167 3.2 -103 11 7 3;12 glow 166 168 3.19 24',
68:'bay;0 spark 157 150 2.65 42;2 glow 124 140 2.25 27;3 leaf 116 153 2.36 24;4 ping 122 142 1.97 20 g;5 seal 196 141 2.66 15;6 ping 196 142 2.09 22;7 travel 126 135 3 71 0 14;8 send 49 153 3 70 -9 23;9 glow 199 138 1.78 25;10 arc 195 143 2.11 22 .75;12 travel 126 141 2.55 75 0 16;14 ping 46 143 1.9 17;15 spark 168 154 3 47',
69:'bay;0 glow 184 127 2.41 22;1 seal 181 124 2.4 13;2 ping 179 130 2.14 15;3 burst 180 126 1.1 28;4 arc 180 126 2.66 21 .65;5 glow 182 124 2.59 17;6 gear 179 125 2.3 33 1;8 lamp 169 34 2.49 11 90 23;9 travel 125 129 2.2 153 -43 0;10 travel 277 86 1.96 -152 43 2;11 orbit 183 123 2.67 48 34;13 glow 256 90 3.16 21',
70:'sky;0 glow 278 55 1.38 27;1 spark 89 52 2.74 26;2 travel 0 169 2.54 80 3 -8 p;3 travel 21 174 3.73 241 -64 -27;4 clock 272 57 2.48 15;5 clock 272 57 2.4 15;7 stars 166 93 2.4 23 -7 1;8 post 19 175 3.67 258 -70 -16 4;9 burst 273 55 2.4 19;11 seal 138 107 2.78 10;12 bud 76 172 2.5 19;12.23 bud 103 165 2.3 19;12.54 bud 130 159 2.3 19;13 spark 115 88 3 29',
// 向日葵的生日
71:'sun;0 glow 90 87 2.56 19;2 line 61 146 3.02 0 -73;3 dots 45 143 1.86 1;4 travel 60 149 2 0 -35 0 g;5 dots 30 115 2 3;6 travel 59 143 2.21 0 -61 0 g;8 bud 90 99 3 17;9 send 233 190 2.41 -112 -62 32;10 glow 91 84 1.85 21;12 spark 176 51 1.65 19;13 seal 243 177 3 7 r',
72:'sun;0 glow 137 27 2.75 22;1 post 0 5 3.1 113 25 -3 3;3 glow 171 34 2.5 27 p;4 spark 140 150 2.58 24 g;5 dots 32 78 3.24 4 p 14;6 arc 72 106 2.45 25 .86;8 wave 53 114 1.9 17 14;10 burst 53 89 2.8 15;11 travel 133 70 2.6 120 -36 12 b;13 stars 210 51 3 16 5 1',
73:'sky;0 glow 231 99 2.32 15;1 travel 34 126 2.64 223 -16 21;2 travel 232 97 3.31 -178 13 12 b;3 flower 65 116 3.05 12;4 lamp 233 95 2.32 -82 14 9;5 notes 150 117 2.7 -19 29;7 ping 146 114 1.9 14 p;8 travel 32 164 2.53 153 -40 16;10 rock 72 83 3.38 6;11 shade 169 111 2.29 34',
74:'sky;0 glow 267 147 2.44 22;2 ping 109 152 2.83 23;3 glow 268 146 2.89 25;4 travel 25 150 2.46 178 -19 8 p;5 ping 242 145 2.7 16 g;6 burst 162 138 2 11 r;7 dots 69 187 2.64 5 a 18;8 wave 223 37 2.56 17 -61;10 spark 208 57 1.5 18;12 glow 77 102 2.83 21;14 spark 266 150 3.6 24;15 ping 207 136 2.4 14',
75:'sky;0 stars 126 161 2.45 32 0 1;1 travel 47 133 2.53 172 -107 4 b;2 glow 134 160 1.62 19 g;2.29 glow 191 160 1.71 19 g;2.63 glow 244 160 1.71 19 g;3 ping 135 160 2.36 16 g;4 notes 135 152 2.3 17 34;5 ping 190 160 2.2 16 g;6 leaf 187 165 2.12 16;7 ping 246 158 3 16 g;8 frost 245 152 2.6 13;11 burst 247 154 1.92 18 b;12 scarf 237 165 3.6 25',
76:'sun;0 glow 235 83 2.63 32;1 send 20 164 3 94 -35 29;3 spark 167 103 2.68 16;4 orbit 199 83 3 78 33;6 shade 232 83 4.75 118;8 shade 239 84 3.5 123;8 line 290 54 2.6 -110 47 p;9 glow 271 53 1.8 21;11 wave 143 119 2.81 19 2;13 heart 118 128 2.7 7',
77:'sun;0 glow 148 95 2.6 18 g;2 arc 170 43 2.95 24 .86;4 travel 76 130 3 66 -30 18 g;5 spark 119 96 2.61 20;7 wave 200 106 1.86 18 -157;8 wave 91 119 2 17 8;10 glow 148 94 3.21 19;11 travel 108 135 2.7 -30 52 0;12 seed 107 161 2.6 9',
78:'sun;0 glow 257 101 2.61 27;1 ping 69 25 2.32 17 p;2 leaf 89 44 1.9 16;3 scarf 117 26 2.1 33;4 notes 248 91 3.2 -25;5 ping 116 143 2.8 15;6 signal 256 101 .45 1;7 signal 256 101 .43 1;8 signal 256 101 1.3 1;9 arc 257 101 2.6 23 -1;10 flame 257 65 2.95 1 0;11 glow 257 105 2.3 22;13 spark 115 147 2.1 17;15 signal 257 102 .4 1;16 signal 257 102 .38 1;17 signal 257 102 .98 1;19 glow 257 102 2.75 24',
79:'sun;0 glow 175 93 2.5 30;1 signal 113 40 2.03 1;2 lamp 212 0 3.87 -41 102 43;3 spark 176 83 2 31;4 open 163 67 6.15 40 -28;5 open 174 67 5.11 37 23;6 open 185 73 3.98 35 57;7 orbit 175 86 3.1 53 40;8 glow 170 87 2.12 20;10 spark 177 89 2.7 44;12 petals 8 -9 3.44 12 294 167',
80:'sun;0 glow 124 132 2.23 23;2 flame 141 122 4.62 6 9;3 seed 115 151 2.67 8;4 petals 2 -10 4.85 15 294 197;5 heart 100 103 2.22 7;6 spark 259 82 2.44 22;7 seed 168 108 2.43 8;8 travel 157 103 2.24 97 12 15;9 bud 253 123 2.54 16;10 flower 194 39 2.3 18;11 send 171 100 2.76 80 18 27;12 wave 240 104 2.1 16 183;13 heart 226 81 2.72 8;14 travel 195 91 2.54 74 22 21 r;15 seal 269 114 3.06 8 r;15 petals 6 -12 3.1 17 288 196',

};
window.crewScore=function(canvas,n,cues,texts){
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
})();
