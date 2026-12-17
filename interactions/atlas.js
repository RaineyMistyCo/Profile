(() => {
  const $ = s => document.querySelector(s)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const directory = $('#directory')
  const input = directory.querySelector('input')
  const local = location.protocol === 'file:'
  // Keep directory URLs on HTTP, including deployments under a path prefix.
  if (local) for (const a of document.links) {
    if (a.protocol === 'file:' && a.pathname.endsWith('/')) {
      const url = new URL(a.href)
      url.pathname += 'index.html'
      a.href = url.href
    }
  }
  $('#openIndex').onclick = () => { directory.showModal(); input.focus() }
  $('#dismiss').onclick = () => directory.close()
  directory.onclick = e => { if(e.clientX < directory.getBoundingClientRect().left) directory.close() }
  input.oninput = () => {
    const links = directory.querySelectorAll('nav a')
    const term=input.value.trim().toLowerCase()
    for (const a of links) a.hidden = term
      ? !(a.textContent + a.dataset.keywords).toLowerCase().includes(term)
      : a.hasAttribute('data-secondary')
    directory.querySelector('p').hidden = [...links].some(a => !a.hidden)
  }
  input.onkeydown = e => { if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); directory.close() }
    if (e.key === 'Enter' && !e.isComposing) directory.querySelector('nav a:not([hidden])')?.click()
  }
  const view = $('#viewport')
  if (!view) return
  function legacy() {
    if (/^#(biography|education|technical-skills|experience(-[123])?|resume|interests|social-links|achievements)$/.test(location.hash)) location.replace('street.html'+location.hash)
  }
  legacy()
  addEventListener('hashchange',legacy)
  const pins = [...document.querySelectorAll('.pin')]
  const plate = $('#plate'), peek = $('#peek')
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v))
  const portrait = matchMedia('(max-aspect-ratio: 11/10)')
  let width,height,w,h,x,y,z,baseY,active,timer,frame
  function clear(){
    active?.classList.remove('active')
    active = null
    peek.hidden = true
    clearTimeout(timer)
  }
  function draw(){
    clear()
    x = clamp(x,width-w*z,0)
    y = clamp(y,height-h*z,baseY*z)
    if(portrait.matches && z===1) $('.title').style.left=(width/2-x)+'px'
    plate.style.transform = 'translate('+x+'px,'+y+'px) scale('+z+')'
    plate.style.setProperty('--inverse',1/z)
    for (const pin of pins) {
      const px = parseFloat(pin.style.left)*w*z/100+x
      pin.classList.toggle('clipped',px<pin.offsetWidth/2 || px>width-pin.offsetWidth/2)
    }
    $('output').textContent = Math.round(z*100)+'%'
    $('#minus').disabled = z<=1
    $('#plus').disabled = z>=3
  }
  function fit(){
    width=view.clientWidth; height=view.clientHeight
    baseY=portrait.matches ? Math.min(height*.32,258) : 0
    h=height-baseY; w=portrait.matches ? Math.max(width,h*1.48,640) : width
    if (portrait.matches && width>=700) w=Math.min(w,(width-110)/.74)
    // On tablets keep all seven tickets visible if the plate fits with its empty margin cropped.
    x=width>=.74*w+100 ? clamp(width/2-.55*w,width-w,0) : Math.min((width-w)*.5,width-55-w*.69)
    if (width>=.74*w+100) x=Math.min(x,width-50-w*.91)
    y=baseY; z=1
    plate.style.width=w+'px'; plate.style.height=h+'px'
    $('.title').style.left=portrait.matches ? (width/2-x)+'px' : ''
    $('.title').style.top=portrait.matches ? -baseY/2+'px' : ''
    draw()
  }
  new ResizeObserver(fit).observe(view)
  fit()
  function zoom(value,cx=width/2,cy=height/2){
    const next = clamp(value,1,3)
    x=cx-(cx-x)*next/z; y=cy-(cy-y)*next/z
    z=next
    draw()
  }
  $('#reset').onclick = fit
  $('#plus').onclick = () => zoom(z+.25)
  $('#minus').onclick = () => zoom(z-.25)
  view.addEventListener('wheel', e => {
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault()
    zoom(z*Math.exp(-clamp(e.deltaY,-120,120)*.002),e.clientX,e.clientY-view.getBoundingClientRect().top)
  },{passive:false})
  const fingers = new Map()
  let moved=false, origin
  const gesture=()=>{
    const [a,b=a]=fingers.values()
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
  }
  view.onpointerdown = e => {
    if(e.button!==0 || fingers.size===2) return
    if(!fingers.size) { moved=false; origin=[e.clientX,e.clientY] }
    fingers.set(e.pointerId,[e.clientX,e.clientY])
  }
  view.onpointermove = e => {
    if(!fingers.has(e.pointerId))return
    if(!moved && fingers.size===1 && Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<6)return
    moved=true
    view.setPointerCapture(e.pointerId)
    view.classList.add('dragging')
    const [a,b,d]=gesture()
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    const [c,f,r]=gesture()
    x+=c-a;y+=f-b
    zoom(d?z*r/d:z,c,f-view.getBoundingClientRect().top)
  }
  const stop = e => {
    // A touch beginning on a link may transfer its implicit capture to the viewport.
    if(e.type==='lostpointercapture' && e.target!==view)return
    fingers.delete(e.pointerId)
    if(!fingers.size) view.classList.remove('dragging')
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) window.addEventListener(type,stop)
  view.addEventListener('click',e=>{if(moved && e.detail){e.stopPropagation();e.preventDefault()}},true)
  const labels = $('#labels')
  labels.setAttribute('aria-pressed',true)
  labels.onclick = () => labels.setAttribute('aria-pressed',!plate.classList.toggle('bare'))
  function preview(pin){
    if(fingers.size)return
    clear()
    active=pin
    pin.classList.add('active')
    timer=setTimeout(()=>{
      const b=pin.getBoundingClientRect(),top=view.getBoundingClientRect().top
      peek.replaceChildren(pin.querySelector('template').content.cloneNode(true))
      peek.hidden=false
      peek.style.left=clamp(b.left+(b.width-peek.offsetWidth)/2,6,width-peek.offsetWidth-6)+'px'
      peek.style.top=(b.bottom-top+peek.offsetHeight+20>height ? b.top-top-peek.offsetHeight-10:b.bottom-top+10)+'px'
    },300)
  }
  for(const pin of document.querySelectorAll('.pin')){
    pin.onpointerenter=e=>{if(e.pointerType==='mouse')preview(pin)}
    pin.onpointerleave=pin.onblur=clear
    pin.onfocus=()=>{
      if(!pin.matches(':focus-visible'))return
      const b=pin.getBoundingClientRect(),t=view.getBoundingClientRect().top
      x+=clamp(b.left,12,width-b.width-12)-b.left
      y+=clamp(b.top-t,12,height-b.height-12)-(b.top-t)
      view.scrollLeft=view.scrollTop=0
      draw()
      preview(pin)
    }
    pin.onclick=e=>{
      if(reduced.matches || e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
      e.preventDefault()
      clear()
      const b=pin.getBoundingClientRect()
      if(frame)frame.cancel()
      frame=view.animate([{transform:'scale(1)'},{transform:'scale(1.55)',opacity:.1}],{
        duration:400,easing:'cubic-bezier(.5,0,.65,1)',fill:'forwards'})
      view.style.transformOrigin=(b.left+b.width/2)+'px '+(b.top-view.getBoundingClientRect().top)+'px'
      frame.onfinish=()=>location.assign(pin.href)
    }
  }
  addEventListener('pageshow',()=>{frame?.cancel();clear()})
  const motion=$('#motion')
  function pause(value){
    plate.classList.toggle('paused',value)
    motion.setAttribute('aria-pressed',value)
    motion.title=value?'播放动态':'暂停动态'
    motion.setAttribute('aria-label',motion.title)
  }
  motion.onclick=()=>pause(!plate.classList.contains('paused'))
  function synchronize(){motion.disabled=reduced.matches;pause(reduced.matches)}
  reduced.onchange=synchronize
  synchronize()
  function tick(){
    const date=new Date(),hours=date.getHours()
    $('time').textContent=date.toTimeString().slice(0,8)
    $('.clock').classList.toggle('night',hours<6||hours>=18)
    plate.style.setProperty('--light',.5-.5*Math.cos(hours*Math.PI/12))
  }
  tick();setInterval(tick,1000)
  // Synthesized sea breeze with a slow tide. No autoplay or external media.
  let sound
  const audio=$('#audio')
  audio.setAttribute('aria-pressed',false)
  audio.onclick=async()=>{
    if(!sound){
      sound=new AudioContext()
      const buffer=sound.createBuffer(1,sound.sampleRate*6,sound.sampleRate)
      const data=buffer.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      const source=sound.createBufferSource(),filter=sound.createBiquadFilter()
      source.buffer=buffer;source.loop=true;filter.frequency.value=570
      const gain=sound.createGain(),wave=sound.createOscillator(),depth=sound.createGain()
      gain.gain.value=.15;wave.frequency.value=.125;depth.gain.value=.095
      wave.connect(depth).connect(gain.gain)
      source.connect(filter).connect(gain).connect(sound.destination)
      wave.start();source.start()
    }
    if(audio.getAttribute('aria-pressed')==='true') await sound.suspend()
    else await sound.resume()
    audio.setAttribute('aria-pressed',sound.state==='running')
  }
})()
