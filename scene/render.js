(World => {
  World.renderScene = svg => {
    const n = World.node;
    const defs = n('defs');
    defs.innerHTML = `<radialGradient id="sky-wash" cx="50%" cy="65%" r="65%"><stop stop-color="#edf0d9"/><stop offset=".65" stop-color="#c4d5c0"/><stop offset="1" stop-color="#aec4ad"/></radialGradient><radialGradient id="sun-wash"><stop stop-color="#f7e6a2"/><stop offset="1" stop-color="#f0d27c"/></radialGradient><linearGradient id="earth-wash" x2="0" y2="1"><stop stop-color="#d9d2bd"/><stop offset=".25" stop-color="#ede7d5"/><stop offset="1" stop-color="#e0d9c6"/></linearGradient><clipPath id="above-ground"><rect x="-800" y="-530" width="1600" height="540"/></clipPath><clipPath id="habitat-window" clipPathUnits="objectBoundingBox"><path d="M0 .2C.18-.06 .8-.07 1 .18C.91 .75 .72 1 .5 1S.09 .75 0 .2Z"/></clipPath><filter id="paper-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="3" seed="17" result="noise"/><feColorMatrix in="noise" type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".18"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in" result="grain"/><feBlend in="SourceGraphic" in2="grain" mode="multiply"/></filter>`;
    svg.append(defs);
    const layers = new Map();
    World.layers.forEach(layer => { const group = n('g', { 'data-scene-layer': layer.id }); svg.append(group); layers.set(layer.id, group); });
    const objects = new Map();
    World.objects.forEach(definition => {
      const outer = n('g', { class: 'scene-object', transform: `translate(${definition.x || 0} ${definition.y || 0})`, 'data-scene-object': definition.id });
      const motion = n('g', { 'data-object-motion': '' });
      const art = n('g', { class: 'object-art' });
      const attributes = { fill: definition.fill || 'none' };
      if (definition.opacity !== undefined) attributes.opacity = definition.opacity;
      if (definition.texture) attributes.filter = 'url(#paper-grain)';
      if (definition.clip) attributes['clip-path'] = definition.clip;
      if (definition.kind === 'image') {
        const image = n('image', { href: definition.asset, width: definition.width, height: definition.height, preserveAspectRatio: 'xMidYMax meet' });
        if (definition.clip) art.setAttribute('clip-path', definition.clip);
        art.append(image);
      } else if (definition.kind === 'path') art.append(n('path', { ...attributes, d: definition.path }));
      else if (definition.kind === 'circle') art.append(n('circle', { ...attributes, cx: 0, cy: 0, r: definition.radius }));
      else if (definition.kind === 'rect') art.append(n('rect', { ...attributes, width: definition.width, height: definition.height }));
      else art.append(World.drawCharacter(definition));
      if (definition.mirror) art.setAttribute('transform', `translate(${definition.width} 0) scale(-1 1)`);
      motion.append(art);
      if (definition.topic) {
        outer.dataset.topic = definition.topic;
        outer.setAttribute('role', 'button');
        outer.setAttribute('tabindex', '0');
        outer.setAttribute('aria-label', definition.label || World.topics[definition.topic].label);
        const box = definition.bounds || { x: 0, y: 0, width: definition.width, height: definition.height };
        if (definition.kind !== 'path') motion.append(n('rect', { class: 'scene-hit', x: Math.min(0, box.width / 2 - 42), y: -8, width: Math.max(box.width, 84), height: box.height + 16 }));
        motion.append(n('rect', { class: 'scene-focus', x: box.x, y: box.y, width: box.width, height: box.height, rx: 5 }));
        const label = n('text', { class: 'scene-label', x: box.x + box.width / 2, y: box.y - 16, 'text-anchor': 'middle' });
        label.textContent = definition.label;
        motion.append(label);
      }
      outer.append(motion);
      layers.get(definition.layer).append(outer);
      objects.set(definition.id, { definition, outer, motion, limbs: [...outer.querySelectorAll('[data-limb]')], wheels: [...outer.querySelectorAll('[data-wheel]')], offset: { x: 0, y: 0 } });
    });
    return { svg, layers, objects };
  };
})(window.ProfileWorld);
