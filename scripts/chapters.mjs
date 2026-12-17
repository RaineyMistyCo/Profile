import fs from 'node:fs'

export function chapters(icon) {
  const heading = (en,cn) => `<h1>${en}<span>${cn}</span></h1>`
  const link = (href,s) => `<a class="jump" href="${href}">${s} ${icon('arrow')}</a>`
  const data = name => JSON.parse(fs.readFileSync('content/'+name+'.json')).html
  const values = (file,tag) => [...data(file).matchAll(new RegExp('<'+tag+'>([^<]+)</'+tag+'>','g'))].map(m=>m[1])
  const [name,pen] = values('biography','dd')
  const schools = [...data('education').matchAll(/<tr>(<td>.*?)<\/tr>/gs)]
    .map(row => [...row[1].matchAll(/<td>(.*?)<\/td>/gs)].map(cell=>cell[1]).filter(Boolean).join(' · '))
  const projects = values('experience','h3')
  const profile = `<dl class="facts">
    <dt>教育经历</dt><dd>${schools.join('<br>')}</dd>
    <dt>项目与实践</dt><dd>${projects.join('　/　')}</dd>
    <dt>个人兴趣</dt><dd>${values('interests','li').join(' · ')}</dd>
    <dt>GitHub</dt><dd>${data('community').match(/<a .*?<\/a>/)?.[0]||''} ↗</dd></dl>`
  const keeper='<img class="portrait" src="../assets/plates/keeper.webp" alt="虚构的制图师在钟楼里俯瞰群岛">'
  const identity=`<div class="folio"><figure>${keeper}<figcaption>图版 I　·　钟楼里的制图师（虚构形象）</figcaption></figure>
    <section><small>IDENTITY　 /　 身份之塔</small><h1>${pen}</h1><h2>${name}</h2>
    ${profile}<div class="links">${link('resume/','网页版简历')}${link('../street.html','走进旧街区')}${link('../atlas/#pittsburgh','学校所在的城市')}</div></section></div>`
  const resume=`<main class="cv"><div class="chapter-nav"><a href="../">←　身份之塔</a><button onclick="window.print()">打印 / 保存 PDF ↗</button></div>
  <h1>${name}</h1><p>${pen} · Computer Science</p>${profile}
  <p>profile.raineymisty.com</p></main>`
  const academia=`${heading('Academia','知识研究院')}
  <div class="lab"><div class="blueprint">
    <small>FIG. 01　 /　 2R PLANAR ARM</small>
    <svg viewBox="-180 -160 360 320" aria-label="两节机械臂的平面位置">
    <g fill="none" stroke="currentColor" opacity=".45" stroke-dasharray="2 4"><path d="M-176 0H176M0 -160V160"/><circle r="150"/><circle r="90"/><circle r="30"/></g>
    <g transform="scale(1 -1)" stroke-linecap="round"><path id="links" fill="none" stroke="#ffcc87" stroke-width="10"/><g stroke="#fff" stroke-width="2" fill="#164955"><circle r="8"/><circle id="elbow" r="7"/><circle id="tip" r="5"/></g></g></svg>
    <output id="xy"></output></div>
   <article><small>ROBOTICS　 /　 机器人</small><h2>两节机械臂能伸到哪里？</h2>
   <p>把两根长度分别为 90 和 60 的杆连接起来。肩关节决定第一根杆的朝向，肘关节在这个朝向上再转一个角度。</p>
   <label>肩关节 θ₁ <input type="range" min="-180" max="180" value="28"><output></output></label>
   <label>肘关节 θ₂ <input type="range" min="-180" max="180" value="65"><output></output></label>
   <p>把肘角调到 0°，末端就落在外圆上。再把它折到 180°，仍然有 30 个单位的距离回不到原点。两圆之间的环带就是它的工作空间。</p>
   ${link('../identity/','项目档案 · RoboMaster')}</article></div>
   <article class="theory" id="graph"><small>MATHEMATICS　 /　 图论</small><h2>给关系画一张图</h2>
   <p>把角色看作顶点，把一个技能为另一个技能创造的机会画成有方向的边。先手可以帮助队友命中目标，反过来却未必成立。于是，一次配合有了方向。</p>
   <p>给每条边加上条件，图会变得更接近真实的对局。距离太远或技能尚在冷却时，两个角色仍在场上，那条边却暂时消失了。</p>
   ${link('../gaming/','在战术台组合两个角色')}</article>`
  const ports=[
   ['pittsburgh','匹兹堡','Pittsburgh',-79.996,40.44,'阿勒格尼河与莫农加希拉河在这里汇为俄亥俄河。把两条河当作书页的边缘，市中心就落在两页相接的尖角上。','../identity/','身份之塔 · 匹兹堡大学'],
   ['chengdu','成都','Chengdu',104.07,30.67,'四川盆地西缘，成都平原的水道把山麓和城市连在一起。地图读到这里，也可以换一条线索，去辨认川菜里的花椒香。','../taste/#pepper','风味研究所 · 花椒'],
   ['vanuatu','瓦努阿图','Vanuatu',168.32,-17.74,'南太平洋上的群岛。这里标出首都维拉港，沿岛链向北，还能找到马勒库拉岛。可可给这张群岛地图添上了另一条阅读路径。','../taste/#cacao','风味研究所 · 可可']
  ]
  const atlas=`${heading('Atlas','世界地图馆')}
   <div class="globe"><div id="earth">
   <div id="land"><img src="../assets/plates/land.svg" draggable="false" alt="等距圆柱投影的世界海岸线">
   ${ports.map(([key,zh,,lon,lat])=>`<a href="#${key}" aria-label="${zh}" style="left:${(lon+180)/3.6}%;top:${(90-lat)/1.8}%"><span>${zh}</span></a>`).join('')}</div>
   <div class="tools"><button aria-label="放大">${icon('plus')}</button><button aria-label="缩小">${icon('minus')}</button><button aria-label="全图">${icon('center')}</button></div></div>
   <aside><nav class="tabs">${ports.map(([key,zh])=>`<a href="#${key}">${zh}</a>`).join('')}</nav>
   ${ports.map(([key,zh,en,lon,lat,body,target,caption])=>`<section data-entry="${key}"><small>${Math.abs(lat)}° ${lat>0?'N':'S'}　${Math.abs(lon)}° ${lon>0?'E':'W'}</small><h2>${zh}</h2><em>${en}</em><p>${body}</p>${link(target,caption)}</section>`).join('')}</aside></div>`
  const press=`<header class="issue"><small>VOL. 01　 /　 雾海通信</small><h1>Private <em>Press</em></h1><small>私人出版社　 /　 短篇</small></header>
    <div class="story"><figure>${keeper}</figure><article><small>FICTION　 /　 001</small><h2>不存在的岛</h2>
    <p>每逢星期四，港口的邮差都会送来一封湿漉漉的信。信封上没有邮票，只有一行端正的小字，写着「钟楼顶层，制图师收」。</p>
    <p>头一封信里装着一粒沙。第二封是一小片贝壳。到了第三十七封，制图师已经能在桌边拼出一段细白的海岸。</p>
    <p>他给那段海岸画了三十七张图，却始终不知道该把它放在海上的什么位置。</p>
    <p>第四十个星期四，信里寄来了一扇窗。制图师把窗举到眼前，看见了自己的钟楼。隔着一片窄窄的海，楼顶有个人，也正举着一扇窗。</p>
    <p>他终于知道该从哪一头开始画这张地图了。</p>
    ${link('../universe/#island','在星图上找到那座岛')}</article></div>`
  const plants=[
   ['cacao','可可','Theobroma cacao','巧克力','从果荚里取出的种子，外面裹着一层白色果肉。发酵时，这层果肉也参与了风味的形成。','把品尝分成三段。先闻断面，再等薄片在舌面融开，最后记下余味里留下的是果酸、坚果香，还是轻微的涩感。','../atlas/#vanuatu','产地地图 · 瓦努阿图'],
   ['whisky','威士忌','Malt whisky','麦芽与橡木','麦芽、发酵、蒸馏与木桶，各自留下不同的线索。香草和烘烤的气息常让人想到橡木。','将谷物的甜香与木质气息分开记录，再比较香气的先后顺序。同一种香气，在初闻和余韵里会有怎样的差别？','../taste/#cacao','对照标本 · 可可'],
   ['pepper','花椒','Zanthoxylum','川味','开裂的红色果皮才是观察的重点。侧光下，表面密布着小小的油腺，轻碾便能闻到柑橘样的清香。','把鼻腔里的香与舌尖上的麻分开写。先记清香何时散去，再记细密的震颤停留了多久。','../atlas/#chengdu','城市地图 · 成都']
  ]
  const taste=`${heading('Taste','风味研究所')}
    <nav class="tabs">${plants.map(([key,zh],i)=>`<a href="#${key}">0${i+1}　${zh}</a>`).join('')}</nav>
    ${plants.map(([key,zh,en,cat,intro,note,url,caption],i)=>`<section class="specimen" data-entry="${key}">
    <figure><div role="img" aria-label="${zh}博物插画" style="background-position:${i*50}% center"></div><figcaption>Fig. 0${i+1}　—　${en}</figcaption></figure>
    <article><small>PLATE 0${i+1}　 /　 ${cat}</small><h2>${zh}</h2><p>${intro}</p><h3>感官笔记</h3><p>${note}</p>${link(url,caption)}</article></section>`).join('')}`
  const gaming=`${heading('Gaming','战术研究中心')}
   <div class="terminal"><small>LEAGUE OF LEGENDS　 /　 BOT LANE</small><h2>双人路 · 技能衔接</h2>
   <div class="match"><label>辅助<select id="support"><option>蕾欧娜</option><option>娜美</option><option>莫甘娜</option></select></label>
   <svg viewBox="0 0 200 60" aria-hidden="true"><path d="M16 30H183M165 20l18 10-18 10"/><circle cx="10" cy="30" r="7"/><circle cx="190" cy="30" r="7"/></svg>
   <label>射手<select id="marksman"><option>凯特琳</option><option>卢锡安</option><option>金克丝</option></select></label></div>
   <section aria-live="polite" id="plan"></section>
   <p class="qualifier">只推演技能配合，不涉及版本胜率。改变组合，观察出手时机与风险如何变化。</p>
   ${link('../academia/#graph','知识研究院 · 有向图')}</div>`
  const stars=[
    ['keeper','制图师','人物',33,35,'住在钟楼最高的一层，负责绘制每一扇窗外的风景。他总把地图的右下角空出来，留给下一封信。'],
    ['island','无名岛','地点',76,57,'一座只能从对岸看见的岛。潮水每周寄走一小块海岸，再这样下去，总有一天，它会完整地出现在另一张书桌上。'],
    ['window','第四十封信','物件',42,78,'一扇邮差能装进信封的窗。玻璃两面的海风方向相反，隔着它看钟楼，时间总是慢七天。']
  ]
  const universe=`${heading('Universe','私人宇宙')}<div class="cosmos">
   <nav aria-label="雾海星系"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="39"/><ellipse cx="50" cy="50" rx="49" ry="17" transform="rotate(-35 50 50)"/><path d="M33 35L76 57 42 78Z"/></svg>
   ${stars.map(([k,zh,,x,y])=>`<a href="#${k}" style="left:${x}%;top:${y}%">✦<span>${zh}</span></a>`).join('')}</nav>
   ${stars.map(([key,zh,cat,,,desc])=>`<article data-entry="${key}"><small>雾海星系　 /　 ${cat}</small><h2>${zh}</h2><p>${desc}</p>${link('../press/','读短篇《不存在的岛》')}</article>`).join('')}</div>`
  return { identity,resume,academia,atlas,press,taste,gaming,universe }
}
