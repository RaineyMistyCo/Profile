// 日轮和所有场景共用同一条音轨。访客第一次点播放时才请求音乐。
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
  let index=0;
  const active=()=>document.querySelector('.day:not([inert]) .solar-music');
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
    Array.from(title.children).forEach((line,i)=>line.setAttribute('aria-hidden',String(i!==index)));
    toggle.setAttribute('aria-label',action);
    toggle.innerHTML=playing?pauseIcon:playIcon;
    box.classList.toggle('playing',playing);
    box.querySelector('.singer').textContent=audio.error?'播放失败，点击重试':track.artist;
    progress();
  }
  function play(){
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
  function mount(frame,step){
    const box=frame.querySelector('.solar-music');
    box.insertAdjacentHTML('beforeend',`
      <div class="singer" aria-live="polite"></div>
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
    box.addEventListener('advance',next.onclick);
  }
  audio.onplay=audio.onpause=audio.onerror=paint;
  audio.ontimeupdate=audio.ondurationchange=progress;
  audio.onended=()=>{
    const box=active();
    if(box)box.dispatchEvent(new Event('advance'));
    else select((index+1)%tracks.length);
  };
  return {tracks,mount,select,get index(){return index;}};
})();
