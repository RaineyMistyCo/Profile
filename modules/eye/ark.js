// 远游后，散落的星光在原点相遇。
window.SkyWhale = (() => {
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const pin=(x,y,r,c)=>`<path transform="translate(${x} ${y}) scale(${r})" fill="${c}" d="M0 -1 Q.09 -.1 .9 0 Q.1 .1 0 1 Q-.09 .1 -.9 0 Q-.1 -.1 0 -1"/>`;
  function invitation(){
    const points=[[13,95],[57,77],[40,40],[89,76],[140,46],[190,41],[220,68],[167,91],[121,88],[92,122],[108,86]];
    return `<button data-go="ark" class="visitor" aria-label="跟着星群飞走">
      <svg aria-hidden="true" viewBox="0 0 240 150">
      <g fill="none" stroke="#93613a"><path stroke-width=".9" d="M11 97 Q34 75 56 77 Q30 56 38 38 Q60 64 89 74 C131 48 173 12 218 57 Q240 87 163 94 Q132 99 88 125 L108 88 L56 86Z"/>
      <path d="M13 95 57 77 40 40 M57 77 89 76 140 46 190 41 220 68 167 91 121 88 92 122 108 86 89 76 M140 46 167 91" stroke-dasharray="2 4"/>
      <path d="M20 127 Q72 56 193 22" stroke="#c29b66" stroke-width=".6"/></g>
      ${points.map(([x,y],i)=>pin(x,y,[4,6,5,5,6,5,5,6,4,6,4][i],'#b46628')).join('')}
      ${pin(186,66,11,'#cc7825')}${pin(181,18,8,'#a65f29')}${pin(90,39,5,'#c49552')}
      </svg></button>`;
  }
  function scene(visited){
    const art=EyePlates;
    const mountain=visited.has('land')?art.volcano():art.dunes(false);
    return `<div class="vault">${many(138,i=>`<i style="left:${i*173%101}%;top:${i*113%97}%;--s:${i%6?2:4}px;animation-delay:-${i*.7}s"></i>`)}</div>
      <button class="skycoin sunset" data-go="sun" aria-label="日轮">${art.sky(false)}</button>
      <button class="skycoin moonrise" data-go="moon" aria-label="月亮">${art.sky(true)}</button>
      <div class="cloudbank">${art.hills()}${art.hills()}</div>
      <div class="island">
        <button data-view="${visited.has('land')?0:2}" aria-label="山河" class="peak">${mountain}</button>
        <button class="hamlet" data-go="house" aria-label="灯火">${art.skyline(true)}</button>
        <button data-go="vines" class="wood" aria-label="萤林">${art.woods()}</button>
        <div class="ark-body">${art.whale(true)}</div>
        <button data-go="eye" class="ark-eye" aria-label="重回圆中"><img src="assets/atlas/eye.png" alt="" draggable="false"></button>
      </div>`;
  }
  return {invitation,scene};
})();
