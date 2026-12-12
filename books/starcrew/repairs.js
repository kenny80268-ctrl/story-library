'use strict';
// Chapter 2–8. All changes stay inside the current workbench. The reader owns badges.
window.StarRepairs = function(id, {draw, key, feedback, tools, label, icon}) {
  const gold='#ffcf73', ice='#98e6ff', mint='#76f4c6', dim='#365573', red='#ff9189';
  const line=(d,c=ice,w=4,flow=false)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" fill="none" stroke-linecap="round" '+(flow?'class="moving-belt" stroke-dasharray="8 6"':'')+'/>';
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const rect=(x,y,w,h,c,r=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>';
  const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const retry=f=>key('retry','重來一次',f,tools);
  const panel=(svg,text,ok=false)=>{draw(svg,text);feedback(text,ok);};
  // A programmable signal, a pair of stamps and a two-stage mail sorter.
  function sequence() {
    const [goal,choices,start,win]={
      pulse:['短短長',['短','長'],'小圓孔是短光，長孔是長光。由左往右送出訊號。','兩短一長，塔底的引導燈亮了！'],
      song:['長短短長',['短','長'],'從最後一個音往回念，再添上一盞長燈。','長、短、短、長。四盞燈一起替向日葵唱生日歌！'],
      stamp:['葉星',['葉','星'],'左邊是訂單，右邊是收到訂單後的答覆。','葉子訂貨，星星回覆。只有一張訂單，沒有多訂一包！'],
      sort:['上下',['上','下'],'先試第一個岔口。走錯可以退一步。','上路先到分信檯，再往下進取信盒。信封安全了！']
    }[id];
    let seq='';
    function show() {
      const ok=seq===goal;
      const wrong=!goal.startsWith(seq);
      let svg='';
      if (id==='sort') {
        const x=seq.length===0?45:seq.length===1?170:302;
        const y=!seq?76:seq==='下'?123:seq==='上下'?73:27;
        svg=line('M45 76L170 27H302M45 76L170 123M170 27L302 73',dim,7)+
          label(45,108,'入口')+label(170,58,'分信檯')+label(166,99,'壓平區',red)+
          label(302,50,'倉庫')+label(302,108,'取信盒',mint)+
          line('M45 76'+(seq.startsWith('上')?'L170 27':seq?'L170 123':'')+(seq.length===2?'L302 '+y:''),ok?mint:gold,4,true)+icon(x,y);
      } else {
        svg=label(180,26,id==='pulse'?'紙條　●　●　━━':id==='song'?'短　短　長　↶　再加一個長音':'寄出訂單　　　收到回條',gold);
        svg+=times(goal.length,i=>{
          const x=180+(i-(goal.length-1)/2)*(id==='stamp'?121:82);
          const c=!seq[i]?dim:seq[i]===goal[i]?mint:red;
          return rect(x-34,46,68,55,'#1b385a')+
            (id==='stamp'?label(x,80,seq[i]==='葉'?'葉子':seq[i]==='星'?'★':'？',c):
            seq[i]==='長'?rect(x-25,68,50,10,c):dot(x,73,seq[i]?11:5,c))+
            label(x,127,seq[i]||'・',c);
        });
      }
      const error=id==='sort'?(seq==='下'?'這條路會壓平信封。退回入口改走另一條吧！':'跑進倉庫了，退一步換個方向。'):
        '第 '+seq.length+' 步不同，退一步換一個試試。';
      panel(svg,ok?win:wrong?error:!seq?start:id==='sort'?'抵達分信檯，再選一次方向。':'已完成 '+seq.length+' 步，再接下一個。',ok);
      buttons.forEach(b=>{b.disabled=ok||wrong;});
      undo.disabled=!seq;
    }
    const labels={短:'● 短光',長:'━ 長光',葉:'葉子章',星:'★ 星星章',上:'↗ 走上路',下:'↘ 走下路'};
    const buttons=choices.map(c=>key(c,labels[c],()=>{seq+=c;show();}));
    const undo=key('undo','退一步',()=>{seq=seq.slice(0,-1);show();});
    retry(()=>{seq='';show();});show();
  }
  function switches() {
    const [names,initial,goal,win]={
      power:[['保溫櫃','求救電臺','舞會燈'],[0,0,1],'110','三格加兩格，剛好五格！保溫櫃和電臺都恢復了。'],
      pipe:[['總閥','瓜田','回水'],[0,0,1],'110','水穿過兩道閥門，沿著藍色的管線流到瓜田。'],
      loop:[['入口','回送口','出口'],[1,1,0],'101','回送口關上了。新信可以進站，回條也可以離開。']
    }[id];
    let on=initial.slice();
    function paint() {
      const ok=on.join('')===goal;
      const colors=on.map(f=>f?mint:dim);
      let svg='',msg='';
      if (id==='power') {
        const load=3*on[0]+2*on[1]+4*on[2];
        svg=times(9,i=>rect(30+i*34,15,27,21,i<load?(i>=5?red:gold):dim))+
          line('M197 9V43','#fff',2)+label(180,61,'已用 '+load+' 格  /  上限 5 格',load>5?red:ice);
        msg=load>5?'超出 '+(load-5)+' 格了。先把暫時用不到的關掉。':'還有 '+(5-load)+' 格可用。讓櫃子保暖，電臺也能發出訊號。';
      } else if(id==='pipe') {
        svg=rect(15,13,67,50,'#155e95')+label(48,42,'水箱')+
          line('M82 40H288M173 40V12H48',dim,9)+
          line('M82 40H'+(on[0]?173:104),ice,5,true)+
          (on[0]&&on[1]?line('M173 40H288',ice,5,true):'')+
          (on[0]&&on[2]?line('M173 40V12H48',gold,4,true):'')+
          dot(105,40,9,colors[0])+dot(241,40,9,colors[1])+dot(144,12,9,colors[2])+
          label(322,45,'瓜田',mint)+label(108,67,'總閥')+label(222,17,'回水');
        msg=!on[0]?'水箱有水，總閥還關著。':on[2]?'還有水繞回水箱，找找金色的回水管。':'水在岔口停住了，通往瓜田的閥門還沒打開。';
      } else {
        svg=label(32,53,'新信')+label(328,53,'回條')+rect(143,31,74,32,dim)+label(180,53,'圓環')+
          line('M56 47H142',colors[0],5,on[0])+line('M218 47H302',colors[2],5,on[2])+
          line('M194 31V11H95V40',on[1]?red:dim,5,on[1])+label(245,19,'↶ 回送',on[1]?red:ice);
        msg=on[1]?'粉紅線把原件又送回了入口。':!on[0]?'舊信不繞了，可是新信進不來。':'回條還出不去。';
      }
      buttons.forEach((b,i)=>{
        const name=names[i]+(id==='power'?' '+[3,2,4][i]+' 格':'');
        b.textContent=name+' · '+(on[i]?'開':'關');
        b.setAttribute('aria-pressed',String(!!on[i]));
        svg+=rect(17+114*i,80,98,38,colors[i])+label(66+114*i,105,name,on[i]?'#0a273b':'#fff')+
          label(66+114*i,138,on[i]?'開':'關',on[i]?mint:ice);
      });
      panel(svg,ok?win:msg,ok);
    }
    const buttons=names.map((name,i)=>key('sw'+i,name,()=>{on[i]^=1;paint();}));
    retry(()=>{on=initial.slice();paint();});paint();
  }
  function water() {
    const base=[2,1,0];
    let added=[0,0,0], history=[];
    const buttons=['左盆','中盆','右盆'].map((name,i)=>key('cup'+i,name+' ＋1',()=>{
      added[i]++;history.push(i);paint();
    }));
    const undo=key('undo','倒回一杯',()=>{if(history.length)added[history.pop()]--;paint();});
    function paint(){
      const left=6-history.length;
      undo.disabled=!history.length;
      const svg=label(180,21,'小車還有 '+left+' 杯',gold)+times(3,i=>{
        const x=66+114*i,n=base[i]+added[i];
        buttons[i].disabled=!left||n===3;
        return rect(x-41,32,82,80,dim)+times(3,j=>rect(x-36,85-j*24,72,21,j>=n?'#183251':j<base[i]?ice:mint,2))+
          label(x,134,'左中右'[i]+'　'+n+' / 3 杯',n===3?mint:ice);
      });
      panel(svg,left?'淺藍是原有的水，綠色是剛加的水。每格一杯。':'一、二、三杯，剛好用完！三盆最後都有三杯。',!left);
    }
    retry(()=>{added=[0,0,0];history=[];paint();});paint();
  }
  // Every dial has hard stops and a visible measurement.
  function dial() {
    const [initial,min,max,step,less,more]={
      mirror:[0,0,2,1,'↶ 轉回','↷ 轉動'],
      solar:[0,0,3,1,'↶ 轉回','↷ 轉動'],
      heat:[-4,-6,6,2,'− 2 °C','＋ 2 °C'],
      clock:[24,24,36,1,'− 1 分','＋ 1 分'],
      balance:[1,1,5,1,'← 靠近支點','遠離支點 →']
    }[id];
    let v=initial;
    const down=key('minus',less,()=>{v-=step;paint();});
    const up=key('plus',more,()=>{v+=step;paint();});
    retry(()=>{v=initial;paint();});
    function paint() {
      down.disabled=v===min;
      up.disabled=v===max;
      if (id==='mirror') {
        // Incoming light travels right. Turning the mirror 45 degrees turns the beam 90.
        const end=['180 135','68 77','180 27'][v];
        const svg=rect(22,62,45,30,dim)+label(44,82,'光源')+
          rect(155,6,50,21,v===2?mint:dim)+label(243,21,'接收器')+
          line('M68 77H180L'+end,gold,5,true)+dot(180,77,10,'#e4a653')+
          '<g transform="translate(180 77) rotate('+[45,90,135][v]+')">'+rect(-50,-4,100,8,ice)+'</g>'+
          label(292,128,['向下 ↓','向左 ←','向上 ↑'][v],gold);
        // A vertical mirror sends the light back toward the lamp.
        panel(svg,['光照到地板了，換一個角度看看。','鏡面直立，光又回到了燈旁。','鏡面斜了四十五度，光拐了個直角，正好照向塔頂！'][v],v===2);
      } else if(id==='solar') {
        const power=[0,3,4,3][v];
        const panelAngle=-45+v*45;
        const sun=dot(233,20,14,gold)+line('M218 35L165 88M204 27L149 82M226 50L179 97',gold,3,true);
        const wing='<g transform="translate(165 88) rotate('+panelAngle+')">'+
          rect(-65,-5,130,10,'#5a9afa')+times(6,i=>line('M'+(-55+i*22)+' -4v8',ice,1))+
          line('M0 0V-36M-6 -29L0 -36L6 -29',mint,3)+'</g>';
        const svg=sun+wing+label(48,31,'板面朝向')+label(48,55,['左上','正上','右上','正右'][v],mint)+
          times(4,i=>rect(276+i*16,64,12,46,i<power?gold:dim,2))+label(306,133,'發電 '+power+' 格',gold);
        panel(svg,power===4?'正對太陽！四格全亮，能把多出的電存起來。':'發電 '+power+' 格。看綠色箭頭，讓板面朝向右上方的太陽。',power===4);
      } else if(id==='heat'){
        const x=n=>180+n*22;
        const svg=label(180,26,'窗面溫度　'+v+' °C',v===2?mint:gold)+
          rect(37,52,286,17,dim)+rect(37,52,x(v)-37,17,v>2?red:ice)+
          times(7,i=>{const n=2*i-6;return line('M'+x(n)+' 73v9',n===2?mint:ice,2)+
          label(x(n),101,n,n===2?mint:ice);})+dot(x(v),60,10,gold)+label(x(2),130,'目標 2 °C',mint);
        panel(svg,v===2?'越過零度，又升了兩度。窗上的霜開始融化了！':v>2?'溫度太高，往回調一格看看。':'現在是 '+v+' 度，離目標還差 '+(2-v)+' 度。',v===2);
      } else if(id==='clock'){
        const theta=v*Math.PI/30;
        const svg=dot(77,73,61,dim)+dot(77,73,57,'#152c48')+
          times(12,i=>dot(77+50*Math.sin(i*Math.PI/6),73-50*Math.cos(i*Math.PI/6),2,ice))+
          line('M77 73L'+(77+43*Math.sin(theta))+' '+(73-43*Math.cos(theta)),gold,3)+
          line('M77 73L'+(77+28*Math.sin(Math.PI*(8+v/60)/6))+' '+(73-28*Math.cos(Math.PI*(8+v/60)/6)),ice,5)+
          dot(77,73,5,mint)+label(240,34,'08:12 → 08:18 → 08:24')+label(240,68,'快門　08:'+v,gold)+
          label(240,103,'比上次晚 '+(v-24)+' 分鐘',mint);
        panel(svg,v===30?'八點三十分！十二、十八、二十四、三十，每次都相隔六分鐘。':v>30?'間隔超過六分鐘，快門按晚了。':'再看看前兩次中間相隔幾分鐘。',v===30);
      } else {
        const tilt=(2*v-8)*1.6;
        const svg=label(82,22,'左　4 × 2 = 8',ice)+label(275,22,'右　2 × '+v+' = '+(2*v),gold)+
          line('M160 118L180 78L200 118H160',dim,8)+
          '<g transform="translate(180 78) rotate('+tilt+')">'+rect(-161,-3,322,6,v===4?mint:'#a2bada')+
          times(11,i=>dot((i-5)*29,0,2,'#173453'))+rect(-83,-34,50,30,ice)+label(-58,-14,'4 kg','#112b44')+
          rect(v*29-23,-26,46,22,gold)+label(v*29,-10,'2 kg','#112b44')+'</g>'+
          dot(180,78,6,'white')+label(180,140,'支點',ice);
        panel(svg,v===4?'兩邊都是八，較輕的黃車離支點較遠。吊桿平衡了！':v>4?'黃車移太遠，右邊沉下去了。':'藍車這邊比較低。把黃車往外移，觀察兩邊的數字。',v===4);
      }
    }
    paint();
  }
  function route(){
    let x=0,y=2,path=[[0,2]];
    const cell=(x,y)=>(78+68*x)+' '+(27+46*y);
    const blocked=(x,y)=>x<0||x>3||y<0||y>2||(y===1 && x<3);
    function paint(msg){
      const ok=x===3 && y===0;
      const svg=times(12,i=>{
        const u=i%4,v=Math.floor(i/4),cx=78+68*u,cy=27+46*v;
        return rect(cx-31,cy-20,62,40,'#203f60')+(blocked(u,v)?
          dot(cx,cy,16,'#8387a3')+dot(cx-4,cy-5,5,'#4b5771')+dot(cx+6,cy+3,3,'#525e80'):'');
      })+line('M'+path.map(pt=>cell(...pt)).join('L'),mint,3,true)+
        label(282,33,'★',gold)+label(26,123,'起點')+label(332,32,'碼頭')+
        '<g transform="translate('+cell(x,y)+')"><path d="M-12 0L-26-9L-24 8Z" fill="#60c4fb"/>'+
        '<ellipse rx="19" ry="13" fill="#69c8ff"/>'+dot(8,-3,3,'#0c2138')+line('M3 4Q8 9 14 3','#103152',2)+'</g>';
      panel(svg,ok?'順利繞過三塊碎石，花盆連一滴水也沒灑出來！':msg||'左下角出發，右上角靠岸。每次前進一格。',ok);
    }
    for(const [s,dx,dy] of [['左',-1,0],['上',0,-1],['下',0,1],['右',1,0]]) {
      key(s,({左:'←',上:'↑',下:'↓',右:'→'})[s]+' '+s,()=>{
        if(blocked(x+dx,y+dy))return paint(y+dy===1&&x+dx>=0&&x+dx<3?'前面有碎石，換條路走。':'到航道邊緣了，換個方向吧。');
        x+=dx;y+=dy;path.push([x,y]);paint('向'+s+'一格。注意碎石缺口和碼頭的位置。');
      });
    }
    retry(()=>{x=0;y=2;path=[[x,y]];paint();});paint();
  }
  if(['pulse','song','stamp','sort'].includes(id))sequence();
  else if(['power','pipe','loop'].includes(id))switches();
  else if(id==='water')water();
  else if(id==='route')route();
  else dial();
};
