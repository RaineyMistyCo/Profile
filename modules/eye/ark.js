// 远游后，散落的星光在原点相遇。
window.SkyWhale = (() => {
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const pin=(x,y,r,c)=>`<path transform="translate(${x} ${y}) scale(${r})" fill="${c}" d="M0 -1 Q.09 -.1 .9 0 Q.1 .1 0 1 Q-.09 .1 -.9 0 Q-.1 -.1 0 -1"/>`;
  const stars={
    moon:[40,40,5], ride:[57,77,6], clock:[89,76,5], land:[140,46,6],
    sun:[190,41,5], whale:[186,66,11], house:[167,91,5], vines:[92,122,6]
  };
  const pairs=[['moon','ride'],['ride','clock'],['clock','land'],['land','sun'],
    ['land','house'],['sun','whale'],['whale','house'],['clock','vines']];
  const outline=`<g class="silhouette" fill="none" stroke="#93613a">
      <path pathLength="1" stroke-width=".9" d="M11 97 Q34 75 56 77 Q30 56 38 38 Q60 64 89 74 C131 48 173 12 218 57 Q240 87 163 94 Q132 99 88 125 L108 88 L56 86Z"/>
      <path d="M13 95 57 77 M190 41 220 68 167 91 121 88 92 122 108 86 89 76" stroke-dasharray="2 4"/>
      <path d="M20 127 Q72 56 193 22" stroke="#c29b66" stroke-width=".6"/></g>
      ${[[13,95,4],[220,68,5],[121,88,4],[108,86,4],[181,18,8],[90,39,5]].map(p=>pin(...p,'#b46628')).join('')}`;

  function invitation(frame,visited,complete,fresh,reduce){
    const host=frame.querySelector('.messenger');
    // 初遇深海时，之前走过的地方也一起投向夜空。往后只飞来本次新得的星。
    const moving=fresh.has('whale')?visited:fresh;
    const lines=pairs.filter(([a,b])=>visited.has(a)&&visited.has(b)).map(([a,b])=>{
      const [x,y]=stars[a], [u,v]=stars[b];
      const added=moving.has(a)||moving.has(b);
      return `<path class="${added?'joining':''}" d="M${x} ${y}L${u} ${v}"/>`;
    }).join('');
    const points=Object.entries(stars).filter(([id])=>visited.has(id)).map(([id,pos])=>
      `<g data-star="${id}">${pin(...pos,id==='whale'?'#cc7825':'#b46628')}</g>`).join('');
    const sky=`<svg aria-hidden="true" viewBox="0 0 240 150">
      <g stroke="#93613a" stroke-dasharray="2 4" fill="none">${lines}</g>
      ${complete?outline:'<g fill="#b48555"><circle cx="90" cy="39" r="1.5"/><circle cx="121" cy="88" r="1.2"/><circle cx="181" cy="18" r="1.5"/></g>'}
      ${points}</svg>`;
    host.innerHTML=complete?
      `<button data-go="ark" class="constellation visitor" aria-label="跟着星群飞往鲸背上的世界">${sky}</button>`:
      `<div class="constellation" aria-hidden="true">${sky}</div>`;
    // 指到圆周上的一颗星时，星图里对应的光点也回应一下。
    for(const button of frame.querySelectorAll('.memory')){
      const point=host.querySelector(`[data-star="${button.dataset.go}"]`);
      const highlight=()=>point.classList.toggle('lit',button.matches(':hover,:focus-visible'));
      button.onpointerenter=button.onpointerleave=button.onfocus=button.onblur=highlight;
    }
    if(reduce||!moving.size)return;
    const svg=host.querySelector('svg');
    const inverse=svg.getScreenCTM()?.inverse();
    if(!inverse)return;
    let delay=520;
    for(const id of moving){
      const source=frame.querySelector(`.memory[data-go="${id}"]`).getBoundingClientRect();
      const origin=new DOMPoint(source.x+source.width/2,source.y+source.height/2).matrixTransform(inverse);
      const [x,y]=stars[id], dx=origin.x-x, dy=origin.y-y;
      svg.querySelector(`[data-star="${id}"]`).animate([
        {translate:`${dx}px ${dy}px`,opacity:0},
        {translate:`${dx*.53}px ${dy*.53-28}px`,opacity:1,offset:.44},
        {translate:'0px 0px',opacity:1}
      ],{duration:860,delay,easing:'cubic-bezier(.35,0,.22,1)',fill:'backwards'});
      delay+=90;
    }
    for(const el of svg.querySelectorAll('.joining,.silhouette,:scope > path')){
      el.animate({opacity:[0,1]},{duration:620,delay:delay+520,fill:'backwards'});
    }
    svg.querySelector('.silhouette path')?.animate(
      {strokeDasharray:['0 1','1 1']},{duration:1250,delay:delay+520,fill:'backwards'});
  }
  function scene(){
    const art=EyePlates;
    return `<div class="vault">${many(138,i=>`<i style="left:${i*173%101}%;top:${i*113%97}%;--s:${i%6?2:4}px;animation-delay:-${i*.7}s"></i>`)}</div>
      <button class="skycoin sunset" data-go="sun" aria-label="日轮">${art.sky(false)}</button>
      <button class="skycoin moonrise" data-go="moon" aria-label="月亮">${art.sky(true)}</button>
      <div class="cloudbank">${art.hills()}${art.hills()}</div>
      <div class="island">
        <button data-view="0" aria-label="山河" class="peak">${art.volcano()}</button>
        <button class="hamlet" data-go="house" aria-label="灯火">${art.skyline(true)}</button>
        <button data-go="vines" class="wood" aria-label="萤林">${art.woods()}</button>
        <div class="ark-body">${art.whale(true)}</div>
        <button data-go="eye" class="ark-eye" aria-label="重回圆中"><img src="assets/atlas/eye.png" alt="" draggable="false"></button>
      </div>`;
  }
  return {invitation,scene};
})();
