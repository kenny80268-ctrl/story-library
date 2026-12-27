// Display one cell without scaling the adjacent drawings into the frame.
// Coordinates are measured on the original WebP assets. The review sheet and
// the live reader share the same registration for static and moving layers.
window.zeroPlates=(()=>{
  const plates={"57":["A",0],"78":["A",1],"83":["A",2],"15":["A",3],"29":["B",0],"61":["B",1],"62":["B",2],"65":["B",3],"79":["C",0],"93":["C",1],"99":["C",2],"94":["C",3],"23":["D",0],"27":["D",1],"44":["D",2],"52":["D",3],"100":["E",0],"101":["E",1],"102":["E",2],"86":["E",3],"25":["F",0],"26":["F",1],"63":["F",2],"84":["F",3],"2":["G",0],"3":["G",1],"13":["G",2],"42":["G",3],"7":["H",0],"71":["H",1],"98":["H",2],"21":["I",1],"36":["I",2],"39":["I",3],"32":["J",0],"40":["J",1],"85":["J",2],"80":["J",3],"43":["K",0],"48":["K",1],"50":["K",2],"70":["K",3],"10":["L",0],"11":["L",1],"68":["L",2],"82":["L",3],"20":["M",0],"22":["M",1],"60":["M",2],"18":["M",3],"178":["N",0],"198":["N",1],"19":["N",2],"67":["N",3]}, versions={"A":"c83251d1cc59","B":"c3c1008eb291","C":"de0f0b0579b5","D":"10bb3d52b915","E":"18c270c9c211","F":"a5e38e96114e","G":"36c53d72a47d","H":"0f636a6fd501","I":"552290fcfa80","J":"09cd1cbac437","K":"c44626a472f4","L":"546c083fa6d0","M":"9bdffe3b0895","N":"65a34541c737"}, boxes={"A":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"B":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"C":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"D":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"E":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"F":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"G":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"H":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"I":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"J":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"K":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"L":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"M":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]],"N":[[0.006,0.006,0.488,0.488],[0.506,0.006,0.488,0.488],[0.006,0.506,0.488,0.488],[0.506,0.506,0.488,0.488]]};
  const leftClips=new Set([6,14,18,33,37,39,57,61,81,88,96,102]);
  const col4=[[0,317,598,880,1155,1402],[0,312,599,868,1130,1402],[0,286,599,869,1129,1402],[0,287,601,864,1130,1402]];
  const row4=[0,280,560,841,1122];
  function geometry(id,live=false,old=false){
    if(!id)return {url:'books/zero/cover.webp',ratio:'2/3',x:0,y:0,w:1,h:1};
    const n=Math.min(id,100), sheet=Math.ceil(n/20), tile=(n-1)%20, i=tile%5,j=Math.floor(tile/5);
    const key=live&&(id===78||id===98)?id+100:id;
    const revised=!old&&plates[key], mirror=!old&&leftClips.has(id);
    if(revised){
      const [name,k]=revised;
      const [x,y,w,h]=boxes[name][k];
      return {url:'books/zero/plates/'+name+'.webp?v='+versions[name],ratio:'1',x,y,w,h,mirror};
    }
    const url='books/zero/a'+sheet+'.webp';
    if(!old&&sheet===4){
      const X=col4[j],Y=row4,s=Math.min(X[i+1]-X[i],Y[j+1]-Y[j])-14;
      return {url,ratio:'1',x:(X[i]+X[i+1]-s)/2804,y:(Y[j]+Y[j+1]-s)/2244,w:s/1402,h:s/1122};
    }
    return {url,ratio:sheet===1||sheet===5?'6 / 5':'1',x:(.03+i*1.06)/5.3,y:(.03+j*1.06)/4.24,w:1/5.3,h:1/4.24,mirror};
  }
  function mount(img,frame,canvas,id,live){
    const {x,y,w,h,mirror,ratio,url}=geometry(id,live);
    frame.style.aspectRatio=ratio;
    img.dataset.plateId=String(id);
    Object.assign(img.style,{width:100/w+'%',height:100/h+'%',left:-x*100/w+'%',top:-y*100/h+'%',
       transformOrigin:(x+w/2)*100+'% 50%',transform:mirror?'scaleX(-1)':'none'});
    if(img.getAttribute('src')!==url)img.src=url;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
      annotate(ctx,id,live)
    }
  }
  function annotate(c,id,live=false){
    c.save();
    c.scale(c.canvas.width/600,c.canvas.height/600);
    function type(txt,x,y,size,color,angle=0,weight=700){
      c.save();c.translate(x,y);c.rotate(angle);
      c.font=weight+' '+size+'px "Songti TC","Noto Serif CJK TC","PingFang TC","Microsoft JhengHei",serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(txt,0,0);c.restore()
    }
    function stamp(txt,x,y,deg,size){
      c.save();c.translate(x,y);c.rotate(deg);
      const w=(txt.length+.9)*size;
      c.fillStyle='#f8e4baed';c.fillRect(-w/2,-size*.83,w,size*1.66);
      c.strokeStyle='#952f21';c.lineWidth=2.4;c.strokeRect(-w/2+2,2-size*.83,w-4,size*1.66-4);
      type(txt,0,1,size,'#952f21');c.restore()
    }
    // Typeset dials and clue text, so that strokes and times stay legible on iPad.
    function clock(x,y,rx,ry,minute,tilt=0){
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(rx/100,ry/100);
      function disk(r,fill){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
      function hand(a,r,w,col,tail=0){
        c.save();c.rotate(a*Math.PI/30);c.beginPath();c.moveTo(0,tail);c.lineTo(0,-r);
        c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke();c.restore()
      }
      let g=c.createRadialGradient(-13,-8,7,0,0,102);
      g.addColorStop(0,'#fff2c9');g.addColorStop(.78,'#eed2a0');g.addColorStop(1,'#997449');
      disk(102,'#654421');disk(98,g);
      for(let j=0;j<60;j++)hand(j,94,j%5?1.2:2.7,'#4c3525',j%5?-90:-84);
      for(let j=1;j<=12;j++)type(String(j),69*Math.sin(j*Math.PI/6),1-69*Math.cos(j*Math.PI/6),19,'#483126');
      hand(35+minute/12,46,8,'#282524',8);hand(minute,78,5,'#282524',11);
      disk(8,'#4b3422');disk(4,'#dea951');c.restore()
    }
    function words(lines,x,y,size,color,angle=0,lineHeight=1.4){
      c.save();c.translate(x,y);c.rotate(angle);
      for(let i=0;i<lines.length;i++)type(lines[i],0,i*size*lineHeight,size,color);
      c.restore()
    }
    function notch(x,y,scale,angle){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
      c.beginPath();c.moveTo(0,-16);c.bezierCurveTo(-29,-21,-29,21,0,16);
      c.closePath();c.fillStyle='#203143';c.fill();
      c.beginPath();c.moveTo(0,-16);c.bezierCurveTo(-29,-21,-29,21,0,16);
      c.strokeStyle='#fff0c4';c.lineWidth=2;c.stroke();c.restore()
    }
    function bird(){
      c.save();c.translate(444,151);c.rotate(-.2);
      c.fillStyle='#24527c';c.fillRect(-35,-32,70,64);
      c.beginPath();c.moveTo(-27,4);c.bezierCurveTo(-6,3,-13,-12,-28,-22);
      c.quadraticCurveTo(-10,-24,0,-8);c.quadraticCurveTo(14,-20,24,-5);
      c.lineTo(32,-2);c.lineTo(20,0);c.quadraticCurveTo(8,19,-19,10);c.lineTo(-30,14);c.closePath();
      c.fillStyle='#fff2be';c.fill();c.fillStyle='#463122';c.beginPath();c.arc(15,-6,2,0,2*Math.PI);c.fill();
      c.restore()
    }

    switch(id){
      case 2:
        clock(506,112,57,58,17);
        c.fillStyle='#17416b';c.fillRect(214,53,85,37);type('第一月台',255,75,17,'#fff3ce',-.01);break;
      case 10:
        type('別再盯著鐘。',300,334,15,'#fffde8',.04);break;
      case 11:
        if(!live)scratches(c,6);break;
      case 13:
        clock(473,145,94,103,20);
        clock(224,360,16,12,18,.11);break;
      case 19:
        c.save();c.translate(125,536);c.rotate(-.128);
        c.beginPath();c.moveTo(-79,-24);c.lineTo(85,-24);c.lineTo(85,-18);
        c.bezierCurveTo(57,-23,57,9,85,6);c.lineTo(85,25);c.lineTo(-79,25);c.closePath();
        c.fillStyle='#3377a2';c.fill();c.lineWidth=3;c.strokeStyle='#f9edcc';c.stroke();
        c.beginPath();c.moveTo(-65,7);c.bezierCurveTo(-48,3,-32,-29,-15,2);c.quadraticCurveTo(-5,12,4,3);
        c.quadraticCurveTo(13,-5,18,3);c.quadraticCurveTo(22,11,30,3);c.quadraticCurveTo(37,-5,48,5);c.stroke();c.restore();
        notch(211,519,.68,-.128);break;
      case 20:
        c.save();c.translate(137,337);c.rotate(-.222);c.fillStyle='#f8eedb';c.fillRect(-105,-12,210,24);
        if(!live)type('買 粽 子',0,1,16,'#4b5061');c.restore();break;
      case 32:
        bird();stamp('查無此站',242,257,-.175,40);
        stamp('退回',408,316,.09,36);stamp('退回',156,382,-.28,32);break;
      case 36:
        type('爺爺，這回換我……',302,339,20,'#ffe3bf',-.02);break;
      case 39:clock(474,451,18,18,29,.15);break;
      case 40:
        c.save();c.translate(276,493);c.rotate(-.08);c.fillStyle='#26548be6';c.fillRect(-101,-32,202,62);c.restore();
        words(['二十四分找鈴','二十六分看島','別等到二十九分才回答'],276,474,16,'#fff8de',-.08,1.14);break;
      case 42:
        clock(400,171,137,138,19);
        clock(156,430,62,60,19);break;
      case 60:
        words(['乘客的心願和車上的回答不同，','列車就會折返。直到聽見真正的回答。'],310,273,12,'#f5fffe',-.142,1.3);break;
      case 65:
        if(!live)letter(c,1);break;
      case 68:
        type('小耳到學園前',442,225,31,'#503320',-.046);break;
      case 82:
        words(['寫完這一行，我就要去碰水花了。','希望下個我記得摸車票。'],303,239,17,'#f5ffff',-.137);break;
      case 85:
        words(['第十二趟的','林澈'],445,420,22,'#45301f',-.332,1.12);break;
      case 86:
        words(['小滿，妳為什麼要帶一枚硬幣？','＿＿＿＿＿＿＿＿＿＿＿＿＿'],312,491,15,'#293e68',-.22);break;

      case 93:
        if(live){
          c.beginPath();c.arc(424,391,26,0,Math.PI*2);
          const bulb=c.createRadialGradient(414,380,2,424,391,26);
          bulb.addColorStop(0,'#b9664c');bulb.addColorStop(.32,'#78251d');bulb.addColorStop(1,'#380f14');
          c.fillStyle=bulb;c.fill()
        }break;

    }
    c.restore()
  }
  // Coordinates on both the stationary and moving layers use a 600-unit square.
  function scratches(c,count){
    c.save();c.translate(145,239);c.rotate(-.241);
    for(let j=0;j<6;j++){
      const p=Math.min(1,Math.max(0,count-j));
      if(!p)continue;
      c.beginPath();c.moveTo(28*j,0);c.lineTo(28*j-9*p,37*p);
      c.lineWidth=6;c.strokeStyle='#23476eac';c.lineCap='round';c.stroke();
      c.lineWidth=3;c.strokeStyle=p<1?'#fffbd2':'#def8ff';c.stroke()
    }
    c.restore()
  }
  function letter(c,reveal){
    const lines=['小滿，','我把小站最後一天的','工作做完了。','我把行李也收好了。','可是……'];
    c.save();c.translate(57,211);c.rotate(-.216);
    c.font='700 22px "Songti TC","Noto Serif CJK TC","PingFang TC",serif';
    c.textBaseline='top';c.textAlign='left';c.fillStyle='#245589';
    lines.forEach((line,i)=>{
      c.save();c.globalAlpha*=Math.max(0,Math.min(1,reveal*5-i));
      c.fillText(line,i>2?38:0,i*35);c.restore()
    });
    c.restore()
  }
  return {geometry,mount,annotate,letter,scratches}
})();
