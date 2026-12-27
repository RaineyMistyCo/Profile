(World => {
  'use strict';
    World.animatePanel = panel => {
      if (window.gsap) gsap.killTweensOf(panel);
      if (window.gsap && !window.siteMotion.matches) gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out', overwrite: true });
      else { panel.style.opacity = '1'; panel.style.transform = 'none'; }
    };
})(window.ProfileWorld);
