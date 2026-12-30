(World => {
  'use strict';
  World.createMotion = scene => {
    const reduced = window.siteMotion;
    const state = { speed: 1, paused: false, expansion: 0, pointerX: 0, pointerY: 0, scroll: 0 };
    let clock = 0, expansionTarget = false, lastExpansion = -1;
    let streetClock = 0, readingPortrait = false;
    // Keep live SVG transforms instead of parsing a new attribute per frame.
    function transform(node) {
      return node.transform.baseVal.initialize(scene.svg.createSVGTransform());
    }
    const positionLayers = World.createParallax(scene, transform, state, reduced);
    const animated = [...scene.objects.values()].filter(({ definition }) => definition.motion || definition.expansion);
    World.prepareCharacters(animated, transform);
    const tween = (object, values, duration = .6) => {
      if (window.gsap && !reduced.matches) return gsap.to(object, {
        ...values, duration, ease: 'power2.out', overwrite: 'auto',
        onUpdate() { if (!ticker.running) render(0); }
      });
      Object.assign(object, values);
      render(0);
      return null;
    };
    function render(delta, force = false) {
      if (ticker.running) {
        const step = Math.min(delta, .05) * state.speed;
        clock += step;
        if (!readingPortrait) streetClock += step;
      }
      positionLayers();
      const resizing = lastExpansion !== state.expansion;
      lastExpansion = state.expansion;
      if (!force && !resizing && !ticker.running) return;
      animated.forEach(record => {
        const def = record.definition;
        const motion = def.motion;
        if (!motion && (!def.expansion || !resizing)) return;
        let x = 0, y = (def.expansion || 0) * state.expansion;
        if (motion?.type === 'walk' || motion?.type === 'ride') {
          if (readingPortrait) return;
          ({ x, y } = World.moveCharacter(record, streetClock, reduced, y));
        } else if (motion?.type === 'sway') {
          World.sway(record, clock, reduced);
          return;
        }
        record.offset.x = x;
        record.offset.y = y;
        World.applyExpansion(record, state);
        record.pose.setTranslate(x, y);
      });
    }
    const ticker = World.createClock(scene, state, reduced, render);
    render(0, true);
    ticker.syncClock();
    return {
      state, reduced,
      destroy() { ticker.destroy(); window.gsap?.killTweensOf(state); },
      holdStreet(value) { readingPortrait = value; },
      setSpeed(value) { state.speed = World.clamp(value, .1, 3); },
      setPaused(value) { state.paused = value; ticker.syncClock(); },
      setPointer(x, y) { if (!reduced.matches) tween(state, { pointerX: x, pointerY: y }); },
      setScroll(value) { state.scroll = value; positionLayers(); },
      expand(value) { expansionTarget = value; World.expand(tween, state, value); },
      bounds(record) {
        const def = record.definition;
        const factor = World.geometry.scale[def.id] ?? 1;
        const box = def.focus || def.bounds || { x: def.x || 0, y: def.y || 0, width: (def.width || 80) * factor, height: (def.height || 80) * factor };
        return { ...box, x: box.x + record.offset.x, y: box.y + record.offset.y - (def.expansion || 0) * state.expansion + (def.expansion || 0) * (expansionTarget ? 1 : 0) };
      }
    };
  };
})(window.ProfileWorld);
