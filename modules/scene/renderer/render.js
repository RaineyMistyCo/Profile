(World => {
  World.renderScene = (svg, assetRoot = "") => {
    const n = World.node;
    const defs = n('defs');
    defs.innerHTML = World.materials + World.masks;
    const { ground, objects: layout, scale } = World.geometry;
    const street = defs.querySelector('#street rect');
    street.setAttribute('height', ground + 403);
    street.setAttribute('width', layout.promenade.width);
    const sky = defs.querySelector('#above-ground rect');
    const r = layout['sky-disc'].radius;
    const w = Math.max(550, r), h = Math.max(540, r);
    for (const [key, value] of Object.entries({ x: -w, y: -h, width: 2*w, height: h })) {
      sky.setAttribute(key, value);
    }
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
        const image = n('image', { href: assetRoot + definition.asset, width: definition.width, height: definition.height, preserveAspectRatio: 'xMidYMax meet' });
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
      // Apply a single transform to art, hit area and focus outline, inside the motion layer.
      const factor = scale[definition.id] ?? 1;
      if (factor !== 1) {
        const group = n('g', { transform: `scale(${factor})` });
        group.append(...motion.childNodes);
        motion.append(group);
      }
      outer.append(motion);
      layers.get(definition.layer).append(outer);
      objects.set(definition.id, { definition, outer, motion, art, clipWindow, limbs: [...outer.querySelectorAll('[data-limb]')], wheels: [...outer.querySelectorAll('[data-wheel]')], offset: { x: 0, y: 0 } });
    });
    return { svg, layers, objects };
  };
})(window.ProfileWorld);
