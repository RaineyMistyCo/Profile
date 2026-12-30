(World => {
  'use strict';
  World.createCamera = (scene, viewport, motion) => {
    const box = { x: 0, y: 0, width: World.size.width, height: World.size.height };
    let tween = null, expanded = false;
    const aspect = () => Math.max(.25, viewport.clientWidth / Math.max(1, viewport.clientHeight));
    const apply = () => scene.svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
    function go(next, instant = false, onComplete) {
      tween?.kill();
      if (window.gsap && !motion.reduced.matches && !instant) tween = gsap.to(box, { ...next, duration: .9, ease: 'power2.inOut', overwrite: true, onUpdate: apply, onComplete });
      else { Object.assign(box, next); apply(); onComplete?.(); }
    }
    function overview(instant = false, onComplete) {
      const ratio = aspect();
      const height = expanded ? World.viewHeight.expanded : World.viewHeight.street;
      // Use the same layout decision as CSS, including after rotating a phone.
      const crop = getComputedStyle(viewport).getPropertyValue('--street-fit').trim() === 'crop';
      const width = crop ? Math.min(World.size.width, height * ratio) : Math.max(World.size.width, height * ratio);
      go({ x: (World.size.width - width) / 2, y: (height - width / ratio) / 2, width, height: width / ratio }, instant, onComplete);
    }
    overview(true);
    return {
      box, overview,
      destroy() { tween?.kill(); },
      setExpanded(value) { expanded = value; },
      focus(record) {
        const bounds = motion.bounds(record);
        const ratio = aspect();
        go(World.frameObject(record, bounds, ratio));
      },
      pan(dx, dy) {
        if (box.width >= World.size.width && box.height >= (expanded ? World.viewHeight.expanded : World.viewHeight.street) - 1) return;
        tween?.kill();
        box.x = World.clamp(box.x - dx * box.width / viewport.clientWidth, Math.min(0, (World.size.width - box.width) / 2), Math.max(0, World.size.width - box.width));
        box.y = World.clamp(box.y - dy * box.height / viewport.clientHeight, 0, Math.max(0, (expanded ? World.viewHeight.expanded : World.viewHeight.street) - box.height));
        apply();
      }
    };
  };
})(window.ProfileWorld);
