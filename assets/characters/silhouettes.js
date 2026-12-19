(World => {
  const n = World.node;
  function limb(name, d, x, y, width = 5) {
    return n('g', { 'data-limb': name, 'data-pivot-x': x, 'data-pivot-y': y }, [n('path', { d, fill: 'none', stroke: '#242a23', 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]);
  }
  World.drawCharacter = object => {
    const riding = object.kind === 'cyclist';
    const width = riding ? 124 : 42, height = riding ? 112 : 100;
    const art = n('g', { transform: `scale(${object.width / width} ${object.height / height})`, fill: '#242a23' });
    if (riding) {
      [27, 97].forEach(x => {
        const wheel = n('g', { 'data-wheel': '', 'data-pivot-x': x, 'data-pivot-y': 85 });
        wheel.append(n('circle', { cx: x, cy: 85, r: 24, fill: 'none', stroke: '#242a23', 'stroke-width': 2.5 }), n('path', { d: `M${x - 22} 85H${x + 22}M${x} 63V107`, stroke: '#242a23', 'stroke-width': 1 }));
        art.append(wheel);
      });
      art.append(n('path', { d: 'M27 85L51 53L70 85H27M51 53H87L97 85M70 85L87 53L82 42H93M43 50H59', fill: 'none', stroke: '#242a23', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), limb('back-leg', 'M61 52L74 66L62 86', 61, 52, 5), n('path', { d: 'M68 17L62 24Q55 24 44 47L47 54L65 60L74 50L64 40L69 28L73 21Z' }), n('circle', { cx: 70, cy: 16, r: 7 }), limb('front-arm', 'M64 31L76 45L87 46', 64, 31, 4), limb('front-leg', 'M65 56L79 73L68 88', 65, 56, 5));
    } else {
      art.append(limb('back-arm', 'M19 31L10 48L7 59', 19, 31, 4), limb('back-leg', 'M23 57L31 77L35 97', 23, 57), n('circle', { cx: 22, cy: 12, r: 7.6 }), n('path', { d: 'M19 16L19 22Q14 24 14 33L13 56L25 61L31 54L27 28L24 22L24 16Z' }), limb('front-arm', 'M24 30L31 45L34 53', 24, 30, 4), limb('front-leg', 'M18 56L13 77L7 97', 18, 56));
    }
    return art;
  };
})(window.ProfileWorld);
