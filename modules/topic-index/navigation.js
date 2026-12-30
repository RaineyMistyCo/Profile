(World => {
  'use strict';
  World.bindTopics = (root, scene, content) => {
    const links = [...root.querySelectorAll('.topic-nav a')];
    const index = root.querySelector('.profile-index');
    const summary = index.querySelector('summary');
    const dismiss = () => {
      index.open = false;
      summary.focus({ preventScroll: true });
    };
    index.addEventListener('keydown', event => {
      if (index.open && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      }
    });
    index.addEventListener('click', event => {
      if (event.target.closest('button')) dismiss();
    });
    for (const type of ['click', 'focusin']) {
      root.addEventListener(type, event => {
        if (index.open && !index.contains(event.target)) index.open = false;
      });
    }
    const replaceHash = value => { try { history.replaceState(null, '', value || location.pathname + location.search); } catch { /* File URLs may restrict history writes. */ } };
    scene.onSelect(({topic: id, trigger, updateAddress}) => {
      links.forEach(link => { if (link.hash === '#' + id) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
      index.open = false;
      content.show(id, index.contains(trigger) ? summary : trigger);
      if (updateAddress) replaceHash('#' + id);
    });
    scene.onClear(() => content.close(false));
    function clear() {
      if (root.querySelector(".has-selection")) scene.clear(false);
      links.forEach(link => link.removeAttribute('aria-current'));
      replaceHash('');
    }
    root.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      let id;
      try { id = decodeURIComponent(anchor.hash.slice(1)); } catch { return; }
      const topic = World.topics[id] ? id : root.getElementById(id)?.closest('section[id]')?.id;
      if (World.topics[topic]) { event.preventDefault(); scene.selectTopic(topic, anchor); }
    });
    function route() {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const topic = World.topics[id] ? id : root.getElementById(id)?.closest('section[id]')?.id;
      if (World.topics[topic]) scene.selectTopic(topic, null, false);
      else if (!root.querySelector("[data-profile-sheet]").hidden && !id) content.close(false);
    }
    window.addEventListener('hashchange', route);
    return { route, clear };
  };
})(window.ProfileWorld);
