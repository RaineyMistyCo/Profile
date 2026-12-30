(() => {
  'use strict';
  const World = window.ProfileWorld;
  const viewport = document.querySelector('[data-world-viewport]');
  if (!viewport) return;
  const { page, paper, viewHeight, frame } = World.geometry;
  const style = document.documentElement.style;
  for (const [name, value] of Object.entries(page)) style.setProperty('--' + name, value);
  for (const [name, height] of Object.entries(viewHeight)) {
    style.setProperty('--ratio-' + name, paper.width + ' / ' + height);
  }
  const requested = new URLSearchParams(location.search).get('frame');
  const shape = ['circle', 'square', 'rectangle', 'street'].includes(requested) ? requested : frame.shape;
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
