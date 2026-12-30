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
  function animal(){
    const outline='M117 361 Q237 462 384 368 C482 313 699 271 922 310 Q1107 340 1124 436 C1125 550 805 610 625 555 C397 482 293 477 183 484 Q131 507 32 481 Q81 468 117 437 Q60 395 31 313 Q90 329 117 361Z';
    return `<svg aria-hidden="true" viewBox="0 0 1200 690">
      <defs>
       <clipPath id="leviathan"><path d="${outline}"/></clipPath>
       <linearGradient id="ocean-blue" x2="0" y2="1"><stop stop-color="#538984"/><stop offset=".38" stop-color="#285567"/><stop offset="1" stop-color="#081e37"/></linearGradient>
      </defs>
      <path d="${outline}" fill="url(#ocean-blue)" stroke="#ebc289" stroke-width="3"/>
      <g clip-path="url(#leviathan)">
      ${many(53,i=>`<path d="M0 ${420+i*2} C390 ${567+i*2} 520 ${60+i*10} 1150 ${408+i*2}" fill="none" stroke="${i%6?'#90cecb5e':'#ffdf9388'}" stroke-width="${i%6?1:2}"/>`)}
      ${many(127,i=>pin(50+(i*913%1100),312+(i*103%130),i%13?1.7:5,'#f9d497'))}
      <path d="M362 496 Q867 569 1135 422 V620 H463Z" fill="#ebcea0" stroke="#582e2a" stroke-width="3"/>
      ${many(19,i=>`<path d="M${438+i*18} 619 Q${886+i*10} ${539+i*5} 1134 ${423+i*2}" fill="none" stroke="#7a5135" stroke-width="1.6"/>`)}
      <path d="M215 449 L427 385 510 461 712 380 896 434" fill="none" stroke="#ffe6ac" stroke-width="2" stroke-dasharray="3 5"/>
      ${pin(215,449,17,'#ffda84')+pin(427,385,14,'#ffda84')+pin(510,461,12,'#ffda84')+pin(712,380,16,'#ffda84')}
      </g>
      <g class="fluke"><path d="M624 461 Q567 560 315 626 Q462 691 742 481" stroke="#dfc493" stroke-width="3" fill="#204359"/>
      ${many(17,i=>`<path d="M${630+i*6} ${461+i} Q${562-i*5.6} ${565+i*7} 320 626" fill="none" stroke="#9bb7b5"/>`)}
      </g>
    </svg>`;
  }
  function cloud(i){
    const y=i*17;
    return `<svg aria-hidden="true" viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="M-20 202 V120 Q92 ${70-y} 197 130 Q231 78 330 ${94+y} Q371 40 466 123 Q535 101 610 127 Q791 ${y} 967 119 Q1030 22 1220 103 V205Z" fill="currentColor"/>`+
      many(8,n=>`<path d="M0 ${125+n*6} Q92 ${78-y+n*6} 197 ${135+n*6} M610 ${136+n*6} Q791 ${y+8+n*6} 967 ${130+n*6}" fill="none" stroke="#96594377"/>`)+'</svg>';
  }
  function scene(visited){
    const art=EyePlates;
    const mountain=visited.has('land')?art.volcano():art.dunes();
    return `<div class="vault">${many(138,i=>`<i style="left:${i*173%101}%;top:${i*113%97}%;--s:${i%6?2:4}px;animation-delay:-${i*.7}s"></i>`)}</div>
      <div class="cloudbank">${[0,1,2].map(cloud).join('')}</div>
      <button class="skycoin" data-go="sun" aria-label="日轮">${art.sky(false)}</button>
      <div class="island">
        <button data-view="${visited.has('land')?0:2}" aria-label="山河" class="peak">${mountain}</button>
        <button class="hamlet" data-go="house" aria-label="灯火">${art.skyline()}</button>
        <button data-go="vines" class="wood" aria-label="萤林">${many(6,i=>`<img src="assets/vegetation/tree.webp" alt="" draggable="false" style="left:${i*14}%; width:${[26,43,35,44,31,23][i]}%">`)}</button>
        <div class="ark-body">${animal()}</div>
        <button data-go="eye" class="ark-eye" aria-label="重回圆中"><img src="assets/atlas/eye.png" alt="" draggable="false"></button>
      </div>`;
  }
  return {invitation,scene};
})();
