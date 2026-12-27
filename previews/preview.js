(() => {
  const World = window.ProfileWorld;
  const mode = document.body.dataset.preview;
  const tools = document.getElementById('tools');
  const status = document.querySelector('output');
  if (mode === 'reading-panel') {
    // Exercise the real panel with local samples, keeping the published library unique.
    const library = document.querySelector('[data-profile-library]');
    for (const [id, topic] of Object.entries(World.topics)) {
      const section = document.createElement('section');
      section.id = id;
      section.innerHTML = '<h2>'+topic.label+'</h2><p>这是独立阅读预览。使用下方箭头切换栏目。</p>';
      library.append(section);
    }
    const panel = World.createContent(document, () => {}, { localOnly: true });
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (link) { event.preventDefault(); panel.show(link.hash.slice(1), link); }
    });
    status.value = '示例内容 · 点击栏目打开阅读面板';
    panel.show('education');
    return;
  }
  const viewport = document.querySelector('[data-world-viewport]');
  const svg = viewport.querySelector('svg');
  const sample = viewport.parentElement;
  const button = (label, action) => {
    const el = document.createElement('button');
    el.textContent = label;
    el.onclick = () => action(el);
    tools.append(el);
  };
  function toggle(title, checked, change) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.onchange = () => change(input.checked);
    label.append(input, title);
    tools.append(label);
  }
  const scene = World.createScene(viewport, { assetRoot: "../" });
  scene.onSelect(({ topic }) => { status.value = World.topics[topic].label; });
  scene.onClear(() => { status.value = ''; });
  if (mode === 'playback') {
    World.bindPlayback(document, scene);
    return;
  }
  button('全景', scene.overview);
  button('暂停', el => {
    if (scene.paused) scene.play(); else scene.pause();
    el.textContent = scene.paused ? '播放' : '暂停';
  });
  button('展开 / 收起地层', () => scene.expanded ? scene.collapseUnderground() : scene.expandUnderground());
  button('恢复默认', () => location.reload());
  const layerNames = {landscape:'远景',underground:'地下',buildings:'建筑',vegetation:'植物',community:'人物'};
  const solo = mode === 'characters' ? 'community' : mode;
  for (const [id, label] of Object.entries(layerNames)) {
    const layer = svg.querySelector('[data-scene-layer="'+id+'"]');
    const show = !(solo in layerNames) || id === solo;
    layer.style.display = show ? '' : 'none';
    if (mode === 'composition') toggle(label, true, visible => layer.style.display = visible ? '' : 'none');
  }
  if (mode === 'underground') scene.expandUnderground();
  if (mode === 'camera' || mode === 'buildings' || mode === 'underground') {
    for (const record of World.objects) {
      if (record.topic && (mode === 'camera' || record.layer === solo))
        button(record.id, () => scene.focus(record.id));
    }
  }
  if (mode === 'composition') {
    toggle('点击范围', false, on => sample.classList.toggle('hits', on));
    const grid = World.node('g', {'pointer-events':'none',fill:'#18352e','font-size':18});
    for (let x=0;x<=1600;x+=100) {
      grid.append(World.node('path',{d:'M'+x+' 0v1120',stroke:'#18352e44'}));
      const label = World.node('text',{x:x+4,y:22});
      label.textContent=x;
      grid.append(label);
    }
    for (let y=100;y<=1120;y+=100) {
      grid.append(World.node('path',{d:'M0 '+y+'h1600',stroke:'#18352e44'}));
      const label = World.node('text',{x:4,y:y-4});
      label.textContent=y;
      grid.append(label);
    }
    toggle('坐标', false, on => on ? svg.append(grid) : grid.remove());
    toggle('对象边界', false, on => {
      svg.querySelectorAll('[data-box]').forEach(node => node.remove());
      if (!on) return;
      for (const art of svg.querySelectorAll('.object-art')) {
        const {x,y,width,height}=art.getBBox();
        art.append(World.node('rect',{x,y,width,height,fill:'none',stroke:'#a44729','pointer-events':'none','data-box':''}));
      }
    });
    viewport.addEventListener('pointermove', event => {
      const pt = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      status.value = 'X '+Math.round(pt.x)+'   Y '+Math.round(pt.y);
    });
  }
})();
