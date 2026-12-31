// 画里的去处也可以出现在另一幅构图里。小图案与大景共用目的地。
window.Cycles = (() => {
  const plan = ProfileWorld.geometry.compositions;
  const {clamp} = ProfileWorld;
  const art = EyePlates;
  const many = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const rand = i => (Math.sin(i*43.547 + 7.6)*691.349%1+1)%1;
  const svg = (box, body, fit='xMidYMid meet') =>
    `<svg aria-hidden="true" viewBox="${box}" preserveAspectRatio="${fit}">${body}</svg>`;
  const path = (d,fill='none',stroke='currentColor',width=1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x,y,r,fill='currentColor',stroke='none',width=1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const ring = (r,c,w=1)=>dot(0,0,r,'none',c,w);
  const radial = (n,f)=>many(n,i=>`<g transform="rotate(${i*360/n})">${f(i)}</g>`);
  const star = (x,y,r,c='#ffdf96') => `<g transform="translate(${x} ${y}) scale(${r})">`+
    path('M0 -1 Q.06 -.07 .76 0 Q.06 .07 0 1 Q-.06 .07 -.76 0 Q-.06 -.07 0 -1',c,'none')+'</g>';
  const gold='#eac17e', ink='#163044';
  const names = Object.fromEntries(plan.stars.map(([id,label])=>[id,label]));
  names.ark='鲸背上的世界';
  const door = (id,cls,inside,style='',label=names[id]) =>
    `<button class="${cls}" data-go="${id}" aria-label="${label}" style="${style}">${inside}</button>`;
  // 星仪和藤蔓的挂坠里，镶入目的地本身的缩印。
  let inset=0;
  function miniature(id){
    const mask='inset-'+inset++;
    const detail=['vines','house','land','whale'].includes(id);
    const image=detail?art.portrait(id):id==='ride'?EyeRider.drawing():id==='clock'?art.gear():art.sky(id==='moon');
    const size=detail?43:35;
    return dot(0,0,22,id==='whale'?'#003b63':'#fff5de','#7d4520')+
      `<defs><clipPath id="${mask}"><circle r="21.5"/></clipPath></defs>
       <g clip-path="url(#${mask})"><svg x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" overflow="hidden">${image}</svg></g>`;
  }
  const seal = id => svg('-27 -27 54 54',dot(0,0,26,ink,gold,1.2)+ring(24,'#a77b48')+miniature(id));
  function stars(count=135) {
    return '<div class="stardust">'+svg('0 0 1200 800',many(count,i=>{
      const x=1200*rand(i),y=800*rand(i+100);
      return i%9 ? dot(x,y,.4+rand(i+90)*1.6,'#ffebc2ac') : star(x,y,3+rand(i)*7);
    }),'xMidYMid slice')+'</div>';
  }
  function ripples(){
    // 把月光分成许多断续的波峰，越近越稀。
    return svg('0 0 260 400',many(122,i=>{
      const t=i/122;
      const span=80*(1-t*.8);
      const x=130+span*(rand(i)*2-1)+Math.sin(42*t)*9;
      const y=400*t*t;
      const w=(9+rand(i+7)*36)*(1-t*.6);
      return path(`M${x-w} ${y}q${w*.52} -2.2 ${w} 0t${w} -1q${-w*.6} 5 ${-w} 3Z`,
        i%4?'#fff0bbad':'#f5fbff','none');
    }),'none');
  }
  const sail=()=>svg('0 0 200 160',
    path('M14 130 Q110 141 190 125 L170 145 Q106 156 47 148Z','#592e21','#ffdda3',2)+
    path('M100 138 V10 M11 129 L100 18 181 129','none','#482f21',2)+
    path('M94 23 Q63 84 19 121 L94 126Z','#fc8241','#6a351f',2)+
    path('M107 43 Q147 89 169 116 L107 123Z','#fff5db','#824626',2)+
    path('M98 11 L62 14 98 22Z','#ca5336','none')+
    many(13,i=>path(`M94 ${30+i*7} Q${66+i*2} 95 ${27+5*i} 122`,'none','#6c321c99'))+
    many(9,i=>path(`M107 ${47+i*7} Q${132+i} 94 ${165-i*6} 117`,'none','#b67944'))+
    path('M28 135 Q93 145 180 132 M43 143 Q93 149 171 139','none','#f6b96f',1.5));
  function tide(){
    return art.orbits()+`<div class="moon-halo"></div>
      <button class="moon" aria-label="上下牵引月亮，轻触改变月相">${art.sky(true)}</button>
      <div class="sea">
        <div class="shore">${art.hills()}</div>
        <div class="water"></div>
        ${door('sun','shine',ripples())}
        ${door('ride','skiff',sail(),'','乘船去长桥')}
        ${door('whale','submerged',art.whale(true))}
      </div>`;
  }
  function sea(){
    return `<div class="surface"></div>
      <div class="rays"></div>
      <div class="shoal">${svg('0 0 920 246',many(32,i=>{
        const x=rand(i)*890,y=42+Math.sin(x/134)*25+rand(i+1)*143;
        return `<g transform="translate(${x} ${y}) rotate(${10*Math.sin(x/100)}) scale(${.22+rand(i+7)*.42})">`+
          path('M25 0Q13 -7 6 -7L-6 -12 -3 -6Q-16 -3 -20 -2L-32 -9 -28 -1 -33 8 -20 2Q-11 3 -6 6L-1 10 2 6Q17 7 25 0Z','#79bcd2aa','#8fc5d7',.65)+
          path('M-19 0Q4 1 23 0M9 -6Q6 -2 9 4','none','#113e5e',1.3)+dot(17,-2,1.35,ink)+'</g>';
      }))}</div>
      <button class="whale" data-go="eye" aria-label="望进鲸的眼睛"><span class="swimmer">${art.whale(true)}
        <span class="iris"><img alt="" draggable="false" src="assets/atlas/eye.png"></span></span></button>
      <div class="bubbles">${many(10,i=>`<i style="left:${rand(i)*65}%;top:${i*9}%;width:${rand(i+20)*11+4}%;animation-delay:-${i*.7}s"></i>`)}</div>
      ${door('moon','pearl',art.sky(true))}
      ${door('clock','wreck',art.gear())}`;
  }
  function day(){
    return `<div class="afterglow">${stars(85)}</div>
      <button class="sun" aria-label="转动太阳">${art.sky(false,true)}</button>
      ${door('moon','satellite',art.sky(true))}
      <div class="far">${art.hills()}</div>
      ${door('vines','orchard',art.woods())}
      <div class="inlet"></div>
      ${door('ride','sunship',sail(),'','驶向长桥')}`;
  }
  function grove(){
    const swarm=many(44,i=>`<i style="left:${rand(i)*100}%;top:${rand(i+90)*95}%;animation-delay:-${rand(i)*8}s"></i>`);
    return `<div class="mist">${art.hills()}</div>
      <div class="vines"></div><div class="fireflies">${swarm}</div>`+
      plan.pendants.map(([id,x,y],i)=>`<div class="tendril" style="--drop:${y*100}%;left:${x*100}%;--delay:-${i*2}s">
      <button aria-label="拉下${names[id]}" data-pull="${id}">${svg('-52 -70 104 140',
        path('M0 -67 Q-6 -48 -28 -40 C-57 -12 -29 28 0 58 C29 28 57 -12 28 -40 Q6 -48 0 -67','#e8a44d','#552e19',1.5)+
        many(15,i=>path(`M0 -59 Q${(i-7)*10} -8 0 57`,'none',i%2?'#ffe7a2':'#70421f',1.4))+
        path('M-12 -50H12 M-8 -54H8 M-8 49H8','none','#67422e',3)+
        dot(0,0,29,ink,gold)+ring(26,gold)+miniature(id)+dot(0,61,5,'#af3f1f','#58311b'))}
      </button></div>`).join('');
  }

  // 三个同轴的刻度盘。内圈的每枚星章都直立，随公转改变位置。
  function dial(){
    const brass='#d8a76a';
    const plate=svg('-500 -500 1000 1000',
      dot(0,0,497,'#071f31','#aa7648',5)+ring(488,gold,2)+ring(452,brass,1)+
      radial(120,i=>path('M0 -486 V'+(i%5?-473:-456),'none',gold,i%5?1:3))+
      radial(24,i=>dot(0,-440,i%3?2:5,gold))+
      ring(420,brass)+ring(354,'#a27441')+ring(289,brass,2)+ring(279,'#dbb977')+
      many(78,i=>star(370*Math.sin(i*5),360*Math.cos(i*9),rand(i)*5))+
      radial(8,()=>path('M0 -277 L9 -240 0 -215 -9 -240Z',gold,brass))+
      radial(24,()=>path('M0 -283 Q-226 -204 0 -105 Q226 -204 0 -283','none','#cca36a88',1.2))+
      ring(205,brass)+ring(197,brass,5)+ring(181,'#fcdd93',2));
    const wheel=svg('-500 -500 1000 1000',
      radial(72,i=>path('M-6 -337 H6 L9 -313 H-9Z',i%2?'#cd8946':'#eac484','#724521'))+
      ring(310,'#885631',14)+ring(315,gold,3)+ring(303,'#ffd07c',3)+
      radial(12,()=>path('M0 -302 L14 -274 0 -261 -14 -274Z','#dc924f',gold)));
    const stops=plan.stars.filter(([id])=>id!=='clock').map(([id,label],i,all)=>{
      const a=i*Math.PI*2/all.length;
      return door(id,'planet',seal(id),`left:${50+39*Math.sin(a)}%;top:${50-39*Math.cos(a)}%`,label);
    }).join('');
    return stars()+`<div class="dial" role="group" aria-label="转动星仪">
      <div class="engraving">${plate}</div><div class="pinion">${wheel}</div>
      <div class="orbit">${stops}</div>
      ${door('eye','hub','<img src="assets/atlas/eye.png" alt="" draggable="false">','','回到最初的圆')}
    </div>`;
  }
  function viaduct(){
    // 两侧各留半根桥墩，重复铺设后仍是一整排连续的券拱。
    const arch=`<path fill="#fff0d5" stroke="#302820" stroke-width="2" d="M-1 0H201V230H186V119a86 86 0 0 0 -172 0V230H-1Z"/>
      <path fill="#393333" d="M14 230V119a86 86 0 0 1 172 0a80 83 0 0 0 -160 0V230Z"/>
      <path fill="none" stroke="#a68154" stroke-width="3" d="M10 230V119a90 90 0 0 1 180 0V230"/>
      <path d="M5 230V119a95 95 0 0 1 190 0V230 M1 230V119a99 99 0 0 1 198 0V230 M0 7H200M0 14H200" fill="none" stroke="#352b25" stroke-width="1.7"/>
      <path d="M0 17H200" stroke="#be9263" stroke-dasharray="17 2" stroke-width="3"/>
      <path stroke="#614e3f" stroke-width="5" stroke-dasharray="1 2" d="M0 10H200"/>
      <path fill="none" stroke="#463831" stroke-width="1.4" d="${many(9,j=>`M0 ${121+j*13}H14 M186 ${121+j*13}H200`)}"/>
      <path stroke="#38332d" stroke-width="12" stroke-dasharray="1 3" d="M9 122v110 M192 122v110"/>
      <path fill="#ffefda" stroke="#2e251d" d="M0 113h17v9H0 M200 113h-17v9h17"/>
      <g transform="translate(100 119)" stroke="#362c22" stroke-width="1.2">
        ${many(32,j=>`<path transform="rotate(${j*5.625-90})" d="M0 -86v-10m-2 2v6"/>`)}
        <path d="M-8 -102H8L5 -84H-5Z" fill="#f6d4a0"/>
      </g>`;
    return svg('0 0 800 230',many(4,i=>`<g transform="translate(${i*200} 0)">${arch}</g>`),'none');
  }
  function ride(){
    const length=plan.terrain.length;
    const panorama=[art.volcano(),art.woods(),art.dunes(false),art.skyline()];
    return `<div class="dusk"></div>${art.orbits()}${stars(150)}
      <div class="heavens">${door('sun','east',art.sky(false))}${door('moon','west',art.sky(true))}</div>
      <div class="ranges">${art.hills().repeat(3)}</div>
      <div class="views">${many(length,i=>`<div class="coast">
        <button class="ridge" data-view="${i}" aria-label="停在${plan.terrain[i]}">${panorama[i]}${i===3?`<span class="footslope">${art.rocks(false)}</span><span class="footslope">${art.rocks(false)}</span>`:''}</button>
      </div>`)}</div>
      <div class="viaduct">${viaduct().repeat(4)}</div>
      <div class="river" aria-hidden="true"></div>
      <button class="cyclist" aria-label="骑回圆中" data-go="eye">${EyeRider.drawing(false)}</button>
      ${door('whale','diver',art.whale(true))}`;
  }
  // Pointer capture starts only after a drag so every stop can be tapped as well.
  function track(node, begin, update, end){
    let pointer;
    node.addEventListener('pointerdown', e=>{
      if(!e.isPrimary||e.button!==0)return;
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,last:e.timeStamp,...begin(e)};
    });
    node.addEventListener('pointermove',e=>{
      if(pointer?.id!==e.pointerId)return;
      const p=pointer;
      p.dx=e.clientX-p.x;
      p.dy=e.clientY-p.y;
      if(!p.moved && Math.hypot(p.dx,p.dy)<5)return;
      if(!p.moved) node.setPointerCapture(e.pointerId);
      p.moved=true;
      update(p,e);
      p.last=e.timeStamp;
    });
    function finish(e){
      if(pointer?.id!==e.pointerId)return;
      const p=pointer;
      pointer=null;
      end(p,e);
    }
    node.addEventListener('pointerup',finish);
    node.addEventListener('pointercancel',finish);
  }
  function mountTide(frame){
    const moon=frame.querySelector('.moon');
    const mask=moon.querySelector('.phase');
    const {initial,low,high}=plan.tides;
    const stops=[
      {y:initial,page:'intro',offset:0},
      {y:low,page:'sky',offset:236},
      {y:high,page:'sea',offset:880},
      {y:.48,page:'pair',offset:-515}
    ];
    const pages=frame.querySelectorAll('.lunar-page');
    let level=initial,phase=0;
    function set(y,dragging=false){
      level=clamp(y,high,low);
      const f=(low-level)/(low-high);
      frame.classList.toggle('hauling',dragging);
      frame.style.setProperty('--tide',level*100+'%');
      // 拖动时按最近的构图翻页，分界处留一点余量，避免手抖反复切换。
      const distance=stop=>Math.abs(level-stop.y);
      for(const [i,stop] of stops.entries()){
        if(distance(stop)+(dragging ? .018 : 0)<distance(stops[phase]))phase=i;
      }
      const current=stops[phase];
      if(frame.dataset.reading!==current.page){
        frame.dataset.reading=current.page;
        mask.style.translate=current.offset+'px 0';
        for(const page of pages)page.setAttribute('aria-hidden',String(page.dataset.page!==current.page));
      }
      frame.style.setProperty('--tide-drift',(level-current.y)*30+'cqh');
      frame.style.setProperty('--lunar-x',(72-32*f)+'%');
      frame.style.setProperty('--lift',1-.6*f);
      frame.style.setProperty('--shadow',(.6*f).toFixed(2));
    }
    set(level);
    track(moon,()=>({start:level}),p=>set(p.start+p.dy/frame.clientHeight,true),(p,e)=>{
      if(p.moved)set(level);
      else if(e.type==='pointerup')change();
    });
    function change(){
      set(stops[(phase+1)%stops.length].y);
    }
    moon.onclick=e=>{if(!e.detail)change();};
    moon.onkeydown=e=>{
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();
        set(level+(e.key==='ArrowUp'?-.08:.08));
      }
    };
  }
  function mountGrove(frame,go){
    // 固定叶片比例，按整枝扩展画幅。两边各多画半枝以内。
    const canopy=frame.querySelector('.vines');
    let previous;
    const watcher=new ResizeObserver(([{contentRect:{width,height}}])=>{
      if(!frame.isConnected)return watcher.disconnect();
      if(!height||!width)return;
      const span=43*Math.ceil(width*500/height/43);
      if(previous!==span)canopy.innerHTML=art.vines(false,span);
      previous=span;
    });
    watcher.observe(canopy);
    for(const cord of frame.querySelectorAll('.tendril')){
      const fruit=cord.querySelector('button');
      const pull=y=>{
        cord.style.setProperty('--pull',y+'px');
        frame.style.setProperty('--tug',y*.32+'px');
      };
      track(fruit,()=>({}),p=>{
        cord.classList.add('hauling');
        pull(clamp(p.dy,0,frame.clientHeight*.21));
      },(p,e)=>{
        cord.classList.remove('hauling');
        pull(0);
        if(e.type==='pointerup'&&(!p.moved||p.dy>32))go(fruit.dataset.pull,fruit);
      });
      fruit.onclick=e=>{if(!e.detail)go(fruit.dataset.pull,fruit);};
    }
  }
  function mountClock(frame,reduce){
    const dial=frame.querySelector('.dial');
    const phase=e=>{
      const r=dial.getBoundingClientRect();
      return Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2);
    };
    let spin=0,velocity=0,last,held=false;
    const scrollText=EyeLettering.lyrics(frame);
    const reading=()=>frame.matches(':has(.lyrics:is(:hover,:focus-visible))');
    function draw(){
      dial.style.setProperty('--spin',spin+'rad');
      scrollText(spin);
    }
    draw();
    for(const text of frame.querySelectorAll('.lyrics')){
      track(text,()=>{held=true;velocity=0;return {start:spin};},p=>{
        const sign=text.classList.contains('titles')?-1:1;
        spin=p.start+sign*p.dy/Math.max(32,text.clientHeight*.18);
        draw();
      },()=>{held=false;});
    }
    function tick(t){
      if(!frame.isConnected)return;
      const dt=Math.min(48,t-last||0);
      last=t;
      if(!held&&!frame.closest("[inert]")&&!reduce.matches&&!reading()){
        spin+=dt*(velocity+.000055);
        velocity*=Math.exp(-dt/780);
        draw();
      }
      if(!reduce.matches)requestAnimationFrame(tick);
    }
    track(dial,e=>{
      held=true;
      velocity=0;
      return {angle:phase(e)};
    },(p,e)=>{
      const a=phase(e);
      const d=Math.atan2(Math.sin(a-p.angle),Math.cos(a-p.angle));
      spin+=d;
      velocity=clamp(d/Math.max(10,e.timeStamp-p.last),-.006,.006);
      p.angle=a;
      draw();
    },(p,e)=>{
      held=false;
      if(e.timeStamp-p.last>95)velocity=0;
    });
    frame.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();
        velocity=0;
        spin=(Math.round(spin*7/(2*Math.PI))+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1))*Math.PI*2/7;
        draw();
      }
    };
    tick(0);
  }

  function mountRide(frame,reduce){
    const rider=frame.querySelector('.cyclist');
    const pedal=EyeRider.mount(rider);
    let miles=0,velocity=0,last,held=false;
    const paragraph=frame.querySelector('.crossing');
    let reading=false;
    paragraph.addEventListener('pointerenter',e=>{reading=e.pointerType==='mouse';});
    paragraph.addEventListener('pointerleave',()=>{reading=false;});
    const stops=[...frame.querySelectorAll('.views .coast')];
    const span=()=>frame.clientWidth;
    // 入场时物体正在缩放，轮距和拱桥的平铺周期只取布局尺寸。
    const bridge=frame.querySelector('.viaduct svg');
    let width,bikeWidth;
    function measure(){
      width=parseFloat(getComputedStyle(bridge).width);
      bikeWidth=parseFloat(getComputedStyle(rider).width);
    }
    measure();
    function draw(){
      const h=frame.clientHeight;
      const phase=miles*Math.PI/2;
      EyeLettering.bridge(frame,miles);
      frame.style.setProperty('--daylight',.5+.5*Math.cos(phase));
      frame.style.setProperty('--sun-y',(.08+.58*(1-Math.cos(phase)))*h+'px');
      frame.style.setProperty('--moon-y',(.08+.58*(1+Math.cos(phase)))*h+'px');
      const distance=miles*span()*1.65;
      frame.style.setProperty('--range',-100*((miles*.16%2+2)%2)+'%');
      frame.style.setProperty('--distance',-((distance%width+width)%width)+'px');
      pedal(distance,bikeWidth);
      stops.forEach((stop,i)=>{
        const d=i-miles+stops.length*Math.round((miles-i)/stops.length);
        stop.style.transform='translateX('+d*100+'%)';
        stop.inert=Math.abs(d)>.72;
      });
    }
    function tick(t){
      if(!frame.isConnected)return;
      const dt=Math.min(50,t-last||0);
      last=t;
      if(!held&&!frame.closest("[inert]")&&!reduce.matches){
        // 正文完全显现的 0.4 段行程约 13 秒。悬停只暂停自动前进，不拦截拖动。
        const travel=Math.abs(miles-Math.round(miles));
        const speed=.000055-.000025*clamp((travel-.17)/.13,0,1);
        miles+=(velocity+(reading?0:speed))*dt;
        velocity*=Math.exp(-dt/640);
        draw();
      }
      if(!reduce.matches)requestAnimationFrame(tick);
    }
    const watcher=new ResizeObserver(()=>{
      if(frame.isConnected){
        measure();
        draw();
      }
      else watcher.disconnect();
    });
    watcher.observe(frame);
    watcher.observe(rider);
    watcher.observe(bridge);
    track(frame,()=>{held=true;return {start:miles};},(p,e)=>{
      const next=p.start-p.dx/span();
      velocity=clamp((next-miles)/Math.max(10,e.timeStamp-p.last),-.0015,.0015);
      miles=next;
      draw();
    },(p,e)=>{
      held=false;
      if(e.timeStamp-p.last>80)velocity=0;
    });
    frame.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        miles+=e.key==='ArrowLeft'?-.12:.12;
        draw();
      }
    };
    draw();
    tick(0);
  }
  function flight(frame,reduce){
    const sun=frame.querySelector('.sunset'), moon=frame.querySelector('.moonrise');
    let time,target,motion,dragging=false;
    function setArc(disc,t){
      const descent=clamp(t/.57,0,1)**2;
      disc.style.setProperty('--descent',descent);
      if(descent>=.86 && document.activeElement===disc)frame.focus({preventScroll:true});
      disc.inert=descent>=.86;
    }
    function setTime(value){
      time=clamp(value,0,1);
      // 下拉入夜。日落和月升在两边山后交接，沉下去的天体不再挡住拖动和键盘。
      const dusk=clamp((time-.26)/.51,0,1);
      frame.style.setProperty('--time',time);
      frame.style.setProperty('--night',dusk*dusk*(3-2*dusk));
      setArc(sun,time);
      setArc(moon,1-time);
    }
    setTime(.21);
    function stopScroll(){
      cancelAnimationFrame(motion);
      target=null;
    }
    // 滚轮累加到上次的目标，手拖时从眼下的天色接手。
    frame.addEventListener('wheel',e=>{
      if(!e.deltaY||e.ctrlKey||e.metaKey||dragging||frame.inert||!ProfileWorld.exploring())return;
      e.preventDefault();
      const distance=clamp(frame.clientHeight*.9,480,900);
      const unit=e.deltaMode===1?32:e.deltaMode===2?distance:1;
      const next=clamp((target??time)+e.deltaY*unit/distance,0,1);
      if(next===(target??time))return;
      stopScroll();
      if(reduce.matches)return setTime(next);
      target=next;
      const from=time,start=performance.now();
      function tick(now){
        if(frame.inert||!frame.isConnected||!ProfileWorld.exploring())return stopScroll();
        const t=clamp((now-start)/220,0,1);
        setTime(from+(next-from)*(1-(1-t)**3));
        if(t<1)motion=requestAnimationFrame(tick);
        else target=null;
      }
      motion=requestAnimationFrame(tick);
    },{passive:false});
    track(frame,()=>{
      stopScroll();
      dragging=true;
      return {start:time};
    },p=>setTime(p.start+p.dy/frame.clientHeight*1.65),()=>{dragging=false;});
    frame.onkeydown=e=>{
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();
        stopScroll();
        setTime(time+(e.key==='ArrowDown'?.1:-.1));
      }
    };
  }
  // 第一颗星出现后，余下的星位只在刻度外留一道浅刻痕。
  function chart(visited,fresh){
    if(!visited.size)return '';
    return plan.stars.map(([id,label,a])=>{
      const x=50+52.5*Math.sin(a*Math.PI/180), y=50-52.5*Math.cos(a*Math.PI/180);
      const style=`left:${x}%;top:${y}%`;
      if(!visited.has(id))return `<i class="vacant" aria-hidden="true" style="${style}"></i>`;
      return door(id,fresh.has(id)?'memory found':'memory',
        svg('-14 -14 28 28',dot(0,0,10,'#fff9eb','#a67239')+star(0,0,9,'#ae5624')),style,label);
    }).join('');
  }
  return {
    scenes:{sun:day, whale:sea, moon:tide, clock:dial, vines:grove, ride},
    names,chart,
    mount(frame,name,go,reduce){
      if(name==='vines')mountGrove(frame,go);
      if(name==='moon')mountTide(frame);
      if(name==='clock')mountClock(frame,reduce);
      if(name==='ride')mountRide(frame,reduce);
      if(name==='ark')flight(frame,reduce);
    }
  };
})();
