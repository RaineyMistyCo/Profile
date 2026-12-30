(World => {
  'use strict';
  const { paper, viewHeight, layers } = World.geometry;
  World.size = paper;
  World.viewHeight = viewHeight;
  World.layers = layers;
})(window.ProfileWorld);
