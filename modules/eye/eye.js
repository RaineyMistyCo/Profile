(() => {
  const plan = ProfileWorld.geometry.compositions;
  const art = EyePlates;
  const cycles = window.Cycles;
  const main = document.querySelector('main');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stack = [];
  const {terrain, horizon} = plan;
  const starIds=new Set(plan.stars.map(([id])=>id));
  const starKey='profile.eye.stars.v1';
  function savedStars(){
    try {
      const ids=JSON.parse(localStorage.getItem(starKey));
      if(Array.isArray(ids))return ids.filter(id=>starIds.has(id));
    } catch { /* 本地文件或隐私模式可能不允许存储。 */ }
    return [];
  }
  const visited=new Set(savedStars());
  const complete=()=>visited.size===starIds.size;
  function discover(id){
    if(!starIds.has(id)||visited.has(id))return;
    // 多个标签页的脚印合并，重复访问同一站只记一颗。
    savedStars().forEach(star=>visited.add(star));
    visited.add(id);
    try { localStorage.setItem(starKey,JSON.stringify([...visited])); }
    catch { /* 仍保留本次探索。 */ }
  }
  function viewThrough(id,outside=false) {
    switch(id){
      case 'eye': return '<svg viewBox="591 95 800 800"><image width="1585" height="992" href="assets/atlas/eye.png" style="clip-path:circle(389px at 991px 494px)"/></svg>';
      case 'whale': return art.whale(true);
      case 'vines': return outside?art.woods():art.vines(true);
      case 'desert': return art.dunes(outside);
      default: return art.sky(id==='moon');
    }
  }
  let frame, size, drag;
  const state = () => stack.at(-1).data;
  const clamp = ProfileWorld.clamp;
  function eye() {
    const [w,h,x,y,d] = plan.eye.source;
    return `<div class="eye"><div class="imprint"><img alt="" src="assets/atlas/eye.png" style="width:${100*w/d}%;left:${50-100*x/d}%;top:${50-100*y/d}%">
      <svg aria-hidden="true" style="position:absolute;pointer-events:none" viewBox="${x-d/2} ${y-d/2} ${d} ${d}">
        <path fill="#fff5e8" d="M828 508L829 498L841 484L851 483L860 501L860 507.5Z"/>
        <g class="first-light" fill="#cf6924" opacity="0">
          <path class="sun-path" fill="none" stroke="#d08b32" stroke-width="1.4" pathLength="1" stroke-dasharray=".16 1" d="M661 398A340 340 0 0 1 943 166"/>
          <path class="sun-spark" d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9"/>
        </g>
        <g class="journey"><svg x="826" y="476" width="37" height="32.2">${EyeRider.drawing()}</svg></g>
        <g class="embers">${motes(1121,365,7,'#c33e12')}</g>
        <g class="sunbeams" transform="translate(990 194)" stroke="#bf5811">
          ${Array.from({length:36},(_,i)=>`<path transform="rotate(${10*i})" d="M0 -56v-${i%3?5:13}"/>`).join('')}
        </g>
        <g class="moonlight" fill="#895827">
          <path d="M1150 167l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z M1100 211l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
          <circle cx="1142" cy="195" r="1.8"/>
        </g>
        <defs>
          <clipPath id="deep-current">
            <path d="M744 616Q810 611 866 615L866 632L835 644L821 658L805 657L808 646Q765 642 744 628"/>
          </clipPath>
          <clipPath id="surface-bubbles">
            <path d="M869 629L874 600L883 595L895 596L896 611L883 626Z"/>
          </clipPath>
          <clipPath id="swimming">
            <path d="M748 622L761 622L768 618L778 623L806 623L839 621Q865 615 865 624L861 628L842 638L831 641Q826 654 808 655L814 644Q787 641 769 630Q758 630 748 623"/>
          </clipPath>
          <clipPath id="rock-opening">
            <path d="M1088 671Q1104 661 1114 649C1136 627 1168 617 1204 636Q1220 642 1234 643V688
              C1215 698 1213 712 1197 720C1182 727 1165 724 1147 728Q1136 730 1127 739
              Q1113 751 1088 753Z"/>
          </clipPath>
        </defs>
        <g clip-path="url(#deep-current)">
          <svg x="741" y="608" width="128" height="54" viewBox="741 595 128 22" preserveAspectRatio="none">
            <image width="1585" height="992" href="assets/atlas/eye.png"/>
          </svg>
        </g>
        <g clip-path="url(#surface-bubbles)">
          <image x="-24" width="1585" height="992" href="assets/atlas/eye.png"/>
        </g>
        <g class="drifter">
          <image clip-path="url(#swimming)" width="1585" height="992" href="assets/atlas/eye.png"/>
        </g>
        <g class="breath">${motes(876,618,5,'#f9f2d7')}</g>
        <g clip-path="url(#rock-opening)">
          <circle cx="1163" cy="697" r="67" fill="#361c18"/>
          <g class="cog-turn"><svg x="1094" y="628" width="138" height="138">${art.gear()}</svg></g>
        </g>
      </svg></div>`+
      Object.entries(plan.eye.doors).map(([id,[title,x,y,w,h]])=>
        `<button data-go="${id}" aria-label="${title}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('')+'</div><div class="chart"></div><div class="messenger"></div>';
  }
  // 首次打开才走一小段路。沿原画星轨和桥面走，圆窗和入口始终不动。
  function dawn(section){
    const print=section.querySelector('.imprint');
    const paper=print.querySelector('img');
    if(reduce.matches)return;
    if(!paper.complete){
      paper.addEventListener('load',()=>dawn(section),{once:true});
      return;
    }
    if(section.inert)return;
    const rider=print.querySelector('.journey');
    const pedal=EyeRider.mount(rider);
    const sky=print.querySelector('.first-light');
    const path=sky.querySelector('.sun-path');
    const spark=sky.querySelector('.sun-spark');
    const length=path.getTotalLength();
    const start=performance.now();
    const duration=2200;
    animate(print,{translate:'0 13px',scale:'.94'},{translate:'0 0',scale:'1'},1250);
    function draw(now){
      const t=section.inert||reduce.matches?1:clamp((now-start)/duration,0,1);
      const x=-74*(1-t)**1.45;
      rider.setAttribute('transform',`translate(${x} ${-x*.032})`);
      pedal(x,37);
      const u=Math.min(1,t*1.55);
      const progress=.5-.5*Math.cos(Math.PI*u);
      path.setAttribute('stroke-dashoffset',.16-progress);
      const p=path.getPointAtLength(length*progress);
      sky.setAttribute('opacity',Math.sin(Math.PI*u));
      spark.setAttribute('transform',`translate(${p.x} ${p.y})`);
      if(t<1)requestAnimationFrame(draw);
      else sky.remove();
    }
    draw(start);
  }
  function motes(x,y,n,color){
    return Array.from({length:n},(_,i)=>
      `<circle cx="${x+Math.sin(4*i)*8}" cy="${y}" r="${1.4+i%3*.65}" fill="${color}"
        style="--lag:-${i*.71}s;--wind:${8+i*4}px"/>`).join('');
  }
  function panes(full){
    const windows=plan.windows.map(([id,label])=>{
      const view=viewThrough(id);
      if(!full)return `<i data-print="${id}">${view}</i>`;
      // 窗内是局部，窗外借同一景物展开。预览不拦截下一扇窗的点击。
      return `<button aria-label="${label}" data-window="${id}" data-print="${id}">${view}</button>
        <span aria-hidden="true" class="prospect" data-scene="${id}">${viewThrough(id,true)}</span>`;
    });
    return art.masonry()+'<div class="panes">'+windows.join('')+'</div>';
  }
  // 整条岩床跟随地表平移。视口宽度不到两个地标，左右各留一个地标供卷轴回绕。
  const strata=new Image();
  strata.src='assets/etchings/strata.webp';
  function layStrata(section){
    if(!strata.naturalWidth||!section.isConnected)return;
    const aspect=2*size.pitch/(main.clientHeight*.8);
    // 每隔画高的 1/16，记录原稿在折返点附近横走十个像素的岩纹落差。
    const [first,last,leftSlope,rightSlope]=aspect<1.4 ?
      [523,1383,[7,4,2,3,1,0,0,3,5,4,3,4,4,5,4,3,4],[4,3,2,-2,-1,0,1,2,-2,1,5,6,7,7,7,4,3]] :
      aspect<2 ?
      [275,1551,[7,6,4,2,4,4,7,8,8,3,3,7,5,4,5,4,7],[5,5,5,4,6,8,8,6,5,4,2,0,2,4,3,8,7]] :
      [11,1735,[5,5,4,2,3,5,6,9,7,8,7,9,7,8,5,6,4],[1,1,2,1,3,1,2,3,3,3,2,1,-2,2,2,2,3]];
    const canvas=section.querySelector('.bedrock');
    const width=last-first, height=Math.round(.84*strata.height);
    if(canvas.width===3*width)return;
    canvas.width=3*width;
    canvas.height=height;
    const ctx=canvas.getContext('2d',{alpha:false});
    const span=width/strata.width;
    // 从原稿横向 39% 处开始，每隔 1% 取一个红岩上沿的高度。
    const ridge=[72,70.6,69,67.7,66.7,65.7,64.8,64,63.2,62.6,62,61.8,61.6,
      61.8,62,62.4,62.6,62.6,62.6,62.4,62,61.6,61,60.2,59.2,58.2,56.8,55.4,
      54,52.6,51.4,50.4,49.8,49.2,49,48.8,49,49.2,49.6,50,50.2,50.4,50.4,50.2];
    // 横向一列对一列。只沿纵向抵消端点的坡度，长波不在接缝处换向。
    const depth=phase=>.08+span*span*(.041*Math.sin(4*phase)+.023*Math.sin(3*phase));
    for(let col=0;col<canvas.width;col++){
      const offset=Math.abs(col-width);
      const x=offset>width ? 2*width-offset : offset;
      const y=depth(Math.PI*(col/width-1))*strata.height;
      const distance=Math.min(x,width-x);
      if(distance>=60){
        ctx.drawImage(strata,first+x,y,1,height,col,0,1,height);
        continue;
      }
      const slopes=x<60 ? leftSlope : rightSlope;
      const bend=(x<60 ? 2 : -2)*(1-distance/60)**3;
      for(let j=0;j<16;j++){
        const start=Math.round(height*j/16), h=Math.round(height*(j+1)/16)-start;
        const shift=bend*slopes[j];
        ctx.drawImage(strata,first+x,y+start+shift,1,h+bend*slopes[j+1]-shift,col,start,1,h);
      }
    }
    section.querySelectorAll('.cutaway').forEach((front,i)=>{
      const lip=t=>{
        const u=i?1-t:t;
        const source=(first+width*u)/strata.width;
        const k=clamp(source*100-39,0,ridge.length-1);
        const y=ridge[Math.floor(k)]*(1-k%1)+ridge[Math.ceil(k)]*(k%1);
        return (y-100*depth(Math.PI*(i+t)))/.84;
      };
      const points=Array.from({length:101},(_,j)=>j+'% '+lip(j/100).toFixed(2)+'%');
      front.style.clipPath='polygon(0 0,100% 0,'+points.reverse().join(',')+')';
      const shaft=(.63*strata.width-first)/width;
      const x=i ? 1-shaft : shaft;
      front.style.setProperty('--shaft-x',100*x+'%');
      front.style.setProperty('--lip',lip(x)+'%');
    });
  }
  strata.onload=()=>main.querySelectorAll('.land').forEach(layStrata);
  function erupt(button){
    const mountain=button.parentElement.querySelector('.volcano');
    // 沿原画的四条沟槽依次点亮。减少动态效果时只保留短暂的亮纹。
    mountain.querySelectorAll('.lava path').forEach((line,i)=>{
      line.getAnimations().forEach(a=>a.cancel());
      if(reduce.matches){
        line.animate({opacity:[.9,.9]},1100);
        return;
      }
      line.animate([
        {strokeDashoffset:1,opacity:1},
        {strokeDashoffset:0,opacity:1,offset:.68},
        {strokeDashoffset:0,opacity:0}
      ],{duration:3200+i*200,delay:[150,50,320,240][i],easing:'ease-out'});
    });
    if(reduce.matches)return;
    mountain.querySelectorAll('.cinders circle').forEach((dot,i)=>{
      dot.getAnimations().forEach(a=>a.cancel());
      const dx=Math.cos(i*2.4)*255, height=92+(i*47)%206;
      dot.animate(Array.from({length:17},(_,j)=>{
        const t=j/16;
        return {translate:`${dx*t}px ${4*height*t*(t-1)+65*t}px`,opacity:Math.min(1,4*(1-t))};
      }),{duration:Math.sqrt(height)*103,delay:(i*67)%480});
    });
  }
  function land(){
    const scenes = [
      art.volcano(true)+'<button class="crater" aria-label="唤醒火山"></button>',
      art.woods()+'<button class="gate" data-go="vines" aria-label="进入森林"></button>',
      art.dunes(false)+'<button class="caravan" data-go="ride" aria-label="跟随驼队走上长桥"></button>'+
        '<button class="dune-sun" data-go="sun" aria-label="转动太阳">'+art.sky(false)+'</button>',
      art.skyline()+'<button class="tower" data-go="house" aria-label="打开楼房">'+panes(false)+'</button>'
    ];
    const ground=`<div class="cutaway">
      <button class="winding" data-go="clock" aria-label="地下齿轮">${art.gear()}</button>
    </div>`;
    const belt=scenes.map((scene,i)=>`<div class="coast">
      <div class="ridge">${scene}</div>
      <div class="bluffs">${art.rocks(i===1||i===2)}</div>
      ${i%2?'':ground}
    </div>`).join('');
    return art.orbits()+`<div class="strip">
      <div class="hinterland">${art.hills().repeat(5)}</div>
      <div class="terrain">${belt}<canvas class="bedrock" aria-hidden="true"></canvas></div>
    </div>`;
  }
  const scenes = {
    eye, land, house:()=>art.orbits()+'<div class="foothills">'+art.hills()+'</div><div class="facade">'+panes(true)+'</div>',
    ...cycles.scenes, ark:SkyWhale.scene
  };
  function resize(){
    size = plan.fit(main.clientWidth,main.clientHeight);
    for(const [key,v] of Object.entries(size)) main.style.setProperty('--'+key,v+'px');
    main.querySelectorAll('.land').forEach(layStrata);
  }
  function updateChart(initial=false){
    if(state().name!=='eye')return;
    const chart=frame.querySelector('.chart');
    const previous=new Set([...chart.querySelectorAll('.memory')].map(b=>b.dataset.go));
    if(previous.size===visited.size)return;
    const fresh=new Set(initial?[]:[...visited].filter(id=>!previous.has(id)));
    chart.innerHTML=cycles.chart(visited,fresh);
    if(visited.has('whale')){
      SkyWhale.invitation(frame,visited,complete(),fresh,reduce.matches);
    }
  }
  // 坐标以相邻地标的间距为单位。地标走完四段，远山恰好走完一对镜像。
  function translate(data){
    const {position,level}=data;
    const strip=frame.querySelector('.strip');
    EyeLettering.terrain(frame,position,level);
    const track=strip.querySelector('.terrain');
    const n=terrain.length;
    strip.style.transform=`translateY(${level*100}%)`;
    const phase=position-n*Math.round(position/n);
    track.style.transform=`translateX(${-phase*100}%)`;
    strip.querySelector('.hinterland').style.transform=`translateX(${-phase*2/n*100}%)`;
    for(const [i,tile] of track.querySelectorAll('.coast').entries()){
      const slot=i+n*Math.round((phase-i)/n);
      tile.style.left=100*(slot-.5)+'%';
      tile.inert=Math.abs(slot-phase)>1.4;
    }
  }
  // 拖到哪里就能停在哪里。键盘仍可准确抵达地标。
  function move(position,level,duration=490){
    const data=state();
    cancelAnimationFrame(data.motion);
    const x=data.position, y=data.level;
    level=clamp(level,horizon.high,horizon.low);
    const start=performance.now();
    function tick(now){
      if(data!==state()||frame.inert){
        data.target=null;
        return;
      }
      const progress=reduce.matches?1:clamp((now-start)/duration,0,1);
      const t=1-(1-progress)**3;
      data.position=x+(position-x)*t;
      data.level=y+(level-y)*t;
      translate(data);
      if(progress<1)data.motion=requestAnimationFrame(tick);
      else data.target=null;
    }
    data.target=position;
    tick(start);
  }
  function animate(el, from, to, duration=770,easing='cubic-bezier(.22,.78,.18,1)'){
    return el.animate([from,to],{duration:reduce.matches?0:duration,easing});
  }
  // 眼睑共享眼角，瞳孔固定在两片眼睑下方。
  function solarBlinks(disc){
    const eyes=Array.from(disc.querySelectorAll('.solar-lid'),lid=>({
      lid,seam:lid.nextElementSibling,outline:lid.nextElementSibling.getAttribute('d')
    }));
    const closing=650,rest=420,opening=1050,total=closing+rest+opening;
    let elapsed=0,delay=2800,current=null;
    function draw({lid,seam,outline},amount){
      if(amount===0){
        lid.setAttribute('d','');
        seam.setAttribute('d',outline);
        return;
      }
      const left=-69+77*amount,right=69-61*amount;
      // 完全合拢时用完整色面，避免两条曲线间出现抗锯齿细缝。
      lid.setAttribute('d',amount===1?outline:
        `M0 -87Q-69 -3 0 87Q${left} -3 0 -87Z M0 -87Q69 -3 0 87Q${right} -3 0 -87Z`);
      seam.setAttribute('d',`M0 -87Q${left} -3 0 87Q${right} -3 0 -87Z`);
    }
    return (dt,angle)=>{
      if(reduce.matches){
        if(elapsed){draw(eyes[current],0);delay=2800;}
        elapsed=0;
        return;
      }
      if(delay>0){
        delay-=dt;
        if(delay>0)return;
        const visible=eyes.map((_,i)=>i).filter(i=>Math.cos(angle+i*Math.PI/4)>.35);
        const others=visible.filter(i=>i!==current);
        current=others[Math.floor(Math.random()*others.length)]??visible[0];
      }
      elapsed+=dt;
      const t=clamp(Math.min(elapsed/closing,(total-elapsed)/opening),0,1);
      draw(eyes[current],t*t*t*(10+t*(6*t-15)));
      if(elapsed<total)return;
      elapsed=0;
      delay=4800+Math.random()*3200;
    };
  }
  function solar(button){
    const frame=button.parentElement,disc=button.querySelector('svg');
    const blink=solarBlinks(disc);
    const rays=Array.from(disc.querySelectorAll('.solar-rays path'),(path,i)=>({
      path,base:Number(path.getAttribute('d').split('v')[1]),band:i%36<18?i%36:35-i%36,
      phase:i*Math.PI/72,height:0
    }));
    const levels=new Float32Array(18);
    let angle=0,speed=0,last=0,lastPulse=0,hold,raf;
    SolarPlayer.mount(frame);

    function turn(delta){
      angle+=delta;
      disc.style.rotate=angle+'rad';
      frame.style.setProperty('--twilight',.5-.5*Math.cos(angle));
    }
    function pulse(){
      SolarPlayer.spectrum(levels);
      for(const ray of rays){
        const energy=levels[ray.band];
        const target=reduce.matches?0:energy*energy;
        ray.height+=(target-ray.height)*(target>ray.height ? .72 : .23);
        // 在题字正上方收短光芒，长刻度仍保留日晷原来的节奏。
        const side=clamp((1-Math.cos(angle+ray.phase))*20,0,1);
        const rise=Math.round(ray.height*(12+38*side));
        const length=ray.base+rise;
        if(length!==ray.length){
          ray.path.setAttribute('d','M0 504v'+length);
          ray.length=length;
        }
      }
    }
    function tick(now){
      if(!button.isConnected||frame.inert)return;
      const interval=now-last,dt=Math.min(50,interval);
      last=now;
      const visible=!frame.closest('[inert]');
      if(visible)blink(Math.min(100,interval),angle);
      if(visible&&!hold&&!reduce.matches){
        const drift=SolarPlayer.playing?2*Math.PI/180000:0;
        if(speed||drift)turn((speed+drift)*dt);
        speed*=Math.exp(-dt/550);
        if(Math.abs(speed)<.000005)speed=0;
      }
      if(visible&&now-lastPulse>=32){
        pulse();
        lastPulse=now;
      }
      raf=requestAnimationFrame(tick);
    }
    function bearing(e){
      const r=button.getBoundingClientRect();
      return Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2);
    }
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      speed=0;
      button.setPointerCapture(e.pointerId);
      hold={id:e.pointerId,x:e.clientX,y:e.clientY,a:bearing(e),time:e.timeStamp};
    };
    button.onpointermove=e=>{
      if(hold?.id!==e.pointerId)return;
      if(!hold.moved&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<5)return;
      const a=bearing(e),diff=a-hold.a;
      const delta=Math.atan2(Math.sin(diff),Math.cos(diff));
      const v=delta/Math.max(6,e.timeStamp-hold.time);
      speed=clamp(hold.moved ? .55*speed+.45*v : v,-.005,.005);
      turn(delta);
      Object.assign(hold,{a,time:e.timeStamp,moved:true});
    };
    function nudge(sign){
      if(reduce.matches)turn(sign*Math.PI/8);
      else speed=sign*.0016;
    }
    button.onpointerup=e=>{
      if(hold?.id!==e.pointerId)return;
      if(!hold.moved)nudge(1);
      else if(reduce.matches||e.timeStamp-hold.time>=95)speed=0;
      hold=null;
    };
    button.onpointercancel=()=>{hold=null;speed=0;};
    button.onclick=e=>{if(!e.detail)nudge(1);};
    button.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        nudge(e.key==='ArrowLeft'?-1:1);
      }
    };
    turn(0);
    raf=requestAnimationFrame(tick);
    return ()=>{
      cancelAnimationFrame(raf);
      hold=null;
      speed=0;
      SolarPlayer.enter();
      raf=requestAnimationFrame(tick);
    };
  }
  // Closing a loop returns to the original frame. No scene occurs twice on the trail.
  function go(name,trigger,index){
    if(name==='ark'&&!complete())return;
    drag=null;
    const key=name==='strata'?'land':name;
    const at=stack.findIndex(entry=>entry.data.name===key);
    if(at===-1) return enter(name,index??0,trigger);
    const source=trigger?.querySelector('.iris')||trigger;
    const origin=source?.getBoundingClientRect();
    if(at<stack.length-1)leave(at);
    if(key==='land' && index!=null){
      const n=terrain.length;
      const x=state().position;
      move(index+n*Math.round((x-index)/n),horizon.initial);
      frame.focus({preventScroll:true});
    }
    if(key==='eye'&&origin){
      const disc=frame.querySelector('.eye');
      const target=disc.getBoundingClientRect();
      animate(disc,{
        translate:(origin.x+origin.width/2-target.x-target.width/2)+'px '+(origin.y+origin.height/2-target.y-target.height/2)+'px',
        scale:String(origin.width/target.width)
      },{translate:'0px 0px',scale:'1'},980);
    }
  }
  function enter(name,i=0,trigger){
    const below=frame;
    const data={name,position:i,level:horizon.initial};
    if(name==='strata') { data.name=name='land'; data.level=horizon.underground; }
    const markup=scenes[name](i);
    if(below) below.inert=true;
    frame=document.createElement('section');
    frame.className=({eye:'overview',whale:'ocean',moon:'night',sun:'day',vines:'forest'})[name]||name;
    frame.innerHTML=markup;
    EyeLettering.mount(frame,name);
    frame.tabIndex=-1;
    frame.setAttribute('aria-label',cycles.names[name]||'观察之眼');
    main.append(frame);
    stack.push({frame,data,trigger});
    discover(name);
    if(name==='land'){
      layStrata(frame);
      translate(data);
    }
    if(name==='sun') data.restore=solar(frame.querySelector('.sun'));
    cycles.mount(frame,name,go,reduce);
    if(!below){
      updateChart(true);
      return dawn(frame);
    }
    frame.focus({preventScroll:true});
    const [x,y]=plan.entrance[name];
    const start={transform:`translate(${x*100}%,${y*100}%)`};
    const end={transform:'translate(0,0)'};
    animate(below,{opacity:1},{opacity:0},470);
    below.style.opacity=0;
    if(trigger?.closest('.eye')&&['sun','moon','whale','ride'].includes(name)){
      // 从画中原物的位置展开，而非从统一的圆形遮罩进入。
      const [selector,ratio,turn]={
        sun:['.sun',.13,-80],moon:['.moon',.05,35],
        whale:['.whale',.15,-12],ride:['.cyclist',.046,0]
      }[name];
      const object=frame.querySelector(selector);
      // transform 中的百分比位移要在缩放之外计算。
      const source=name==='ride'?below.querySelector('.journey'):trigger;
      const a=source.getBoundingClientRect(), b=object.getBoundingClientRect();
      const dx=a.x+a.width/2-b.x-b.width/2, dy=a.y+a.height/2-b.y-b.height/2;
      const scale=below.querySelector('.eye').clientWidth*ratio/b.width;
      animate(frame,{opacity:0},{opacity:1},520);
      const base=getComputedStyle(object).transform;
      const offset=base==='none'?'':base;
      animate(object,{transform:`translate(${dx}px,${dy}px) ${offset} rotate(${turn}deg) scale(${scale})`},
        {transform:`translate(0px,0px) ${offset} rotate(0deg) scale(1)`},980,
        name==='whale'?'cubic-bezier(.42,.12,.26,1)':undefined);
      if(name==='whale'){
        frame.querySelector('.bubbles').animate(
          [{opacity:0},{opacity:0,offset:.73},{opacity:1}],{duration:reduce.matches?0:980});
      }
      if(name==='ride'){
        animate(frame.querySelector('.views'),{translate:'-43% 0'},{translate:'-50% 0'},1100);
      }
    }else if(trigger?.matches('[data-window], .planet, .winding, .visitor, .memory, [data-pull], .pearl, .wreck')){
      const a=trigger.getBoundingClientRect();
      const cx=a.x+a.width/2,cy=a.y+a.height/2;
      const circle=r=>'circle('+r+'px at '+cx+'px '+cy+'px)';
      animate(frame,{clipPath:circle(a.width*.44)},{clipPath:circle(Math.hypot(main.clientWidth,main.clientHeight))},970);
    } else if(name==='house'){
      const dest=frame.querySelector('.facade');
      const a=trigger.getBoundingClientRect(), b=dest.getBoundingClientRect();
      const dx=a.left+a.width/2-b.left-b.width/2, dy=a.top+a.height/2-b.top-b.height/2;
      animate(frame,{backgroundColor:'transparent',opacity:.3},{opacity:1});
      animate(dest,{translate:`${dx}px ${dy}px`,scale:String(a.width/b.width)},{translate:'0px 0px',scale:'1'});
    } else if(name==='land'){
      animate(frame,{opacity:0},{opacity:1},420);
      animate(frame.querySelector('.strip'),{translate:'0 18%'},{translate:'0 0'},810);
    } else animate(frame,start,end);
  }
  function leave(at=stack.length-2){
    if(stack.length<2)return;
    drag=null;
    const old=stack.pop();
    while(stack.length>at+1)stack.pop().frame.remove();
    frame=stack.at(-1).frame;
    frame.inert=false;
    stack.at(-1).data.restore?.();
    frame.style.opacity=1;
    old.frame.inert=true;
    const [x,y]=plan.entrance[old.data.name];
    animate(old.frame,{opacity:1},{opacity:0,transform:`translate(${x*70}%,${y*70}%)`},420).onfinish=()=>old.frame.remove();
    animate(frame,{opacity:0,scale:'.94'},{opacity:1,scale:'1'},480);
    updateChart();
    (frame.contains(old.trigger)?old.trigger:frame).focus({preventScroll:true});
  }
  main.addEventListener('click',e=>{
    if(!ProfileWorld.exploring())return;
    const b=e.target.closest('button');
    if(!b)return;
    if(b.matches('.crater'))return erupt(b);
    const d=b.dataset;
    if(d.go)go(d.go,b);
    if(d.window==='desert')go('land',b,2);
    else if(d.window)go(d.window,b);
    if(d.view!=null)go('land',b,Number(d.view));
  });
  // 滚轮沿长卷行进，连续滚动时从上一次的目标续走。
  main.addEventListener('wheel',e=>{
    if(!ProfileWorld.exploring()||state().name!=='land'||drag||e.ctrlKey||e.metaKey)return;
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(!delta)return;
    e.preventDefault();
    const pitch=frame.querySelector('.terrain').clientWidth;
    const unit=e.deltaMode===1?32:e.deltaMode===2?pitch:1;
    const data=state();
    move((data.target??data.position)+delta*unit*1.35/pitch,data.level,220);
  },{passive:false});
  main.addEventListener('pointerdown',e=>{
    if(state().name!=='land'||e.button!==0||!e.isPrimary||!frame.contains(e.target))return;
    const data=state();
    cancelAnimationFrame(data.motion);
    data.target=null;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,position:data.position,level:data.level,
      pitch:frame.querySelector('.terrain').getBoundingClientRect().width,time:e.timeStamp,speed:0};
  });
  main.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    if(!drag.axis){
      if(Math.hypot(x,y)<6)return;
      drag.axis=Math.abs(x)>Math.abs(y)?'x':'y';
      main.setPointerCapture(e.pointerId);
    }
    const data=state();
    if(drag.axis==='x'){
      const next=drag.position-x/drag.pitch;
      const v=(next-data.position)/Math.max(8,e.timeStamp-drag.time);
      drag.speed=.55*drag.speed+.45*v;
      drag.time=e.timeStamp;
      data.position=next;
    } else data.level=clamp(drag.level+y/main.clientHeight,horizon.high,horizon.low);
    translate(data);
  });
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.axis==='x'&&e.type==='pointerup'&&!reduce.matches&&e.timeStamp-drag.time<70){
      const coast=clamp(drag.speed*90,-.32,.32);
      move(state().position+coast,state().level,270);
    }
    drag=null;
  }
  main.addEventListener('pointerup',release);
  main.addEventListener('pointercancel',release);
  window.addEventListener('keydown',e=>{
    if(!ProfileWorld.exploring())return;
    if(e.key==='Escape')return leave();
    if(state().name!=='land'||!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const {position,target,level}=state();
    const x=target??position;
    const direction=(e.key==='ArrowRight')-(e.key==='ArrowLeft');
    const next=direction>0?Math.floor(x+.01)+1:Math.ceil(x-.01)-1;
    move(direction?next:position,level+.09*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
  });
  new ResizeObserver(resize).observe(main);
  resize();
  enter('eye');
})();
