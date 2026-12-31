// 文案与动作分开。未写的个人经历留空，不替作者讲述。
window.EyeLettering=(()=>{
  const hours=['日中','日昳','晡时','日入','黄昏','人定','夜半','鸡鸣','平旦','日出','食时','隅中'];
  const chapters=[
    ['火山','山口的一点火，落进了林子。'],
    ['萤林','风一吹，满树的萤火就散成了沙。'],
    ['沙海','沙丘背后，有一扇窗还亮着。'],
    ['灯火','隔着窗，又看见那座火山。']
  ];
  const crossing=[
    '过了火山，桥下的水还是温的。',
    '林子很静，只听得见车轮。',
    '沙海里没有水，桥却还在往前。',
    '城里最后一盏灯，远看像一点火。'
  ];
  const views={whale:'深海',vines:'萤林',sun:'日轮',moon:'潮汐',eye:'原点',desert:'沙海'};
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
    land:fold('chapter',chapters[0][0],chapters[0][1]),
    sun:`<p class="inscription sun-type">${hours[0]}</p>`,
    moon:'<p class="inscription tidal-line">海上生明月</p><p class="inscription submerged-line">天涯共此时</p>',
    whale:fold('echo','海里有一头鲸','鲸的眼里，有一片海。'),
    ride:`<p class="inscription crossing"></p>
      <p class="inscription schools">四川大学 ${star} <span lang="en">University of Pittsburgh</span></p>`,
    clock:`<p class="inscription stars-title">七星</p><p class="inscription zenith"></p>`,
    house:`<div class="inscription windows-title"><button type="button" aria-label="窗外，轮看六扇窗">窗外</button></div>`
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
      write(title,index<0?'窗外':views[windows[index].dataset.window]);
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
  function starDial(frame){
    const labels=[...frame.querySelectorAll('.planet')].map(el=>el.getAttribute('aria-label'));
    const zenith=frame.querySelector('.zenith');
    return angle=>write(zenith,labels[mod(Math.round(-angle*labels.length/(2*Math.PI)),labels.length)]);
  }
  function sunlight(frame,angle){
    write(frame.querySelector('.sun-type'),hours[mod(Math.round(angle*hours.length/(2*Math.PI)),hours.length)]);
  }
  function terrain(frame,position,level){
    const el=frame.querySelector('.chapter');
    const [title,line]=chapters[mod(Math.round(position),chapters.length)];
    write(el.querySelector('button'),title);
    write(el.querySelector('.fold div'),line);
    el.inert=level<=.68;
    el.style.opacity=Math.min(1,Math.max(0,(level-.68)*10));
  }
  function bridge(frame,miles){
    const line=frame.querySelector('.crossing');
    const index=Math.floor(miles);
    if(line.textContent!==crossing[mod(index,crossing.length)])line.textContent=crossing[mod(index,crossing.length)];
    // 只在前后两幅景物之间显字。逆行时，原句仍留在原来的桥段。
    const offset=miles-index-.5;
    line.style.opacity=Math.max(0,Math.min(1,2.1-Math.abs(offset)*6));
    line.style.left=(50-offset*26)+'%';
  }
  return {mount,sunlight,terrain,bridge,starDial};
})();
