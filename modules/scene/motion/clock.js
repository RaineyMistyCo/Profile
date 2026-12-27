(World => {
  'use strict';
  World.createClock = (scene, state, reduced, render) => {
    let visible = true, running = false, frame, last, observer;
    const controller = new AbortController();
    const { signal } = controller;
    // Unsubscribe dormant scenes completely. Expansion and pointer tweens can
    // still redraw the page independently of the walk and wind clock.
    const tick = (time, delta) => render(delta / 1000);
    function loop(now) {
      render((now - last) / 1000);
      last = now;
      frame = requestAnimationFrame(loop);
    }
    function syncClock() {
      const active = !signal.aborted && visible && !document.hidden && !state.paused && !reduced.matches;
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

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        visible = entries[entries.length - 1].isIntersecting;
        syncClock();
      });
      observer.observe(scene.svg);
    }
    document.addEventListener('visibilitychange', syncClock, { signal });
    reduced.addEventListener('change', () => { syncClock(); render(0, true); }, { signal });
    return {
      get running() { return running; },
      syncClock,
      destroy() { visible = false; syncClock(); observer?.disconnect(); controller.abort(); }
    };
  };
})(window.ProfileWorld);
