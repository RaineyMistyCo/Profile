(World => {
  'use strict';
  World.bindKeyboard = ({ scene, sceneObject, on, state, select, updateLabel }) => {
    on(scene.svg, 'keydown', event => {
      if (event.key === 'Escape') {
        state.hovered = state.focused = null;
        updateLabel();
      }
      const object = sceneObject(event.target);
      if (object && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); select(scene.objects.get(object.dataset.sceneObject), object); }
    });
  };
})(window.ProfileWorld);
