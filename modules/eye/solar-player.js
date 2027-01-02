// 所有场景共用同一条音轨。每轮随机抽完七首，回退时沿实际播放历史走。
window.SolarPlayer=(()=>{
  const tracks=[
    {title:'Runaway',artist:'AURORA',src:'aurora-runaway.m4a'},
    {title:'June',artist:'Cocoon',src:'cocoon-june.m4a'},
    {title:'Love and Science',artist:'Sam Reynolds',src:'sam-reynolds-love-and-science.mp3'},
    {title:'Whiskey and Morphine',artist:'Alexander Jean',src:'alexander-jean-whiskey-and-morphine.m4a'},
    {title:'Shotgun Rider',artist:'Tim McGraw',src:'tim-mcgraw-shotgun-rider.m4a'},
    {title:'Castle on the Hill',artist:'Ed Sheeran',src:'ed-sheeran-castle-on-the-hill.m4a'},
    {title:'You Are My Life',artist:'Michael Jackson',src:'michael-jackson-you-are-my-life.m4a'}
  ];
  const audio=new Audio();
  const bag=[],history=[],forward=[];
  let index=-1,signal='',signalIndex=-1;
  function draw(){
    if(!bag.length)tracks.forEach((_,i)=>bag.push(i));
    let slot=Math.floor(Math.random()*bag.length);
    if(bag[slot]===index)slot=(slot+1)%bag.length;
    return bag.splice(slot,1)[0];
  }
  function step(direction){
    if(direction<0&&history.length){
      forward.push(index);
      select(history.pop());
    }else{
      history.push(index);
      if(history.length>100)history.shift();
      select(forward.pop()??draw());
    }
  }
  // 读取当前播放位置两侧的频谱帧，插值后交给日轮。每字节存两个频段。
  function spectrum(levels){
    if(!window.SolarSpectrum||audio.paused||audio.readyState<2)return levels.fill(0);
    if(signalIndex!==index){
      signal=atob(window.SolarSpectrum[tracks[index].src]||'');
      signalIndex=index;
    }
    const t=audio.currentTime*20,offset=Math.floor(t)*9,f=t%1;
    for(let i=0;i<18;i++){
      const pos=offset+(i>>1),shift=i%2?0:4;
      const a=signal.charCodeAt(pos)>>shift&15,b=signal.charCodeAt(pos+9)>>shift&15;
      levels[i]=(a+(b-a)*f)/15;
    }
  }
  const active=()=>document.querySelector('.day:not([inert]) .solar-music');
  // 地图、阅读页和其他画面共用背景混音。进出日轮只改变声音，不重载曲目。
  const ambient=.16,foreground=.8;
  let context,gain,shelf,fade,focused=false,started=false;
  audio.volume=ambient;
  function mix(){
    const box=active();
    const inside=!!box&&!box.closest('[inert]');
    if(inside===focused)return;
    focused=inside;
    const target=inside?foreground:ambient;
    if(gain){
      gain.gain.setTargetAtTime(target,context.currentTime,.32);
      shelf.gain.setTargetAtTime(inside?0:-6,context.currentTime,.4);
    }else{
      clearInterval(fade);
      const start=performance.now(),from=audio.volume;
      fade=setInterval(()=>{
        const t=Math.min(1,(performance.now()-start)/1250);
        audio.volume=from+(target-from)*t*t*(3-2*t);
        if(t===1)clearInterval(fade);
      },30);
    }
  }
  // 本地 file: 的媒体接入 Web Audio 会静音，直接使用原生音量淡入淡出。
  function connect(){
    if(context||location.protocol==='file:'||!window.AudioContext)return;
    try{
      context=new AudioContext();
      const level=context.createGain(),tone=context.createBiquadFilter();
      level.gain.value=audio.volume;
      tone.type='highshelf';
      tone.frequency.value=2600;
      tone.gain.value=focused?0:-6;
      context.createMediaElementSource(audio).connect(tone).connect(level).connect(context.destination);
      clearInterval(fade);
      gain=level;
      shelf=tone;
      audio.volume=1;
    }catch{
      context?.close();
      context=null;
    }
  }
  const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  const skip=icon('M5 5L16 12L5 19Z M17 5H19V19H17Z');
  const playIcon=icon('M6 3L21 12L6 21Z'),pauseIcon=icon('M5 4H10V20H5Z M14 4H19V20H14Z');
  function progress(){
    const box=active();
    if(!box)return;
    const range=box.querySelector('input');
    const duration=Number.isFinite(audio.duration)?audio.duration:0;
    range.disabled=!duration;
    range.max=duration||1;
    range.value=audio.currentTime;
    range.style.setProperty('--played',100*range.value/range.max+'%');
    const stamp=time(audio.currentTime)+' / '+time(duration);
    range.setAttribute('aria-valuetext',stamp);
    box.querySelector('output').textContent=stamp;
  }
  function paint(){
    const box=active();
    if(!box)return;
    const track=tracks[index],playing=!audio.paused;
    const title=box.querySelector('.sun-type'),toggle=box.querySelector('.listen');
    const action=playing?'暂停':'播放';
    title.setAttribute('aria-label',track.title+' · '+track.artist+'，播放控制');
    const singer=box.querySelector('.singer');
    Array.from(title.children).forEach((line,i)=>{
      const hidden=String(i!==index);
      if(line.getAttribute('aria-hidden')!==hidden){
        line.setAttribute('aria-hidden',hidden);
        singer.children[i].setAttribute('aria-hidden',hidden);
      }
    });
    toggle.setAttribute('aria-label',action);
    toggle.innerHTML=playing?pauseIcon:playIcon;
    box.classList.toggle('playing',playing);
    box.querySelector('.solar-error').textContent=audio.error?'播放失败，点击重试':'';
    progress();
  }
  function play(){
    if(context?.state==='suspended')context.resume().catch(()=>{});
    if(!audio.src||audio.error)audio.src='assets/music/'+tracks[index].src;
    audio.play().catch(paint);
  }
  function select(n){
    if(index!==n){
      const resume=!audio.paused||audio.ended;
      index=n;
      if(audio.src){
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
      if(resume)play();
    }
    paint();
  }
  function enter(){
    mix();
    if(!started&&audio.paused)play();
    paint();
  }
  function mount(frame){
    if(!document.querySelector('script[data-spectrum]')){
      const script=document.createElement('script');
      script.dataset.spectrum='';
      script.src='assets/music/spectrum.js?v=7fccba11cb';
      document.head.append(script);
    }
    const box=frame.querySelector('.solar-music');
    box.insertAdjacentHTML('beforeend',`
      <div class="solar-error" role="status"></div>
      <div class="solar-tools" inert><div class="solar-transport">
        <button type="button" aria-label="上一首">${skip}</button>
        <button type="button" class="listen" aria-label="播放">${playIcon}</button>
        <button type="button" aria-label="下一首">${skip}</button>
      </div>
      <div class="solar-seek">
        <input type="range" min="0" step="0.1" value="0" disabled aria-label="播放进度">
        <output aria-live="off"></output>
      </div></div>`);
    const [prev,toggle,next]=box.querySelectorAll('.solar-transport button');
    prev.onclick=()=>step(-1);
    next.onclick=()=>step(1);
    const title=box.querySelector('.sun-type'),tools=box.querySelector('.solar-tools');
    function reveal(open){
      tools.inert=!open;
      title.setAttribute('aria-expanded',String(open));
    }
    reveal(false);
    box.onpointerenter=e=>{if(e.pointerType==='mouse')reveal(true);};
    box.onpointerleave=e=>{if(e.pointerType==='mouse'&&!box.matches(':has(:focus-visible)'))reveal(false);};
    box.onfocusout=e=>{if(!box.contains(e.relatedTarget))reveal(false);};
    frame.addEventListener('pointerdown',e=>{if(!box.contains(e.target))reveal(false);});
    box.onkeydown=e=>{
      if(e.key==='Escape'&&!tools.inert){
        e.stopPropagation();
        title.focus();
        reveal(false);
      }
    };
    toggle.onclick=()=>audio.paused?play():audio.pause();
    title.onclick=e=>{
      if(e.pointerType==='mouse'&&!tools.inert)toggle.click();
      else reveal(tools.inert);
    };
    box.querySelector('.singer').onclick=()=>title.click();
    box.querySelector('input').oninput=e=>{
      audio.currentTime=e.target.valueAsNumber;
      progress();
    };
    enter();
  }
  audio.onplaying=()=>{started=true;};
  audio.onplay=audio.onpause=audio.onerror=paint;
  audio.ontimeupdate=audio.ondurationchange=progress;
  audio.onended=()=>step(1);
  new MutationObserver(mix).observe(document.querySelector('[data-atlas]'),{
    attributes:true,attributeFilter:['inert'],subtree:true
  });
  // 无交互播放被浏览器拒绝时，在第一次有效手势中重试，尊重之后的主动暂停。
  function unlock(e){
    if(!e.isTrusted||e.type==='keydown'&&e.repeat)return;
    connect();
    if(context?.state==='suspended')context.resume().catch(()=>{});
    if(!started&&audio.paused)play();
    document.removeEventListener('click',unlock,true);
    document.removeEventListener('keydown',unlock,true);
  }
  document.addEventListener('click',unlock,true);
  document.addEventListener('keydown',unlock,true);
  index=draw();
  play();
  return {tracks,mount,enter,spectrum,get playing(){return !audio.paused;},get index(){return index;}};
})();
