const fs = require('node:fs');
const html = fs.readFileSync('index.html','utf8').replaceAll('\r','');
const stylesheet = html.match(/href="(profile\.css(?:\?[^"]*)?)"/)[1];
const extract = (from,to) => html.slice(html.indexOf(from),html.indexOf(to,html.indexOf(from)));
const pages = { scene:'完整街区', composition:'构图', buildings:'建筑', vegetation:'植物', characters:'人物', underground:'地层', camera:'镜头', 'reading-panel':'阅读面板', playback:'播放控制' };
const viewport = extract('<div class="world-viewport"', '</section>')
  .replace('src="assets/', 'src="../assets/')
  .replace('</noscript>', '</noscript>\n        <div class="world-tooltip" data-world-tooltip aria-hidden="true" hidden></div>') + '  ';
const toolbar = extract('<div class="world-toolbar"', '</div>') +
  '<select aria-label="播放速度" data-world-speed><option>0.5</option><option selected>1</option><option>1.5</option><option>2</option></select></div>';
const panel = extract('<nav class="topic-nav','</nav>') + '</nav><details data-profile-library hidden></details>' + extract('<aside class="profile-sheet"', '</aside>')+'</aside>';
const scripts = extract('<script defer src="assets/vendor','<script defer src="modules/atlas/').replaceAll('src="','src="../');
for (const [id,label] of Object.entries(pages)) {
  const nav = Object.entries(pages).map(([key,title]) =>
    '<a href="'+key+'.html"'+(id===key?' aria-current="page"':'')+'>'+title+'</a>').join('\n    ');
  const body = id === 'reading-panel' ? panel : '<section class="sample">'+viewport+(id==='playback'?toolbar:'')+'</section>';
  fs.writeFileSync('previews/'+id+'.html',`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${label} · Profile</title>
  <link rel="stylesheet" href="../${stylesheet}">
  <link rel="stylesheet" href="preview.css">
  <script src="../adaptive-motion.js"></script>
  ${scripts.trim()}
  <script defer src="preview.js"></script>
</head>
<body data-preview="${id}" class="is-enhanced">
  <nav class="pages">
    <a href="../index.html">Profile.</a>
    ${nav}
  </nav>
  <main>
    <h1>${label}</h1>
    <div id="tools"></div>
    ${body.trim()}
    <output aria-live="polite"></output>
  </main>
</body>
</html>
`);
}
