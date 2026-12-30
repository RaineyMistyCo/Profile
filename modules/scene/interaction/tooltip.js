(World => {
  'use strict';
  World.bindTooltip = ({viewport, scene, motion, on, intro, state, tooltip, sceneObject}) => {
    // The button already has an accessible name. Show one visual copy only
    // while the pointer or keyboard is exploring the artwork.
    function updateLabel() {
      const object = state.hovered || state.focused;
      motion.holdStreet((state.current?.definition.layer === 'community') ||
        !!object?.closest('[data-scene-layer="community"]'));
      if (!tooltip) return;
      tooltip.hidden = !object || !!state.current || !!state.dragging;
      if (tooltip.hidden) return;
      const frame = viewport.getBoundingClientRect();
      const bounds = object.querySelector('.scene-focus').getBoundingClientRect();
      tooltip.textContent = object.getAttribute('aria-label');
      const center = (Math.max(frame.left, bounds.left) + Math.min(frame.right, bounds.right)) / 2;
      const left = center - frame.left - tooltip.offsetWidth / 2;
      const x = World.clamp(left, 6, frame.width - tooltip.offsetWidth - 6);
      const heading = intro?.getBoundingClientRect() || { right: -Infinity };
      let top = bounds.top - tooltip.offsetHeight - 7;
      if (frame.left + x < heading.right && top < heading.bottom + 4) top = bounds.top + 6;
      tooltip.style.left = x + 'px';
      tooltip.style.top = World.clamp(top - frame.top, 6, frame.height - tooltip.offsetHeight - 6) + 'px';
    }
    on(scene.svg, 'focusin', event => {
      if (!event.target.matches(':focus-visible') || state.dragging) return;
      state.focused = sceneObject(event.target);
      state.hovered = null;
      updateLabel();
    });
    on(scene.svg, 'focusout', () => { state.focused = null; updateLabel(); });
    on(scene.svg, 'pointerout', event => {
      if (state.hovered && !state.hovered.contains(event.relatedTarget)) {
        state.hovered = null;
        updateLabel();
      }
    });
    on(scene.svg, 'pointerover', event => {
      if (event.pointerType === 'touch' || state.dragging || state.current) return;
      const object = sceneObject(event.target);
      if (object === state.hovered) return;
      state.hovered = object;
      updateLabel();
    });
    return updateLabel;
  };
})(window.ProfileWorld);
