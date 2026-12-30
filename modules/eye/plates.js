// 矢量景片共用地平线，版式和转场由外层控制。
window.EyePlates = (() => {
  const many = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const wave = i => (1 + Math.sin(i*73.192))/2;
  const svg = (box, body, fit='xMidYMid meet') =>
    `<svg aria-hidden="true" viewBox="${box}" preserveAspectRatio="${fit}">${body}</svg>`;
  const path = (d,fill='none',ink='#462d21',width=1) =>
    `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}"/>`;
  const circle = (x,y,r,fill,ink='none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}"/>`;
  function volcano() {
    const ridge = i => {
      const x=444+i*1.05, y=205+Math.sin(i*.09)*4, foot=i*10;
      return `M${x} ${y} Q${x+(foot-x)*.17} 337 ${foot} 500`;
    };
    return svg('0 0 1000 500',
      many(14,i=>path(`M${485+i*3} 213 C410 114 603 162 593 95 S${760+i*14} 42 ${739+i*12} ${20-i*5}`,'none','#a54b2866',1.4))+
      path('M0 500 Q367 337 444 205 Q490 190 549 205 Q630 337 1000 500','#eb5c29')+
      many(100,i=>path(ridge(i),'none',i%5===0?'#ffbd65':'#7f291cb0',.6+wave(i)*3))+
      path('M0 500 L284 429 360 405 470 419 586 372 630 413 737 440 1000 500','#963d28')+
      many(65,i=>path(`M${i*10+210} 500 l${(490-i*10-210)*.3} ${-wave(i)*70}`,'none','#431e1b88'))+
      path('M442 205 Q495 217 550 204 Q484 192 442 205','#492723'));
  }
  function dunes(){
    return svg('0 0 1000 500',circle(672,220,77,'#e8924a')+
      many(4,i=>`<g transform="translate(0 ${i*51})">`+
      path(`M-90 480 Q170 ${40+i*63} ${320+i*120} 230 Q${670+i*27} 401 1150 267 L1150 510 H-90Z`,['#f6cf88','#f0ad5e','#de8843','#b95732'][i])+
      many(21,j=>path(`M-90 ${480+j*6} Q170 ${40+i*63+j*6} ${320+i*120} ${230+j*6} Q${670+i*27} ${401+j*5} 1150 ${267+j*9}`,'none','#94442577'))+'</g>'));
  }
  function skyline(){
    return svg('0 0 1000 500',many(19,i=>{
      const x=i*52, y=175+wave(i)*221;
      return `<g transform="translate(${x} ${y})">`+
        path('M0 360 V0 H58 V360',i%3?'#cea278':'#808b7b')+
        path('M0 0 L29 -32 58 0Z','#384a45')+
        many(32,j=>`<rect x="${6+j%4*13}" y="${13+Math.floor(j/4)*38}" width="7" height="20" fill="${j%7?'#3f5049':'#ffdb83'}"/>`)+'</g>';
    }));
  }
  function rocks(){
    const line = y=>`M-10 ${y} Q120 ${y-36} 281 ${y+19} T595 ${y} T1020 ${y-8}`;
    return svg('0 0 1000 650',many(11,i=>path(line(i*65)+' V700 H-10Z',['#dc8643','#eab66e','#9e4b30','#693330','#ae4d2b'][i%5])+
      many(9,j=>path(line(i*65+j*6),'none','#48231766',.7)))+
      `<g transform="translate(684 202)">${circle(0,0,97,'#432322')}${many(28,i=>`<rect transform="rotate(${i*360/28})" x="-5" y="-79" width="10" height="18" fill="#dfaa59"/>`)}
      <circle r="64" fill="none" stroke="#ffce75" stroke-width="9"/>
      ${many(8,i=>`<rect transform="rotate(${i*45})" x="-4" width="8" height="62" fill="#d69c4a"/>`)}${circle(0,0,21,'#db9953')}${circle(0,0,10,'#54382a')}</g>`,'none');
  }
  function vines(){
    return svg('0 0 1200 500',many(28,i=>{
      const len=100+wave(i)*295+Math.abs(i-14)*6;
      return `<g transform="translate(${i*46} 0)">`+
        path(`M0 -20 Q-32 ${len/2} 0 ${len}`,'none','#504c26',2)+
        many(Math.floor(len/30),j=>{
          const t=(j*30+10)/len;
          return `<g transform="translate(${-64*t*(1-t)} ${t*len}) rotate(${j%2?46:-46}) scale(${.58+wave(i+j)*.55})">`+
            path('M0 0 Q-34 35 0 66 Q31 33 0 0',['#21483a','#739044','#9f9c45','#3f6540'][i%4],'#334329')+
            path('M0 0 V60 M0 32 L12 18 M0 42 L-12 28','none','#dfbb69')+'</g>';
        })+'</g>';
    }),'none');
  }
  function whale(id='skin',full=false){
    const body='M-40 642 C242 604 302 293 720 191 Q924 140 981 261 Q999 337 825 436 Q658 545 441 521 Q255 590 -40 725Z';
    const tail=path('M-22 645 Q-119 610 -230 481 Q-210 620 -100 675 Q-221 679 -266 762 Q-113 723 -21 722Z','#28586a','#122e3d',3)+
      many(9,i=>path(`M-40 ${653+7*i} Q${-135-i*7} 681 -247 751 M-42 ${645+i*5} Q-158 ${580+i*9} -223 496`,'none','#adcec488',2));
    return svg(full?'-284 0 1300 810':'0 0 1000 770',`<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>`+
      (full?tail:'')+
      path(body,'#28586a','#122e3d',3)+
      `<g clip-path="url(#${id})">`+many(90,i=>path(`M-50 ${628+i*3} C380 490 440 ${103+i*6} 1030 ${202+i*1.1}`,'none','#a2c5bc77',1.3))+
      path('M320 565 Q770 393 999 253 V680 H319Z','#f3dfb7')+
      many(24,i=>path(`M${366+i*22} 566 Q${710+i*9} 445 998 ${248+i*2}`,'none','#73513e',1.6))+
      many(100,i=>circle(420+wave(i)*550,158+wave(i*7)*150,1+wave(i*9)*3,'#e5e2c699'))+'</g>'+
      path('M565 414 Q530 537 268 673 Q424 727 650 446','#396174','#102e3b',3)+
      many(14,i=>path(`M${564+i*6} 443 Q500 ${552+i*9} 275 673`,'none','#adcec4'))+
      circle(726,340,13,'#17282c','#ecd39e')+circle(730,337,4,'white')+
      many(8,i=>circle(908+wave(i)*83,143-i*18,3+wave(i)*7,'none','#538697')));
  }
  function sky(night){
    return svg('-500 -500 1000 1000',
      many(120,i=>path(`M0 ${-490} v${i%5?-18:-65}`,'none',night?'#f3e6b7':'#b14f20').replace('<path',`<path transform="rotate(${i*3})"`))+
      circle(0,0,490,night?'#eee1bb':'#f6ae41','#b4723c')+
      (night?many(75,i=>circle(wave(i)*600-400,wave(i*7)*540-270,4+wave(i*2)*25,'#b9986444','#bd9c6955'))+
        circle(164,-107,415,'#122738'):
        many(66,i=>circle(0,0,9+i*7.2,'none','#ba582989'))+
        many(32,i=>`<g transform="rotate(${i*11.25})">`+
          path('M0 465 Q-62 379 0 202 Q62 379 0 465Z',i%4?'#ffc55c99':'#ffec9baf','#c96a25',2)+
          path('M0 465 Q-30 383 0 202 M0 465 Q30 383 0 202','none','#d58331')+
          circle(0,475,i%8?4:10,i%8?'#a34d23':'#fff3c9')+'</g>')+
        many(8,i=>`<g transform="rotate(${i*45})">`+
          circle(0,310,17+i*2,'#f9ca65','#b75526')+circle(0,310,4+i*2,'#9e421c')+
          circle(0,305-i,4,'#fff5c8')+'</g>')));
  }
  return { volcano, dunes, skyline, rocks, vines, whale, sky };
})();
