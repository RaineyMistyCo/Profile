// 同一张版在远景、窗洞和近景中按不同的取景框套印。所有坐标相对于画稿。
window.EyePlates = (() => {
  const many = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const svg = (box, body, fit='xMidYMid meet', name='') =>
    `<svg aria-hidden="true" class="${name}" viewBox="${box}" preserveAspectRatio="${fit}">${body}</svg>`;
  const image = (name,w,h,x=0,y=0,fit='none') =>
    `<image href="assets/etchings/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}"/>`;

  // 画稿的底边落在同一条地平线上，保留透明的天空。
  const ridge = (name,baseline) =>
    svg(`0 ${baseline-887} 1774 887`,image(name,1774,887),'xMidYMax meet',name);
  function volcano(active=false){
    if(!active)return ridge('volcano',846);
    // 烟柱的外轮廓留在原画里，细烟丝从火口沿卷曲的气流向右上方散去。
    const wisps=`<g class="wisps" transform="scale(2)" fill="none" stroke-linecap="round">
      <path pathLength="1000" d="M444 178C444 160 428 160 452 148S421 119 464 118S506 145 511 103S540 85 558 94S596 96 592 72S604 49 626 63S660 67 666 49S684 30 706 38S735 58 761 34"/>
      <path pathLength="1000" d="M440 177C444 161 427 158 451 143S440 130 451 124C463 116 468 96 486 112S517 115 505 95S520 63 548 79S578 84 585 61S610 48 623 54S650 71 660 53"/>
      <path pathLength="1000" d="M448 178C445 154 468 162 468 144S485 141 501 136S507 91 531 93S554 114 576 105S592 90 601 74S621 74 638 76S660 67 665 57"/>
    </g>`;
    const streams=[
      'M876 364C844 440 777 477 734 551S639 656 552 684Q478 725 328 791',
      'M890 364C858 439 902 463 835 537S821 567 755 660',
      'M907 364C932 459 955 487 988 531S996 591 1058 645',
      'M921 360Q972 441 1004 467C1088 526 1049 548 1144 614Q1214 678 1334 707'
    ];
    return svg('0 -41 1774 887',`${image('volcano',1774,887)}${wisps}
      <path class="vent" fill="#ffea84" d="M840 357Q881 349 932 357Q902 371 840 357"/>
      <g class="lava" fill="none" stroke="#ffed8e" stroke-linecap="round">
        ${streams.map((d,i)=>`<path pathLength="1" stroke-width="${[6,3,4,3][i]}" d="${d}"/>`).join('')}
      </g>
      <g class="cinders" stroke="#ad340e" stroke-width="1.6">
        ${many(22,i=>`<circle cx="${887+Math.sin(7*i)*34}" cy="358" r="${3+i%4}" fill="${i%2?'#f66519':'#ffcb49'}"/>`)}
      </g>`,'xMidYMax meet','volcano');
  }
  const woods = ()=>svg('0 -282 1983 991.5',image('pine-path',1983,793),'xMidYMax meet','woods');
  const rocks = dry=>dry ? svg('0 274 2172 222',image('scree',2172,724),'none') :
    svg('0 372 2172 240',image('basalt',2172,724),'none');
  function skyline(lit=false){
    if(!lit)return ridge('town',873);
    const windows=[[208,580],[373,568],[424,568],[582,657],[620,657],[696,584],[784,582],
      [887,675],[1247,620],[1345,689],[1369,530],[1549,533],[1660,413]];
    return svg('0 -14 1774 887',image('town',1774,887)+
      `<g class="lamps" fill="#ffe389">${windows.map(([x,y])=>
        `<rect x="${x-6}" y="${y-11}" width="12" height="22" rx="5"/>`).join('')}</g>`,'xMidYMax meet','town');
  }
  const dunes = (withSun=true)=>svg('0 0 1000 500',
    (withSun?image('sun',160,160,592,140):'')+image('caravan',1000,385,0,218),'xMidYMax meet','dunes');
  const hills = ()=>svg('0 256 2172 268',image('horizon',2172,724),'none','hills');
  let vineId=0;
  function vines(small=false,width=1200){
    if(small)return svg('0 8 1902 819',image('canopy',1902,827),'xMidYMin slice');
    const id='leaf-'+vineId++;
    const wave=i=>(1+Math.sin(i*73.192))/2;
    const colors=['#164241','#587141','#c28a34','#28605b','#96823b'];
    // 一片叶只刻一次，沿弯曲的枝条左右交错排布。
    const leaf=`<defs><g id="${id}">
      <path d="M0 0Q-36 30 0 68Q33 29 0 0Z" stroke="#243421" stroke-width="1.4" fill="currentColor"/>
      <path d="M0 0Q-36 30 0 68Q-5 30 0 0Z" fill="#08282f55"/>
      <path fill="none" stroke="#ffe3a0" stroke-width=".86" d="M0 0Q-5 30 0 67
        M-2 31Q-10 24 -13 16 M-2 40Q8 32 14 20 M-2 49Q-12 40 -16 31 M-1 55Q8 47 13 40"/>
      <path fill="none" stroke="#ffd287" stroke-width=".56" d="${many(10,i=>
        `M0 3 Q${(i-4.5)*6.7} 31 0 66`)}"/>
    </g></defs>`;
    const strands=back=>many(Math.ceil(width/43)+1,i=>{
      const x=i*43;
      // 让两侧挂坠周围露出纸色，近处叶串比后排垂得更低。
      const gap=Math.max(0,1-Math.min(Math.abs(x-width*.18),Math.abs(x-width*.82))/Math.min(113,width*.13));
      const length=back ? 57+wave(i*2.38)*113 :
        100+wave(i*1.51)*182+Math.abs(x/width-.5)*252-107*gap;
      const bend=-30+wave(i*1.13+13)*60;
      return `<g transform="translate(${x} 0)" color="${back?'#163834':colors[i%5]}">
        <path d="M0 0 Q${bend*2} ${length/2} 0 ${length}" fill="none" stroke="#574222" stroke-width="2"/>
        ${many(Math.floor(length/28)+3,j=>{
          const y=(j-2)*28,t=Math.max(0,y/length);
          const angle=(j%2?1:-1)*(34+wave(i*1.71+j)*27);
          return `<use href="#${id}" transform="translate(${4*bend*t*(1-t)} ${y}) rotate(${angle}) scale(${.64+wave(i+j*1.41)*.48})"/>`;
        })}
      </g>`;
    });
    return svg(`0 0 ${width} 500`,leaf+'<g transform="translate(20 0)">'+strands(true)+'</g>'+strands(false),'xMidYMin slice');
  }

  // 星仪只取最能辨认的局部，方形取景在圆形铜框内裁切。
  function portrait(id){
    const crops={
      land:['558 194 654 654','volcano',1774,887],
      vines:['310 32 630 630','pine-path',1983,793],
      house:['-8 52 775 775','town',1774,887],
      whale:['1055 -122 872 872','whale',1881,836]
    };
    const [box,name,w,h]=crops[id];
    return svg(box,image(name,w,h));
  }
  const whale = (full=false)=>svg(full?'0 0 1881 836':'470 0 1411 836',image('whale',1881,836));
  const gear = ()=>svg('24 27 1192 1192',image('gear',1254,1254));

  // 保留八只大小不同的眼睛。睁开的眼、闭合的眼和叶片沿用同一种尖梭轮廓。
  function solarEngraving(){
    const rings=[155,160,176,196,310,430,455,471,476,484];
    // 眼白、虹膜和高光共用开口，闭合处直接露出下层的叶脉。
    const id=`solar-eye-${phaseId++}-`;
    const outline='M0 -87Q-69 -3 0 87Q69 -3 0 -87Z';
    const eye=i=>`<g transform="rotate(${i*45}) translate(0 310) scale(${.78+i*.052})" stroke-linejoin="round">
      <clipPath id="${id}${i}">
        <path class="solar-lid" id="${id}${i}-edge" d="${outline}"/>
      </clipPath>
      <g clip-path="url(#${id}${i})">
        <rect x="-36" y="-87" width="72" height="174" fill="#ffe8ac" stroke="none"/>
        <circle r="30" fill="#ee9131" stroke="#732d0e" stroke-width="2"/>
        <path stroke="#792307" stroke-width="1.4" d="${many(40,j=>{
          const a=j*Math.PI/20,x=Math.cos(a),y=Math.sin(a);
          return `M${x*28} ${y*28}L${x*(13+j%5)} ${y*(13+j%5)}`;
        })}"/>
        <circle r="17" fill="#70250e" stroke="#ffd066" stroke-width="2"/>
        <circle cx="-4" cy="-6" r="5" fill="#fff6ce"/>
        <circle cx="5" cy="-10" r="2" fill="#fff6ce"/>
      </g>
      <use href="#${id}${i}-edge" fill="none" stroke="#88330d" stroke-width="2"/>
    </g>`;
    return `<g fill="none" stroke="#9d3b13">
      ${rings.map(r=>`<circle r="${r}" opacity=".68"/>`).join('')}
      ${many(32,i=>`<g transform="rotate(${11.25*i})">
        <path d="M0 461 Q-${i%4?48:83} 356 0 166 Q${i%4?48:83} 356 0 461Z"
          stroke-width="1.6" fill="${i%4?'#ffdb6754':'#ffed9680'}"/>
        <path stroke="#a43a11" opacity=".74" d="${many(7,k=>`M0 460 Q${(k-3)*(i%4?12:24)} 356 0 168`)}"/>
        <circle cy="462" r="${i%4?3:7}" fill="${i%4?'#9d3b13':'#fff2b6'}"/>
      </g>`)}
      ${many(8,eye)}
    </g>`;
  }

  let phaseId=0;
  function sky(night,graduated=false){
    const ticks=graduated ? many(144,i=>
      `<path transform="rotate(${i*2.5})" d="M0 504v${i%12?i%3?8:16:37}" stroke-width="${i%12?1.25:2}"/>`) : '';
    const box='-500 -500 1000 1000';
    if(!night)return svg(box,(graduated?`<g class="solar-rays">${ticks}</g>`:'')+image('sun',1000,1000,-500,-500)+(graduated?solarEngraving():''));
    // 月影挖空，星轨、暮色仍能透过月相变化的部分。
    const id='eclipse-'+phaseId++;
    return svg(box,`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000">
      <rect x="-500" y="-500" width="1000" height="1000" fill="white"/>
      <circle class="phase" cx="152" cy="-118" r="453" fill="black"/>
      </mask></defs><g mask="url(#${id})">${image('moon',1000,1000,-500,-500)}</g>`);
  }

  // 取圆内同样的细虚线和星点。外层随版面伸缩，线宽保持不变。
  function orbits(){
    const arc=(i,r)=>`<g transform="translate(600 716)">
      <circle r="${r}" fill="none" stroke="currentColor" stroke-dasharray="${i===1?'none':'2 4'}" stroke-width=".75" vector-effect="non-scaling-stroke"/>
      ${many(4,k=>`<circle transform="rotate(${-60+k*34+(17*i+11*k)%24})" cy="${-r}" r="${(k+i)%3?2.3:3.7}" fill="currentColor"/>`)}
      </g>`;
    return '<div class="firmament">'+svg('0 0 1200 600',[650,574,480,389].map((r,i)=>arc(i,r)).join(''),'none')+'</div>';
  }

  // 两层拱窗。窗楣、柱和檐口与 CSS 网格共用 1000 × 1000 的立面。
  let houseId=0;
  function masonry(){
    const stucco='stucco-'+houseId++;
    const plaster=`<defs><pattern id="${stucco}" width="117" height="91" patternUnits="userSpaceOnUse">
      <rect width="117" height="91" fill="#ffdbab"/>
      <path stroke="#934024" stroke-width="2" stroke-linecap="round" opacity=".48"
        d="${many(88,i=>`M${i*61%117} ${(i*i*17+13*i)%91}l${1+i%4} -${i%3}`)}"/>
      <path stroke="#fff6d3" stroke-width="2" opacity=".75"
        d="${many(36,i=>`M${i*17%117} ${(i*i*37)%91}l6 -2`)}"/>
      </pattern></defs>`;
    const cornice = y=>`<g transform="translate(0 ${y})">
      <path stroke="#73301d" opacity=".45" d="M0 28H1000v22H0Z" fill="#864327"/>
      <path stroke="#482222" opacity=".65" d="${many(166,j=>`M${j*6} 28l-6 ${12+j%4*2}`)}"/>
      <path fill="#894632" d="M-20 0h1040l-24 29H4Z"/>
      <path fill="#ffe3b4" d="M-23 -8h1046V6H-23Z M-8 17h1016v8H-8Z"/>
      <path d="M-22 1H1022 M0 29H1000"/>
      <path stroke="#f7cea0" stroke-dasharray="8 8" stroke-width="9" d="M0 11H1000"/>
      </g>`;
    const windowFrame = i=>`<g transform="translate(${194+(i%3)*306} ${184+Math.floor(i/3)*454})">
      <path fill="#fff1cd" d="M-129 285V0a129 129 0 1 1 258 0V285Z"/>
      <path stroke="#bc7954" stroke-width="7" d="M-125 278V0a125 125 0 0 1 250 0V278"/>
      <path stroke="#663220" stroke-width="12" d="M-105 277V0a105 105 0 0 1 210 0V277"/>
      <path d="M-119 280V0a119 119 0 1 1 238 0V280 M-109 281V0a109 109 0 1 1 218 0V281"/>
      ${many(19,j=>`<path transform="rotate(${j*10-90})" d="M0 -128v18"/>`)}
      <path fill="#fff2d3" d="M-16 -138h32l-6 34h-20Z M-134 -6h268v14h-268Z M-138 277h276v13h-276Z"/>
      <path fill="#975337" d="M-138 290h276l-12 7h-252Z"/>
      <path stroke-width="6" stroke-dasharray="2 5" d="M-115 10V277 M117 10V277"/>
      </g>`;
    // 正立面只能看见朝前的一坡。屋脊、瓦垄和檐口共用左右端点。
    const roof=`<defs><pattern id="${stucco}-tiles" patternUnits="userSpaceOnUse" x="-20" y="-102" width="80" height="15">
      ${many(5,i=>`<g transform="translate(${16*i} 0)">
        <path fill="${['#db602b','#e57535','#cf5220','#ec7832','#dc5c24'][i]}" stroke="none" d="M0 0H16V15H0Z"/>
        <path stroke="#84331b" stroke-width="2" d="M15 0V15 M0 13Q8 9 16 13"/>
        <path stroke="#ffb454" d="M4 0V10"/>
        <path stroke="#ab411e" stroke-width="1" d="M11 0V10"/>
      </g>`)}
    </pattern></defs>
    <path fill="#872e17" d="M-20 -102H1020V-11H-20Z"/>
    <path fill="url(#${stucco}-tiles)" d="M-20 -102H1020V-11H-20Z"/>
    <path fill="#ae401e" d="M-23 -110H1023V-101H-23Z M-23 -18H1023V-11H-23Z"/>
    <path stroke="#ffac56" stroke-width="3" d="M-21 -107H1021 M-21 -16H1021"/>
    <path stroke="#71301e" stroke-dasharray="2 24" stroke-width="6" d="M-20 -105H1020"/>
    <path fill="url(#${stucco})" d="M728 -78V-145H772V-78Z"/>
    <path fill="#a05232" d="M761 -78V-145H772V-78Z M728 -142H772V-134H728Z"/>
    <path fill="#ce5323" d="M720 -153H780V-142H720Z M724 -84H776V-77H724Z"/>
    <path stroke="#ffbd71" d="M722 -150H778 M726 -81H774"/>`;
    return svg('0 0 1000 1000',plaster+`<g stroke="#4a281d" stroke-width="2" fill="none" stroke-linejoin="round">
      <path fill="url(#${stucco})" d="M0 0h1000v1000H0Z"/>
      ${roof}
      ${many(4,i=>`<g transform="translate(${i*306+41} 0)">
        <path fill="#fff0ce" d="M-16 0h32V1000h-32Z"/>
        <path stroke="#8b5132" stroke-width="7" d="M12 0V1000"/>
        <path d="M-10 0V1000M5 0V1000M9 0V1000M14 0V1000"/>
        ${[37,470,527,942].map(y=>`<path fill="#fbd39c" d="M-22 ${y}h44v8h-44Z m3 8h38v9h-38Z"/>`).join('')}
      </g>`)}
      ${many(6,windowFrame)}
      ${cornice(-6)+cornice(491)+cornice(964)}
      </g>`,'none','masonry');
  }
  return { portrait, volcano, dunes, woods, rocks, skyline, hills, vines, whale, gear, sky, orbits, masonry };
})();
