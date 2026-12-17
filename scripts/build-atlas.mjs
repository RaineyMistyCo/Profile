import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {icon, rose} from './ornaments.mjs'
import {chapters} from './chapters.mjs'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
// Positions are percentages of the printed plate, measured at the feet of landmarks.
const places = [
 ['identity','身份之塔',50.6,41,'从姓名、求学经历到创作兴趣。','Tingxu Chen · 个人档案'],
 ['academia','知识研究院',69,25,'在公式、系统和机械之间穿行。','两节机械臂能伸到哪里？'],
 ['atlas','世界地图馆',18.7,77,'循着经纬线，查阅城市与群岛。','南太平洋 · 瓦努阿图'],
 ['press','私人出版社',47.5,81,'钟楼下印刷的故事与随笔。','创刊号 · 不存在的岛'],
 ['taste','风味研究所',83.8,78,'从植物标本读到餐桌上的香气。','标本 01 · 可可'],
 ['gaming','战术研究中心',87,47,'用关系图拆解双人路的配合。','双人路 · 技能衔接'],
 ['universe','私人宇宙',91,18,'在虚构的夜空里寻找人物和地点。','雾海星系 · 制图师']
].map(([id,zh,x,y,description,entry],i)=>({id,zh,x,y,description,entry,num:'0'+(i+1),name:id[0].toUpperCase()+id.slice(1)}))
const button=(id,key,title,text='')=>`<button id="${id}" type="button" title="${title}" aria-label="${title}">${icon(key)}${text}</button>`
// Secondary destinations appear in filtered results and keep their own URL.
const topics = [
  ['identity','resume/','个人简历 · Resume'],
  ['academia','#graph','数学 · 图论与有向图'],
  ['atlas','#chengdu','成都 · Chengdu'],
  ['atlas','#pittsburgh','匹兹堡 · Pittsburgh'],
  ['taste','#whisky','威士忌 · Whisky'],
  ['taste','#pepper','花椒 · Sichuan pepper'],
  ['universe','#island','无名岛'],
  ['universe','#window','第四十封信']
]
const menu=prefix=>`<dialog id="directory" aria-labelledby="indexTitle">
  <header><h2 id="indexTitle">图册索引</h2>${button('dismiss','close','关闭索引')}</header>
  <label>${icon('search')}<input type="search" placeholder="搜索名称或条目" aria-label="搜索名称或条目"></label>
  <nav>${places.map(p=>`<a href="${prefix}${p.id}/" data-keywords="${p.description}"><small>${p.num}</small>${icon(p.id)}<div>${p.name} <span>${p.zh}</span><small>${p.entry}</small></div>${icon('diagonal')}</a>`).join('\n')}
  ${topics.map(([id,slug,title])=>`<a hidden data-secondary data-keywords="" href="${prefix}${id}/${slug}">${icon(id)}<span>${title}</span>${icon('diagonal')}</a>`).join('\n')}</nav>
  <p hidden>没有找到匹配的条目。</p><footer><a href="${prefix}">世界全图</a><a href="${prefix}identity/resume/">个人简历</a><a href="${prefix}street.html">旧街区</a></footer><footer><a href="https://www.raineymisty.com">Hall ↗</a><a href="https://museum.raineymisty.com">Museum ↗</a></footer>
</dialog>`
const head=(prefix,home)=>`<header class="mast">
 <a class="brand" href="${prefix}">${rose}Rainey Misty</a>
 <nav aria-label="庄园导航"><a href="https://www.raineymisty.com">Hall</a><a href="${prefix}" aria-current="${home?'page':'true'}">Profile</a><a href="https://museum.raineymisty.com">Museum</a></nav>
 <div class="actions">${home?button('audio','sound','环境音','<span>环境音</span>'):button('openIndex','menu','图册索引','<span>图册索引</span>')}<i></i><a href="${prefix}identity/resume/">简历 ${icon('diagonal')}</a></div>
</header>`
const pins=places.map(p=>`<a class="pin" style="left:${p.x}%;top:${p.y}%" href="${p.id}/" data-id="${p.id}" aria-label="${p.zh} · ${p.name}">
 <span class="hit"></span><span class="ticket">${icon(p.id)}<span>${p.name}<small>${p.zh}</small></span></span><i></i>
 <template><b>${p.num}　${p.zh}</b><p>${p.description}</p><small>选读　${p.entry} ↗</small></template></a>`).join('\n')
const map=`<main id="viewport" aria-label="世界全图">
 <div id="plate">
  <img src="assets/plates/islands.webp" fetchpriority="high" alt="钟楼、学院、天文台与港口环绕的手绘群岛" draggable="false">
  <svg class="life" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true">
   <g id="gulls">${[0,1,2,3,4].map((i)=>`<path transform="translate(${361+i*31},${109+[0,25,17,-10,5][i]}) scale(${i%2?.65:1})" d="M-14 -3Q-4 -5 0 0Q5 -8 16 -8Q5 -5 0 4Q-5 -2 -14 -3"/>`).join('')}</g>
   <g class="sloop"><path d="M-27 3h53l-9 7h-35Z" fill="#67422a"/><path d="M0 -41V2M-3 -36Q-6 -18 -27 -1H-3ZM3 -31Q12 -21 23 -2H3Z" fill="#fff4d7" stroke="#654631"/><path d="M-40 11h80m-66 4h44" stroke="white"/></g>
   <defs><linearGradient id="beam"><stop stop-color="#fffbd5" stop-opacity="0"/><stop offset="1" stop-color="#fff2ae"/></linearGradient></defs><g class="beacon"><circle cx="323" cy="575" r="10" fill="#ffed98"/><path d="M323 575 21 552V610Z" fill="url(#beam)" opacity=".8"/></g>
   ${[[1160,600],[534,685],[310,808],[424,669],[1220,427],[1388,260],[1138,869],[1200,808],[105,706],[700,895],[1570,503],[906,588]].map(([x,y],i)=>`<path class="glint" style="animation-delay:-${i*.79}s" fill="#fffce6" d="M${x} ${y}l2 7 11 2-11 2-2 7-2-7-11-2 11-2Z"/>`).join('')}
  </svg>
  <section class="title">
    <div class="flourish"><i></i>✦<i></i></div>
    <h1>The Living<br><em>Atlas</em></h1>
    <p>一个人的世界全图</p>
    <button id="openIndex">${icon('book')}图册索引${icon('arrow')}</button>
    <span class="swipe">←　滑动探索　→</span>
  </section>
  <nav aria-label="七个区域">${pins}</nav>
 </div>
 <div id="peek" hidden></div>
</main>
<footer class="console">
 <div class="clock">${icon('sun')}${icon('moon')}<time></time><small>LOCAL TIME</small><i></i>${button('motion','pause','暂停动态',icon('play'))}</div>
 <div class="hint"><svg width="16" height="19" viewBox="0 0 16 22" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1.5" y="1" width="13" height="20" rx="6.5"/><path d="M8 5v5"/></svg>拖动地图　·　滚轮缩放　·　点击地标进入</div>
 <div class="scale">${button('labels','layers','地图标注','<span>标注</span>')}<i></i>${button('minus','minus','缩小')}<output>100%</output>${button('plus','plus','放大')}${button('reset','center','恢复全景')}</div>
</footer>`
const build=(path,title,body,description)=>{
 const prefix=path?'../'.repeat(path.split('/').length):'./'
 const key=path.split('/')[0]||'home'
 if(path) fs.mkdirSync(path,{recursive:true})
 fs.writeFileSync((path?path+'/':'')+'index.html',`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Rainey Misty</title>
<meta name="description" content="${description}">
<link rel="icon" href="${prefix}assets/plates/rose.svg">
<link rel="stylesheet" href="${prefix}assets/css/atlas.css">
${path?`<link rel="stylesheet" href="${prefix}assets/css/chapters.css">`:''}
<script defer src="${prefix}interactions/atlas.js"></script>
${path?`<script defer src="${prefix}interactions/chapters.js"></script>`:''}
</head><body class="${key}${path.endsWith('resume')?' resume':''}">
${head(prefix,!path)}
${body}
${menu(prefix)}
</body></html>\n`)
}
fs.writeFileSync('assets/plates/rose.svg',rose)
build('', 'The Living Atlas',map,'一个人的世界全图。沿着七处地标，探索 Tingxu Chen 的个人档案、知识、风味与想象。')
const pages=chapters(icon)
for (const p of places) {
 const next=places[Number(p.num)%places.length]
 build(p.id,p.name+' · '+p.zh,`<main class="chapter">
 <div class="chapter-nav"><a href="../">←　世界全图</a><span>${p.num}　 /　 07</span></div>
 ${pages[p.id]}
 </main>
 <footer class="next"><a href="../">${icon('atlas')} 世界全图</a><a href="../${next.id}/">${next.name}　${next.zh} ${icon('arrow')}</a></footer>`,p.description)
}
build('identity/resume','Tingxu Chen · 简历',pages.resume,'Tingxu Chen 的教育、实践经历与研究兴趣。')
