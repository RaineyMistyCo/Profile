(World => {
  'use strict';
  const layers = [
    { id: 'landscape', depth: .2 }, { id: 'underground', depth: .4 },
    { id: 'buildings', depth: .65 }, { id: 'vegetation', depth: 1 }, { id: 'community', depth: .85 }
  ];
  World.layers = layers;
})(window.ProfileWorld);
