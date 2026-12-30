(World => {
  'use strict';
  World.bindSelection = ({ viewport, scene, motion, camera, state, tooltip, on, sceneObject, events, updateLabel }) => {
    function select(record, trigger, updateAddress = true) {
      if (!record?.definition.topic) return;
      state.current?.outer.classList.remove('is-selected');
      state.current = record;
      motion.holdStreet(record.definition.layer === 'community');
      if (record.definition.layer === 'underground' && !state.expanded) setExpanded(true, false);
      state.hovered = state.focused = null;
      if (tooltip) tooltip.hidden = true;
      viewport.parentElement.classList.add('has-selection');
      state.current.outer.classList.add('is-selected');
      const id = record.definition.topic;
      camera.focus(record);
      events.select({ topic: id, trigger: trigger || record.outer, updateAddress });
    }
    function selectTopic(id, trigger, updateAddress = true) {
      const matches = [...scene.objects.values()].filter(record => record.definition.topic === id);
      select(matches.find(record => record.definition.layer !== 'underground') || matches[0], trigger, updateAddress);
    }
    function setExpanded(value, reset = true) {
      state.expanded = value;
      motion.expand(value);
      camera.setExpanded(value);
      viewport.parentElement.classList.toggle('is-expanded', value);
      events.expand(value);
      if (reset) clear();
    }
    function clear(notify = true) {
      viewport.parentElement.classList.remove('has-selection');
      motion.holdStreet(false);
      state.current?.outer.classList.remove('is-selected');
      state.current = null;
      camera.overview(false, updateLabel);
      if (notify) events.clear();
    }
    on(scene.svg, 'click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const object = sceneObject(event.target);
      if (object) { if (state.suppressClick) return; event.preventDefault(); select(scene.objects.get(object.dataset.sceneObject), object); return; }
    });
    return { select, selectTopic, clear, setExpanded };
  };
})(window.ProfileWorld);
