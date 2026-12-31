// 扉页与各幅画上的短题。长内容仍由图鉴负责。
window.EyeLettering=(()=>{
  const mark='<i aria-hidden="true" class="ink-star"></i>';
  const interests=['Game Design','Robotics','Computer Systems','AI'];
  const tide='我喜欢首尾相接的故事。';
  const pages={
    eye:`<div class="signature">
      <h1><a href="#biography" aria-label="Rainey Misty · Tingxu Chen 的个人资料">
        <span class="byline" lang="en">Tingxu Chen</span>
        <span class="pen-name" lang="en">Rainey <em>Misty</em></span>
      </a></h1>
      <p class="opening">我写代码，也写故事。</p>
    </div>`,
    land:`<p class="inscription projects" lang="en">RoboMaster ${mark} Capstone ${mark} Hackathon</p>`,
    sun:`<p class="inscription sun-type" lang="en"><a href="#interests">${interests[0]}</a></p>`,
    moon:`<p class="inscription tidal-line">${tide}</p>
      <p class="inscription submerged-line" aria-hidden="true">${tide}</p>`,
    ride:`<p class="inscription schools"><a href="#education">四川大学 ${mark} <span lang="en">University of Pittsburgh</span></a></p>`,
    clock:'<p class="inscription field" lang="en"><a href="#pittsburgh">Computer <br>Science</a></p>',
    house:'<p class="inscription address"><a href="https://github.com/RaineyMisty" lang="en"><small>GitHub</small>RaineyMisty ↗</a></p>',
    ark:'<p class="inscription farewell">谢谢你，走了这么远。</p>'
  };
  // 每四分之一圈换一项。反向转动也按同一组角度回到原词。
  function sunlight(frame,angle){
    const index=Math.round(angle*interests.length/(2*Math.PI));
    const word=interests[(index+interests.length)%interests.length];
    const link=frame.querySelector('.sun-type a');
    if(link.textContent===word)return;
    link.textContent=word;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      link.animate([{opacity:.35,translate:'0 .18em'},{opacity:1,translate:'0 0'}],{duration:360});
    }
  }
  return {inscription:name=>pages[name]||'',sunlight};
})();
