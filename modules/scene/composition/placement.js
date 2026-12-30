(World => {
  'use strict';
  const { objects, scale, expansion, offset } = World.geometry;
  for (const id of [...Object.keys(scale), ...Object.keys(expansion), ...Object.keys(offset)]) {
    if (!objects[id]) throw Error('Unknown geometry object: ' + id);
  }
  World.placement = {};
  for (const [id, source] of Object.entries(objects)) {
    const item = { ...source };
    if (source.bounds) item.bounds = { ...source.bounds };
    if (id === 'habitat') item.focus = { ...source };
    const factor = scale[id] ?? 1;
    if (factor !== 1) {
      if (!Number.isFinite(factor) || factor <= 0) throw Error('Invalid scale: ' + id);
      // Keep the bottom of an image on the street. Paths use their reading box.
      const box = item.bounds || item;
      const anchorX = box.x + (box.width || 0) / 2;
      const anchorY = box.y + (box.height || 0);
      item.x = anchorX + (item.x - anchorX) * factor;
      item.y = anchorY + (item.y - anchorY) * factor;
      const bounds = item.focus || item.bounds;
      if (bounds) {
        bounds.x = anchorX + (bounds.x - anchorX) * factor;
        bounds.y = anchorY + (bounds.y - anchorY) * factor;
        bounds.width *= factor;
        bounds.height *= factor;
      }
    }
    if (id in offset) {
      const [dx, dy] = offset[id];
      if (![dx, dy].every(Number.isFinite)) throw Error('Invalid offset: ' + id);
      for (const box of [item, item.focus, item.bounds]) {
        if (box) { box.x += dx; box.y += dy; }
      }
    }
    if (id in expansion) item.expansion = expansion[id];
    World.placement[id] = item;
  }
})(window.ProfileWorld);
