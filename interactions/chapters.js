(() => {
  const $ = selector => document.querySelector(selector)
  const entries = [...document.querySelectorAll('[data-entry]')]
  function read(){
    const current = entries.find(e=>e.dataset.entry===location.hash.slice(1)) || entries[0]
    if(!current)return
    for(const item of entries)item.hidden=item!==current
    for(const link of document.querySelectorAll('.chapter a[href^="#"]')){
      if(link.hash.slice(1)===current.dataset.entry)link.setAttribute('aria-current','true')
      else link.removeAttribute('aria-current')
    }
  }
  read()
  addEventListener('hashchange',read)

  if($('.lab')){
    const sliders=[...document.querySelectorAll('.lab input')]
    function compute(){
      const [a,b]=sliders.map(input=>{
        input.nextElementSibling.value=input.value+'°'
        return input.value*Math.PI/180
      })
      const x=90*Math.cos(a),y=90*Math.sin(a)
      const u=x+60*Math.cos(a+b),v=y+60*Math.sin(a+b)
      $('#links').setAttribute('d',`M0 0 L${x} ${y} L${u} ${v}`)
      for(const [joint,cx,cy] of [['#elbow',x,y],['#tip',u,v]]){
        $(joint).setAttribute('cx',cx)
        $(joint).setAttribute('cy',cy)
      }
      $('#xy').value=`X = ${u.toFixed(1)}　 Y = ${v.toFixed(1)}　 R = ${Math.hypot(u,v).toFixed(1)}`
    }
    sliders.forEach(s=>s.oninput=compute)
    compute()
  }
  const earth=$('#earth'),land=$('#land')
  if(earth){
    let x=0,y=0,z=1,start
    const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
    function paint(){
      x=clamp(x,earth.clientWidth*(1-z),0)
      y=clamp(y,earth.clientHeight*(1-z),0)
      land.style.transform=`translate(${x}px,${y}px) scale(${z})`
      land.style.setProperty('--inverse',1/z)
    }
    function zoom(value,cx=earth.clientWidth/2,cy=earth.clientHeight/2){
      const next=clamp(value,1,8)
      x=cx-(cx-x)*next/z;y=cy-(cy-y)*next/z;z=next
      paint()
    }
    const [plus,minus,reset]=earth.querySelectorAll('button')
    plus.onclick=()=>zoom(z*1.5)
    minus.onclick=()=>zoom(z/1.5)
    reset.onclick=()=>zoom(1)
    earth.onwheel=e=>{
      if(e.ctrlKey||e.metaKey)return
      e.preventDefault()
      const b=earth.getBoundingClientRect()
      zoom(z*Math.exp(-e.deltaY*.002),e.clientX-b.left,e.clientY-b.top)
    }
    earth.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||e.target.closest('button,a'))return
      start=[e.clientX-x,e.clientY-y]
      earth.setPointerCapture(e.pointerId)
    }
    earth.onpointermove=e=>{
      if(!start||!e.isPrimary)return
      x=e.clientX-start[0];y=e.clientY-start[1];paint()
    }
    earth.onlostpointercapture=()=>start=null
    function focus(){
      const pin=land.querySelector('[aria-current]')
      x=earth.clientWidth*(.5-parseFloat(pin.style.left)*z/100)
      y=earth.clientHeight*(.5-parseFloat(pin.style.top)*z/100)
      paint()
    }
    addEventListener('hashchange',focus)
    new ResizeObserver(focus).observe(earth)
    for(const a of document.querySelectorAll('.globe .tabs a'))a.onclick=()=>{if(a.hash===location.hash)focus()}
  }
  if($('#plan')){
    const plans=[
      ['贴身眩晕 → 夹子','等蕾欧娜贴近并眩晕目标，凯特琳把夹子放到敌人脚下。距离过远时，先走近再布置退路上的夹子。'],
      ['锁定目标 → 短距离爆发','蕾欧娜先手命中后，卢锡安用技能穿插普攻。保留位移应对反打，避免两人同时冲出兵线。'],
      ['突进 → 封住退路','蕾欧娜近身时，金克丝在敌人后方排开嚼火者手雷。提前确认金克丝可以跟上这段距离。'],
      ['强化普攻 → 减速后瞄准','娜美先强化凯特琳的普攻，借减速提高水泡命中的机会。等控制成立再接夹子。'],
      ['强化 → 快速换血','卢锡安准备上前时，娜美给出强化。技能与普攻打完立刻回撤，把水泡留给追击者。'],
      ['远程消耗 → 拦截','用带强化的火箭普攻施加减速，再尝试水泡。若敌方还有突进，保留手雷保护自己。'],
      ['禁锢 → 延长控制','莫甘娜的禁锢命中后，凯特琳再放夹子。别在兵线挡住弹道时提前交掉两个技能。'],
      ['护盾 → 主动换血','预判对手的控制，给上前的卢锡安套盾。莫甘娜留住禁锢，优先瞄准前来反打的人。'],
      ['禁锢 → 手雷接力','金克丝把手雷放到被禁锢的目标脚下。控制结束前保持攻击距离，避免追进视野盲区。']
    ]
    function plan(){
      const [title,body]=plans[3*$('#support').selectedIndex+$('#marksman').selectedIndex]
      $('#plan').innerHTML=`<h3>${title}</h3><p>${body}</p>`
    }
    $('#support').onchange=$('#marksman').onchange=plan
    plan()
  }
  if($('.cosmos')){
    const canvas=document.createElement('canvas')
    canvas.id='stars'
    $('.chapter').prepend(canvas)
    const ctx=canvas.getContext('2d')
    canvas.width=1600;canvas.height=1100
    for(let i=0;i<900;i++){
      ctx.beginPath()
      ctx.arc(Math.random()*1600,Math.random()*1100,Math.random()*1.7,0,Math.PI*2)
      ctx.fillStyle='rgba(255,240,220,'+Math.random()*.8+')'
      ctx.fill()
    }
  }
})()
