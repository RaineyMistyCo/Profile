// src 填入有权公开播放的音频路径或直链，留空时只展示歌名。
window.SolarPlayer=(()=>{
  const tracks=[
    {title:'Runaway',artist:'AURORA',src:''},
    {title:'June',artist:'Cocoon',src:'assets/music/cocoon-june.m4a'},
    {title:'Love and Science',artist:'Sam Reynolds',src:'assets/music/sam-reynolds-love-and-science.mp3'},
    {title:'Whiskey and Morphine',artist:'Alexander Jean',src:''},
    {title:'Shotgun Rider',artist:'Tim McGraw',src:''},
    {title:'Castle on the Hill',artist:'Ed Sheeran',src:''},
    {title:'You Are My Life',artist:'Michael Jackson',src:'assets/music/michael-jackson-you-are-my-life.m4a'}
  ];
  // 只用一个音频实例，场景出栈时音乐仍然继续。
  const audio=new Audio();
  let index=0;
  function paint(){
    const track=tracks[index];
    document.querySelectorAll('.day .sun-type').forEach(button=>{
      button.disabled=!track.src;
      button.setAttribute('aria-label',track.title+' · '+track.artist);
      button.setAttribute('aria-pressed',String(!audio.paused));
      Array.from(button.children).forEach((line,i)=>line.setAttribute('aria-hidden',String(i!==index)));
    });
  }
  function play(){
    if(!tracks[index].src)return;
    if(!audio.src || audio.error)audio.src=tracks[index].src;
    audio.play().catch(paint);
  }
  function select(n){
    if(index!==n){
      const resume=!audio.paused;
      if(audio.src){
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
      index=n;
      if(resume)play();
    }
    paint();
  }
  function mount(frame){
    frame.querySelector('.sun-type').onclick=()=>audio.paused?play():audio.pause();
  }
  audio.onplay=audio.onpause=audio.onerror=audio.onended=paint;
  return {tracks,mount,select,get index(){return index;}};
})();
