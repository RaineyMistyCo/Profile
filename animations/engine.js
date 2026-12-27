(World => {
  'use strict';
  World.createMotion = scene => {
    const reduced = window.siteMotion;
    const state = { speed: 1, paused: false, expansion: 0, pointerX: 0, pointerY: 0, scroll: 0 };
    let clock = 0, expansionTarget = false, lastExpansion = -1;
    let visible = true, running = false, frame, last;
    let streetClock = 0, readingPortrait = false;
    // Keep live SVG transforms instead of parsing a new attribute per frame.
    function transform(node) {
      return node.transform.baseVal.initialize(scene.svg.createSVGTransform());
    }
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
    const animated = [...scene.objects.values()].filter(({ definition }) => definition.motion || definition.expansion);
    function joint(node, strength = 1) {
      const { pivotX, pivotY } = node.dataset;
      return { rotation: transform(node), x: Number(pivotX), y: Number(pivotY), strength };
    }
    for (const record of animated) {
      record.pose = transform(record.motion);
      const ride = record.definition.motion?.type === 'ride';
      record.joints = record.limbs.map(node => {
        const name = node.dataset.limb;
        const arm = name.includes('arm');
        const strength = ride ? (arm ? 0 : 13) : (arm ? 13 : 18);
        return joint(node, name.startsWith('back') ? -strength : strength);
      }).filter(part => part.strength);
      record.spokes = record.wheels.map(node => joint(node));
    }
    const tween = (object, values, duration = .6) => {
      if (window.gsap && !reduced.matches) return gsap.to(object, {
        ...values, duration, ease: 'power2.out', overwrite: 'auto',
        onUpdate() { if (!running) render(0); }
      });
      Object.assign(object, values);
      render(0);
      return null;
    };
    function render(delta, force = false) {
      if (running) {
        const step = Math.min(delta, .05) * state.speed;
        clock += step;
        if (!readingPortrait) streetClock += step;
      }
      positionLayers();
      const resizing = lastExpansion !== state.expansion;
      lastExpansion = state.expansion;
      if (!force && !resizing && !running) return;
      animated.forEach(record => {
        const def = record.definition;
        const motion = def.motion;
        if (!motion && (!def.expansion || !resizing)) return;
        let x = 0, y = (def.expansion || 0) * state.expansion;
        if (motion?.type === 'walk' || motion?.type === 'ride') {
          if (readingPortrait) return;
          const phase = (streetClock / motion.duration + motion.phase) % 1;
          x = motion.fromX + (motion.toX - motion.fromX) * phase;
          const step = streetClock / motion.stride * Math.PI * 2;
          const swing = Math.sin(step);
          y += reduced.matches ? 0 : swing * .6;
          for (const part of record.joints) part.rotation.setRotate(swing * part.strength, part.x, part.y);
          for (const wheel of record.spokes) wheel.rotation.setRotate((streetClock * 200) % 360, wheel.x, wheel.y);
        } else if (motion?.type === 'sway') {
          // Round to 1/20 degree, less than 0.15 scene units at the tallest reed tip.
          const angle = reduced.matches ? 0 : Math.round(Math.sin(clock * .65 + motion.phase) * motion.amount * 20) / 20;
          if (angle === record.angle) return;
          record.angle = angle;
          record.pose.setRotate(angle, def.width / 2, def.height);
          return;
        }
        record.offset.x = x;
        record.offset.y = y;
        if (record.clipWindow) {
          const scale = def.windowHeight + (1 - def.windowHeight) * state.expansion;
          record.clipWindow.setAttribute('transform', `scale(1 ${scale})`);
          record.art.setAttribute('transform', `translate(0 ${(scale - 1) * def.height * .62})`);
        }
        record.pose.setTranslate(x, y);
      });
    }
    // Unsubscribe dormant scenes completely. Expansion and pointer tweens can
    // still redraw the page independently of the walk and wind clock.
    const tick = (time, delta) => render(delta / 1000);
    function loop(now) {
      render((now - last) / 1000);
      last = now;
      frame = requestAnimationFrame(loop);
    }
    function syncClock() {
      const active = visible && !document.hidden && !state.paused && !reduced.matches;
      if (active === running) return;
      running = active;
      if (window.gsap) {
        if (active) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      } else if (active) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      } else cancelAnimationFrame(frame);
    }
    render(0, true);
    syncClock();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[entries.length - 1].isIntersecting;
        syncClock();
      }).observe(scene.svg);
    }
    document.addEventListener('visibilitychange', syncClock);
    reduced.addEventListener('change', () => { syncClock(); render(0, true); });
    World.animatePanel = panel => {
      if (window.gsap) gsap.killTweensOf(panel);
      if (window.gsap && !reduced.matches) gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out', overwrite: true });
      else { panel.style.opacity = '1'; panel.style.transform = 'none'; }
    };
    return {
      state, reduced,
      holdStreet(value) { readingPortrait = value; },
      setSpeed(value) { state.speed = World.clamp(value, .1, 3); },
      setPaused(value) { state.paused = value; syncClock(); },
      setPointer(x, y) { if (!reduced.matches) tween(state, { pointerX: x, pointerY: y }); },
      setScroll(value) { state.scroll = value; positionLayers(); },
      expand(value) { expansionTarget = value; tween(state, { expansion: value ? 1 : 0 }, .9); },
      bounds(record) {
        const def = record.definition;
        const box = def.focus || def.bounds || { x: def.x || 0, y: def.y || 0, width: def.width || 80, height: def.height || 80 };
        return { ...box, x: box.x + record.offset.x, y: box.y + record.offset.y - (def.expansion || 0) * state.expansion + (def.expansion || 0) * (expansionTarget ? 1 : 0) };
      }
    };
  };
})(window.ProfileWorld);
