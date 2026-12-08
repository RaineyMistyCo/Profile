(World => {
  'use strict';
  World.createMotion = scene => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const state = { speed: 1, paused: false, expansion: 0, pointerX: 0, pointerY: 0, scroll: 0 };
    let clock = 0, expansionTarget = false;
    const tween = (object, values, duration = .6) => {
      if (window.gsap && !reduced.matches) return gsap.to(object, { ...values, duration, ease: 'power2.out', overwrite: 'auto' });
      Object.assign(object, values);
      render(0);
      return null;
    };
    function render(delta) {
      if (!state.paused && !reduced.matches) clock += Math.min(delta, .05) * state.speed;
      World.layers.forEach(layer => {
        const x = reduced.matches ? 0 : state.pointerX * 12 * layer.depth;
        const y = reduced.matches ? 0 : (state.pointerY * 4 + state.scroll * 9) * layer.depth;
        scene.layers.get(layer.id).setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)})`);
      });
      scene.objects.forEach(record => {
        const def = record.definition;
        const motion = def.motion;
        let x = 0, y = (def.expansion || 0) * state.expansion, angle = 0;
        if (motion?.type === 'walk' || motion?.type === 'ride') {
          const phase = (clock / motion.duration + motion.phase) % 1;
          x = motion.fromX + (motion.toX - motion.fromX) * phase;
          const step = clock / motion.stride * Math.PI * 2;
          y += reduced.matches ? 0 : Math.sin(step) * .6;
          record.limbs.forEach(limb => {
            const name = limb.dataset.limb;
            const sign = name.startsWith('back') ? -1 : 1;
            const strength = motion.type === 'ride' ? (name.includes('arm') ? 0 : 13) : (name.includes('arm') ? 13 : 18);
            limb.setAttribute('transform', `rotate(${Math.sin(step) * sign * strength} ${limb.dataset.pivotX} ${limb.dataset.pivotY})`);
          });
          record.wheels.forEach(wheel => wheel.setAttribute('transform', `rotate(${clock * 200} ${wheel.dataset.pivotX} ${wheel.dataset.pivotY})`));
        } else if (motion?.type === 'sway' && !reduced.matches) angle = Math.sin(clock * .65 + motion.phase) * motion.amount;
        record.offset = { x, y };
        record.motion.setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${angle.toFixed(3)} ${(def.width || 0) / 2} ${def.height || 0})`);
      });
    }
    if (window.gsap) gsap.ticker.add((time, deltaTime) => { if (!document.hidden) render(deltaTime / 1000); });
    else {
      let last = performance.now();
      const loop = now => { if (!document.hidden) render((now - last) / 1000); last = now; requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    render(0);
    reduced.addEventListener('change', () => render(0));
    World.animatePanel = panel => {
      if (window.gsap) gsap.killTweensOf(panel);
      if (window.gsap && !reduced.matches) gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out', overwrite: true });
      else { panel.style.opacity = '1'; panel.style.transform = 'none'; }
    };
    return {
      state, reduced,
      setSpeed(value) { state.speed = World.clamp(value, .1, 3); },
      setPaused(value) { state.paused = value; },
      setPointer(x, y) { tween(state, { pointerX: x, pointerY: y }); },
      setScroll(value) { state.scroll = value; },
      expand(value) { expansionTarget = value; tween(state, { expansion: value ? 1 : 0 }, .9); },
      bounds(record) {
        const def = record.definition;
        const box = def.focus || def.bounds || { x: def.x || 0, y: def.y || 0, width: def.width || 80, height: def.height || 80 };
        return { ...box, x: box.x + record.offset.x, y: box.y + record.offset.y - (def.expansion || 0) * state.expansion + (def.expansion || 0) * (expansionTarget ? 1 : 0) };
      }
    };
  };
})(window.ProfileWorld);
