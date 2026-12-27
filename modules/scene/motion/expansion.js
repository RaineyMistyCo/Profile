(World => {
  'use strict';
  World.applyExpansion = (record, state) => {
    const def = record.definition;
    if (record.clipWindow) {
      const scale = def.windowHeight + (1 - def.windowHeight) * state.expansion;
      record.clipWindow.setAttribute('transform', `scale(1 ${scale})`);
      record.art.setAttribute('transform', `translate(0 ${(scale - 1) * def.height * .62})`);
    }
  };
  World.expand = (tween, state, value) => tween(state, { expansion: value ? 1 : 0 }, .9);
})(window.ProfileWorld);
