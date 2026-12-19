/* Composition root: art definitions, movement and content meet only here. */
(() => {
  'use strict';
  const World = window.ProfileWorld;
  const root = document;
  const viewport = root.querySelector('[data-world-viewport]');
  const svg = root.querySelector('[data-world-svg]');
  if (!viewport || !svg) return;
  const scene = World.renderScene(svg);
  const motion = World.createMotion(scene);
  // The initial viewBox and deep links need the enhanced viewport dimensions.
  root.body.classList.add('is-enhanced');
  const camera = World.createCamera(scene, viewport, motion);
  let explorer;
  const content = World.createContent(root, () => explorer?.clear());
  explorer = World.bindExploration({ root, viewport, scene, camera, motion, content });
  root.querySelector('[data-world-controls]').hidden = false;
  explorer.route();
})();
