(World => {
  World.renderScene = svg => {
    const n = World.node;
    const defs = n('defs');
    defs.innerHTML = `
      <linearGradient id="sky-wash" x2="0" y2="1">
        <stop stop-color="#a7c6bd"/><stop offset=".48" stop-color="#eaf0d8"/><stop offset=".7" stop-color="#fdf5dc"/>
      </linearGradient>
      <linearGradient id="sun-wash" x2="0" y2="1">
        <stop stop-color="#f1b44d"/><stop offset="1" stop-color="#fae49f"/>
      </linearGradient>
      <linearGradient id="earth-wash" x2="0" y2="1">
        <stop stop-color="#796147"/><stop offset=".08" stop-color="#c5aa83"/><stop offset=".45" stop-color="#ecdbb9"/><stop offset="1" stop-color="#f6efda"/>
      </linearGradient>
      <linearGradient id="amber-wash" x2=".2" y2="1">
        <stop stop-color="#cd8734"/><stop offset="1" stop-color="#f7d888"/>
      </linearGradient>
      <linearGradient id="sage-wash" x2=".1" y2="1">
        <stop stop-color="#658b7c"/><stop offset="1" stop-color="#b9ccaa"/>
      </linearGradient>
      <linearGradient id="clay-wash" x2="0" y2="1">
        <stop stop-color="#b75939"/><stop offset="1" stop-color="#d99767"/>
      </linearGradient>
      <clipPath id="above-ground"><rect x="-550" y="-540" width="1100" height="540"/></clipPath>
      <clipPath id="street"><rect x="-200" y="-400" width="2000" height="938"/></clipPath>
      <clipPath id="tree-line"><rect width="866" height="151"/></clipPath>
      <clipPath id="habitat-window"><path id="wetland-outline" d="M0 121Q171 23 353 10Q536 18 706 121Q611 354 353 354T0 121Z"/></clipPath>`;
    svg.append(defs);
    const layers = new Map();
    World.layers.forEach(layer => { const group = n('g', { 'data-scene-layer': layer.id }); svg.append(group); layers.set(layer.id, group); });
    layers.get('buildings').setAttribute('clip-path', 'url(#street)');
    const objects = new Map();
    World.objects.forEach(definition => {
      const outer = n('g', { class: 'scene-object', transform: `translate(${definition.x || 0} ${definition.y || 0})`, 'data-scene-object': definition.id });
      const motion = n('g', { 'data-object-motion': '' });
      const art = n('g', { class: 'object-art' });
      const clipWindow = definition.windowHeight ? defs.querySelector('#habitat-window path') : null;
      const attributes = { fill: definition.fill || 'none' };
      if (definition.opacity !== undefined) attributes.opacity = definition.opacity;
      if (definition.clip) attributes['clip-path'] = definition.clip;
      if (definition.kind === 'image') {
        const image = n('image', { href: definition.asset, width: definition.width, height: definition.height, preserveAspectRatio: 'xMidYMax meet' });
        // Clip the wetland hit target with the same aperture as the picture.
        if (definition.clip) (clipWindow ? motion : art).setAttribute('clip-path', definition.clip);
        if (definition.opacity !== undefined) image.setAttribute('opacity', definition.opacity);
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
        if (definition.hitPath) {
          // Keep transparent image margins out of the clickable skyline.
          art.setAttribute('pointer-events', 'none');
          motion.append(n('path', { class: 'scene-hit', d: definition.hitPath }));
        } else if (definition.kind !== 'path') {
          const width = Math.max(box.width, 96);
          motion.append(n('rect', { class: 'scene-hit', x: (box.width - width) / 2, y: -10, width, height: box.height + 20 }));
        }
        const outline = definition.hitPath || definition.path;
        if (clipWindow) motion.append(n('use', { class: 'scene-focus', href: '#wetland-outline' }));
        else if (outline) motion.append(n('path', { class: 'scene-focus', d: outline }));
        else motion.append(n('rect', { class: 'scene-focus', ...box, rx: 5 }));
      }
      outer.append(motion);
      layers.get(definition.layer).append(outer);
      objects.set(definition.id, { definition, outer, motion, art, clipWindow, limbs: [...outer.querySelectorAll('[data-limb]')], wheels: [...outer.querySelectorAll('[data-wheel]')], offset: { x: 0, y: 0 } });
    });
    return { svg, layers, objects };
  };
})(window.ProfileWorld);
