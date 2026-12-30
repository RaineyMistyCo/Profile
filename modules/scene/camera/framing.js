(World => {
  'use strict';
  World.frameObject = (record, bounds, ratio) => {
    const { minWidth, minHeight, padding, mobile, desktop } = World.geometry.camera;
    let width = Math.max(minWidth, bounds.width + 2*padding), height = Math.max(minHeight, bounds.height + 2*padding);
    if (width / height < ratio) width = height * ratio;
    else height = width / ratio;
    const anchor = matchMedia('(max-width: 850px)').matches ? mobile : desktop;
    if (record.definition.layer === 'community') {
      // A navigation link can be used even when its traveler is off the edge.
      bounds.x = World.clamp(bounds.x, 0, World.size.width - bounds.width);
    }
    return { x: bounds.x + bounds.width / 2 - width * anchor.x, y: bounds.y + bounds.height / 2 - height * anchor.y, width, height };
  };
})(window.ProfileWorld);
