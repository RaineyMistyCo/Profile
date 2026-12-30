(World => {
  'use strict';
  World.createScene = (viewport, { intro = null, assetRoot = "" } = {}) => {
    const svg = viewport.querySelector('[data-world-svg]');
    const scene = World.renderScene(svg, assetRoot);
    const motion = World.createMotion(scene);
    const camera = World.createCamera(scene, viewport, motion);
    const controller = new AbortController();
    const { signal } = controller;
    const on = (target, event, fn, options) => {
      const flags = options === true ? { capture: true } : options;
      target.addEventListener(event, fn, { ...flags, signal });
    };
    const bus = new EventTarget();
    const emit = name => detail => bus.dispatchEvent(new CustomEvent(name, { detail }));
    const events = { select: emit('select'), clear: emit('clear'), expand: emit('expand') };
    const state = { expanded: false, current: null, dragging: null, suppressClick: false };
    const bindings = {
      viewport, scene, motion, camera, state, on, signal, events, intro,
      tooltip: viewport.querySelector('[data-world-tooltip]'),
      sceneObject: target => target?.closest?.('[data-scene-object][data-topic]')
    };
    const updateLabel = bindings.updateLabel = World.bindTooltip(bindings);
    const { select, selectTopic, clear, setExpanded } = World.bindSelection(bindings);
    World.bindKeyboard({ ...bindings, select });
    World.bindGestures(bindings);
    function resize() {
      if (state.current) camera.focus(state.current);
      else camera.overview(true);
      if (state.focused || state.hovered) updateLabel();
    }
    const observer = window.ResizeObserver && new ResizeObserver(resize);
    if (observer) observer.observe(viewport);
    else on(window, 'resize', resize);
    const subscribe = name => fn => on(bus, name, event => fn(event.detail));
    return {
      onSelect: subscribe('select'), onClear: subscribe('clear'), onExpand: subscribe('expand'),
      selectTopic, resize, clear, signal,
      focus(id) {
        const record = scene.objects.get(id);
        if (record?.definition.topic) select(record);
        else if (record) camera.focus(record);
      },
      play: () => motion.setPaused(false), pause: () => motion.setPaused(true),
      setSpeed: motion.setSpeed, get paused() { return motion.state.paused; },
      reduced: motion.reduced, get expanded() { return state.expanded; },
      expandUnderground: () => setExpanded(true),
      collapseUnderground: () => setExpanded(false),
      overview: () => setExpanded(false),
      destroy() {
        controller.abort();
        observer?.disconnect();
        camera.destroy();
        motion.destroy();
        viewport.parentElement.classList.remove('has-selection','is-expanded');
        if (bindings.tooltip) bindings.tooltip.hidden = true;
        svg.querySelectorAll(':scope > defs, :scope > [data-scene-layer]').forEach(node => node.remove());
      }
    };
  };
})(window.ProfileWorld);
