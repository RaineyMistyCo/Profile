(World => {
  'use strict';
  World.frameObject = (record, bounds, ratio) => {
    let width = Math.max(400, bounds.width + 120), height = Math.max(300, bounds.height + 120);
    if (width / height < ratio) width = height * ratio;
    else height = width / ratio;
    const mobile = matchMedia('(max-width: 850px)').matches;
    if (record.definition.layer === 'community') {
      // A navigation link can be used even when its traveler is off the edge.
      bounds.x = World.clamp(bounds.x, 0, World.size.width - bounds.width);
    }
    return { x: bounds.x + bounds.width / 2 - width * (mobile ? .5 : .32), y: bounds.y + bounds.height / 2 - height * (mobile ? .42 : .5), width, height };
  };
})(window.ProfileWorld);
