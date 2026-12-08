(World => {
  'use strict';
  World.createCamera = (scene, viewport, motion) => {
    const box = { x: 0, y: 0, width: 1600, height: 1120 };
    let tween = null, expanded = false;
    const aspect = () => Math.max(.25, viewport.clientWidth / Math.max(1, viewport.clientHeight));
    const apply = () => scene.svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
    function go(next, instant = false) {
      tween?.kill();
      if (window.gsap && !motion.reduced.matches && !instant) tween = gsap.to(box, { ...next, duration: .9, ease: 'power2.inOut', overwrite: true, onUpdate: apply });
      else { Object.assign(box, next); apply(); }
    }
    function overview(instant = false) {
      const height = World.size.height + (expanded ? 120 : 0);
      const ratio = aspect();
      let width = viewport.clientWidth < 720 ? Math.max(720, Math.min(1600, height * ratio)) : Math.max(1600, height * ratio);
      const viewHeight = Math.max(height, width / ratio);
      width = viewHeight * ratio;
      go({ x: (1600 - width) / 2, y: (height - viewHeight) / 2, width, height: viewHeight }, instant);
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
        const mobile = viewport.clientWidth < 720;
        go({ x: bounds.x + bounds.width / 2 - width * (mobile ? .5 : .38), y: bounds.y + bounds.height / 2 - height * (mobile ? .32 : .5), width, height });
      },
      pan(dx, dy) {
        tween?.kill();
        box.x = World.clamp(box.x - dx * box.width / viewport.clientWidth, Math.min(-120, (1600 - box.width) / 2), Math.max(120, 1720 - box.width));
        box.y = World.clamp(box.y - dy * box.height / viewport.clientHeight, Math.min(-100, (1120 - box.height) / 2), Math.max(100, 1240 - box.height));
        apply();
      }
    };
  };
})(window.ProfileWorld);
