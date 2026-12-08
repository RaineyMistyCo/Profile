(World => {
  'use strict';
  World.bindExploration = ({ root, viewport, scene, camera, motion, content }) => {
    const links = [...root.querySelectorAll('.topic-nav a')];
    const tooltip = viewport.querySelector('[data-world-tooltip]');
    const earthButton = root.querySelector('[data-earth-toggle]');
    const playButton = root.querySelector('[data-play-toggle]');
    const speedSelect = root.querySelector('[data-world-speed]');
    let expanded = false, current = null, dragging = null, suppressClick = false, pointerFrame = 0;
    const replaceHash = value => { try { history.replaceState(null, '', value || location.pathname + location.search); } catch { /* File URLs may restrict history writes. */ } };
    function select(record, trigger, updateAddress = true) {
      if (!record?.definition.topic) return;
      if (record.definition.layer === 'underground' && !expanded) setExpanded(true, false);
      current?.outer.classList.remove('is-selected');
      current = record;
      current.outer.classList.add('is-selected');
      const id = record.definition.topic;
      camera.focus(record);
      links.forEach(link => { if (link.hash === '#' + id) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
      content.show(id, trigger || record.outer);
      if (updateAddress) replaceHash('#' + id);
    }
    function selectTopic(id, trigger, updateAddress = true) {
      const record = [...scene.objects.values()].find(record => record.definition.topic === id);
      if (record) select(record, trigger, updateAddress);
    }
    function setExpanded(value, reset = true) {
      expanded = value;
      motion.expand(value);
      camera.setExpanded(value);
      earthButton.setAttribute('aria-expanded', String(value));
      earthButton.textContent = value ? '收起地层' : '展开地层';
      if (reset) content.close(false);
    }
    root.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const object = event.target.closest('[data-scene-object][data-topic]');
      if (object) { if (suppressClick) return; event.preventDefault(); select(scene.objects.get(object.dataset.sceneObject), object); return; }
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      let id;
      try { id = decodeURIComponent(anchor.hash.slice(1)); } catch { return; }
      const topic = World.topics[id] ? id : root.getElementById(id)?.closest('section[id]')?.id;
      if (World.topics[topic]) { event.preventDefault(); selectTopic(topic, anchor); }
    });
    scene.svg.addEventListener('keydown', event => {
      const object = event.target.closest('[data-scene-object][data-topic]');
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
      const rect = viewport.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * 2 - 1;
      const y = (event.clientY - rect.top) / rect.height * 2 - 1;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(() => { pointerFrame = 0; motion.setPointer(x, y); });
      const object = event.target.closest?.('[data-scene-object][data-topic]');
      tooltip.hidden = !object;
      if (object) {
        tooltip.textContent = object.getAttribute('aria-label');
        tooltip.style.left = Math.min(rect.width - 225, Math.max(8, event.clientX - rect.left + 12)) + 'px';
        tooltip.style.top = Math.max(8, event.clientY - rect.top - 44) + 'px';
      }
    });
    viewport.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragging = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
    });
    function endDrag(event) {
      if (!dragging || (event.pointerId !== undefined && event.pointerId !== dragging.id)) return;
      const id = dragging.id;
      dragging = null;
      viewport.classList.remove('is-panning');
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
      setTimeout(() => { suppressClick = false; }, 0);
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);
    viewport.addEventListener('click', event => { if (suppressClick) { event.preventDefault(); event.stopPropagation(); } }, true);
    viewport.addEventListener('pointerleave', () => { tooltip.hidden = true; motion.setPointer(0, 0); });
    const scroll = () => {
      const rect = viewport.getBoundingClientRect();
      motion.setScroll(World.clamp((innerHeight / 2 - rect.top - rect.height / 2) / Math.max(1, innerHeight), -1, 1));
    };
    window.addEventListener('scroll', scroll, { passive: true });
    scroll();
    root.querySelector('[data-overview]').addEventListener('click', () => content.close(false));
    earthButton.addEventListener('click', () => setExpanded(!expanded));
    function updatePlayback() {
      playButton.disabled = motion.reduced.matches;
      speedSelect.disabled = motion.reduced.matches;
      playButton.textContent = motion.reduced.matches ? '静态场景' : motion.state.paused ? '播放场景' : '暂停场景';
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
    }
    window.addEventListener('hashchange', route);
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (current) camera.focus(current); else camera.overview(true); }).observe(viewport);
    else window.addEventListener('resize', () => { if (current) camera.focus(current); else camera.overview(true); });
    return {
      route,
      clear() { current?.outer.classList.remove('is-selected'); current = null; links.forEach(link => link.removeAttribute('aria-current')); camera.overview(); replaceHash(''); }
    };
  };
})(window.ProfileWorld);
