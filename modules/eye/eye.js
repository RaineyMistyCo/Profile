(() => {
  const plan = ProfileWorld.geometry.compositions;
  const art = EyePlates;
  const cycles = window.Cycles;
  const main = document.querySelector('main');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stack = [];
  const visited = new Set();
  const {terrain, horizon} = plan;
  function viewThrough(id) {
    switch(id){
      case 'eye': return '<svg viewBox="591 95 800 800"><image width="1585" height="992" href="assets/atlas/eye.png"/></svg>';
      case 'whale': return art.whale(true);
      case 'vines': return art.vines(true);
      case 'desert': return art.dunes();
      default: return art.sky(id==='moon');
    }
  }
  let frame, size, drag;
  const state = () => stack.at(-1).data;
  const clamp = ProfileWorld.clamp;
  // 让同一张画的几圈绕共同的轴心合拢。按钮留在原位，入场时就可以点。
  function assemble(section){
    if(reduce.matches)return;
    const print=section.querySelector('.imprint');
    const layers=[[-46,0,26],[68,25.9,43],[-92,42.9,72]];
    const pieces=layers.map(([,inner,outer])=>{
      const piece=print.cloneNode(true);
      piece.classList.add('turning');
      piece.style.maskImage=`radial-gradient(circle closest-side, transparent ${inner*2}%, black ${inner*2}% ${outer*2}%, transparent ${outer*2}%)`;
      print.before(piece);
      return piece;
    });
    print.style.visibility='hidden';
    const motions=pieces.map((piece,i)=>animate(piece,
      {rotate:layers[i][0]+'deg',scale:String(.81+i*.07),opacity:0},
      {rotate:'0deg',scale:'1',opacity:1},800+i*185));
    motions.forEach(a=>a.effect.updateTiming({fill:'forwards'}));
    Promise.allSettled(motions.map(a=>a.finished)).then(()=>{
      print.style.visibility='';
      pieces.forEach(piece=>piece.remove());
    });
  }
  function eye() {
    const [w,h,x,y,d] = plan.eye.source;
    return `<div class="eye"><div class="imprint"><img alt="" src="assets/atlas/eye.png" style="width:${100*w/d}%;left:${50-100*x/d}%;top:${50-100*y/d}%">
      <svg aria-hidden="true" style="position:absolute;pointer-events:none" viewBox="${x-d/2} ${y-d/2} ${d} ${d}">
        <path fill="#fff5e8" d="M828 508L829 498L841 484L851 483L860 501L860 507.5Z"/>
        <g class="journey"><svg x="826" y="476" width="37" height="32.2">${EyeRider.drawing()}</svg></g>
        <g class="embers">${motes(1121,365,7,'#c33e12')}</g>
        <g class="breath">${motes(876,618,5,'#f9f2d7')}</g>
        <g class="sunbeams" transform="translate(990 194)" stroke="#bf5811">
          ${Array.from({length:36},(_,i)=>`<path transform="rotate(${10*i})" d="M0 -56v-${i%3?5:13}"/>`).join('')}
        </g>
        <path class="moonshine" fill="#f6cb82" d="M1126 177A21 21 0 1 0 1144 209A19 19 0 0 1 1126 177Z"/>
        <svg x="1108" y="641" width="108" height="108" viewBox="1108 641 108 108">
          <image class="cog-turn" width="1585" height="992" href="assets/atlas/eye.png"/>
        </svg>
      </svg></div>`+
      Object.entries(plan.eye.doors).map(([id,[title,x,y,w,h]])=>
        `<button data-go="${id}" aria-label="${title}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('')+'</div><div class="chart"></div><div class="messenger"></div>';
  }
  function motes(x,y,n,color){
    return Array.from({length:n},(_,i)=>
      `<circle cx="${x+Math.sin(4*i)*8}" cy="${y}" r="${1.4+i%3*.65}" fill="${color}"
        style="--lag:-${i*.71}s;--wind:${8+i*4}px"/>`).join('');
  }
  function panes(full) {
    return art.masonry()+'<div class="panes">'+plan.windows.map(([id,label])=>full?
      `<button aria-label="${label}" data-window="${id}" data-print="${id}">${viewThrough(id)}</button>`:
      `<i data-print="${id}">${viewThrough(id)}</i>`).join('')+'</div>';
  }
  // 地层沿长卷铺两次，交界处逐渐放平横向采样，再让同一条起伏线穿过去。
  // 只在画稿加载后绘一次，拖动时整层平移，不逐帧重绘。
  function paintStrata(section){
    const source=new Image();
    source.onload=()=>{
      if(!section.isConnected)return;
      const {naturalWidth:w,naturalHeight:h}=source;
      section.querySelectorAll('.outcrop canvas').forEach((canvas,i)=>{
        const ctx=canvas.getContext('2d');
        // 两端各多画 1.25%，消除非整数缩放时的细线。
        const width=1920, bleed=24;
        canvas.width=width+2*bleed;
        const height=canvas.height=880;
        const edge=t=>t<.12 ? t*t/.24 : t-.06;
        const project=t=>(t<.5?edge(t):.88-edge(1-t))/.88;
        for(let col=-bleed;col<width+bleed;col++){
          const t=(col+.5)/width;
          const u=project(t);
          const sx=(.12+.8*(i?1-u:u))*w-.5;
          const angle=Math.PI*(i+t);
          const wave=.056*Math.sin(3*angle)+.027*Math.sin(8*angle);
          ctx.drawImage(source,sx,(.09+wave)*h,1,.82*h,col+bleed,0,1,height);
        }
      });
      section.querySelector('.strip').classList.add('printed');
    };
    source.src='assets/etchings/strata.webp';
  }
  function land(){
    const scenes = [
      art.volcano()+'<button class="crater" data-go="clock" aria-label="探入火山口"></button>',
      art.woods()+'<button class="gate" data-go="vines" aria-label="进入森林"></button>',
      art.dunes()+'<button class="dune-sun" data-go="sun" aria-label="转动太阳"></button>',
      art.skyline()+'<button class="tower" data-go="house" aria-label="打开楼房">'+panes(false)+'</button>'
    ];
    const ground=`<div class="outcrop"><canvas aria-hidden="true"></canvas><button class="winding" data-go="clock" aria-label="地下齿轮">${art.gear()}</button></div>`;
    const belt=scenes.map((scene,i)=>`<div class="coast">
      <div class="ridge">${scene}</div>
      <div class="bluffs">${art.rocks(i===1||i===2)}</div>
      ${i%2?'':ground}
    </div>`).join('');
    return art.orbits()+`<div class="strip">
      <div class="hinterland">${art.hills().repeat(5)}</div>
      <div class="terrain">${belt}</div>
    </div>`;
  }
  const scenes = {
    eye, land, house:()=>art.orbits()+'<div class="foothills">'+art.hills()+'</div><div class="facade">'+panes(true)+'</div>',
    ...cycles.scenes, ark:()=>SkyWhale.scene(visited)
  };
  function resize(){
    size = plan.fit(main.clientWidth,main.clientHeight);
    for(const [key,v] of Object.entries(size)) main.style.setProperty('--'+key,v+'px');
  }
  function updateChart(){
    if(state().name!=='eye')return;
    frame.querySelector('.chart').innerHTML=cycles.chart(visited);
    if(visited.size>=3)frame.querySelector('.messenger').innerHTML=SkyWhale.invitation();
  }
  // 坐标以相邻地标的间距为单位。地标走完四段，远山恰好走完一对镜像。
  function translate(data){
    const {position,level}=data;
    const strip=frame.querySelector('.strip');
    const track=strip.querySelector('.terrain');
    const n=terrain.length;
    strip.style.transform=`translateY(${level*100}%)`;
    const phase=position-n*Math.round(position/n);
    track.style.transform=`translateX(${-phase*100}%)`;
    strip.querySelector('.hinterland').style.transform=`translateX(${-phase*2/n*100}%)`;
    for(const [i,tile] of [...track.children].entries()){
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
  function animate(el, from, to, duration=770){
    return el.animate([from,to],{duration:reduce.matches?0:duration,easing:'cubic-bezier(.22,.78,.18,1)'});
  }
  function solar(button){
    const disc=button.querySelector('svg');
    let angle=0, speed=0, last=0, raf, hold;
    const turn=delta=>{
      angle=(angle+delta)%(2*Math.PI);
      disc.style.rotate=angle+'rad';
      button.parentElement.style.setProperty('--twilight',.5-.5*Math.cos(angle));
    };
    function tick(time){
      if(!button.isConnected || button.closest('[inert]'))return;
      const dt=clamp(time-last,0,48);
      last=time;
      turn(speed*dt);
      speed*=Math.exp(-dt/940);
      if(Math.abs(speed)>.00004)raf=requestAnimationFrame(tick);
      else speed=0;
    }
    function spin(velocity){
      cancelAnimationFrame(raf);
      speed=clamp(velocity,-.012,.012);
      if(reduce.matches){
        turn(Math.sign(speed)*Math.PI/8);
        speed=0;
        return;
      }
      last=performance.now();
      raf=requestAnimationFrame(tick);
    }
    function bearing(e){
      const r=button.getBoundingClientRect();
      return Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2);
    }
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      cancelAnimationFrame(raf);
      button.setPointerCapture(e.pointerId);
      hold={id:e.pointerId,x:e.clientX,y:e.clientY,a:bearing(e),time:e.timeStamp};
    };
    button.onpointermove=e=>{
      if(hold?.id!==e.pointerId)return;
      if(!hold.moved && Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<5)return;
      const a=bearing(e);
      const diff=a-hold.a;
      const delta=Math.atan2(Math.sin(diff),Math.cos(diff));
      const v=delta/Math.max(6,e.timeStamp-hold.time);
      speed=hold.moved ? .55*speed+.45*v : v;
      turn(delta);
      Object.assign(hold,{a,time:e.timeStamp,moved:true});
    };
    button.onpointerup=e=>{
      if(hold?.id!==e.pointerId)return;
      if(!hold.moved)spin(speed+.0036);
      else if(!reduce.matches && e.timeStamp-hold.time<95)spin(speed);
      else speed=0;
      hold=null;
    };
    button.onpointercancel=()=>{hold=null;speed=0;};
    button.onclick=e=>{if(!e.detail)spin(speed+.0036);};
    button.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        spin(e.key==='ArrowLeft'?-.0036:.0036);
      }
    };
  }
  // Closing a loop returns to the original frame. No scene occurs twice on the trail.
  function go(name,trigger,index){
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
    frame.tabIndex=-1;
    frame.setAttribute('aria-label',cycles.names[name]||'观察之眼');
    main.append(frame);
    stack.push({frame,data,trigger});
    if(name!=='eye'&&name!=='ark')visited.add(name);
    if(name==='land'){
      paintStrata(frame);
      translate(data);
    }
    if(name==='sun') solar(frame.querySelector('.sun'));
    cycles.mount(frame,name,go,reduce);
    updateChart();
    if(!below)return assemble(frame);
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
      const source=name==='ride'?below.querySelector('.imprint:not(.turning) .journey'):trigger;
      const a=source.getBoundingClientRect(), b=object.getBoundingClientRect();
      const dx=a.x+a.width/2-b.x-b.width/2, dy=a.y+a.height/2-b.y-b.height/2;
      const scale=below.querySelector('.eye').clientWidth*ratio/b.width;
      animate(frame,{opacity:0},{opacity:1},520);
      const base=getComputedStyle(object).transform;
      const offset=base==='none'?'':base;
      animate(object,{transform:`translate(${dx}px,${dy}px) ${offset} rotate(${turn}deg) scale(${scale})`},
        {transform:`translate(0px,0px) ${offset} rotate(0deg) scale(1)`},980);
      if(name==='ride'){
        animate(frame.querySelector('.viaduct'),{scale:'0.1 1'},{scale:'1 1'},880);
        animate(frame.querySelector('.views'),{translate:'-33% 0'},{translate:'-50% 0'},1100);
      }
    }else if(trigger?.matches('[data-window], .planet, .winding, .crater, .visitor, .memory, [data-pull], .pearl, .wreck')){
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
      animate(frame.querySelector('.strip'),{translate:'0 90%'},{translate:'0 0'},940);
    } else animate(frame,start,end);
  }
  function leave(at=stack.length-2){
    if(stack.length<2)return;
    drag=null;
    const old=stack.pop();
    while(stack.length>at+1)stack.pop().frame.remove();
    frame=stack.at(-1).frame;
    frame.inert=false;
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
    const d=b.dataset;
    if(d.go)go(d.go,b);
    if(d.window==='desert')go('land',b,2);
    else if(d.window)go(d.window,b);
    if(d.view!=null)go('land',b,Number(d.view));
  });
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
