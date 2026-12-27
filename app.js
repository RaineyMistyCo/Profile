(() => {
  'use strict';
  const World = window.ProfileWorld;
  const viewport = document.querySelector('[data-world-viewport]');
  if (!viewport) return;
  document.body.classList.add('is-enhanced');
  const scene = World.createScene(viewport, { intro: document.querySelector('.profile-intro') });
  const content = World.createContent(document, () => topics.clear());
  const topics = World.bindTopics(document, scene, content);
  World.bindPlayback(document, scene);
  topics.route();
})();
