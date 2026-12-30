(World => {
  'use strict';
  World.bindGestures = ({ viewport, motion, camera, tooltip, state, on, signal, updateLabel }) => {
    let pointerFrame = 0;
    on(viewport, 'pointermove', event => {
      if (state.dragging?.id === event.pointerId) {
        const dx = event.clientX - state.dragging.x, dy = event.clientY - state.dragging.y;
        if (!state.dragging.moved && Math.hypot(event.clientX - state.dragging.startX, event.clientY - state.dragging.startY) < 7) return;
        if (!state.dragging.moved) { state.dragging.moved = true; state.suppressClick = true; viewport.setPointerCapture(state.dragging.id); viewport.classList.add('is-panning'); }
        camera.pan(dx, dy);
        state.dragging.x = event.clientX; state.dragging.y = event.clientY;
        if (tooltip) tooltip.hidden = true;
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
    on(viewport, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      if (tooltip) tooltip.hidden = true;
      state.dragging = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
    });
    function endDrag(event) {
      if (!state.dragging || (event.pointerId !== undefined && event.pointerId !== state.dragging.id)) return;
      const id = state.dragging.id;
      if (state.dragging.moved) state.hovered = state.focused = null;
      state.dragging = null;
      updateLabel();
      viewport.classList.remove('is-panning');
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
      setTimeout(() => { state.suppressClick = false; }, 0);
    }
    on(window, 'pointerup', endDrag);
    on(window, 'pointercancel', endDrag);
    on(viewport, 'lostpointercapture', endDrag);
    on(viewport, 'click', event => { if (state.suppressClick) { event.preventDefault(); event.stopPropagation(); } }, true);
    on(viewport, 'pointerleave', () => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      state.hovered = null;
      updateLabel();
      motion.setPointer(0, 0);
    });
    const scroll = () => {
      const rect = viewport.getBoundingClientRect();
      motion.setScroll(World.clamp((innerHeight / 2 - rect.top - rect.height / 2) / Math.max(1, innerHeight), -1, 1));
    };
    on(window, 'scroll', scroll, { passive: true });
    scroll();
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(pointerFrame);
      endDrag({});
    }, { once: true });
  };
})(window.ProfileWorld);
