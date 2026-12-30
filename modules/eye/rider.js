// 长桥、星仪和圆中小景共用一张线稿。轮轴 (48,164)、(192,164)，路面 y=209。
window.EyeRider = (() => {
  const ink='#201f22', paper='#fff1cd', red='#c83d1b', brass='#efa643', blue='#15394b';
  const line=(d,color=ink,width=1.7,fill='none')=>
    `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
  const shape=(d,fill,width=2)=>line(d,ink,width,fill);
  const tube=(d,color,width)=>line(d,ink,width)+line(d,color,width*.48);
  const circle=(r,fill,stroke='none',width=1)=>
    `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const at=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
  const tire=45;
  function wheel(x,small) {
    const count=small?3:12;
    const spokes=Array.from({length:count},(_,i)=>
      `<path transform="rotate(${i*180/count})" d="M-39 0L39 0" stroke="#463732" stroke-width="1.1"/>`).join('');
    const rim=small?circle(40,'none',ink,10):
      circle(42,'none',ink,6)+circle(39.5,'none',paper,1.6)+circle(38,'none',ink,1.5);
    return at(x,164,rim+'<g class="spokes">'+spokes+
      line('M-37 10Q-35 20 -27 27',brass,3)+'</g>'+circle(5,brass,ink,2));
  }
  function bicycle(small){
    return wheel(48,small)+wheel(192,small)+
      tube('M2 148A49 49 0 0 1 92 142M148 186A49 49 0 0 1 224 127',brass,4)+
      line('M48 164L9 135M192 164L145 151M15 114H70M20 114L48 164 62 114',ink,2)+
      tube('M48 164L93 111 115 165ZM86 92L93 111M115 165Q151 143 172 105M103 133Q146 134 168 95',red,small?7:5.5)+
      tube('M192 164Q183 162 176 132L161 79Q160 73 167 75L174 80',brass,6)+
      shape('M70 94Q78 89 90 92L106 95Q111 99 103 100H80Q70 100 70 94Z','#753c24')+
      line('M47 157L115 150A15 15 0 0 1 115 180L47 171A7 7 0 0 1 47 157Z',ink,2)+
      at(115,165,circle(14,'none',ink,3)+circle(11,'none',brass,2)+circle(4,ink))+
      at(48,164,circle(3,ink))+
      shape('M167 100Q173 89 185 92L187 105Q175 109 167 100Z',brass)+
      line('M184 94L185 102',paper,3)+line('M161 76L177 82',ink,6);
  }

  // 两段腿骨等长。由脚踏反推踝、膝，倒拖和停住时也保持脚底贴合。
  const legLength=48;
  function pose(angle){
    const x=21*Math.cos(angle), y=21*Math.sin(angle);
    const dx=115+x-11-88, dy=165+y-12-84;
    const axis=Math.atan2(dy,dx);
    const bend=Math.acos(Math.hypot(dx,dy)/(2*legLength));
    const degrees=180/Math.PI;
    return [
      `translate(115 165) rotate(${angle*degrees})`,
      `translate(88 84) rotate(${(axis-bend)*degrees})`,
      `translate(${legLength} 0) rotate(${2*bend*degrees})`,
      `translate(${legLength} 0) rotate(${-(axis+bend)*degrees})`
    ];
  }
  const start=.88;
  function leg(near) {
    const [crank,hip,knee,ankle]=pose(start+(near?0:Math.PI));
    return `<g class="pedalling"><g transform="${crank}">`+tube('M0 0H21',brass,4)+
      `</g><g transform="${hip}"><g transform="${knee}">`+
      shape('M-3 -6Q9 -10 23 -6L48 -3V4L15 7Q-7 8 -3 -6Z',near?'#d78845':'#955530')+
      line('M7 -4Q16 -6 36 -2',paper,1.5)+line('M31 -5V5M35 -4V4',ink,2)+
      `<g transform="${ankle}">`+
      shape('M-5 -4H4Q7 4 17 5Q23 6 21 11H-6Z',ink)+
      line('M-4 9H18',brass,1.4)+line('M6 13H18',ink,3)+'</g></g>'+
      shape('M-7 -11Q18 -14 46 -9C58 -7 58 6 50 10Q12 10 -5 13Q-13 3 -7 -11Z',near?blue:ink)+
      line('M5 -7Q29 -9 47 -6M21 -4L44 -3M34 -1Q46 -3 51 2',near?'#7698a0':'#544947',1.2)+
      line('M6 10L20 4M14 10L25 5M22 9L32 5M29 9L38 5M36 9L43 6',ink,1)+'</g></g>';
  }
  function woman(){
    return (
      // 远侧袖、收腰外套和散开的衣褶。
      shape('M119 44L133 40L164 73L159 80L128 63Z','#cb8652')+
      shape('M86 68Q105 41 126 35Q138 36 139 50Q142 61 129 65L104 79Q95 94 70 102Q50 109 16 103Q34 98 49 86Q66 71 86 68Z',blue)+
      line('M30 101Q54 96 68 81M45 102Q62 96 80 78M60 101Q83 92 89 78M96 64Q111 45 125 41M112 65L125 59','#6295a0',1.7)+
      line('M45 94Q65 74 84 71M58 88Q77 74 84 74M61 98Q76 92 89 75M99 65Q109 52 114 51M103 66L113 56M108 64L114 60','#adbfaf',.9)+
      line('M25 103Q65 108 91 85',brass,2)+
      line('M86 66L104 79',ink,7)+line('M86 65L104 78','#a75628',3)+
      // 高马尾分成几束，发梢和围巾各自随风。
      '<g class="ponytail">'+
      shape('M136 16C118 -6 107 6 92 15Q80 23 65 17Q74 26 86 25Q73 33 55 29C79 46 99 26 110 21Q126 13 135 23Z',ink)+
      line('M129 15C109 -1 99 30 76 27M118 14Q102 17 95 25M128 19Q112 12 92 27','#906249',1.6)+
      line('M132 18C108 9 95 47 62 36',ink,1.4)+'</g>'+
      shape('M133 21L157 16L158 24L162 29L158 30Q158 39 148 36L141 35L136 45L124 38Z','#ffcf92')+
      shape('M133 32C117 17 134 -1 150 5Q160 7 161 19Q153 18 149 13Q148 20 140 22Q146 29 133 32Z',ink)+
      line('M145 16L151 15',ink,4)+
      line('M132 18Q139 4 152 10M131 23L143 15M136 13Q148 2 157 14M130 20L143 12','#a87851',1.1)+
      line('M150 22Q152 20 155 21M151 24L155 24M155 32H158M144 22Q139 19 142 25',ink,1.2)+
      at(154,24.6,circle(1.35,ink))+
      at(141,28,circle(2.4,brass,ink))+line('M129 12L126 20',red,4)+
      // 风鼓起的亚麻袖、卷边袖口和握把。
      shape('M112 50C116 37 134 41 134 54L142 70L162 74L160 84Q137 85 131 81Q115 67 112 50Z',paper)+
      line('M116 51Q118 59 131 74L123 61M126 54L133 69L130 64M134 78L140 72M137 79L143 75M144 80L155 81','#975632',1.5)+
      line('M116 57L125 71M118 47L124 45M122 47L128 46M131 54L132 62M131 73L139 70M140 78L146 76M146 78L154 79','#b1753f',.9)+
      shape('M155 72L162 73L160 85L154 84Z','#efae5b')+
      shape('M162 75L172 77Q180 77 177 84L172 87L168 82L161 82Z','#ffca87')+
      '<g class="ribbon">'+
      shape('M127 36C95 24 91 52 60 42Q44 36 21 50Q42 46 57 57L54 51C87 65 101 36 124 45Z',red,1.6)+
      line('M39 45C60 41 70 61 99 43M78 47Q93 46 105 39','#ffab48',2.5)+'</g>'+
      shape('M122 34L139 37L143 45L136 48L118 40Z',red)+line('M124 38L137 42','#ffc268',2)
    );
  }
  function drawing(small=true){
    return '<svg aria-hidden="true" viewBox="0 0 240 209" stroke-linecap="round" stroke-linejoin="round">'+
      leg(false)+bicycle(small)+leg(true)+woman()+'</svg>';
  }
  function mount(button){
    const legs=[...button.querySelectorAll('.pedalling')].map(g=>g.querySelectorAll('g'));
    const wheels=button.querySelectorAll('.spokes');
    const hair=button.querySelector('.ponytail'), scarf=button.querySelector('.ribbon');
    return (distance,width)=>{
      if(!width)return;
      const rotation=distance/(width*tire/240);
      const angle=start+rotation/2.4;
      wheels.forEach(g=>g.setAttribute('transform',`rotate(${rotation*180/Math.PI})`));
      legs.forEach((parts,i)=>{
        const transforms=pose(angle+(i?0:Math.PI));
        parts.forEach((g,j)=>g.setAttribute('transform',transforms[j]));
      });
      hair.setAttribute('transform',`rotate(${3*Math.sin(angle)} 131 17)`);
      scarf.setAttribute('transform',`rotate(${4*Math.sin(angle*2+.6)} 124 40)`);
    };
  }
  return {drawing,mount};
})();
