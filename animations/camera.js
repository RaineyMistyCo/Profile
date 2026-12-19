(World => {
  'use strict';
  World.createCamera = (scene, viewport, motion) => {
    const box = { x: 0, y: 0, width: 1600, height: 1120 };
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
      const height = expanded ? 1024 : 800;
      // On desktop, show the full street. Only phones start with a pannable crop.
      const phone = matchMedia('(max-width: 700px)').matches;
      const width = phone ? Math.min(1600, height * ratio) : Math.max(1600, height * ratio);
      go({ x: (1600 - width) / 2, y: (height - width / ratio) / 2, width, height: width / ratio }, instant, onComplete);
    }
    overview(true);
    return {
      box, overview,
      setExpanded(value) { expanded = value; },
      focus(record) {
        const bounds = motion.bounds(record);
        const ratio = aspect();
        let width = Math.max(400, bounds.width + 120), height = Math.max(300, bounds.height + 120);
        if (width / height < ratio) width = height * ratio;
        else height = width / ratio;
        const mobile = matchMedia('(max-width: 850px)').matches;
        if (record.definition.layer === 'community') {
          // A navigation link can be used even when its traveler is off the edge.
          bounds.x = World.clamp(bounds.x, 0, 1600 - bounds.width);
        }
        go({ x: bounds.x + bounds.width / 2 - width * (mobile ? .5 : .32), y: bounds.y + bounds.height / 2 - height * (mobile ? .42 : .5), width, height });
      },
      pan(dx, dy) {
        if (box.width >= 1600 && box.height >= (expanded ? 1024 : 800) - 1) return;
        tween?.kill();
        box.x = World.clamp(box.x - dx * box.width / viewport.clientWidth, Math.min(0, (1600 - box.width) / 2), Math.max(0, 1600 - box.width));
        box.y = World.clamp(box.y - dy * box.height / viewport.clientHeight, 0, Math.max(0, (expanded ? 1024 : 800) - box.height));
        apply();
      }
    };
  };
})(window.ProfileWorld);
