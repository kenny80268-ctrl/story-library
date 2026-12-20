// 聖誕夜，鯨魚來敲窗　每頁以配音的句界為準，座標對應該頁插畫。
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
  function cue(name,t,u,args){
    const [a,b,d,e,f]=args, v=smooth(u), pulse=.5-.5*cos(turn*u), shimmer=.5+.5*sin(t*3.1);
    const col=typeof a==='string'?a:gold;
    switch(name){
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
  return {cue}
}
const focus=[null,[99,91],[100,108],[132,88],[121,91],[115,70],[103,92],[140,91],[108,111],[116,96],[100,95],[119,84],[115,105],[123,112],[108,84],[110,96],[141,107],[118,113],[127,122],[125,105],[107,109],[96,126],[81,108],[120,119],[114,105],[107,103],[114,101],[124,101],[121,86],[107,94],[136,103],[128,123],[117,155],[126,89],[96,113],[107,87],[105,136],[107,103],[114,102],[117,89],[142,89],[88,96],[109,86],[104,145],[99,109],[114,95],[138,82],[152,91],[107,143],[118,91],[124,116],[113,102],[108,105],[111,97],[101,124],[94,104],[119,69],[101,71],[131,73],[101,92],[123,68],[102,97],[114,79],[117,84],[119,126],[110,103],[104,101],[109,137],[126,100],[112,124],[121,88],[132,81],[102,101],[97,138],[102,139],[102,157],[125,123],[100,126],[98,127],[106,82],[116,71]];
const storyCues=[
null,
[["海風把窗框吹得咯咯響。","breeze 142 41 74"],["小漁踩著椅子，把最後一顆金色星星掛到小聖誕樹上。",".32 lamp 103 55 a 14|.48 spark 104 84 a 8 34 51"],["阿公正在擦拭一盞舊提燈，廚房裡飄著烤地瓜的香味。","lamp 146 161 a 19|.45 steam 54 158 25"],["今年的聖誕夜，她打算在阿公工作的燈塔住一晚。","lamp 22 38 a 18|spark 158 29 b 6 31 22"],["她最期待的不是禮物，而是看見海面上第一艘回家的船。",".38 sweep 155 50 -40 10 a 7 15"]],
[["阿公把提燈遞給小漁。","lamp 101 113 a 20"],["燈罩上有一道細細的刮痕，亮起來時像一條金魚的尾巴。","trace 89 115 24 -5 a 5|.5 lamp 100 115 o 16"],["「燈塔不是為了讓自己看起來漂亮。」","lamp 22 35 a 16"],["阿公說，「它是為了讓遠方的人知道，這裡有人等你回家。」","chain 97 48 5 63 1 6 a"],["小漁把這句話寫進她的藍色筆記本，還畫了三個小星星。","ink 104 175 41 -5 a 2|.5 stars 122 168 3 9 a"]],
[["篤、篤、篤。","knock 103 98 three a"],["頂樓圓窗突然響了三聲。","echo 106 98 39 a"],["小漁以為是海鷗，用手指在窗玻璃上回敲一下。",".45 knock 104 103 one a"],["窗外又響了三聲。","knock 104 94 three b"],["奇怪的是，明明外面只有夜空，窗玻璃上卻貼著一片藍色的東西。","spark 123 32 b 10 72 36|.48 fog 133 69 62 20 34"],["它慢慢移開，露出一顆圓滾滾的大眼睛。","clear 146 71 48 25 60|.38 eye 148 61 w"]],
[["小漁打開窗戶。","breeze 72 85 61"],["一頭小小的鯨魚正飄在半空中，身上閃爍著細碎的星光，白肚皮像柔軟的月光。","spark 151 64 b 16 80 46|.58 shaft 96 86 68 15 w 9"],["牠的胸鰭對著她揮了揮。","wake 96 81 -15 -18 b 10"],["「可以借我一盞燈嗎？」","lamp 27 19 a 12"],["小鯨魚說，「媽媽找不到回家的路了。」","chord 82 78 41 4 b"],["小漁嚇得差點把提燈放進地瓜盤子裡。","clap 56 102 one a"]],
[["「我叫小漁。","water 119 160 a 79 30"],["小鯨魚甩甩尾巴，幾粒光從尾端掉進夜色。","wake 64 87 -28 -14 b 6|.21 fall 51 89 48 53 a"],["「媽媽叫我星點。」","spark 123 63 b 14 83 29"],["星點說，今晚牠和媽媽經過港口上方，忽然有一片霧像被誰翻過來的被子，蓋住了整條星河。","swim 16 36 115 -8 0.8 0 b|.37 fog 111 57 154 46 64"],["等牠游出霧，媽媽已經不在身旁。","clear 148 61 106 41 73"]],
[["小漁將提燈舉到窗邊。","lamp 95 152 a 20"],["星點的身體映出一片金黃，好像夜空裡多了一艘小船。","shaft 98 153 42 -104 a 26|.27 spark 148 59 a 11 63 24"],["「如果媽媽看見光，就會來嗎？」","lamp 95 151 a 17"],["星點搖搖頭。","eye 171 42 b"],["牠的家很遠，只要看到媽媽熟悉的訊號，就知道該往哪裡游。","wake 111 52 -96 -31 b 10"],["普通的燈光不一定能讓她認出來。","water 156 126 a 54 20"]],
[["突然，海岸那頭一盞小燈眨了三下：亮、亮、亮。",".44 signal 170 77 three a 22"],["星點立刻挺起胸鰭。","wake 86 79 30 -12 b 5"],["「是媽媽嗎？」","eye 74 48 b"],["星點望了好久，最後搖頭。","water 169 121 o 40 49"],["「她總是先閃兩下，再等一會兒，才閃一下。","signal 170 77 home b 23"],["剛才那三下太急了。」","signal 170 77 fast a 17"],["小漁把兩種節奏都記了下來。","ink 57 173 20 -2 a 3"]],
[["阿公聽完牠的故事，從櫃子拿出一張港口地圖。","course 53 139 80 -21 a 13"],["海邊的小燈不一定是誰在打招呼，有些可能只是船上照明，或路燈映在水面的光。","lamp 16 118 a 15|.4 water 127 145 b 81 22"],["「先弄清楚看到的是什麼，再去猜原因。」","arc 126 116 15 8 a"],["小漁把筆記本翻到新的一頁，畫出第一條線索。","ink 45 145 57 -10 b 3"]],
[["一團霧爬上窗外，裡頭沒有雨，卻有像魚群一樣游動的藍色碎光。","fog 131 100 120 65 70|.33 wake 90 109 87 -40 b 14"],["星點的身影在霧中時亮時暗。","lamp 81 50 b 16|.25 fog 102 57 75 24 31"],["阿公把窗關上一點，讓小漁站在安全的位置。","breeze 115 116 64"],["「我們不追著霧跑。","fog 121 82 104 27 31"],["等我準備好，一起到平台上看。」","water 131 137 b 57 15"],["小漁點點頭，握緊手裡的提燈。","lamp 34 51 o 17"]],
[["星點把胸鰭貼在玻璃上，好像正和小漁擊掌。",".14 clap 108 91 one a 24"],["「如果找不到媽媽，我可以留在這裡嗎？」","eye 176 51 b"],["「當然可以先休息。","lamp 105 105 a 10"],["但我們會一起找。」","wake 104 109 38 -27 a 10"],["阿公拿起外套。","spark 23 29 a 6 23 25"],["三個朋友的聖誕夜冒險，就從燈塔最亮的一扇窗開始了。","arc 150 91 74 93 a|spark 131 67 b 17 75 58"]],
[["阿公說，霧時常出現在港邊，但今晚這團霧很特別：海面下似乎藏著光，天空上的星星卻消失了一半。","fog 117 102 93 30 32|.5 lamp 105 66 b 11"],["小漁在地圖的燈塔旁畫上一個圓，標出那盞閃了三下的燈。","arc 134 96 13 6 r|.42 signal 134 92 three o 9"],["星點用鼻尖輕輕碰觸地圖，濺出一顆藍色光點。",".12 lamp 104 65 b 15|.3 rings 104 67 19 b"]],
[["「霧是不是一朵住在地上的雲？」","fog 144 86 62 24 16"],["他解釋，空氣中的水蒸氣遇冷凝結成細小水滴，飄在空中，就可能形成霧。","drops 118 62 52 41|.54 fog 134 88 50 15 16"],["它和雲很像，只是靠近地面。","fog 113 96 68 12 -25"],["但他從沒見過會像星星一樣閃動的霧。","fog 140 70 55 19 23|signal 134 84 home b 11"],["那是今晚另外要解開的怪事。","eye 53 89 a"]],
[["燈塔旁的安全步道上，有個熟悉的身影正揮手。",".25 echo 124 86 13 a"],["那是住在漁港附近的阿澄，他脖子上圍著芥末黃色圍巾。","trace 124 110 14 10 a 5"],["阿澄抱著一本《港灣觀察日記》。","lamp 134 121 a 8"],["「我剛才看見天上有一條會飛的魚！」","swim 69 35 100 7 1.25 -.08 b"],["星點探出頭。","spark 156 41 b 8 30 19"],["阿澄呆了三秒，悄悄說：「原來比魚大多了。」","water 161 122 a 39 24"]],
[["阿澄把帽子向上一推，興奮地圍著星點看。","wake 107 92 -12 -29 a 5"],["他想問牠會不會唱歌、能不能摸雲朵、是不是每天都吃星星。","tune 65 44 51 6 a|.4 spark 152 30 b 12 76 29"],["星點沒有笑，只小聲說：「我想找媽媽。」","chord 133 68 -49 3 b"],["阿澄立刻合上日記。","clap 100 143 one a"],["「那先找媽媽。","eye 98 96 a"],["小漁很高興牠又多了一個幫手。","spark 119 55 a 8 41 25"]],
[["三個孩子般的身影和阿公來到有欄杆的平台。","trace 55 101 116 20 a 6"],["阿公請他們留在步道內，並提醒海浪很大，不要靠近濕滑的石頭。","water 149 88 b 55 16"],["小漁把前方看見的三盞燈依序畫下：左邊紅、中央橘、右邊白。",".26 threeLamps 109 78 35 2|.5 ink 67 153 73 8 a 2"],["星點飛在欄杆上方，讓自己的光暗一點。","wake 122 42 39 -16 b 6|.35 shade 139 37 32 12"]],
[["阿澄看向水裡，發現港邊的房屋像倒著蓋在海面下。","water 128 145 a 95 36"],["兩盞橘色路燈，在海裡也各有一盞。","lamp 110 114 o 14|lamp 151 114 o 14|.3 rings 139 139 32 a"],["「水底是不是有另一個港口？」","rings 125 140 20 b"],["星點問。","eye 174 86 b"],["她拿出阿公給的安全小鏡子，準備做一個小實驗。","trace 63 129 18 -17 w 2"]],
[["小漁讓鏡子面向提燈，鏡中也出現一盞提燈。","lamp 174 112 a 19|.32 lamp 111 85 a 12"],["把鏡子轉向旁邊，鏡中的燈就不見了。","sweep 114 87 -65 34 a 11 43|.38 shade 112 88 10 15"],["她明白，光遇到平滑的表面可能反射，所以在平靜的水面上會看見倒影。","shaft 171 114 -59 -27 o 7|.4 shaft 114 91 -50 43 b 9"],["「海裡那盞燈，不一定真的是另一盞燈。」","water 109 109 o 28 42"],["阿澄把這句話寫下來。","ink 111 159 27 2 a 1"]],
[["剛剛眨三下的亮點再次出現。","signal 146 76 three o 15"],["這次阿澄先看岸上，再看水面。","trace 143 68 0 60 a 0"],["原來，一艘停在碼頭的船旁有橘色燈光，水波使其倒影一亮一暗。","lamp 146 75 o 18|.33 water 145 127 a 28 42"],["星點垂下胸鰭。","wake 41 51 -5 22 b 1"],["牠原本很想相信是媽媽。","eye 71 30 b"],["「不是這一盞，表示我們少了一個錯誤方向。」","clear 135 113 61 23 18"],["小漁安慰牠。","water 114 152 b 61 31"]],
[["大家正準備離開，阿澄突然指向舊船屋。","trace 115 87 37 -14 a 5"],["那兒的窗戶亮起一束深藍色光，比海面上的橘光安靜得多。","lamp 155 78 b 18|.41 water 110 134 o 33 16"],["窗框上一個小小的玻璃片，忽然把光切成了七種模樣。",".37 rainbow 150 74 -53 38 4"],["小漁覺得這一定不是普通路燈。","eye 155 76 b"]],
[["阿公確認那是熟人的船屋，便帶大家前去敲門。","knock 18 29 three a"],["門沒有鎖，裡面傳來敲木頭的聲音。","echo 26 31 22 a"],["桌上放著玻璃三角柱、白紙和一盞暖燈。","trace 74 114 20 -12 w 1|.44 lamp 173 111 a 22"],["阿澄從架上拿起一張熟悉的圖紙：那是爺爺留下的港口觀測站舊圖。","course 107 157 60 -6 a 6"]],
[["阿澄指著透明的三角玻璃，「這叫稜鏡。","trace 78 138 16 -27 w 2"],["我拿它做過自然課實驗。」","eye 117 88 a"],["小漁用白紙接住阿公調好的光束。","shaft 7 117 87 16 w 8"],["星點從門外探頭，好像怕自己呼出的光把實驗弄壞。","eye 174 43 b"],["紙上慢慢展開一條小小的彩虹。",".18 rainbow 91 130 98 22 7"]],
[["阿澄解釋，白光包含不同顏色的光。","shaft 110 12 -42 92 w 4"],["光進出稜鏡時會折射，各種顏色改變方向的程度不同，於是色光分開了。","trace 112 15 -46 94 w 0|.28 rainbow 68 109 94 48 6.8"],["星點瞪大眼睛。","lamp 71 109 b 8"],["「原來一盞燈裡，住著這麼多顏色！」","rainbow 68 109 89 46 7"],["小漁用七色筆在紙上畫了一條通往海上的路。","ink 150 139 -57 11 a 5|.37 spark 123 145 b 8 41 12"]],
[["星點把胸鰭靠近玻璃。","wake 178 50 -59 74 b 9"],["牠身上的藍光映在白紙上，沒有變成像剛才那樣完整的彩虹。","shaft 125 100 -7 39 b 12|water 120 142 b 65 15"],["阿澄想了想：「你身上發出的光，可能和那盞白燈不一樣。」","lamp 119 135 b 14|.46 lamp 15 124 a 17"],["奇妙的生物，還得用更多觀察來認識。","spark 160 55 b 7 41 22"]],
[["小漁翻開船屋裡的舊觀測日記，第一頁畫著燈塔、月亮和很長的星帶。","trace 82 168 54 -55 a 17|.4 spark 141 110 a 10 79 45"],["下面有一句話：霧很濃的時候，不代表天上的星星不見了。","fog 134 135 67 34 38|.45 lamp 136 92 a 8"],["她抬頭望窗外。","eye 158 17 w"],["今晚看不見星星的地方，正好是星點媽媽消失的位置。","fog 142 28 96 24 -52"]],
[["阿公打開日記末尾的口袋，一張泛黃照片掉下來。","wake 117 85 -8 33 a 4"],["照片中有一座圓屋頂小樓，矗立在港口旁的山丘上。","arc 106 109 22 12 a"],["「那是以前觀察天氣、星空和海況的小觀測站。」","eye 104 104 a|.4 spark 108 100 b 7 33 10"],["現在它很少使用，但阿公還認識管理員。","lamp 17 170 a 15"]],
[["一行人沿著亮著路燈的步道慢慢往觀測站走。","course 122 144 43 -85 a 14"],["阿澄領著星點看海邊的紅白浮標，小漁則把提燈握得穩穩的。","signal 108 95 two r 8|.5 lamp 101 130 o 14"],["星點問：「你們的星星長在地上嗎？」","eye 52 39 b"],["「那是人造的燈，用來指引方向。","chain 116 132 5 48 -66 15 a"],["天上的星星離我們很遠很遠。」","spark 109 26 w 16 115 31"]],
[["觀測站的門前掛著聖誕花環，裡面有一盞值班燈。","arc 38 34 29 23 a|.4 lamp 105 89 a 19"],["阿公和管理員打了招呼，確認大家可以進去。","trace 97 121 35 -6 a 6"],["木門開啟時，沒有鬼怪，也沒有神祕黑影，只有一排舊望遠鏡和放得整整齊齊的氣象筆記。","sweep 104 99 -80 -38 a 13 51|.55 trace 79 106 68 -51 a 7"]],
[["管理員阿宏伯伯替孩子們轉動望遠鏡。",".28 panes 142 59 17|.45 trace 125 68 65 -36 a 0"],["窗外的遠處燈塔，在鏡頭裡變得清楚許多。","lens 139 57 17 1|.34 lamp 135 59 a 12"],["「望遠鏡能幫我們收集光，看見較遠的物體。」","shaft 183 27 -63 39 a 9|.38 eye 124 69 a"],["星點跟著方向抬頭，可是霧太濃了，仍然看不見媽媽。","wake 51 39 12 -15 b 3|.25 fog 87 34 98 26 26"]],
[["牆上有兩張同一片天空的照片。","trace 77 52 52 0 w 4"],["一張星光燦爛，另一張白茫茫的。","spark 92 47 b 12 66 28|.43 fog 116 119 47 18 12"],["小漁發現，兩張照片拍攝的日期相差不到一小時。","trace 93 78 7 14 a 0"],["「星星還在，只是光被霧遮住一部分。」","fog 120 111 55 25 32|.28 spark 90 54 b 6 51 25"],["星點的眼睛亮了起來。","eye 187 27 b"],["看不見媽媽，也不代表媽媽不在附近。","lamp 168 155 o 14"]],
[["阿宏伯伯打開桌上的舊收音機。","lamp 146 112 o 16"],["沙沙聲中，有一個長長的音，又有兩個短音。",".18 call 130 98 -82 7 a"],["所有人屏住呼吸。","shade 150 104 11 6"],["星點突然抬起鼻尖。","wake 148 53 14 -19 b 6"],["那不是媽媽的完整歌聲，卻像牠曾經聽過的某段旋律。","tune 141 78 -73 6 b"],["小漁把鉛筆停在日記上。","ink 39 181 9 1 a 1"]],
[["收音機裡只有斷斷續續的聲音，星點卻一直往西邊看。","chord 154 117 -54 4 a|.4 eye 155 38 b"],["阿宏伯伯說，這台收音機接收電波，再把接收到的訊號轉成我們聽得見的聲音。","echo 136 113 31 b|.39 chord 141 126 -98 7 a"],["沙沙聲不一定表示有人在說話，也可能來自雜訊。","chord 153 104 -64 4 w"]],
[["阿澄翻開觀測站的記錄紙，指著上面起伏的線條。","ink 80 154 78 2 b 5"],["阿宏伯伯按下示範聲音，線條便隨高低強弱變化。","chord 57 158 115 9 b"],["小漁試著拍三下手，再拍兩下、停一停、拍一下。","0-.47 clap 60 114 three a|.49 clap 60 114 home b"],["「光可以有節奏，聲音也可以！」","lamp 31 63 a 16|.44 chord 35 108 92 9 b"],["星點點了點頭。","eye 158 46 b"]],
[["星點張開嘴，唱出一個低低的長音。","chord 129 75 -88 11 b"],["停了一會兒，又唱出兩個較短的音。",".29 signal 127 76 two b 13|.32 echo 126 76 46 b"],["聲音柔和得像棉被下的海浪。","water 101 139 b 76 19|chord 55 131 73 4 b"],["「媽媽教我這首歌，迷路時可以認出彼此。」","tune 120 74 -86 12 b"],["小漁把旋律用長短線畫在紙上，完全不必會寫樂譜。","ink 44 149 43 -1 b 1|.46 trace 48 164 8 0 b|.67 trace 71 164 8 0 b"]],
[["小漁在觀測室輕輕拍手，稍遠的牆面似乎傳來一點聲音。","clap 72 123 one a|.37 echo 80 106 88 b"],["阿宏伯伯說，聲音遇到物體也會反射，有時我們能聽見回音。","trace 83 112 82 -36 b 9|.4 trace 166 74 -81 22 a 7"],["阿澄想，剛才聽到的音也許不是媽媽本人，可能是重複出現的訊號。","echo 154 89 48 b|.34 echo 107 88 49 b"],["他們不能只憑一次就下結論。","lamp 29 33 o 12"]],
[["窗外的燈光突然變得很暗。","shade 150 100 42 21"],["霧像一塊薄紗，從港口往觀測站飄去。","fog 136 73 126 49 -78"],["幾位港邊居民好奇地向天空張望。","wake 96 97 47 -59 w 1"],["小漁心裡有點害怕，卻看到阿公仍穩穩地站在身旁。","lamp 67 152 a 15"],["她深吸一口氣，不再急著猜霧裡有什麼。","breeze 124 117 70|.47 clear 136 68 71 20 25"]],
[["阿宏伯伯取出港口的方向圖，把可辨認的岸燈、觀測站和燈塔標在上面。","course 55 141 81 3 a 14|.42 stars 87 145 3 22 a"],["「越是看不清楚，越要靠可靠的線索。」","arc 116 128 14 8 a"],["小漁發現，星點每次聽見那段長音，都把身體轉向同一個方向：西側海面。","chord 149 158 -57 7 b|.45 course 120 125 -70 -6 b 12"]],
[["大家來到觀測站外安全的眺望區。","water 156 80 a 46 25"],["阿公請他們先安靜十秒，不看手機、不交談，只聽周圍的聲音。","breeze 150 42 40"],["阿澄聽見風掠過樹葉，小漁聽見遠處船上的鐘。","breeze 169 139 49|.48 echo 152 105 17 a"],["星點卻聽見非常低沉、幾乎和海浪混在一起的聲音。",".35 chord 188 111 -92 5 b|water 143 119 b 62 17"]],
[["阿公提醒，真正的鯨魚能發出不同聲音，在水裡傳遞訊息；海洋聲音的傳播和環境有關。","echo 121 96 44 b|.38 chord 90 114 76 7 b|.56 water 127 136 b 83 26"],["星點會飛、會說話，則是今晚這個奇妙故事裡才有的能力。","wake 136 92 -26 -38 b 8|spark 145 76 b 9 56 31"],["小漁寫下：低沉的歌聲，可能是媽媽，但還需要辨認。","call 139 79 -55 5 b"]],
[["星點再次唱出自己的旋律。","call 85 54 -66 8 b"],["大家等了好一會兒，海上傳來了兩個短音和一個低長音。",".27 reply 182 109 -84 5 a"],["阿澄用筆記錄，卻沒有立即說它是答案。","ink 93 167 39 2 a 3"],["「它和媽媽的歌有點不同。」","chord 99 65 48 5 b"],["星點皺起眉頭，「但媽媽一定在找我。」","eye 60 40 b|.35 spark 104 31 b 10 62 14"]],
[["阿公望著燈塔的方向，突然回想起一件事。","wake 75 83 102 -43 a 8"],["每座燈塔都有自己的閃光特徵，讓船上的人辨認。","sweep 179 43 -132 7 a 11 56|.27 signal 179 43 three o 11"],["他想到，也許星點需要的不是更亮的燈，而是媽媽能認得的節奏。",".36 signal 179 43 home a 17"],["「先回燈塔吧。」","trace 60 86 107 -40 a 1"],["阿公說，「那裡有我們最可靠的光。」","lamp 180 43 a 19|.22 water 163 114 a 45 31"]],
[["回程的風比來時更大，但步道的路燈還亮著。","breeze 142 99 88|lamp 98 100 o 13"],["星點飛在三個人旁邊，努力讓自己不要因為擔心而越游越遠。","wake 89 57 69 -31 b 9|spark 143 39 b 9 73 31"],["小漁數著腳下的一塊塊石磚。","chain 22 189 5 59 -50 2 a"],["「只要按記號走，我們就不會因為慌張而迷路。」","course 39 159 51 -68 a 5"]],
[["燈塔頂樓有一盞大燈，周圍裝著層層透明的玻璃。","lamp 104 97 a 38|.33 lens 102 87 59 1"],["阿公只讓孩子們在安全的觀察區看，不能碰正在運轉的設備。","panes 105 101 52"],["他說，玻璃透鏡可以改變光的方向，有些燈塔透過特別設計的透鏡，把光送向遠方的海面。","lamp 102 94 a 38|.3 sweep 102 95 118 -40 a 30 101"]],
[["阿澄在阿公的示意圖上看見一圈圈像洋蔥切面的玻璃，那是某些燈塔常見的菲涅耳透鏡設計。","lens 96 159 47 .54|.36 arc 97 158 33 16 a"],["「它把很多需要的曲面分成一圈圈，能減少玻璃用量。」","lens 95 159 38 .51"],["小漁覺得它像一顆用光做成的洋蔥。","lamp 53 61 a 20|.37 lens 95 155 42 .5"]],
[["「那就讓大燈閃兩下，再停一下吧！」","signal 92 106 pair a 20"],["阿公搖頭：「真正的航行燈號有固定特徵，不能為了我們的遊戲隨意改動，船長會被誤導。」","lamp 144 45 a 27|sweep 123 44 -91 -13 a 11 30"],["大家改用一盞另外的小提燈，在阿公確認安全的位置做實驗。",".19 lamp 95 119 o 19"]],
[["阿公拿出一個附遮光片的小觀察燈。","lamp 117 117 a 18"],["小漁把遮光片移到燈前，光便暗了；移開後，光又亮起來。",".09-.56 shade 116 114 15 21|.52 lamp 116 116 a 24"],["亮、亮、停，最後再亮一次。","signal 116 114 home a 23"],["星點立刻歡快地轉了一圈。","orbit 149 47 43 24 b|spark 151 36 b 9 58 20"],["「這就是媽媽熟悉的節奏！」","signal 115 112 home o 19"]],
[["第一組訊號送出去後，大家發現光在霧中變成一團模糊的亮斑。","signal 143 89 home o 22|.37 fog 145 88 56 28 24"],["小漁問，為什麼小燈不能像平常那樣清楚？","lamp 140 87 a 12"],["阿公說，霧滴會散射光，因此光的方向變得分散，遠方的人比較難辨認。","drops 119 59 41 25|.25 shaft 142 87 -32 -65 a 17|.25 shaft 142 87 49 -52 o 15|.3 shaft 142 87 44 34 a 11"],["更亮不一定更好看清楚，還要想辦法辨認節奏。","signal 144 89 home o 11"]],
[["遠處忽然冒出一個微弱亮點。","signal 171 94 one a 8"],["星點立刻飛向窗邊，小漁趕快喊：「等一下，還不知道是不是媽媽！」","wake 67 68 51 18 b 6"],["牠停了下來。","eye 83 62 b"],["大家重新確認，亮點只閃了一次便消失。",".38 signal 171 94 one a 8"],["星點很失望，但仍回到窗邊陪大家一起等待。","fog 140 105 73 26 37"]],
[["阿澄在紙上畫出兩種閃光：連續三次，還有兩次亮光後停頓再亮一次。",".12-.51 signal 114 136 three a 12|.51 signal 116 160 home a 13"],["「明明都是三次，卻能有不同意思。」","trace 94 133 35 0 a|.47 trace 94 161 50 0 b"],["小漁突然發現，她早上寫的三顆星星，原來也需要留一點空白才能看清楚。","stars 97 161 3 22 a"],["星點讓大家再練一次。","signal 43 112 home a 19"]],
[["阿公在不影響航行安全的觀察區用小燈送出約定訊號。","lamp 72 60 a 16"],["亮、亮、停、亮。","signal 72 60 home a 20"],["這一次，遠方出現一點很微弱的藍光：亮、亮、停、亮。",".25 signal 166 94 home b 13"],["星點瞪大眼睛。","eye 82 89 b"],["「那不是海面上的倒影！」","rings 146 121 31 b"],["牠激動地說。","echo 85 99 16 b"]],
[["大家都很想確定那是媽媽，可是霧仍濃得看不清。","fog 112 63 152 51 42"],["小漁拿出筆記，把回應的方向和節奏仔細記下。","ink 66 179 49 -5 a 3"],["阿公提醒，找到通訊方向不等於知道距離，他們還要再等等。","course 109 127 47 -66 b 2"],["星點靠著窗，一遍又一遍輕輕唱著那首歌。","call 133 97 -65 5 b|.5 tune 141 83 -58 7 b"]],
[["夜已經很深，港口的居民仍有人在準備聖誕晚餐。","chain 10 48 7 78 -17 6 a"],["阿宏伯伯來到燈塔，一起商量如何幫忙。","lamp 116 131 o 17"],["小漁告訴他們，不能亂改航行用的燈號，也不要到海邊危險的地方。","water 156 104 b 42 20"],["她想用岸上安全區域原有的節慶燈光，讓星點找到方向。","chain 36 57 9 101 17 9 a|.36 course 74 94 72 -25 a 7"]],
[["從窗戶看出去，港灣上的店家燈光像一串項鍊。","chain 29 72 11 94 -18 9 a|.4 water 142 76 a 67 23"],["阿澄原本只注意到一顆顆燈，這次他發現整串燈光剛好描出海岸彎曲的形狀。","trace 49 137 53 -40 a 5|.54 chain 104 100 8 -72 -27 11 a"],["「不只一盞燈，很多燈一起看，也能成為方向的線索。」","chain 38 71 10 82 -17 9 a|.36 chain 34 84 8 63 17 -5 a|.55 chain 103 104 7 -56 39 8 a"]],
[["霧再度捲來，港口的暖光幾乎全不見了。","fog 133 60 155 53 -75"],["星點開始發抖。","chord 103 99 63 4 b"],["小漁把手放在牠鼻尖。","lamp 85 92 a 10"],["「那些燈沒有消失，我們只是暫時看不清楚。","clear 119 63 65 39 52"],["就像你媽媽，也許她正努力找你。」","water 128 122 b 37 17"],["星點深深吸了一口氣，眼裡重新有了亮光。",".35 eye 163 77 a|.62 spark 141 46 b 8 83 25"]],
[["阿澄拿出兩張白紙，分別畫了三個連在一起的圓，以及兩個圓加一個隔得較遠的圓。","0-.44 chain 41 122 3 29 0 0 a|.44 chain 100 120 2 14 0 0 a|.75 lamp 137 122 a 6"],["即使隔著一段距離，小漁一眼看不清圓的大小，也能分出兩種排列。","arc 56 121 25 11 a|.48 arc 113 121 30 13 b"],["他們希望媽媽能借助時間上的停頓，辨認那盞屬於星點的光。","signal 95 171 home a 21"]],
[["有個居民送來一盞紅色聖誕燈籠，說大家已經把岸邊的裝飾點亮了。","lamp 90 106 r 21|.38 chain 129 64 9 63 -33 7 a"],["阿公謝過對方，並再次提醒大家不要動任何真正的航行標誌。","water 71 94 a 46 10"],["燈塔下方的窗戶一扇接一扇亮起來，港口像有人在深藍色毛衣上縫起金線。","chain 72 68 7 113 -32 4 a|.33 trace 74 67 107 -30 a 6"]],
[["霧中一個巨大輪廓突然出現。","clear 136 56 109 45 40"],["它先像一座小山，再像一艘船，然後揮動了一片寬大的胸鰭。","fog 126 77 82 30 -47|.52 wake 125 67 40 -31 b 7"],["星點的呼吸停了一拍。","eye 100 97 b"],["牠沒有冒失飛出去，而是依約先唱出熟悉的歌。",".28 call 96 111 76 8 b"],["小漁立即用提燈回應。","signal 75 145 home a 20"]],
[["藍霧後方傳來一個長音，再傳來兩個短音。","call 187 69 -108 9 b"],["星點的身體瞬間亮起，像一整片星空從牠背上打開。","spark 113 55 w 23 116 49|.24 wake 41 86 113 -52 b 9"],["「是她！","lamp 116 48 b 13"],["是媽媽！」","echo 116 61 35 b"],["小漁也忍不住叫出聲來，但她仍在筆記上補記：方向、聲音與燈光節奏，三條線索一致。","ink 36 173 81 1 a 3|.53 stars 77 175 3 12 a"]],
[["母鯨的影子沒有直接接近燈塔，而是慢慢沿海灣外側游動。","wake 70 105 111 -52 b 8|.41 fog 115 76 77 15 21"],["阿公說，那片水域仍有船活動，大家應該留在岸上安全位置。","water 149 132 a 58 18"],["星點可以在這個故事的空中游泳。","swim 68 38 69 -8 .94 -.1 b"],["牠決定先飛到阿公指示的開闊空域，與媽媽保持聯絡。","course 75 91 92 -58 b 14|.4 spark 151 37 b 9 43 20"]],
[["阿澄把小燈交給小漁。","lamp 104 124 a 16"],["亮、亮、停、亮。","signal 104 124 home a 20"],["她的手有些發抖，星點在旁邊溫柔地唱了一遍。","call 90 101 61 5 b"],["遠方的藍光清楚地回答了，母鯨的巨大身影終於穿出霧層。","0-.49 signal 114 50 home b 16|.37 clear 141 57 126 45 64"],["牠身上像是披著一條流動的銀河。","spark 145 41 b 17 103 30|.22 wake 83 51 108 -19 w 7"]],
[["星點轉了個圈，急匆匆往前游，卻在半路停下來回頭看小漁。","0-.44 orbit 125 41 25 15 b|.38 wake 108 66 51 -13 b 11"],["「我可以去接媽媽了嗎？」","chord 92 75 -46 5 b"],["小漁朝牠笑著揮手。","wake 69 121 21 -21 a 7"],["「去吧！","eye 53 106 a"],["我們就在這裡等你。」","lamp 16 103 a 18"],["星點把尾巴一甩，飛過一道像月牙的藍光。","swim 52 132 129 -98 1.1 -.5 b|.18 wake 48 140 134 -92 b 34"]],
[["兩頭鯨魚在半空中相遇。","wake 158 54 -61 41 b 4|wake 49 133 49 -39 a 7"],["母鯨用鼻尖輕輕碰了一下星點，星點又滾又翻，像是一顆終於找回自己軌道的小星球。","lamp 98 96 a 21|.29 orbit 99 94 39 28 b"],["小漁望著牠們，不知為什麼突然鼻子酸酸的。","eye 63 111 a"],["這比收到任何聖誕禮物都令人開心。","spark 125 71 a 16 100 63"]],
[["母鯨唱出那段熟悉的歌，星點緊緊跟著。","call 150 59 -83 9 b|.29 call 109 92 -64 6 a"],["牠們的聲音在夜色裡交織，像兩條柔軟的光帶。","chord 155 49 -123 11 b|chord 152 56 -114 8 a"],["阿澄悄悄說：「原本我們在找一盞燈，結果找到的是一家人。」","wake 51 118 69 -47 a 3"],["阿公默默點頭，眼角泛著光。","eye 49 117 a"]],
[["霧慢慢變薄，遠處的星星一顆一顆重新出現。","clear 123 94 100 56 54|.29 spark 114 57 w 21 122 76"],["小漁知道，它們從未離開天空，只是現在有更多光能穿過霧，讓她看見。","shaft 141 31 -43 92 b 16|.19 spark 107 53 b 13 64 38"],["不過這團會發光的奇異霧從何而來，誰也沒有找到確切答案。","fog 120 97 91 28 31"],["她決定保留這個問題。","ink 75 124 14 -13 a 4"]],
[["母鯨把鼻尖湊近圓窗，彷彿想親自向他們道謝。","eye 164 32 b"],["牠尾巴最後甩出一粒亮亮的東西，落在阿公準備好的木盤上。","wake 160 41 -42 121 b 7|.66 rings 116 161 19 b"],["那是一片像玻璃的星形小石頭，邊緣有非常淡的藍光。","lamp 116 162 b 13|.41 stars 116 161 1 1 b"],["小漁並不知道它從哪裡來，便把它放進小盒子收藏。","eye 116 164 b"]],
[["星點靠著媽媽，捨不得離開燈塔。","spark 159 45 b 11 66 52"],["牠想再聽一次地瓜的香味，再玩一次會變出彩虹的稜鏡。","0-.57 steam 102 93 27|.43 rainbow 147 161 43 14 3"],["小漁笑了：「味道是用聞的，不是用聽的呀！」","steam 102 99 31"],["星點也笑了。","eye 142 74 b"],["牠們約好，以後每逢聖誕夜，若碰巧經過這片海，就用約定的訊號打招呼。",".43 signal 135 82 home b 14"]],
[["星點想送給小漁一整袋星星當禮物。","fall 146 35 69 54 a|.18 spark 138 43 b 14 66 42"],["小漁只收下母鯨送的小石頭，因為她最希望的已經實現了。","lamp 103 108 b 17"],["「看到你找到媽媽，就是最棒的禮物。」","wake 103 106 46 -36 a 8"],["阿澄提議，明天把所有線索整理成一本港灣觀察記錄。","spark 141 49 b 9 72 27"]],
[["回到桌旁，小漁列出今晚真正驗證過的線索：倒影、稜鏡分光、霧讓光散射、節奏能傳遞訊息。","0-.36 water 73 113 a 26 12|.22-.55 rainbow 146 62 38 7 2|.48-.75 fog 123 102 42 10 12|.67 signal 148 159 home b 10"],["她另外寫下三個沒有答案的問題：星點為什麼會飛？","ink 88 161 47 -3 a|.32 wake 52 107 63 -5 b 10"],["會發光的霧從哪裡來？","fog 85 109 37 15 13"],["星形石頭是什麼？","eye 157 155 w"]],
[["「沒找到答案，是不是我們失敗了？」","eye 169 38 b"],["阿公笑著回答：「不是。","lamp 43 89 a 9"],["知道哪一些是已經驗證的事，哪一些還不知道，是很重要的能力。」","trace 71 143 54 -16 a 3|.4 arc 144 128 17 13 b"],["小漁在問號旁畫上一顆星，把這些問題留給未來的自己。","stars 130 144 1 1 a|.51 lamp 132 142 a 10"]],
[["午夜過後，港邊響起溫和的鐘聲。","echo 27 45 33 a"],["小漁用提燈照亮星形石頭，玻璃般的表面透出一點點淡藍。","shaft 83 125 16 22 a 9|.28 lamp 99 149 b 14"],["阿澄拿出兩個包好的地瓜，分享給小漁和阿公。","steam 114 100 28|.37 steam 159 101 25"],["星點和媽媽在窗外靜靜待了一會兒，像兩位沒有座位的聖誕客人。","spark 118 58 b 12 85 34"]],
[["星點和媽媽準備離開。","wake 108 24 60 23 b 6"],["牠唱出一首很短的歌，長音和短音之間有足夠的停頓。","call 146 68 -108 10 b"],["小漁用手掌輕輕拍出同樣的節奏。","clap 113 121 home a 15"],["阿澄跟著拍，阿公也跟著拍。","clap 63 109 home a 13|.15 clap 27 117 home a 13"],["三個人把這段旋律記在心裡，送給即將回家的一對母子。","tune 56 92 95 6 a|.35 spark 153 56 b 13 76 53"]],
[["海平線透出淺淺粉紅色。","shaft 147 142 -151 0 p 20|water 134 163 o 51 28"],["兩頭鯨魚沿著星河的方向慢慢游遠，只留下一條細細的金色光帶。","wake 67 83 101 -58 a 10|.18 trace 29 75 132 -49 a 7"],["小漁站在燈塔安全平台內，用力揮手。","wake 87 97 12 -17 a 7"],["她想像星點有一天長得和媽媽一樣大，仍會記得這個有烤地瓜香味的港口。","spark 131 41 a 16 96 36|.45 lamp 146 139 o 18"]],
[["小漁醒來時，聖誕樹的燈已經熄了。","clear 89 34 76 27 33"],["阿公正把熱騰騰的早餐放上桌，阿澄把觀察日記攤在旁邊。","steam 94 155 35|.22 steam 127 148 23"],["小漁伸手摸摸口袋，星形石頭真的還在。","lamp 79 123 b 12"],["「原來我不是做夢。」","eye 53 72 a"]],
[["小漁把昨天的方向圖重新畫了一遍。","ink 57 132 56 -19 a 4"],["她用橘色代表岸燈，用藍色代表星點，用虛線代表曾經看錯的倒影。","0-.45 chain 70 140 4 39 -6 5 o|.3-.7 lamp 132 112 b 12|.56 course 55 164 86 -22 b 8"],["阿澄加上一條安全步道，阿公寫下小小的註記：不改動航行燈號，不擅自進入危險區域。","course 68 142 82 -15 a 13|.49 ink 115 161 45 1 a"]],
[["小漁將稜鏡與倒影的觀察分成兩頁。","arc 73 130 18 13 a|.37 rainbow 141 147 47 10 2"],["她想在學校自然課和同學分享，於是把「我看到的」和「我猜的」分開寫。","ink 34 169 53 3 b|.47 ink 118 173 59 -1 b"],["阿澄說：「我們還可以邀請同學看看不同角度時，鏡中的圖像會怎麼變化。」","sweep 64 131 68 -52 a 8 50|.3 lens 64 127 18 .7"]],
[["兩個孩子用鉛筆在桌面輕敲：兩聲、停一拍、一聲。",".32 knock 105 172 home a 14"],["另一個人閉上眼睛，也能分辨這個節奏。","echo 111 171 32 a"],["他們發現，傳遞訊息不只靠語言。","chord 55 159 97 7 a"],["只要雙方事先約好，同樣的記號就可以有共同的意思。","wake 57 136 86 -8 b 15"]],
[["小漁把星形石頭放在聖誕樹下的提燈旁，留給明年的自己。","lamp 111 158 b 15|.22 lamp 174 117 a 23"],["「明年如果星點回來，我們是不是還能認出牠？」","spark 82 58 a 7 44 25"],["小漁指著日記上的節奏：「當然。","signal 172 116 home a 15"],["但也要先確認，不能看見任何藍光就以為是牠。」","eye 111 158 b"]],
[["忽然，桌上的小石頭閃了兩下。",".21 signal 102 161 two b 22"],["小漁和阿澄一齊愣住。","water 93 183 b 42 12"],["他們等了一會兒，石頭果然又閃了一次。",".48 signal 102 160 one b 22"],["這是陽光在玻璃裡的反射，還是星點從很遠的地方送來的訊息？","shaft 104 12 0 147 a 14|.43 spark 105 157 b 10 38 23"],["小漁沒有急著決定，只在筆記上記下時間和現象。","eye 102 160 b"]],
[["阿公幫他們把筆記裝進一個小小的資料夾。","trace 45 147 112 -16 b 2"],["封面寫著：聖誕夜的港灣觀察隊。","wake 80 172 61 -23 w 7"],["小漁覺得，最好玩的冒險不是每件事都有答案，而是大家願意在下一次再找一點新線索。","arc 122 99 20 13 a|.53 spark 154 162 b 10 42 16"]],
[["那天晚上，小漁回家後把提燈照片貼在床邊。","lamp 34 43 a 13"],["睡覺前，窗戶突然響起三聲：篤、篤、篤。",".36 knock 141 48 three a"],["她走近一看，原來是風吹動了窗外的樹枝。","breeze 158 42 70|.3 wake 183 28 -47 32 a 3"],["她笑了，因為不是每個奇怪的聲音都來自神祕生物。","eye 110 76 a"]],
[["小漁在藍色筆記本的最後一頁寫下今晚最重要的結論：真正的光，不是讓黑夜完全消失，而是讓我們在看不清楚時，仍然記得有人等自己回家。","ink 95 179 54 -4 a 1|.3 spark 128 40 b 12 90 47|.66 lamp 167 73 a 12|.78 water 134 103 a 50 19"],["窗外遠處，一顆小小的藍星似乎眨了兩下。",".3 signal 148 14 two b 12"],["停一會兒，又眨了一下。",".45 signal 148 14 one b 15"],["她笑著說：「聖誕快樂，星點。」","eye 75 71 a|.55 spark 150 15 b 6 32 17"]]
];
// The drawing and the page share square coordinates (0..200). Group related
// gestures by the recorded sentence. Quizzes, openers and titles have no props.
const decode=code=>code.split('|').map(str=>{
 const parts=str.trim().split(/\s+/);
 const [wait,end=1]=/^[.0-9]/.test(parts[0])?parts.shift().split('-').map(Number):[0];
 const [name,x,y,...p]=parts;
 return {wait,end,name,x:+x,y:+y,args:p.map(v=>Object.hasOwn(tint,v)?tint[v]:isNaN(+v)?v:+v)}
});
window.cloudScore=function(canvas,n,word,lines){
 const c=canvas.getContext('2d');if(!c)return null;
 const {cue}=paint(c),anchors=storyCues[n]||[];
 const timeline=lines.map(({text,choice,question},i)=>{
   if(!n||!i||choice||question)return [];
   const pair=anchors.find(([key])=>text===key);
   return pair?decode(pair[1]).map(item=>({...item,start:item.wait})):[]
 });
 let dirty=false;
 function draw(t,i,elapsed,seconds){
   const actions=timeline[i]||[];
   if(dirty){c.clearRect(0,0,200,200);dirty=false}
   if(!actions.length||!Number.isFinite(seconds)||seconds<=0)return false;
   const u=clamp(elapsed/seconds);
   c.setTransform(canvas.width/200,0,0,canvas.height/200,0,0);
   c.lineCap='round';c.lineJoin='round';
   for(const a of actions){
     if(u<a.start||u>=a.end)continue;
     const pos=(u-a.start)/(a.end-a.start),span=seconds*(a.end-a.start);
     c.save();c.translate(a.x,a.y);
     c.globalAlpha=fade(pos,Math.min(.18,.2/span));
     cue(a.name,span*pos,pos,a.args);c.restore();dirty=true
   }
   return dirty
 }
 // The focal point comes from the illustration, not from a decorative cycle.
 draw.focus=focus[n];return draw
};
})();
