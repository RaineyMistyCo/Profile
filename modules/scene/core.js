(World => {
  'use strict';
  World.define = (layer, objects) => {
    for (const art of objects) {
      const id = art.id;
      if (!World.placement[id]) throw Error('Missing placement: '+id);
      World.objects.push({ layer, ...art, ...World.placement[id], ...World.animation[id], ...World.targets[id] });
    }
  };
})(window.ProfileWorld);
