(() => {
  const plan = ProfileWorld.geometry.compositions;
  const art = EyePlates;
  const cycles = window.Cycles;
  const main = document.querySelector('main');
  const foot = document.querySelector('.scene-tip');
  const back = document.querySelector('#back');
  const home = document.querySelector('#home');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stack = [];
  const visited = new Set();
  const {terrain, horizon} = plan;
  function viewThrough(id) {
    switch(id){
      case 'eye': return '<svg viewBox="591 95 800 800"><image width="1585" height="992" href="assets/atlas/eye.png"/></svg>';
      case 'whale': return art.whale('window-whale');
      case 'vines': return art.vines();
      case 'desert': return art.dunes();
      default: return art.sky(id==='moon');
    }
  }
  let frame, size, drag;
  const state = () => stack.at(-1).data;
  const clamp = ProfileWorld.clamp;
  function eye() {
    const [w,h,x,y,d] = plan.eye.source;
    return `<div class="eye"><img alt="" src="assets/atlas/eye.png" style="width:${100*w/d}%;left:${50-100*x/d}%;top:${50-100*y/d}%">`+
      Object.entries(plan.eye.doors).map(([id,[title,x,y,w,h]],i)=>
        `<button data-go="${id}" aria-label="${title}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--wait:${i*1.07}s"></button>`).join('')+'</div><div class="chart"></div><div class="messenger"></div>';
  }
  function panes(full) {
    return '<div class="panes">'+plan.windows.map(([id,label])=>full?
      '<button aria-label="'+label+'" title="'+label+'" data-window="'+id+'">'+viewThrough(id)+'</button>':'<i></i>').join('')+'</div>';
  }
  function land(){
    const forest = Array.from({length:8},(_,i)=>
      `<img class="tree" draggable="false" alt="" src="assets/vegetation/tree.webp" style="left:${i*11}%;width:${21+Math.sin(i*17)*8}%">`).join('');
    const scenes = [art.volcano()+'<button class="crater" data-go="clock" aria-label="探入火山口"></button>',forest+'<button class="gate" data-go="vines" aria-label="进入森林"></button>',
      art.dunes()+'<button class="dune-sun" data-go="sun" aria-label="转动太阳"></button>',art.skyline()+'<button class="tower" data-go="house" aria-label="打开楼房">'+panes(false)+'</button>'];
    return '<div class="strip">'+scenes.map((scene,i)=>
      `<div class="coast" style="left:${100*i}%">${art.rocks()}<button class="winding" data-go="clock" aria-label="地下齿轮"></button><div class="ridge">${scene}</div></div>`).join('')+'</div>';
  }
  const scenes = {
    eye, land, house:()=>'<div class="facade">'+panes(true)+'</div>',
    ...cycles.scenes, ark:()=>SkyWhale.scene(visited)
  };
  function resize(){
    size = plan.fit(main.clientWidth,main.clientHeight);
    for(const [key,v] of Object.entries(size)) main.style.setProperty('--'+key,v+'px');
  }
  function controls(){
    const {name,index} = state();
    home.hidden = back.hidden = name==='eye';
    if(name==='eye'){
      frame.querySelector('.chart').innerHTML=cycles.chart(visited);
      if(visited.size>=3)frame.querySelector('.messenger').innerHTML=SkyWhale.invitation();
    }
    const hints={eye:visited.size?'':'轻触画里的光',house:'穿过一扇窗',sun:'轻点起转 · 沿圆弧拖动',
      moon:'牵着月亮上下走',ride:'横拖 · 顺行或逆行',clock:'拨一拨星轨',vines:'试着拉下一盏灯',ark:'拖动天空，越过云层'};
    const tips=['横拖换景 · 竖拖地平线','点树冠进入','点太阳','点红楼'];
    foot.innerHTML=name==='land'?
      `<button data-step="-1" aria-label="上一景">←</button>${terrain[index]} · ${tips[index]}<button data-step="1" aria-label="下一景">→</button>`:
      hints[name]||'';
    foot.hidden=!foot.innerHTML;
    if(!foot.hidden)foot.getAnimations().forEach(animation=>animation.currentTime=0);
  }
  // The strip travels in either direction. Only reposition scenery outside the viewport.
  function translate(data, smooth=false){
    const strip=frame.querySelector('.strip');
    const n=terrain.length;
    for (const [i,tile] of [...strip.children].entries()){
      const slot=i+n*Math.round((data.position-i)/n);
      tile.style.left=100*slot+'%';
      tile.inert=i!==data.index;
    }
    strip.style.transition=smooth&&!reduce.matches?'transform .55s cubic-bezier(.2,.8,.2,1)':'none';
    strip.style.transform='translate('+(-100*data.position)+'%,'+(data.level*100)+'%)';
  }
  function move(index,level){
    const data=state();
    data.position+=index-data.index;
    data.index=(index+terrain.length)%terrain.length;
    data.level=clamp(level,horizon.high,horizon.low);
    translate(data,true);
    controls();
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
      const delta=index-state().index;
      move(state().index+(Math.abs(delta)>n/2?delta-Math.sign(delta)*n:delta),horizon.initial);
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
    const data={name,index:i,position:i,level:horizon.initial};
    if(name==='strata') { data.name=name='land'; data.level=horizon.underground; }
    if(below) below.inert=true;
    frame=document.createElement('section');
    frame.className=({eye:'overview',whale:'ocean',moon:'night',sun:'day',vines:'forest'})[name]||name;
    frame.innerHTML=scenes[name](i);
    frame.tabIndex=-1;
    frame.setAttribute('aria-label',cycles.names[name]||'观察之眼');
    main.append(frame);
    stack.push({frame,data,trigger});
    if(name!=='eye'&&name!=='ark')visited.add(name);
    if(name==='land') translate(data);
    if(name==='sun') solar(frame.querySelector('.sun'));
    cycles.mount(frame,name,go,reduce);
    controls();
    if(!below)return;
    frame.focus({preventScroll:true});
    const [x,y]=plan.entrance[name];
    const start={transform:`translate(${x*100}%,${y*100}%)`};
    const end={transform:'translate(0,0)'};
    animate(below,{opacity:1},{opacity:0},470);
    below.style.opacity=0;
    if(trigger?.matches('[data-window], .planet, .winding, .crater, .visitor, .memory, [data-pull], .pearl, .wreck')){
      const a=trigger.getBoundingClientRect();
      const cx=a.x+a.width/2,cy=a.y+a.height/2;
      const circle=r=>'circle('+r+'px at '+cx+'px '+cy+'px)';
      animate(frame,{clipPath:circle(a.width*.44)},{clipPath:circle(Math.hypot(main.clientWidth,main.clientHeight))},970);
    } else if(name==='house'){
      const dest=frame.firstElementChild;
      const a=trigger.getBoundingClientRect(), b=dest.getBoundingClientRect();
      const dx=a.left+a.width/2-b.left-b.width/2, dy=a.top+a.height/2-b.top-b.height/2;
      animate(frame,{backgroundColor:'transparent',opacity:.3},{opacity:1});
      animate(dest,{translate:`${dx}px ${dy}px`,scale:String(a.width/b.width)},{translate:'0px 0px',scale:'1'});
    } else if(name==='land'){
      animate(frame,{opacity:0},{opacity:1},420);
      animate(frame.querySelector('.coast:not([inert]) .ridge'),{translate:'0 115%'},{translate:'0 0'},970);
      animate(frame.querySelector('.coast:not([inert])'),{translate:'0 90%'},{translate:'0 0'},620);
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
    controls();
    (frame.contains(old.trigger)?old.trigger:frame).focus({preventScroll:true});
  }
  back.onclick=()=>leave();
  home.onclick=()=>leave(0);
  document.addEventListener('click',e=>{
    if(!ProfileWorld.exploring())return;
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.go)go(d.go,b);
    if(d.window==='desert')go('land',b,2);
    else if(d.window)go(d.window,b);
    if(d.view!=null)go('land',b,Number(d.view));
    if(d.step)move(state().index+Number(d.step),state().level);
  });
  main.addEventListener('pointerdown',e=>{
    if(state().name!=='land'||e.button!==0||!e.isPrimary)return;
    if(!frame.contains(e.target))return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,...state()};
  });
  main.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    if(!drag.axis){
      if(Math.hypot(x,y)<6)return;
      drag.axis=Math.abs(x)>Math.abs(y)?'x':'y';
      main.setPointerCapture(e.pointerId);
    }
    if(drag.axis==='x') {
      drag.offset=clamp(-x/main.clientWidth,-1,1);
      translate({...drag,position:drag.position+drag.offset});
    } else {
      state().level=clamp(drag.level+y/main.clientHeight,horizon.high,horizon.low);
      translate(state());
    }
  });
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    const delta=Math.abs(drag.offset)>.12?Math.sign(drag.offset):0;
    move(drag.index+delta,state().level);
    drag=null;
  }
  main.addEventListener('pointerup',release);
  main.addEventListener('pointercancel',release);
  window.addEventListener('keydown',e=>{
    if(!ProfileWorld.exploring())return;
    if(e.key==='Escape')return leave();
    if(state().name!=='land'||!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const {index,level}=state();
    move(index+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),level+.09*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
  });
  new ResizeObserver(resize).observe(main);
  resize();
  enter('eye');
})();
