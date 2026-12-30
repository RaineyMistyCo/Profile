(() => {
  'use strict';
  const World = window.ProfileWorld;
  const viewport = document.querySelector('[data-world-viewport]');
  if (!viewport) return;
  const { page, paper, viewHeight, frame, introReference } = World.geometry;
  const style = document.documentElement.style;
  const requested = new URLSearchParams(location.search).get('frame');
  if (!['street', 'circle', 'square', 'rectangle'].includes(requested)) {
    World.mountAtlas(document);
    return;
  }
  style.setProperty('--expansion-ratio', viewHeight.expanded / viewHeight.street);
  for (const [name, value] of Object.entries(page)) style.setProperty('--' + name, value);
  for (const [name, height] of Object.entries(viewHeight)) {
    style.setProperty('--ratio-' + name, paper.width + ' / ' + height);
    // Convert the academy roof from scene units to the fitted desktop viewBox.
    const scale = `min(100cqw / ${paper.width}, 100cqh / ${height})`;
    const rise = height / 2 - World.placement[introReference].y;
    style.setProperty('--roof-' + name, `calc(50cqh - ${rise} * ${scale})`);
  }
  const shape = requested;
  if (shape !== 'street') {
    const ratio = shape === 'rectangle' ? frame.ratio : 1;
    viewport.dataset.frame = shape;
    style.setProperty('--frame-ratio', ratio);
    style.setProperty('--frame-size', frame.size);
    style.setProperty('--frame-x', frame.x);
    style.setProperty('--frame-y', frame.y);
  }
  document.body.classList.add('is-enhanced');
  const scene = World.createScene(viewport, { intro: document.querySelector('.profile-intro') });
  const content = World.createContent(document, () => topics.clear());
  const topics = World.bindTopics(document, scene, content);
  World.bindPlayback(document, scene);
  topics.route();
})();
