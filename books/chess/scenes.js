// 深海棋盤 · illustration coordinates 0–200, MP3 seconds.
// Offsets are measured against the recorded narration. Seek and pause need no timers.
(() => {
'use strict';
const {sin,cos,PI,abs}=Math, turn=2*PI, gold='#ffcc54', pale='#fff6cc', blue='#80eaff',
      pink='#ff92cd', green='#b3fc94', ink='#60382e', red='#e65033', white='#ffffff';
const tint={a:gold,b:blue,p:pink,g:green,r:'#ff704f',w:white};
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const rand=i=>{const r=sin(107.39*i+17.53)*13758.545;return r-Math.floor(r)};
const fade=(u,w=.18)=>smooth(u/w)*smooth((1-u)/w);
function paint(c){
  function shape(f,s,w=.6){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
  function oval(x,y,w,h,f,s,l,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,turn);shape(f,s,l)}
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
    for(let i=0;i<10;i++){const a=i*PI/5-PI/2,l=i%2?r*.5:r;c.lineTo(x+cos(a)*l,y+sin(a)*l)}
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
  function stoneBody(x,y,r,dark,lift=0){
    // Go stone: shadow ellipse stays on the board, body lifts toward the hand.
    oval(x,y+r*.55,r*1.02,r*.34,'rgba(20,26,34,.34)');
    const yy=y-lift,g=c.createRadialGradient(x-r*.35,yy-r*.4,r*.1,x,yy,r*1.15);
    if(dark){g.addColorStop(0,'#7d8794');g.addColorStop(.45,'#2b323c');g.addColorStop(1,'#0d1117')}
    else{g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#f3ead2');g.addColorStop(1,'#c9b992')}
    oval(x,yy,r,r*.92,g,dark?'#05070a':'#9a865e',.7);
    oval(x-r*.34,yy-r*.38,r*.2,r*.12,'rgba(255,255,255,.55)');
  }
  function crabBody(x,y,s,walk){
    c.save();c.translate(x,y);
    for(const dir of[-1,1])for(let i=0;i<3;i++){
      const ph=sin(walk*turn+i*2.1)*s*.16;
      line([dir*s*.32,s*.08+i*s*.1,dir*s*.78,s*.3+i*s*.14+ph],'#c84b2a',1.5)
    }
    const g=c.createRadialGradient(-s*.2,-s*.25,1,0,0,s*.75);
    g.addColorStop(0,'#ffb08a');g.addColorStop(.6,'#e65033');g.addColorStop(1,'#a82f18');
    oval(0,0,s*.58,s*.42,g,'#7c2412',.9);
    for(const dir of[-1,1]){
      line([dir*s*.2,-s*.34,dir*s*.3,-s*.62],'#a82f18',1.4);
      dot(dir*s*.31,-s*.66,s*.11,'#241611');dot(dir*s*.27,-s*.7,s*.04,white);
      c.save();c.translate(dir*s*.72,-s*.34);c.rotate(dir*(.5+.25*sin(walk*turn)));
      oval(0,0,s*.3,s*.2,g,'#7c2412',.8);c.restore()
    }
    c.restore()
  }
  // The four corners of each board, before the 3px trim. Coordinates xy are
  // zero-based intersections. The same 44 is used by the interactive puzzle.
  const quads={
    7:[125,395,502,395,620,584,5,584],
    27:[305,201,650,335,296,555,-30,333],
    30:[283,344,616,461,318,615,6,438],
    31:[308,347,620,445,314,619,5,444],
    32:[287,415,603,501,285,612,9,491],
    33:[352,392,620,475,332,594,51,475],
    34:[315,320,580,402,319,538,55,399],
    35:[350,389,582,457,320,566,88,461],
    36:[319,441,559,503,307,607,81,507],
    37:[309,345,621,444,313,625,5,444],
    38:[369,404,602,478,344,585,95,479],
    51:[360,444,632,521,307,636,25,526],
    52:[309,447,540,512,310,601,70,507],
    54:[297,216,563,323,309,455,43,319],
    55:[336,460,549,524,310,615,107,522],
    56:[321,400,588,476,314,594,64,480],
    57:[324,433,558,505,298,612,62,505],
    58:[329,443,563,505,300,619,74,509],
    59:[274,120,693,278,290,515,-106,268],
    65:[341,394,579,456,340,572,86,463],
    66:[316,396,591,465,312,600,28,477],
    67:[340,387,602,465,326,599,45,468],
    68:[320,359,586,444,320,591,41,440],
    69:[334.29,371.65,581.71,437.91,334.29,561.97,75.6,442.14],
    70:[315.26,399.14,569.72,470.34,318.08,591.58,67.14,466.11]
  };
  function board(n,time) {
    const q=quads[n];
    if (!q) return;
    const inset=n===59?1.42:n===27?.94:.63;
    const pt=(i,j)=>{
      const u=(i+inset)/(8+2*inset),v=(j+inset)/(8+2*inset);
      return [0,1].map(k=>((q[k]*(1-u)+q[k+2]*u)*(1-v)+(q[k+6]*(1-u)+q[k+4]*u)*v-3)*200/621)
    };
    const xy=id=>pt(Math.floor(id/10),id%10);
    const r=n===7?7.0:Math.min(8.9,(q[2]-q[6])*.0126);
    const aspect=n===7?.42:Math.min(.72,(q[5]-q[1])/(q[2]-q[6])+.16);
    const on=(start,span)=>fade((time-start)/span);
    function edge(p1,p2,u=1,col='#562910da',width=.52){
      const [x,y]=p1,[X,Y]=p2;
      line([x,y,x+(X-x)*u,y+(Y-y)*u],col,width)
    }
    for(let i=0;i<9;i++){
      edge(pt(i,0),pt(i,8));edge(pt(0,i),pt(8,i));
    }
    for(const k of [22,26,44,62,66])oval(...xy(k),1.04,.7,'#462210');
    function mark(id,start,span,col=pale){
      const op=on(start,span);if(!op)return;
      const [x,y]=xy(id),u=clamp((time-start)/span);
      c.save();c.globalAlpha*=op;halo(x,y,r*1.78,col,.7);
      oval(x,y,r*(.76+.73*u),r*aspect*(.82+.77*u),null,col,1);c.restore()
    }
    function disk(id,dark,at=-10,up=Infinity,alpha=1){
      const d=time-at,raise=smooth((time-up)/.95);
      if(d<-.52||raise>=1||alpha<=0)return;
      const [x,y]=xy(id),fall=smooth(-d/.52);
      const lift=fall*17+raise*13;
      c.save();c.globalAlpha*=alpha*(1-raise)*smooth((d+.52)/.16);
      if(lift<12)oval(x+.55,y+r*.16,r*.98,r*aspect,'#31160970');
      c.translate(x,y-lift-r*.16);c.scale(1,aspect);
      const g=c.createRadialGradient(-r*.38,-r*.48,.1,0,0,r*1.1);
      (dark?['#8394a6','#1f2937','#050a13']:['#fff','#fff9e8','#c5ad86']).forEach((v,i)=>g.addColorStop(i*.5,v));
      oval(0,0,r,r,g,dark?'#060f1b':'#896342',.55);
      oval(-r*.36,-r*.41,r*.19,r*.12,'#ffffffb8');c.restore();
      if(at>0&&d>=0&&d<.64){
        c.save();c.globalAlpha*=1-d/.64;
        oval(x,y,r*(1+d*1.9),r*aspect*(1+d*1.9),null,pale,1);c.restore()
      }
    }
    const group=(ids,dark,up)=>ids.forEach(k=>disk(k,dark,-10,up));
    const rays=(start,span,col)=>{
      if(time<start||time>=start+span)return;
      const u=(time-start)/span;
      c.save();c.globalAlpha*=fade(u,.125);
      for(const id of [4,40,48,84]){
        const a=xy(44),b=xy(id),v=smooth(u*1.45);
        edge(a,b,v,col,1.05);
        halo(a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,7,col,.82)
      }c.restore()
    };
    if(n===7){
      group([34,44,54],true,10.33);group([24,33,43,53,35,45,55],false);
      mark(64,4.2,2.8);disk(64,false,7.61);
    }
    if(n===27){
      for(let a=0;a<9;a++)for(let b=0;b<9;b++){
        const v=on(5.3+(a+b)*.085,1.72);
        if(v>0){c.save();c.globalAlpha*=v;halo(...pt(a,b),3.6,pale,.94);c.restore()}
      }
      for(let i=0;i<10;i++){
        const v=smooth((time-8.86-i*.37)/.66);
        if(v<=0)continue;
        const dx=[-7,0,7,-4,4][i>>1],dy=i<6?0:-2.7;
        c.save();c.globalAlpha=v;c.translate((i%2?177:16.7)+dx,(i%2?165:152.5)+dy+9*(1-v));
        c.scale(1,.74);stoneBody(0,0,3.92,i%2===0);c.restore()
      }
    }
    if(n===30){
      for(let i=0;i<3;i++){
        const op=on(4.28+i*.65,3.7-i*.65);
        if(op>0){c.save();c.globalAlpha=op*(i===2?.93:.46);
          edge(pt(8-i,8),pt(8-i,0),1,pale,1.05);edge(pt(8,8-i),pt(0,8-i),1,pale,1.05);c.restore()}
      }
      mark(66,6.15,1.83);disk(66,true,8.0);mark(22,12.67,2.15);disk(22,false,15.31);
    }
    if(n===31||n===32){
      const a=n===31;disk(66,true);
      if(a)disk(22,false,-10,15.23);
      const moves=[32,12,21,85,23,75,11,76,2,77,13];
      moves.forEach((k,j)=>{if(a||k!==12)disk(k,j%2===0,a?[4.8,6,7.2,8.42,9.12,9.87,10.55,11.21,11.89,12.6,14.25][j]:-10,k===12?15.23:Infinity)});
      if(a)mark(13,13,1.18);
      else mark(85,3,2.95);
    }
    if(n>=33&&n<=38){
      // Same position throughout the chase. Extra exchanges happen between
      // pages, but stones only leave when the last liberty is taken.
      const chain=[34,44,54],shell=[24,33,43,53,35,45,55,65];
      group([32,21,23,11,2,13,66,40],true);
      group([85,75,76,77],false);
      if(n===33){
        group(chain,true);group([24,33,43,35],false);mark(24,9.25,1.97);
        disk(53,false,13.92);disk(36,true,14.9);disk(45,false,16.13)
      }
      if(n>=34)group([50,51,16,17],true);
      if(n===34){group(chain,true);disk(36,true,-10,14.46);group([...shell,26,37],false);
        disk(46,false,14.26);mark(64,8.55,2.8)}
      if(n>=35){
        group([...shell,26,37,46],false);
        if(n===38){
          group(chain,true);
          for(let i=0;i<3;i++)mark(chain[i],8.82+i*1.43,1.45);
        }else{
          group(chain,true,n===37?4.18:Infinity);
          disk(64,true,n===35?5.35:-10,n===37?4.18:Infinity);
          disk(74,false,n===35?8.65:-10);if(n===35)mark(64,4.38,.91);
          if(n===36){for(let i=0;i<3;i++)mark(chain[i],6.55+i*.57,1.94);mark(63,8.75,1.6)}
          if(n===37){
            disk(63,false,3.93);
            for(const k of [...chain,64,36])mark(k,9.78,1.74)
          }
        }
      }
    }
    if(n>=51&&n<=59){
      const black=[22,21,12,20,2],whites=[66,76,67,86,68];
      if(n===51){
        [22,66,21,76].forEach((k,i)=>disk(k,i%2===0,3.52+i*.73));disk(12,true,13.22)
      }else if(n===52){
        group(black.slice(0,3),true);group(whites.slice(0,2),false);
        disk(32,false,3.83);disk(20,true,6.27);disk(67,false,9.11);disk(2,true,11.49)
      }else{
        group(black,true);group(whites.slice(0,3),false);
        group([32,33,23,54],false);group([56,55],true);
        disk(31,true,n===54?11.42:-10);
        if(n>=55){disk(86,false,n===55?3.35:-10);disk(57,true,n===55?4.48:-10);disk(68,false,n===55?5.91:-10)}
        if(n===54){mark(32,3.9,2.7);mark(31,9.61,1.73);mark(22,14.4,2.5)}
        if(n===55)mark(57,4.6,1.1);
        if(n===56||n===59){
          const a=n===56?10.15:23.87;
          [[0,1,10,11],[77,78,87,88]].forEach((set,side)=>set.forEach((id,i)=>{
            const start=a+side*(n===56?1.63:.8)+i*.25;
            const strength=smooth((time-start)/.31)*(n===56?1:1-smooth((time-26.55)/1.4));
            if(strength<=0)return;
            const [x,y]=xy(id);c.save();c.globalAlpha=strength;
            const w=r*.58;line([x-w,y,x,y-w*aspect,x+w,y,x,y+w*aspect,x-w,y],side?'#744e2e':'#fff2bc',.6,side?'#fff9e4':'#142436');
            c.restore();if(n===56)mark(id,17.15+i*.48,1.22)
          }))
        }
        if(n===58)mark(44,22.39,3);
        if(n===59){mark(44,3.11,3.35);rays(7.32,4.38,pale)}
      }
    }
    if(n>=65){
      [22,62,66,26,14,41,47,74].forEach((k,i)=>disk(k,i%2===0,n===65?3.23+i*.47:-10));
      if(n===65)disk(82,true,-10,Infinity,on(13.3,4.67)*(.54-.31*clamp((time-13.3)/4.67)));
      if(n===66)mark(44,23.13,2.76);
      if(n===67){mark(44,2.77,2);rays(4.25,2.66,pale);rays(13.18,4.57,gold)}
      if(n===68){mark(44,5.66,1.89);rays(12.43,3.47,pale)}
      if(n===69){mark(44,9.2,1.8);mark(44,24.56,1.9);rays(26.52,4.1,'#ffea85')}
      if(n>=68)disk(44,true,n===68?7.96:-10);
    }
  }
  // Additional props with persistent state, derived solely from a seekable clock.
  function world(n,t){
    board(n,t);
    const span=(a,b)=>smooth((t-a)/(b-a));
    if(n===30||n===31){
      const x=n===30?176.25:176.7;
      // The lantern is still unlit in the first game.
      c.save();c.translate(x,10.2);
      const veil=c.createRadialGradient(0,0,3.6,0,0,8.6);
      veil.addColorStop(0,'#102134');veil.addColorStop(1,'#0c2a4800');
      dot(0,0,8.6,veil);oval(0,1.7,4.4,.9,'#0b1827');
      line([-4.2,1.4,-4.2,-1.7,0,-2.9,4,-1.7,4,1.4],null,0,'#192f46');
      for(const xx of [-3,-1,1,3])line([xx,-1.65,xx,1.3],'#364b59',.4);
      c.restore()
    }
    if(n===16||n===79){
      const second=n===79, open=span(second?7.27:5.7,second?8.03:6.7);
      if(!open)return;
      const height=second?34:21,y=second?152:165;
      c.save();c.globalAlpha=open;
      c.translate(100,y+height/2);c.scale(1,open);c.translate(-100,-height/2);
      const g=c.createLinearGradient(0,0,0,height);
      g.addColorStop(0,'#403128f7');g.addColorStop(1,'#1c2126fa');
      c.beginPath();c.roundRect(28,0,144,height,3.5);shape(g,'#fad996',.72);
      c.beginPath();c.roundRect(29.65,1.65,140.7,height-3.3,2.2);shape(null,'#e5b25e82',.36);
      for(const x of [34.4,165.6]){dot(x,height/2,1.17,'#e4ba76');dot(x,height/2,.52,'#6c5138')}
      c.font='bold 8.7px "Noto Serif CJK TC","Songti TC","PMingLiU",serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffebbe';
      c.fillText('贏我一局，燈塔就亮',100,10.65,120);
      if(second){c.globalAlpha*=span(8.95,10.47);c.fillStyle='#fff3cd';c.fillText('贏不贏不重要，燈亮最重要',100,23.75,120)}
      const sweep=span(second?20.32:12.42,second?23.55:15.16);
      if(sweep&&sweep<1){c.globalAlpha*=sin(PI*sweep)*.75;halo(47+106*sweep,second?23:10,12,gold,.7)}
      c.restore()
    }
    if(n===70){
      const a=span(9.13,9.86),b=span(11.78,12.51),s=span(11.78,15.22);
      if(b)beam(166.2,17.2,126-32*s,83+3.5*s,8.5,gold,.85*b);
      if(a){c.save();c.globalAlpha=a;halo(166.2,17.2,17,gold,.92);dot(166.2,17.2,2.9,'#fff7ca');c.restore()}
    }
    if(n===75){
      // Seven stars sampled from the painting. Merak -> Dubhe -> Polaris.
      const stars=[[109.9,88.2],[96.8,76.2],[82.5,70.8],[67.9,66.25],[65,76.75],[42.6,74.91],[46.99,65.65]];
      const drawPath=(u,a,b,col,w)=>{
        const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
        if(u>0)line([...a,x,y],col,w);if(u>0&&u<1)halo(x,y,4.5,col,.9)
      };
      if(t<2.93||t>21.7)return;
      c.save();c.globalAlpha=1-span(18.45,21.7);
      for(let i=0;i<7;i++){
        const a=stars[i],b=stars[(i===6?3:i+1)],k=2.94+.48*i,v=span(k,k+.51);
        drawPath(v,a,b,'#dcefff',.49);
        if(v>0)twinkle(...a,1.9+sin(PI*v)*2.6,blue)
      }
      if(t>7.92){
        const p=stars[5],q=stars[6];
        for(let i=0;i<2;i++){
          const u=span(7.92+i*.94,8.73+i*.94);
          if(u>0)oval(...stars[5+i],4*u,4*u,null,'#ffe796',.65)
        }
        drawPath(span(9.52,10.9),p,q,gold,.9);
        const end=[69.65,17.83];
        for(let i=0;i<5;i++){
          const part=d=>q.map((a,j)=>a+(end[j]-a)*d/5);
          drawPath(span(13.06+i*.45,13.5+i*.45),part(i+.048),part(i+.952),'#fff1ad',.84);
        }
        if(t>15.31)twinkle(...end,2.4+sin(PI*span(15.31,17.66))*4.45,gold)
      }
      c.restore()
    }
  }
  function cue(name,t,u,args){
    const s=smooth(u),a=args;
    switch(name){
      case 'sweepBoat':{
        const a=.5-.5*cos(u*turn),dx=25-43*a,dy=37+9*a;
        beam(0,0,dx,dy,5.3,'#ffebaa',.70);
        halo(0,0,6,gold,.9);
        oval(dx,dy,5.8,1.15,'#ffecac77');
        break}
      case 'tear':{
        const v=smooth(u);
        droplet(-.85*v,6.6*v,1.05-.3*v);
        break}
      case 'drip':{
        const v=smooth(u/.78);
        if(u<.8)droplet(a[0]*v,a[1]*v,2.65-.9*v);
        if(u>.75){const f=clamp((u-.75)*4);oval(a[0],a[1],1+10*f,1+3*f,null,'#d3f5ff',.96)}
        break}
      case 'trailLamp':{
        // A glint travels along the existing painted ray, never a second beam.
        halo(0,0,11,gold,.87);
        halo(a[0]*s,a[1]*s,8.2,gold,.74);break}
      case 'flash':{
        const v=(1-cos(u*turn))/2;
        halo(0,0,12,gold,v);dot(0,0,1+v,'#fff6c2');break}
      case 'lookback':{
        const v=smooth((u-.04)/.38);
        beam(0,0,-16-35*v,87-18*v,6,gold,.69);halo(0,0,12,gold,.82);break}
      case 'lock':{
        c.save();c.translate(0,3);
        // Grandmother describes the lock concealed under the stone board.
        const close=smooth((u-.14)/.49);
        c.beginPath();c.roundRect(-12,-11,24,20,2);shape('#253745e8','#edc278',.62);
        for(let z=-8;z<=8;z+=4)line([z,-9,z,7],'#dfbb7144',.52);
        for(let z=-9;z<=7;z+=4)line([-9,z,9,z],'#dfbb7144',.52);
        c.save();c.translate(0,-2.5+2.5*close);
        c.beginPath();c.arc(0,-4,4.2,PI,turn);shape(null,'#ffd78b',1.5);c.restore();
        c.beginPath();c.roundRect(-6,-4,12,9,1.5);shape('#46311fef','#ffde91',.86);
        dot(0,-.5,1.35,pale);line([0,0,0,2.04],pale,1.3);c.restore();break}
      case 'windowRain':{
        c.save();c.beginPath();c.rect(0,0,a[0],a[1]);c.clip();
        for(let i=0;i<14;i++){
          const x=a[0]*rand(i+68),y=a[1]*((u*.97+i*.591)%1);
          line([x+.5,y-5,x,y],'#d7f4ff8a',.57);dot(x,y,.68,'#f5fcffb9')
        }c.restore();break}
      case 'forecast':{
        c.beginPath();c.roundRect(-14,-10,28,26,4);shape('#142740de','#a4e1ff',.64);
        for(const p of [[-6,0,3.5],[0,-2,5.5],[5,0,4]])dot(...p,'#e5f3ff');
        for(const x of [-6,0,6])droplet(x,6+5*((u*2+x*.05+1)%1),1.35);break}
      case 'tinyCrab':crabBody(a[0]*s,a[1]*s+.52*sin(6*PI*u),5.2,2.6*u);break;
      case 'quiet':{
        const v=1-s;for(let j=0;j<2;j++)oval(0,0,2+(17+8*j)*s,1+(4+2*j)*s,null,'rgba(202,243,255,'+v+')',.81);break}
      case 'glow':halo(0,0,(a[0]||24)*(0.75+0.35*s),typeof a[1]==='string'?a[1]:gold,.8);break;
      case 'spark':{
        const r=a[0]||28,col=typeof a[1]==='string'?a[1]:gold;
        halo(0,0,r,col,.5);
        for(let i=0;i<7;i++){const f=(u+i/7)%1,ang=i*2.4+t*.4;
          twinkle(cos(ang)*r*.72*f,sin(ang)*r*.55*f-6*f,3.4*sin(f*PI)+.1,col)}
        break}
      case 'twinkleAt':twinkle(0,0,(a[0]||12)*(0.6+0.5*sin(u*PI)),pale);break;
      case 'ping':{
        const r=a[0]||15,col=typeof a[1]==='string'?a[1]:blue;
        for(let i=0;i<3;i++){const f=clamp(u*1.25-i*.22);if(f<=0)continue;
          c.save();c.globalAlpha*=(1-f)*.9;oval(0,0,2+r*f,1.2+r*.42*f,null,col,1.1);c.restore()}
        dot(0,0,1.6,col);break}
      case 'signal':{
        const col=typeof a[1]==='string'?a[1]:gold,n=a[0]||1;
        for(let i=0;i<2;i++){const f=(u*1.6+i*.5)%1;
          c.save();c.globalAlpha*=(1-f)*.85;
          c.beginPath();c.arc(0,0,4+13*f,-.9,.9);c.strokeStyle=col;c.lineWidth=1.6;c.stroke();
          c.beginPath();c.arc(0,0,4+13*f,PI-.9,PI+.9);c.stroke();c.restore()}
        if(n>1)twinkle(0,-8,4,col);
        break}
      case 'wave':{
        const w=a[0]||44,dir=(a[1]||0)>=0?1:-1;
        for(let row=0;row<3;row++){
          c.save();c.globalAlpha*=.75-row*.18;c.strokeStyle='#dff6ff';c.lineWidth=1.7;c.lineCap='round';
          c.beginPath();
          for(let x=-w;x<=w;x+=4){
            const y=row*6+sin(x*.16+dir*t*4.2+row*1.7)*2.6*(1-abs(x)/w*.5);
            x===-w?c.moveTo(x,y):c.lineTo(x,y)
          }
          c.stroke();c.restore()
        }
        break}
      case 'foam':{
        const w=a[0]||32;
        for(let i=0;i<16;i++){const r=rand(i*7+3),x=-w+2*w*r,y=sin(i*3.1+t*3)*4;
          c.save();c.globalAlpha*=.35+.5*r;oval(x,y,2.4+r*4,1.4+r*2,null,'#eafaff',.9);c.restore()}
        break}
      case 'ripples':{
        const r=a[0]||28;
        for(let i=0;i<3;i++){const f=(u+i/3)%1;
          c.save();c.globalAlpha*=.8*(1-f);oval(0,0,3+r*f,1.4+r*.34*f,null,'#cfefff',1.2);c.restore()}
        break}
      case 'tide':{
        const dir=a[0]||1,w=a[1]||150,level=dir*(s-.5)*13;
        for(let row=0;row<3;row++){
          c.save();c.globalAlpha*=.8-row*.2;c.strokeStyle=row?'#aee6ff':'#ffffff';c.lineWidth=2-row*.4;c.lineCap='round';
          c.beginPath();
          for(let x=-w/2;x<=w/2;x+=5){
            const y=level+row*7+sin(x*.07+t*2.6+row*2)*2.4;
            x===-w/2?c.moveTo(x,y):c.lineTo(x,y)
          }
          c.stroke();c.restore()
        }
        for(let i=0;i<10;i++){const x=-w/2+rand(i*11)*w;
          c.save();c.globalAlpha*=.5;oval(x,level+3+rand(i*5)*8,3,1.6,null,'#eafaff',.8);c.restore()}
        break}
      case 'boatLamp':{
        const dx=a[0]||0,rock=sin(t*2.4)*2.2,shift=dx*s*.4;
        halo(shift,-8,20,gold,.75);dot(shift,-8,2.6,'#ffe9a8');
        c.save();c.translate(shift,10+rock*.4);c.rotate(sin(t*2.4)*.045);
        c.strokeStyle='rgba(255,232,190,.8)';c.lineWidth=1.6;c.lineCap='round';
        c.beginPath();c.moveTo(-24,0);c.quadraticCurveTo(0,7,24,0);c.stroke();c.restore();
        for(let i=0;i<3;i++){const f=(u+i/3)%1;
          c.save();c.globalAlpha*=.65*(1-f);oval(shift,16,8+30*f,2.4+8*f,null,'#cfefff',1.1);c.restore()}
        break}
      case 'steam':{
        const w=a[0]||26;
        for(let i=0;i<4;i++){
          const f=(u+i/4)%1,x=(i-1.5)*w*.3+sin(f*turn+i)*4,y=-f*w*1.15;
          c.save();c.globalAlpha*=.55*sin(f*PI);c.strokeStyle='#ffffff';c.lineWidth=2.4;c.lineCap='round';
          c.beginPath();c.moveTo(x,y+8);c.quadraticCurveTo(x+5,y+2,x,y-6);c.stroke();c.restore()
        }
        halo(0,2,w*.8,gold,.3);
        break}
      case 'gust':{
        const w=a[0]||52,dir=(a[1]||0)>=0?1:-1;
        c.save();c.strokeStyle='rgba(220,245,255,.85)';c.lineWidth=2;c.lineCap='round';
        for(let i=0;i<3;i++){
          const y=-12+i*12+sin(t*3+i*1.6)*3,x0=dir*(-w/2+((u*1.3+i*.33)%1)*w);
          c.globalAlpha=.85-i*.2;
          c.beginPath();c.moveTo(x0,y);
          c.quadraticCurveTo(x0+dir*w*.3,y-7,x0+dir*w*.55,y);c.stroke()
        }
        c.restore();
        for(let i=0;i<5;i++){const f=(u+i/5)%1;
          dot(dir*(-w/2+f*w),-16+rand(i*7)*30,1.3,pale)}
        break}
    }
  }
  return {cue,world}
}
const scenes={
1:'8.81 gust 140 136 3.4 58 1;21.68 wave 140 136 3.4 46 1',
2:'8.5 spark 100 80 3.4 24 a',
3:'2.84 steam 108 145 3.4 26',
4:'8.02 spark 105 92 3.4 24 a',
5:'2.69 tide 157 131 3.5 1 70;12.78 twinkleAt 149 142 2.44 5;24.88 quiet 113 167 2.51',
6:'8.13 ping 109 153 1.57 8 b;9.85 ping 148 157 1.57 8 a',
7:'4.2 state 0 0 4.4;10.33 state 0 0 1.3',
8:'9.06 wave 85 164 3.4 46 1;14.26 boatLamp 50 140 3.4 0',
9:'4.62 lookback 183 25 12.98',
10:'3.18 windowRain 83 4 3.64 114 61;14.96 foam 174 118 2.36 19',
11:'8.52 ripples 110 98 2.92 19;25.1 twinkleAt 119 164 1.8 4',
12:'8.31 quiet 149 159 3.45;14.68 ripples 69 165 2.8 16',
13:'10.31 quiet 168 176 2.94;16.36 twinkleAt 129 148 2.4 6',
14:'12.93 ping 68 150 3.4 16 b;22.71 wave 100 166 3.4 46 1',
15:'5.45 quiet 149 176 2.83;25.67 ripples 145 185 2 15',
16:'5.7 state 0 0 3.2;12.42 state 0 0 2.64',
17:'8.64 twinkleAt 89 140 2.65 6',
18:'11.57 lock 122 114 3.85',
19:'9.56 lookback 175 22 4.26',
20:'13.33 steam 118 125 3.4 26',
21:'13.55 quiet 171 128 3.48;23.76 sweepBoat 164 80.4 3.65',
22:'2.94 ripples 108 144 2.7 18;12.54 twinkleAt 126.2 96.8 1.72 3.7;23.66 drip 120 113 2.25 -4 32',
23:'3.03 twinkleAt 179 40 1.97 4;9.89 ping 180 26 2.08 9 a',
24:'24.98 twinkleAt 90 172 2.45 4.6',
25:'8.09 foam 151 168 2.9 18',
26:'14.39 twinkleAt 111 159 2.6 4.5',
27:'5.3 state 0 0 2;8.86 state 0 0 4.25',
28:'5.30 ping 132 178 2.16 7 a;18.85 ping 109 173 2.61 8 b',
29:'3.23 gust 58 71 2.95 41 1;7.68 steam 87 122 3.69 18',
30:'4.28 state 0 0 3.3;7.48 state 0 0 1.6;14.79 state 0 0 1.5',
31:'4.28 state 0 0 9;13 state 0 0 1.97;15.23 state 0 0 1.16',
32:'10.04 quiet 166 118 3.06;3 state 0 0 2.95',
33:'9.25 state 0 0 1.97;13.4 state 0 0 3.31',
34:'4.24 foam 39 141 2.95 14;8.55 state 0 0 2.8;12.75 state 0 0 2.65',
35:'4.38 state 0 0 1.72;8.13 state 0 0 1.48',
36:'6.55 state 0 0 3.8',
37:'3.41 state 0 0 1.75;9.78 state 0 0 1.74',
38:'14.97 twinkleAt 132 21 1.95 4.06;8.82 state 0 0 4.45',
39:'8.77 steam 143 94 3.6 18',
40:'8.49 twinkleAt 133 140 2 5;13.35 quiet 156 144 2.09',
41:'3.7 steam 133 136 3 18;8.97 ping 112 148 2.2 7 a',
42:'8.23 quiet 109 170 2.63',
43:'2.99 tide 100 168 3.26 -1 150;8.23 ping 150 130 3.4 16 b',
44:'4.35 glow 118 17 2.72 12 a;8.12 tide 126 84 3.7 -1 112;13.41 tide 126 84 3.84 1 112',
45:'4.33 tide 151 112 1.78 -1 71;6.14 tide 151 112 1.65 1 71;9.79 ping 49 75 1.97 15 a;16.13 quiet 151 108 2.68',
46:'3.27 twinkleAt 98 152 2.41 5;8.42 ping 83 158 2.47 9 a',
47:'3.67 twinkleAt 64 61 2.15 4;8.55 ping 106 149 2.54 8 b',
48:'3.23 twinkleAt 95 129 2.8 6;12.75 quiet 95 129 2.74',
49:'9.27 twinkleAt 136 152 1.98 3.6',
50:'3.08 ripples 150 166 2.64 16;7.58 glow 152 130 2 11 b',
51:'3.0 state 0 0 3.23;12.7 state 0 0 1.33',
52:'3.31 state 0 0 3.55;8.59 state 0 0 3.5',
53:'2.87 quiet 96 37 2.4;4.74 ping 93 54 2.32 10 a',
54:'3.9 state 0 0 2.7;9.61 state 0 0 2.4;14.4 state 0 0 2.5',
55:'11.5 glow 136 18 2.64 14 a;2.83 state 0 0 3.77',
56:'10.15 state 0 0 3.34;17.15 state 0 0 2.87',
57:'8.51 twinkleAt 136 101 1.93 4',
58:'22.39 state 0 0 3',
59:'3.11 state 0 0 3.35;7.32 state 0 0 4.38;23.87 state 0 0 3.2',
60:'2.74 gust 109 54 3.4 66 1;21.13 gust 107 40 3.3 58 1',
61:'12.74 flash 98 116 2.19;16.57 windowRain 111 6 3.56 86 64',
62:'3.05 foam 141 88 3.31 23;8.02 quiet 167 102 2.71;12.9 windowRain 121 5 3.86 65 110',
63:'4.67 flash 65 90 1.32;6.04 flash 65 90 1.11;8.9 foam 145 149 2.84 27',
64:'3.51 signal 49 74 2.8 1 b;13.64 foam 155 174 2.57 33',
65:'9.50 flash 129.8 45.2 1.72;2.73 state 0 0 4.1;13.3 state 0 0 4.67',
66:'23.13 state 0 0 2.76',
67:'2.77 state 0 0 4.14;13.18 state 0 0 4.57',
68:'5.66 state 0 0 1.89;7.44 state 0 0 1.44;12.43 state 0 0 3.47',
69:'9.2 state 0 0 1.8;24.56 state 0 0 1.9;26.52 state 0 0 4.1',
70:'23.84 tear 66 74 1.45;25.57 windowRain 79 11 2.76 51 87;9.13 state 0 0 1.5;11.78 state 0 0 3.44',
71:'2.76 trailLamp 187 24 3.26 -94 21;13.39 flash 113 64 1.75',
72:'8.44 glow 176 26 2.84 10 a;15.46 twinkleAt 176 26 1.55 5',
73:'4.19 glow 177 63 2.63 9 a;22.04 trailLamp 177 63 3.68 -95 43',
74:'8.09 steam 26 147 2.66 12;12.77 ping 101 152 2.35 9 a',
75:'2.94 state 0 0 4.1;7.92 state 0 0 3;13.06 state 0 0 2.25;15.31 state 0 0 2.35',
76:'10.42 gust 109 34 2.3 56 1;13.36 wave 111 120 2.76 26 1;23.63 forecast 59 32 3.86',
77:'8.44 glow 162 49 2.51 10 a;18.96 twinkleAt 162 49 1.72 3.91',
78:'3.38 twinkleAt 128 148 2.5 5;20.66 tinyCrab 141 127 3.94 -5 29',
79:'7.27 state 0 0 3.2;20.32 state 0 0 3.23',
80:'3.05 glow 162 49 2.61 10 a;16.59 ripples 153 144 3.31 17;22.02 trailLamp 162 49 3.43 -82 35'
};
window.chessScore=function(canvas,n,cues){
  const c=canvas.getContext('2d'),{cue,world}=paint(c);
  const entries=scenes[n].split(';');
  const actions=entries.map(row=>{
    const [k,name,x,y,seconds,...args]=row.split(' ');
    const start=+k; // absolute MP3 seconds (mention-fx)
    return {name,start,x:+x,y:+y,duration:+seconds,
      args:args.map(v=>v in tint?tint[v]:isNaN(+v)?v:+v)}
  });
  const draw=t=>{
    c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
    c.clearRect(0,0,200,200);c.lineCap='round';c.lineJoin='round';
    world(n,t);
    for(const {start,duration,name,x,y,args} of actions){
      if(name==='state')continue;
      const elapsed=t-start;
      if(elapsed<0||elapsed>=duration)continue;
      const u=elapsed/duration;
      c.save();c.translate(x,y);c.globalAlpha=fade(u,Math.min(.18,.32/duration));
      cue(name,elapsed,u,args);c.restore()
    }
  };
  draw.actions=actions.sort((a,b)=>a.start-b.start);
  return draw
};
window.chessRest=function(canvas,n,atEnd=false){
  const ctx=canvas.getContext('2d');
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  if(n>0)window.chessScore(canvas,n)(atEnd?1000:0);
};
})();
