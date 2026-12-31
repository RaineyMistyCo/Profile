// 文案与动作分开。未写的个人经历留空，不替作者讲述。
window.EyeLettering=(()=>{
  const interests=['机器人','计算机系统','游戏设计','人工智能'];
  const crossing=['四川大学','Sichuan University','匹兹堡大学','University of Pittsburgh'];
  const star='<i class="ink-star" aria-hidden="true"></i>';
  const fold= (style,title,body)=>`<div class="inscription ${style}">
    <button type="button" aria-expanded="false">${title}</button>
    <div class="fold" inert><div>${body}</div></div></div>`;
  const pages={
    eye:`<div class="signature">
      <h1><button type="button" aria-expanded="false">
        <span class="byline" lang="en">Tingxu Chen</span>
        <span class="pen-name" lang="en">Rainey <em>Misty</em></span>
      </button></h1>
      <div class="fold" inert><div>四川大学　·　匹兹堡大学<br><span lang="en">Computer Science</span></div></div>
    </div>`,
    land:fold('chapter','项目与实践','<span lang="en">RoboMaster　·　Capstone　·　Hackathon</span>'),
    sun:`<p class="inscription sun-type">${interests[0]}</p>`,
    moon:'<p class="inscription tidal-line">文学创作</p><p class="inscription submerged-line" lang="en">Rainey Misty</p>',
    whale:fold('echo','个人项目',
      '<span lang="en">GameCoach</span><br>英雄联盟选人和对局助手<br><span lang="en">Fineprint</span><br>保单与医疗账单核对'),
    vines:fold('leaves','万象之书','中文文字开放世界<br>从王都西门出发，用对话和行动续写故事。'),
    ride:`<p class="inscription crossing"></p>
      <p class="inscription schools">双学位经历 ${star} <span lang="en">Computer Science</span></p>`,
    house:`<div class="inscription windows-title"><button type="button" lang="en" aria-label="RaineyMisty & Co.，轮看六扇窗">RaineyMisty <em>&amp; Co.</em></button></div>`
  };
  const mod=(n,length)=>(n%length+length)%length;
  function write(node,value){
    if(node.textContent===value)return;
    node.textContent=value;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      node.getAnimations().forEach(a=>a.cancel());
      node.animate([{opacity:0,transform:'translateY(.32em)'},{opacity:1,transform:'none'}],{duration:390});
    }
  }
  function mount(frame,name){
    frame.insertAdjacentHTML('beforeend',pages[name]||'');
    const fold=frame.querySelector('.fold');
    if(fold){
      const trigger=frame.querySelector('[aria-expanded]');
      trigger.onclick=()=>{
        fold.inert=!fold.inert;
        trigger.setAttribute('aria-expanded',String(!fold.inert));
      };
    }
    if(name==='house') mountWindows(frame);
  }
  function mountWindows(frame){
    const windows=[...frame.querySelectorAll('[data-window]')];
    const title=frame.querySelector('.windows-title button');
    let pinned=-1;
    function preview(){
      const focused=windows.findIndex(el=>el.matches(':focus-visible'));
      const hovered=windows.findIndex(el=>el.matches(':hover,:active'));
      const index=focused>=0?focused:hovered>=0?hovered:pinned;
      windows.forEach((el,i)=>el.classList.toggle('show-view',i===index));
    }
    for(const el of windows){
      for(const event of ['pointerenter','pointerleave','focus','blur','pointerup']){
        el.addEventListener(event,preview);
      }
    }
    title.onclick=()=>{
      pinned=pinned===windows.length-1?-1:pinned+1;
      preview();
    };
  }
  function sunlight(frame,angle){
    write(frame.querySelector('.sun-type'),interests[mod(Math.round(angle*interests.length/(2*Math.PI)),interests.length)]);
  }
  function terrain(frame,level){
    const el=frame.querySelector('.chapter');
    el.inert=level<=.68;
    el.style.opacity=Math.min(1,Math.max(0,(level-.68)*10));
  }
  function bridge(frame,miles){
    const line=frame.querySelector('.crossing');
    const index=Math.floor(miles);
    const entry=crossing[mod(index,crossing.length)];
    if(line.textContent!==entry)line.textContent=entry;
    // 只在前后两幅景物之间显字。逆行时，原句仍留在原来的桥段。
    const offset=miles-index-.5;
    line.style.opacity=Math.max(0,Math.min(1,2.1-Math.abs(offset)*6));
    line.style.left=(50-offset*26)+'%';
  }
  return {mount,sunlight,terrain,bridge};
})();
