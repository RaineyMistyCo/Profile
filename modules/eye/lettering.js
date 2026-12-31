// 只在这里编排样稿，交互按场景与序号运行。
window.EyeLettering=(()=>{
  const numerals='一二三四五六七八';
  const series=(count,make)=>Array.from({length:count},(_,i)=>make(numerals[i],i));
  // 全角试排稿。每一项对应一份独立内容，同一份文字的动画副本不重复计数。
  const headings=series(6,n=>'占位标题'+n);
  const passage=[
    '这里暂放一段文字，供排版时参考。',
    '这段文字用于确认行距和阅读节奏。',
    '此处暂放一段正文，方便核对字数。',
    '这一行用来检查文字两侧的空白处。',
    '这是一段排版样稿，正文仍待补充。',
    '最后一行留在这里，方便检查末尾。'
  ];
  const copy={
    name:['Full Name','Name','Here'],
    intro:passage.slice(0,2),
    land:series(4,(n,i)=>[headings[i],passage.slice(i,i+3).join('')]),
    subtitles:series(4,n=>'第'+n+'组副标题'),
    between:series(4,n=>'这是第'+n+'段过渡文字，暂时放在两幅画之间。'+passage[0]+passage[1]+passage[2]),
    leaves:series(2,n=>['竖排标题'+n,'这是第'+n+'页的首列占位文字。','第二列沿着竖向顺序来阅读。']),
    dial:series(7,n=>['标题第'+n,'第'+n+'行占位文字']),
    sun:series(4,n=>'第'+n+'组占位标题'),
    lunar:{
      intro:['占位标题一',passage.slice(0,2).join('')],
      sky:['占位标题二',passage.slice(0,4).join('')],
      sea:['占位标题三',passage.slice(2).join('')],
      pair:['上题占位','下题占位']
    },
    whale:['标题占位',passage.slice(0,5).join('')],
    house:['标题占位',...headings.slice(0,6)],
    captions:[passage.join('')+'这里再留一行，检查段落的收尾。',...series(6,(n,i)=>passage[i]+passage[(i+1)%6])],
    ending:['占位','样稿']
  };
  const cycle=(a,n)=>a[(n%a.length+a.length)%a.length];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const lines=values=>values.map(v=>`<span>${v}</span>`).join('');
  const fold=(style,[title,...body])=>`<div class="inscription reveal ${style}">
    <button type="button" aria-expanded="false">${title}</button>
    ${style==='chapter'?'<div class="subhead" aria-hidden="true"></div>':''}
    <div class="fold" inert><div>${lines(body)}</div></div></div>`;
  const letters=s=>Array.from(s,(c,i)=>`<i style="--i:${i}">${c}</i>`).join('');
  const pages={
    eye:`<div class="signature reveal">
      <h1><button type="button" aria-expanded="false">
        <span class="byline" lang="en">${copy.name[0]}</span>
        <span class="pen-name" lang="en">${copy.name[1]} <em>${copy.name[2]}</em></span>
      </button></h1>
      <div class="fold" inert><div>${lines(copy.intro)}</div></div>
    </div>`,
    land:fold('chapter',copy.land[0])+'<p class="inscription interval"></p>',
    vines:copy.leaves.map((page,i)=>fold('leaves page-'+i,page)).join(''),
    clock:['titles','verses'].map((side,index)=>`<div class="inscription lyrics ${side}" tabindex="0">
      ${copy.dial.map(pair=>`<span>${pair[index]}</span>`).join('')}</div>`).join(''),
    sun:`<div class="inscription sun-type">${lines(copy.sun)}</div>`,
    ark:`<p class="inscription ending day-note">${copy.ending[0]}</p><p class="inscription ending night-note">${copy.ending[1]}</p>`,
    moon:Object.entries(copy.lunar).map(([key,[title,body]])=>{
      const pair=key==='pair';
      return `<div class="lunar-page" data-page="${key}" aria-hidden="true">
        <div class="inscription lunar-block ${key==='sea'?'under':''}">
          <div class="lunar-heading">${letters(title)}</div>
          ${pair?'':'<p class="lunar-copy">'+body+'</p>'}
        </div>
        ${pair?`<div class="inscription lunar-block under"><div class="lunar-heading">${letters(body)}</div></div>`:''}
      </div>`;
    }).join(''),
    whale:fold('echo',copy.whale),
    ride:`<button type="button" class="inscription crossing" aria-label="换一段思绪"><span class="thought-title"></span><span class="thought-body" aria-live="polite"></span></button><p class="inscription undertow"></p>`,
    house:`<div class="inscription windows-title"><button type="button">${copy.house[0]}</button><span>${copy.captions[0]}</span></div>`
  };
  function reveal(box){
    const button=box.querySelector('button'),body=box.querySelector('.fold');
    let pinned=false, hovering=false;
    function show(open){
      open=open||box.classList.contains('pulled');
      body.inert=!open;
      button.setAttribute('aria-expanded',String(open));
    }
    if(box.classList.contains('chapter')){
      box.addEventListener('pullchange',()=>show(pinned||hovering));
    }
    box.onpointerenter=e=>{
      if(e.pointerType==='mouse'){
        hovering=true;
        show(true);
      }
    };
    box.onpointerleave=()=>{
      hovering=false;
      if(!pinned)show(false);
    };
    button.onclick=()=>{
      pinned=!pinned;
      show(pinned||hovering);
    };
    button.onblur=()=>{pinned=false;if(!hovering)show(false);};
  }
  function mount(frame,name){
    frame.insertAdjacentHTML('beforeend',pages[name]||'');
    frame.querySelectorAll('.reveal').forEach(reveal);
    if(name==='house')mountWindows(frame);
    if(name==='whale')lightBubbles(frame);
    if(name==='sun')sunlight(frame,0);
    if(name==='ride')frame.querySelector('.diver').before(frame.querySelector('.undertow'));
  }
  function lightBubbles(frame){
    const title=frame.querySelector('.echo button');
    title.innerHTML=letters(copy.whale[0]);
    const bubbles=frame.querySelector('.bubbles');
    bubbles.addEventListener('animationiteration',e=>{
      if(frame.inert||e.animationName!=='breathe'||!e.target.matches('i:nth-child(3n)'))return;
      const glyph=title.children[[...bubbles.children].indexOf(e.target)%title.children.length];
      if(!glyph||!glyph.getClientRects().length)return;
      const to=glyph.getBoundingClientRect(),from=e.target.getBoundingClientRect();
      const x=to.left+to.width/2-from.left,y=to.bottom-from.top;
      const glint=document.createElement('span');
      glint.className='ink-bubble';
      bubbles.append(glint);
      glint.style.left=e.target.style.left;
      glint.style.top=e.target.style.top;
      glint.animate([
        {opacity:0,transform:'scale(.45)'},
        {opacity:.7,transform:`translate(${x*.45}px,${y*.5-18}px)`},
        {opacity:0,transform:`translate(${x}px,${y}px) scale(1.25)`}
      ],1700).onfinish=()=>glint.remove();
      glyph.animate([{textShadow:'0 0 2px transparent'},{textShadow:'0 0 9px #fff,0 0 18px #a8eaff',color:'#fff'},{textShadow:'0 0 2px transparent'}],{delay:1250,duration:1250});
    });
  }
  function mountWindows(frame){
    const windows=[...frame.querySelectorAll('[data-window]')];
    const box=frame.querySelector('.windows-title');
    const title=box.querySelector('button');
    // 地景落在建筑背后，避免窗外预览的坡脚悬空。
    const facade=frame.querySelector('.facade');
    const scenery=frame.querySelectorAll('.prospect:is([data-scene=vines],[data-scene=desert])');
    facade.before(...scenery);
    let pinned=-1;
    function preview(){
      const focused=windows.findIndex(el=>el.matches(':focus-visible'));
      const hovered=windows.findIndex(el=>el.matches(':hover,:active'));
      const index=focused>=0?focused:hovered>=0?hovered:pinned;
      windows.forEach((el,i)=>el.classList.toggle('show-view',i===index));
      const view=windows[index]?.dataset.window||'';
      if(box.dataset.view===view)return;
      box.dataset.view=view;
      scenery.forEach(el=>el.classList.toggle('show-view',el.dataset.scene===view));
      title.textContent=copy.house[index+1];
      const caption=box.querySelector('span');
      caption.textContent=copy.captions[index+1];
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        caption.getAnimations().forEach(a=>a.cancel());
        caption.animate([{opacity:0,translate:'0 .6em'},{opacity:1,translate:'0 0'}],
          {duration:480,delay:180,fill:'backwards'});
      }
    }
    for(const el of windows){
      for(const event of ['pointerenter','pointerleave','focus','blur','pointerup'])el.addEventListener(event,preview);
    }
    title.onclick=()=>{
      pinned=pinned===windows.length-1?-1:pinned+1;
      preview();
    };
  }
  // 角度按整圈折返，换行发生在圆弧背面。
  function displacement(index,phase,count){
    const d=index+phase;
    return d-count*Math.round(d/count);
  }
  function lyrics(frame){
    const columns=[...frame.querySelectorAll('.lyrics')].map(el=>[...el.children]);
    return spin=>{
      const count=copy.dial.length;
      for(let i=0;i<count;i++){
        const d=displacement(i,spin*count/(2*Math.PI),count);
        const angle=d*.43, distance=Math.abs(d);
        const y=Math.sin(angle)*2.55;
        const bend=1-Math.cos(angle);
        for(const [side,column] of columns.entries()){
          const row=column[i];
          row.style.setProperty('--row',side?y:-y);
          row.style.setProperty('--bend',bend);
          row.style.opacity=clamp(1-distance*.325)**1.35;
          row.style.scale=1-.13*distance;
        }
      }
    };
  }
  function sunlight(frame,angle,settled=false){
    const spans=frame.querySelector('.sun-type').children;
    const phase=angle*spans.length/(2*Math.PI);
    for(let i=0;i<spans.length;i++){
      const d=displacement(i,settled?Math.round(phase):phase,spans.length);
      const x=Math.sign(d)*Math.abs(d)**2;
      spans[i].style.transition=settled?'rotate .42s,opacity .35s':'none';
      spans[i].style.rotate=Math.max(-1,Math.min(1,x))*33+'deg';
      spans[i].style.opacity=clamp(1-Math.abs(x)*2);
    }
  }
  function terrain(frame,position,level){
    const n=Math.round(position),d=position-n;
    const surface=clamp((level-.63)*8);
    const chapter=frame.querySelector('.chapter');
    const pulled=level>ProfileWorld.geometry.compositions.horizon.initial+.025;
    if(chapter.classList.contains('pulled')!==pulled){
      chapter.classList.toggle('pulled',pulled);
      chapter.querySelector('.subhead').setAttribute('aria-hidden',String(!pulled));
      chapter.dispatchEvent(new Event('pullchange'));
    }
    const gap=frame.querySelector('.interval');
    const paragraph=cycle(copy.between,Math.floor(position));
    if(gap.textContent!==paragraph)gap.textContent=paragraph;
    gap.style.left=(50-(position-Math.floor(position)-.5)*24)+'%';
    gap.style.opacity=surface*clamp((Math.abs(d)-.23)*7);
    const [title,...body]=cycle(copy.land,n);
    if(chapter.dataset.slot!==title){
      chapter.dataset.slot=title;
      chapter.querySelector('.subhead').textContent=cycle(copy.subtitles,n);
      chapter.querySelector('button').textContent=title;
      chapter.querySelector('.fold div').innerHTML=lines(body);
    }
    chapter.inert=surface<.15||Math.abs(d)>.25;
    chapter.style.opacity=surface*clamp(1.6-7*Math.abs(d));
    chapter.style.setProperty('--parallax',-d*21+'cqw');
    chapter.style.setProperty('--rise',Math.max(-1,(level-.84)*40)+'cqh');
  }
  function bridge(frame,reduce){
    const line=frame.querySelector('.crossing'),water=frame.querySelector('.undertow');
    const title=line.querySelector('.thought-title'),body=line.querySelector('.thought-body');
    const {themes,next}=BridgeThoughts;
    let active,offset=0,speed=.00003;
    function change(){
      const theme=cycle(themes,active);
      const text=next(theme);
      line.classList.toggle('moonlit',cycle([false,true,true,false],active));
      title.textContent=theme.title;
      body.textContent=text;
      line.setAttribute('aria-label',theme.title+'，'+text+' 换一段思绪');
      // 留给整段约每秒五字的时间，点击后按剩余路程重新计时。
      speed=Math.max(.06,.26-Math.max(-.26,offset))/(3500+text.length*200);
    }
    line.onclick=()=>{
      if(active==null||line.inert)return;
      change();
      if(!reduce.matches){
        body.getAnimations().forEach(a=>a.cancel());
        body.animate([{opacity:0,translate:'0 .45em'},{opacity:1,translate:'0 0'}],{duration:480,easing:'ease-out'});
      }
    };
    return miles=>{
      const index=Math.floor(miles);
      offset=miles-index-.5;
      const visibility=clamp((.36-Math.abs(offset))*10);
      if(visibility===0)active=null;
      else if(active!==index){
        active=index;
        change();
      }
      line.style.opacity=visibility;
      frame.style.setProperty('--recession',clamp((.46-Math.abs(offset))*5));
      if(line.inert!==(visibility<.96))line.inert=visibility<.96;
      frame.style.setProperty('--reading-space',visibility);
      const near=Math.round(miles),drift=miles-near;
      const text=cycle(themes,near).water;
      if(water.textContent!==text)water.innerHTML=text.split(/(?<=，)/).map(part=>`<span>${letters(part)}</span>`).join('');
      water.style.setProperty('--drift',drift);
      water.style.opacity=clamp(2.2-10*Math.abs(drift));
      return .000055+(speed-.000055)*visibility;
    };
  }
  return {mount,sunlight,terrain,bridge,lyrics};
})();
