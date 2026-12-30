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
  const symbols = {
    sun:()=>radial(12,()=>path('M0 -15 V-21 M4 -15 L5 -18','none',gold,1.6))+dot(0,0,12,'#ef9e38',gold)+ring(9,'#ffe49b'),
    moon:()=>path('M9 -16 A18 18 0 1 0 15 10 A16 16 0 0 1 9 -16','#fff1bb','none')+star(9,-4,6),
    land:()=>path('M-21 11 L-4 -12 4 0 9 -5 21 11Z','#cf6545',gold)+path('M-12 -1 L-4 -13 2 -4 -4 -6Z','#ffdc9c','none')+dot(9,-11,4,gold),
    vines:()=>path('M-10 13 Q-17 -11 14 -17 Q17 15 -10 13Z','#639878',gold)+path('M-15 18 L10 -12 M-7 8 L-6 -4 M-2 2 L8 0','none',gold),
    whale:()=>path('M-14 3 Q8 -17 19 -7 Q24 4 1 8 L-6 15 -5 8 Q-17 11 -18 3 L-22 -4 -15 -2 -11 -9Z','#92c9ca',gold)+dot(13,-3,1.6,ink),
    house:()=>path('M-14 14 V-1 L0 -15 14 -1 V14Z','#c9673d',gold)+path('M-5 14 V6 A5 5 0 0 1 5 6 V14','#ffdf84','none'),
    ride:()=>path('M-21 -3 H21 V12 A10 10 0 0 0 0 12 A10 10 0 0 0 -21 12Z','#dca26c',gold)+dot(6,-11,5,gold),
    clock:()=>radial(12,()=>path('M0 10 V19','none',gold,3))+ring(13,gold,4)+ring(5,gold,2)
  };
  const seal = id => svg('-27 -27 54 54',dot(0,0,26,ink,gold,1.2)+ring(23,'#a77b48')+symbols[id]());
  function stars(count=135) {
    return '<div class="stardust">'+svg('0 0 1200 800',many(count,i=>{
      const x=1200*rand(i),y=800*rand(i+100);
      return i%9 ? dot(x,y,.4+rand(i+90)*1.6,'#ffebc2ac') : star(x,y,3+rand(i)*7);
    }),'xMidYMid slice')+'</div>';
  }
  // 城市、海和树冠下方的蚀刻远山。首尾的高度和斜率相接。
  function hills(colors){
    return svg('0 0 1200 260',colors.map((color,j)=>{
      const points=many(121,i=>{
        const a=i*Math.PI/60;
        const y=107+42*j+35*Math.cos(2*a+j*2)+18*Math.cos(5*a)+14*Math.sin(12*a+j)+7*Math.cos(24*a);
        return (i?'L':'M')+(10*i)+' '+Math.round(y);
      });
      return path(points+' V270 H0Z',color,'none')+
        many(7,k=>`<g transform="translate(0 ${k*3+1})">`+path(points,'none','#ffeab838',1)+'</g>');
    }).join(''),'none');
  }
  function water(){
    return svg('0 0 1200 400',many(66,i=>{
      const x=rand(i)*1190, y=rand(i+52)*400;
      return path(`M${x} ${y} q24 -3 48 0 t50 0`,'none','#99d3d944',1+rand(i))+
        path(`M${x-15} ${y+5} h36`,'none','#9ed9db33');
    }),'none');
  }
  function ripples(){
    return svg('0 0 260 400',many(78,i=>{
      const breadth=(80+rand(i)*45)*(1-i/85);
      const start=130-breadth+(rand(i+20)-.5)*55;
      return path(`M${start} ${i*5} h${breadth*2}`,'none',i%4?'#ffe3a994':'#fff5d3',1+rand(80+i)*3);
    }),'none');
  }
  const sail=()=>svg('0 0 200 160',
    path('M14 130 Q110 141 190 125 L170 145 Q106 156 47 148Z','#592e21','#ffdda3',2)+
    path('M100 138 V10 M11 129 L100 18 181 129','none','#fac675',2)+
    path('M94 23 Q63 84 19 121 L94 126Z','#e29056','#f5d493',2)+
    path('M107 43 Q147 89 169 116 L107 123Z','#fcf0bf','#f4bb75',2)+
    path('M98 11 L62 14 98 22Z','#ca5336','none')+
    many(7,i=>path(`M94 ${30+i*11} L${32+9*i} 121`,'none','#683d2644')));
  function tide(){
    return stars()+`<div class="moon-halo"></div>
      <button class="moon" aria-label="上下牵引月亮，轻触改变月相">${art.sky(true)}</button>
      <div class="sea">
        <div class="shore">${hills(['#325269','#284758','#1c394e'])}</div>
        <div class="water">${water()}</div>
        ${door('sun','shine',ripples())}
        ${door('ride','skiff',sail(),'','乘船去长桥')}
        ${door('whale','submerged',art.whale('tide-whale',true))}
      </div>`;
  }
  function sea(){
    return `<div class="surface">${water()}</div>
      <div class="rays"></div>
      <div class="shoal">${svg('0 0 1200 800',many(35,i=>{
        const x=400+rand(i)*800,y=535+Math.sin(x/166)*55+rand(i+1)*140;
        return `<g transform="translate(${x} ${y}) scale(${.24+rand(i+7)*.55})">`+
          path('M-34 -10 L-23 -2 Q-2 -15 23 0 Q-2 15 -23 2 L-34 10Z','#14516998','none')+'</g>';
      }),'none')}</div>
      <button class="whale" data-go="eye" aria-label="望进鲸的眼睛"><span class="swimmer">${art.whale()}
        <span class="iris"><img alt="" draggable="false" src="assets/atlas/eye.png"></span></span></button>
      ${door('moon','pearl',seal('moon'))}
      <div class="reefs">${hills(['#1e586d','#143d56','#102d41'])}</div>
      ${door('clock','wreck',seal('clock'))}`;
  }
  function day(){
    return `<div class="afterglow">${stars(85)}</div>
      <button class="sun" aria-label="转动太阳">${art.sky(false)}</button>
      ${door('moon','satellite',svg('-48 -48 96 96',ring(42,'#ffe1a370')+ring(36,'#ffdb9390')+symbols.moon()))}
      <div class="far">${hills(['#d9b281','#a2674c','#594032'])}</div>
      ${door('vines','orchard',many(3,i=>`<img src="assets/vegetation/tree.webp" alt="" draggable="false" style="width:${[42,63,38][i]}%;left:${[0,20,62][i]}%">`))}
      ${door('ride','sunship',sail(),'','驶向长桥')}`;
  }
  function grove(){
    const swarm=many(44,i=>`<i style="left:${rand(i)*100}%;top:${rand(i+90)*95}%;animation-delay:-${rand(i)*8}s"></i>`);
    return `<div class="mist">${hills(['#526d58','#234f48','#0f3734'])}</div>
      <div class="vines">${art.vines()}</div><div class="fireflies">${swarm}</div>`+
      plan.pendants.map(([id,x,y],i)=>`<div class="tendril" style="--drop:${y*100}%;left:${x*100}%;--delay:-${i*2}s">
      <button aria-label="拉下${names[id]}" data-pull="${id}">${svg('-52 -70 104 140',
        path('M0 -69 Q-12 -49 -33 -39 Q-63 0 0 64 Q63 0 33 -39 Q12 -49 0 -69','#d19d40','#ffdf87',1.4)+
        many(7,i=>path(`M0 -57 Q${(i-3)*26} -8 0 63`,'none','#76411d'))+dot(0,0,26,ink,gold)+symbols[id]()+dot(0,65,4,gold))}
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
  function bike(){
    const wheel=x=>`<g transform="translate(${x} 76)"><g class="spokes">`+
      ring(21,ink,3)+radial(10,()=>path('M0 0 V-20','none',ink,.7))+dot(0,0,3,ink)+'</g></g>';
    return svg('0 0 133 102',wheel(31)+wheel(104)+
      path('M31 76 L51 50 65 76Z M51 50 L89 49 65 76 M46 42 L51 50 M104 76 L87 40 H95','none',ink,3)+
      path('M44 43 Q42 37 50 31 L72 14 Q81 13 85 23 L95 39 89 43 74 27 59 41 73 55 68 64Z',ink,ink,3)+
      dot(88,10,9,ink)+path('M48 42 L39 51 56 75','none',ink,7)+
      '<g transform="translate(65 76)"><g class="spokes">'+
      path('M0 -11 V11 M-5 -11 H5 M-5 11 H5','none',ink,3)+dot(0,0,4,ink)+'</g></g>');
  }
  function viaduct(){
    return svg('0 0 800 230',many(4,i=>`<g transform="translate(${i*200} 0)">`+
      path('M-1 0 H201 V230 H184 V121 A84 84 0 0 0 16 121 V230 H-1Z','#c9986b','#472f24',2)+
      path('M8 220 V120 A92 92 0 0 1 192 120 V220 M0 9 H200 M0 16 H200','none','#704332',2)+
      many(20,j=>`<g transform="translate(100 120) rotate(${j*9-90})">`+path('M0 -84 V-102','none','#694432',2)+'</g>')+
      many(8,j=>path(`M0 ${120+j*15} H16 M184 ${120+j*15} H200`,'none','#704332'))+'</g>'),'none');
  }
  function ride(){
    const length=plan.terrain.length;
    const panorama=[art.volcano(),many(7,i=>`<img draggable="false" alt="" src="assets/vegetation/tree.webp" style="left:${i*12}%;width:${23+rand(i)*10}%">`),art.dunes(),art.skyline()];
    return `<div class="dusk">${stars(80)}</div>
      ${door('sun','east',art.sky(false))}
      ${door('moon','west',art.sky(true))}
      <div class="ranges">${hills(['#cead82','#b07354','#85524a']).repeat(2)}</div>
      <div class="views">${many(length,i=>`<button data-view="${i}" aria-label="停在${plan.terrain[i]}">${panorama[i]}</button>`)}</div>
      <div class="river">${water()}</div>
      <div class="viaduct">${viaduct().repeat(4)}</div>
      <button class="cyclist" aria-label="骑回圆中" data-go="eye">${bike()}</button>
      ${door('whale','diver',art.whale('bridge-whale',true))}`;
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
    const mask=moon.querySelector('circle:last-child');
    const {initial,low,high}=plan.tides;
    let level=initial,phase=0;
    function set(y,dragging=false){
      level=clamp(y,high,low);
      const f=(low-level)/(low-high);
      frame.classList.toggle('hauling',dragging);
      frame.style.setProperty('--tide',level*100+'%');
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
      phase=(phase+1)%4;
      mask.style.translate=[0,236,880,-515][phase]+'px 0';
      set([initial,low,high,.48][phase]);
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
    for(const cord of frame.querySelectorAll('.tendril')){
      const fruit=cord.querySelector('button');
      const pull=y=>cord.style.setProperty('--pull',y+'px');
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
    function draw(){
      dial.style.setProperty('--spin',spin+'rad');
    }
    function tick(t){
      if(!frame.isConnected)return;
      const dt=Math.min(48,t-last||0);
      last=t;
      if(!held&&!frame.closest("[inert]")&&!reduce.matches){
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
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        spin+=(e.key==='ArrowLeft'?-1:1)*Math.PI*2/7;
        draw();
      }
    };
    tick(0);
  }

  function mountRide(frame,reduce){
    let miles=0,velocity=0,last,held=false;
    const stops=[...frame.querySelectorAll('.views button')];
    const span=()=>frame.clientWidth;
    const bridge=()=>frame.querySelector('.viaduct svg').clientWidth;
    let width=bridge();
    function draw(){
      const h=frame.clientHeight;
      const phase=miles*Math.PI/2;
      frame.style.setProperty('--daylight',.5+.5*Math.cos(phase));
      frame.style.setProperty('--sun-y',(.08+.58*(1-Math.cos(phase)))*h+'px');
      frame.style.setProperty('--moon-y',(.08+.58*(1+Math.cos(phase)))*h+'px');
      frame.style.setProperty('--distance',-((miles*span()*1.65%width+width)%width)+'px');
      frame.style.setProperty('--revs',miles*span()*1.65/Math.min(span()*.028,h*.032)+'rad');
      frame.style.setProperty('--range',(-100*((miles*.18%1+1)%1))+'%');
      stops.forEach((stop,i)=>{
        const d=i-miles+stops.length*Math.round((miles-i)/stops.length);
        stop.style.transform='translateX('+d*100+'vw)';
        stop.inert=Math.abs(d)>.55;
      });
    }
    function tick(t){
      if(!frame.isConnected)return;
      const dt=Math.min(50,t-last||0);
      last=t;
      if(!held&&!frame.closest("[inert]")&&!reduce.matches){
        miles+=(velocity+.000047)*dt;
        velocity*=Math.exp(-dt/640);
        draw();
      }
      if(!reduce.matches)requestAnimationFrame(tick);
    }
    const watcher=new ResizeObserver(()=>{
      if(frame.isConnected){width=bridge();draw();}
      else watcher.disconnect();
    });
    watcher.observe(frame);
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
  function flight(frame){
    let height=.5;
    function rise(value){
      height=clamp(value,0,1);
      frame.style.setProperty('--height',height);
    }
    track(frame,()=>({level:height}),p=>rise(p.level-p.dy/frame.clientHeight*1.5),()=>{});
    frame.onkeydown=e=>{
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();
        rise(height+(e.key==='ArrowUp'?.1:-.1));
      }
    };
  }
  // A returned star remembers a place, not the number of clicks.
  function chart(visited){
    const points=plan.stars.filter(([id])=>visited.has(id));
    return points.map(([id,label,a])=>{
      const x=50+52.5*Math.sin(a*Math.PI/180), y=50-52.5*Math.cos(a*Math.PI/180);
      return door(id,'memory',svg('-14 -14 28 28',dot(0,0,10,'#fff9eb','#a67239')+star(0,0,9,'#ae5624')),
        `left:${x}%;top:${y}%`,label);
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
      if(name==='ark')flight(frame);
    }
  };
})();
