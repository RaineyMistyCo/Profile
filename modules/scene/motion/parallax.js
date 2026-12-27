(World => {
  'use strict';
  World.createParallax = (scene, transform, state, reduced) => {
    const layers = World.layers.map(({ id, depth }) => ({
      depth, vertical: id === 'landscape', move: transform(scene.layers.get(id)), x: 0, y: 0
    }));
    let lastX, lastY;
    function positionLayers() {
      const dx = reduced.matches ? 0 : state.pointerX * 10;
      const dy = reduced.matches ? 0 : state.pointerY * 3 + state.scroll * 4;
      if (dx === lastX && dy === lastY) return;
      lastX = dx;
      lastY = dy;
      for (const layer of layers) {
        // Suppress the subpixel tail of a pointer tween on large image layers.
        const x = Math.round(dx * layer.depth * 16) / 16;
        const y = layer.vertical ? Math.round(dy * layer.depth * 16) / 16 : 0;
        if (x === layer.x && y === layer.y) continue;
        layer.move.setTranslate(x, y);
        layer.x = x;
        layer.y = y;
      }
    }
    return positionLayers;
  };
})(window.ProfileWorld);
