(World => {
  'use strict';
  World.bindExploration = ({ root, viewport, scene, camera, motion, content }) => {
    const links = [...root.querySelectorAll('.topic-nav a')];
    const intro = root.querySelector('.profile-intro');
    const tooltip = viewport.querySelector('[data-world-tooltip]');
    const earthButton = root.querySelector('[data-earth-toggle]');
    const playButton = root.querySelector('[data-play-toggle]');
    const speedSelect = root.querySelector('[data-world-speed]');
    let expanded = false, current = null, dragging = null, suppressClick = false, pointerFrame = 0;
    const replaceHash = value => { try { history.replaceState(null, '', value || location.pathname + location.search); } catch { /* File URLs may restrict history writes. */ } };
    function sceneObject(target) {
      return target?.closest?.('[data-scene-object][data-topic]');
    }
    // The button already has an accessible name. Show one visual copy only
    // while the pointer or keyboard is exploring the artwork.
    let focused = null, hovered = null;
    function updateLabel() {
      const object = hovered || focused;
      motion.holdStreet((current?.definition.layer === 'community') ||
        !!object?.closest('[data-scene-layer="community"]'));
      tooltip.hidden = !object || !!current || !!dragging;
      if (tooltip.hidden) return;
      const frame = viewport.getBoundingClientRect();
      const bounds = object.querySelector('.scene-focus').getBoundingClientRect();
      tooltip.textContent = object.getAttribute('aria-label');
      const center = (Math.max(frame.left, bounds.left) + Math.min(frame.right, bounds.right)) / 2;
      const left = center - frame.left - tooltip.offsetWidth / 2;
      const x = World.clamp(left, 6, frame.width - tooltip.offsetWidth - 6);
      const heading = intro.getBoundingClientRect();
      let top = bounds.top - tooltip.offsetHeight - 7;
      if (frame.left + x < heading.right && top < heading.bottom + 4) top = bounds.top + 6;
      tooltip.style.left = x + 'px';
      tooltip.style.top = World.clamp(top - frame.top, 6, frame.height - tooltip.offsetHeight - 6) + 'px';
    }
    scene.svg.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible') || dragging) return;
      focused = sceneObject(event.target);
      hovered = null;
      updateLabel();
    });
    scene.svg.addEventListener('focusout', () => { focused = null; updateLabel(); });
    scene.svg.addEventListener('pointerout', event => {
      if (hovered && !hovered.contains(event.relatedTarget)) {
        hovered = null;
        updateLabel();
      }
    });
    scene.svg.addEventListener('pointerover', event => {
      if (event.pointerType === 'touch' || dragging || current) return;
      const object = sceneObject(event.target);
      if (object === hovered) return;
      hovered = object;
      updateLabel();
    });
    function select(record, trigger, updateAddress = true) {
      if (!record?.definition.topic) return;
      current?.outer.classList.remove('is-selected');
      current = record;
      motion.holdStreet(record.definition.layer === 'community');
      if (record.definition.layer === 'underground' && !expanded) setExpanded(true, false);
      hovered = focused = null;
      tooltip.hidden = true;
      viewport.parentElement.classList.add('has-selection');
      current.outer.classList.add('is-selected');
      const id = record.definition.topic;
      camera.focus(record);
      links.forEach(link => { if (link.hash === '#' + id) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
      content.show(id, trigger || record.outer);
      if (updateAddress) replaceHash('#' + id);
    }
    function selectTopic(id, trigger, updateAddress = true) {
      const matches = [...scene.objects.values()].filter(record => record.definition.topic === id);
      select(matches.find(record => record.definition.layer !== 'underground') || matches[0], trigger, updateAddress);
    }
    function setExpanded(value, reset = true) {
      expanded = value;
      motion.expand(value);
      camera.setExpanded(value);
      earthButton.setAttribute('aria-expanded', String(value));
      viewport.parentElement.classList.toggle('is-expanded', value);
      earthButton.querySelector('span').textContent = value ? '收起地层' : '展开地层';
      if (reset) content.close(false);
    }
    root.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const object = sceneObject(event.target);
      if (object) { if (suppressClick) return; event.preventDefault(); select(scene.objects.get(object.dataset.sceneObject), object); return; }
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      let id;
      try { id = decodeURIComponent(anchor.hash.slice(1)); } catch { return; }
      const topic = World.topics[id] ? id : root.getElementById(id)?.closest('section[id]')?.id;
      if (World.topics[topic]) { event.preventDefault(); selectTopic(topic, anchor); }
    });
    scene.svg.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        hovered = focused = null;
        updateLabel();
      }
      const object = sceneObject(event.target);
      if (object && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); select(scene.objects.get(object.dataset.sceneObject), object); }
    });
    viewport.addEventListener('pointermove', event => {
      if (dragging?.id === event.pointerId) {
        const dx = event.clientX - dragging.x, dy = event.clientY - dragging.y;
        if (!dragging.moved && Math.hypot(event.clientX - dragging.startX, event.clientY - dragging.startY) < 7) return;
        if (!dragging.moved) { dragging.moved = true; suppressClick = true; viewport.setPointerCapture(dragging.id); viewport.classList.add('is-panning'); }
        camera.pan(dx, dy);
        dragging.x = event.clientX; dragging.y = event.clientY;
        tooltip.hidden = true;
        return;
      }
      if (event.pointerType === 'touch') return;
      if (pointerFrame || motion.reduced.matches) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const rect = viewport.getBoundingClientRect();
        motion.setPointer((event.clientX - rect.left) / rect.width * 2 - 1,
          (event.clientY - rect.top) / rect.height * 2 - 1);
      });
    });
    viewport.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      tooltip.hidden = true;
      dragging = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
    });
    function endDrag(event) {
      if (!dragging || (event.pointerId !== undefined && event.pointerId !== dragging.id)) return;
      const id = dragging.id;
      if (dragging.moved) hovered = focused = null;
      dragging = null;
      updateLabel();
      viewport.classList.remove('is-panning');
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
      setTimeout(() => { suppressClick = false; }, 0);
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);
    viewport.addEventListener('click', event => { if (suppressClick) { event.preventDefault(); event.stopPropagation(); } }, true);
    viewport.addEventListener('pointerleave', () => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      hovered = null;
      updateLabel();
      motion.setPointer(0, 0);
    });
    const scroll = () => {
      const rect = viewport.getBoundingClientRect();
      motion.setScroll(World.clamp((innerHeight / 2 - rect.top - rect.height / 2) / Math.max(1, innerHeight), -1, 1));
    };
    window.addEventListener('scroll', scroll, { passive: true });
    scroll();
    root.querySelector('[data-overview]').addEventListener('click', () => setExpanded(false));
    earthButton.addEventListener('click', () => setExpanded(!expanded));
    function updatePlayback() {
      playButton.disabled = motion.reduced.matches;
      speedSelect.disabled = motion.reduced.matches;
      playButton.title = motion.reduced.matches ? '静态场景' : motion.state.paused ? '播放场景' : '暂停场景';
      playButton.setAttribute('aria-label', playButton.title);
      playButton.setAttribute('aria-pressed', String(motion.state.paused || motion.reduced.matches));
    }
    playButton.addEventListener('click', () => { motion.setPaused(!motion.state.paused); updatePlayback(); });
    speedSelect.addEventListener('change', () => motion.setSpeed(Number(speedSelect.value)));
    motion.reduced.addEventListener('change', updatePlayback);
    updatePlayback();
    function route() {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const topic = World.topics[id] ? id : root.getElementById(id)?.closest('section[id]')?.id;
      if (World.topics[topic]) selectTopic(topic, null, false);
      else if (current && !id) content.close(false);
    }
    window.addEventListener('hashchange', route);
    function resize() {
      if (current) camera.focus(current);
      else camera.overview(true);
      if (focused || hovered) updateLabel();
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(viewport);
    else window.addEventListener('resize', resize);
    return {
      route,
      clear() {
        viewport.parentElement.classList.remove('has-selection');
        motion.holdStreet(false);
        current?.outer.classList.remove('is-selected');
        current = null;
        links.forEach(link => link.removeAttribute('aria-current'));
        camera.overview(false, updateLabel);
        replaceHash('');
      }
    };
  };
})(window.ProfileWorld);
